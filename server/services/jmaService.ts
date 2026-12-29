// JMA + P2PQuake Realtime Disaster Pipeline (Node 18+ native fetch + WebSocket)
import WebSocket from "ws";

export interface TranslatedAlert {
  alertId: string;
  disasterType: 'EARTHQUAKE' | 'TSUNAMI' | 'HEAVY_RAIN' | 'VOLCANO' | 'TYPHOON';
  alertLevel: 'SAFETY' | 'WARNING' | 'DANGER';
  locationKr: string;
  intensityKr: string;
  pushTitle: string;
  pushBody: string;
  actionGuideKr: string[];
  timestamp: string;
  magnitude?: number;
  depthKm?: number;
  tsunamiWarning?: boolean;
  source?: 'JMA_LIST' | 'P2PQUAKE_WS' | 'ADMIN_MANUAL';
}

const ALERT_FRESHNESS_MS = 15 * 60 * 1000; // Only trigger active WARNING/DANGER for events within 15 minutes

let latestAlert: TranslatedAlert | null = null;
let manualAdminAlert: { alert: TranslatedAlert; expiresAt: number } | null = null;
let isPollingActive = false;
let pollingTimer: ReturnType<typeof setInterval> | null = null;
let p2pWs: WebSocket | null = null;
let p2pReconnectTimer: ReturnType<typeof setTimeout> | null = null;
let p2pHeartbeatTimer: ReturnType<typeof setInterval> | null = null;
let p2pAlive = true;
let p2pReconnectDelayMs = 3000;
let isFetchingJma = false;
let emergencyListeners: Array<(alert: TranslatedAlert) => void> = [];
let lastNotifiedAlertId: string | null = null;

export function onEmergencyAlert(listener: (alert: TranslatedAlert) => void) {
  emergencyListeners.push(listener);
}

function emitIfNewEmergency(alert: TranslatedAlert) {
  if (alert.alertLevel === 'SAFETY') return;
  if (lastNotifiedAlertId === alert.alertId) return;
  lastNotifiedAlertId = alert.alertId;
  for (const fn of emergencyListeners) {
    try {
      fn(alert);
    } catch (e) {
      console.warn("Emergency listener error:", e);
    }
  }
}

export function setManualAdminAlert(params: {
  alertId: string;
  titleKr: string;
  bodyKr: string;
  region: string;
  severity: string;
}) {
  const alertLevel: 'SAFETY' | 'WARNING' | 'DANGER' =
    params.severity === 'CRITICAL' ? 'DANGER' : params.severity === 'INFO' ? 'SAFETY' : 'WARNING';
  const alert: TranslatedAlert = {
    alertId: params.alertId,
    disasterType: 'EARTHQUAKE',
    alertLevel,
    locationKr: params.region === 'ALL' ? '일본 전역' : params.region,
    intensityKr: params.severity === 'CRITICAL' ? '긴급 위험 경보' : '관리자 재난 공지',
    pushTitle: params.titleKr,
    pushBody: params.bodyKr,
    actionGuideKr: [
      '즉시 안전한 장소로 이동하고 주변 상황을 확인하세요.',
      '앱의 오프라인 대피소 지도에서 가장 가까운 피난소를 확인하세요.'
    ],
    timestamp: new Date().toISOString(),
    source: 'ADMIN_MANUAL'
  };
  manualAdminAlert = {
    alert,
    expiresAt: Date.now() + 15 * 60 * 1000 // 15-minute active broadcast window
  };
  emitIfNewEmergency(alert);
}

// Prefecture Japanese to Korean mapping
const PREFECTURE_MAP_KR: Record<string, string> = {
  "東京都": "도쿄도",
  "東京": "도쿄",
  "大阪府": "오사카부",
  "大阪": "오사카",
  "京都府": "교토부",
  "京都": "교토",
  "福岡県": "후쿠오카현",
  "福岡": "후쿠오카",
  "神奈川県": "카나가와현",
  "千葉県": "치바현",
  "埼玉県": "사이타마현",
  "愛知県": "아이치현",
  "北海道": "홋카이도",
  "沖縄県": "오키나와현",
  "宮城県": "미야기현",
  "福島県": "후쿠시마현",
  "熊本県": "쿠마모토현",
  "石川県": "이시카와현",
  "静岡県": "시즈오카현",
  "茨城県": "이바라키현",
  "長野県": "나가노현",
  "新潟県": "니가타현",
  "兵庫県": "효고현",
  "広島県": "히로시마현",
  "鹿児島県": "가고시마현",
  "宮崎県": "미야자키현",
  "青森県": "아오모리현",
  "岩手県": "이와테현"
};

// Seismic scale mapping (JMA string + P2PQuake numeric scale)
const INTENSITY_MAP_KR: Record<string, string> = {
  "1": "진도 1 (미세 진동)",
  "2": "진도 2 (경미한 진동)",
  "3": "진도 3 (건물 흔들림)",
  "4": "진도 4 (강한 진동, 물건 흔들림)",
  "5-": "진도 5약 (공포감, 전등 흔들림)",
  "5+": "진도 5강 (선반 물건 낙하)",
  "6-": "진도 6약 (서 있기 어려움)",
  "6+": "진도 6강 (벽체 균열, 대피 필요)",
  "7": "진도 7 (최고 위험, 대형 파괴)"
};

const P2P_SCALE_TO_JMA: Record<number, string> = {
  10: "1",
  20: "2",
  30: "3",
  40: "4",
  45: "5-",
  50: "5+",
  55: "6-",
  60: "6+",
  70: "7"
};

function translateLocationJp(jpName: string): string {
  if (!jpName) return "일본 현지";
  for (const [jpKey, krVal] of Object.entries(PREFECTURE_MAP_KR)) {
    if (jpName.includes(jpKey)) return krVal;
  }
  return `일본 ${jpName}`;
}

function isFreshTimestamp(ts?: string): boolean {
  if (!ts) return false;
  const parsed = Date.parse(ts);
  if (Number.isNaN(parsed)) return false;
  const ageMs = Date.now() - parsed;
  return ageMs >= -60_000 && ageMs <= ALERT_FRESHNESS_MS;
}

function buildEarthquakeAlert(params: {
  alertId: string;
  intensity: string;
  epicenterJp: string;
  timestamp: string;
  magnitude?: number;
  depthKm?: number;
  tsunamiWarning?: boolean;
  isEew?: boolean;
  source: 'JMA_LIST' | 'P2PQUAKE_WS';
}): TranslatedAlert {
  const locationKr = translateLocationJp(params.epicenterJp);
  const intensityKr = INTENSITY_MAP_KR[params.intensity] || `진도 ${params.intensity}`;
  const isDanger = ["5-", "5+", "6-", "6+", "7"].includes(params.intensity);
  const isWarn = params.intensity === "4" || Boolean(params.isEew);
  const fresh = isFreshTimestamp(params.timestamp);

  // Guard: never fire WARNING/DANGER for stale historical earthquakes (>15 min old)
  const alertLevel: 'SAFETY' | 'WARNING' | 'DANGER' = !fresh
    ? 'SAFETY'
    : (isDanger || params.isEew ? 'DANGER' : (isWarn ? 'WARNING' : 'SAFETY'));

  const prefix = params.isEew ? "🚨 [긴급지진속보 EEW]" : "[JMA 실시간 속보]";

  return {
    alertId: params.alertId,
    disasterType: params.tsunamiWarning ? 'TSUNAMI' : 'EARTHQUAKE',
    alertLevel,
    locationKr,
    intensityKr,
    pushTitle: `${prefix} ${locationKr} ${intensityKr}`,
    pushBody:
      alertLevel === 'DANGER'
        ? "강한 지진 진동 감지! 즉시 머리를 보호하고 진동이 멈추면 오프라인 대피소로 이동하세요."
        : "일본 현지 지진 정보 수신. 주변 안전을 확인하고 대피소 위치를 미리 숙지하세요.",
    actionGuideKr:
      alertLevel === 'DANGER'
        ? [
            "즉시 방석이나 가방으로 머리를 보호하고 책상 밑으로 대피하세요.",
            "엘리베이터 사용을 절대 금지하고 계단을 이용하세요.",
            "진동 정지 후 앱의 오프라인 지도에서 최단거리 대피소로 이동하세요."
          ]
        : [
            "진동 발생 여부를 주위 환경에서 확인하세요.",
            "비상 연락처 및 대피소 위치를 미리 숙지하세요."
          ],
    timestamp: params.timestamp,
    magnitude: params.magnitude,
    depthKm: params.depthKm,
    tsunamiWarning: params.tsunamiWarning,
    source: params.source
  };
}

function parseP2pTimestamp(raw?: string): string {
  if (!raw || typeof raw !== "string") return new Date().toISOString();
  // P2PQuake formats like "2026/12/29 15:20:00.123" (JST +09:00)
  const normalized = raw.replace(/\//g, "-").replace(" ", "T");
  const withTz = /[Z+-]\d{2}:?\d{2}$/.test(normalized) ? normalized : `${normalized}+09:00`;
  const parsed = Date.parse(withTz);
  return Number.isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString();
}

export async function fetchLiveJmaAlert(): Promise<TranslatedAlert | null> {
  if (isFetchingJma) return latestAlert;
  isFetchingJma = true;
  try {
    const res = await fetch("https://www.jma.go.jp/bosai/quake/data/list.json", {
      headers: { "User-Agent": "KJapan-Emergency-Service/1.0" },
      signal: AbortSignal.timeout(5000)
    });

    if (!res.ok) {
      return latestAlert;
    }

    const data: any = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return latestAlert;
    }

    const recent = data[0];
    const intensity = recent.maxi || "3";
    const epicenterJp = recent.anm || "일본 현지";
    const timestamp = recent.at || new Date().toISOString();

    const parsed = buildEarthquakeAlert({
      alertId: recent.eid || `JMA-${Date.now()}`,
      intensity,
      epicenterJp,
      timestamp,
      magnitude: recent.mag ? parseFloat(recent.mag) : undefined,
      depthKm: recent.dep ? parseInt(recent.dep, 10) : undefined,
      tsunamiWarning: Boolean(recent.dom),
      source: 'JMA_LIST'
    });

    // Do not overwrite an active fresher P2PQuake EEW alert with an older SAFETY list item
    if (
      latestAlert &&
      latestAlert.source === 'P2PQUAKE_WS' &&
      latestAlert.alertLevel !== 'SAFETY' &&
      isFreshTimestamp(latestAlert.timestamp) &&
      parsed.alertLevel === 'SAFETY'
    ) {
      return latestAlert;
    }

    latestAlert = parsed;
    emitIfNewEmergency(parsed);
    return latestAlert;
  } catch (error) {
    console.warn("JMA fetch error (operating on fallback):", error);
    return latestAlert;
  } finally {
    isFetchingJma = false;
  }
}

// P2PQuake Realtime WebSocket (sub-second JMA Earthquake / EEW / Tsunami stream)
function connectP2pQuakeWebSocket() {
  if (!isPollingActive) return;
  try {
    p2pWs = new WebSocket("wss://api.p2pquake.net/v2/ws");

    p2pWs.on("open", () => {
      p2pReconnectDelayMs = 3000;
      p2pAlive = true;
      if (p2pHeartbeatTimer) clearInterval(p2pHeartbeatTimer);
      p2pHeartbeatTimer = setInterval(() => {
        if (!p2pWs || p2pWs.readyState !== WebSocket.OPEN) return;
        if (!p2pAlive) {
          try { p2pWs.terminate(); } catch { /* ignore */ }
          return;
        }
        p2pAlive = false;
        try { p2pWs.ping(); } catch { /* ignore */ }
      }, 30_000);
      console.log("⚡ P2PQuake 실시간 WebSocket 연결 완료 (EEW·지진·쓰나미 초고속 감지 활성)");
    });

    p2pWs.on("pong", () => {
      p2pAlive = true;
    });

    p2pWs.on("message", (raw) => {
      p2pAlive = true;
      try {
        const msg = JSON.parse(raw.toString("utf8"));
        const code = msg?.code;
        const eventTs = parseP2pTimestamp(msg?.earthquake?.time || msg?.time);

        // 556 = Emergency Earthquake Warning (EEW), 551 = JMA Earthquake Info, 552 = Tsunami
        if (code === 556) {
          const hypo = msg?.earthquake?.hypocenter || {};
          const alert = buildEarthquakeAlert({
            alertId: `EEW-${msg.id || Date.now()}`,
            intensity: "5-",
            epicenterJp: hypo.name || "일본 현지",
            timestamp: eventTs,
            magnitude: typeof hypo.magnitude === "number" && hypo.magnitude > 0 ? hypo.magnitude : undefined,
            depthKm: typeof hypo.depth === "number" && hypo.depth >= 0 ? hypo.depth : undefined,
            isEew: true,
            source: 'P2PQUAKE_WS'
          });
          latestAlert = alert;
          emitIfNewEmergency(alert);
        } else if (code === 551) {
          const eq = msg?.earthquake || {};
          const hypo = eq.hypocenter || {};
          const intensity = P2P_SCALE_TO_JMA[eq.maxScale] || "3";
          const alert = buildEarthquakeAlert({
            alertId: `P2P-${msg.id || Date.now()}`,
            intensity,
            epicenterJp: hypo.name || "일본 현지",
            timestamp: eventTs,
            magnitude: typeof hypo.magnitude === "number" && hypo.magnitude > 0 ? hypo.magnitude : undefined,
            depthKm: typeof hypo.depth === "number" && hypo.depth >= 0 ? hypo.depth : undefined,
            tsunamiWarning: eq.domesticTsunami && eq.domesticTsunami !== "None" && eq.domesticTsunami !== "Unknown",
            source: 'P2PQUAKE_WS'
          });
          if (
            latestAlert &&
            latestAlert.alertLevel === 'DANGER' &&
            isFreshTimestamp(latestAlert.timestamp) &&
            alert.alertLevel !== 'DANGER'
          ) {
            return;
          }
          latestAlert = alert;
          emitIfNewEmergency(alert);
        } else if (code === 552 && msg.cancelled) {
          if (latestAlert?.disasterType === 'TSUNAMI') {
            latestAlert = { ...latestAlert, alertLevel: 'SAFETY', tsunamiWarning: false, timestamp: eventTs };
          }
        } else if (code === 552 && !msg.cancelled && isFreshTimestamp(eventTs)) {
          const areaNames = Array.isArray(msg.areas) ? msg.areas.slice(0, 2).map((a: any) => a.name).join(", ") : "일본 연안";
          const alert: TranslatedAlert = {
            alertId: `TSUNAMI-${msg.id || Date.now()}`,
            disasterType: 'TSUNAMI',
            alertLevel: 'DANGER',
            locationKr: translateLocationJp(areaNames),
            intensityKr: "쓰나미 경보 발령",
            pushTitle: `🌊 [긴급 쓰나미 경보] ${translateLocationJp(areaNames)}`,
            pushBody: "해안가·하천 인근에서 즉시 벗어나 고지대 또는 오프라인 대피소로 대피하세요!",
            actionGuideKr: [
              "해안가와 하천 주변에서 즉시 떨어져 높은 곳으로 대피하세요.",
              "쓰나미 경보가 완전히 해제될 때까지 절대 해안으로 돌아가지 마세요."
            ],
            timestamp: eventTs,
            tsunamiWarning: true,
            source: 'P2PQUAKE_WS'
          };
          latestAlert = alert;
          emitIfNewEmergency(alert);
        }
      } catch {
        // Ignore malformed frame
      }
    });

    p2pWs.on("close", () => {
      if (p2pHeartbeatTimer) {
        clearInterval(p2pHeartbeatTimer);
        p2pHeartbeatTimer = null;
      }
      if (!isPollingActive) return;
      p2pReconnectTimer = setTimeout(() => {
        p2pReconnectDelayMs = Math.min(p2pReconnectDelayMs * 2, 60_000);
        connectP2pQuakeWebSocket();
      }, p2pReconnectDelayMs);
    });

    p2pWs.on("error", () => {
      // Handled gracefully by close + reconnect backoff
    });
  } catch {
    // Fallback to JMA HTTP polling
  }
}

export function startJmaPolling(intervalMs = 8000) {
  if (isPollingActive) return;
  isPollingActive = true;
  console.log("📡 JMA + P2PQuake 실시간 재난 파이프라인이 시작되었습니다.");

  fetchLiveJmaAlert();
  connectP2pQuakeWebSocket();

  pollingTimer = setInterval(() => {
    fetchLiveJmaAlert();
  }, intervalMs);
}

export function stopJmaPolling() {
  isPollingActive = false;
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = null;
  }
  if (p2pReconnectTimer) {
    clearTimeout(p2pReconnectTimer);
    p2pReconnectTimer = null;
  }
  if (p2pHeartbeatTimer) {
    clearInterval(p2pHeartbeatTimer);
    p2pHeartbeatTimer = null;
  }
  if (p2pWs) {
    try { p2pWs.close(); } catch { /* ignore */ }
    p2pWs = null;
  }
}

export function getLatestJmaAlert(): TranslatedAlert | null {
  if (manualAdminAlert && Date.now() < manualAdminAlert.expiresAt) {
    return manualAdminAlert.alert;
  }
  if (manualAdminAlert && Date.now() >= manualAdminAlert.expiresAt) {
    manualAdminAlert = null;
  }
  if (latestAlert && latestAlert.alertLevel !== 'SAFETY' && !isFreshTimestamp(latestAlert.timestamp)) {
    latestAlert = { ...latestAlert, alertLevel: 'SAFETY' };
  }
  return latestAlert;
}
