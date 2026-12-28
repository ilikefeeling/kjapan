# KJapan — 일본 여행 실시간 한국어 재난경보 & 오프라인 대피소 PWA

일본 여행객을 위한 실시간 일본 기상청(JMA) 재난 속보 한국어 번역·음성 안내, 오프라인 대피소 지도(Leaflet + IndexedDB), 일본어 응급 회화, AI 긴급 재난 도우미(Gemini 2.5 Flash), 10일 안전 여행 패스(PayPal \$1 USD) 웹앱입니다.

## 기술 스택
- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS 4, Leaflet, PWA Service Worker (`public/sw.js`)
- **Backend**: Node.js 22, Express 4, Firebase Admin SDK (Cloud Firestore), Google Gemini API, PayPal Orders v2 API, Kakao OAuth 2.0
- **Deploy**: Google Cloud Run (`asia-northeast1` Tokyo), `Dockerfile`

## 로컬 실행
```bash
npm install
cp .env.example .env   # 실제 키 입력
npm run dev            # 개발 서버 (http://localhost:3000)
```

## 프로덕션 빌드 및 실행
```bash
npm run lint           # TypeScript 타입 검사
npm run build          # dist/ (프론트) + dist-server/server.cjs (백엔드)
npm start              # 프로덕션 서버 기동
```
