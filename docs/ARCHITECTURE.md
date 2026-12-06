# 구조

```
src/
  app/                 Expo Router 화면 (파일 = 화면)
  components/          Liver(SVG 캐릭터), UI 조각
  lib/                 날짜, 통계(연속/누적/아낀 돈), 대사, 저장소
  state/AppStore.tsx   설정 + 체크인 (AsyncStorage)
  features/pro/        isPro 플래그 + 결제 어댑터 (adapter.native.ts = RevenueCat)
  features/coach/      간 대리 코치 (클라이언트·데모 답·위기 단어)
  features/notify/     알림 (notify.native.ts = 로컬 예약 알림, 웹은 숨김)
  features/share/      자랑 카드 (ShareStage.web.tsx = canvas, ShareStage.tsx = view-shot)
server/coach/          코치 서버 (Cloudflare Worker, 앱과 따로 배포)
```

- 웹과 앱이 다른 부분은 파일 이름으로 나눈다: `x.web.ts(x)`는 웹, `x.native.ts`는 앱.
  네이티브 전용 라이브러리(RevenueCat·알림·view-shot)는 웹 번들에 안 들어간다.

## 데이터
- `liverday:data:v1` 한 키에 `{ settings, checkins }` JSON.
- 체크인은 날짜별로 남긴다. 다시 마신 날도 지우지 않는다.
- 체크인이 없는 날은 '간 쉬는 날'로 본다. 마신 날만 연속 기록을 끊는다.
- 누적 간 쉬는 날·아낀 술값·안 마신 병은 마신 날이 있어도 줄지 않는다.

## 유료 (2단계: RevenueCat)
- 앱 코드는 `usePro().isPro`와 `<ProGate>`만 쓴다.
- `features/pro/purchases.ts`의 `PurchasesAdapter`를 RevenueCat으로 구현해서
  `ProProvider adapter={...}`로 넣으면 끝. 지금은 `noopPurchases`(항상 무료).
- 상품: 7일 무료 체험, 연간 29,000원(기본 선택), 월 4,900원.
- RevenueCat은 네이티브 모듈이라 EAS 개발 빌드에서 테스트. 웹은 무료로 둔다.

## AI 코치 (2단계)
```
앱 ──POST {messages, context}──▶ 서버리스 함수 /coach ──▶ LLM API
     Authorization: 앱 사용자 토큰          (API 키는 함수 환경변수에만)
```
- 앱에는 `EXPO_PUBLIC_COACH_URL`(공개돼도 되는 주소)만 둔다. API 키는 절대 앱에 안 넣는다.
- 함수가 할 일: isPro 확인(RevenueCat 웹훅/REST), 사용자별 호출 제한, 프롬프트에 안전 규칙
  (비난 금지·의학적 주장 금지·위기 시 1577-0199 안내) 고정.
- 보내는 맥락은 연속일/누적일/해장 여부 같은 요약만. 메모 원문은 보내지 않는다.
- 후보: Cloudflare Workers 또는 Vercel Functions (무료 티어, 폰에서 대시보드로 키 설정 가능).

## 웹 배포
- `app.json`: `web.output: "single"`, `experiments.baseUrl: "/liverday"`.
- CI에서 `index.html`을 `404.html`로 복사(새로고침 시 딥링크), `.nojekyll` 추가(`_expo` 폴더 보존).

## 네이티브 (EAS)
- `ios/`, `android/` 폴더는 커밋하지 않는다(CNG). 설정은 `app.json`에서.
- bundle id / package: `com.hwanify.liverday`
- `eas.json`: development / preview(APK) / production 프로필.
