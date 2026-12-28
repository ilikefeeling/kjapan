import React from 'react';
import { MapPin, HeartHandshake, Volume2, Sparkles } from 'lucide-react';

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
      {/* 1. 오프라인 대피소 (High-Contrast Deep Blue) */}
      <button
        onClick={onFindShelter}
        className="relative bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-[0.98] text-white rounded-2xl p-4 min-h-[136px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
      >
        <div className="flex items-start justify-between gap-1 w-full">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <span className="text-[9.5px] font-black bg-emerald-400 text-[#091426] px-2 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            OFFLINE
          </span>
        </div>
        <div className="space-y-0.5 mt-3">
          <span className="block text-[16px] font-black tracking-tight leading-snug break-keep">
            오프라인 대피소
          </span>
          <span className="block text-[11.5px] font-medium text-blue-100 leading-snug break-keep">
            통신 끊겨도 최단 피난소
          </span>
        </div>
      </button>

      {/* 2. 한국어 재난 속보 (High-Contrast Deep Navy + Amber) */}
      <button
        onClick={onOpenSimulate}
        className="relative bg-[#0F172A] hover:bg-[#1E293B] active:scale-[0.98] text-white rounded-2xl p-4 min-h-[136px] flex flex-col justify-between text-left shadow-md transition-transform duration-150 cursor-pointer overflow-hidden border border-amber-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        <div className="flex items-start justify-between gap-1 w-full">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
          </div>
          <span className="text-[9.5px] font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full tracking-tight whitespace-nowrap">
            음성 체험
          </span>
        </div>
        <div className="space-y-0.5 mt-3">
          <span className="block text-[16px] font-black tracking-tight leading-snug break-keep">
            한국어 재난 속보
          </span>
          <span className="block text-[11.5px] font-medium text-slate-300 leading-snug break-keep">
            JMA 경보·사이렌 듣기
          </span>
        </div>
      </button>

      {/* 3. 가족 안심 핑 (Clean White Card + Crimson Accent) */}
      <button
        onClick={onOpenContacts}
        className="relative bg-white hover:bg-red-50/40 active:scale-[0.98] text-[#091426] rounded-2xl p-4 min-h-[136px] flex flex-col justify-between text-left border border-gray-200/90 card-shadow transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-600" aria-hidden="true" />
        <div className="flex items-start justify-between gap-1 w-full pt-0.5">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5 text-red-600" aria-hidden="true" />
          </div>
          <span className="text-[9.5px] font-bold bg-red-50 text-red-700 px-2 py-0.5 rounded-full whitespace-nowrap">
            무사함 알림
          </span>
        </div>
        <div className="space-y-0.5 mt-3">
          <span className="block text-[16px] font-black tracking-tight leading-snug break-keep">
            가족 안심 핑
          </span>
          <span className="block text-[11.5px] font-medium text-gray-500 leading-snug break-keep">
            국내 가족에게 원터치 전송
          </span>
        </div>
      </button>

      {/* 4. AI 긴급 도우미 (Clean White Card + Amber Accent) */}
      <button
        onClick={onOpenAiAssist}
        className="relative bg-white hover:bg-amber-50/40 active:scale-[0.98] text-[#091426] rounded-2xl p-4 min-h-[136px] flex flex-col justify-between text-left border border-gray-200/90 card-shadow transition-transform duration-150 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" aria-hidden="true" />
        <div className="flex items-start justify-between gap-1 w-full pt-0.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-amber-600" aria-hidden="true" />
          </div>
          <span className="text-[9.5px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full whitespace-nowrap">
            Gemini AI
          </span>
        </div>
        <div className="space-y-0.5 mt-3">
          <span className="block text-[16px] font-black tracking-tight leading-snug break-keep">
            AI 긴급 도우미
          </span>
          <span className="block text-[11.5px] font-medium text-gray-500 leading-snug break-keep">
            대피·일본어 실시간 질문
          </span>
        </div>
      </button>
    </section>
  );
};
