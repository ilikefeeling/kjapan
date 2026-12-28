import React from 'react';
import { X, ShieldAlert, FileText, Lock } from 'lucide-react';

export type LegalDocType = 'privacy' | 'terms' | 'refund';

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ docType, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="법적 고지 및 정책 안내"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-gray-200 max-h-[85vh] overflow-y-auto overscroll-contain space-y-4 text-gray-800">
        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            {docType === 'privacy' ? (
              <Lock className="w-5 h-5 text-blue-600" />
            ) : docType === 'terms' ? (
              <FileText className="w-5 h-5 text-[#091426]" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-amber-600" />
            )}
            <h3 className="font-black text-[17px] text-[#091426]">
              {docType === 'privacy' && '개인정보처리방침'}
              {docType === 'terms' && '서비스 이용약관 및 재난 면책'}
              {docType === 'refund' && '결제·환불 정책 및 사업자 정보'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-[12.5px] leading-relaxed space-y-3 text-gray-700">
          {docType === 'privacy' && (
            <>
              <p><strong>1. 수집하는 개인정보 항목</strong><br />카카오 간편 로그인 시 닉네임, 이메일, 프로필 이미지 및 식별자(UID)를 수집합니다. 대피소 최단거리 계산을 위해 기기 GPS 좌표를 브라우저 내에서 처리하며, 비상 연락처는 사용자 기기(로컬 저장소)에 저장됩니다.</p>
              <p><strong>2. 이용 목적 및 제3자 제공</strong><br />10일 여행 패스 라이선스 관리 및 서비스 제공을 위해 Google Firebase(인증·DB), PayPal(결제 승인), Google Gemini(AI 응급 질의), Google Analytics(서비스 품질 통계)와 연동됩니다.</p>
              <p><strong>3. 보유 기간 및 삭제 요청</strong><br />회원 탈퇴 또는 삭제 요청 시 지체 없이 파기합니다(결제 법정 기록은 전자상거래법에 따라 5년 보관). 문의: <strong>kjapan.office@gmail.com</strong></p>
            </>
          )}

          {docType === 'terms' && (
            <>
              <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-red-900 text-[12px] font-medium">
                <strong>[재난 정보 및 AI 안내 면책 조항]</strong><br />
                본 앱이 제공하는 일본 기상청(JMA) 속보 번역, 오프라인 대피소 정보 및 AI 응급 안내는 여행자 편의를 위한 참고용입니다. 통신 지연·현지 대피소 변경·AI 오답이 발생할 수 있으므로, 실제 재난 발생 시 반드시 일본 기상청(JMA)·지자체·경찰(110)·소방(119)의 공식 지시를 최우선으로 따르시기 바랍니다.
              </div>
              <p><strong>1. 서비스 범위</strong><br />KJapan은 일본 여행객을 위한 실시간 재난 속보 번역, 오프라인 대피소 지도, 응급 회화 및 10일 프리미엄 패스 기능을 제공합니다.</p>
              <p><strong>2. 이용자 의무</strong><br />부정 결제, 자동화 스크립트 남용, 타인 계정 도용 시 서비스 이용이 제한될 수 있습니다.</p>
            </>
          )}

          {docType === 'refund' && (
            <>
              <p><strong>1. 10일 안전 여행 패스 ($1.00 USD)</strong><br />본 상품은 자동 갱신(정기 구독)이 없는 1회성 디지털 이용권이며, 지정한 일본 입국일시로부터 정확히 10일(240시간) 후 자동 만료됩니다.</p>
              <p><strong>2. 청약철회 및 환불 기준</strong><br />패스 개시(입국일시 도래) 전 미사용 상태이거나 결제 오류 발생 시 구매일로부터 7일 이내 전액 환불이 가능합니다. 디지털 서비스 개시 이후에는 전자상거래법 제17조에 따라 청약철회가 제한될 수 있습니다.</p>
              <p><strong>3. 고객지원 및 사업자 안내</strong><br />운영: KJapan 팀<br />이메일: <strong>kjapan.office@gmail.com</strong><br />웹사이트: https://www.kjapan.site</p>
            </>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-[#091426] text-white font-bold rounded-xl hover:bg-[#15233a] cursor-pointer text-[14px]"
        >
          확인했습니다
        </button>
      </div>
    </div>
  );
};

