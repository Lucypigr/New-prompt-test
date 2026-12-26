"""Composite physical materials, local occlusion and parallax in the old town coordinates."""

from functools import lru_cache
import sys

sys.path[:0] = ["scripts", "scripts/hearth"]
import court
from weave import light, palette, ramp, np, Image
from scipy.ndimage import gaussian_filter
from PIL import ImageDraw


@lru_cache(None)
def render(t, key):
    leaf = key.startswith("tree") or (key == "landmark" and t == 1)
    pal = palette.copy()
    pal[8] = ramp(
        (["35614a", "357153", "79583b", "764572"] if leaf else ["386e88", "40764a", "814133", "564191"])[t]
    )
    pal[5] = ramp(
        (["498157", "789440", "ae794f", "b478a3"] if leaf else ["954d47", "917137", "b65331", "5973ac"])[t]
    )
    pal[10] = ramp(["747483", "89644b", "79616a", "938399"][t])
    pal[0] = ramp(["39465b", "574637", "483d49", "514467"][t])
    pal[11] = ramp("86523a")
    pal[1] = ramp("b7874c")
    pal[9] = ramp("76c6dc")
    raw = light(
        f"v{t}-{key}",
        2,
        False,
        colors=pal,
        bounce_color=[(48, 78, 104), (72, 77, 46), (143, 44, 15), (76, 54, 104)][t],
        emission=(0, 0, 0),
    )
    a = np.asarray(raw).copy()
    rng = np.random.default_rng(t + len(key))
    val = a[:, :, :3].astype(float)
    texture = np.asarray(court.material([2, 3, 8, 15][t], raw.width, raw.height).convert("L"))[
        : raw.height, : raw.width
    ].astype(float)
    val *= np.clip(
        1 + (texture - texture.mean())[:, :, None] * 0.005 + rng.normal(0, 0.05, texture.shape)[:, :, None],
        0.68,
        1.35,
    )
    # Stained panes and warm lanterns tint nearby stone.
    for channel, color in [(0, [225, 105, 29]), (2, [67, 134, 225])]:
        field = (val[:, :, channel] > 177) & (val[:, :, channel] > val[:, :, 2 - channel] * 1.18)
        val += gaussian_filter(field.astype(float), 4)[:, :, None] * color
    a[:, :, :3] = np.clip(val, 0, 255)
    im = Image.fromarray(a)
    return im


def replace(t, x, y, key, w, h):
    if key in ("watermill", "elder", "mine", "temple"):
        part = "landmark"
    elif key in ("house", "foundry", "lodge", "observatory"):
        part = "house" + str((x + y * 7) % 3)
    elif key in ("stall", "apothecary", "armoury", "orrery"):
        part = "booth0"
    elif key == "smith":
        part = "booth1"
    elif key == "tree":
        part = "tree" + str((x * 11 + y) % 4)
    elif key == "gate":
        part = "gate0"
    elif key in (
        "pillar",
        "lamp",
        "gem",
        "chest",
        "target",
        "lectern",
        "barrel",
        "crate",
        "stack",
        "crane",
    ):
        part = "detail" + str(
            (
                "pillar",
                "lamp",
                "gem",
                "chest",
                "target",
                "lectern",
                "barrel",
                "crate",
                "stack",
                "crane",
            ).index(key)
        )
    else:
        return
    im = render(t, part)
    a, b, c, d = im.getbbox()
    im = im.crop((a, b, c, d))
    scale = max(0.59, min(1.14, h / im.height)) if key == "tree" else 1
    if scale != 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.Resampling.LANCZOS)
    return [
        x,
        y,
        round((a - (104 if part == "landmark" else 72)) * scale),
        round((b - (177 if part == "landmark" else 132)) * scale),
        *im.size,
        im,
    ]


def landscape(t, ground, road, water, crossings, sprites):
    w, h = ground.size
    src = np.asarray(ground.convert("RGB")).astype(float)
    y, x = np.mgrid[-192:704, -296:984]
    course = np.array([[road(u, v) for u in range(-296, 984, 4)] for v in range(-192, 704, 4)])
    course = gaussian_filter(np.repeat(np.repeat(course, 4, 0), 4, 1), 2)
    river = np.abs(x - np.array([water(v) for v in range(-192, 704)])[:, None])

    def surface(m):
        a = np.asarray(court.material(m, 238, 158)).astype(float)
        return a[(y + 192) % 316, (x + 296) % 476]

    path = surface([2, 1, 13, 15][t])
    soil = surface([3, 5, 8, 14][t])
    weight = np.clip((4 - course) / 12, 0, 1)[:, :, None]
    mat = path * weight + soil * (1 - weight)
    # Strike a balance between the painted road edges and the continuous tile.
    a = src * 0.37 + mat * 0.64
    a *= np.array([[0.83, 0.93, 1], [0.86, 1, 0.79], [1, 0.85, 0.86], [0.95, 0.86, 1.14]][t])
    a += np.maximum(0, src - 85) * 0.35
    # Retain village markings, ore rails and pools from the district master.
    mask = river < 33
    if t == 2:
        mask |= ((abs(y - 64) < 12) | (abs(y - 311) < 12)) & (x > 112) & (x < 712)
    if t == 1:
        mask |= (y > 184) & (y < 217)
    mask |= np.abs(np.hypot(x - 312, (y - 211) * 1.58) - 49) < 5
    a[mask] = src[mask] * 0.84 + a[mask] * 0.16
    edge = np.clip((27 - river) / 9, 0, 1)
    a += (
        edge[:, :, None]
        * (np.sin(y * 0.73 + x * 0.08 + np.sin(x * 0.34) * 2) * 0.5 + 0.5)[:, :, None]
        * ([60, 20, 1] if t == 2 else [10, 25, 28])
    )
    shadow = Image.new("L", (w, h))
    dr = ImageDraw.Draw(shadow)
    for u, v, l, b, r, z, im in sprites:
        u += 296
        v += 192
        dr.ellipse((u - r * 0.5, v - min(z * 0.5, 40), u + r * 0.65, v + 4), fill=134)
    a *= 1 - gaussian_filter(np.array(shadow, dtype=float), 4)[:, :, None] / 255
    # Gaps in the canopy, drifting mist over the port, furnace spill and moonlight.
    field = np.sin(x * 0.028 + y * 0.017 + np.sin(y * 0.053)) * 0.07 + np.sin(x * 0.011 - y * 0.024) * 0.09
    a *= 1 + field[:, :, None]
    im = court.ink(np.round(a / 4) * 4).convert("RGBA")
    for v in crossings:
        im.alpha_composite(render(t, "bridge0"), (water(v) + 296 - 72, v + 192 - 132))
    return im
