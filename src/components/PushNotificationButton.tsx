import React, { useEffect, useState } from 'react';
import { Bell, BellRing, BellOff, CheckCircle2, Send, Info } from 'lucide-react';

interface PushNotificationButtonProps {
  variant?: 'bar' | 'tile';
  onStatusMessage?: (msg: string) => void;
  onSubscriptionChange?: (endpoint: string) => void;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export const PushNotificationButton: React.FC<PushNotificationButtonProps> = ({
  variant = 'bar',
  onStatusMessage,
  onSubscriptionChange,
}) => {
  const [status, setStatus] = useState<'loading' | 'unsupported' | 'ios-needs-pwa' | 'denied' | 'idle' | 'subscribed'>('loading');
  const [busy, setBusy] = useState(false);
  const [testBusy, setTestBusy] = useState(false);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isInAppBrowser = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line/i.test(ua);
  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches || Boolean((window.navigator as any).standalone));

  const getSwReadyWithTimeout = async (ms = 5000): Promise<ServiceWorkerRegistration> => {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing?.active) return existing;
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('서비스 워커 준비 시간이 초과되었습니다. 페이지를 새로고침 후 다시 시도해 주세요.')), ms)
      ),
    ]);
  };

  useEffect(() => {
    let mounted = true;
    async function checkState() {
      if (isIos && !isStandalone) {
        if (mounted) setStatus('ios-needs-pwa');
        return;
      }
      if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
        if (mounted) setStatus('unsupported');
        return;
      }
      if (Notification.permission === 'denied') {
        if (mounted) setStatus('denied');
        return;
      }
      try {
        const reg = await navigator.serviceWorker.ready;
        const existing = await reg.pushManager.getSubscription();
        if (existing) {
          if (mounted) {
            setStatus('subscribed');
            onSubscriptionChange?.(existing.endpoint);
          }
          return;
        }
      } catch {
        // Ignore and treat as idle
      }
      if (mounted) setStatus('idle');
    }
    checkState();
    return () => {
      mounted = false;
    };
  }, [isIos, isStandalone]);

  const handleEnablePush = async () => {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'idle');
        onStatusMessage?.('알림 권한이 허용되지 않았습니다. 브라우저 설정에서 알림을 허용해 주세요.');
        return;
      }

      const keyRes = await fetch('/api/push/vapid-public-key');
      const keyData = await keyRes.json();
      if (!keyData?.publicKey) {
        throw new Error('서버 푸시 공개키를 불러오지 못했습니다.');
      }

      const reg = await getSwReadyWithTimeout();
      let subscription = await reg.pushManager.getSubscription();
      if (!subscription) {
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyData.publicKey) as unknown as BufferSource,
        });
      }

      const token = localStorage.getItem('kJapanToken');
      const subRes = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });
      if (!subRes.ok) {
        throw new Error('푸시 구독 등록에 실패했습니다.');
      }

      setStatus('subscribed');
      onSubscriptionChange?.(subscription.endpoint);
      onStatusMessage?.('🔔 실시간 지진 속보 백그라운드 알림이 켜졌습니다!');
    } catch (err: any) {
      onStatusMessage?.(err?.message || '알림 설정 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const handleSendTestPush = async () => {
    setTestBusy(true);
    try {
      const reg = await getSwReadyWithTimeout();
      const sub = await reg.pushManager.getSubscription();
      if (!sub) {
        setStatus('idle');
        onStatusMessage?.('먼저 실시간 지진 알림을 켜 주세요.');
        return;
      }
      const res = await fetch('/api/push/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || '테스트 푸시 발송 실패');
      onStatusMessage?.('✅ 테스트 푸시를 발송했습니다! 잠시 후 기기 알림을 확인해 주세요.');
    } catch (err: any) {
      onStatusMessage?.(err?.message || '테스트 푸시 발송에 실패했습니다.');
    } finally {
      setTestBusy(false);
    }
  };

  // Large 2x3 Tile Variant (5th Core Box)
  if (variant === 'tile') {
    const handleTileClick = () => {
      if (status === 'subscribed') {
        handleSendTestPush();
      } else if (isInAppBrowser) {
        onStatusMessage?.('카카오톡·인스타 인앱 브라우저에서는 알림 설정이 제한됩니다. 우측 메뉴에서 Chrome/Safari로 열어 주세요.');
      } else if (status === 'ios-needs-pwa') {
        onStatusMessage?.('아이폰은 오른쪽 "홈 화면 앱 저장"으로 추가한 뒤 실행하시면 실시간 지진 알림을 켤 수 있습니다.');
      } else if (status === 'denied') {
        onStatusMessage?.('브라우저 주소창 왼쪽 설정에서 알림 권한을 허용으로 변경해 주세요.');
      } else if (status === 'unsupported') {
        onStatusMessage?.('현재 브라우저는 웹 푸시를 지원하지 않습니다. Chrome 또는 Safari를 이용해 주세요.');
      } else {
        handleEnablePush();
      }
    };

    const isSubscribed = status === 'subscribed';
    const bgClass = isSubscribed
      ? 'bg-[#047857] hover:bg-[#065F46]'
      : status === 'denied'
        ? 'bg-[#475569] hover:bg-[#334155]'
        : 'bg-[#B45309] hover:bg-[#92400E]';

    const badgeText = isSubscribed
      ? (testBusy ? '발송 중…' : '수신 중 ✓')
      : status === 'ios-needs-pwa'
        ? 'iOS 안내'
        : status === 'denied'
          ? '권한 차단'
          : (busy ? '설정 중…' : '필수 켜기');

    const subtitle = isSubscribed
      ? '탭하여 테스트 푸시 체험'
      : status === 'ios-needs-pwa'
        ? '홈 화면 추가 후 활성화'
        : status === 'denied'
          ? '브라우저 알림 허용 필요'
          : '잠금화면 JMA 속보 수신';

    const needsAttention = !isSubscribed;

    return (
      <button
        type="button"
        onClick={handleTileClick}
        disabled={busy || testBusy}
        className={`relative ${bgClass} ${
          needsAttention ? 'kjapan-warn-blink border-2 border-yellow-300' : ''
        } active:scale-[0.98] text-white rounded-2xl p-3.5 min-h-[124px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2`}
      >
        <div className="flex items-center justify-between w-full">
          <span className="relative inline-flex items-center">
            {isSubscribed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" aria-hidden="true" />
            ) : (
              <>
                <BellRing className="w-4 h-4 text-yellow-200 shrink-0" aria-hidden="true" />
                <span className="relative flex h-2.5 w-2.5 ml-1.5" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-200 opacity-90"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-300"></span>
                </span>
              </>
            )}
          </span>
          <span
            className={`text-[10px] font-black px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap ${
              isSubscribed
                ? 'bg-emerald-200 text-[#064e3b]'
                : 'bg-yellow-300 text-[#0f172a] animate-pulse'
            }`}
          >
            {badgeText}
          </span>
        </div>
        <div className="space-y-0.5">
          <span className="block text-[17px] font-black tracking-tight leading-snug break-keep">
            실시간 지진 알림
          </span>
          <span
            className={`block text-[11.5px] font-semibold leading-snug break-keep ${
              isSubscribed ? 'text-emerald-100' : 'text-amber-50'
            }`}
          >
            {subtitle}
          </span>
        </div>
      </button>
    );
  }

  // Legacy Bar Variant
  if (status === 'loading' || status === 'unsupported') {
    return null;
  }

  if (status === 'ios-needs-pwa') {
    return (
      <div className="w-full bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-[12.5px] text-amber-950 flex items-start gap-2.5 leading-relaxed">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-semibold" style={{ wordBreak: 'keep-all' }}>
          <strong>아이폰 백그라운드 지진 알림:</strong> 먼저 아래 <strong>"폰 홈 화면에 앱으로 저장하기"</strong>로 추가한 뒤 실행하시면 잠금화면 실시간 알림을 켤 수 있습니다.
        </p>
      </div>
    );
  }

  if (status === 'denied') {
    return (
      <div className="w-full bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-[12.5px] text-red-900 flex items-start gap-2.5 leading-relaxed">
        <BellOff className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="font-semibold" style={{ wordBreak: 'keep-all' }}>
          브라우저에서 알림이 차단되어 있습니다. 주소창 왼쪽 설정 아이콘에서 <strong>알림 허용</strong>을 켜 주세요.
        </p>
      </div>
    );
  }

  if (status === 'subscribed') {
    return (
      <div className="w-full bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[13px] font-extrabold text-emerald-950 truncate">실시간 지진 속보 알림 켜짐</p>
            <p className="text-[11px] font-medium text-emerald-700">앱이 꺼져 있어도 JMA 속보 즉시 수신</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSendTestPush}
          disabled={testBusy}
          className="shrink-0 min-h-[36px] px-3 py-1.5 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-lg text-[11.5px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{testBusy ? '발송 중…' : '테스트 푸시'}</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleEnablePush}
      disabled={busy}
      className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white rounded-xl px-4 py-3 text-[13px] font-extrabold flex items-center justify-between shadow-sm transition-transform duration-150 cursor-pointer disabled:opacity-60"
    >
      <span className="flex items-center gap-2 text-left">
        <BellRing className="w-4 h-4 text-yellow-300 shrink-0" aria-hidden="true" />
        <span style={{ wordBreak: 'keep-all' }}>실시간 지진 속보 알림 받기</span>
      </span>
      <span className="flex items-center gap-1 text-[11px] font-bold bg-white/20 px-2.5 py-1 rounded-full shrink-0">
        <Bell className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{busy ? '설정 중…' : '알림 켜기'}</span>
      </span>
    </button>
  );
};
