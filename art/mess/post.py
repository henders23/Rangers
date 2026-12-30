# The ship's crew at their posts: a waist-up picture of each, standing at the front of the room they work in.
# Needs the cut-outs from cut.py in work/cut. Writes public/comic/post-*.webp. Run it from the top of the repository.
import cv2, numpy as np, sys
from PIL import Image
K = 1.4    # picture pixels for each pixel of the 1600 by 900 room
# portrait, model that cut it out best, height in the room, where the lamp is (-1 left, 1 right), its colour, the shade's colour
P = {
    'post-sira': ('who4', 'birefnet-general-lite', 620, -1, (255, 196, 120), (150, 170, 215)),
    'post-juno': ('who9', 'birefnet-general-lite', 610, 1, (255, 200, 120), (165, 175, 150)),
    'post-munoz': ('face-munoz', 'birefnet-general-lite', 630, -1, (255, 150, 70), (165, 140, 130)),
    'post-ax4': ('who5', 'birefnet-general-lite', 640, 1, (255, 205, 130), (150, 155, 165)),
}
step = lambda a, lo, hi: (lambda t: t * t * (3 - 2 * t))(np.clip((a - lo) / (hi - lo), 0, 1))
for out in (sys.argv[1:] or P):
    name, model, tall, side, lamp, shade = P[out]
    im = cv2.imread(f'public/comic/{name}.webp').astype(np.float32) / 255
    a = cv2.imread(f'work/cut/{model}-{name}.png', -1)[..., 3].astype(np.float32) / 255
    # Only the person, and nothing the machine wasn't sure of.
    n, l, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); keep = 1 + st[1:, 4].argmax()
    a = step(a * cv2.dilate((l == keep).astype(np.uint8), np.ones((7, 7))), .35, .8)
    top = np.where(a.max(1) > .5)[0][0]; s = tall * K / (im.shape[0] - top)
    how = cv2.INTER_AREA if s < 1 else cv2.INTER_LANCZOS4
    im, a = (np.clip(cv2.resize(x[top:], None, fx=s, fy=s, interpolation=how), 0, 1) for x in (im, a))
    if s > 1: im = np.clip(im * 1.6 - cv2.GaussianBlur(im, (0, 0), 1.6 * s) * .6, 0, 1); a = step(cv2.GaussianBlur(a, (0, 0), 1.2 * s), .35, .65)
    H, W = a.shape
    # Juno's portrait stops at the top of her hair, so give her the rest of the curve.
    if name == 'who9': r = .27 * W; x = np.arange(W) - .6 * W; a *= step(np.arange(H)[:, None] - .6 * (r - np.sqrt(np.maximum(0, r * r - x * x))), 0, 2)
    # Where the portrait's edge cut a shoulder off, round it into an arm.
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    for left in (True, False):
        ys = np.where(a[:, 2 if left else W - 3] > .5)[0]
        if not len(ys): continue
        r = max(40, min(H - ys[0], 330 * K)); y0 = ys[0] - 2; far = xx if left else W - 1 - xx
        arc = .5 * (r - np.sqrt(np.maximum(0, r * r - (r - np.clip(yy - y0, 0, r)) ** 2)))
        a *= np.where(yy >= y0, step(far - arc, 0, 2), 1)
    # Warm on the side the lamp's on, and the colour of the room on the other. Darker towards the floor.
    d = cv2.GaussianBlur(cv2.copyMakeBorder(a, 80, 80, 80, 80, cv2.BORDER_REPLICATE), (0, 0), 26)[80:-80, 80:-80]
    gx = -cv2.Sobel(d, cv2.CV_32F, 1, 0, ksize=5); gx /= np.abs(gx).max()
    lit = np.clip(.5 + side * ((xx / W - .5) * .9 + gx * .9), 0, 1)[..., None]
    tint = lambda c: np.array(c[::-1], np.float32) / 255
    im = im * (tint(shade) * .78 * (1 - lit) + (tint(lamp) * .45 + .62) * lit) * (1 - .55 * step(yy / H, .45, 1))[..., None]
    move = np.float32([[1, 0, -side * 5], [0, 1, 3]]); inner = cv2.erode(a, np.ones((3, 3)))
    rim = np.clip(inner - cv2.warpAffine(inner, move, (W, H), borderMode=cv2.BORDER_REPLICATE), 0, 1) * step(1 - yy / H, .1, .5)
    im = np.clip(im + rim[..., None] * tint(lamp) * .55, 0, 1)
    # One ink line round the outside, as thick as the ones in the rooms.
    p = 6; im, a = (cv2.copyMakeBorder(x, p, 0, p, p, cv2.BORDER_CONSTANT) for x in (im, a))
    line = cv2.GaussianBlur(cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))), (3, 3), 0)
    im = im * a[..., None] / np.maximum(line, 1e-3)[..., None]
    full = np.clip(np.dstack([im[..., ::-1], line]), 0, 1)
    Image.fromarray((full * 255).astype(np.uint8)).save(f'public/comic/{out}.webp', quality=82, alpha_quality=80, method=6)
    print(out, round(full.shape[1] / K), round(full.shape[0] / K))
