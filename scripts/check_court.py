"""Reject empty, repeated or bleeding frames and detached components in all 56 maps."""

from pathlib import Path
import json
import sys
from PIL import Image
import numpy as np
from scipy.ndimage import label

directory = Path(sys.argv[1] if len(sys.argv) > 1 else "public/campaign")
road = json.loads(Path("src/campaign.json").read_text())
lands = directory.parent / "lands"
regions = "drain court crypt fen mine coast script siege".split() + [
    r["id"] for r in json.loads(Path("src/frontier.json").read_text())
]
assert len(road) == 26 and len(regions) == 30
paths = [directory / (r["key"] + ".webp") for r in road] + [lands / (name + ".webp") for name in regions]
largest = 0
rigs = set()
frames = 0
for path in paths:
    sheet = Image.open(path)
    assert sheet.size == (1120, 1664) and path.stat().st_size < 1100 * 1024, path
    assert sheet.crop((0, 0, 624, 416)).getchannel("A").getextrema() == (255, 255)
    first = []
    for j in range(7):
        poses = set()
        for f in range(27):
            size = 96 if j == 6 else 80
            n = j * 27 + f
            x, y = (96 * (f % 11), 1376 + 96 * (f // 11)) if j == 6 else (80 * (n % 14), 416 + 80 * (n // 14))
            cell = sheet.crop((x, y, x + size, y + size))
            box = cell.getbbox()
            assert box and min(box[0], box[1], size - box[2], size - box[3]) >= 1, (path, j, f, box)
            a = np.asarray(cell.getchannel("A"))
            assert np.count_nonzero(a) > 145, (path, j, f)
            parts, count = label(a, np.ones((3, 3)))
            if count > 1:
                runner = int(sorted(np.bincount(parts.ravel())[1:])[-2])
                largest = max(largest, runner)
                assert runner <= 20, (path, j, f, runner)
            poses.add(cell.tobytes())
            if f == 0:
                first.append(cell.tobytes())
                rigs.add(cell.tobytes())
            frames += 1
        assert len(poses) >= 12, (path, j, len(poses))
    assert len(set(first)) == 7, path
for filename, dim in [
    (directory / "route.webp", (192, 1664)),
    (lands / "chart.webp", (192, 1920)),
    (lands / "lords.webp", (80, 2400)),
]:
    assert Image.open(filename).size == dim
for name in regions:
    assert Image.open(lands / (name + "-cast.webp")).size == (480, 320)
print(dict(maps=len(paths), uniqueRestFrames=len(rigs), frames=frames, largestLooseCluster=largest))
