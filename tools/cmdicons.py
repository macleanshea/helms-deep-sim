#!/usr/bin/env python3
"""Make the command bar's pictures with an image model, and pack them for the game.

  python3 tools/cmdicons.py gen [set ...] [--only id,id] [--force] [--quality high]   ask the model for the pictures
  python3 tools/cmdicons.py build [set ...]                                           pack them into assets/ui/cmd/<set>.webp

The sets, their style and each button's subject are in tools/assets/cmdicons/prompts.json. `gen` keeps each
picture as tools/assets/cmdicons/src/<set>/<id>.webp (one it already has is kept unless --force) and, beside it,
<id>.txt with the prompt that made it. `build` packs a set into one row of tiles in the order of "ids": a
painted set as it is, a cut-out trimmed to its subject, an emblem as white with the drawing as its alpha, so
that the page can tint it.

Needs Pillow, curl, and the OpenAI image API (in a cloud session the proxy adds the key; elsewhere set
OPENAI_API_KEY).
"""
import base64
import io
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageChops

root = Path(__file__).resolve().parent.parent
home = root / "tools/assets/cmdicons"
spec = json.loads((home / "prompts.json").read_text())
TILE = 192  # px a side in the packed sheet: twice the largest size a button shows


def prompt_of(set_name, key):
    s = spec["sets"][set_name]
    subject = s["subjects"][key]
    for name, text in spec["things"].items():
        subject = subject.replace("{" + name + "}", text)
    subject = subject[0].upper() + subject[1:]
    return s["style"].replace("{subject}", subject)


def ask(set_name, key, quality, tmp):
    s = spec["sets"][set_name]
    prompt = prompt_of(set_name, key)
    auth = f"Authorization: Bearer {os.environ.get('OPENAI_API_KEY', 'proxy-injected')}\n"
    out = tmp / f"{set_name}-{key}.json"
    common = ["curl", "-sS", "-m", "600", "-H", "@-", "-o", str(out)]
    if s.get("refs"):
        refs = [a for r in s["refs"] for a in ("-F", f"image[]=@{tmp / (Path(r).stem + '.png')}")]
        cmd = common + ["https://api.openai.com/v1/images/edits", "-F", f"model={spec['model']}", *refs,
                        "--form-string", f"prompt={prompt}", "-F", "size=1024x1024", "-F", f"quality={quality}"]
    else:
        body = {"model": spec["model"], "prompt": prompt, "size": "1024x1024", "quality": quality,
                "background": s["background"], "output_format": "png"}
        cmd = common + ["https://api.openai.com/v1/images/generations", "-H", "Content-Type: application/json", "-d", json.dumps(body)]
    subprocess.run(cmd, input=auth.encode(), check=True)
    reply = json.loads(out.read_text())
    if "data" not in reply:
        raise RuntimeError(f"{set_name}/{key}: {reply.get('error', reply)}")
    art = Image.open(io.BytesIO(base64.b64decode(reply["data"][0]["b64_json"])))
    dest = home / "src" / set_name
    dest.mkdir(parents=True, exist_ok=True)
    if s["background"] == "transparent":
        art.convert("RGBA").save(dest / f"{key}.webp", "WEBP", lossless=True, method=6)
    else:
        art.convert("RGB").save(dest / f"{key}.webp", "WEBP", quality=92, method=6)
    (dest / f"{key}.txt").write_text(prompt + "\n")
    out.unlink()
    return f"{set_name}/{key}"


def gen(sets, only, force, quality):
    tmp = Path(os.environ.get("TMPDIR", "/tmp")) / "cmdicons"
    tmp.mkdir(parents=True, exist_ok=True)
    jobs = [(s, k) for s in sets for k in spec["ids"] if (not only or k in only) and (force or not (home / "src" / s / f"{k}.webp").exists())]
    print(f"{len(jobs)} pictures to make")
    for r in {r for s, _ in jobs for r in spec["sets"][s].get("refs", [])}:  # (before the threads start: each would write them)
        Image.open(root / r).convert("RGB").save(tmp / (Path(r).stem + ".png"))
    failed = 0
    with ThreadPoolExecutor(6) as pool:
        for job, fut in [(j, pool.submit(ask, *j, quality, tmp)) for j in jobs]:
            try:
                print("made", fut.result(), flush=True)
            except Exception as e:  # one refusal should not lose the rest
                failed += 1
                print("FAILED", "/".join(job), e, flush=True)
    return failed


def trimmed(art, pad):
    """The subject of a transparent picture, centered in a square with `pad` (a share of the side) around it."""
    box = art.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
    art = art.crop(box)
    side = round(max(art.size) / (1 - 2 * pad))
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.paste(art, ((side - art.width) // 2, (side - art.height) // 2))
    return sq


def tile_of(set_name, key):
    art = Image.open(home / "src" / set_name / f"{key}.webp")
    if set_name == "painted":
        return art.convert("RGB").resize((TILE, TILE), Image.LANCZOS)
    if set_name == "emblem":
        # white on black: the drawing's brightness becomes its alpha, stretched so paper black is clear and ink is solid
        lum = art.convert("L").point(lambda v: max(0, min(255, round((v - 40) * 255 / 170))))
        art = Image.merge("RGBA", (*Image.new("RGB", art.size, (255, 255, 255)).split(), lum))
        return trimmed(art, 0.04).resize((TILE, TILE), Image.LANCZOS)
    return trimmed(art.convert("RGBA"), 0.03).resize((TILE, TILE), Image.LANCZOS)


def build(sets):
    dest = root / "assets/ui/cmd"
    dest.mkdir(parents=True, exist_ok=True)
    for s in sets:
        rgb = s == "painted"
        sheet = Image.new("RGB" if rgb else "RGBA", (TILE * len(spec["ids"]), TILE))
        for i, key in enumerate(spec["ids"]):
            sheet.paste(tile_of(s, key), (i * TILE, 0))
        out = dest / f"{s}.webp"
        sheet.save(out, "WEBP", quality=88, method=6, **({} if rgb else {"alpha_quality": 95}))
        print(f"{out.relative_to(root)}: {sheet.width}x{sheet.height}, {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    args = sys.argv[1:]
    verb = args.pop(0) if args else ""
    opt = lambda k, d=None: (args.pop(args.index(k) + 1), args.remove(k))[0] if k in args else d
    only, quality = opt("--only"), opt("--quality", "high")
    force = "--force" in args
    sets = [a for a in args if not a.startswith("--")] or list(spec["sets"])
    if verb == "gen":
        sys.exit(1 if gen(sets, only.split(",") if only else None, force, quality) else 0)
    elif verb == "build":
        build(sets)
    else:
        sys.exit(__doc__)
