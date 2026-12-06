// 스토어에 넣을 정적 페이지: <dist>/privacy/index.html, <dist>/terms/index.html
// 앱 화면과 같은 src/content/legal.json을 쓴다. 사용법: node scripts/legal-pages.mjs dist
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] ?? join(root, 'dist');
const legal = JSON.parse(readFileSync(join(root, 'src/content/legal.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const contact = legal.contact ? `문의: ${legal.contact}` : '문의는 앱 스토어 페이지의 개발자 연락처로 보내 주세요.';

function page(id) {
  const d = legal[id];
  const other = id === 'privacy' ? 'terms' : 'privacy';
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)} · 간쉬는날</title>
<meta name="theme-color" content="#FFE6DD">
<link rel="icon" href="../favicon.ico">
<style>
  body { margin: 0; background: #FFF8F5; color: #1F1B2D; font: 15px/1.65 -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; word-break: keep-all; overflow-wrap: break-word; }
  main { max-width: 640px; margin: 0 auto; padding: 32px 20px 56px; }
  .brand { color: #FF5D4F; font-weight: 800; font-size: 14px; text-decoration: none; }
  h1 { font-size: 26px; margin: 8px 0 6px; }
  .intro { color: #6D6880; margin: 0 0 18px; }
  .summary { background: #fff; border-radius: 20px; padding: 16px 20px; margin: 0; list-style: none; box-shadow: 0 6px 20px rgba(80,40,30,.06); }
  .summary li { position: relative; padding-left: 16px; font-weight: 700; margin: 6px 0; }
  .summary li::before { content: ""; position: absolute; left: 0; top: .7em; width: 6px; height: 6px; border-radius: 3px; background: #20B486; }
  h2 { font-size: 16.5px; margin: 28px 0 6px; }
  p { color: #4A4558; margin: 6px 0; }
  .meta { color: #A7A2B4; font-size: 13px; }
  nav { margin-top: 32px; display: flex; gap: 16px; }
  nav a { color: #7466F0; font-weight: 700; text-decoration: none; }
</style>
</head>
<body>
<main>
  <a class="brand" href="../">간쉬는날</a>
  <h1>${esc(d.title)}</h1>
  <p class="intro">${esc(d.intro)}</p>
  <ul class="summary">
${d.summary.map((s) => `    <li>${esc(s)}</li>`).join('\n')}
  </ul>
${d.sections.map((sec) => `  <h2>${esc(sec.h)}</h2>\n${sec.p.map((p) => `  <p>${esc(p)}</p>`).join('\n')}`).join('\n')}
  <h2>문의</h2>
  <p>${esc(contact)}</p>
  <p class="meta">시행일 ${esc(legal.updated)}</p>
  <nav><a href="../${other}/">${esc(legal[other].title)}</a><a href="../">앱 열기</a></nav>
</main>
</body>
</html>
`;
}

for (const id of ['privacy', 'terms']) {
  mkdirSync(join(out, id), { recursive: true });
  writeFileSync(join(out, id, 'index.html'), page(id));
}
console.log(`legal pages → ${out}/privacy/, ${out}/terms/`);
