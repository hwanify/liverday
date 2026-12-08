# 우파 그림에서 아가미만 골라 마스크 PNG 만들기 (빛 레이어용)
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
SRC = '/home/user/liverday/assets/axo'
OUT = sys.argv[1]
DEEP = {'pink': (232,112,120), 'lavender': (152,106,224), 'gold': (248,160,72), 'mint': (62,174,158)}
for b, deep in DEEP.items():
    for p in ['hello', 'pose']:
        im = np.array(Image.open(f'{SRC}/{b}-{p}.png').convert('RGBA')).astype(int)
        A = im[..., 3] > 128
        d = np.sqrt(((im[..., :3] - np.array(deep)) ** 2).sum(-1))
        g = (d < (30 if b == 'gold' else 55)) & A
        g = nd.binary_closing(g, iterations=2)
        lab, n = nd.label(g, structure=np.ones((3, 3)))
        ys, xs = np.nonzero(A)
        top, bot = ys.min(), ys.max()
        outside = nd.binary_dilation(~A, iterations=3)
        keep = np.zeros_like(g)
        for i in range(1, n + 1):
            m = lab == i
            area = m.sum()
            cy = np.nonzero(m)[0].mean()
            if area < 250: continue
            if not (m & outside).any(): continue          # 볼터치처럼 안쪽에 있는 건 빼기
            if cy > top + (bot - top) * 0.55: continue     # 꼬리·발 빼기
            keep |= m
        Image.fromarray((keep * 255).astype(np.uint8)).save(f'{OUT}/{b}-{p}-gill.png')
        print(b, p, int(keep.sum()), 'px')
