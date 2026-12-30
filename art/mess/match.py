# Everybody's portrait was lit and inked on its own. This redraws them all the same way, for the same room:
# the lamp up and to the right, ink of one thickness, a few flat tones, and hatching where the light runs out.
# Reads work/seat/*.png from sit.py and writes work/match/*.png with their sizes.
import cv2, numpy as np, os, json, sys
K = 1.5        # picture pixels for each pixel of the 1600 by 900 room
SIZE = 0.76    # how big somebody across the table is, next to the chairs and the mugs
os.makedirs('work/match', exist_ok=True)
meta = json.load(open('work/seat/meta.json')); out = {}
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
step = lambda a, lo, hi: (lambda t: t * t * (3 - 2 * t))(np.clip((a - lo) / (hi - lo), 0, 1))
for n in (sys.argv[1:] or meta):
    src = cv2.imread(f'work/seat/{n}.png', -1).astype(np.float32) / 255
    w, h, cx, chin = meta[n][:4]
    a = src[..., 3]; a = cv2.erode(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    pre = np.dstack([src[..., :3] * a[..., None], a]); pre = cv2.resize(pre, None, fx=SIZE, fy=SIZE, interpolation=cv2.INTER_AREA)
    a = pre[..., 3]; im = pre[..., :3] / np.maximum(a, 1e-3)[..., None]; H, W = a.shape; k = K * SIZE
    # Flatten the paint, then find the ink again at the room's own thickness.
    flat = im.copy()
    for _ in range(3): flat = cv2.bilateralFilter(flat, 7, .11, 3)
    L = flat @ np.array([.114, .587, .299], np.float32)
    # Everybody's painted to a different brightness, so bring them to one.
    on = (a > .9); face = on.copy(); face[int(chin * k):] = False
    lo, hi = np.percentile(L[face], 12), np.percentile(L[face], 93)
    v = np.clip((L - lo * .8) / max(hi - lo * .8, .15), 0, 1.15); v = .68 * v + .32 * np.clip(L * 1.45, 0, 1.1)
    # The lamp. The outline's puffed up into a shape so that it has a side facing the light.
    pad = 60; big = cv2.copyMakeBorder(a, pad, 0, pad, pad, cv2.BORDER_CONSTANT); big = cv2.copyMakeBorder(big, 0, pad, 0, 0, cv2.BORDER_REPLICATE)
    d = sum(blur(big, s) * s for s in (6, 14, 28)); d = d[pad:pad + H, pad:pad + W]
    gx, gy = cv2.Sobel(d, cv2.CV_32F, 1, 0, ksize=5) / 128, cv2.Sobel(d, cv2.CV_32F, 0, 1, ksize=5) / 128
    m = np.sqrt(gx * gx + gy * gy + .55); lit = (-gx * .78 - gy * .5) / m
    drop = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    lit = .62 + lit * .62 - .22 * step(drop, chin * k / H, 1.0)
    # The paint's own light and dark counts too, but the lamp has the last word.
    tone = v * (.6 + .62 * np.clip(lit, 0, 1.1))
    # Four flat tones with a soft edge between them.
    cuts, vals = [.13, .3, .52, .78], [.0, .2, .44, .72, 1.]
    t = np.full_like(tone, vals[0])
    for c, p, q in zip(cuts, vals, vals[1:]): t += (q - p) * step(tone, c - .05, c + .05)
    t = .6 * t + .4 * np.clip(tone, 0, 1)
    # Hatching across the side away from the lamp.
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); wob = blur(np.random.default_rng(7).normal(0, 1, (H, W)).astype(np.float32), 5) * 9
    ruled = lambda ang, gap: .5 + .5 * np.cos((xx * np.cos(ang) + yy * np.sin(ang) + wob) * 2 * np.pi / gap)
    dark = 1 - np.clip(lit, 0, 1)
    ink = step(ruled(.75, 6.2), 1.02 - dark * .9, 1.18 - dark * .9) * step(dark, .48, .7)
    # The drawn lines.
    g = blur(L, .8) - .97 * blur(L, 1.9); line = 1 - step(g, -.022, .004)
    # Freckles and rust would turn into spots of ink, so only strokes stay.
    c, lab, st, _ = cv2.connectedComponentsWithStats((line > .3).astype(np.uint8)); small = st[:, 4] < 26; small[0] = False
    line *= 1 - blur(small[lab].astype(np.float32), .7).clip(0, .6) / .6
    ink = np.maximum(ink * .72, line * .85)
    hue = flat / np.maximum(L, .04)[..., None]; hue = np.clip(hue, 0, 3.6); hue = 1 + (hue - 1) * .92
    warm = np.array([.66, .86, 1.], np.float32); cold = np.array([.74, .64, .6], np.float32)
    lamp = cold + (warm - cold) * step(t, .15, .75)[..., None]
    col = hue * (t * .9)[..., None] * lamp
    col /= np.maximum(col.max(2, keepdims=True) / .95, 1)  # a strong colour goes darker, not paler
    # An edge of lamplight on whatever faces it.
    inner = cv2.erode(a, np.ones((3, 3))); sh = np.float32([[1, 0, -3.2], [0, 1, 2.6]])
    rim = np.clip(inner - cv2.warpAffine(inner, sh, (W, H), borderValue=0), 0, 1) * step(1 - drop, .2, .6)
    col = col * (1 - ink[..., None]); col += rim[..., None] * np.array([.22, .52, .82], np.float32) * .75
    # One ink outline round everybody.
    p = 4; col = cv2.copyMakeBorder(col, p, 0, p, p, cv2.BORDER_CONSTANT); a = cv2.copyMakeBorder(a, p, 0, p, p, cv2.BORDER_CONSTANT)
    rnd = cv2.GaussianBlur(cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))), (3, 3), 0)
    col = col * a[..., None] / np.maximum(rnd, 1e-3)[..., None]
    cv2.imwrite(f'work/match/{n}.png', (np.clip(np.dstack([col, rnd]), 0, 1) * 255).astype(np.uint8))
    out[n] = [round(col.shape[1] / K), round(col.shape[0] / K), round(cx * SIZE + p / K), round(chin * SIZE + p / K)]
if len(sys.argv) < 2: json.dump(out, open('work/match/meta.json', 'w'))
