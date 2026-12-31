// 앱 아이콘·스플래시·PWA 아이콘·공유 그림 만들기.  실행: node design/icon/make.cjs (playwright 필요)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { lupa } = require('./draw.cjs');
const ROOT = path.join(__dirname, '../..') + '/';
const VB = '18 -64 566 566';
const b64 = (f, m) => `data:${m};base64,` + fs.readFileSync(ROOT + f).toString('base64');
const BG = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8CEFF"/><stop offset="1" stop-color="#5E94F5"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`;
const bubbles = [[142, 118, 32], [232, 64, 16], [900, 830, 24], [846, 906, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".5"/>`).join('');
/** k: 그림 크기 비율 (1 = 꽉 찬 아이콘) */
const at = (k, inner) => `<svg x="${512 - 512 * k}" y="${512 - 512 * k}" width="${1024 * k}" height="${1024 * k}" viewBox="${VB}">${inner}</svg>`;
const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="100%" height="100%" style="display:block">${inner}</svg>`;
const full = wrap(BG + bubbles + at(1, lupa()));
// 안드로이드는 가장자리가 잘려서 얼굴을 안쪽으로. 몸은 아래까지 이어지게 viewBox 밖도 그린다
const inset = (k, inner) => `<svg x="0" y="0" width="1024" height="1024" viewBox="${(18 + 283 - 283 / k).toFixed(1)} ${(-64 + 283 - 283 / k + 14).toFixed(1)} ${(566 / k).toFixed(1)} ${(566 / k).toFixed(1)}">${inner}</svg>`;
const mono = `<defs><mask id="m"><rect x="-400" y="-400" width="1400" height="1400" fill="#fff"/><circle cx="230" cy="220" r="19" fill="#000"/><circle cx="396" cy="211" r="19" fill="#000"/><path d="M289 235C304 247 326 246 339 231" fill="none" stroke="#000" stroke-width="13" stroke-linecap="round"/></mask></defs><g mask="url(#m)">${lupa({ mono: '#fff' })}</g>`;
const img = (f) => b64(`assets/axo/${f}.png`, 'image/png');
const jobs = [
  ['assets/icon.png', 1024, full],
  ['assets/android-icon-background.png', 512, wrap(BG)],
  ['assets/android-icon-foreground.png', 512, wrap(inset(0.66, lupa())), true],
  ['assets/android-icon-monochrome.png', 432, wrap(inset(0.66, mono)), true],
  ['assets/splash-icon.png', 1024, `<img src="${img('pink-hello')}" style="position:absolute;left:25%;top:25%;width:50%">`, true],
  ['assets/favicon.png', 48, `<div style="border-radius:11px;overflow:hidden;width:48px;height:48px">${full}</div>`, true],
  ['public/icons/icon-192.png', 192, full],
  ['public/icons/icon-512.png', 512, full],
  ['public/icons/maskable-512.png', 512, wrap(BG + bubbles.replace(/cx="142" cy="118"/, 'cx="250" cy="230"').replace(/cx="232" cy="64"/, 'cx="318" cy="176"') + inset(0.8, lupa()))],
  ['public/icons/apple-touch-icon.png', 180, full],
];
const og = `<style>@font-face{font-family:P;src:url(${b64('assets/fonts/Pretendard-Bold.otf', 'font/otf')})}</style>
<div style="position:relative;width:1200px;height:630px;background:linear-gradient(#F4F8FF,#C6DCFB);font-family:P;overflow:hidden">
<div style="position:absolute;left:76px;top:92px;font-size:34px;color:#3F6BC0;letter-spacing:-.5px">백일루파</div>
<div style="position:absolute;left:72px;top:150px;font-size:82px;line-height:1.24;color:#18181B;letter-spacing:-3px">100일,<br>루파랑<br>같이 참아요</div>
<div style="position:absolute;left:76px;top:490px;font-size:30px;color:#52525B;letter-spacing:-.5px">술 · 담배 · 야식 · 숏폼</div>
<img src="${img('lavender-hello')}" style="position:absolute;left:560px;top:206px;width:270px"><img src="${img('gold-hello')}" style="position:absolute;left:930px;top:180px;width:270px">
<img src="${img('pink-hello')}" style="position:absolute;left:640px;top:270px;width:330px"><img src="${img('mint-hello')}" style="position:absolute;left:850px;top:290px;width:320px"></div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [out, size, html, clear] of jobs) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<body style="margin:0;background:transparent"><div style="position:relative;width:${size}px;height:${size}px;overflow:hidden">${html}</div></body>`);
    await p.screenshot({ path: ROOT + out, omitBackground: !!clear });
  }
  await p.setViewportSize({ width: 1200, height: 630 });
  await p.setContent(`<body style="margin:0">${og}</body>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: ROOT + 'public/og.png' });
  await b.close();
})();
