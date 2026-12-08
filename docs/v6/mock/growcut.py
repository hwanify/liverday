# 우파 성장 시트(힉스필드 1장, docs/v6/growth/sheet-pink.jpg 원본 PNG)를 5단계로 잘라 투명 PNG로.
# 5장 모두 같은 800×920 캔버스·같은 바닥선(y≈875)이라 크기 차이가 그대로 남아요.
# 배경의 빛·그림자는 흰색 기준으로 색을 빼서 반투명으로 남겨요(어두운 바탕에서도 자연스럽게).
import numpy as np
from PIL import Image
from scipy import ndimage as nd
im = np.asarray(Image.open('raw.png').convert('RGB')).astype(np.float32)
SPANS = [(103, 420), (492, 954), (1017, 1620), (1658, 2333), (2361, 3090)]
TH = [236, 236, 236, 150, 150]
TOP, BASE = 230, 1150          # 자를 세로 범위
CW, CH = 800, BASE - TOP       # 모든 단계 같은 캔버스
for k, ((a, b), T) in enumerate(zip(SPANS, TH)):
    cx = (a + b) // 2
    x0 = cx - CW // 2
    crop = np.full((CH, CW, 3), 255, np.float32)
    sx0, sx1 = max(0, x0), min(im.shape[1], x0 + CW)
    # 옆 단계가 들어오지 않게 이 단계 구간만 복사
    # 이웃 단계와의 틈 한가운데까지만 (이웃 그림 조각이 안 들어오게)
    lo = max(sx0, (SPANS[k - 1][1] + a) // 2 if k else a - 40)
    hi = min(sx1, (b + SPANS[k + 1][0]) // 2 if k < 4 else b + 40)
    crop[:, lo - x0:hi - x0] = im[TOP:BASE, lo:hi]
    mn = crop.min(2)
    spread = crop.max(2) - mn
    light = (mn > T) | ((spread < 26) & (mn > 195))
    lab, n = nd.label(light)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    solid = ~bg
    alpha = np.ones(mn.shape, np.float32)
    col = crop.copy()
    # 배경 쪽(빛·그림자 포함): 흰색 빼기
    d = 255.0 - crop
    a_bg = np.clip(d.max(2) / 255.0, 0, 1)
    safe = np.maximum(a_bg, 1e-4)[..., None]
    c_bg = np.clip(255.0 - d / safe, 0, 255)
    alpha[bg] = a_bg[bg]; col[bg] = c_bg[bg]
    # 자른 가장자리 12px은 빛이 부드럽게 사라지게
    xs = np.arange(CW) + x0
    fade = np.clip(np.minimum(xs - lo, hi - 1 - xs) / 12.0, 0, 1)[None, :]
    alpha = np.where(bg, alpha * fade, alpha)
    # 몸 가장자리 2px: 안쪽 색과 흰색이 섞인 비율만큼
    inner = nd.binary_erosion(solid, iterations=2)
    ring = solid & ~inner
    _, idx = nd.distance_transform_edt(~inner, return_indices=True)
    fg = crop[idx[0], idx[1]]
    v = 255.0 - fg
    t = np.clip(((255.0 - crop) * v).sum(2) / np.maximum((v * v).sum(2), 1), 0, 1)
    alpha[ring] = t[ring]; col[ring] = fg[ring]
    out = np.dstack([col, alpha * 255]).round().astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(f'stage{k + 1}.png')
    print('stage', k + 1, 'solid px', int(solid.sum()))
