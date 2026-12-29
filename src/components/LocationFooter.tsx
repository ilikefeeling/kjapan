import React from 'react';
import { RefreshCw, MapPin } from 'lucide-react';

interface LocationFooterProps {
  locationKr: string;
  locationJp: string;
  lat: number;
  lng: number;
  onRefreshGps: () => void;
  onChangeLocationPreset?: (city: 'tokyo' | 'osaka' | 'kyoto' | 'fukuoka') => void;
}

export const LocationFooter: React.FC<LocationFooterProps> = ({
  locationKr,
  locationJp,
  lat,
  lng,
  onRefreshGps,
  onChangeLocationPreset
}) => {
  return (
    <section
      aria-label="현재 위치 정보"
      className="bg-white rounded-2xl p-3.5 border border-gray-200/80 card-shadow space-y-2.5 w-full"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-[#091426]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-extrabold text-[14px] text-[#091426] leading-tight truncate">
              {locationKr}
            </p>
            <p className="text-[11px] font-medium text-gray-600 truncate tabular-nums">
              {locationJp} · {lat.toFixed(2)}, {lng.toFixed(2)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefreshGps}
          aria-label="현재 GPS 위치 갱신"
          className="min-h-[40px] flex items-center gap-1 bg-gray-100 hover:bg-gray-200 active:scale-95 px-3 py-1.5 rounded-lg text-[11.5px] font-bold text-gray-800 shrink-0 cursor-pointer transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>위치 갱신</span>
        </button>
      </div>

      {onChangeLocationPreset && (
        <div className="flex items-center gap-1.5 pt-2 border-t border-gray-100 text-[11.5px] font-bold">
          <span className="text-gray-600 shrink-0 mr-0.5">지역</span>
          <button
            type="button"
            onClick={() => onChangeLocationPreset('tokyo')}
            aria-pressed={locationKr.includes('도쿄')}
            className={`flex-1 min-h-[40px] py-1.5 rounded-lg cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
              locationKr.includes('도쿄')
                ? 'bg-[#091426] text-white'
                : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200/80'
            }`}
          >
            도쿄 시부야
          </button>
          <button
            type="button"
            onClick={() => onChangeLocationPreset('osaka')}
            aria-pressed={locationKr.includes('오사카')}
            className={`flex-1 min-h-[40px] py-1.5 rounded-lg cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
              locationKr.includes('오사카')
                ? 'bg-[#091426] text-white'
                : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200/80'
            }`}
          >
            오사카 난바
          </button>
          <button
            type="button"
            onClick={() => onChangeLocationPreset('fukuoka')}
            aria-pressed={locationKr.includes('후쿠오카')}
            className={`flex-1 min-h-[40px] py-1.5 rounded-lg cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
              locationKr.includes('후쿠오카')
                ? 'bg-[#091426] text-white'
                : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200/80'
            }`}
          >
            후쿠오카
          </button>
        </div>
      )}
    </section>
  );
};
