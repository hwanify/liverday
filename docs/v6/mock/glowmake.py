# 아가미 마스크 → 번진 빛(halo) PNG + 아가미 끝 좌표(반짝이 자리)
import json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
out = {}
for b in ['pink','lavender','gold','mint']:
    for p in ['hello','pose']:
        m = np.array(Image.open(f'glow/{b}-{p}-gill.png')) > 0
        d = nd.binary_dilation(m, iterations=7)
        halo = Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))
        h = np.array(halo).astype(float)
        h = np.clip(h * 1.6, 0, 255).astype(np.uint8)
        rgba = np.zeros((*h.shape, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = h
        Image.fromarray(rgba).resize((300, 300), Image.LANCZOS).save(f'glow/{b}-{p}-halo.png', optimize=True)
        g = np.zeros((*m.shape, 4), np.uint8); g[..., :3] = 255; g[..., 3] = (m * 255)
        Image.fromarray(g).filter(ImageFilter.GaussianBlur(0.8)).resize((300, 300), Image.LANCZOS).save(f'glow/{b}-{p}-gill-w.png', optimize=True)
        ys, xs = np.nonzero(m); W = m.shape[1]
        cx = (xs.min() + xs.max()) / 2
        tips = []
        for side in (xs < cx, xs >= cx):
            sx, sy = xs[side], ys[side]
            i = sx.argmin() if sx.mean() < cx else sx.argmax()
            j = sy.argmin()
            tips += [[round(sx[i] / W, 3), round(sy[i] / W, 3)], [round(sx[j] / W, 3), round(sy[j] / W, 3)]]
        out[f'{b}-{p}'] = tips
json.dump(out, open('glow/tips.json', 'w'))
print(out)
