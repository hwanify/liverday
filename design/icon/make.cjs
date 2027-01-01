// 앱 아이콘·스플래시·PWA 아이콘·알림 아이콘·공유 그림 만들기.  실행: node design/icon/make.cjs (playwright 필요)
// 하나만 다시 만들 때: node design/icon/make.cjs notification  (파일 이름에 그 글자가 든 것만)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { face } = require('./draw.cjs');
const ROOT = path.join(__dirname, '../..') + '/';
const b64 = (f, m) => `data:${m};base64,` + fs.readFileSync(ROOT + f).toString('base64');
const WATER = '#D8EBF2';
const SAND = '#F1E6D2';
/** 아이콘 (2027-01-01 사용자: 더 깔끔하고 세련되게): 먹색 바탕 + 얼굴 마크 하나. 앱의 글자·버튼과 같은 먹색 */
const ICON_BG = '#18181B';
const BG = `<rect width="1024" height="1024" fill="${ICON_BG}"/>`;
const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="100%" height="100%" style="display:block">${inner}</svg>`;
const full = wrap(BG + face({ k: 0.98 }));
// 안드로이드는 가장자리가 잘린다: 마크를 가운데 66% 안에
const SAFE = 0.72;
const img = (f) => b64(`assets/axo/${f}.png`, 'image/png');
const jobs = [
  ['assets/icon.png', 1024, full],
  ['assets/android-icon-background.png', 512, wrap(BG)],
  ['assets/android-icon-foreground.png', 512, wrap(face({ k: SAFE })), true],
  ['assets/android-icon-monochrome.png', 432, wrap(face({ k: SAFE, mono: '#fff' })), true],
  // 안드로이드 알림 줄의 작은 아이콘: 흰 그림 + 투명 바탕만 쓸 수 있다. 폭을 꽉 채우게
  ['assets/notification-icon.png', 96, wrap(face({ k: 1.12, mono: '#fff' })), true],
  ['assets/splash-icon.png', 1024, `<img src="${img('mint-hello')}" style="position:absolute;left:25%;top:25%;width:50%">`, true],
  ['assets/favicon.png', 48, `<div style="border-radius:11px;overflow:hidden;width:48px;height:48px">${wrap(BG + face({ k: 1.06 }))}</div>`, true],
  ['public/icons/icon-192.png', 192, full],
  ['public/icons/icon-512.png', 512, full],
  ['public/icons/maskable-512.png', 512, wrap(BG + face({ k: 0.8 }))],
  ['public/icons/apple-touch-icon.png', 180, full],
];
// 공유 그림: 첫 화면과 같은 구성. 흰 종이 + 제목 + 수조
const og = `<style>@font-face{font-family:P;src:url(${b64('assets/fonts/Pretendard-Bold.otf', 'font/otf')})}</style>
<div style="position:relative;width:1200px;height:630px;background:#fff;font-family:P;overflow:hidden">
<div style="position:absolute;left:72px;top:60px;font-size:78px;line-height:1.22;color:#18181B;letter-spacing:-3px">100일,<br>루파랑 같이 참아요</div>
<svg style="position:absolute;left:0;top:286px" width="1200" height="344" viewBox="0 0 1200 344"><path d="M0 26C144 2 264 2 408 20S696 40 840 20S1080 2 1200 18V344H0Z" fill="${WATER}"/></svg>
<svg style="position:absolute;left:0;top:536px" width="1200" height="94" viewBox="0 0 1200 94"><path d="M0 14C240 0 504 22 792 10S1104 4 1200 12V94H0Z" fill="${SAND}"/></svg>
<img src="${img('lavender-hello')}" style="position:absolute;left:170px;top:372px;width:200px"><img src="${img('gold-hello')}" style="position:absolute;left:930px;top:318px;width:190px">
<img src="${img('mint-hello')}" style="position:absolute;left:440px;top:300px;width:300px"><img src="${img('pink-hello')}" style="position:absolute;left:740px;top:400px;width:180px">
</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const only = process.argv[2];
  for (const [out, size, html, clear] of jobs) {
    if (only && !out.includes(only)) continue;
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<body style="margin:0;background:transparent"><div style="position:relative;width:${size}px;height:${size}px;overflow:hidden">${html}</div></body>`);
    await p.screenshot({ path: ROOT + out, omitBackground: !!clear });
  }
  if (!only || 'public/og.png'.includes(only)) {
    await p.setViewportSize({ width: 1200, height: 630 });
    await p.setContent(`<body style="margin:0">${og}</body>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: ROOT + 'public/og.png' });
  }
  await b.close();
})();
