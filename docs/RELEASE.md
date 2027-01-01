# 앱 내보내기 (빌드 · 스토어 · OTA)

정한 것 (2027-01-01 사용자): 빌드는 Expo 서버에서, 무료 한도가 차면 GitHub 러너에서, 그 밖의 수정은 OTA 로.

- Expo 프로젝트: `@hwanifys-team/liverday` (https://expo.dev/accounts/hwanifys-team/projects/liverday)
- 번들 ID · 패키지: `com.hwanify.liverday`
- OTA: `expo-updates`, 채널 `production`(스토어 앱) · `preview`(시험용 앱). 앱 버전(`app.json` version)이 같은 빌드만 받는다.

## 넣어 둘 것 (한 번만, 폰 브라우저로)
GitHub 저장소 → Settings → Secrets and variables → Actions → New repository secret. 키는 여기에만 넣고 채팅·코드에는 넣지 않는다.

1. `EXPO_TOKEN`: expo.dev → 오른쪽 위 계정 → Account settings → Access tokens → Create token.
2. 애플 키 (App Store Connect → 사용자 및 액세스 → 통합 → App Store Connect API → 키 생성, 권한 '관리자'):
   - `ASC_KEY_P8`: 내려받은 `.p8` 파일 내용 전체 (`-----BEGIN PRIVATE KEY-----` 부터 끝까지). 한 번만 내려받을 수 있다.
   - `ASC_KEY_ID`: 키 ID (10글자)
   - `ASC_ISSUER_ID`: 같은 화면 위쪽의 Issuer ID
   - `APPLE_TEAM_ID`: developer.apple.com → 멤버십 → 팀 ID (10글자)
   - 회사 계정이면 Variables 에 `APPLE_TEAM_TYPE` = `COMPANY_OR_ORGANIZATION` (개인 계정은 안 넣어도 됨)
3. App Store Connect 의 앱 번호(Apple ID `6854934472`)는 `eas.json` 의 `submit.production.ios.ascAppId` 에 있다 (비밀 아님). 이게 있어서 빌드가 TestFlight 로 저절로 올라간다.

## 빌드: `.github/workflows/app-build.yml`
- `where: expo` (기본): Expo 서버에서 빌드. 무료 한도를 쓴다.
- `where: github`: GitHub 러너에서 빌드(`eas build --local`). iOS 는 맥 러너(`macos-26`), 공개 저장소라 무료. 만든 파일은 Actions 의 Artifacts 에 7일 남는다.
- `submit`: 빌드가 끝나면 TestFlight 로 올린다. `submit_only`: 새로 빌드하지 않고 Expo 의 마지막 iOS 빌드만 올린다.
- 서명(인증서·프로파일)은 'Set up signing' 단계가 애플 키로 만들어 Expo 에 저장한다. eas 의 자동 모드는 인증서를 새로 만들지 못해서, 이 단계만 질문에 기본값으로 답하게 돌린다. 저장소가 공개라 팀 이름이 찍히는 줄은 기록에서 지운다. 안드로이드 키는 첫 빌드 때 Expo 가 만든다.
- 빌드 번호는 Expo 가 하나씩 올린다(`autoIncrement`).

## OTA: `.github/workflows/app-ota.yml`
- 화면·글·그림·로직만 바뀐 것은 심사 없이 보낸다. 앱을 두 번째 열 때 바뀐다.
- 새 빌드가 필요한 것: 라이브러리(네이티브)를 넣고 뺄 때, `app.json` 의 아이콘·이름·권한·플러그인을 바꿀 때, Expo SDK 를 올릴 때. 이때는 `app.json` version 도 올린다(옛 앱이 새 OTA 를 받지 않게).
- 심사 지침: OTA 로 앱의 성격을 바꾸거나 심사받지 않은 기능을 여는 건 안 된다. 고침·다듬기까지만.

## 돌리는 법
- 두 작업은 개발 브랜치에만 있어서 GitHub 화면에 'Run workflow' 버튼이 없다. Claude 에게 "빌드해 줘" · "OTA 보내 줘"라고 하면 돌린다. (main 에 합치면 버튼이 생긴다)
- OTA 는 GitHub 없이 개발 세션에서 바로 보낼 수도 있다: `eas update --channel production --environment production --message "..."`.

## 해 본 것 (2027-01-01)
- Expo 서버 iOS 빌드: 1.0.0 빌드 3 성공(6분). 그 빌드를 `submit_only` 로 TestFlight 에 올림(성공).
- 걸렸던 것: ① 자동 모드는 서명을 새로 만들지 못함 → 'Set up signing' 단계 ② 결제 라이브러리의 iOS 부품이 없어 설치에서 멈춤 → 첫 출시에서 뺌(docs/PAYMENTS.md).

- OTA: production 채널로 첫 수정을 보냄(금액 입력칸). 보내기는 성공, 폰에서 받아지는지는 사용자가 확인.

## 아직 못 해 본 것
- GitHub 러너 빌드(`where: github`), 안드로이드 빌드. 처음 돌릴 때 걸리는 것이 나올 수 있다.
- 진짜 폰에서 앱을 열어 보는 것(아이콘·알림·큰 글씨): TestFlight 로 사용자가 확인.
