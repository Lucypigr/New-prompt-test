"""Import original generated concept sheets into small, re-usable art masters.
Usage: python scripts/plates.py sprites input.png 0 5 (first stage, row count)
       python scripts/plates.py facade input.png 0 0,249,500,737,988,1254
"""

from pathlib import Path
from PIL import Image
import numpy as np
import sys
from scipy.ndimage import label, find_objects

root = Path("scripts/masters")
root.mkdir(exist_ok=True)


def write(im, name, size):
    im.resize(size, Image.Resampling.LANCZOS).save(root / (name + ".webp"), quality=96, method=5)


def import_sheet(src, first, rows, cols=4):
    a = np.array(src.convert("RGBA"))
    labels, n = label(a[:, :, 3] > 120)
    boxes = find_objects(labels)
    groups = sorted(
        [
            (i + 1, y, x)
            for i, (y, x) in enumerate(boxes)
            if (x.stop - x.start) * (y.stop - y.start) > src.width * src.height / (cols * rows) * 0.14
        ],
        key=lambda p: p[1].start + p[1].stop,
    )
    if len(groups) != cols * rows:
        print([(x.start, y.start, x.stop, y.stop) for _, y, x in groups])
        raise ValueError("Check separation and silhouette count")
    for j in range(rows):
        strip = Image.new("RGBA", (cols * 160, 160))
        for k, (idx, y, x) in enumerate(sorted(groups[j * cols : (j + 1) * cols], key=lambda p: p[2].start)):
            cut = a[y, x].copy()
            cut[:, :, 3] = (labels[y, x] == idx) * 255
            unit = Image.fromarray(cut)
            unit.thumbnail((154, 154), Image.Resampling.LANCZOS)
            strip.paste(unit, (k * 160 + 80 - unit.width // 2, 157 - unit.height))
        write(strip, ("fauna" if cols == 4 else "props") + str(first + j), strip.size)


if __name__ == "__main__":
    mode, path, first, *args = sys.argv[1:]
    im = Image.open(path)
    if mode == "facade":
        ys = list(map(int, args[0].split(",")))
        for i, (y, end) in enumerate(zip(ys, ys[1:])):
            write(im.crop((0, y + 2, im.width, end - 2)), "wall" + str(int(first) + i), (624, 116))
    elif mode == "tile":
        write(im, "tiles", (1024, 1024))
    else:
        import_sheet(im, int(first), int(args[0]), int(args[1]) if len(args) > 1 else 4)
