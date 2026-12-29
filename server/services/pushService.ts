import crypto from "crypto";
import webpush from "web-push";
import {
  savePushSubscription,
  removePushSubscription,
  getAllPushSubscriptions,
  StoredPushSubscription,
} from "../config/firebase.js";
import type { TranslatedAlert } from "./jmaService.js";

let vapidPublicKey = process.env.VAPID_PUBLIC_KEY || "";
let vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || "";
const vapidSubject = process.env.VAPID_SUBJECT || "mailto:support@kjapan.site";
let isEphemeralVapid = false;

if (!vapidPublicKey || !vapidPrivateKey) {
  const generated = webpush.generateVAPIDKeys();
  vapidPublicKey = generated.publicKey;
  vapidPrivateKey = generated.privateKey;
  isEphemeralVapid = true;
  console.warn(
    "⚠️ VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY not set. Using ephemeral runtime VAPID keys (set env vars in production to persist push subscriptions across restarts)."
  );
}

webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

const sentAlertIds = new Set<string>();
const MAX_SENT_CACHE = 200;

const ALLOWED_PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^[a-z0-9-]+\.push\.apple\.com$/,
  /^web\.push\.apple\.com$/,
  /^[a-z0-9-]+\.notify\.windows\.com$/,
];

export function isValidPushEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > 2048) return false;
  try {
    const u = new URL(endpoint);
    if (u.protocol !== "https:" || u.username || u.password || u.port) return false;
    return ALLOWED_PUSH_HOSTS.some((re) => re.test(u.hostname));
  } catch {
    return false;
  }
}

export function getVapidPublicKey(): { publicKey: string; ephemeral: boolean } {
  return { publicKey: vapidPublicKey, ephemeral: isEphemeralVapid };
}

export function hashEndpoint(endpoint: string): string {
  return crypto.createHash("sha256").update(endpoint).digest("hex").slice(0, 32);
}

export async function registerSubscription(params: {
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  uid?: string | null;
  userAgent?: string;
}) {
  const { subscription, uid, userAgent } = params;
  if (!isValidPushEndpoint(subscription?.endpoint)) {
    throw new Error("허용되지 않은 푸시 엔드포인트입니다.");
  }
  const id = hashEndpoint(subscription.endpoint);
  const record: StoredPushSubscription = {
    id,
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    },
    uid: uid || null,
    userAgent: (userAgent || "").slice(0, 180),
    updatedAt: new Date().toISOString(),
  };
  await savePushSubscription(record);
  return record;
}

export async function unregisterSubscription(endpoint: string) {
  const id = hashEndpoint(endpoint);
  await removePushSubscription(id);
}

export async function sendPushToSingle(
  sub: { endpoint: string; keys: { p256dh: string; auth: string } },
  payload: {
    title: string;
    body: string;
    alertId?: string;
    alertLevel?: string;
    url?: string;
  }
) {
  if (!isValidPushEndpoint(sub?.endpoint)) {
    throw new Error("허용되지 않은 푸시 엔드포인트입니다.");
  }
  const body = JSON.stringify({
    title: payload.title,
    body: payload.body,
    alertId: payload.alertId || `PUSH-${Date.now()}`,
    alertLevel: payload.alertLevel || "WARNING",
    url: payload.url || "/?alert=live",
    timestamp: new Date().toISOString(),
  });

  await webpush.sendNotification(sub, body, {
    TTL: 120,
    urgency: "high",
  });
}

export async function broadcastEmergencyPush(alert: TranslatedAlert): Promise<{
  sent: number;
  failed: number;
  skippedDuplicate: boolean;
}> {
  if (alert.alertLevel === "SAFETY") {
    return { sent: 0, failed: 0, skippedDuplicate: false };
  }
  if (sentAlertIds.has(alert.alertId)) {
    return { sent: 0, failed: 0, skippedDuplicate: true };
  }
  sentAlertIds.add(alert.alertId);
  if (sentAlertIds.size > MAX_SENT_CACHE) {
    const oldest = sentAlertIds.values().next().value;
    if (oldest) sentAlertIds.delete(oldest);
  }

  const subs = await getAllPushSubscriptions();
  if (!subs.length) {
    return { sent: 0, failed: 0, skippedDuplicate: false };
  }

  let sent = 0;
  let failed = 0;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await sendPushToSingle(
          { endpoint: sub.endpoint, keys: sub.keys },
          {
            title: alert.pushTitle,
            body: alert.pushBody,
            alertId: alert.alertId,
            alertLevel: alert.alertLevel,
            url: "/?alert=live",
          }
        );
        sent += 1;
      } catch (err: any) {
        failed += 1;
        const statusCode = err?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await removePushSubscription(sub.id).catch(() => {});
        }
      }
    })
  );

  console.log(`📣 [WebPush] Emergency broadcast (${alert.alertId}): sent=${sent}, failed=${failed}`);
  return { sent, failed, skippedDuplicate: false };
}

