"""Reject empty, repeated or bleeding campaign frames and detached components."""

from pathlib import Path
import json
import sys

from PIL import Image
import numpy as np
from scipy.ndimage import label

directory = Path(sys.argv[1] if len(sys.argv) > 1 else "public/campaign")
road = json.loads(Path("src/campaign.json").read_text())
assert len(road) == 26
seen = set()
issues = []
largest = 0
for stage in road:
    path = directory / (stage["key"] + ".webp")
    sheet = Image.open(path)
    assert sheet.size == (1200, 1296)
    assert path.stat().st_size < 1100 * 1024
    for j in range(4):
        poses = set()
        for frame in range(18):
            x, y = 624 + (frame % 6) * 96, (3 * j + frame // 6) * 96
            cell = sheet.crop((x, y, x + 96, y + 96))
            a = np.asarray(cell.getchannel("A"))
            box = cell.getbbox()
            assert box and min(box[0], box[1], 96 - box[2], 96 - box[3]) >= 1, (stage["key"], j, frame, box)
            assert np.count_nonzero(a) > 145
            parts, n = label(a, np.ones((3, 3)))
            if n > 1:
                runner = sorted(np.bincount(parts.ravel())[1:])[-2]
                largest = max(largest, int(runner))
                if runner > 20:
                    issues.append([stage["key"], j, frame, int(runner)])
            poses.add(cell.tobytes())
            if frame == 0:
                seen.add(cell.tobytes())
        assert len(poses) >= 12, (stage["key"], j, len(poses))
assert len(seen) == 104
assert not issues, issues
assert Image.open(directory / "route.webp").size == (192, 1664)
print(dict(rigs=len(seen), frames=len(seen) * 18, largestLooseCluster=largest))
