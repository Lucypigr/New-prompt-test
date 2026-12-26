"""Art direction keyed to the permanent archive order. Sigil / enamel / cut."""

import json
from pathlib import Path

rows = json.loads(Path("public/regalia.json").read_text())[:446]
# solar, bell, fang, serpent, crown, wing, thunder, prism, moon, bone, thorn, tide
# gold, scarlet, ice, violet, jade, azure, ivory, rose
base = """C2 M3 T4 F1 D0 P2 M5 S1 C6 B3 L1 W0 A5 D4 V3 H0 D6
D6 M5 B6 C1 W2 A3 V4 S6 P3 C5 T1 W6 D0 A4 F1 M3 T6 W0 A5 B6 L2 W5 V4 C6 F0 A2 T7 P0 M2 S1 C6 P1 W5 V4 L0 S0 C6 H0 M1 D5 W6 P4""".split()
myth = """S0 D5 F1 V4 C1 D0 L5 W3
P1 P2 B3 P5 A0 T4 S0 A5
P2 M7 W5 V4 D5 B3 S1 C6
B6 F1 M3 A5 T4 C6 L2 A5
B6 L3 D0 W2 T4 W7 D0 S0
M5 V4 L1 H0 B3 W5 T6 A2
L3 D0 M2 P2 B6 C0 F3 V1
P7 T4 B1 H0 W3 M3 V4 L5
S1 V4 C1 F6 H3 B6 D0 F1
H1 T6 S3 P2 V4 B2 M3 C2
W6 H6 S5 D2 F1 A5 M2 T3
L1 S2 D7 C3 P5 F1 W3 V0
T6 V4 C5 S1 P0 W6 T2 D3
H0 M3 A6 P3 F4 A2 C1 V5
D4 L2 P2 W5 M3 T6 A5 B3
W5 V4 S0 F1 T7 L5 T4 A6
S1 H6 V5 L4 F1 B1 L0 C6
P2 M5 P3 D7 F0 S3 M0 W5
W3 L5 F1 P6 C0 D0 A5 T5
P2 W6 S3 H1 D5 B4 T2 A4
C1 V5 A0 W4 F6 M5 M2 P2
L3 B0 D7 C6 W0 V3 H2 A0
T4 M3 F1 V1 C2 L5 V2 L1
P3 L0 L4 H1 S3 P5 D6 A0
M5 F1 P2 L3 D1 W1 T4 A2
L5 D0 S6 B4 C2 B2 V5 C0
T4 W6 L5 H0 S0""".split()
costumes = "H4 F1 S3 L5 T7 W2 D6 V4 S1 W7 B6 P0".split()
assert len(base) == 59 and len(myth) == 213
for k, r in enumerate(rows):
    code = base[k] if k < 59 else myth[k - 59] if k < 272 else myth[r["legend"]]
    r.update(cut=r["index"] if k < 59 else k - 59, crest=code[0], tint=int(code[1]), rare=k >= 59)
for c, code in enumerate(costumes):
    for slot in range(5):
        rows.append(
            dict(
                id=1800 + c * 5 + slot,
                slot=slot,
                model=[10, 9, 2, 1, 4, 6, 5, 2, 1, 4, 5, 2][c],
                index=c % 7,
                cut=10 + c,
                crest=code[0],
                tint=int(code[1]),
                rare=True,
                costume=c,
            )
        )
for i in range(16):
    rows.append(
        dict(
            id=1900 + i,
            name="星蝕 凝固 星鑄 沉寂 裂心 銹蝕 碎星 骸王 空鳴 淵甲 狂徒 永燼 守夜 棘心 熔鑄 蝕月".split()[
                i
            ],
            slot=7,
            index=i,
            cut=i,
            rare=True,
            crest="MPCTFBSDHVALCWST"[i],
            tint=[3, 2, 0, 5, 1, 0, 3, 6, 5, 4, 7, 1, 6, 4, 1, 3][i],
        )
    )
