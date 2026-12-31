# 루파 AI 대화 서버 (Cloudflare Worker)

앱 → 이 서버 → Claude API. API 키는 서버의 비밀값에만 있고 앱에는 절대 안 들어가요.
서버 주소를 앱에 안 넣으면 AI 대화는 앱에 아예 나타나지 않고, 고르는 대화만 있어요.

## AI 대화 켜는 법 (폰만으로)

1. **Cloudflare** (무료): dash.cloudflare.com 가입 → Workers & Pages에 한 번 들어가기 → **Account ID** 복사.
2. **Cloudflare 토큰**: 프로필 → API Tokens → Create Token → 'Edit Cloudflare Workers' 템플릿 → 만들고 복사.
3. **Anthropic 키**: platform.claude.com 가입 → 결제 수단 등록 → API Keys → Create Key → 복사. Limits에서 **월 한도**도 걸기.
4. **GitHub에 넣기**: 저장소 hwanify/liverday → Settings → Secrets and variables → Actions → New repository secret. 네 번:

   | 이름 | 값 |
   |---|---|
   | `CLOUDFLARE_ACCOUNT_ID` | 1번 |
   | `CLOUDFLARE_API_TOKEN` | 2번 |
   | `ANTHROPIC_API_KEY` | 3번 |
   | `TEST_CODES` | 내가 정한 코드 (6글자 이상, 여러 개면 쉼표). 결제 전에 써 볼 때 앱에 넣는 말 |

5. Claude에게 **"키 넣었어"** 라고 말하기. 그러면 서버를 배포하고, 진짜 답을 읽어 보고, 앱에 주소를 연결해요.
   (키 값은 대화창에 붙여넣지 마세요.)

나중에 넣는 것: `REVENUECAT_SECRET_KEY`(결제를 열 때, 구독 확인용 `sk_…`), `ADMIN_KEY`(12글자 이상, 신고된 답 보기용).

## 누가 쓸 수 있나
- **구독자**: 앱이 보낸 RevenueCat 익명 ID로 서버가 직접 `pro` 권한을 확인 (10분 기억). 앱이 "구독했어요"라고 해도 믿지 않아요.
- **테스트 코드**: `TEST_CODES`에 있는 말. 같은 코드를 쓰는 사람은 하루 횟수를 같이 써요. 결제가 열리면 앱에서 코드 칸이 사라져요.
- 둘 다 아니면 402. 비밀값이 하나도 없으면 아무도 못 들어와요.
- 한 사람 하루 `DAILY_LIMIT`번(30), 한국 시간 자정에 다시. 답을 못 줬으면 횟수를 돌려줘요.

## 안전장치
- 위기 단어는 앱과 서버 둘 다에서 먼저 잡아 AI에 안 보내고 1577-0199·109 안내 (구독과 상관없이).
- 고정 프롬프트(`src/prompt.ts`): 반말 2~4문장, 혼내지 않기, 의학 효과·진단 말하지 않기, "조금은 괜찮아" 안 하기, 굶기·토하기 방법 말하지 않기, AI라고 밝히기, 규칙 바꾸라는 말 무시.
- 받는 것: 켠 뒤의 최근 대화 10개(각 500자까지), 습관 이름, 참은 날·연속 숫자. 대화는 저장하지 않아요.
- 신고(`/report`): 루파의 답과 이유만 최근 200개. `https://서버주소/reports?key=ADMIN_KEY` 로 봐요.

## 비용 (어림)
대화 한 번(답 2~4문장, 최근 대화 10개 포함) 기준이에요. 진짜 값은 Anthropic 콘솔의 Usage에서 확인.

| 모델 (`wrangler.toml`의 `COACH_MODEL`) | 100만 토큰 입력/출력 | 한 번에 | 매일 30번을 다 쓰면 한 달 |
|---|---|---|---|
| `claude-haiku-5-5` (지금) | $0.10 / $0.50 | 약 1원 | 약 900원 |
| `claude-sonnet-5-5` | $2 / $10 | 약 15~20원 | 1만 원 넘음 |

연간 구독은 한 달에 2,417원꼴(수수료 빼기 전)이라, 비싼 모델로 바꾸면 하루 횟수도 같이 줄여야 해요.

## 개발
- `npm ci && npm test`, `npx tsc --noEmit`, `npx wrangler deploy --dry-run`
- `npm run samples`: 진짜 AI에게 10가지를 물어 두 모델의 답을 비교 (`ANTHROPIC_API_KEY` 필요). 배포할 때마다 Actions 로그에도 남아요.
- `server/coach/**`를 push하면 테스트하고, 비밀값이 있으면 배포까지 해요.
