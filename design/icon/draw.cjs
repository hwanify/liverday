// 루파 얼굴 벡터 (600×600 좌표). 메인은 초록 루파
const gill = (x1, y1, x2, y2, w1, w2) => { // 끝이 둥글고 가운데가 통통한 잎 모양
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const p = (k, w) => `${(x1 + ux * L * k + nx * w).toFixed(1)} ${(y1 + uy * L * k + ny * w).toFixed(1)}`;
  return `M${p(0, w1)}C${p(0.3, w1)} ${p(0.55, w2 * 1.05)} ${p(1, w2)}C${p(1 + (w2 / L) * 1.3, w2)} ${p(1 + (w2 / L) * 1.3, -w2)} ${p(1, -w2)}C${p(0.55, -w2 * 1.05)} ${p(0.3, -w1)} ${p(0, -w1)}Z`;
};
const HEAD = 'M302 62C402 62 476 122 476 208C476 262 450 306 410 334L396 372L208 372L195 338C152 312 128 268 128 216C128 124 200 62 302 62Z';
const BODY = 'M208 320C186 360 174 396 172 440L166 700L440 700L434 440C433 408 430 392 426 380C462 366 492 340 504 322A20 20 0 0 0 474 296C456 316 436 330 404 334Z';
const ARM = 'M196 338C164 354 134 386 122 414A20 20 0 0 0 158 436C164 424 172 414 182 408Z';
function lupa({ body = '#A6EBD6', deep = '#3DB8A4', face = '#4A3350', cheek = '#74D2BC', mono } = {}) {
  if (mono) { body = deep = mono; }
  return `
  <g fill="${deep}">
    <path d="${gill(180, 150, 98, 106, 14, 27)}"/><path d="${gill(160, 200, 72, 191, 15, 32)}"/><path d="${gill(172, 244, 96, 266, 14, 26)}"/>
    <path d="${gill(425, 146, 490, 90, 14, 27)}"/><path d="${gill(445, 188, 526, 170, 15, 32)}"/><path d="${gill(435, 238, 510, 245, 14, 26)}"/>
  </g>
  <g fill="${body}"><path d="${BODY}"/><path d="${ARM}"/><path d="${HEAD}"/></g>
  ${mono ? '' : `<circle cx="230" cy="220" r="18" fill="${face}"/><circle cx="396" cy="211" r="18" fill="${face}"/>
  <path d="M289 235C304 247 326 246 339 231" fill="none" stroke="${face}" stroke-width="10.5" stroke-linecap="round"/>
  <ellipse cx="207" cy="256" rx="21" ry="14" fill="${cheek}"/><ellipse cx="421" cy="246" rx="21" ry="14" fill="${cheek}"/>`}`;
}

/**
 * 아이콘용 얼굴 마크 (1024 좌표, 2027-01-01): 얼굴만, 좌우 대칭. 몸·팔·모래는 뺐다.
 * 비율은 앱의 루파 그림에서: 머리 폭:높이 1.15, 눈 사이 = 머리 폭의 48%.
 * cx,cy = 얼굴 가운데, k = 크기(1 이면 아가미 끝까지 폭 876). mono = 한 색 실루엣(눈·입은 뚫는다)
 */
function face({ body = '#A6EBD6', deep = '#3DB8A4', ink = '#3B2B45', cheek = '#7FD8C2', cx = 512, cy = 512, k = 1, mono } = {}) {
  const g = (sx) => [[-38, 118, 35, -96], [-4, 136, 40, -14], [30, 112, 34, 66]].map(([deg, len, w, y0]) => {
    const a = (deg * Math.PI) / 180; const x1 = sx * (deg === -4 ? 250 : 226); const x2 = x1 + sx * Math.cos(a) * len, y2 = y0 + Math.sin(a) * len;
    return `<path d="${gill(x1, y0, x2, y2, 22, w)}"/>`;
  }).join('');
  const head = 'M0 -246C158 -246 280 -150 280 -2C280 146 164 244 0 244C-164 244 -280 146 -280 -2C-280 -150 -158 -246 0 -246Z';
  const eyes = (c, r) => `<circle cx="-134" cy="34" r="${r}" fill="${c}"/><circle cx="134" cy="34" r="${r}" fill="${c}"/><path d="M-36 58Q0 90 36 58" fill="none" stroke="${c}" stroke-width="${r * 0.58}" stroke-linecap="round"/>`;
  const t = `translate(${cx} ${cy}) scale(${k})`;
  if (mono) {
    return `<defs><mask id="fm" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1200" height="1200"><rect x="-600" y="-600" width="1200" height="1200" fill="#fff"/>${eyes('#000', 32)}</mask></defs>
    <g transform="${t}"><g fill="${mono}" mask="url(#fm)">${g(-1)}${g(1)}<path d="${head}"/></g></g>`;
  }
  return `<g transform="${t}"><g fill="${deep}">${g(-1)}${g(1)}</g><path d="${head}" fill="${body}"/>${eyes(ink, 28)}
    <ellipse cx="-192" cy="84" rx="32" ry="20" fill="${cheek}"/><ellipse cx="192" cy="84" rx="32" ry="20" fill="${cheek}"/></g>`;
}
module.exports = { lupa, face };
