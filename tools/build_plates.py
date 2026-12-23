"""Derives every scene layer from the supplied illustration.

    python3 tools/build_plates.py      (needs pillow, numpy, scipy, opencv-python-headless)

Outputs, in src/assets:
  village-lit.webp   the reference, minus the string (now a live layer) and the frozen
                     snow dots in the sky (now real snowfall), extended left and right
  village-off.webp   the same picture at night with the tree lights switched off
  rope.webp, knob.webp   the string, cut from the reference
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / "src/assets"
LIGHTS = json.loads((ROOT / "src/lights.json").read_text())
SIDE = 935  # extension either side; keep in step with src/scene.ts
src = np.array(Image.open(A / "village-reference.webp").convert("RGB"))
H, W = src.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def soft(mask, s):
    return gaussian_filter(mask.astype(np.float32), s)


def save(arr, name, q=88):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(A / name, quality=q, method=6)


# --- string sprites -------------------------------------------------------
KX, KY, KR = 885.5, 527, 22.5
hsv = cv2.cvtColor(src, cv2.COLOR_RGB2HSV)
ROPE = (874, 284, 900, 506)
x0, y0, x1, y1 = ROPE
a = np.clip(7.2 - np.abs(xx[y0:y1, x0:x1] + .5 - np.linspace(887.5, 886, y1 - y0)[:, None]), 0, 1)
Image.fromarray(np.dstack([src[y0:y1, x0:x1], (a * 255).astype(np.uint8)])).save(A / "rope.webp", lossless=True)
kx0, ky0 = 860, 501
a = np.clip(KR - np.hypot(xx - KX + .5, yy - KY + .5) + .5, 0, 1)[ky0:ky0 + 52, kx0:kx0 + 52]
Image.fromarray(np.dstack([src[ky0:ky0 + 52, kx0:kx0 + 52], (a * 255).astype(np.uint8)])).save(A / "knob.webp", lossless=True)

# --- plate without string -------------------------------------------------
plate = src.copy()
for y in range(301, 566):  # carry the glass / frame beside the string across it, row by row
    x = 853 if y >= 492 else 873
    plate[y, x:898] = plate[y, x - 7:x - 1].astype(np.float32).mean(0)
bar = plate[466:490, 898:].astype(np.float32).mean(0)       # window mullion, carried down behind the knob
low = plate[562:576, 898:].astype(np.float32).mean(0)
for y in range(492, 564):
    t = (y - 492) / 72
    plate[y, 898:916] = (bar * (1 - t) + low * t)[:18]

# --- frozen snow in the sky -> removed, live snow replaces it --------------
g = cv2.cvtColor(plate, cv2.COLOR_RGB2GRAY)
hat = cv2.morphologyEx(g, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
n, lab, st, _ = cv2.connectedComponentsWithStats((hat > 16).astype(np.uint8))
dots = np.zeros((H, W), np.uint8)
for i in range(1, n):
    x, y, w, h, area = st[i]
    if x + w < 505 and y + h < 470 and max(w, h) < 28 and w / h < 2 and h / w < 2:
        dots[lab == i] = 255
dots = cv2.dilate(dots, np.ones((7, 7), np.uint8))
plate = cv2.inpaint(plate, dots, 5, cv2.INPAINT_TELEA)

# --- treeless copy, only ever seen blurred, in the side extensions ----------
poly = np.array([[470, 455], [385, 510], [410, 600], [330, 760], [285, 900], [240, 1020], [125, 1030], [120, 1200],
                 [180, 1300], [290, 1390], [660, 1390], [700, 1300], [700, 1130], [690, 1040], [650, 900],
                 [620, 760], [570, 640], [545, 505]])
hole = np.zeros((H, W), np.uint8)
cv2.fillPoly(hole, [poly], 255)
hole = cv2.dilate(hole, np.ones((61, 61), np.uint8))
bare = plate.astype(np.float32)
# sky, pines, fence: reflect the clean left part
for y in range(440, 1020):
    xs = np.where(hole[y] > 0)[0]
    axis = min(205, xs[0]) if len(xs) else 0
    for x in xs:
        bare[y, x] = plate[y, abs(2 * axis - x)] if x < 556 else bare[y, x]
# wall and snow: carry the nearest clean colour across each row
for y in range(440, 1395):
    xs = np.where(hole[y] > 0)[0]
    if not len(xs):
        continue
    r = plate[y, xs[-1] + 2:xs[-1] + 14].astype(np.float32).mean(0)
    if y < 1020:
        bare[y, xs[xs >= 556]] = r
    else:
        l = plate[y, max(0, xs[0] - 14):max(1, xs[0] - 2)].astype(np.float32).mean(0)
        t = ((xs - xs[0]) / max(1, len(xs)))[:, None]
        bare[y, xs] = l * (1 - t) + r * t
hs = soft(hole > 0, 5)[..., None]
bare = bare * (1 - hs) + np.dstack([gaussian_filter(bare[..., c], 5) for c in range(3)]) * hs

mount = np.zeros((H, W), np.uint8)
cv2.ellipse(mount, (887, 279), (40, 26), 0, 0, 360, 255, -1)
bare = cv2.inpaint(np.clip(bare, 0, 255).astype(np.uint8), mount, 7, cv2.INPAINT_TELEA).astype(np.float32)

left_tile = bare[:, :345]
left = np.pad(left_tile, ((0, 0), (SIDE, 0), (0, 0)), mode="symmetric")[:, :SIDE]
right = bare[:, ::-1][:, :SIDE]


def trunk(img, x, flip):
    """The bare tree leaves the reference at its left edge: give it a trunk to grow from."""
    e = [(0, 60, 0), (150, 62, 0), (250, 86, 0), (372, 104, 4), (430, 106, 22), (600, 104, 30), (900, 110, 28), (1030, 124, 16), (1075, 150, -6)]
    ys = np.arange(0, 1075)
    lo = gaussian_filter1d(np.interp(ys, [p[0] for p in e], [p[1] for p in e]), 12)
    hi = gaussian_filter1d(np.interp(ys, [p[0] for p in e], [p[2] for p in e]), 12)
    rng = np.random.default_rng(4)
    grain = gaussian_filter(rng.normal(size=(H, 200)), (40, 2.2)) * 9
    for y in ys:
        for d in range(int(max(hi[y], 0)), int(lo[y])):
            px = x - d if not flip else x + d
            if not 0 <= px < img.shape[1]:
                continue
            t = (d - hi[y]) / (lo[y] - hi[y])          # 0 = lit right edge, 1 = left edge
            c = np.array([122, 66, 46]) * (1.0 - .6 * t) * (1 + grain[y, d] * .55)
            base = np.clip((y - 1040 + 10 * np.sin(d / 14)) / 14, 0, 1)
            al = min(1, d - hi[y] + 1 if hi[y] > 0 else 1, lo[y] - d) * (1 - base)
            img[y, px] = img[y, px] * (1 - al) + c * al


trunk(left, SIDE, False)
trunk(left, SIDE - 690, False)
pano = np.concatenate([left, plate.astype(np.float32), right], 1)
PW = pano.shape[1]
dist = np.maximum(0, np.maximum(SIDE - np.arange(PW), np.arange(PW) - (SIDE + W - 1))).astype(np.float32)
# depth of field: the further from the hero, the softer
out = pano.copy()
for s, d0, d1 in ((2.5, 0, 90), (6, 90, 300), (12, 300, 620)):
    b = np.dstack([gaussian_filter(pano[..., c], s) for c in range(3)])
    t = np.clip((dist - d0) / (d1 - d0), 0, 1)[None, :, None]
    out = out * (1 - t) + b * t
fall = 1 - .42 * np.clip(dist / SIDE, 0, 1) ** 1.3
lit = out * fall[None, :, None]
save(lit, "village-lit.webp")

# --- lights off -------------------------------------------------------------
tree = np.zeros((H, W), np.uint8)
cv2.fillPoly(tree, [np.array([[466, 590], [400, 600], [330, 760], [270, 940], [262, 1080], [330, 1140], [480, 1150],
                              [640, 1130], [690, 1060], [655, 930], [625, 800], [580, 690], [540, 600]])], 255)
f = plate.astype(np.float32)
near = np.zeros((H, W), np.uint8)       # only look for gold beside the known strands and bulbs
for p in LIGHTS["strands"]:
    cv2.polylines(near, [np.array(p)], False, 255, 34)
for p in LIGHTS["bulbs"]:
    cv2.circle(near, p, 15, 255, -1)
h2 = cv2.cvtColor(plate, cv2.COLOR_RGB2HSV)
gold = ((h2[..., 0] >= 17) & (h2[..., 0] <= 34) & (h2[..., 1] > 95) & (h2[..., 2] > 118) & (near > 0)).astype(np.uint8)
gold = cv2.morphologyEx(gold, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
gold = cv2.morphologyEx(gold, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
gm = soft(cv2.dilate(gold, np.ones((3, 3), np.uint8)), .9)
star = np.zeros((H, W), np.uint8)
star[(hsv[..., 0] > 10) & (hsv[..., 0] < 30) & (hsv[..., 1] > 110) & (hsv[..., 2] > 150) & (np.hypot(xx - 466, yy - 538) < 74)] = 1
star = cv2.morphologyEx(star, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
sm = soft(star, 1.0)

off = lit.copy()
off[:, SIDE:SIDE + W] = f
lum = off @ np.array([.3, .59, .11], np.float32)
gb = off[..., 1] - off[..., 2]
warm = np.clip((off[..., 0] - off[..., 2] - 70) / 90, 0, 1) * np.clip((lum - 110) / 80, 0, 1)
warm = np.maximum(warm, np.clip((gb - 12) / 24, 0, 1) * np.clip((lum - 180) / 35, 0, 1))
tr = np.zeros(lum.shape, np.float32)
tr[:, SIDE:SIDE + W] = np.maximum(tree > 0, star > 0)
warm = (soft(warm, 2) * (1 - soft(tr, 3)))[..., None]
night = (off * .78 + lum[..., None] * .22) * np.array([.36, .43, .68], np.float32)
off = night * (1 - warm) + off * np.array([.84, .72, .56], np.float32) * warm
L = lum[:, SIDE:SIDE + W, None]
core = off[:, SIDE:SIDE + W]
tinsel = (15 + L * .23) * np.array([1.12, .96, .70], np.float32)   # unlit: dull old gold
dull = (L * .41) * np.array([1.10, .94, .66], np.float32)
halo = soft(cv2.dilate(near, np.ones((25, 25), np.uint8)) > 0, 6) * (core[..., 1] > core[..., 0] * .85) * (h2[..., 0] < 60) * (tree > 0)
spill = np.dstack([core[..., 1] * .52, core[..., 1] * .86, core[..., 1] * .72])     # gold cast on the branches
core[:] = core * (1 - halo[..., None]) + np.minimum(core, spill) * halo[..., None]
core[:] = core * (1 - gm[..., None]) + tinsel * gm[..., None]
core[:] = core * (1 - sm[..., None]) + dull * sm[..., None]
save(off, "village-off.webp")
