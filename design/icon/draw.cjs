// 루파 얼굴 벡터 (600×600 좌표, pink-hello.png 와 같은 자리)
const gill = (x1, y1, x2, y2, w1, w2) => { // 끝이 둥글고 가운데가 통통한 잎 모양
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const p = (k, w) => `${(x1 + ux * L * k + nx * w).toFixed(1)} ${(y1 + uy * L * k + ny * w).toFixed(1)}`;
  return `M${p(0, w1)}C${p(0.3, w1)} ${p(0.55, w2 * 1.05)} ${p(1, w2)}C${p(1 + (w2 / L) * 1.3, w2)} ${p(1 + (w2 / L) * 1.3, -w2)} ${p(1, -w2)}C${p(0.55, -w2 * 1.05)} ${p(0.3, -w1)} ${p(0, -w1)}Z`;
};
const HEAD = 'M302 62C402 62 476 122 476 208C476 262 450 306 410 334L396 372L208 372L195 338C152 312 128 268 128 216C128 124 200 62 302 62Z';
const BODY = 'M208 320C186 360 174 396 172 440L166 700L440 700L434 440C433 408 430 392 426 380C462 366 492 340 504 322A20 20 0 0 0 474 296C456 316 436 330 404 334Z';
const ARM = 'M196 338C164 354 134 386 122 414A20 20 0 0 0 158 436C164 424 172 414 182 408Z';
function lupa({ body = '#FBAABB', deep = '#EE7583', face = '#5E3A5A', cheek = '#F7808F', mono } = {}) {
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
module.exports = { lupa };
