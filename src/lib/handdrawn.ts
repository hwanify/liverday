/** 손으로 그린 듯한 선을 만드는 작은 도구 (항상 같은 seed → 같은 모양) */
type Pt = [number, number];

function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** Catmull-Rom → 베지어 (열린 선) */
export function spline(pts: Pt[]): string {
  let d = `M${f(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1)} ${f(c2)} ${f(p2)}`;
  }
  return d;
}

/** 펜으로 쓱 그린 동그라미: 시작점을 살짝 지나서 끝난다 */
export function penCircle(cx: number, cy: number, rx: number, ry: number, seed: number): string {
  const r = rng(seed);
  const a0 = r() * Math.PI * 2;
  const rot = ((r() * 24 - 12) * Math.PI) / 180;
  const ph = r() * Math.PI * 2;
  const steps = 22;
  const pts: Pt[] = [];
  for (let k = 0; k < steps + 4; k++) {
    const a = a0 + (2 * Math.PI * k) / steps;
    const j = 1 + 0.07 * Math.sin(2 * a + ph) + (k > steps - 2 ? (0.06 * k) / steps : 0);
    const x = rx * j * Math.cos(a);
    const y = ry * j * Math.sin(a);
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return spline(pts);
}
