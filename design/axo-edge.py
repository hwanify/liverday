"""루파 그림 테두리 다듬기: 잘라낼 때 남은 회색 점선·흰 띠를 안쪽 색으로 덮고, 테두리를 부드럽게.
   실행: python3 design/axo-edge.py  (assets/axo/*.png 를 제자리에서 고침, 여러 번 돌려도 거의 같음)"""
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'axo')
for f in sorted(glob.glob(os.path.join(ROOT, '*.png'))):
    im = np.array(Image.open(f).convert('RGBA')).astype(float)
    a = im[..., 3]
    # 팔·아가미 사이에 안 잘리고 남은 흰 배경은 뚫는다 (루파 그림에는 흰색이 없다)
    a[im[..., :3].min(-1) > 228] = 0
    deep = 5.0 if im.shape[0] >= 500 else 2.5
    inside = a > 200
    # 그림이 끝나는 곳(투명)에서 deep 픽셀 안쪽부터는 믿는 색. 잘린 화면 끝은 테두리가 아니다
    dist = nd.distance_transform_edt(np.pad(inside, 8, mode='edge'))[8:-8, 8:-8]
    trust = dist >= deep
    idx = nd.distance_transform_edt(~trust, return_distances=False, return_indices=True)
    rgb = np.where(trust[..., None], im[..., :3], im[..., :3][tuple(idx)])
    # 덮은 색이 안쪽과 자연스럽게 이어지게 테두리 띠만 살짝 흐린다
    soft = np.stack([nd.gaussian_filter(rgb[..., i], 1.2) for i in range(3)], -1)
    rgb = np.where((dist < deep)[..., None], soft, rgb)
    # 알파: 안쪽은 꽉, 테두리는 반 픽셀 안으로 들이고 부드럽게
    solid = nd.gaussian_filter(np.pad(a > 128, 8, mode='edge').astype(float), 0.9)[8:-8, 8:-8]
    alpha = np.clip((solid - 0.32) / 0.5, 0, 1) * 255
    out = np.dstack([rgb, alpha]).round().clip(0, 255).astype(np.uint8)
    out[out[..., 3] == 0] = 0
    Image.fromarray(out).save(f, optimize=True)
    print(os.path.basename(f), im.shape[:2])
