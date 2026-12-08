# 우파 성장용 그림 층 만들기 (원본 그림은 그대로, 새 그림 생성 없음)
#   python3 scripts/axo-grow.py
# 원본 assets/axo/<친구>-hello.png 를 나눠서 assets/axo/grow/ 에 저장하고
# 기준점(아가미 뿌리·끝, 꼬리 뿌리, 발)을 src/ui/growArt.ts 로 써요.
#   <친구>-body.png        몸 (아가미를 뺀 자리는 머리 곡선을 이어서 메움)
#   <친구>-g<k>.png        아가미 한 가닥 (몸 뒤에 깔고 뿌리를 기준으로 키움. 뿌리는 머리 안쪽으로 조금 이어 둠)
#   <친구>-g<k>p.png       그 가닥의 진주빛 (불투명도로 섞음)
#   <친구>-body-pearl.png  몸의 은은한 진주빛 (눈·입은 뺌)
#   <친구>-halo.png        100일 무렵의 아주 옅은 빛
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC = os.path.join(ROOT, 'assets/axo')
OUT = os.path.join(ROOT, 'assets/axo/grow')
TS = os.path.join(ROOT, 'src/ui/growArt.ts')
os.makedirs(OUT, exist_ok=True)
for old in os.listdir(OUT):  # 이 폴더는 전부 이 스크립트가 만든 것
    os.remove(os.path.join(OUT, old))

# 아가미 색(대략)과 거리 기준. 노랑은 몸과 아가미 색이 가까워서 기준을 좁게
BUDDY = {
    'pink': dict(deep=(232, 112, 120), th=55, pearl=['#FFE4EF', '#FFF4E8', '#EAF0FF', '#F4E6FF'], glow=(255, 160, 182)),
    'lavender': dict(deep=(152, 106, 224), th=55, pearl=['#F1E8FF', '#E6F1FF', '#FFEAF6', '#EDE6FF'], glow=(190, 160, 255)),
    'gold': dict(deep=(248, 160, 72), th=30, pearl=['#FFF7DE', '#FFEDE6', '#EEF6FF', '#FFF3D6'], glow=(255, 196, 110)),
    'mint': dict(deep=(62, 174, 158), th=55, pearl=['#E2FFF5', '#E6F1FF', '#F3FFE9', '#E8FBFF'], glow=(110, 225, 200)),
}


def disk(r):
    y, x = np.mgrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def save(rgb, a, name):
    a8 = np.clip(a * 255, 0, 255).round().astype(np.uint8)
    rgb8 = np.clip(rgb, 0, 255).round().astype(np.uint8)
    rgb8[a8 == 0] = 0
    Image.fromarray(np.dstack([rgb8, a8]), 'RGBA').save(os.path.join(OUT, name), optimize=True)


def pearl_field(shape, cols, box):
    """진주빛: 대각선으로 천천히 바뀌는 옅은 색 + 왼쪽 위의 부드러운 빛"""
    h, w = shape
    y, x = np.mgrid[:h, :w].astype(np.float32)
    x0, y0, x1, y1 = box
    u = ((x - x0) / max(1, x1 - x0) * 0.62 + (y - y0) / max(1, y1 - y0) * 0.38)
    u = np.clip(u + 0.06 * np.sin((x + y) / 37.0), 0, 1) * (len(cols) - 1)
    i = np.clip(np.floor(u).astype(int), 0, len(cols) - 2)
    f = (u - i)[..., None]
    C = np.stack([hexrgb(c) for c in cols])
    rgb = C[i] * (1 - f) + C[i + 1] * f
    hx, hy = x0 + (x1 - x0) * 0.34, y0 + (y1 - y0) * 0.2
    r = ((x - hx) ** 2 / ((x1 - x0) * 0.32) ** 2 + (y - hy) ** 2 / ((y1 - y0) * 0.18) ** 2)
    hi = np.exp(-r * 1.6)[..., None]
    return rgb * (1 - hi * 0.7) + 255 * hi * 0.7


def smooth_fill(rgb, m, sigma=4.0):
    """m 안의 색을 부드럽게 번진 색으로 m 바깥까지 채움 (결·테두리 색이 빗살처럼 늘어나지 않게)"""
    w = nd.gaussian_filter(m.astype(np.float32), sigma)
    acc = np.stack([nd.gaussian_filter(rgb[..., i] * m, sigma) for i in range(3)], -1)
    cf = acc / np.maximum(w[..., None], 1e-6)
    _, ix = nd.distance_transform_edt(~m, return_indices=True)
    return cf[ix[0], ix[1]]


def split_fronds(m, cx, cy, typical):
    """붙어 있는 아가미 두 가닥을 머리 중심에서 본 각도로 나눔"""
    if m.sum() < typical * 2.2:
        return [m]
    yy, xx = np.nonzero(m)
    ang = np.degrees(np.arctan2(yy - cy, xx - cx))
    lo, hi = ang.min(), ang.max()
    hist, edges = np.histogram(ang, bins=max(8, int((hi - lo) / 2)))
    hist = nd.gaussian_filter1d(hist.astype(float), 1.5)
    a, b = len(hist) // 5, len(hist) - len(hist) // 5
    k = a + int(np.argmin(hist[a:b]))
    cut = edges[k]
    one = np.zeros_like(m)
    two = np.zeros_like(m)
    one[yy[ang < cut], xx[ang < cut]] = True
    two[yy[ang >= cut], xx[ang >= cut]] = True
    return [one, two]


meta = {}
for b, cfg in BUDDY.items():
    im = np.asarray(Image.open(f'{SRC}/{b}-hello.png').convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3] / 255.0
    A = a > 0.5
    H, W = a.shape
    deep = np.array(cfg['deep'], np.float32)
    ys, xs = np.nonzero(A)
    top, bot = ys.min(), ys.max()
    box = (xs.min(), ys.min(), xs.max(), ys.max())

    # 얼굴(눈·입) 중심
    dark = (rgb.sum(-1) < 330) & A
    fy, fx = [v.mean() for v in np.nonzero(dark)]

    # 1) 아가미: 아가미 색에 가깝고, 바깥과 닿고, 그림 위쪽 55% 안
    d = np.sqrt(((rgb - deep) ** 2).sum(-1))
    g = (d < cfg['th']) & A
    g = nd.binary_closing(g, iterations=2)
    lab, n = nd.label(g, structure=np.ones((3, 3)))
    outside = nd.binary_dilation(~A, iterations=3)
    comps = []
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 250 or not (m & outside).any():
            continue
        if np.nonzero(m)[0].mean() > top + (bot - top) * 0.55:
            continue
        comps.append(m)
    typical = min(m.sum() for m in comps)
    fronds = [f for m in comps for f in split_fronds(m, fx, fy, typical)]
    core = np.zeros_like(g)
    for f in fronds:
        core |= f

    # 몸 색: 얼굴 주변의 아가미가 아닌 픽셀 중앙값
    ring = A & ~nd.binary_dilation(core, iterations=6) & ~nd.binary_dilation(dark, iterations=6)
    near = ring & (np.abs(np.arange(H)[:, None] - fy) < 120) & (np.abs(np.arange(W)[None, :] - fx) < 150)
    body = np.median(rgb[near], axis=0)

    # 2) 몸: 아가미(와 둘레의 밝은 테두리)를 빼고, 머리에 겹쳤던 자리는 머리 곡선을 이어서 메움
    G = nd.binary_dilation(core, iterations=4) & (a > 0)
    Hc = nd.binary_closing(A & ~G, structure=disk(34))
    Hs = np.clip((nd.gaussian_filter(Hc.astype(np.float32), 0.8) - 0.5) * 2.2 + 0.5, 0, 1)
    fill = G & Hc
    ba = np.where(G, np.where(a > 0, Hs, 0.0), a)  # 머리 둘레도 1~2px 부드럽게 (계단 없이)
    # 아가미 둘레(머리 가장자리)는 몸 색 하나로: 원래 그림의 이음새(흰 틈)를 없앰
    zone = nd.binary_dilation(core, iterations=8) & ~nd.binary_dilation(dark, iterations=2)
    brgb = np.where(zone[..., None], body[None, None, :], rgb)
    # 가장자리 반투명 픽셀은 흰 바탕에서 잘라낸 흔적(흰 테)이 있어서, 안쪽 색으로 바꿈 → 아가미 위에서도 흰 줄이 안 보임
    solid = ba > 0.97
    _, eidx = nd.distance_transform_edt(~solid, return_indices=True)
    brgb = np.where(solid[..., None], brgb, brgb[eidx[0], eidx[1]])
    save(brgb, ba, f'{b}-body.png')

    # 아가미 소속 정도 (아가미와 몸 사이 픽셀은 반쯤) + 가장 가까운 아가미 색
    v = deep - body
    t = np.clip(((rgb - body) * v).sum(-1) / max(1.0, (v * v).sum()), 0, 1)
    _, idx = nd.distance_transform_edt(~core, return_indices=True)
    head_edge = nd.binary_dilation(Hc, iterations=4)
    pf = pearl_field((H, W), cfg['pearl'], box)

    soft = body * 0.58 + np.median(rgb[core], axis=0) * 0.42
    # 3) 가닥마다: 뿌리(머리에 닿는 곳)·끝, 뿌리를 머리 안쪽으로 이어 둔 그림
    # 아가미 둘레(흰 테두리 포함)는 가장 가까운 가닥 몫으로 나눔 → 가닥과 머리 사이에 빈 줄이 안 남음
    L = np.zeros((H, W), np.int32)
    for i, f in enumerate(fronds):
        L[f] = i + 1
    nid = L[idx[0], idx[1]]
    R = nd.binary_dilation(core, iterations=6) & (a > 0)
    rows = []
    for fi, f in enumerate(fronds):
        yy, xx = np.nonzero(f)
        touch = f & head_edge
        if touch.sum() > 20:
            ry, rx = np.nonzero(touch)
        else:
            dd = (xx - fx) ** 2 + (yy - fy) ** 2
            k = dd <= np.percentile(dd, 8)
            ry, rx = yy[k], xx[k]
        root = np.array([rx.mean(), ry.mean()])
        dd = (xx - root[0]) ** 2 + (yy - root[1]) ** 2
        tip = np.array([xx[dd.argmax()], yy[dd.argmax()]], float)
        u = root - tip
        u /= max(1e-3, np.hypot(*u))
        stub = np.zeros_like(f)
        band = np.zeros_like(f)
        band[ry, rx] = True
        for s in range(0, 44):
            stub |= nd.shift(band.astype(np.float32), (u[1] * s, u[0] * s), order=0) > 0.5
        # 한 칸씩 밀어도 생기는 빗살 틈을 메움
        stub = nd.binary_fill_holes(nd.binary_closing(stub, structure=disk(3)))
        stub &= nd.binary_dilation(Hc, iterations=1)  # 머리 가장자리 밑까지 덮어야 이음새가 안 보임
        # 내 몫 + 이웃 가닥 쪽으로 2px 겹침 → 가닥마다 따로 움직여도 사이에 틈(어두운 줄)이 안 생김
        own = R & (nid == fi + 1)
        ext = nd.binary_dilation(own, iterations=2) & R
        # 바깥(배경) 쪽 가장자리는 원래 투명도 그대로(매끈하게), 머리 안쪽(몸 층 뒤)은 꽉 채움
        # 원래 그림의 머리-아가미 사이 반투명(흰 바탕 지운 흔적)은 꽉 채움, 바깥 윤곽만 원래 투명도
        alpha = np.where(ext, np.where(Hc | (a > 0.9), 1.0, a), 0.0)
        alpha = np.maximum(alpha, stub.astype(np.float32))
        # 색: 가닥 안은 원래 그림 그대로, 바깥(테두리·머리 밑 뿌리)은 가닥 색을 부드럽게 이어서
        inner = nd.binary_erosion(f, iterations=2)  # 가장자리(테두리 선·반투명)는 빼고 속 색만
        keep = nd.binary_erosion(f, iterations=2) & ~nd.binary_dilation(Hc, iterations=4)  # 머리와 맞닿은 쪽 밝은 테두리도 부드러운 색으로
        col = np.where(keep[..., None], rgb, smooth_fill(rgb, inner if inner.sum() > 50 else f))
        # 어제 모습 윤곽(자라는 동안 잠깐): 머리 밖 가장자리만 얇은 흰 선
        sil = alpha > 0.5
        ring = sil & ~nd.binary_erosion(sil, iterations=3) & ~nd.binary_dilation(Hc, iterations=2)
        line = np.clip(nd.gaussian_filter(ring.astype(np.float32), 0.7) * 1.6, 0, 1)
        rows.append(dict(alpha=alpha, col=col, line=line, root=root, tip=tip, side='l' if root[0] < fx else 'r'))

    # 위에서 아래로, 왼쪽 먼저
    rows.sort(key=lambda r: (r['side'] != 'l', r['root'][1]))
    out = []
    for k, r in enumerate(rows):
        save(r['col'], r['alpha'], f'{b}-g{k}.png')
        # 아기 때 아가미 색(몸 색과 아가미 색 사이의 연한 색). 앱에서 처음엔 진하게 덮었다가 자라며 걷어냄
        save(np.broadcast_to(soft, (H, W, 3)), r['alpha'], f'{b}-g{k}s.png')
        save(np.full((H, W, 3), 255.0), r['line'], f'{b}-g{k}o.png')
        save(pf, r['alpha'], f'{b}-g{k}p.png')
        same = [q for q in rows if q['side'] == r['side']]
        order = next(i for i, q in enumerate(same) if q is r)
        out.append(dict(side=r['side'], order=order, of=len(same),
                        root=[round(float(r['root'][0]), 1), round(float(r['root'][1]), 1)],
                        tip=[round(float(r['tip'][0]), 1), round(float(r['tip'][1]), 1)]))

    # 4) 몸 진주빛: 눈·입은 빼서 또렷하게
    face = nd.gaussian_filter(nd.binary_dilation(dark, iterations=3).astype(np.float32), 1.5)
    save(pf, ba * np.clip(1 - face * 1.4, 0, 1), f'{b}-body-pearl.png')

    # 5) 옅은 빛 (아가미 + 머리 둘레), 친구 색
    halo = nd.gaussian_filter((core | (nd.binary_dilation(A, iterations=4) & ~A)).astype(np.float32), 16)
    halo = np.clip(halo / max(halo.max(), 1e-3) * 1.15, 0, 1)
    save(np.broadcast_to(np.array(cfg['glow'], np.float32), (H, W, 3)), halo, f'{b}-halo.png')

    # 6) 꼬리 뿌리: 엉덩이 높이에서 오른쪽 몸 끝보다 조금 안쪽 (꼬리는 몸 뒤에 SVG로). 노랑은 원래 꼬리가 있음
    hip = int(top + (bot - top) * 0.8)
    row = np.nonzero(A[hip])[0]
    meta[b] = dict(
        fronds=out,
        tail=None if b == 'gold' else [float(row.max() - 52), float(hip)],
        feet=[round(float(xs[ys >= bot - 4].mean()), 1), float(bot)],
        face=[round(float(fx), 1), round(float(fy), 1)],
        top=int(top),
        body='#%02X%02X%02X' % tuple(int(x) for x in body),
        deep='#%02X%02X%02X' % tuple(int(x) for x in np.median(rgb[core], axis=0)),
    )
    print(b, len(out), 'fronds', [o['side'] + str(o['order']) for o in out])

# 7) 앱에서 쓰는 목록 (require 는 정적이어야 해서 파일로 씀)
L = ['// 자동 생성: python3 scripts/axo-grow.py — 손으로 고치지 마세요',
     "import type { ImageSourcePropType } from 'react-native';",
     "import type { BuddyId } from '../core/buddy';",
     '',
     '/** 600×600 캔버스 좌표. 아가미 가닥은 몸 뒤에, 뿌리(root)를 기준으로 키워요 */',
     'export type Frond = { side: "l" | "r"; order: number; of: number; root: [number, number]; tip: [number, number]; img: ImageSourcePropType; soft: ImageSourcePropType; line: ImageSourcePropType; pearl: ImageSourcePropType };',
     'export type GrowArt = { body: ImageSourcePropType; bodyPearl: ImageSourcePropType; halo: ImageSourcePropType; fronds: Frond[]; tail: [number, number] | null; feet: [number, number]; face: [number, number]; top: number; bodyColor: string; deepColor: string };',
     '',
     'export const GROW_ART: Record<BuddyId, GrowArt> = {']
for b, m in meta.items():
    L.append(f'  {b}: {{')
    L.append(f"    body: require('../../assets/axo/grow/{b}-body.png'),")
    L.append(f"    bodyPearl: require('../../assets/axo/grow/{b}-body-pearl.png'),")
    L.append(f"    halo: require('../../assets/axo/grow/{b}-halo.png'),")
    L.append('    fronds: [')
    for k, o in enumerate(m['fronds']):
        L.append(f"      {{ side: '{o['side']}', order: {o['order']}, of: {o['of']}, root: [{o['root'][0]}, {o['root'][1]}], tip: [{o['tip'][0]}, {o['tip'][1]}], "
                 f"img: require('../../assets/axo/grow/{b}-g{k}.png'), soft: require('../../assets/axo/grow/{b}-g{k}s.png'), line: require('../../assets/axo/grow/{b}-g{k}o.png'), pearl: require('../../assets/axo/grow/{b}-g{k}p.png') }},")
    L.append('    ],')
    L.append(f"    tail: {'null' if m['tail'] is None else '[' + str(m['tail'][0]) + ', ' + str(m['tail'][1]) + ']'},")
    L.append(f"    feet: [{m['feet'][0]}, {m['feet'][1]}],")
    L.append(f"    face: [{m['face'][0]}, {m['face'][1]}],")
    L.append(f"    top: {m['top']},")
    L.append(f"    bodyColor: '{m['body']}',")
    L.append(f"    deepColor: '{m['deep']}',")
    L.append('  },')
L.append('};')
open(TS, 'w').write('\n'.join(L).replace('"l" | "r"', "'l' | 'r'") + '\n')
