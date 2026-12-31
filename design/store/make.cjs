/**
 * 스토어 스크린샷 6장 (1290×2796, 아이폰 6.7") → docs/store/screen-1~6.png
 *
 *   npx expo export -p web                (dist/ 를 만든다)
 *   node design/store/make.cjs            (DIST=폴더 로 바꿀 수 있다. BG=white 면 흰 바탕)
 *
 * 개발 서버가 아니라 내보낸 앱을 찍는다 (개발 서버는 화면 구석에 개발 도구 단추가 찍힌다).
 *
 * 앱 화면을 폰 크기(390×763 @3x)로 찍고, 위에 한마디를 얹어 한 장으로 만든다.
 * 선물은 무엇이 나올지 미리 안 보여 주는 앱이라, 흔한 선물 하나만 보이고 100일 화면은 넣지 않는다.
 * Playwright 가 있어야 한다 (프로젝트 의존성은 아님).
 */
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs', 'store');
const DIST = path.resolve(process.env.DIST || path.join(ROOT, 'dist'));
const BG = process.env.BG === 'white' ? '#FFFFFF' : '#D8EBF2';

const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return key(d); };
const now = new Date().toISOString();
const GOLD = [1, 3, 7, 14, 30, 50, 100];

/** 술 days일째 (slips: 며칠 전에 했는지), 담배도 같이 */
function data({ days, slips = [], today, memo, seed = 's77' }) {
  const logs = { alcohol: {}, smoking: {} };
  for (const x of slips) logs.alcohol[ago(x)] = { mark: 'slip', updatedAt: now };
  if (today) logs.alcohol[ago(0)] = { mark: today, updatedAt: now };
  if (memo) logs.alcohol[ago(memo[0])] = { ...(logs.alcohol[ago(memo[0])] || { mark: 'kept', updatedAt: now }), memo: memo[1] };
  const kept = days - slips.length + (today === 'kept' ? 1 : 0);
  return {
    version: 2,
    habits: [
      { id: 'alcohol', kind: 'alcohol', name: '술', perDay: 7000, minutes: 0, buddy: 'mint', seed, startDate: ago(days), archived: false, createdAt: now },
      { id: 'smoking', kind: 'smoking', name: '담배', perDay: 4500, minutes: 0, buddy: 'lavender', seed: 'q2', startDate: ago(6), archived: false, createdAt: now },
    ],
    logs,
    active: 'alcohol',
    seen: { alcohol: kept, smoking: 6 },
    celebrated: [...GOLD.filter((g) => g <= kept).map((g) => `alcohol#${g}`), ...GOLD.filter((g) => g <= 6).map((g) => `smoking#${g}`)],
    urges: [],
  };
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.otf': 'font/otf', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.css': 'text/css', '.webmanifest': 'application/manifest+json' };
/** 내보낸 앱(dist)을 /liverday/ 아래로 잠깐 띄운다 (app.json 의 baseUrl). 없는 주소는 index.html 로 */
function serve() {
  return new Promise((done) => {
    const srv = require('http').createServer((req, res) => {
      let u = decodeURIComponent(req.url.split('?')[0]);
      if (u.startsWith('/liverday')) u = u.slice('/liverday'.length);
      let file = path.join(DIST, u);
      if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => done({ srv, base: `http://127.0.0.1:${srv.address().port}/liverday/` }));
  });
}
let BASE = '';

const run = async (page, ms) => { await page.clock.runFor(ms); await page.waitForTimeout(250); };
const tap = (page, name) => page.getByRole('button', { name }).first().click();

const SHOTS = [
  { say: '100일,\n루파랑 같이 참아요', d: data({ days: 19 }), path: '' },
  { say: '술, 담배, 숏폼, 야식\n무엇이든 참아 봐요', d: null, path: '', act: async (p) => { await tap(p, '시작하기'); await run(p, 700); } },
  { say: '참다 보면\n수조에 선물이 와요', d: data({ days: 6 }), path: '', act: async (p) => { await tap(p, '오늘도 참았어'); await run(p, 1900); await p.getByRole('button', { name: /선물/ }).first().click({ force: true }); await run(p, 3200); } },
  { say: '참은 날도, 한 날도\n그대로 남아요', d: data({ days: 24, slips: [4] }), path: 'records' },
  { say: '참기 힘들 땐\n60초만 같이 숨 쉬어요', d: data({ days: 19 }), path: 'sos' },
  { say: '루파한테\n털어놓아도 돼요', d: data({ days: 19 }), path: 'upa', act: async (p) => { await tap(p, '지금 너무 당겨'); await run(p, 2500); } },
];

async function shoot(browser, s) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 763 }, deviceScaleFactor: 3, locale: 'ko-KR' });
  const t = new Date(); t.setHours(14, 10, 0, 0);
  await ctx.clock.install({ time: t });
  const page = await ctx.newPage();
  await page.goto(BASE + 'legal/terms', { timeout: 180000 });
  await page.evaluate((v) => { localStorage.clear(); if (v) { localStorage.setItem('liverday:data:v2', v); localStorage.setItem('liverday:main-mint', '1'); } localStorage.setItem('liverday:install-dismissed', '1'); }, s.d ? JSON.stringify(s.d) : null);
  await page.goto(BASE + s.path, { timeout: 180000 });
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await run(page, 2600);
  if (s.act) await s.act(page);
  await run(page, 900);
  const png = await page.screenshot();
  await ctx.close();
  return png;
}

const font = (name) => `data:font/otf;base64,${fs.readFileSync(path.join(ROOT, 'assets', 'fonts', name)).toString('base64')}`;

/** 한마디 + 폰 한 대. 430×932 @3x = 1290×2796 */
const sheet = (say, png) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: P; font-weight: 700; src: url(${font('Pretendard-Bold.otf')}); }
@font-face { font-family: P; font-weight: 600; src: url(${font('Pretendard-SemiBold.otf')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 430px; height: 932px; background: ${BG}; font-family: P; color: #18181B; overflow: hidden; }
h1 { position: absolute; left: 40px; top: 54px; font-size: 38px; line-height: 49px; letter-spacing: -1.3px; font-weight: 700; white-space: pre-line; }
.phone { position: absolute; left: 50%; top: 190px; width: 390px; height: 844px; transform-origin: top center; transform: translateX(-50%) scale(0.84); border-radius: 54px; background: #fff; box-shadow: 0 0 0 10px #18181B; overflow: hidden; }
.bar { height: 47px; position: relative; }
.bar b { position: absolute; left: 48px; top: 15px; font-size: 16px; font-weight: 600; letter-spacing: -0.3px; }
.bar i { position: absolute; left: 50%; top: 11px; width: 122px; height: 35px; margin-left: -61px; border-radius: 18px; background: #000; }
.bar svg { position: absolute; right: 30px; top: 17px; }
img { display: block; width: 390px; height: 763px; }
.home { height: 34px; position: relative; }
.home u { position: absolute; left: 50%; bottom: 8px; width: 134px; height: 5px; margin-left: -67px; border-radius: 3px; background: #000; }
</style><h1>${say}</h1>
<div class="phone"><div class="bar"><b>9:41</b><i></i>
<svg width="68" height="14" viewBox="0 0 68 14" fill="#000"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="5" y="6.5" width="3" height="6.5" rx="1"/><rect x="10" y="4" width="3" height="9" rx="1"/><rect x="15" y="1.5" width="3" height="11.5" rx="1"/>
<path d="M30 3.2c2.6 0 4.9 1 6.6 2.7l-1.3 1.4A7.5 7.5 0 0 0 30 5.1c-2 0-3.9.8-5.3 2.2l-1.3-1.4A9.4 9.4 0 0 1 30 3.2Zm0 3.7c1.5 0 2.9.6 3.9 1.6l-1.4 1.4a3.6 3.6 0 0 0-5 0l-1.4-1.4c1-1 2.4-1.6 3.9-1.6Zm0 3.6 1.5 1.6L30 13.6l-1.5-1.5L30 10.5Z"/>
<rect x="42.5" y="1.5" width="21" height="11" rx="3.2" fill="none" stroke="#000" stroke-opacity=".4"/><rect x="44.2" y="3.2" width="17.6" height="7.6" rx="1.8"/><rect x="65" y="5" width="1.8" height="4" rx=".9" fill-opacity=".45"/></svg></div>
<img id="shot" src="data:image/png;base64,${png.toString('base64')}"><div class="home"><u></u></div></div>
<script>
// 위아래 띠는 화면 맨 위·맨 아래 색으로 (시트가 열려 어두워진 화면도 이어지게)
const im = document.getElementById('shot');
im.decode().then(() => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const px = (y) => { const d = x.getImageData(20, y, 1, 1).data; return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'; };
  document.querySelector('.bar').style.background = px(2); document.querySelector('.home').style.background = px(im.naturalHeight - 3); document.body.dataset.ok = '1'; });
</script>`;

(async () => {
  const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
  if (!fs.existsSync(path.join(DIST, 'index.html'))) throw new Error(`${DIST} 에 내보낸 앱이 없어요. 먼저: npx expo export -p web`);
  fs.mkdirSync(OUT, { recursive: true });
  const { srv, base } = await serve();
  BASE = base;
  const browser = await chromium.launch();
  const jobs = SHOTS.map((s, i) => ({ s, i })).filter(({ i }) => !only || only.includes(i + 1));
  const go = async (list) => {
    for (const { s, i } of list) {
      const png = await shoot(browser, s);
      const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 });
      const page = await ctx.newPage();
      await page.setContent(sheet(s.say, png));
      await page.waitForSelector('body[data-ok]');
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(OUT, `screen-${i + 1}.png`) });
      await ctx.close();
      console.log('screen-' + (i + 1));
    }
  };
  await Promise.all([0, 1, 2].map((k) => go(jobs.filter((_, j) => j % 3 === k))));
  await browser.close();
  srv.close();
})();
