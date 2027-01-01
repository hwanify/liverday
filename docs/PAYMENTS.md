# 결제 연결 (RevenueCat)

**2027-01-01: 첫 출시에는 결제 라이브러리를 뺐다.** 결제는 사업자등록 뒤에 붙인다(사용자 결정). 설치돼 있던 `react-native-purchases` 12.1.0 이 찾는 iOS 부품(PurchasesHybridCommon 21.3.0)이 저장소에 없어 앱 빌드가 멈추기도 했다.
다시 붙일 때: ① `npx expo install react-native-purchases` (최신 버전으로) ② `git show ffdd4d0:src/features/pro/adapter.native.ts > src/features/pro/adapter.native.ts` 로 연결 코드를 되살림 ③ 아래 순서대로 ④ 새 빌드 (OTA 로는 안 됨, `app.json` version 도 올림).

웹은 결제 없이 무료로 둬요. 결제는 스토어 앱(EAS로 만든 iOS/Android)에서만 열려요.
키가 없으면 앱은 지금처럼 '결제 미연결' 모드로 돌아가니, 아래를 다 하기 전까지 아무것도 깨지지 않아요.

## 1. 스토어에 상품 만들기
- 상품 ID 2개 (자동 갱신 구독, 같은 구독 그룹 '간쉬는날 Pro'):
  - `liverday_pro_annual` — 연 29,000원, 7일 무료 체험
  - `liverday_pro_monthly` — 월 4,900원, 7일 무료 체험
- App Store Connect(아이폰), Google Play Console(안드로이드) 둘 다 같은 ID로.

## 2. RevenueCat 설정 (app.revenuecat.com, 폰 브라우저로 가능)
1. 프로젝트 만들기 → iOS 앱(번들 ID `com.hwanify.liverday`), Android 앱(패키지 `com.hwanify.liverday`) 추가.
2. Products에 위 2개 불러오기.
3. Entitlements → `pro` 만들고 두 상품 연결. (코드가 이 이름을 봐요)
4. Offerings → `default`(Current) 안에 패키지 2개: Annual = `liverday_pro_annual`, Monthly = `liverday_pro_monthly`.
5. API Keys에서 **공개 SDK 키** 복사 (iOS는 `appl_`, Android는 `goog_`로 시작). 이건 공개용이라 앱에 들어가도 괜찮아요. (비밀 키 `sk_`는 절대 앱에 넣지 않기)

## 3. EAS 환경변수
expo.dev → 프로젝트 → Environment variables:
- `EXPO_PUBLIC_RC_IOS_KEY` = appl_…
- `EXPO_PUBLIC_RC_ANDROID_KEY` = goog_…
그다음 EAS Build(development 또는 preview)로 앱을 만들면 유료 화면에서 진짜 스토어 가격과 결제가 떠요.
(Expo Go에서는 결제가 안 돼요. EAS로 만든 앱에서 테스트)

## 4. 코드가 하는 일
- `src/features/pro/adapter.native.ts`: RevenueCat 연결, `pro` 권한이 있으면 isPro.
- `src/features/pro/adapter.ts`: 웹은 결제 없음.
- 유료 화면: 스토어 가격 표시, 자동 갱신·해지 안내 문구, 구매 복원.

## 출시 전
- 버전 5번 탭 미리보기(`PRO_PREVIEW_ENABLED`)는 스토어 빌드(EAS production)에서 저절로 꺼진다. 시험용 웹과 EAS development·preview만 `EXPO_PUBLIC_PREVIEW=1`.
- AI 대화는 서버가 RevenueCat에서 구독을 직접 확인해요. RevenueCat **비밀 키(`sk_…`)를 GitHub Secrets `REVENUECAT_SECRET_KEY`** 에 넣기 (앱에는 절대 안 넣음).
- TestFlight(샌드박스) 결제로 AI 대화가 열리는지 꼭 확인.
