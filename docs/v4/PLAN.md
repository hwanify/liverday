# 백일곰 — 완전 개편 기획 (v4, 2026-12-07)

> **2026-12-08 바뀜:** 캐릭터와 디자인은 v5로 — 곰·마늘·동굴 대신 **우파 친구 4마리·칸·진주**. 지금 기준은 [docs/v5/DESIGN.md](../v5/DESIGN.md). 아래의 규칙(100칸은 참은 날 합계, 줄지 않음, 여러 습관)은 그대로예요.

> 사용자 요청: "썬플라워랑 비교하면 애매하다. 한국에서 잘 먹히는 걸로, 절주 말고 다른 것도 넣고, 다른 캐릭터로, 디자인 포함 싹 갈아엎기. 힉스필드는 크레딧 아끼면서 기획을 구체적으로 쓰고 쓸 것."

## 한 줄
**"100일만 참아보자, 곰처럼."**
술·담배·야식·숏폼처럼 끊고 싶은 걸 고르고, 참은 날마다 마늘 한 알을 모아요. 100알이 모이면 곰이 동굴 밖으로 나가요.

## 왜 이렇게 (근거)
- 썬플라워가 뜬 이유 (공개 자료, 회사 자체 발표 숫자)
  1. **매일 늘어나는 보상 한 장면**: 참은 날마다 해바라기 1송이.
  2. **24시간 말 걸 상대**(AI 후원자 Sam): 사람들이 돈을 낸 핵심. 이걸 넣고 월 사용자 200명이 6개월 안에 10만 명이 됐다고 함.
  3. **술 → 모든 중독으로 확대**: 시장이 커짐.
  4. **혼내지 않는 말투**: "다시 해도 괜찮아, 자신에게 친절하게".
  5. **홍보 채널 하나에 집중**: 그 분야 1등 인플루언서를 직원으로 뽑음.
- 한국판 핵심 이야기: **단군신화의 곰**. 동굴에서 100일 동안 쑥과 마늘만 먹고 버틴 곰은 한국 사람이면 누구나 아는 '참기' 이야기예요. 게다가 100일(백일)은 한국에서 익숙한 기념일이에요.
- 이름 확인 (2026-12-07 검색)
  - '토리'는 피해요. 같은 이름의 습관 앱('토리')과 다람쥐 '토리' 일기 앱('토리숲')이 이미 있어요.
  - '백일곰'과 '달곰'은 겹치는 앱이 없었어요.
- 캐릭터: **반달가슴곰 '달곰'**. 가슴의 반달 무늬에서 따온 이름이고, '달곰하다(달콤하다)'의 귀여운 느낌도 있어요. 2018 패럴림픽 마스코트와 비슷해 보이지 않게, 비율·그림체·소품(귀 뒤 쑥 잎)으로 구분해요.

## 핵심 루프
1. **시작**: 끊을 것 고르기(여러 개 가능) → 시작 날짜 → 하루에 아끼는 돈.
2. **매일**: 앱을 열면 어제 참은 몫의 마늘이 '100일 벽'에 쏙 들어가요(도착 애니메이션). '오늘도 참았어'를 누르면 오늘 칸도 채워져요. 누르지 않아도 하루가 지나면 자동으로 채워져요.
3. **했을 때**: '했어'를 누르면 그날 칸만 비어요. **모은 마늘은 절대 줄지 않아요.**
   - 100일 벽은 '연속'이 아니라 '참은 날 합계'예요. 쉬었다 가도 칸은 그대로예요.
   - 달곰이 "괜찮아, 다시 모으자"라고 말해요. 술이면 '해장 모드'가 돼요.
4. **마일스톤**: 1·3·7·14·30·50·100일에 **황금 마늘**과 축하 화면, 자랑 카드가 나와요.
   - 100일 = **동굴 졸업**: 곰이 동굴 밖 햇빛으로 나가요.
   - 101일부터는 '시즌 2'로 계속 모아요.
5. **참기 힘들 때(SOS)**: 달곰과 60초 숨 고르기, 습관별 대처 카드, 달곰과 대화.
6. **달곰 AI 코치**: 무료 하루 3번, Pro는 무제한. 서버는 기존 server/coach를 쓰고 페르소나만 바꿔요.

## 지킬 것 (기존 규칙 유지)
- 기록은 기기에만 저장해요. 서버로 보내는 건 코치 대화뿐이고, 서버는 저장하지 않아요.
- 벌·죽음·겁주기 연출은 없어요. 의학 효과 주장도 없어요("간 수치가 좋아진다" 같은 말 X).
- 도움 전화
  - 정신건강위기상담 1577-0199
  - 자살예방상담 109
  - 금연상담전화 1544-9030 (담배 습관일 때)
- 결제: `usePro().isPro` / `<ProGate>`. 7일 무료 체험 → 연 29,000원(기본 선택) / 월 4,900원.
- 다른 회사 문구·캐릭터는 베끼지 않아요. 썬플라워는 구조만 참고해요.

## 무료 vs Pro
| 무료 | Pro |
|---|---|
| 습관 2개까지 | 습관 무제한 |
| 100일 벽, 마늘, 황금 마늘, 동굴 졸업 | 달곰 대화 무제한 |
| 아낀 돈, 연속 기록, 기록 달력 | 월간 리포트(습관별) |
| 참기 힘들 때(SOS) 전부 | 자랑 카드 테마 3종 |
| 달곰 대화 하루 3번 | 달곰 꾸미기 (나중에) |
| 기본 자랑 카드 | |

## 습관 (기본 8개 + 직접 만들기)
| id | 이름 | 하루 아끼는 돈(기본값) | 비고 |
|---|---|---|---|
| alcohol | 술 | 7,000원 | 거절 멘트·회식 가이드(기존 글 재사용), 해장 모드 |
| smoking | 담배·전자담배 | 4,500원 | 금연상담전화 1544-9030 안내 |
| latenight | 야식 | 6,000원 | |
| delivery | 배달음식 | 8,000원 | |
| shortform | 숏폼·SNS | 0원 → "아낀 시간" 1시간 | 돈 대신 시간 |
| shopping | 충동구매 | 10,000원 | 무지출 챌린지 느낌 |
| game | 게임 | 0원 → 아낀 시간 1시간 | |
| sugar | 단 것 | 3,000원 | 의학 주장 금지 |
| custom | 직접 만들기 | 직접 입력 | |

- 아이콘은 이모지 대신 직접 그린 SVG 선 아이콘을 써요.
- 대처 팁은 습관마다 3~5개, 짧은 문장으로 써요.

## 화면 (아래 탭 5개)
**홈 · 기록 · (가운데) 달곰 · 참기 · 나**

- **홈**
  - 위쪽: 습관 칩(바꾸기)
  - 히어로: 동굴 + 달곰. 참은 날이 늘수록 동굴 입구가 밝아져요.
  - **100일 벽**(10×10 칸)
  - 오늘 버튼: 참았어 / 했어
  - 숫자 3개: 마늘, 연속, 아낀 돈(또는 시간)
- **기록**: 습관별 달력, 메모·기분.
- **달곰**: 채팅. 가운데 동그란 탭.
- **참기**: 60초 숨 고르기, 습관별 팁, 술 거절 멘트, 도움 전화.
- **나**: 습관 추가·수정·보관, Pro, 알림(앱), 백업, 약관.
- **온보딩**: 인사 → 끊을 것 고르기 → 하루 비용 → "100일이면 OO원/OO시간" → 유료 화면(닫기 쉬움).
- **그 밖의 화면**: 마일스톤 축하, 동굴 졸업, 자랑 카드(1080×1920), 유료 화면, 월간 리포트(Pro).

## 디자인
- **색**
  - 배경 한지색 `#F7F3EA`, 카드 `#FFFFFF`
  - 글자 `#22211E`, 보조 `#77716A`, 선 `#ECE5D9`
  - **주색 쑥색 `#4E8B57`** (연한 쑥 `#E6F0E2`)
  - 마늘 크림 `#F6EFE4`(보라 줄 `#B79AC8`), 황금 `#F2B640`
  - 동굴 `#2F2B2A`→`#5A4E46`
  - 위로 코랄 `#F08F7A` (위로 카드에만)
- **글꼴**: Pretendard(이미 번들).
- **캐릭터**: 달곰 그림은 힉스필드로 만들어요. 한국 메신저 이모티콘 같은 평면 스티커 그림이에요.
- **코드로 그리는 것(SVG)**: 아이콘·마늘·쑥·100일 벽·동굴. 크레딧이 들지 않고, 숫자에 따라 바뀌어야 해서 직접 그려요.
- **AI 티 안 나게**: 이모지·과한 그라데이션·글로시 3D를 쓰지 않아요. 여백을 넉넉히 두고 큰 숫자를 써요.

## 힉스필드 사용 계획 (크레딧 아끼기)
- 시작 잔액 **730.79** 크레딧. **이번 개편 상한 20 크레딧.** 각 장 견적은 생성 전에 다시 확인해요.
- 원칙
  1. 포즈를 따로 만들지 않고, **한 장에 6포즈**를 그려서 잘라 써요.
  2. 배경은 **투명으로 받아요**. 배경 지우기 비용이 안 들어요.
  3. 실패하면 같은 요청을 반복하지 않아요. 고칠 점을 적고 **1번만** 다시 해요.
  4. 아이콘·스토어 그림은 먼저 만든 시트를 참고 이미지로 붙여서 캐릭터를 똑같이 유지해요.

| # | 무엇 | 모델 | 설정 | 견적 | 언제 |
|---|---|---|---|---|---|
| 1 | 달곰 포즈 시트(6포즈, 투명) | seedream_5_5 (캐릭터 시트 전용) | 3:2, 2K, transparent | 1.5 | **완료 1.5** · 털 질감이 거칠어 안 씀 |
| 2 | 같은 시트 비교본 | nano_banana_2_1 (새 만화 캐릭터 전용) | 3:2, 2K | 2 | **완료 2 · 채택** (흰 배경은 기기에서 무료로 지움) |
| 3 | 고친 시트 (필요할 때만) | 1·2 중 나은 모델 | 같음 | ≤2 | 안 씀(2가 충분) |
| 4 | 앱 아이콘 (시트 얼굴로 먼저 만들어 보고 부족할 때만) | gpt_image_2_6 + 시트 참고 | 1:1 | 2 | V8 |
| 5 | 동굴 졸업 축하 그림 | gpt_image_2_6 + 시트 참고 | 4:5 | 2 | V5 |
| 6 | 스토어 대표 그림 | gpt_image_2_6 + 시트 참고 | 9:16 | 2 | V8 |
| 7 | **달곰 새 시안 4종** (A 볼드 플랫 · B 미니멀 · C 손그림 선 · D 말랑 3D), 시안마다 6포즈 시트 | nano_banana_2_1 | 3:2, 2K | 2×4 = 8 | **완료 8 · 반려** — 곰 그림체만 바뀜. 사용자 뜻은 "캐릭터 자체를 바꾸기". 배운 점: 4개 중 A(볼드 플랫)가 가장 깔끔 → 새 캐릭터 그림체로 씀 |
| 8 | ~~고른 시안 다듬기~~ | — | — | 0 | 9번으로 바뀜 |
| 9 | **새 캐릭터 후보 4종을 한 장에** (호랑이 · 다람쥐 · 거북이 · 인절미떡, 같은 그림체) | nano_banana_2_1 | 3:2, 2K | 2 | **완료 2 · 반려** — "한국 동화 느낌이라 싫다" (옛이야기 동물 + 순한 아기 얼굴 + 파스텔). 미리 보기 `docs/v4/char-candidates.jpg` |
| 11 | **요즘 느낌 후보 4종을 한 장에** (카피바라 · 고양이 · 우파루파 · 외계인). 위 줄: 인사 / 아래 줄: 성격이 보이는 포즈 | nano_banana_2_1 | 3:2, 2K | 2 | **완료 2 · 반려** — "다른 느낌". 다음은 크레딧 없이 7번 그림체 4종(볼드 플랫·미니멀·손그림 선·말랑 3D)으로 느낌부터 고르게 함. 미리 보기 `docs/v4/char-candidates2.jpg` |
| 12 | **미니멀 후보 4종을 한 장에** (반려돌 · 카피바라 · 검은 고양이 · 몽글이). 사용자가 그림체 2번 "미니멀"을 고름 | nano_banana_2_1 | 3:2, 2K | 2 | **완료 2** · 사용자가 "우파루파 미니멀 버전 시안 몇 개"로 정함 (미리 보기 `docs/v4/char-candidates3.jpg`) |
| 13 | **우파루파 미니멀 시안 4종을 한 장에** (동글 핑크 · 큰머리 라벤더 · 꼬리 골드 · 꼬마 민트). 위: 인사 / 아래: 다른 포즈 | nano_banana_2_1 | 3:2, 2K | 2 | **완료 2 · 채택** — 사용자가 "네 마리 다 쓰자". 습관마다 한 마리, 시트에서 잘라 씀 (`assets/axo`, 미리 보기 `docs/v5/buddies.jpg`) |
| 14 | **깔끔·현대 그림체 시안 4장** (홈 수조 장면, 분홍 우파 참고 이미지, 말풍선 없이): A 유리 큐브 3D · B 물속 풀샷 3D · C 둥근 유리 어항 3D · D 플랫+질감 | A·C gpt_image_2_6(high) · B·D nano_banana_2_1 | 1:1, 2K, 참고 1장 | 2×4 = 8 | **완료 8** · 사용자 허락(12/8, "시안 8만 먼저"). 작업 id: A 226fb17b · B 7ca8edaa · C 9f8a416f · D 19c5730e (고른 것을 참고 이미지로 다시 씀). 미리 보기 `docs/v6/4-style-test.jpg`, `docs/v6/style/`. 본편은 고른 뒤 다시 묻기 |
| 16 | **우파가 자라는 5단계 시트** (분홍 우파 참고, 지금 그림체 그대로): 0일 아기 → 7일 꼬마 → 30일 지금 모습 → 50일 아가미가 빛남 → 100일 완성(진주) | nano_banana_2_1 | 21:9, 2K, 참고 1장 | 2 (안 되면 1번만 다시: 최대 4) | **완료 2** (다시 안 함) · 사용자 허락(12/8, "캐릭터 전체가 조금씩 변하는 걸, 힉스필드 조금만"). 작업 id 661b424f. 원본 `docs/v6/growth/sheet-pink.jpg`, 잘라 낸 5장 `docs/v6/growth/pink-1~5.png`. 나머지 3마리(보라·노랑·민트)는 사용자에게 묻고 1장씩(약 6) |
| 10 | ~~고른 시안의 6포즈~~ | — | — | 0 | **안 만듦** — 시트의 인사·포즈 2장씩(8장)으로 충분. 더 필요하면 꼭 먼저 묻기 (상한 20) |

**상한 변경(2026-12-08, 사용자가 고름)**: 14번 시안 8크레딧만 추가 허락 → 상한 **27.5**. 본편(수조 단계·우파 4마리, 약 22)은 시안을 고른 뒤 다시 물어요.

**16번(2026-12-08, 사용자 "힉스필드 조금만")**: 2크레딧, 실패 시 1번만 다시 → 상한 **31.5**.

**지금까지 쓴 것: 29.5 / 31.5.** 새 그림이 필요하면 사용자에게 먼저 물어요. 4·5·6은 시트 그림을 코드로 먼저 써 보고, 꼭 필요할 때만 사용자에게 묻고 만들어요(상한 20).
- 시안을 시트로 받는 이유: 고른 시안을 바로 잘라 쓸 수 있어서 다시 만들 필요가 없어요(크레딧 절약).

### 프롬프트 1·2 (포즈 시트)
```
Character pose sheet, six full-body poses of the same original cartoon bear cub arranged in a clean 3x2 grid with generous empty space between poses, identical original character in every pose, professional mascot character sheet presentation, isolated on a plain background.
The character: a chubby, round Asiatic black bear cub mascot, soft charcoal-black fur (#36302F), a clear cream-white crescent-moon marking across the upper chest, round cream muzzle (#F4E7D4) with a small dark brown nose, tiny round black bead eyes each with one small white catchlight, soft pink blush ovals on the cheeks, small round ears with cream inner ears, short stubby arms and legs, big head to small body ratio about 1:1, a small sprig of fresh green mugwort leaves tucked behind the left ear as its signature accessory.
Style: flat 2D sticker illustration in the style of a Korean messenger emoticon, clean bold rounded outlines in dark charcoal-brown of even thickness, flat colors with one soft cel-shade tone, no gradients, no texture, simple, warm and very cute, readable at small sizes.
Poses: 1) waving hello with a warm open-mouth smile; 2) hugging a big white garlic bulb with pale purple stripes, proud closed-eye smile; 3) jumping with joy, both arms up; 4) holding out a warm mug with both paws, gentle comforting smile, head slightly tilted; 5) cheering with both fists raised, determined sparkling eyes; 6) sitting and dozing peacefully, eyes closed, hugging a small mugwort sprig.
Even flat lighting. No text, no letters, no numbers, no watermark, no logos, no frame borders, no grid lines, no background scenery, no extra characters, no ground shadows, no distorted anatomy.
```

### 결과
- 고른 시트: nano_banana_2_1 (평면·외곽선 고른 굵기·반달 무늬 또렷). 미리 보기 `docs/v4/dalgom-sheet.jpg`.
- 잘라 둔 파일: `assets/dalgom/` hello·garlic·jump·mug·cheer·sleep(600×600) + face(256×256). 256색 PNG라 장당 20~28KB.
- 흰 배경 지우기: 가장자리에서 이어진 흰색만 지움(마늘 속 흰색은 남김), 경계 3px은 섞인 비율만큼 반투명.

### 프롬프트 7 (새 시안 4종) — 공통 부분 + 스타일 한 줄만 바꿈
- 바꾸는 점: 외곽선 스티커 → 깔끔한 마스코트. 볼터치 없음. 반달 무늬를 **달빛 노랑**으로 크게(이름 '달곰'과 연결). 머리의 쑥은 **두 잎 새싹**(100일 동안 자라는 느낌).
- 포즈 순서는 그대로(잘라 쓰는 코드 그대로): 인사 · 마늘 안기 · 점프 · 머그 · 응원 · 졸기.
```
[공통] Character pose sheet: the same character in six full-body poses arranged in a clean 3x2 grid, each pose centered in its own cell with generous empty space around it, all poses at the same scale, on a plain pure white background (#FFFFFF).
The character is Dalgom, an original mascot: a chubby young Asiatic black bear with a soft charcoal body (#35302D), a large clean crescent-moon marking across the upper chest in soft moon-yellow (#F4DC9A), a small rounded cream muzzle (#F1E4CF) with a tiny dark nose, small round ears, and a tiny two-leaf green sprout (#3F9A5E) growing from the top of its head like a seedling. Head and body are about the same size; rounded pear-shaped body; short stubby arms and legs. No cheek blush, no clothes.
{스타일}
Poses, top row left to right, then bottom row left to right: 1) waving hello with one paw, friendly open smile; 2) hugging a big white garlic bulb with faint lilac stripes, proud closed-eye smile; 3) jumping for joy, both arms up, feet off the ground; 4) holding a small green mug with both paws, gentle comforting smile, head slightly tilted; 5) cheering with both fists raised, determined happy face; 6) sitting and sleeping peacefully, eyes closed.
No text, no letters, no numbers, no watermark, no logos, no grid lines, no frames, no scenery, no ground shadows, no extra characters.

A 볼드 플랫: Style: bold flat vector mascot illustration with no outlines at all; every shape is a flat color block with crisp clean edges, plus a single slightly darker shade tone for depth; simple geometric construction with smooth rounded curves; big round black eyes, each with one white highlight; confident and friendly; modern app mascot quality, readable even at small sizes.
B 미니멀: Style: ultra-minimal flat illustration; the bear is reduced to a few soft geometric shapes; tiny black dot eyes; no outlines and no shading, solid flat colors only; calm, quiet and elegant, with lots of negative space, like a character from a modern minimalist wellness app.
C 손그림 선: Style: clean, delicate hand-drawn line illustration; thin even dark-brown lines with a slight organic hand-drawn quality; flat soft color fills; small oval eyes; minimal detail; warm, gentle picture-book feel.
D 말랑 3D: Style: soft matte 3D render of a rounded vinyl-toy figure; smooth matte surfaces with no fur texture and no gloss; simple chunky shapes; soft diffused studio light from the upper left with gentle form shading; big round eyes; clean, modern Korean app 3D icon look.
```
- 확인 방법: 흰 배경을 기기에서 지우고, 실제 홈 화면에 끼워 4장을 나란히 보여 드려요. 고르기 전에는 앱에 넣지 않아요.

### 프롬프트 9 (새 캐릭터 후보 4종, 한 장) — 후보마다 따로 만들면 8, 한 장이면 2
- 후보와 이유
  1. 호랑이: 단군 신화에서 동굴을 뛰쳐나간 그 호랑이가 "이번엔 끝까지" 참아요. 마늘·쑥·동굴·100일을 그대로 써요.
  2. 다람쥐: 지금 안 먹고 모아 두는 동물. 참은 날마다 도토리 하나(싸이월드 도토리 추억).
  3. 거북이: "느려도 괜찮아, 꾸준히". 우리 앱 말투(비난 안 하기)와 맞아요.
  4. 인절미떡: 쫀득한 '끈기'. 동글한 실루엣이라 가장 깔끔해요.
```
Character lineup sheet: four different original mascot characters arranged in a clean 2x2 grid, one character per cell, each centered with generous empty space around it, all at the same scale, on a plain pure white background (#FFFFFF). All four share one consistent art style.
Style: bold flat vector mascot illustration with no outlines at all; every shape is a flat color block with crisp clean edges, plus a single slightly darker shade tone for depth; simple geometric construction with smooth rounded curves; big round black eyes, each with one white highlight; chubby proportions with head and body about the same size, short stubby limbs; friendly and confident; modern app mascot quality, readable even at small sizes. No cheek blush, no clothes, no accessories other than the items described.
Top left: a chubby tiger cub in warm orange (#F29A38) with a few bold dark-brown stripes on the forehead, cheeks and back, cream muzzle and belly (#FBEBD3), small round ears, a short striped tail; waving hello with one paw and holding a small white garlic bulb with faint lilac stripes in the other.
Top right: a chubby Korean chipmunk in warm chestnut brown (#B9763F) with three soft dark-brown stripes down its back, cream muzzle and belly, small round ears, a big fluffy curled tail drawn as one simple flat shape; waving hello with one paw and holding a glossy brown acorn with a textured cap in the other.
Bottom left: a chubby baby turtle standing upright on two feet, soft sage-green skin (#86C38F), a rounded dome shell in warm olive-brown (#8C7A4B) with a simple hexagon pattern in a slightly darker tone, a cream belly plate; waving hello with one paw, gentle calm smile.
Bottom right: a soft, round rice-cake (mochi) character dusted golden soybean-powder beige (#EBCB86), a slightly squished dome shape, tiny stubby arms and feet, a small face; waving hello with one tiny arm, happy smile.
No text, no letters, no numbers, no watermark, no logos, no grid lines, no frames, no scenery, no ground shadows, no extra characters.
```

### 프롬프트 11 (요즘 느낌 후보) — 9번에서 바꾼 점
- 옛이야기 동물(호랑이·거북이·떡) → 요즘 밈·유행 소재. 순한 아기 얼굴 → 표정에 성격(무심·능청·자신감). 파스텔 → 선명한 색 + 부드러운 음영(썬플라워 꿀벌처럼).
- 후보와 이유
  1. 카피바라: 무슨 일이 있어도 평온. "당겨도 무심하게 넘기기". 머리에 귤 올린 밈.
  2. 고양이: 컵 밀고 싶은 걸 참는 고양이. 충동을 참는 모습이 그대로 웃김.
  3. 우파루파: 잘려도 다시 자라는 동물. "했어도 다시 시작" 말투와 맞음.
  4. 외계인: 지구에 와서 배달·숏폼에 빠진 외계인이 같이 끊는 중. 모든 습관을 한 이야기로 묶음.
```
Character lineup sheet: four different original mascot characters in a clean 4-column, 2-row grid on a plain pure white background (#FFFFFF). Each column is one character: the top cell shows it standing and waving hello, the bottom cell shows the same character in a pose that shows its personality. Every figure is centered in its cell with generous empty space, all at the same scale. All four share one consistent art style.
Style: contemporary, trendy mobile-app mascot; chunky simple geometric shapes; bold saturated colors; smooth clean vector rendering with soft subtle gradient shading and a gentle rim light; no outlines; big glossy expressive eyes; personality-driven expressions; head and body about the same size; polished and modern. Not a children's picture-book style, not pastel, no folk or traditional elements, no cheek blush, no clothes.
Column 1, capybara: a chubby capybara in warm caramel brown (#B5835A) with a slightly darker snout, tiny round ears, half-lidded relaxed eyes and a calm, unbothered little smile. Top: standing, giving a relaxed small wave. Bottom: sitting perfectly calm with eyes closed and a small mandarin orange balanced on its head.
Column 2, cat: a chunky gray cat (#8C96A8) with a white muzzle and belly, big glossy green eyes and a cheeky confident smirk. Top: standing, waving with one paw. Bottom: sitting next to a small glass cup, one paw hovering just above it, eyes squeezed shut, resisting the urge to push it over.
Column 3, axolotl: a chubby pink axolotl (#FF9BB3) with three rounded magenta gill fronds on each side of its head, big glossy black eyes and a wide happy smile, a short tail. Top: standing upright, waving. Bottom: flexing one arm with a proud grin and a tiny sparkle.
Column 4, alien: a small round lavender alien (#A88BFF) with one bobbly antenna, big glossy black eyes and a mischievous grin, tiny arms and legs. Top: standing, waving. Bottom: firmly pushing a smartphone away with both hands while turning its face away with determination.
No text, no letters, no numbers, no watermark, no logos, no grid lines, no frames, no scenery, no ground shadows, no extra characters.
```

### 프롬프트 12 (미니멀 후보) — 그림체는 7번 B(미니멀) 그대로
- 후보와 이유
  1. 반려돌: 꿈쩍 안 하는 돌처럼 버티기. 요즘 '반려돌' 유행.
  2. 카피바라: 뭐가 와도 무심하고 평온하게 (2차에서 가장 앱 성격에 맞았던 것).
  3. 검은 고양이: 충동의 아이콘(컵 밀기)인 고양이가 참는 연습. 검정이라 도형이 가장 또렷함.
  4. 몽글이: 정해진 모양이 없는 '마음' 캐릭터. 가장 단순해서 앱 아이콘으로 쓰기 좋음.
```
Character lineup sheet: four different original mascot characters in a clean 4-column, 2-row grid on a plain pure white background (#FFFFFF). Each column is one character: the top cell shows it standing and waving hello, the bottom cell shows the same character in a pose that shows its personality. Every figure is centered in its cell with generous empty space, all at the same scale. All four share one consistent art style.
Style: ultra-minimal flat illustration; each character is reduced to a few soft geometric shapes; tiny dot eyes and a tiny simple mouth; no outlines, no shading, no gradients, no texture, solid flat colors only; calm, quiet and elegant, with lots of negative space, like characters from a modern minimalist wellness app. No cheek blush, no clothes.
Column 1, pet rock: a smooth rounded pebble in warm gray (#A6A29B) with tiny stub arms and feet. Top: standing, giving a small wave. Bottom: sitting perfectly still beside a small pink donut, calmly turning its face away from it, unshaken.
Column 2, capybara: a capybara built from a soft rounded rectangle in caramel brown (#C28A5C), with a slightly darker snout, two tiny round ears and short legs. Top: standing, giving a relaxed small wave. Bottom: sitting calmly with eyes closed and a small mandarin orange balanced on its head.
Column 3, black cat: a simple black cat (#2E2C2B) with two triangle ears, a long curved tail and tiny light-yellow dot eyes. Top: standing, waving with one paw. Bottom: sitting next to a small glass cup, one paw raised but holding back, eyes closed in restraint.
Column 4, blob: a soft rounded gumdrop-shaped blob in coral (#FF8C73) with tiny stub arms. Top: standing, waving. Bottom: stretched tall into a happy, springy shape with a tiny sparkle.
No text, no letters, no numbers, no watermark, no logos, no grid lines, no frames, no scenery, no ground shadows, no extra characters.
```

### 프롬프트 13 (우파루파 미니멀 시안 4종)
- 우파루파: 잘려도 다시 자라는 동물 → "했어도 다시 시작" 말투와 맞음. 사용자가 2차의 우파루파 + 3차의 미니멀 그림체를 골라 합침.
- 4개는 모양과 색을 같이 바꿈: 1 동글(머리·몸 한 덩어리) 핑크, 2 큰머리 라벤더, 3 꼬리 골드, 4 꼬마 민트.
```
Character design sheet: four different design variations of the same idea, an original minimal axolotl mascot, in a clean 4-column, 2-row grid on a plain pure white background (#FFFFFF). Each column is one variation: the top cell shows it standing and waving hello, the bottom cell shows the same variation in another pose. Every figure is centered in its cell with generous empty space, all at the same scale. All four share one consistent art style.
Style: ultra-minimal flat illustration; each character is reduced to a few soft geometric shapes; tiny dot eyes set wide apart and a tiny gentle smile; no outlines, no shading, no gradients, no texture, solid flat colors only; calm, quiet and elegant, with lots of negative space, like characters from a modern minimalist wellness app. No cheek blush, no clothes.
Column 1, round pink: the head and body merged into one soft round bean shape in soft pink (#F6A8BC), three small rounded gill lobes on each side of the head in deeper coral pink (#E8738F), tiny stub arms and feet, a short tail. Top: waving hello. Bottom: flexing one tiny arm proudly with a small sparkle.
Column 2, wide-head lavender: a wide, flat, rounded head that is wider than its small body, in soft lavender (#B9A6F2), three thin gill fronds on each side in violet (#8E72E0), short arms and legs, a short tail. Top: waving hello. Bottom: sitting calmly with eyes closed, breathing slowly.
Column 3, golden with tail: a chubby upright body in butter yellow (#FFD36B) with a long curved tail with a soft fin, three rounded gill fronds on each side in warm orange (#FF9F43). Top: waving hello. Bottom: jumping for joy with both arms up.
Column 4, tiny mint: a tiny chibi with an oversized round head and a very small body in mint (#8FDDC7), three short rounded gill fronds on each side in teal (#3FB89A), stubby limbs. Top: waving hello. Bottom: holding a small green sprout with both hands, gentle smile.
No text, no letters, no numbers, no watermark, no logos, no grid lines, no frames, no scenery, no ground shadows, no extra characters.
```

### 쓰는 곳
- 1 인사: 온보딩, 빈 화면
- 2 마늘 안기: 홈 기본
- 3 점프: 마일스톤·도착
- 4 머그 건네기: 했어(위로)·해장 모드
- 5 응원: 참기(SOS)
- 6 졸기: 밤 시간, 알림
- 얼굴만 자른 것: 달곰 채팅 아바타, 앱 아이콘 초안

## 단계 (ROADMAP의 V 항목)
| 단계 | 할 일 |
|---|---|
| V1 | 기획(이 문서) + 달곰 시트 + 자르기 |
| V2 | 데이터 v2(여러 습관) + 기존 술 기록 옮기기 + 계산 함수·테스트 |
| V3 | 디자인 시스템 + 탭 5개 + 홈(동굴·100일 벽·오늘 버튼) |
| V4 | 온보딩(습관 고르기·비용) + 나(습관 관리) |
| V5 | 오늘 기록·기록 달력 + 마일스톤(황금 마늘·동굴 졸업) |
| V6 | 참기(SOS) + 습관별 팁 + 달곰 코치(데모 답·서버 프롬프트) |
| V7 | 유료 화면·리포트·자랑 카드 새 디자인 |
| V8 | 이름·아이콘·PWA·약관·스토어 문서 교체, 옛 화면 정리 |
| V9 | (성장) 공유용 테스트 페이지 '나의 참을성 유형' |

## 그대로 두는 것
- 배포 주소 `hwanify.github.io/liverday`(저장소 이름)와 앱 id `com.hwanify.liverday`. 바꾸는 건 사용자가 정해요.
- 기반 코드: 저장소, Pro/결제 어댑터, 코치 클라이언트·서버, 알림, 공유 파이프라인, 약관 페이지 생성, PWA, 테스트.
