# 백일루파 (liverday)

술·담배·야식·숏폼처럼 끊고 싶은 습관을 우파루파 친구 '루파'와 100일 동안 같이 참는 앱. 참은 날마다 수조에 깜짝 선물이 와요.

- 웹(폰 브라우저): https://hwanify.github.io/liverday/
- 스택: Expo (SDK 58) · TypeScript · Expo Router · react-native-svg · AsyncStorage
- 데이터: 기기 로컬에만 저장 (서버 없음)

## 배포
`main` 또는 `claude/**` 브랜치에 push → GitHub Actions가 `expo export -p web` →
`gh-pages` 브랜치에 올림 → GitHub Pages가 서빙.

처음 한 번만: 레포 **Settings → Pages → Build and deployment →
Source: Deploy from a branch → Branch: `gh-pages` / `(root)` → Save**

## 명령어
```bash
npm ci
npx expo start --web     # 개발 서버
npx expo export -p web   # 웹 빌드 (dist/)
npx tsc --noEmit         # 타입체크
```

## 네이티브 빌드 (나중에, 맥 없이)
```bash
npx eas-cli@latest build -p android --profile preview   # APK
npx eas-cli@latest build -p ios --profile production
```
구조 설명: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
