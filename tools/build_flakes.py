"""Sculpts the decorative snowflakes as little clay ornaments, lit like the illustration.

    python3 tools/build_flakes.py      (needs pillow, numpy, scipy)

Each design is one arm of rolled-clay tubes and balls (pointing up, units of a 100 px radius), repeated
six times, turned into a height map and shaded with a warm light from the upper left.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

OUT = Path(__file__).resolve().parent.parent / "src/assets"
S, SIZE = 768, 256
R = S / 2 / 122  # px per unit, leaving room for the shadow
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
X, Y = (xx - S / 2) / R, (yy - S / 2) / R

# tubes: x1, y1, x2, y2, radius      balls: x, y, radius   (y is up)
DESIGNS = [
    dict(bead="red", tubes=[(0, 0, 0, 82, 13), (0, 44, 25, 65, 10.5), (0, 44, -25, 65, 10.5)], balls=[(0, 85, 15)]),
    dict(bead="gold", tubes=[(0, 0, 0, 88, 12.5), (0, 54, 23, 73, 10.5), (0, 54, -23, 73, 10.5)], balls=[(22, 38, 9.5)]),
    dict(bead="red", tubes=[(0, 0, 0, 56, 12.5), (0, 56, 17, 74, 10.5), (0, 56, -17, 74, 10.5), (17, 74, 0, 92, 10.5), (-17, 74, 0, 92, 10.5)], balls=[]),
    dict(bead="gold", tubes=[(0, 0, 0, 78, 12.5), (0, 48, 27.7, 48, 10.5), (0, 48, -27.7, 48, 10.5)], balls=[(0, 84, 17)]),
    dict(bead="red", tubes=[(0, 0, 0, 90, 12.5), (0, 60, 21, 51, 10), (0, 60, -21, 51, 10), (0, 84, 17, 76, 9.5), (0, 84, -17, 76, 9.5)], balls=[]),
    dict(bead="gold", tubes=[(0, 0, 0, 60, 12.5)], balls=[(0, 64, 15), (0, 88, 13), (17, 74, 12), (-17, 74, 12), (21, 36, 10)]),
]
BEADS = dict(gold=([255, 208, 104], [160, 92, 32]), red=([226, 62, 50], [112, 18, 30]))


def smooth_max(a, b, k=5.0):
    h = np.clip(.5 + .5 * (a - b) / k, 0, 1)
    return b * (1 - h) + a * h + k * h * (1 - h) * ((a > 0) & (b > 0))


def tube(x1, y1, x2, y2, r):
    dx, dy = x2 - x1, y2 - y1
    t = np.clip(((X - x1) * dx + (Y - y1) * dy) / max(dx * dx + dy * dy, 1e-6), 0, 1)
    return np.sqrt((X - x1 - t * dx) ** 2 + (Y - y1 - t * dy) ** 2) - r, r


def norm(v):
    return v / np.linalg.norm(v)


for i, d in enumerate(DESIGNS):
    height = np.zeros((S, S), np.float32)
    dist = np.full((S, S), 1e3, np.float32)
    for k in range(6):
        a = np.pi / 3 * k
        c, s = np.cos(a), np.sin(a)
        turn = lambda x, y: (x * c - (-y) * s, x * s + (-y) * c)
        for x1, y1, x2, y2, r in d["tubes"] + [(x, y, x, y, r) for x, y, r in d["balls"]]:
            sd, r = tube(*turn(x1, y1), *turn(x2, y2), r)
            height = smooth_max(height, np.sqrt(np.clip(r * r - (sd + r) ** 2, 0, None)))
            dist = np.minimum(dist, sd)
    sd, r = tube(0, 0, 0, 0, 15)       # a bead in the middle: bauble red or garland gold
    bead = sd < 0
    height = np.where(bead, np.maximum(height, 10 + np.sqrt(np.clip(r * r - (sd + r) ** 2, 0, None))), height)
    dist = np.minimum(dist, sd)
    alpha = np.clip(.5 - dist * R, 0, 1)

    rng = np.random.default_rng(i)
    dents = gaussian_filter(rng.normal(size=(S, S)), 15) * 24 + gaussian_filter(rng.normal(size=(S, S)), 4) * 1.6
    h = gaussian_filter(height + dents * .8 * (height > 0), 2.2) * R
    gy, gx = np.gradient(h)
    n = np.dstack([-gx, -gy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    key = np.clip(n @ norm(np.array([-.5, -.68, .62])) * .92 + .08, 0, 1)[..., None] ** 1.15
    rim = (np.clip(n @ norm(np.array([.75, .35, .25])), 0, 1) ** 2)[..., None]   # window light from the cottage
    ao = np.clip(1 - (gaussian_filter(h, 16) - h) / (9 * R), .62, 1)[..., None]

    snow = np.array([255, 246, 236]) * key + np.array([126, 116, 164]) * (1 - key)
    light, dark = BEADS[d["bead"]]
    gem = np.array(light) * key + np.array(dark) * (1 - key)
    b = gaussian_filter(bead.astype(np.float32), 1.2)[..., None]
    rgb = (snow * (1 - b) + gem * b) * ao + rim * np.array([58, 28, 0])
    sheen = np.clip(n @ norm(np.array([-.3, -.45, 1])), 0, 1)[..., None] ** 40 * 16
    rgb = np.clip(rgb + sheen, 0, 255)

    shadow = gaussian_filter(np.roll(alpha, (int(5 * R), int(3 * R)), (0, 1)), 3.6 * R) * .6
    out_a = alpha + shadow * (1 - alpha)
    rgb = (rgb * alpha[..., None] + np.array([44, 40, 92]) * (shadow * (1 - alpha))[..., None]) / np.maximum(out_a, 1e-4)[..., None]
    im = np.dstack([rgb, out_a * 255]).clip(0, 255).astype(np.uint8)
    Image.fromarray(im).resize((SIZE, SIZE), Image.LANCZOS).save(OUT / f"flake-{i + 1}.webp", quality=90, method=6)
