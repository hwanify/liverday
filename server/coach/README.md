# 간 대리 코치 서버 (Cloudflare Worker)

앱 → 이 서버 → Claude API. API 키는 이 서버(Cloudflare 비밀값)에만 있고 앱에는 절대 안 들어가요.
서버 주소를 앱에 안 넣으면 앱은 지금처럼 '체험판' 답을 써요.

## 폰으로 켜는 법 (PC 없이)

1. **Cloudflare** 가입: dash.cloudflare.com → 왼쪽 메뉴 Workers & Pages 한 번 들어가기(무료 플랜 OK). 오른쪽에 보이는 **Account ID** 복사.
2. **Cloudflare API 토큰**: 오른쪽 위 프로필 → My Profile → API Tokens → Create Token → 'Edit Cloudflare Workers' 템플릿 → 만들기 → 토큰 복사.
3. **Anthropic API 키**: console.anthropic.com 로그인 → API Keys → Create Key → 복사. (결제 수단 등록 필요)
4. **GitHub에 비밀값 넣기**: 저장소 hwanify/liverday → Settings → Secrets and variables → Actions → **Secrets** 탭 → New repository secret을 3번:
   - `CLOUDFLARE_ACCOUNT_ID` = 1번
   - `CLOUDFLARE_API_TOKEN` = 2번
   - `ANTHROPIC_API_KEY` = 3번
5. **배포**: Actions 탭 → 'Deploy coach (Cloudflare Worker)' → Run workflow. 끝나면 실행 요약에 `https://liverday-coach.….workers.dev` 주소가 나와요.
6. **앱에 주소 연결**: Settings → Secrets and variables → Actions → **Variables** 탭 → New repository variable → 이름 `COACH_URL`, 값 = 5번 주소. 다음 웹 배포부터 진짜 AI가 답해요(아무 커밋이나 push, 또는 'Deploy web' Run workflow).

## 지금 들어간 안전장치
- 위기 단어(죽고 싶다 등)는 앱과 서버 둘 다에서 먼저 잡아, AI에 안 보내고 1577-0199·109 안내.
- 시스템 프롬프트 고정: 반말 2~4문장, 혼내지 않기, 의학 효과·진단 말하지 않기, 술 권하지 않기, 규칙 바꾸라는 말 무시.
- 서버로 오는 건 최근 대화 10개(각 500자까지)와 숫자 상태(연속·쉰 날·해장·단계)뿐. 이름·메모 없음.
- 허용 출처만 받음(`ALLOWED_ORIGINS`), IP당 1분 10번. 하루 제한은 KV를 만들면 켜짐(아래).
- 안전 분류기가 거절하면 서버 쪽 대체 모델로 이어서 답하는 기능(`fallbacks: "default"`)을 켜 둠.

## 비용 (꼭 보기)
- 기본 모델은 `claude-opus-5-5`(입력 $4 / 출력 $20, 100만 토큰당). 대화 한 번에 대략 1~2센트(약 20원).
- Pro를 '무제한'으로 팔면 많이 쓰는 사람은 구독료보다 비용이 클 수 있어요. 출시 전에 둘 중 하나를 정해야 해요:
  - 더 싼 모델로 바꾸기: `wrangler.toml`의 `COACH_MODEL`을 `claude-sonnet-5-5`(입력 $2 / 출력 $10) 또는 `claude-haiku-5-5`(입력 $0.10 / 출력 $0.50)로. 바꾸고 다시 배포.
  - 하루 횟수 줄이기: KV를 켜고 `DAILY_LIMIT` 조정.
- console.anthropic.com → Limits에서 월 사용 한도를 꼭 걸어 두세요.

## 하루 제한(KV) 켜기 (선택)
Cloudflare → Storage & Databases → KV → Create → 이름 `liverday-coach` → 생긴 ID를 `wrangler.toml`의 `[[kv_namespaces]]` 주석을 풀고 넣기 → 다시 배포.

## Pro 확인
지금은 앱이 무료 하루 3번을 세요(기기 저장). 결제(S3, RevenueCat)가 붙으면 서버에서 RevenueCat으로 Pro를 확인하도록 바꿀 예정.

## 개발
`npm ci && npm test` (검사 5개), `npx tsc --noEmit`, `npx wrangler deploy --dry-run`.
