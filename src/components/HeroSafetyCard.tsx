import React from 'react';
import { TranslatedAlert } from '../types/jma';
import { VolumeX, ShieldCheck, AlertTriangle, Radio, Navigation, WifiOff, X } from 'lucide-react';

interface HeroSafetyCardProps {
  currentAlert: TranslatedAlert | null;
  onFindShelter: () => void;
  onStopAudio: () => void;
  onDismissAlert?: () => void;
  isAudioPlaying: boolean;
  isOnline?: boolean;
  isPaidUser?: boolean;
  onOpenPayment?: () => void;
}

export const HeroSafetyCard: React.FC<HeroSafetyCardProps> = ({
  currentAlert,
  onFindShelter,
  onStopAudio,
  onDismissAlert,
  isAudioPlaying,
  isOnline = true,
  isPaidUser = false,
  onOpenPayment,
}) => {
  const isEmergency = currentAlert && currentAlert.alertLevel !== 'SAFETY';

  if (!isEmergency) {
    return (
      <div className="grid grid-cols-2 gap-2.5">
        {/* Safe Status Card */}
        <div className="bg-white rounded-xl p-3 flex flex-col justify-center border border-[#c5c6cd]/50 card-shadow gap-1.5 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#047857]"></div>
          <div className="flex items-center gap-2 pl-1.5">
            <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#047857]" aria-hidden="true" />
            </div>
            <span className="font-black text-[15px] text-[#047857]">안전</span>
          </div>
          <p className="text-[11.5px] font-medium text-gray-600 pl-1.5 leading-snug break-keep">
            감지된 재난 없음
          </p>
        </div>

        {/* Monitoring Status Card (truthful offline / free / paid states) */}
        {!isOnline ? (
          <div className="bg-white rounded-xl p-3 flex flex-col justify-center border border-amber-300/70 card-shadow gap-1.5 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-600"></div>
            <div className="flex items-center gap-2 pl-1.5">
              <div className="w-7 h-7 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                <WifiOff className="w-4 h-4 text-amber-700" aria-hidden="true" />
              </div>
              <span className="font-bold text-[13px] text-amber-900 leading-tight break-keep">오프라인 모드</span>
            </div>
            <p className="text-[11px] font-semibold text-amber-800 pl-1.5 leading-snug break-keep">
              로컬 대피소 지도 활성
            </p>
          </div>
        ) : isPaidUser ? (
          <div className="bg-white rounded-xl p-2.5 sm:p-3 flex flex-col justify-center border border-[#c5c6cd]/50 card-shadow gap-1.5 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
            <div className="flex items-center gap-1.5 pl-1.5">
              <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <span className="relative flex h-3 w-3" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-extrabold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded w-fit mb-0.5 leading-none">
                  JMA 연동
                </span>
                <span className="font-bold text-[12.5px] text-blue-900 tracking-tight leading-tight break-keep">
                  실시간 모니터링 중
                </span>
              </div>
            </div>
            <p className="text-[11px] font-semibold text-[#047857] pl-1.5 leading-tight tabular-nums">
              수신 상태 정상
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenPayment}
            className="bg-white hover:bg-blue-50/40 rounded-xl p-2.5 sm:p-3 flex flex-col justify-center text-left border border-blue-200 card-shadow gap-1 overflow-hidden relative cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600"></div>
            <div className="flex items-center gap-1.5 pl-1.5">
              <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <span className="relative flex h-3 w-3" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-extrabold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded w-fit mb-0.5 leading-none">
                  JMA 기상청 연동
                </span>
                <span className="font-bold text-[12.5px] text-blue-900 tracking-tight leading-tight break-keep">
                  실시간 경보 대기
                </span>
              </div>
            </div>
            <p className="text-[11px] font-bold text-blue-700 pl-1.5 leading-tight break-keep">
              $1 패스로 경보 켜기 →
            </p>
          </button>
        )}
      </div>
    );
  }

  // Emergency Alert View
  const isDanger = currentAlert.alertLevel === 'DANGER';
  const themeColor = isDanger ? 'bg-red-700' : 'bg-amber-600';
  const textColor = isDanger ? 'text-red-700' : 'text-amber-800';
  const borderColor = isDanger ? 'border-red-600' : 'border-amber-500';

  return (
    <section
      role="alert"
      aria-live="assertive"
      className={`relative bg-red-50/95 rounded-xl p-4 border-2 ${borderColor} card-shadow-lg overflow-hidden`}
    >
      <div className={`absolute top-0 left-0 w-2.5 h-full ${themeColor}`}></div>

      <div className="flex justify-between items-start gap-2 mb-2 pl-2">
        <div className="flex items-center flex-wrap gap-1.5">
          <AlertTriangle className={`w-5 h-5 ${textColor} shrink-0`} aria-hidden="true" />
          <span className={`font-black text-[12px] px-2 py-0.5 rounded text-white ${themeColor}`}>
            {currentAlert.intensityKr}
          </span>
          <span className="font-bold text-[13.5px] text-gray-900">{currentAlert.locationKr}</span>
        </div>
        {onDismissAlert && (
          <button
            type="button"
            onClick={onDismissAlert}
            aria-label="경보 닫기"
            className="min-w-[36px] min-h-[36px] rounded-full bg-white/80 hover:bg-white border border-gray-300 text-gray-700 flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            title="경보 닫기"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="pl-2 mb-3">
        <h2 className={`font-extrabold text-[19px] ${textColor} leading-snug mb-1.5 break-keep`}>
          {currentAlert.pushTitle}
        </h2>
        <p className="text-[14px] font-bold text-gray-900 bg-white/90 p-2.5 rounded-lg border border-red-200 break-keep">
          🚨 {currentAlert.pushBody}
        </p>
      </div>

      <div className="pl-2 bg-white/90 p-3 rounded-lg border border-red-200 mb-3 space-y-1.5">
        <div className="font-bold text-[13px] text-gray-800 flex items-center gap-1.5">
          <Radio className="w-4 h-4 text-red-700" aria-hidden="true" />
          <span>즉시 행동 지침 (한국어)</span>
        </div>
        {currentAlert.actionGuideKr.map((guide, idx) => (
          <p key={idx} className="text-[13px] font-medium text-gray-800 leading-snug break-keep">
            • {guide}
          </p>
        ))}
      </div>

      <div className="pl-2 flex flex-col gap-2">
        {isAudioPlaying && (
          <button
            type="button"
            onClick={onStopAudio}
            className="w-full min-h-[44px] bg-gray-900 hover:bg-black text-white font-extrabold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <VolumeX className="w-4 h-4" aria-hidden="true" />
            <span>사이렌 · 음성 안내 끄기</span>
          </button>
        )}
        <button
          type="button"
          onClick={onFindShelter}
          className="w-full min-h-[48px] bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform cursor-pointer text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <Navigation className="w-5 h-5 fill-white" aria-hidden="true" />
          <span>가장 가까운 대피소 즉시 찾기</span>
        </button>
      </div>
    </section>
  );
};
