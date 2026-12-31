import React from 'react';
import { Languages, UserCheck, LogIn, LogOut, CreditCard, Sparkles } from 'lucide-react';

interface HeaderBarProps {
  isOnline: boolean;
  onToggleOnline: () => void;
  onGoHome: () => void;
  onOpenTranslate: () => void;
  onOpenPass: () => void;
  onOpenSimulate: () => void;
  onOpenAiAssist: () => void;
  onOpenLogin: () => void;
  onOpenPayment: () => void;
  onOpenAdmin: () => void;
  onLogout?: () => void;
  user: any;
  alertLevel: 'SAFETY' | 'WARNING' | 'DANGER';
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  onGoHome,
  onOpenTranslate,
  onOpenPass,
  onOpenAiAssist,
  onOpenLogin,
  onOpenPayment,
  onLogout,
  user,
}) => {
  const isPremiumActive =
    user?.isPremium && user?.premiumExpiresAt && new Date(user.premiumExpiresAt).getTime() > Date.now();

  return (
    <div className="fixed top-0 left-0 right-0 w-full z-40 bg-[#fbf8fa]">
      <header className="w-full bg-[#fbf8fa] shadow-sm border-b border-[#c5c6cd]/30">
        <div className="max-w-md mx-auto w-full grid grid-cols-[1fr_auto_1fr] items-center gap-1 px-3 sm:px-4 h-[68px]">
          <div className="flex items-center gap-0.5 justify-self-start">
            <button
              type="button"
              onClick={onOpenTranslate}
              aria-label="일본어 응급 회화 열기"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#091426] hover:bg-[#f0edef] active:scale-95 transition-colors transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              title="일본어 응급 회화"
            >
              <Languages className="w-6 h-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenAiAssist}
              aria-label="AI 긴급 재난 도우미 열기"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-amber-700 hover:bg-amber-50 active:scale-95 transition-colors transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              title="AI 긴급 재난 도우미"
            >
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onGoHome}
              translate="no"
              aria-label="KJapan 홈 화면으로 이동"
              title="홈 화면으로 이동"
              className="min-h-[44px] px-2 flex items-center font-black text-[21px] sm:text-[23px] text-[#091426] tracking-tight hover:opacity-75 active:scale-95 transition-opacity transition-transform cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              KJapan
            </button>
            {isPremiumActive && (
              <span className="text-[11px] font-black bg-emerald-700 text-white px-2 py-0.5 rounded whitespace-nowrap">
                패스 활성
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 justify-self-end shrink-0">
            {!isPremiumActive && (
              <button
                type="button"
                onClick={onOpenPayment}
                aria-label="$1 10일 안전 패스 결제"
                className="min-h-[40px] px-2.5 sm:px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-black text-[13px] flex items-center gap-1 shadow-sm cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
                title="PayPal $1 10일 라이선스 결제"
              >
                <CreditCard className="w-4 h-4 text-amber-300" aria-hidden="true" />
                <span>$1</span>
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg border border-gray-200 shrink-0">
                <button
                  type="button"
                  onClick={onOpenPass}
                  aria-label="내 패스 및 프로필 보기"
                  className="min-w-[36px] min-h-[36px] px-1.5 rounded-md hover:bg-gray-200 flex items-center gap-1.5 text-[13px] font-bold text-gray-800 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  title="프로필 및 이용권 보기"
                >
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={`${user.nickname || '여행자'} 프로필`} className="w-7 h-7 rounded-full border border-gray-300 object-cover shrink-0" />
                  ) : (
                    <UserCheck className="w-5 h-5 text-gray-800 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    aria-label="로그아웃"
                    className="min-w-[36px] min-h-[36px] px-2 rounded-md bg-red-100 hover:bg-red-200 text-red-700 font-extrabold text-[12px] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    title="로그아웃"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="min-h-[40px] px-2.5 sm:px-3 rounded-lg bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] font-black text-[13px] flex items-center gap-1 shadow-sm cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1"
                title="카카오톡 로그인"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>로그인</span>
              </button>
            )}
          </div>
        </div>
      </header>
    </div>
  );
};
