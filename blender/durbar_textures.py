"""
Procedural albedo textures for the Metro Durbar model, generated with numpy
inside Blender (no external image tools, no AI generation).

Every texture is derived from what the client photographs show: the pale
butter-yellow plaster, the grey interlocking pavers with red bands and dark
inset squares, the black-and-white damask panels on the porch columns and the
lawn. Sizes are in metres; textures are tiled by world-space UVs.
"""
import numpy as np


def _rng(seed):
    return np.random.default_rng(seed)


def _value_noise(h, w, cells, seed):
    """Smooth tileable value noise in [0, 1]."""
    r = _rng(seed)
    grid = r.random((cells + 1, cells + 1))
    grid[-1, :] = grid[0, :]
    grid[:, -1] = grid[:, 0]
    ys = np.linspace(0, cells, h, endpoint=False)
    xs = np.linspace(0, cells, w, endpoint=False)
    y0 = np.floor(ys).astype(int)
    x0 = np.floor(xs).astype(int)
    fy = ys - y0
    fx = xs - x0
    fy = fy * fy * (3 - 2 * fy)
    fx = fx * fx * (3 - 2 * fx)
    a = grid[y0][:, x0]
    b = grid[y0][:, x0 + 1]
    c = grid[y0 + 1][:, x0]
    d = grid[y0 + 1][:, x0 + 1]
    top = a + (b - a) * fx[None, :]
    bot = c + (d - c) * fx[None, :]
    return top + (bot - top) * fy[:, None]


def fbm(h, w, seed, octaves=5, base=4):
    out = np.zeros((h, w))
    amp, total = 1.0, 0.0
    for o in range(octaves):
        out += amp * _value_noise(h, w, base * 2**o, seed + o * 17)
        total += amp
        amp *= 0.5
    return out / total


def srgb_to_linear(c):
    c = np.asarray(c, dtype=np.float64)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def plaster(size=512, rgb=(233, 222, 176), seed=3):
    """Subtle trowel mottling: +-3% luminance, slight warm/cool drift."""
    n = fbm(size, size, seed, 6, 3)
    fine = fbm(size, size, seed + 99, 3, 32)
    base = np.array(rgb) / 255.0
    tone = 1 + (n - 0.5) * 0.07 + (fine - 0.5) * 0.025
    img = base[None, None, :] * tone[..., None]
    img[..., 2] *= 1 + (n - 0.5) * 0.03
    return np.clip(img, 0, 1)


def grass(size=1024, seed=11):
    """Mown lawn seen from standing height: green with clumps and lighter blades."""
    n = fbm(size, size, seed, 6, 4)
    clump = fbm(size, size, seed + 5, 4, 24)
    blades = _rng(seed).random((size, size))
    dark = np.array([58, 104, 36]) / 255.0
    light = np.array([112, 156, 58]) / 255.0
    t = np.clip(0.35 * n + 0.45 * clump + 0.2 * blades, 0, 1)
    img = dark[None, None, :] * (1 - t[..., None]) + light[None, None, :] * t[..., None]
    return np.clip(img, 0, 1)


def damask(w=256, h=512, seed=21):
    """Black panel with an off-white mirrored ornament, like the porch columns."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float64)
    u = (x / w) * 2 - 1  # -1..1, mirrored about centre
    v = (y / h) * 2 - 1
    au = np.abs(u)
    pattern = np.zeros((h, w))
    # Stacked lobes: rose curves centred on the axis, repeated vertically.
    for cy in (-0.75, -0.25, 0.25, 0.75):
        dy = (v - cy) * 2.2
        r = np.sqrt(au**2 + dy**2)
        th = np.arctan2(dy, au + 1e-6)
        rose = np.abs(np.cos(3 * th)) * 0.55
        ring = np.abs(r - rose) < 0.045
        stem = (np.abs(au - 0.04) < 0.02) & (np.abs(dy) < 0.6)
        curl = np.abs(np.sqrt((au - 0.55) ** 2 + (dy - 0.25) ** 2) - 0.22) < 0.03
        pattern = np.maximum(pattern, ring | stem | curl)
    border = (au > 0.9) | (np.abs(v) > 0.97)
    pattern = np.maximum(pattern, border & ~(au > 0.95))
    dark = np.array([18, 18, 20]) / 255.0
    light = np.array([214, 210, 198]) / 255.0
    img = dark[None, None, :] * (1 - pattern[..., None]) + light[None, None, :] * pattern[..., None]
    return np.clip(img, 0, 1)


def paving(width_m, depth_m, ppm, layout, seed=7):
    """
    Courtyard pavers. Grey 22 x 11 cm interlocking pavers in stretcher bond,
    red pavers in the bands, charcoal pavers in the inset squares.

    layout: list of (kind, x0, y0, x1, y1) rectangles in metres measured from
    the texture's left/front edge; later entries paint over earlier ones.
    kind is "red" or "dark".
    """
    w = int(width_m * ppm)
    h = int(depth_m * ppm)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    mx = xx / ppm
    my = yy / ppm
    pw, ph = 0.2, 0.1
    row = np.floor(my / ph)
    offset = (row % 2) * (pw / 2)
    col = np.floor((mx + offset) / pw)
    fx = ((mx + offset) / pw) - col
    fy = (my / ph) - row
    # Interlocking "dog-bone" waist: joints wiggle slightly across each paver.
    wiggle = 0.06 * np.sin(fy * np.pi * 2)
    jx = np.minimum(np.abs(fx - wiggle), np.abs(1 - fx + wiggle))
    jy = np.minimum(fy, 1 - fy)
    joint = np.clip(np.minimum(jx * pw, jy * ph) / 0.008, 0, 1)

    h1 = np.sin(col * 12.9898 + row * 78.233) * 43758.5453
    rnd = h1 - np.floor(h1)

    kind = np.zeros((h, w), dtype=np.int8)  # 0 grey, 1 red, 2 dark
    for k, x0, y0, x1, y1 in layout:
        mask = (mx >= x0) & (mx < x1) & (my >= y0) & (my < y1)
        kind[mask] = 1 if k == "red" else 2

    grey = np.array([170, 168, 162]) / 255.0
    grey2 = np.array([150, 148, 144]) / 255.0
    red = np.array([168, 70, 58]) / 255.0
    dark = np.array([64, 64, 66]) / 255.0
    base = np.where((rnd > 0.5)[..., None], grey[None, None, :], grey2[None, None, :])
    base = base * (0.94 + 0.12 * rnd[..., None])
    redc = red[None, None, :] * (0.9 + 0.18 * rnd[..., None])
    darkc = dark[None, None, :] * (0.9 + 0.2 * rnd[..., None])
    img = np.where((kind == 1)[..., None], redc, base)
    img = np.where((kind == 2)[..., None], darkc, img)
    grime = fbm(h, w, seed, 5, 6)
    img *= (0.93 + 0.1 * grime)[..., None]
    img *= (0.55 + 0.45 * joint)[..., None]
    return np.clip(img, 0, 1)


def leaf(w=64, h=256, seed=5):
    """Lanceolate mango leaf with a lighter midrib; RGBA, alpha = leaf shape."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float64)
    v = y / (h - 1)  # 0 = stem, 1 = tip
    u = (x / (w - 1)) * 2 - 1
    half = np.sin(np.clip(v, 0, 1) * np.pi) ** 0.8 * (1 - 0.25 * v)
    inside = np.abs(u) <= half * 0.95
    midrib = np.abs(u) < 0.06
    col = np.array([46, 82, 30]) / 255.0
    col2 = np.array([70, 110, 40]) / 255.0
    t = 0.5 + 0.5 * u
    img = col[None, None, :] * (1 - t[..., None]) + col2[None, None, :] * t[..., None]
    img = np.where(midrib[..., None], img * 1.35, img)
    a = inside.astype(np.float64)
    out = np.concatenate([np.clip(img, 0, 1), a[..., None]], axis=-1)
    return out
