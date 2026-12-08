// 우파가 자라는 방식 6가지 (크레딧 0: 성장 5장 + 지금 그림만 씀). 아가미 빛 마스크(pink-hello-halo.png)는 glowmake.py로 만듦
const B = { body: '#FBAABB', deep: '#EB727E', tint: '#FFF0F3', ink: '#B23A57', glow: '#FF8FA6' };
const PEARLS = [1, 3, 7, 14, 30, 50, 100];
const ST = [
  { from: 0, name: '아기 우파' },
  { from: 7, name: '꼬마 우파' },
  { from: 30, name: '우파' },
  { from: 50, name: '빛나는 우파' },
  { from: 100, name: '진주 우파' },
];
// 800×920 캔버스 안의 몸 범위 [x0, y0, x1, y1], 바닥선 y≈875
const BB = [[242, 532, 557, 877], [169, 385, 629, 876], [100, 249, 700, 872], [82, 140, 718, 872], [53, 54, 746, 873]];
const FIG_H = BB.map((b) => 875 - b[1]);
const stageOf = (n) => ST.reduce((k, s, i) => (n >= s.from ? i : k), 0);
const grow = (n) => {
  const k = stageOf(n);
  if (k === ST.length - 1) return 1;
  const t = (n - ST[k].from) / (ST[k + 1].from - ST[k].from);
  return (FIG_H[k] + (FIG_H[k + 1] - FIG_H[k]) * 0.6 * t) / FIG_H[k];
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pearlsGot = (n) => PEARLS.filter((d) => n >= d).length;

function stageImg(k, cx, floor, u, s = 1, style = '') {
  const w = 800 * u * s, h = 920 * u * s;
  return `<img src="../growth/pink-${k + 1}.png" style="position:absolute;left:${cx - w / 2}px;top:${floor - 875 * u * s}px;width:${w}px;height:${h}px;${style}">`;
}
const wrap = (inner, bg = `linear-gradient(180deg,#FFF7F9 0%,${B.tint} 60%,#FFE6EC 100%)`, w = 350, h = 300) =>
  `<div style="position:relative;width:${w}px;height:${h}px;border-radius:28px;overflow:hidden;background:${bg}">${inner}</div>`;
const softLight = (cx, cy, r = 150) => `<div style="position:absolute;left:${cx - r}px;top:${cy - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(255,255,255,0) 68%)"></div>`;

/** A 모습이 바뀌어요: 진주 날에 다음 단계, 사이엔 매일 조금씩 커짐 */
function optA(n) {
  const floor = 272;
  return wrap(softLight(175, floor - 120) + stageImg(stageOf(n), 175, floor, 0.31, grow(n)));
}

/** B 키 재기: 벽의 키 재기 선. 진주 날 선을 넘을 때마다 다음 모습 */
function optB(n) {
  const u = 0.29, floor = 274, RX = 64, cx = 218;
  const k = stageOf(n), s = grow(n);
  const curTop = floor - FIG_H[k] * u * s;
  const marks = ST.map((st, i) => {
    const y = floor - FIG_H[i] * u;
    const past = n >= st.from;
    return `<div style="position:absolute;left:${RX - 10}px;top:${y - 1}px;width:30px;height:0;border-top:2px ${past ? 'solid' : 'dashed'} ${past ? B.ink : '#DCCDD2'}"></div>` +
      `<div style="position:absolute;left:0;top:${y - 8}px;width:${RX - 16}px;text-align:right;font:${past ? 700 : 600} 11px/16px P;color:${past ? B.ink : '#B4A9AD'}">${st.from}일</div>`;
  }).join('');
  const tick = Array.from({ length: 13 }, (_, i) => `<div style="position:absolute;left:${RX}px;top:${floor - 18 - i * 20}px;width:${i % 2 ? 5 : 9}px;height:1px;background:#E2D6DA"></div>`).join('');
  return wrap(`
    <div style="position:absolute;left:${RX}px;top:14px;width:2px;height:${floor - 14}px;background:#EADDE1"></div>${tick}${marks}
    <div style="position:absolute;left:${RX}px;top:${curTop}px;width:${cx - 60 - RX}px;border-top:1.5px dotted #18181B;opacity:.55"></div>
    <div style="position:absolute;left:${(RX + cx - 60) / 2 - 22}px;top:${curTop - 11}px;width:44px;text-align:center;height:22px;border-radius:11px;background:#18181B;color:#fff;font:700 11px/22px P">${n}일</div>
    <div style="position:absolute;left:0;right:0;top:${floor}px;height:1px;background:#EADDE1"></div>
    ${stageImg(k, cx, floor, u, s)}`, 'linear-gradient(180deg,#FFFFFF,#FFF3F6)');
}

/** C 채워져요: 100일 모습이 연한 실루엣으로 있고, 하루 1%씩 발끝부터 색이 참 */
function optC(n) {
  const u = 0.3, floor = 274, cx = 175, w = 800 * u, h = 920 * u;
  const top = BB[4][1], bot = BB[4][3];
  const fillY = bot - (n / 100) * (bot - top); // 캔버스 좌표
  const pct = (fillY / 920) * 100;
  const L = cx - w / 2, T = floor - 875 * u;
  const lineY = T + fillY * u;
  return wrap(`${softLight(cx, floor - 120)}
    <div style="position:absolute;left:${L}px;top:${T}px;width:${w}px;height:${h}px;background:#EFDDE2;-webkit-mask:url(../growth/pink-5.png) center/contain no-repeat"></div>
    <img src="../growth/pink-5.png" style="position:absolute;left:${L}px;top:${T}px;width:${w}px;height:${h}px;-webkit-mask:linear-gradient(to bottom,transparent ${pct - 2.5}%,#000 ${pct + 2.5}%)">
    ${n < 100 ? `<div style="position:absolute;left:${cx + 92}px;top:${lineY - 11}px;height:22px;padding:0 8px;border-radius:11px;background:#fff;box-shadow:0 2px 8px rgba(178,58,87,.12);font:700 11px/22px P;color:${B.ink}">${n}%</div>` : ''}`);
}

/** D 색이 돌아와요: 지금 그림 한 장. 연한 색·조금 작게 시작해서 매일 색과 빛이 돌아옴 */
function optD(n) {
  const t = n / 100, F = 238 * lerp(0.82, 1, Math.sqrt(t)), floor = 280, cx = 175;
  const top = floor - (582 / 600) * F, left = cx - F / 2;
  const sat = lerp(0.5, 1.1, Math.pow(t, 0.8)), bri = lerp(1.13, 1, t);
  const haloO = n >= 7 ? lerp(0.15, 0.85, (n - 7) / 93) : 0;
  return wrap(`${softLight(cx, floor - 120)}
    <div style="position:absolute;left:${left}px;top:${top}px;width:${F}px;height:${F}px;background:${n >= 100 ? '#F3E9FF' : B.glow};opacity:${haloO};-webkit-mask:url(pink-hello-halo.png) center/contain no-repeat"></div>
    <img src="../../../assets/axo/pink-hello.png" style="position:absolute;left:${left}px;top:${top}px;width:${F}px;height:${F}px;filter:saturate(${sat}) brightness(${bri})">`,
  `linear-gradient(180deg,${n >= 100 ? '#FFF7F9' : '#FFFBFC'} 0%,${n >= 30 ? B.tint : '#FFF6F8'} 60%,${n >= 50 ? '#FFE6EC' : '#FFF0F3'} 100%)`);
}

/** E 친구가 늘어요: 진주 날마다 아기 우파 친구가 하나씩 놀러 와요 */
const FR = [ // [진주 날, cx, 바닥, 크기, 색 돌리기, 좌우 뒤집기, 앞(1)/뒤(0)]
  [1, 48, 286, 0.95, 0, 0, 1], [3, 302, 286, 0.95, 255, 1, 1], [7, 34, 222, 0.72, 170, 0, 0],
  [14, 318, 222, 0.72, 50, 1, 0], [30, 106, 292, 0.62, 290, 1, 1], [50, 246, 292, 0.62, 140, 0, 1],
];
function optE(n) {
  const fr = (back) => FR.filter((f) => n >= f[0] && f[6] === (back ? 0 : 1)).map(([, cx, fl, sc, hue, flip]) =>
    stageImg(0, cx, fl, 0.21, sc, `filter:hue-rotate(${hue}deg) saturate(${hue ? 1.9 : 1.2});${flip ? 'transform:scaleX(-1)' : ''}`)).join('');
  const F = 190, floor = 272, cx = 175, top = floor - (582 / 600) * F;
  const pearl = n >= 100 ? `<div style="position:absolute;left:292px;top:34px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#F3ECFB 45%,#D9CCEE);box-shadow:0 0 12px rgba(220,200,255,.9)"></div>` : '';
  return wrap(`${softLight(cx, floor - 110)}${fr(true)}<img src="../../../assets/axo/pink-hello.png" style="position:absolute;left:${cx - F / 2}px;top:${top}px;width:${F}px;height:${F}px">${fr(false)}${pearl}`);
}

/** F 성장 앨범: 지금 모습 + 아래에 5단계 모으기 (아직인 모습은 실루엣) */
function optF(n) {
  const k = stageOf(n), floor = 202, cx = 175;
  const thumb = (i, x) => {
    const [x0, y0, x1, y1] = BB[i], S = 40 / Math.max(x1 - x0, y1 - y0);
    const L = x - ((x0 + x1) / 2) * S, T = 238 - ((y0 + y1) / 2) * S;
    const has = n >= ST[i].from;
    const pic = has
      ? `<img src="../growth/pink-${i + 1}.png" style="position:absolute;left:${L}px;top:${T}px;width:${800 * S}px;height:${920 * S}px">`
      : `<div style="position:absolute;left:${L}px;top:${T}px;width:${800 * S}px;height:${920 * S}px;background:#E4DADD;-webkit-mask:url(../growth/pink-${i + 1}.png) center/contain no-repeat"></div>`;
    return `<div style="position:absolute;left:${x - 27}px;top:211px;width:54px;height:54px;border-radius:27px;background:${has ? '#FFF0F3' : '#F6F3F4'};${i === k ? 'box-shadow:0 0 0 2px #18181B' : ''}"></div>${pic}
      <div style="position:absolute;left:${x - 30}px;top:270px;width:60px;text-align:center;font:${i === k ? 700 : 600} 11px P;color:${i === k ? '#18181B' : has ? '#6B6B74' : '#B4ADB0'}">${ST[i].from}일</div>`;
  };
  return wrap(`${softLight(cx, floor - 100, 120)}${stageImg(k, cx, floor, 0.215, grow(n))}
    <div style="position:absolute;left:12px;right:12px;top:204px;height:86px;border-radius:20px;background:rgba(255,255,255,.85)"></div>
    ${ST.map((_, i) => thumb(i, 44 + i * 65.5)).join('')}`);
}

const OPTS = [
  ['A', '모습이 바뀌어요', '진주 날에 다음 모습, 사이엔 매일 조금씩 커져요', optA,
    (n) => { const k = stageOf(n); return `<b>${ST[k].name}</b> · ${ST[k + 1] ? `${ST[k + 1].from - n}일 더 참으면 자라요` : '다 자랐어요'}`; }],
  ['B', '키 재기', '벽에 키 재기 선. 선을 넘으면 다음 모습', optB,
    (n) => { const k = stageOf(n); return ST[k + 1] ? `<b>키 재기</b> · 다음 선(${ST[k + 1].from}일)까지 ${ST[k + 1].from - n}일` : '<b>키 재기</b> · 다 자랐어요'; }],
  ['C', '채워져요', '100일 모습이 실루엣으로. 하루 1%씩 색이 차요', optC,
    (n) => `<b>${n}%</b> 채웠어요 · 하루 1%씩`],
  ['D', '색이 진해져요', '지금 그림 그대로. 연한 색에서 매일 조금씩 진해지고 아가미가 빛나요', optD,
    (n) => `<b>색 ${n}%</b> · 매일 조금씩 진해져요`],
  ['E', '친구가 늘어요', '진주 날마다 아기 우파 친구가 하나씩 와요', optE,
    (n) => { const c = FR.filter((f) => n >= f[0]).length, nx = FR.find((f) => n < f[0]); return `<b>친구 ${c}마리</b> · ${nx ? `다음 친구는 ${nx[0]}일` : n >= 100 ? '진주도 생겼어요' : '모두 모였어요'}`; }],
  ['F', '성장 앨범', '지금 모습 + 모은 모습. 아직인 건 실루엣', optF,
    (n) => { const k = stageOf(n); return `<b>앨범 ${k + 1}/5</b> · ${ST[k + 1] ? `다음 모습은 ${ST[k + 1].from}일` : '다 모았어요'}`; }],
];
