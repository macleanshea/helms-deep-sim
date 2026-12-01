#!/usr/bin/env python3
"""A model's color picture, to and from the bare bytes its levels of detail are painted in (tools/assets/rebake.js).

    python3 tools/assets/texture.py raw <image in> <rgb out>
        the source picture as bare RGB bytes (several joined by "+" are set side by side: a beast and its rider,
        a figure and its gear); prints "width height"
    python3 tools/assets/texture.py pack <rgb in> <w> <h> <webp out> <x,y,w,h> [colors]
        bare RGB bytes to the WebP the game ships, the gear's four swatches set 2 x 2 in that rectangle

Called by tools/assets/build.js (both) and tools/assets/prop.js (raw). Needs Pillow.
"""
import sys
from PIL import Image

mode = sys.argv[1] if len(sys.argv) > 1 else ""
if mode == "raw":
    parts = [Image.open(p).convert("RGB") for p in sys.argv[2].split("+")]
    side = min(2048, max(max(one.size) for one in parts))
    parts = [one if one.size == (side, side) else one.resize((side, side), Image.LANCZOS) for one in parts]
    im = Image.new("RGB", (side * len(parts), side))
    for k, one in enumerate(parts):
        im.paste(one, (k * side, 0))
    open(sys.argv[3], "wb").write(im.tobytes())
    print(im.width, im.height)
    sys.exit(0)
if mode == "pack":
    w, h = int(sys.argv[3]), int(sys.argv[4])
    im = Image.frombytes("RGB", (w, h), open(sys.argv[2], "rb").read())
    x, y, rw, rh = (int(v) for v in sys.argv[6].split(","))
    cols = [(112, 114, 120), (96, 66, 40), (66, 44, 30), (205, 198, 182)]  # iron, wood, leather, pale paint: tools/assets/build.js knows the order
    if len(sys.argv) > 7:  # a recipe's own colors for them: "r,g,b;r,g,b;r,g,b;r,g,b"
        cols = [tuple(int(v) for v in c.split(",")) for c in sys.argv[7].split(";")]
    for k, c in enumerate(cols):
        im.paste(Image.new("RGB", (rw // 2, rh // 2), c), (x + (k % 2) * (rw // 2), y + (k // 2) * (rh // 2)))
    im.save(sys.argv[5], "WEBP", quality=86, method=6)
    sys.exit(0)
sys.exit(f'texture.py: "raw" or "pack" expected, not "{mode}"')
