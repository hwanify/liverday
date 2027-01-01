# 구조

```
src/
  app/                 Expo Router 화면 (파일 = 화면). (tabs)/ = 홈·기록·대화·나, sos = 참기 힘들 때, hundred = 100일을 채운 날, card = 자랑 카드(수조 그림 보내기: features/card/CardFace 그림 + shot(.web) 찍기·보내기)
  core/                데이터 v2: model(습관·기록) · garlic(참은 날 계산, 진주 날) · buddy(우파 고르기)
                       storage(저장·백업·다듬기) · migrate(옛 간쉬는날 → 술 습관)
  state/Store.tsx      습관·기록 상태 (AsyncStorage 한 키)
  ui/                  디자인 v13(docs/v13/CLEAN.md): tokens(색·글자·물색) · buddy(루파 4마리 그림·색) · Pond(수조)
                       Tank · HabitTabs · Pick(고르는 줄) · TabBar · Page · Sheet · Row · Button · T · Icon
  content/             우파 한마디(upa.ts) · 습관별 팁 · 약관 글
  features/pro/        isPro 플래그 + 결제 어댑터 (지금은 웹·앱 모두 결제 없음. RevenueCat 연결은 첫 출시에서 뺐다: docs/PAYMENTS.md)
  features/coach/      루파 대화 (guide.ts 고르는 대화 · access.ts 누가 AI 대화를 쓰나 · client.ts 서버와 통신 · ReportSheet 신고 · 위기 단어)
  features/habits/     습관 고르기 흐름(HabitSetup) · 금액 입력
  features/notify/     알림 (notify.native.ts = 로컬 예약 알림, 웹은 숨김)
server/coach/          코치 서버 (Cloudflare Worker, 앱과 따로 배포)
assets/axo/            우파 그림 (친구마다 hello · pose 600px)
assets/axo/grow/       자라는 우파 층 그림 (scripts/axo-grow.py 가 hello 에서 자동으로 만듦: 몸·아가미 가닥·진주빛·빛)
scripts/axo-grow.py    위 층 그림 + src/ui/growArt.ts 생성
```

- 웹과 앱이 다른 부분은 파일 이름으로 나눈다: `x.web.ts(x)`는 웹, `x.native.ts`는 앱.
  네이티브 전용 라이브러리(RevenueCat·알림·view-shot)는 웹 번들에 안 들어간다.

## 데이터 (v2, 2026-12-07~)
- `liverday:data:v2` 한 키에 `{ habits, logs, active, seen, celebrated, urges }` JSON. 습관마다 `buddy`(우파) 하나.
- 기록 없는 지난 날은 참은 날로 센다. '했어'는 그날 칸만 비우고, 참은 날 합계는 줄지 않는다.
- 우파 성장(v7)은 뺐다. 자라는 건 수조(`src/core/tank.ts`, `src/ui/Tank.tsx`)뿐이고 저장하는 값이 없다. 선물은 습관 씨앗 `seedOf(habit)` 로 뽑는 순수 함수 `giftsOf(seed)`, 안 연 선물은 `waitingGifts`. 수조의 상자(`GiftBubble`)를 누르면 창 없이 바로 수조에 놓인다 (docs/v11/GIFTS.md).
- 오늘의 손님: `src/core/guest.ts`(누가 오나, 순수 함수) → `src/ui/Guest.tsx`(그림 14가지·헤엄) → `src/features/guests/GuestSheet.tsx`(손님 책). 저장하는 값 없음 (docs/v12/GUESTS.md).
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

## AI 대화 (구독자만)
```
앱 ──POST {messages, context, who}──▶ server/coach (Cloudflare Worker) ──▶ Claude API
                                       ├ 구독 확인: RevenueCat REST (또는 테스트 코드)
                                       └ Meter (Durable Object): 하루 횟수 · 구독 확인 10분 기억 · 신고된 답
```
- 앱에는 `EXPO_PUBLIC_COACH_URL`(공개돼도 되는 주소)만 둔다. 비어 있으면 AI 대화는 앱에 안 보인다. API 키는 서버 비밀값에만.
- `useAiChat()`(access.ts): 구독자 또는 코드 + 동의한 시각. 동의 전에 적은 말은 보내지 않는다(`toSend`).
- 고르기 버튼은 AI 를 켜도 guide.ts 가 바로 답한다. 적은 말만 AI 로. 오늘 몫을 다 쓰면 guide.ts 로 이어 간다.
- 보내는 맥락은 습관 이름·참은 날·연속뿐. 메모·기분은 보내지 않는다. 서버는 대화를 저장하지 않는다.
- 켜는 법·비용: server/coach/README.md

## 웹 배포
- `app.json`: `web.output: "single"`, `experiments.baseUrl: "/liverday"`.
- CI에서 `index.html`을 `404.html`로 복사(새로고침 시 딥링크), `.nojekyll` 추가(`_expo` 폴더 보존).

## 네이티브 (EAS)
- `ios/`, `android/` 폴더는 커밋하지 않는다(CNG). 설정은 `app.json`에서.
- bundle id / package: `com.hwanify.liverday`
- `eas.json`: development / preview(APK) / production 프로필.
