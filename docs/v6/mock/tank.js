// 우파의 수조 시안: 참은 날 n 만으로 장면이 정해진다 (줄지 않음). 좌표는 360×300 기준.
const VW = 360, VH = 300;

function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const f = (n) => (+n).toFixed(1);

// 날마다 하나씩: P 조약돌, T 풀, L 수초, M 이끼볼, S 조개, N 달팽이, D 유목, A 기포돌, R 바위, F 물고기, Y 연잎, W 수련꽃, C 진주조개
const PLAN = (
  'P P A T L P R L T P L P L M T P L S P L D T P L N P L T M F ' +
  'P L T P F L P T M F L P S T L P F L P Y T Y P L F Y T P L W ' +
  'P N T L Y P F L T W P M L T P S F L T W P L T P Y L P T F L ' +
  'P T L P T L P T L C'
).trim().split(/\s+/);

const SLOTS = {
  P: [[70,284,22,13],[88,288,13,8],[52,290,16,10],[100,292,18,11],[318,293,20,11],[140,287,15,9],[28,292,19,11],[118,276,12,8],[200,295,16,9],[342,290,14,9],[160,294,12,7],[78,274,11,7],[12,284,14,9],[232,296,14,8],[128,296,18,9],[300,296,12,7],[62,296,13,7],[148,277,10,6],[40,280,12,8],[182,290,10,6],[108,282,9,6],[268,297,12,6],[22,297,10,6],[352,297,9,6],[94,298,10,5],[172,298,9,5],[46,272,9,6],[134,281,8,5],[6,293,8,5],[256,294,9,5]],
  T: [[36,295],[84,296],[132,293],[20,288],[110,297],[58,282],[150,290],[196,298],[6,280],[76,291],[122,286],[168,296],[248,298],[286,297],[330,298],[98,286],[44,298],[142,298],[214,298],[64,298],[4,298]],
  L: [[40,266,34,'b'],[322,262,70,'b'],[150,264,48,'r'],[62,266,44,'b'],[342,262,96,'b'],[18,268,52,'b'],[112,266,30,'r'],[300,262,56,'r'],[84,266,58,'b'],[166,262,70,'b'],[130,266,40,'b'],[352,264,60,'r'],[8,270,70,'b'],[98,266,36,'r'],[282,262,40,'b'],[52,268,64,'b'],[140,264,84,'b'],[28,268,40,'r'],[330,264,120,'b'],[74,268,72,'b'],[118,266,62,'b'],[312,262,84,'b'],[176,264,46,'r'],[6,270,92,'b'],[104,268,90,'b'],[160,266,56,'r'],[90,268,48,'b'],[124,268,70,'b']],
  M: [[96,281,8],[120,289,6],[60,284,7],[186,293,6],[30,286,6]],
  S: [[40,294],[150,296],[330,296],[86,297]],
  N: [[22,236],[304,268]],
  D: [[0]],
  A: [[128,286]],
  R: [[0]],
  F: [[[70,170,'#FFB35C'],[92,182,'#FFB35C'],[76,196,'#FFB35C']],[[150,206,'#7CC6F2']],[[40,216,'#FFD36B']],[[122,160,'#7CC6F2']],[[168,232,'#FF9A8A']],[[24,186,'#FFD36B']],[[58,236,'#7CC6F2']],[[196,182,'#FFB35C']],[[108,222,'#FFD36B']]],
  Y: [[300,34],[232,26],[338,22],[176,24],[268,20],[206,18]],
  W: [[300],[232],[338],[176]],
  C: [[110,291]],
};

/** n일째까지 생긴 것들 (그날 번호 포함) */
function itemsAt(n, seed = 0) {
  const used = {}, out = [];
  for (let d = 1; d <= Math.min(n, PLAN.length); d++) {
    const k = PLAN[d - 1];
    const i = (used[k] = (used[k] ?? -1) + 1);
    const L = SLOTS[k], r = k === 'P' || k === 'T' || k === 'L' ? (seed * 5) % L.length : 0;
    const slot = k === 'P' ? (i === 0 ? L[0] : L[1 + ((i - 1 + r) % (L.length - 1))]) : L[(i + r) % L.length];
    if (!slot) throw new Error('slot 부족 ' + k + ' ' + i);
    out.push({ k, day: d, slot, i });
  }
  return out;
}

const STONES = ['#D8CFC2', '#C4BCB0', '#E6DCCB', '#B3B9B4', null, '#CDBFAF', '#A9B1AC'];
const GREENS = ['#8FCB9F', '#74B88A', '#A7D7B2', '#62A97C', '#83C29A'];

function blade(x, base, h, lean, w) {
  return `M${f(x)} ${f(base)}C${f(x - w)} ${f(base - h * 0.4)} ${f(x + lean - w)} ${f(base - h * 0.75)} ${f(x + lean)} ${f(base - h)}C${f(x + lean + w)} ${f(base - h * 0.72)} ${f(x + w * 1.4)} ${f(base - h * 0.38)} ${f(x + w)} ${f(base)}Z`;
}

function pebble([x, y, w0, h0], i, buddy) {
  const w = w0 * 1.15, h = h0 * 1.15;
  const col = STONES[i % STONES.length] ?? mix(buddy.body, '#FFFFFF', 0.25);
  return `<ellipse cx="${x}" cy="${y + 1.5}" rx="${w * 0.55}" ry="${h * 0.22}" fill="#000" opacity="0.07"/>` +
    `<path d="M${f(x - w / 2)} ${f(y)}C${f(x - w / 2)} ${f(y - h * 1.15)} ${f(x + w / 2)} ${f(y - h * 1.2)} ${f(x + w / 2)} ${f(y)}Z" fill="${col}"/>` +
    `<ellipse cx="${f(x - w * 0.15)}" cy="${f(y - h * 0.62)}" rx="${f(w * 0.16)}" ry="${f(h * 0.12)}" fill="#fff" opacity="0.55"/>`;
}
function tuft([x, y], i) {
  const c = GREENS[(i + 2) % GREENS.length];
  return [-5, 0, 5].map((dx, j) => `<path d="${blade(x + dx * 0.7, y, 9 + ((i + j) % 3) * 3, dx * 0.8, 1.6)}" fill="${c}"/>`).join('');
}
function plant([x, y, h, kind], i, grow) {
  const H = h * grow, c = GREENS[i % GREENS.length], c2 = mix(c, '#2F6F4F', 0.18);
  if (kind === 'b') {
    const n = h > 60 ? 4 : 3;
    let s = '';
    for (let j = 0; j < n; j++) {
      const dx = (j - (n - 1) / 2) * 4.5, hh = H * (0.62 + 0.38 * ((j * 7 + i) % 4) / 3), lean = ((j + i) % 2 ? 1 : -1) * (6 + (j % 3) * 3);
      s += `<path d="${blade(x + dx, y, hh, lean, 3.4)}" fill="${j % 2 ? c2 : c}"/>`;
    }
    return s;
  }
  // 둥근 잎 수초
  let s = `<path d="M${x} ${y}C${x - 3} ${y - H * 0.4} ${x + 4} ${y - H * 0.7} ${x} ${y - H}" stroke="${c2}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const leaves = Math.max(3, Math.round(H / 11));
  for (let j = 0; j < leaves; j++) {
    const t = (j + 1) / (leaves + 0.3), ly = y - H * t, side = j % 2 ? 1 : -1, r = 6.5 - t * 2.2;
    s += `<ellipse cx="${f(x + side * r * 1.05)}" cy="${f(ly)}" rx="${f(r)}" ry="${f(r * 0.62)}" fill="${j % 2 ? c : c2}" transform="rotate(${side * -28} ${f(x + side * r * 1.05)} ${f(ly)})"/>`;
  }
  return s + `<ellipse cx="${x}" cy="${f(y - H - 2)}" rx="4.2" ry="3.4" fill="${c}"/>`;
}
function marimo([x, y, r]) {
  return `<ellipse cx="${x}" cy="${y + r * 0.85}" rx="${r}" ry="${r * 0.25}" fill="#000" opacity="0.08"/>` +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#5FAE7E"/>` +
    [[-0.4, -0.2], [0.3, 0.1], [-0.1, 0.45], [0.45, -0.4], [-0.5, 0.3]].map(([a, b]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(r * 0.13)}" fill="#4B9669"/>`).join('') +
    `<ellipse cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.45)}" rx="${f(r * 0.3)}" ry="${f(r * 0.2)}" fill="#fff" opacity="0.4"/>`;
}
function shell([x, y], i) {
  const c = ['#F6D9CF', '#F3E3C8', '#EADCF5', '#F6D9CF'][i % 4];
  return `<path d="M${x - 8} ${y}Q${x} ${y - 14} ${x + 8} ${y}Z" fill="${c}"/>` +
    [-4, 0, 4].map((d) => `<path d="M${x} ${y}L${x + d * 1.2} ${y - 7.5}" stroke="${mix(c, '#B08A7A', 0.35)}" stroke-width="0.9"/>`).join('');
}
function snail([x, y]) {
  return `<path d="M${x - 9} ${y}C${x - 9} ${y - 4} ${x + 8} ${y - 4} ${x + 12} ${y - 1}L${x + 12} ${y}Z" fill="#F1DCC0"/>` +
    `<path d="M${x + 10} ${y - 2}L${x + 13} ${y - 8}M${x + 11} ${y - 2}L${x + 16} ${y - 7}" stroke="#E2C8A6" stroke-width="1.2" stroke-linecap="round"/>` +
    `<circle cx="${x - 1}" cy="${y - 7}" r="7" fill="#EDAE73"/><path d="M${x - 1} ${y - 7}m-3.5 0a3.5 3.5 0 1 0 3.5 -3.5a2 2 0 1 1 -2 2" stroke="#C98450" stroke-width="1.3" fill="none"/>`;
}
function fish([x, y, c], dir = 1) {
  const s = dir;
  return `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="M-9 0C-6 -6 5 -6 8 0C5 6 -6 6 -9 0Z" fill="${c}"/><path d="M-8 0L-14 -5L-13 0L-14 5Z" fill="${mix(c, '#000000', 0.08)}"/><circle cx="4" cy="-1.2" r="1.3" fill="#3A2A3A"/><path d="M-2 -4.5Q0 -7 2 -4.5" fill="${mix(c, '#FFFFFF', 0.3)}"/></g>`;
}
function lily([x, w]) {
  const y = 13;
  return `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${w * 0.16}" fill="#6DB585"/><path d="M${x} ${y}L${x + w * 0.42} ${f(y - w * 0.07)}L${x + w * 0.42} ${f(y + w * 0.07)}Z" fill="${'#BFE6EF'}" opacity="0.9"/>` +
    `<ellipse cx="${x - w * 0.12}" cy="${f(y - w * 0.05)}" rx="${w * 0.2}" ry="${w * 0.05}" fill="#fff" opacity="0.3"/>`;
}
function flower([x], buddy) {
  const y = 11, c = mix(buddy.body, '#FFFFFF', 0.15);
  return `<path d="M${x - 7} ${y}C${x - 9} ${y - 9} ${x - 3} ${y - 12} ${x} ${y - 13}C${x + 3} ${y - 12} ${x + 9} ${y - 9} ${x + 7} ${y}Z" fill="${c}"/>` +
    `<path d="M${x - 3} ${y}C${x - 4} ${y - 7} ${x} ${y - 11} ${x} ${y - 11}C${x} ${y - 11} ${x + 4} ${y - 7} ${x + 3} ${y}Z" fill="${mix(c, '#FFFFFF', 0.45)}"/>`;
}
function driftwood() {
  return `<path d="M-6 276C30 266 70 262 112 258C118 257 122 261 116 263C84 268 44 274 -6 284Z" fill="#B99472"/>` +
    `<path d="M70 262C78 252 86 246 96 242C99 241 100 244 98 246C90 251 84 256 80 262Z" fill="#A9845F"/>` +
    `<path d="M10 276C40 270 70 266 104 262" stroke="#A47E5B" stroke-width="1" fill="none" opacity="0.6"/>`;
}
function rock() {
  return `<ellipse cx="34" cy="272" rx="34" ry="5" fill="#000" opacity="0.07"/>` +
    `<path d="M-4 272C-4 244 8 228 30 226C50 224 66 240 68 272Z" fill="#BCB4A8"/>` +
    `<path d="M4 242C12 232 24 229 34 230C26 234 16 240 10 252Z" fill="#fff" opacity="0.28"/>` +
    `<path d="M44 272C44 258 52 250 62 250C72 250 80 260 80 272Z" fill="#A9A196"/>`;
}
function airstone([x, y], n, t) {
  let s = `<rect x="${x - 7}" y="${y - 6}" width="14" height="7" rx="3.5" fill="#9AA3A6"/>`;
  const k = Math.min(9, 4 + Math.floor(n / 12));
  for (let j = 0; j < k; j++) {
    const by = y - 12 - j * 22 - (j % 2) * 6, r = 2 + (j % 3) * 0.9;
    s += `<circle cx="${f(x + Math.sin(j * 1.7) * 4)}" cy="${by}" r="${f(r)}" fill="#fff" fill-opacity="${0.35 + t * 0.3}" stroke="#fff" stroke-opacity="0.9" stroke-width="0.8"/>`;
  }
  return s;
}
function clam([x, y], buddy) {
  return `<g transform="translate(${x} ${y}) scale(1.55) translate(${-x} ${-y})">` + `<path d="M${x - 15} ${y}C${x - 15} ${y + 3} ${x + 15} ${y + 3} ${x + 15} ${y}C${x + 10} ${y - 7} ${x - 10} ${y - 7} ${x - 15} ${y}Z" fill="#EBD7E4"/>` +
    `<path d="M${x - 15} ${y - 4}C${x - 12} ${y - 22} ${x + 12} ${y - 22} ${x + 15} ${y - 4}C${x + 8} ${y - 9} ${x - 8} ${y - 9} ${x - 15} ${y - 4}Z" fill="#F4E6EF"/>` +
    [-8, -3, 3, 8].map((d) => `<path d="M${x} ${y - 6}L${x + d * 1.3} ${y - 17}" stroke="#DCC3D3" stroke-width="0.9"/>`).join('') +
    `<circle cx="${x}" cy="${y - 4}" r="5.6" fill="#DACCEF"/><circle cx="${x - 0.5}" cy="${y - 4.5}" r="4.7" fill="#F7F2FD"/><ellipse cx="${x - 1.8}" cy="${y - 6.2}" rx="1.6" ry="1" fill="#fff"/></g>` + sparkle(x + 14, y - 30, 5);
}
function sparkle(x, y, s, o = 1, c = '#FFFFFF') {
  return `<path d="M${x} ${y - s}Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="${c}" opacity="${o}"/>`;
}

/** 물 맑기 0~1: 7일에 확 맑아짐 */
function clarity(n) { return n >= 7 ? 1 : [0, 0.14, 0.26, 0.36, 0.45, 0.54, 0.62][n]; }
/** 아가미 빛 단계 0~5 */
function gillLevel(n) { return n >= 100 ? 5 : n >= 50 ? 4 : n >= 30 ? 3 : n >= 14 ? 2 : n >= 7 ? 1 : 0; }

/** 수조 SVG: back(우파 뒤) + front(우파 앞) */
let UID = 0;
function tankSvg(n, buddy, night = false) {
  const u = 'u' + (++UID);
  const t = clarity(n);
  const murkTop = '#D5DCD7', murkBot = '#AFBDB6', clearTop = '#EAF7FB', clearBot = '#A2D9E6';
  let top = mix(murkTop, clearTop, t), bot = mix(murkBot, clearBot, t);
  if (n >= 30) bot = mix(bot, '#8ED0E2', clamp((n - 30) / 70, 0, 1));
  if (night) { top = '#14223F'; bot = '#21406A'; }
  const items = itemsAt(n, ['pink', 'lavender', 'gold', 'mint'].indexOf(buddy.id));
  const grow = (d) => clamp(0.5 + (n - d) / 24, 0.5, 1);
  let back = `<defs><linearGradient id="wg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>` +
    `<radialGradient id="lg${u}" cx="0.15" cy="0" r="0.95"><stop offset="0" stop-color="#fff" stop-opacity="${night ? 0.12 : 0.18 + 0.55 * Math.min(1, t + (n > 0 ? 0.2 : 0))}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${VW}" height="${VH}" fill="url(#wg${u})"/><rect width="${VW}" height="${VH}" fill="url(#lg${u})"/>`;
  // 수면
  back += `<rect width="${VW}" height="13" fill="#fff" opacity="${night ? 0.04 : 0.35}"/><path d="M0 13Q45 10 90 13T180 13T270 13T360 13" stroke="#fff" stroke-width="1.4" fill="none" opacity="${night ? 0.25 : 0.8}"/>`;
  // 빛줄기 (30일부터)
  if (n >= 30 && !night) {
    const o = 0.14 + 0.12 * clamp((n - 30) / 50, 0, 1);
    back += [[20, 60, 120, 40], [92, 130, 200, 26], [150, 182, 250, 20]].map(([a, b, c2, w]) => `<path d="M${a} 13L${a + w} 13L${c2 + w * 0.4} 270L${c2 - w * 0.6} 270Z" fill="#fff" opacity="${f(o)}"/>`).join('');
  }
  if (night) back += [[30, 40], [80, 90], [140, 30], [200, 70], [260, 44], [320, 96], [50, 150], [180, 140], [110, 200], [300, 180]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.6}" fill="#fff" opacity="0.45"/>`).join('');
  // 모래
  const sand = night ? '#2A3A5E' : mix('#CFC9BC', '#EDE3D1', t);
  back += `<path d="M0 266C60 258 120 270 180 262S300 258 360 264V300H0Z" fill="${sand}"/><path d="M0 284C70 280 140 290 210 284S320 282 360 286V300H0Z" fill="${night ? '#24324F' : mix(sand, '#D9C9AE', 0.45)}" opacity="0.7"/>`;
  // 뒤쪽부터: 바위·유목·수초·연잎 → 바닥 것들
  const order = { R: 0, D: 1, L: 2, Y: 3, W: 3, F: 4, N: 5, A: 5, T: 6, M: 6, S: 6, P: 6, C: 7 };
  const sorted = [...items].sort((a, b) => order[a.k] - order[b.k] || (a.slot[1] ?? 0) - (b.slot[1] ?? 0));
  let front = '';
  for (const it of sorted) {
    const { k, slot, i, day } = it;
    let s = '';
    if (k === 'P') s = pebble(slot, i, buddy);
    else if (k === 'T') s = tuft(slot, i);
    else if (k === 'L') s = plant(slot, i, grow(day));
    else if (k === 'M') s = marimo(slot);
    else if (k === 'S') s = shell(slot, i);
    else if (k === 'N') s = snail(slot);
    else if (k === 'D') s = driftwood();
    else if (k === 'A') s = airstone(slot, n, t);
    else if (k === 'R') s = rock();
    else if (k === 'F') s = slot.map((fs, j) => fish(fs, (i + j) % 3 === 1 ? -1 : 1)).join('');
    else if (k === 'Y') s = lily(slot);
    else if (k === 'W') s = flower(slot, buddy);
    else if (k === 'C') s = clam(slot, buddy);
    back += s;
  }
  // 흐린 물: 뿌연 막 + 떠다니는 티끌
  if (t < 1 && !night) {
    back += `<rect width="${VW}" height="${VH}" fill="#C9D1CC" opacity="${f((1 - t) * 0.42)}"/>`;
    back += [[40, 60], [120, 110], [200, 50], [290, 130], [70, 190], [160, 230], [250, 210], [330, 70], [20, 240], [110, 150], [230, 160], [300, 240]].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${j % 3 ? 1.4 : 2}" fill="#8C9890" opacity="${f((1 - t) * 0.5)}"/>`).join('');
  }
  if (night) back += `<rect width="${VW}" height="${VH}" fill="#0E1A36" opacity="0.38"/>`;
  // 100일: 반짝이는 물
  if (n >= 100) front += [[60, 70, 5], [170, 110, 4], [250, 60, 6], [40, 210, 4], [330, 150, 5], [130, 40, 3.5], [210, 240, 3.5]].map(([x, y, s]) => sparkle(x, y, s, 0.9)).join('');
  return { back, front, top };
}

if (typeof module !== 'undefined') module.exports = { PLAN, itemsAt, clarity, gillLevel };
