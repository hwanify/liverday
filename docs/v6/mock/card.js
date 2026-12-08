// 시안용 수조 카드 (앱의 홈 히어로 카드와 같은 크기·배치)
const BUDDY = {
  pink: { id: 'pink', name: '분홍 우파', body: '#FBAABB', deep: '#EB727E', tint: '#FFF0F3', ink: '#B23A57', glow: '#FF8FA6' },
  lavender: { id: 'lavender', name: '보라 우파', body: '#C3B2F3', deep: '#9B6FE3', tint: '#F3F0FE', ink: '#6A48C7', glow: '#B592FF' },
  gold: { id: 'gold', name: '노랑 우파', body: '#FCD06C', deep: '#F59E3D', tint: '#FFF5DA', ink: '#8F5400', glow: '#FFB547' },
  mint: { id: 'mint', name: '민트 우파', body: '#96DECB', deep: '#3FAE9C', tint: '#E6F7F1', ink: '#17725F', glow: '#4FE0C4' },
};
let TIPS = {};
const LINES = { 0: '같이 맑게 만들어 보자', 1: '빛이 들어왔어!', 3: '기포가 보글보글', 7: '물이 맑아졌어!', 14: '이끼볼 친구가 왔어', 30: '물고기 친구들이다', 50: '연잎이 떴어', 100: '우리 수조, 완성!' };

function card({ n, buddy = 'pink', pose = 'hello', night = false, name = '술', line, w = 360, h = 300, overlay = true, scale = 1 }) {
  const b = BUDDY[buddy];
  const { back, front } = tankSvg(n, b, night);
  const F = Math.round(Math.min(w * 0.5, h * 0.64)), right = Math.round(w * 0.03), feet = Math.round(h * 0.045);
  const top = h - feet - F, left = w - right - F;
  const lv = gillLevel(n);
  const haloO = night ? [0, 0.55, 0.7, 0.85, 0.95, 1][lv] : [0, 0.35, 0.5, 0.65, 0.8, 0.95][lv];
  const shineO = [0, 0.14, 0.22, 0.3, 0.38, 0.5][lv];
  const glowCol = lv === 5 ? '#F3E9FF' : b.glow;
  const tips = TIPS[`${buddy}-${pose}`] || [];
  const nSpark = [0, 0, 1, 2, 3, 4][lv];
  const sparks = tips.slice(0, nSpark).map(([x, y], i) => `<div class="spark" style="left:${left + x * F - 6}px;top:${top + y * F - 6 - 4}px;opacity:${night ? 1 : 0.95}">${star(i === 0 ? 12 : 10, lv === 5 ? '#FFFFFF' : '#FFFFFF')}</div>`).join('');
  const say = line ?? LINES[[100, 50, 30, 14, 7, 3, 1, 0].find((d) => n >= d)];
  const ink = night ? '#FFFFFF' : '#18181B';
  const sub = night ? 'rgba(255,255,255,0.74)' : '#52525B';
  const pct = Math.min(1, n / 100);
  const ov = overlay ? `
    <div class="ov" style="left:22px;top:22px;width:${w * 0.46}px">
      <div style="font:600 14px/20px P;color:${night ? '#FFFFFF' : b.ink}">${name} 참은 날</div>
      <div style="display:flex;align-items:baseline;margin-top:2px"><span style="font:700 64px/68px P;letter-spacing:-2.4px;color:${ink}">${n}</span><span style="font:700 22px P;color:${ink};margin-left:3px">일</span></div>
      <div style="height:6px;width:84%;border-radius:3px;background:${night ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.75)'};margin-top:10px;overflow:hidden"><div style="height:6px;width:${Math.max(4, pct * 100)}%;background:${b.deep};border-radius:3px"></div></div>
      <div style="font:500 13px/18px P;color:${sub};margin-top:8px">${n >= 100 ? '100일 졸업!' : `100일까지 ${100 - n}일`}</div>
    </div>` : '';
  const bubble = say ? `<div class="say" style="right:${right + Math.round(F * 0.08)}px;bottom:${h - top - F * 0.04}px;max-width:${w * 0.42}px">${say}<i style="right:${Math.round(F * 0.42 - 5)}px"></i></div>` : '';
  return `<div class="card" style="width:${w}px;height:${h}px;zoom:${scale}">
    <svg width="${w}" height="${h}" viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0">${back}</svg>
    <div class="halo" style="left:${left}px;top:${top}px;width:${F}px;height:${F}px;background:${glowCol};opacity:${haloO};-webkit-mask-image:url(${buddy}-${pose}-halo.png)"></div>
    ${lv === 5 ? `<div class="halo" style="left:${left - 6}px;top:${top - 6}px;width:${F + 12}px;height:${F + 12}px;background:${b.glow};opacity:0.45;-webkit-mask-image:url(${buddy}-${pose}-halo.png)"></div>` : ''}
    <img src="${buddy}-${pose}.png" style="position:absolute;left:${left}px;top:${top}px;width:${F}px;height:${F}px">
    <div class="halo" style="left:${left}px;top:${top}px;width:${F}px;height:${F}px;background:linear-gradient(180deg,#FFFFFF,${lv === 5 ? '#F3E9FF' : '#FFFFFF'});opacity:${shineO};-webkit-mask-image:url(${buddy}-${pose}-gill-w.png)"></div>
    ${sparks}
    <svg width="${w}" height="${h}" viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0">${front}</svg>
    ${ov}${bubble}
  </div>`;
}
function star(s, c) {
  return `<svg width="${s}" height="${s}" viewBox="-10 -10 20 20"><path d="M0 -10Q1.8 -1.8 10 0Q1.8 1.8 0 10Q-1.8 1.8 -10 0Q-1.8 -1.8 0 -10Z" fill="${c}"/></svg>`;
}
const CSS = `
@font-face{font-family:P;src:url(Pretendard-Regular.otf);font-weight:400}
@font-face{font-family:P;src:url(Pretendard-SemiBold.otf);font-weight:500 600}
@font-face{font-family:P;src:url(Pretendard-Bold.otf);font-weight:700}
@font-face{font-family:P;src:url(Pretendard-ExtraBold.otf);font-weight:800}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:P;background:#ECECF1;color:#18181B;-webkit-font-smoothing:antialiased}
.card{position:relative;border-radius:28px;overflow:hidden;flex:none}
.halo{position:absolute;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;-webkit-mask-position:center}
.spark{position:absolute;filter:drop-shadow(0 0 4px rgba(255,255,255,.9))}
.ov{position:absolute}
.say{position:absolute;min-width:104px;text-align:center;background:#fff;border-radius:16px;padding:8px 12px;font:600 13px/18px P;color:#18181B;box-shadow:0 4px 14px rgba(24,24,40,.10);white-space:nowrap}
.say i{position:absolute;bottom:-4px;width:10px;height:10px;background:#fff;transform:rotate(45deg);border-radius:2px}
`;
