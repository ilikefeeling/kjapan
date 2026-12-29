import React from 'react';
import { MapPin, Volume2, HeartHandshake, Sparkles } from 'lucide-react';
import { PushNotificationButton } from './PushNotificationButton';
import { PwaInstallButton } from './PwaInstallButton';

interface MainActionButtonsProps {
  onFindShelter: () => void;
  onOpenManual?: () => void;
  onOpenContacts: () => void;
  onOpenSimulate: () => void;
  onOpenAiAssist: () => void;
  onPushStatusMessage?: (msg: string) => void;
  onPushSubscriptionChange?: (endpoint: string) => void;
}

export const MainActionButtons: React.FC<MainActionButtonsProps> = ({
  onFindShelter,
  onOpenContacts,
  onOpenSimulate,
  onOpenAiAssist,
  onPushStatusMessage,
  onPushSubscriptionChange,
}) => {
  return (
    <section aria-label="대표 안전 서비스" className="grid grid-cols-2 gap-3">
      {/* 1. 오프라인 대피소 (Cobalt Blue #1D4ED8) */}
      <button
        type="button"
        onClick={onFindShelter}
        className="relative bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-[0.98] text-white rounded-2xl p-3.5 min-h-[124px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
      >
        <div className="flex items-center justify-between w-full">
          <MapPin className="w-4 h-4 text-blue-200 shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-black bg-emerald-300 text-[#064e3b] px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            OFFLINE
          </span>
        </div>
        <div className="space-y-0.5">
          <span className="block text-[17px] font-black tracking-tight leading-snug break-keep">
            오프라인 대피소
          </span>
          <span className="block text-[11.5px] font-semibold text-blue-100 leading-snug break-keep">
            통신 끊겨도 최단 피난소
          </span>
        </div>
      </button>

      {/* 2. 한국어 재난 속보 (Deep Navy #0F172A) */}
      <button
        type="button"
        onClick={onOpenSimulate}
        className="relative bg-[#0F172A] hover:bg-[#1E293B] active:scale-[0.98] text-white rounded-2xl p-3.5 min-h-[124px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden border border-amber-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        <div className="flex items-center justify-between w-full">
          <Volume2 className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-extrabold bg-amber-400/20 text-amber-200 border border-amber-400/30 px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            음성 체험
          </span>
        </div>
        <div className="space-y-0.5">
          <span className="block text-[17px] font-black tracking-tight leading-snug break-keep">
            한국어 재난 속보
          </span>
          <span className="block text-[11.5px] font-semibold text-slate-200 leading-snug break-keep">
            JMA 경보·사이렌 듣기
          </span>
        </div>
      </button>

      {/* 3. 가족 안심 핑 (Crimson Red #B91C1C - WCAG AA 5.9:1+) */}
      <button
        type="button"
        onClick={onOpenContacts}
        className="relative bg-[#B91C1C] hover:bg-[#991B1B] active:scale-[0.98] text-white rounded-2xl p-3.5 min-h-[124px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
      >
        <div className="flex items-center justify-between w-full">
          <HeartHandshake className="w-4 h-4 text-red-100 shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-extrabold bg-white/20 text-white px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            무사함 알림
          </span>
        </div>
        <div className="space-y-0.5">
          <span className="block text-[17px] font-black tracking-tight leading-snug break-keep">
            가족 안심 핑
          </span>
          <span className="block text-[11.5px] font-semibold text-white/95 leading-snug break-keep">
            국내 가족에게 원터치 전송
          </span>
        </div>
      </button>

      {/* 4. AI 긴급 도우미 (Deep Violet #5B21B6) */}
      <button
        type="button"
        onClick={onOpenAiAssist}
        className="relative bg-[#5B21B6] hover:bg-[#4C1D95] active:scale-[0.98] text-white rounded-2xl p-3.5 min-h-[124px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2"
      >
        <div className="flex items-center justify-between w-full">
          <Sparkles className="w-4 h-4 text-violet-200 shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-extrabold bg-white/20 text-white px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            Gemini AI
          </span>
        </div>
        <div className="space-y-0.5">
          <span className="block text-[17px] font-black tracking-tight leading-snug break-keep">
            AI 긴급 도우미
          </span>
          <span className="block text-[11.5px] font-semibold text-violet-100 leading-snug break-keep">
            대피·일본어 실시간 질문
          </span>
        </div>
      </button>

      {/* 5. 실시간 지진 알림 (Amber #B45309 / Emerald Tile) */}
      <PushNotificationButton
        variant="tile"
        onStatusMessage={onPushStatusMessage}
        onSubscriptionChange={onPushSubscriptionChange}
      />

      {/* 6. 홈 화면 앱 저장 (Deep Teal Tile) */}
      <PwaInstallButton variant="tile" onStatusMessage={onPushStatusMessage} />
    </section>
  );
};
