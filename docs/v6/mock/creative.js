// 더 창의적으로 자라는 방법 8가지 (크레딧 0: 지금 그림 + 성장 5장 + 코드로 그린 효과)
const B = { body: '#FBAABB', deep: '#EB727E', tint: '#FFF0F3', ink: '#B23A57', glow: '#FF8FA6' };
const PEARLS = [1, 3, 7, 14, 30, 50, 100];
const RAINBOW = ['#FF6B6B', '#FFA94D', '#FFD43B', '#69DB7C', '#4DABF7', '#748FFC', '#B197FC'];
const IMG = '../../../assets/axo/pink-hello.png', FL = 582 / 600; // 600×600 그림, 바닥선 582
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const got = (n) => PEARLS.filter((d) => n >= d).length;
let SPR = [], TIPS6 = [];
let U = 0;

const box = (cx = 175, floor = 282, F = 236) => ({ L: cx - F / 2, T: floor - FL * F, F, cx, floor });
const hello = (b, css = '') => `<img src="${IMG}" style="position:absolute;left:${b.L}px;top:${b.T}px;width:${b.F}px;height:${b.F}px;${css}">`;
const layer = (b, css) => `<div style="position:absolute;left:${b.L}px;top:${b.T}px;width:${b.F}px;height:${b.F}px;-webkit-mask:url(${IMG}) center/contain no-repeat;${css}"></div>`;
const wrap = (inner, bg = `linear-gradient(180deg,#FFF7F9 0%,${B.tint} 60%,#FFE6EC 100%)`, w = 350, h = 300) =>
  `<div style="position:relative;width:${w}px;height:${h}px;border-radius:28px;overflow:hidden;background:${bg}">${inner}</div>`;
const softLight = (cx, cy, r = 150, c = '255,255,255') => `<div style="position:absolute;left:${cx - r}px;top:${cy - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:radial-gradient(circle,rgba(${c},.9),rgba(${c},0) 68%)"></div>`;
const sparkle = (x, y, s, c = '#fff', o = 1) => `<svg width="${s}" height="${s}" viewBox="-10 -10 20 20" style="position:absolute;left:${x - s / 2}px;top:${y - s / 2}px;opacity:${o};filter:drop-shadow(0 0 3px rgba(255,255,255,.9))"><path d="M0 -10Q1.8 -1.8 10 0Q1.8 1.8 0 10Q-1.8 1.8 -10 0Q-1.8 -1.8 0 -10Z" fill="${c}"/></svg>`;
const hue = (d) => `hsl(${(347 + d * 3.6) % 360} 90% 72%)`;

/** 1 무지개 한 바퀴: 매일 색이 조금씩 돌아가요. 뒤의 링이 그날 색으로 한 칸씩 → 100일에 무지개 링 완성 */
function c1(n) {
  const b = box(175, 270, 214);
  const R = 128, cy = 162;
  const stops = Array.from({ length: 21 }, (_, i) => `${hue(i * 5)} ${i * 5}%`).join(',');
  const ring = `<div style="position:absolute;left:${175 - R}px;top:${cy - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;
    background:conic-gradient(from 0deg,${stops});-webkit-mask:conic-gradient(#000 ${n}%, rgba(0,0,0,.07) ${n}%),radial-gradient(circle,transparent ${R - 9}px,#000 ${R - 8.5}px);-webkit-mask-composite:source-in;mask-composite:intersect"></div>`;
  const dot = n < 100 ? (() => { const a = (n / 100) * 2 * Math.PI - Math.PI / 2; return `<div style="position:absolute;left:${175 + (R - 4.5) * Math.cos(a) - 7}px;top:${cy + (R - 4.5) * Math.sin(a) - 7}px;width:14px;height:14px;border-radius:7px;background:#fff;box-shadow:0 0 0 3px ${hue(n)},0 2px 6px rgba(0,0,0,.15)"></div>`; })() : '';
  const tint = `hsl(${(347 + n * 3.6) % 360} 100% 97%)`;
  return wrap(`${ring}${dot}${hello(b, `filter:hue-rotate(${n >= 100 ? 0 : n * 3.6}deg) saturate(1.1)`)}${n >= 100 ? [[48, 60, 16], [300, 74, 12], [286, 228, 10]].map(([x, y, s]) => sparkle(x, y, s, '#FFE680')).join('') : ''}`,
    `linear-gradient(180deg,#FFFFFF,${tint})`);
}

/** 2 무지개 일곱 줄: 진주 7개 = 무지개 7색. 진주를 받을 때마다 발끝부터 한 줄씩 */
function c2(n) {
  const b = box();
  const k = got(n), top = 9.7, bot = 97, h = (bot - top) / 7;
  const st = [`transparent 0%`, `transparent ${100 - bot}%`];
  for (let i = 0; i < k; i++) st.push(`${RAINBOW[i]} ${100 - bot + i * h + (i ? 0.8 : 0)}%`, `${RAINBOW[i]} ${100 - bot + (i + 1) * h - 0.8}%`);
  st.push(`transparent ${100 - bot + k * h + (k ? 0.6 : 0)}%`);
  return wrap(`${softLight(175, 160)}${hello(b)}${k ? layer(b, `background:linear-gradient(to top,${st.join(',')});mix-blend-mode:color`) : ''}
    ${k === 7 ? [[40, 70, 16], [312, 60, 13], [300, 210, 10], [52, 222, 10]].map(([x, y, s], i) => sparkle(x, y, s, RAINBOW[i * 2])).join('') : ''}`);
}

/** 3 진주빛 우파: 매일 진주 빛이 조금씩 돌아 100일엔 무지갯빛 진주 우파 */
function c3(n) {
  const b = box();
  const t = n / 100, u = ++U;
  const sheen = `linear-gradient(125deg,#FFC2E2 0%,#C8E4FF 28%,#CFFBE0 46%,#FFF1BF 62%,#E2CCFF 80%,#FFC2E2 100%)`;
  return wrap(`${softLight(175, 160, 160, '255,255,255')}
    ${t > 0.5 ? `<div style="position:absolute;left:${b.L - 10}px;top:${b.T - 10}px;width:${b.F + 20}px;height:${b.F + 20}px;-webkit-mask:url(${IMG}) center/contain no-repeat;background:${sheen};filter:blur(10px);opacity:${(t - 0.5) * 1.6}"></div>` : ''}
    ${hello(b)}
    ${layer(b, `background:#FFF6FB;opacity:${0.62 * t}`)}
    ${layer(b, `background:${sheen};mix-blend-mode:color;opacity:${0.95 * t}`)}
    ${layer(b, `background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.9) 38%,transparent 44%,transparent 58%,rgba(255,255,255,.6) 63%,transparent 68%);opacity:${t}`)}
    ${n >= 50 ? sparkle(80, 72, 14, '#fff', 1) : ''}${n >= 100 ? sparkle(292, 92, 16) + sparkle(296, 226, 10) : ''}`,
  `linear-gradient(180deg,#FFFFFF,${n >= 100 ? '#F4EEFF' : '#FFF3F7'})`);
}

/** 4 스프링클 100개: 참은 날마다 몸에 스프링클 하나씩 (얼굴은 비워 둠) */
function c4(n) {
  const b = box(), s = b.F / 600;
  const col = ['#FF6B8A', '#FFB84D', '#FFE066', '#6FD99A', '#5CB8FF', '#9C8CFF', '#FFFFFF'];
  const sp = SPR.slice(0, n).map(([x, y], i) => {
    const a = (i * 137.5) % 180;
    return `<div style="position:absolute;left:${b.L + x * s - 7 * s}px;top:${b.T + y * s - 2.6 * s}px;width:${14 * s}px;height:${5.2 * s}px;border-radius:${3 * s}px;background:${col[i % 7]};transform:rotate(${a}deg);box-shadow:0 0.5px 0 rgba(0,0,0,.08)"></div>`;
  }).join('');
  return wrap(`${softLight(175, 160)}${hello(b)}${sp}`);
}

/** 5 아가미에 꽃: 진주 날마다 아가미 끝에 꽃이 하나씩 */
const FLOWER_AT = [3, 7, 14, 30, 50, 100];
const FLOWER_TIP = [3, 2, 1, 0, 5, 4]; // gilltips.json 순서 → 피는 순서
function flower(x, y, r, c, rot = 0) {
  const p = Array.from({ length: 5 }, (_, i) => `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.42}" ry="${r * 0.56}" fill="${c}" transform="rotate(${i * 72 + rot})"/>`).join('');
  return `<svg width="${r * 2.4}" height="${r * 2.4}" viewBox="${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}" style="position:absolute;left:${x - r * 1.2}px;top:${y - r * 1.2}px;overflow:visible;filter:drop-shadow(0 1px 1.5px rgba(178,58,87,.25))">${p}<circle r="${r * 0.28}" fill="#FFC93C"/></svg>`;
}
function c5(n) {
  const b = box(), s = b.F / 600;
  const cols = ['#FFFFFF', '#FFF4C2', '#E9DDFF', '#FFFFFF', '#FFE1EC', '#FFFFFF'];
  const fl = FLOWER_AT.map((d, i) => {
    if (n < d) return '';
    const [x, y] = TIPS6[FLOWER_TIP[i]];
    const age = clamp((n - d) / 20 + 0.7, 0.7, 1);
    return flower(b.L + x * s, b.T + y * s, (n >= 100 ? 15 : 12.5) * age, cols[i], i * 17);
  }).join('');
  const leaves = n >= 100 ? [[0.33, 0.12], [0.62, 0.1]].map(([x, y], i) => flower(b.L + x * b.F, b.T + y * b.F + 18, 9, i ? '#FFE1EC' : '#E9DDFF', 30)).join('') : '';
  return wrap(`${softLight(175, 160)}${hello(b)}${fl}${leaves}`, `linear-gradient(180deg,#FFFDF6,${n >= 30 ? '#F2FBEF' : B.tint})`);
}

/** 6 요정 날개: 7일에 날개 싹 → 100일엔 무지갯빛 큰 날개 */
function c6(n) {
  const b = box(175, 282, 226);
  const g = n < 7 ? 0 : clamp(0.25 + ((n - 7) / 93) * 0.75, 0, 1);
  const W = 120 * g, x0 = b.cx, y0 = b.T + b.F * 0.62;
  const wing = (side) => {
    const m = side < 0 ? 'scale(-1,1)' : '';
    return `<svg width="${W * 2.2}" height="${W * 2.2}" viewBox="0 0 220 220" style="position:absolute;left:${side < 0 ? x0 - 18 - W * 2.2 + 30 * g : x0 + 18 - 30 * g}px;top:${y0 - W * 1.6}px;transform:${m};overflow:visible">
      <defs><linearGradient id="w${U}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FFD3EC"/><stop offset=".45" stop-color="#CFEAFF"/><stop offset=".75" stop-color="#E3D2FF"/><stop offset="1" stop-color="#FFF3C9"/></linearGradient></defs>
      <path d="M8 150C30 70 110 10 190 22C206 70 160 140 70 160Z" fill="url(#w${U})" opacity=".88" stroke="#fff" stroke-width="3"/>
      <path d="M10 156C60 150 140 160 160 205C110 220 40 200 10 156Z" fill="url(#w${U})" opacity=".8" stroke="#fff" stroke-width="3"/>
      <path d="M20 148C70 110 120 70 170 40M20 156C70 165 110 180 140 200" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></svg>`;
  };
  U++;
  return wrap(`${softLight(175, 160)}${g ? wing(-1) + wing(1) : ''}${hello(b)}${n >= 100 ? sparkle(44, 54, 14) + sparkle(306, 64, 12) + sparkle(318, 190, 9) : ''}`, `linear-gradient(180deg,#FFFFFF,#F3F0FF)`);
}

/** 7 밤에 빛나요: 참은 날만큼 빛을 모아 밤에 빛나요. 별도 하나씩 */
function c7(n) {
  const b = box(), t = n / 100;
  const stars = Array.from({ length: 8 + Math.floor(n * 0.42) }, (_, i) => {
    const x = (i * 97.3) % 340 + 5, y = (i * 53.7) % 200 + 8, s = 1 + ((i * 7) % 3) * 0.6;
    return `<div style="position:absolute;left:${x}px;top:${y}px;width:${s * 2}px;height:${s * 2}px;border-radius:50%;background:#fff;opacity:${0.35 + ((i * 13) % 7) / 12}"></div>`;
  }).join('');
  const moon = n >= 100 ? `<div style="position:absolute;left:284px;top:26px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#F1E9FF 55%,#D8CCF2);box-shadow:0 0 22px rgba(230,215,255,.85)"></div>` : '';
  return wrap(`${stars}${moon}${softLight(175, 170, 150, '255,143,166')}
    <div style="position:absolute;left:0;top:0;width:350px;height:300px;background:radial-gradient(circle at 50% 58%,rgba(255,143,166,${0.12 + 0.3 * t}),transparent 55%)"></div>
    ${layer({ ...b, L: b.L, T: b.T }, `background:#FF8FA6;filter:blur(${6 + 14 * t}px);opacity:${0.25 + 0.6 * t}`)}
    ${hello(b, `filter:brightness(${0.86 + 0.14 * t})`)}
    <div style="position:absolute;left:${b.L}px;top:${b.T}px;width:${b.F}px;height:${b.F}px;background:${n >= 100 ? '#FFE6F7' : '#FFB3C4'};opacity:${0.15 + 0.85 * t};-webkit-mask:url(pink-hello-halo.png) center/contain no-repeat;mix-blend-mode:screen"></div>
    ${n >= 50 ? sparkle(b.L + 0.13 * b.F, b.T + 0.1 * b.F, 12) : ''}${n >= 100 ? sparkle(b.L + 0.9 * b.F, b.T + 0.12 * b.F, 14) : ''}`,
  'linear-gradient(180deg,#1E1C3A 0%,#2B2550 70%,#3A2B57 100%)');
}

/** 8 카드 밖으로: 매일 조금씩 커져서 100일엔 카드를 뚫고 나와요 (성장 5단계 그림) */
const ST_FROM = [0, 7, 30, 50, 100], FIG_H = [345, 491, 626, 735, 821];
const stageOf = (n) => ST_FROM.reduce((k, d, i) => (n >= d ? i : k), 0);
function c8(n) {
  const k = stageOf(n);
  const want = lerp(110, 370, Math.pow(n / 100, 0.9)); // 화면에서의 키(px)
  const u = want / FIG_H[k], floor = 284;
  const w = 800 * u, h = 920 * u;
  return `<div style="position:relative;width:350px;height:300px;margin-top:100px">
    <div style="position:absolute;inset:0;border-radius:28px;background:linear-gradient(180deg,#FFF7F9 0%,${B.tint} 60%,#FFE6EC 100%)"></div>
    <div style="position:absolute;left:0;top:-120px;width:350px;height:420px;clip-path:inset(0 round 0 0 28px 28px)">
      <img src="../growth/pink-${k + 1}.png" style="position:absolute;left:${175 - w / 2}px;top:${120 + floor - 875 * u}px;width:${w}px;height:${h}px">
    </div>
  </div>`;
}

const IDEAS = [
  ['1', '무지개 한 바퀴', '매일 색이 조금씩 돌아가요. 링도 그날 색으로 한 칸씩', c1],
  ['2', '무지개 일곱 줄', '진주 7개 = 무지개 7색. 발끝부터 한 줄씩', c2],
  ['3', '진주빛 우파', '매일 진주 빛이 돌아 100일엔 무지갯빛 진주', c3],
  ['4', '스프링클 100개', '참은 날마다 몸에 스프링클 하나씩', c4],
  ['5', '아가미에 꽃', '진주 날마다 아가미 끝에 꽃이 하나씩', c5],
  ['6', '요정 날개', '7일에 날개 싹, 100일엔 무지갯빛 큰 날개', c6],
  ['7', '밤에 빛나요', '참은 날만큼 빛을 모아요. 별도 하나씩', c7],
  ['8', '카드 밖으로', '매일 커져서 100일엔 카드를 뚫고 나와요', c8],
];
