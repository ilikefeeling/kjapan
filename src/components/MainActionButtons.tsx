import React from 'react';

interface MainActionButtonsProps {
  onFindShelter: () => void;
  onOpenManual?: () => void;
  onOpenContacts: () => void;
  onOpenSimulate: () => void;
  onOpenAiAssist: () => void;
}

export const MainActionButtons: React.FC<MainActionButtonsProps> = ({
  onFindShelter,
  onOpenContacts,
  onOpenSimulate,
  onOpenAiAssist
}) => {
  return (
    <section aria-label="대표 안전 서비스" className="grid grid-cols-2 gap-3">
      {/* 1. 오프라인 대피소 (Cobalt Blue #1D4ED8) */}
      <button
        onClick={onFindShelter}
        className="relative bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-[0.98] text-white rounded-2xl p-4 min-h-[152px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
      >
        <div className="flex justify-end w-full">
          <span className="text-[10px] font-black bg-emerald-300 text-[#064e3b] px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            OFFLINE
          </span>
        </div>
        <div className="space-y-1">
          <span className="block text-[18px] font-black tracking-tight leading-snug break-keep">
            오프라인 대피소
          </span>
          <span className="block text-[12px] font-semibold text-blue-100 leading-snug break-keep">
            통신 끊겨도 최단 피난소
          </span>
        </div>
      </button>

      {/* 2. 한국어 재난 속보 (Deep Navy #0F172A) */}
      <button
        onClick={onOpenSimulate}
        className="relative bg-[#0F172A] hover:bg-[#1E293B] active:scale-[0.98] text-white rounded-2xl p-4 min-h-[152px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden border border-amber-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        <div className="flex justify-end w-full">
          <span className="text-[10px] font-extrabold bg-amber-400/20 text-amber-200 border border-amber-400/30 px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            음성 체험
          </span>
        </div>
        <div className="space-y-1">
          <span className="block text-[18px] font-black tracking-tight leading-snug break-keep">
            한국어 재난 속보
          </span>
          <span className="block text-[12px] font-semibold text-slate-300 leading-snug break-keep">
            JMA 경보·사이렌 듣기
          </span>
        </div>
      </button>

      {/* 3. 가족 안심 핑 (Crimson Red #DC2626) */}
      <button
        onClick={onOpenContacts}
        className="relative bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.98] text-white rounded-2xl p-4 min-h-[152px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
      >
        <div className="flex justify-end w-full">
          <span className="text-[10px] font-extrabold bg-white/20 text-white px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            무사함 알림
          </span>
        </div>
        <div className="space-y-1">
          <span className="block text-[18px] font-black tracking-tight leading-snug break-keep">
            가족 안심 핑
          </span>
          <span className="block text-[12px] font-semibold text-red-100 leading-snug break-keep">
            국내 가족에게 원터치 전송
          </span>
        </div>
      </button>

      {/* 4. AI 긴급 도우미 (Deep Violet #5B21B6) */}
      <button
        onClick={onOpenAiAssist}
        className="relative bg-[#5B21B6] hover:bg-[#4C1D95] active:scale-[0.98] text-white rounded-2xl p-4 min-h-[152px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2"
      >
        <div className="flex justify-end w-full">
          <span className="text-[10px] font-extrabold bg-white/20 text-white px-2.5 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            Gemini AI
          </span>
        </div>
        <div className="space-y-1">
          <span className="block text-[18px] font-black tracking-tight leading-snug break-keep">
            AI 긴급 도우미
          </span>
          <span className="block text-[12px] font-semibold text-violet-100 leading-snug break-keep">
            대피·일본어 실시간 질문
          </span>
        </div>
      </button>
    </section>
  );
};
