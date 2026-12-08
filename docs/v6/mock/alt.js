// 기존 우파 그림 그대로, 홈 위쪽 대안 4가지 (말풍선 없음)
const B = { id: 'pink', body: '#FBAABB', deep: '#EB727E', tint: '#FFF0F3', ink: '#B23A57', glow: '#FF8FA6' };
const PEARLS = [1, 3, 7, 14, 30, 50, 100];
const mix = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let U = 0;
const pearlSvg = (cx, cy, r, on) =>
  on
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#DACCEF"/><circle cx="${cx - r * 0.08}" cy="${cy - r * 0.08}" r="${r * 0.84}" fill="#F7F2FD"/><ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.32}" rx="${r * 0.27}" ry="${r * 0.18}" fill="#fff" transform="rotate(-35 ${cx - r * 0.3} ${cy - r * 0.32})"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#B7A4DA" stroke-width="1"/>`
    : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#D4D4DC" stroke-width="1.4" stroke-dasharray="2.2 2.2"/>`;
const gillLv = (n) => (n >= 100 ? 5 : n >= 50 ? 4 : n >= 30 ? 3 : n >= 14 ? 2 : n >= 7 ? 1 : 0);
function buddy(x, y, F, n, { pose = 'hello', glow = true } = {}) {
  const lv = gillLv(n);
  const o = [0, 0.3, 0.42, 0.55, 0.68, 0.85][lv];
  const halo = glow && lv ? `<div style="position:absolute;left:${x}px;top:${y}px;width:${F}px;height:${F}px;background:${lv === 5 ? '#F3E9FF' : B.glow};opacity:${o};-webkit-mask:url(pink-${pose}-halo.png) center/contain no-repeat"></div>` : '';
  return `${halo}<img src="pink-${pose}.png" style="position:absolute;left:${x}px;top:${y}px;width:${F}px;height:${F}px">`;
}

/** A: 색 카드 위젯 — 숫자는 카드 안, 우파는 오른쪽 아래로 크게 잘려 나옴 */
function optA(n, w = 350, h = 300) {
  const pct = n / 100, F = 250;
  const got = PEARLS.filter((d) => n >= d).length;
  return `<div style="position:relative;width:${w}px;height:${h}px;border-radius:28px;overflow:hidden;background:linear-gradient(160deg,${B.tint},${mix(B.tint, B.body, 0.3)})">
    ${buddy(w - F + 52, h - F + 58, F, n, { glow: false })}
    <div style="position:absolute;left:24px;top:24px">
      <div style="font:600 14px P;color:${B.ink}">술 참은 날</div>
      <div style="display:flex;align-items:baseline;gap:3px;margin-top:2px"><b style="font:800 64px/68px P;letter-spacing:-2.6px">${n}</b><span style="font:700 22px P">일</span></div>
      <div style="width:132px;height:4px;border-radius:2px;background:rgba(255,255,255,.8);margin-top:12px;overflow:hidden"><div style="height:4px;width:${Math.max(3, pct * 100)}%;background:${B.ink}"></div></div>
      <div style="font:500 13px P;color:#52525B;margin-top:8px">${n >= 100 ? '100일 졸업' : `100일까지 ${100 - n}일`}</div>
    </div>
    <div style="position:absolute;left:24px;bottom:22px;display:flex;gap:6px;align-items:center">
      <svg width="${7 * 17}" height="14">${PEARLS.map((d, i) => pearlSvg(7 + i * 17, 7, 6, n >= d)).join('')}</svg>
      <span style="font:600 12px P;color:#6B6B74">진주 ${got}/7</span>
    </div>
  </div>`;
}

/** B: 맑아지는 물 — 장식은 최소, 물 색·빛만 바뀜 */
function optB(n, w = 350, h = 350) {
  const u = 'b' + ++U;
  const t = n >= 7 ? 1 : n / 7 * 0.55;
  const top = mix('#E3E6E3', '#EEF8FB', t), bot = mix('#C3CBC6', '#B6DFEA', t);
  const sand = mix('#D9D6CE', '#F1E9DB', t);
  const plantC = mix('#A9B8AE', '#8EC6A6', t);
  const rays = n >= 30 ? [[30, 70, 150], [120, 150, 230]].map(([a, b2, c2]) => `<path d="M${a} 0H${b2}L${c2 + 30} 300H${c2 - 40}Z" fill="#fff" opacity="${0.16 + 0.1 * clamp((n - 30) / 70, 0, 1)}"/>`).join('') : '';
  const grow = (from) => clamp((n - from) / 20 + 0.45, 0, 1) * (n >= from ? 1 : 0);
  const blade = (x, hgt, lean, wd) => `<path d="M${x} 300C${x - wd} ${300 - hgt * 0.45} ${x + lean - wd} ${300 - hgt * 0.8} ${x + lean} ${300 - hgt}C${x + lean + wd} ${300 - hgt * 0.75} ${x + wd * 1.3} ${300 - hgt * 0.4} ${x + wd} 300Z"/>`;
  const gL = grow(3), gR = grow(14);
  const plants = `<g fill="${plantC}">${gL ? blade(34, 120 * gL, -10, 6) + blade(48, 86 * gL, 8, 5) : ''}${gR ? blade(312, 140 * gR, 10, 6) + blade(298, 96 * gR, -9, 5) + blade(325, 70 * gR, 6, 4) : ''}</g>`;
  const specks = t < 1 ? [[60, 70], [140, 40], [250, 90], [300, 160], [90, 180], [200, 230], [40, 240], [280, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#8E9A92" opacity="${(1 - t) * 0.55}"/>`).join('') : '';
  const F = 210;
  return `<div style="position:relative;width:${w}px;height:${h}px;border-radius:28px;overflow:hidden">
    <svg width="${w}" height="${h}" viewBox="0 0 350 350" style="position:absolute;inset:0"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
    <radialGradient id="${u}l" cx="0.2" cy="0" r="0.9"><stop offset="0" stop-color="#fff" stop-opacity="${0.25 + 0.45 * t}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <rect width="350" height="350" fill="url(#${u})"/><rect width="350" height="350" fill="url(#${u}l)"/>${rays}${plants}
    <path d="M0 296C90 288 220 302 350 290V350H0Z" fill="${sand}"/>
    ${n >= 100 ? pearlSvg(70, 306, 9, true) : ''}
    <rect width="350" height="350" fill="#DCE0DD" opacity="${(1 - t) * 0.35}"/>${specks}</svg>
    ${buddy(w / 2 - F / 2 + 20, 300 - F + 6, F, n)}
  </div>`;
}

/** C: 아가미 빛 + 100일 링 — 흰 바탕, 링 하나 */
function optC(n, w = 350, h = 350) {
  const cx = w / 2, cy = h / 2, r = 152, C = 2 * Math.PI * r;
  const pct = n / 100;
  const ang = (d) => -Math.PI / 2 + (d / 100) * Math.PI * 2;
  const marks = PEARLS.filter((d) => d < 100).map((d) => pearlSvg(cx + r * Math.cos(ang(d)), cy + r * Math.sin(ang(d)), 7, n >= d)).join('');
  const u = 'c' + ++U;
  const F = 230;
  return `<div style="position:relative;width:${w}px;height:${h}px">
    <svg width="${w}" height="${h}" style="position:absolute;inset:0"><defs><radialGradient id="${u}"><stop offset="0" stop-color="${B.glow}" stop-opacity="${0.12 + 0.4 * pct}"/><stop offset="1" stop-color="${B.glow}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="${r - 8}" fill="url(#${u})"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EFEFF3" stroke-width="6"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${B.deep}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${Math.max(0.01, pct) * C} ${C}" transform="rotate(-90 ${cx} ${cy})"/>
    </svg>
    ${buddy(cx - F / 2, cy - F / 2 + 6, F, n)}
  </div>`;
}

/** D: 작은 유리 수조 — 흰 바탕 위 물건 하나. 진주 날에만 하나씩 */
function optD(n, w = 350, h = 350) {
  const u = 'd' + ++U;
  const t = n >= 7 ? 1 : n / 7 * 0.55;
  const X = 40, Y = 78, W = 270, H = 222;
  const top = mix('#E7EAE8', '#F1FAFC', t), bot = mix('#CDD4D0', '#C7E8F0', t);
  const items = [];
  if (n >= 1) items.push(`<ellipse cx="${X + 70}" cy="${Y + H - 22}" rx="14" ry="8" fill="#D7D0C5"/><ellipse cx="${X + 92}" cy="${Y + H - 19}" rx="8" ry="5" fill="#C9C1B5"/>`);
  if (n >= 3) items.push([0, 1, 2].map((i) => `<circle cx="${X + W - 46 + (i % 2) * 5}" cy="${Y + H - 60 - i * 30}" r="${3 + (i % 2)}" fill="none" stroke="#fff" stroke-width="1.5"/>`).join(''));
  if (n >= 14) items.push(`<circle cx="${X + 40}" cy="${Y + H - 26}" r="11" fill="#7DB894"/><circle cx="${X + 36}" cy="${Y + H - 30}" r="3.4" fill="#fff" opacity=".35"/>`);
  if (n >= 30) items.push(`<path d="M${X + W - 40} ${Y + H - 18}C${X + W - 46} ${Y + H - 70} ${X + W - 30} ${Y + H - 110} ${X + W - 38} ${Y + H - 150}" stroke="#86C29F" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${X + W - 28} ${Y + H - 18}C${X + W - 24} ${Y + H - 60} ${X + W - 36} ${Y + H - 90} ${X + W - 22} ${Y + H - 118}" stroke="#A3D3B4" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  if (n >= 50) items.push(`<ellipse cx="${X + 60}" cy="${Y + 20}" rx="22" ry="5" fill="#8CC7A0"/>`);
  if (n >= 100) items.push(pearlSvg(X + W - 70, Y + H - 22, 9, true));
  const F = 168;
  return `<div style="position:relative;width:${w}px;height:${h}px">
    <svg width="${w}" height="${h}" style="position:absolute;inset:0"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
    <clipPath id="${u}c"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="22"/></clipPath></defs>
    <ellipse cx="${w / 2}" cy="${Y + H + 14}" rx="${W * 0.52}" ry="9" fill="#000" opacity=".06"/>
    <g clip-path="url(#${u}c)"><rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#${u})"/>
    <rect x="${X}" y="${Y}" width="${W}" height="16" fill="#fff" opacity=".55"/>
    <path d="M${X} ${Y + H - 14}C${X + 90} ${Y + H - 22} ${X + 180} ${Y + H - 8} ${X + W} ${Y + H - 16}V${Y + H}H${X}Z" fill="${mix('#DAD6CE', '#F1E9DB', t)}"/>
    ${items.join('')}<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#DDE1DE" opacity="${(1 - t) * 0.3}"/></g>
    <rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="22" fill="none" stroke="#D3E3EA" stroke-width="2"/>
    <rect x="${X + 12}" y="${Y + 26}" width="5" height="${H * 0.5}" rx="2.5" fill="#fff" opacity=".7"/></svg>
    <div style="position:absolute;left:${X}px;top:${Y}px;width:${W}px;height:${H}px;border-radius:22px;overflow:hidden">${buddy(W / 2 - F / 2 + 8, H - F - 4, F, n)}</div>
  </div>`;
}
