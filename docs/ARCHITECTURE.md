# 구조

```
src/
  app/                 Expo Router 화면 (파일 = 화면). (tabs)/ = 홈·기록·우파(대화)·참기·나
  core/                데이터 v2: model(습관·기록) · garlic(참은 날 계산, 진주 날) · buddy(우파 고르기)
                       storage(저장·백업·다듬기) · migrate(옛 간쉬는날 → 술 습관)
  state/Store.tsx      습관·기록 상태 (AsyncStorage 한 키)
  ui/                  디자인 v5: tokens(색·글자) · buddy(우파 4마리 그림·색) · Pond(물속 카드)
                       GiftRoad(100일 선물 길) · Tank · Face · HabitChips · TabBar · Page · Sheet · Row · Button · T · Icon
  content/             우파 한마디(upa.ts) · 습관별 팁 · 약관 글
  features/pro/        isPro 플래그 + 결제 어댑터 (adapter.native.ts = RevenueCat)
  features/coach/      우파 대화 (클라이언트·체험 답·위기 단어)
  features/habits/     습관 고르기 흐름(HabitSetup) · 칸 · 금액 입력
  features/notify/     알림 (notify.native.ts = 로컬 예약 알림, 웹은 숨김)
  features/share/      자랑 카드 (옛 디자인, 아직 v1 데이터)
  lib/ · components/ · state/AppStore.tsx   옛 v1(간쉬는날) 조각. 자랑 카드·리포트·가이드가 새로 바뀔 때까지만
server/coach/          코치 서버 (Cloudflare Worker, 앱과 따로 배포)
assets/axo/            우파 그림 (친구마다 hello · pose 600px, face 256px)
assets/axo/grow/       자라는 우파 층 그림 (scripts/axo-grow.py 가 hello 에서 자동으로 만듦: 몸·아가미 가닥·진주빛·빛)
scripts/axo-grow.py    위 층 그림 + src/ui/growArt.ts 생성
```

- 웹과 앱이 다른 부분은 파일 이름으로 나눈다: `x.web.ts(x)`는 웹, `x.native.ts`는 앱.
  네이티브 전용 라이브러리(RevenueCat·알림·view-shot)는 웹 번들에 안 들어간다.

## 데이터 (v2, 2026-12-07~)
- `liverday:data:v2` 한 키에 `{ habits, logs, active, seen, celebrated, urges }` JSON. 습관마다 `buddy`(우파) 하나.
- 기록 없는 지난 날은 참은 날로 센다. '했어'는 그날 칸만 비우고, 참은 날 합계는 줄지 않는다.
- 우파 성장(v7)은 뺐다. 자라는 건 수조(`src/core/tank.ts`, `src/ui/Tank.tsx`)뿐이고 저장하는 값이 없다. 선물은 습관 id 를 씨앗으로 뽑는 순수 함수 `giftsOf(seed)` (docs/v11/GIFTS.md).
- 우파의 수조(docs/v8/TANK.md)도 같은 방식: `src/core/tank.ts`(선물 날 물건) → `src/ui/Tank.tsx`(SVG 물건 층, `Pond`의 `scene`).
- 옛 `liverday:data:v1`은 처음 열 때 '술' 습관으로 옮기고 지우지 않는다. 아래는 옛 v1 설명.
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
