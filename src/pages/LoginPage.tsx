import React, { useState } from 'react';
import { MessageCircle, ShieldCheck, CheckCircle2, ArrowRight, User } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (userData: any, token?: string) => void;
  onClose?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);

  // 개발 환경(DEV)에서 ?admin=true 일 때만 테스트 로그인 버튼 표시 (프로덕션 완전 차단)
  const isAdminMode = Boolean((import.meta as any).env?.DEV) && window.location.search.includes('admin=true');

  const handleKakaoLogin = async (type: 'real' | 'mock_admin') => {
    if (type === 'real') {
      const KAKAO_CLIENT_ID = (import.meta as any).env?.VITE_KAKAO_CLIENT_ID || "";
      if (!KAKAO_CLIENT_ID) {
        alert("카카오 로그인 환경변수(VITE_KAKAO_CLIENT_ID)가 설정되지 않았습니다.");
        return;
      }
      const KAKAO_REDIRECT_URI = window.location.origin + "/";
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      const oauthState = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      try {
        sessionStorage.setItem('kakao_oauth_state', oauthState);
      } catch { /* ignore */ }
      const kakaoAuthUrl = `https://kauth.kakao.com/oauth/authorize?client_id=${encodeURIComponent(KAKAO_CLIENT_ID)}&redirect_uri=${encodeURIComponent(KAKAO_REDIRECT_URI)}&response_type=code&state=${encodeURIComponent(oauthState)}`;
      window.location.href = kakaoAuthUrl;
      return;
    }

    if (!(import.meta as any).env?.DEV) return;

    // 개발 환경 전용 테스트 로그인 (서버 인증 성공 시에만 로그인 허용)
    setLoading(true);
    const mockUser = {
      id: 'admin_999',
      uid: 'kakao_admin_999',
      kakaoId: 'admin_999',
      nickname: '시스템 관리자',
      email: 'admin@kjapan.site',
      profileImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=100&q=80',
      role: 'ADMIN',
      isPremium: true,
      premiumExpiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString()
    };

    try {
      const res = await fetch('/api/auth/kakao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mockUser })
      });

      const data = await res.json();
      setLoading(false);
      if (res.ok && data?.success && data?.user) {
        onLoginSuccess(data.user, data.token);
      } else {
        alert(data?.error || '개발자 테스트 로그인이 비활성화되어 있습니다.');
      }
    } catch {
      setLoading(false);
      alert('서버와 통신할 수 없습니다.');
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-200 card-shadow space-y-6 max-w-sm mx-auto text-center">
      {/* Icon & Title Header */}
      <div className="space-y-2">
        <div className="w-14 h-14 bg-[#FEE500] text-gray-900 rounded-2xl mx-auto flex items-center justify-center font-black shadow-md">
          <MessageCircle className="w-8 h-8 fill-gray-900" />
        </div>
        <h2 className="font-black text-[20px] text-[#091426]">카카오 간편 로그인</h2>
        <p className="text-[12px] font-semibold text-gray-500">
          복잡한 가입 없이 1초 만에 카카오로 시작하세요.<br/>오프라인 대피소 다운로드와 10일 프리미엄 라이선스를 안전하게 보관합니다.
        </p>
      </div>

      {/* Benefits checklist */}
      <div className="bg-gray-50 p-4 rounded-xl text-left space-y-2 border border-gray-100 text-[12px] font-medium text-gray-700">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>오프라인 대피소 DB 및 비상 연락처 자동 저장</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>PayPal $1 USD 10일 프리미엄 라이선스 연동</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>기기 분실 시에도 100% 안전한 클라우드 동기화</span>
        </div>
      </div>

      {/* Kakao Login Buttons */}
      <div className="space-y-3">
        <button
          onClick={() => handleKakaoLogin('real')}
          disabled={loading}
          className="w-full bg-[#FEE500] hover:bg-[#FADA0A] active:scale-[0.98] text-[#191919] font-extrabold py-3.5 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <MessageCircle className="w-5 h-5 fill-[#191919]" />
          <span>{loading ? '연결 중...' : '카카오로 1초만에 시작하기'}</span>
        </button>
        
        {isAdminMode && (
          <button
            onClick={() => handleKakaoLogin('mock_admin')}
            disabled={loading}
            className="w-full bg-gray-800 hover:bg-gray-900 active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="text-sm">관리자 전용 우회 로그인 (테스트용)</span>
          </button>
        )}
      </div>

      {onClose && (
        <button onClick={onClose} className="text-[12px] font-bold text-gray-400 hover:text-gray-600">
          다음에 로그인하기
        </button>
      )}
    </div>
  );
};
