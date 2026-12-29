import React, { useEffect, useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PwaInstallButtonProps {
  variant?: 'bar' | 'tile';
  onStatusMessage?: (msg: string) => void;
}

export const PwaInstallButton: React.FC<PwaInstallButtonProps> = ({ variant = 'bar', onStatusMessage }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [justInstalled, setJustInstalled] = useState<boolean>(false);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isInAppBrowser = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line/i.test(ua);

  useEffect(() => {
    // Check if already running as installed standalone PWA
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as any).standalone);
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setJustInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (variant === 'bar' && isInstalled && !justInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstalled || justInstalled) {
      onStatusMessage?.('✅ 이미 홈 화면에 KJapan 앱이 저장되어 실행 중입니다.');
      return;
    }
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setJustInstalled(true);
          setDeferredPrompt(null);
        }
        return;
      } catch {
        // Fallback to manual guide modal
      }
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'tile' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`relative ${
            isInstalled || justInstalled
              ? 'bg-[#065F46] hover:bg-[#064E3B]'
              : 'bg-[#0F766E] hover:bg-[#115E59] kjapan-warn-blink border-2 border-yellow-300'
          } active:scale-[0.98] text-white rounded-2xl p-3.5 min-h-[124px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2`}
        >
          <div className="flex items-center justify-between w-full">
            <span className="relative inline-flex items-center">
              {isInstalled || justInstalled ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" aria-hidden="true" />
              ) : (
                <>
                  <Smartphone className="w-4 h-4 text-yellow-200 shrink-0" aria-hidden="true" />
                  <span className="relative flex h-2.5 w-2.5 ml-1.5" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-200 opacity-90"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-300"></span>
                  </span>
                </>
              )}
            </span>
            <span
              className={`text-[10px] font-black px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap ${
                isInstalled || justInstalled
                  ? 'bg-emerald-200 text-[#064e3b]'
                  : 'bg-yellow-300 text-[#0f172a] animate-pulse'
              }`}
            >
              {isInstalled || justInstalled ? '설치 완료 ✓' : '3초 설치'}
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="block text-[17px] font-black tracking-tight leading-snug break-keep">
              홈 화면 앱 저장
            </span>
            <span className="block text-[11.5px] font-semibold text-teal-100 leading-snug break-keep">
              {isInstalled || justInstalled ? '홈 화면 앱으로 실행 중' : '스토어 없이 바로 실행'}
            </span>
          </div>
        </button>
      ) : justInstalled ? (
        <div className="w-full bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-2.5 text-[12.5px] font-bold flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>홈 화면에 KJapan 앱이 저장되었습니다!</span>
        </div>
      ) : (
        <button
          onClick={handleInstallClick}
          className="w-full bg-[#091426] hover:bg-[#15233a] active:scale-[0.99] text-white rounded-xl px-4 py-3 text-[13px] font-extrabold flex items-center justify-between shadow-sm transition-transform duration-150 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>폰 홈 화면에 앱으로 저장하기</span>
          </span>
          <span className="flex items-center gap-1 text-[11px] font-bold bg-white/15 px-2.5 py-1 rounded-full shrink-0">
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>앱 설치</span>
          </span>
        </button>
      )}

      {/* Manual Install Guide Modal (iOS Safari / In-App Browser / Fallback) */}
      {showGuideModal && (
        <div
          className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="스마트폰 홈 화면에 앱 저장 안내"
        >
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-gray-200 space-y-4 text-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <img src="/icon-192.png" alt="KJapan" width={36} height={36} className="w-9 h-9 rounded-xl shadow-xs" />
                <div>
                  <h3 className="font-black text-[16px] text-[#091426]">KJapan 앱으로 저장</h3>
                  <p className="text-[11px] text-gray-500 font-medium">스토어 설치 없이 3초 만에 홈 화면 추가</p>
                </div>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                aria-label="닫기"
                className="p-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInAppBrowser && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-xl text-[12px] font-semibold leading-relaxed">
                💡 현재 카카오톡·네이버 등 <strong>인앱 브라우저</strong>입니다. 우측 하단(또는 상단) 메뉴에서 <strong>"다른 브라우저(Chrome/Safari)로 열기"</strong>를 먼저 누르시면 앱으로 저장할 수 있습니다.
              </div>
            )}

            {isIos ? (
              <ol className="space-y-2.5 text-[13px] font-semibold text-gray-700">
                <li className="flex items-start gap-2.5 bg-gray-50 p-3 rounded-xl">
                  <span className="w-5 h-5 rounded-full bg-[#091426] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">1</span>
                  <span className="leading-snug">Safari 하단 중앙의 <strong>공유 버튼</strong> <Share className="w-4 h-4 inline text-blue-600 mx-0.5" /> 을 눌러주세요.</span>
                </li>
                <li className="flex items-start gap-2.5 bg-gray-50 p-3 rounded-xl">
                  <span className="w-5 h-5 rounded-full bg-[#091426] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">2</span>
                  <span className="leading-snug">아래로 내려 <strong>"홈 화면에 추가"</strong> <PlusSquare className="w-4 h-4 inline text-gray-800 mx-0.5" /> 를 선택하세요.</span>
                </li>
                <li className="flex items-start gap-2.5 bg-gray-50 p-3 rounded-xl">
                  <span className="w-5 h-5 rounded-full bg-[#091426] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">3</span>
                  <span className="leading-snug">우측 상단 <strong>"추가"</strong>를 누르면 바탕화면에 KJapan 앱 아이콘이 생성됩니다!</span>
                </li>
                <li className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 p-3 rounded-xl">
                  <span className="w-5 h-5 rounded-full bg-amber-700 text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">4</span>
                  <span className="leading-snug text-amber-950">바탕화면 <strong>KJapan 앱 아이콘으로 다시 연 뒤</strong> 「실시간 지진 알림」을 켜시면 잠금화면 속보가 작동합니다.</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-[13px] font-semibold text-gray-700">
                <li className="flex items-start gap-2.5 bg-gray-50 p-3 rounded-xl">
                  <span className="w-5 h-5 rounded-full bg-[#091426] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">1</span>
                  <span className="leading-snug">브라우저 우측 상단 <strong>메뉴(⋮)</strong> 또는 주소창의 <strong>설치 아이콘</strong>을 눌러주세요.</span>
                </li>
                <li className="flex items-start gap-2.5 bg-gray-50 p-3 rounded-xl">
                  <span className="w-5 h-5 rounded-full bg-[#091426] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">2</span>
                  <span className="leading-snug"><strong>"앱 설치"</strong> 또는 <strong>"홈 화면에 추가"</strong>를 선택하세요.</span>
                </li>
                <li className="flex items-start gap-2.5 bg-gray-50 p-3 rounded-xl">
                  <span className="w-5 h-5 rounded-full bg-[#091426] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">3</span>
                  <span className="leading-snug"><strong>"설치"</strong>를 누르면 스마트폰 바탕화면에 일반 앱처럼 바로 저장됩니다!</span>
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowGuideModal(false)}
              className="w-full py-3 bg-[#091426] hover:bg-[#15233a] text-white font-bold rounded-xl text-[14px] cursor-pointer"
            >
              확인했습니다
            </button>
          </div>
        </div>
      )}
    </>
  );
};

