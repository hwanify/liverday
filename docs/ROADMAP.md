# 로드맵 (매시간 자동 작업용)

목표: 12월 중순까지 MVP 완성 → 바로 이어서 돈 되는 기능(2단계)까지.
**한 번 실행할 때 위에서부터 안 끝난 항목을 큰 덩어리(보통 2개, 최소 1개)로 끝낸다.**
사용자에게 선택을 묻지 않는다. 애매하면 결정하고 `docs/DECISIONS.md`에 한 줄 남긴다.

## 매 실행 순서
1. 동기화: `/home/user/liverday`, 브랜치 `claude/keen-galileo-4m34q6` (없으면 clone 후 checkout, `npm ci`).
2. 이 파일에서 다음 항목 고르기 → 구현.
3. 검증: `npx tsc --noEmit` + `npx expo export -p web` + Playwright로 폰 크기(390×844) 캡처.
4. 작게 여러 번 커밋 → push → Actions 배포 성공 확인.
5. 이 파일 체크 표시 + 메모 → 커밋/push.
6. 사용자 보고(짧게): 바뀐 것, 배포 URL, 폰에서 확인할 것 3줄, 화면 캡처 이미지 전송.
7. 전부 끝나면 매시간 예약 작업 끄기.

## 디자인 기준 (v3, 2026-12-06 사용자 요청으로 교체)
- 밝고 현대적인 카드 UI: 따뜻한 화이트 배경 + 위쪽 은은한 그라데이션, 흰 라운드 카드(24), 부드러운 그림자.
- 색: 코랄 `#FF5D4F`(주색) · 남색 글자 `#1F1B2D` · 보라 `#7466F0`(당길 때·해장) · 민트(완료) · 노랑(간 한마디).
- 글꼴: Pretendard만. 큰 숫자도 Pretendard ExtraBold.
- 아래 탭 바: 홈 · 기록 · 당길 때 · 나. 간 캐릭터는 매끈한 플랫 벡터(그라데이션 몸통).
- 썬플라워는 구조·느낌만 참고. 문구·그림은 직접 만든 것만.

## MVP
- [x] **R0 현대적 리디자인(v3)**: 탭 바, 진행 링 홈, 카드형 체크인·기록, 단계별 온보딩 + '내 계획'(1달·1년 아낄 돈), 새 간 캐릭터.
- [x] **R1 디자인 v2 적용**: 폰트 번들(expo-font), 테마, 손그림 Liver(5단계+해장), 메인=일력 레이아웃, 설정 화면 리스타일.
- [x] **R2 하루 체크인 + 다시 마신 날**: 안 마심/적당히/과음, 기분 5단계, 메모. 어제 것도 기록 가능. 마신 날은 지우지 않고 남김. 해장 모드 문구. 메인 '이번 주'를 실제 기록으로. 기록 화면(월 달력 + 목록).
- [x] **R3 술 당길 때 + 위기 안내**: 1분 호흡 가이드(애니메이션), 회식 거절 멘트 카드(복사 버튼), 위기 안내 화면(1577-0199 전화 링크). 메인/체크인/해장 모드에서 진입.
- [x] **R4 마일스톤 + 공유 이미지**: 3·7·30·100일 축하 화면. 간이영수증/일력 카드 이미지 저장·공유(웹: SVG→canvas→PNG 다운로드/공유, 네이티브: 같은 SVG를 PNG로).
- [x] **R5 유료 화면 + 퍼널**: 설정 끝에 '내 계획'(1달·1년 아낄 돈) → 유료 화면(7일 무료, 연간 29,000원 기본 선택, 월 4,900원, 결제 미연결 안내, 닫기 쉬움). 진입점: 온보딩 끝, 7일 마일스톤, Pro 기능 탭. `ProGate` 적용.
- [x] **R6 칭찬 도장(보상 루프)**: 쉬는 날마다 도장 1개 + 그날의 간 한마디 카드 수집. 도장판 화면. 특별 도장·간 의상은 Pro.
- [x] **R7 회식 생존 가이드**: 짧은 글 8개(거절 멘트, 사이다 건배, 2차 빠지기, 주말 루틴 등). 3개 무료, 나머지 Pro. 의학 주장 금지.
- [x] **R8 설정/데이터**: 설정 수정, 데이터 내보내기(JSON), 전체 초기화(웹에서도 되는 확인창), 개인정보 안내, 버전 5번 탭하면 Pro 미리보기(개발용).
- [x] **R9 리포트(Pro)**: 월간 리포트 — 주별 쉰 날, 아낀 돈 누적, 요일별 마신 날(SVG 차트).
- [x] **R10 PWA**: 홈 화면에 추가(manifest, 아이콘, theme-color). 폰에서 앱처럼 열리게.
- [x] **R11 출시 준비**: 새 간 캐릭터로 앱 아이콘/스플래시 생성, `docs/STORE.md`(스토어 문구·키워드·스크린샷 6장 자동 캡처), 단위 테스트(jest-expo: stats/date). 개발용 Pro 미리보기 끄기(`PRO_PREVIEW_ENABLED=false`).

## 2단계 (MVP 후 바로)
- [x] **S1 간 대리 AI 코치 UI**: 채팅 화면(시안 3), 무료 하루 3번 / Pro 무제한, 서버 미설정이면 데모 응답.
- [x] **S2 코치 서버리스 함수**: `server/coach/` Cloudflare Worker(키는 환경변수, Pro 확인, 호출 제한, 안전 규칙 고정). 배포 방법 문서.
- [x] **S3 RevenueCat 어댑터**: `PurchasesAdapter` 구현(react-native-purchases), 웹은 무료 유지. EAS 개발 빌드 안내.
- [x] **S4 알림(네이티브만)**: 저녁 체크인 알림, 금요일 회식 전 응원. 웹은 숨김.

## 메모
- R0~R11, S1~S4 완료(12/6). Pro 기능: 금색 도장, 카드 테마 3종, 가이드 5편, 월간 리포트 그래프 3개, 코치 무제한. ⚠ 출시 전 `PRO_PREVIEW_ENABLED=false`(ProProvider). 앱 아이콘(간 캐릭터)은 R10에서 이미 만듦(assets/, public/icons/, 다시 만들 땐 스크래치 icons.js 방식: SVG→Playwright 캡처). R11: 아이콘·STORE.md·스토어 스크린샷 6장(docs/store)·jest 15개(CI에서 실행). 출시 직전 할 일은 STORE.md '출시 전 체크'. S1: /coach 채팅(무료 하루 3번·Pro 무제한, 위기 단어는 기기에서 먼저 잡아 1577-0199/109 안내), `EXPO_PUBLIC_COACH_URL` 없으면 체험 답. S2: server/coach(Worker, @anthropic-ai/sdk, claude-opus-5-5 low effort, fallbacks default), 폰으로 켜는 법은 server/coach/README.md(사용자가 Cloudflare·Anthropic 키를 GitHub Secrets에 넣고 Run workflow → COACH_URL 변수). ⚠ 비용: Pro 무제한이면 모델/한도 결정 필요(README). S3: adapter.native.ts(RevenueCat, 키는 EAS 환경변수 EXPO_PUBLIC_RC_*), 웹은 결제 없음. 설정 순서 docs/PAYMENTS.md. S4: src/features/notify(웹 숨김, 네이티브 expo-notifications 로컬 알림만). 저녁 9시는 7일치 날짜 예약(오늘 기록하면 오늘 건 빠짐, 앱 안 열면 7일 뒤 조용), 금요일 17:30 매주. 알림 누르면 /checkin·/guide. 공유 카드 앱판: src/features/share(CardView를 view-shot으로 1080×1920 PNG → expo-sharing 공유 창, 웹은 canvas 그대로). 개인정보처리방침·이용약관(legal.json → 앱 화면 + /privacy/·/terms/ 정적). 자랑 카드 테마 4종(피치 무료, 밤하늘·민트·햇살 Pro: 미리 보기 무료, 저장할 때 유료 화면). 다음 실행: 출시 전 체크 남은 것 점검 → 성장 장치(친구 초대/공유 동선) 검토.
- GitHub Pages가 아직 꺼져 있으면 보고 끝에 한 줄로 다시 안내(Settings → Pages → gh-pages).
- 2026-12-06 MVP·2단계 전부 완료 → 매시간 자동 작업 끔. 다시 켜면 할 후보(3단계): ① 친구 초대·공유 동선(마일스톤 화면에서 바로 카드 공유) ② 체험 끝나기 전 안내 알림(앱) ③ 코치 서버 켜기 + 모델/한도 결정 ④ 스토어 제출(EAS Build, RevenueCat 키, legal.json contact, PRO_PREVIEW_ENABLED=false).
