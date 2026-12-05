#!/usr/bin/env python3
"""Make the command bar's paintings with an image model, and pack them for the game.

  python3 tools/cmdicons.py gen [--only id,id] [--force] [--quality high]   ask the model for the paintings
  python3 tools/cmdicons.py build                                           pack them into assets/ui/commands.webp

The style, the reference paintings and each button's subject are in tools/assets/cmdicons/prompts.json. `gen`
keeps each painting as tools/assets/cmdicons/src/<id>.webp (one it already has is kept unless --force) and,
beside it, <id>.txt with the prompt that made it. `build` packs them into one row of tiles in the order of
"ids", which is the order of PICS in src/ui/ui.js.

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

from PIL import Image

root = Path(__file__).resolve().parent.parent
home = root / "tools/assets/cmdicons"
spec = json.loads((home / "prompts.json").read_text())
TILE = 192  # px a side in the packed sheet: twice the largest size a button shows


def prompt_of(key):
    subject = spec["subjects"][key]
    for name, text in spec["things"].items():
        subject = subject.replace("{" + name + "}", text)
    return spec["style"].replace("{subject}", subject[0].upper() + subject[1:])


def ask(key, quality, tmp):
    prompt = prompt_of(key)
    auth = f"Authorization: Bearer {os.environ.get('OPENAI_API_KEY', 'proxy-injected')}\n"
    out = tmp / f"{key}.json"
    refs = [a for r in spec["refs"] for a in ("-F", f"image[]=@{tmp / (Path(r).stem + '.png')}")]
    subprocess.run(["curl", "-sS", "-m", "600", "-H", "@-", "-o", str(out), "https://api.openai.com/v1/images/edits",
                    "-F", f"model={spec['model']}", *refs, "--form-string", f"prompt={prompt}", "-F", "size=1024x1024", "-F", f"quality={quality}"],
                   input=auth.encode(), check=True)
    reply = json.loads(out.read_text())
    if "data" not in reply:
        raise RuntimeError(reply.get("error", reply))
    art = Image.open(io.BytesIO(base64.b64decode(reply["data"][0]["b64_json"])))
    dest = home / "src"
    dest.mkdir(parents=True, exist_ok=True)
    art.convert("RGB").save(dest / f"{key}.webp", "WEBP", quality=92, method=6)
    (dest / f"{key}.txt").write_text(prompt + "\n")
    out.unlink()


def gen(only, force, quality):
    tmp = Path(os.environ.get("TMPDIR", "/tmp")) / "cmdicons"
    tmp.mkdir(parents=True, exist_ok=True)
    jobs = [k for k in spec["ids"] if (not only or k in only) and (force or not (home / "src" / f"{k}.webp").exists())]
    print(f"{len(jobs)} paintings to make")
    for r in spec["refs"] if jobs else []:  # (before the threads start: each would write them while others upload them)
        Image.open(root / r).convert("RGB").save(tmp / (Path(r).stem + ".png"))
    failed = 0
    with ThreadPoolExecutor(6) as pool:
        for key, fut in [(k, pool.submit(ask, k, quality, tmp)) for k in jobs]:
            try:
                fut.result()
                print("made", key, flush=True)
            except Exception as e:  # one refusal should not lose the rest
                failed += 1
                print("FAILED", key, e, flush=True)
    return failed


def build():
    sheet = Image.new("RGB", (TILE * len(spec["ids"]), TILE))
    for i, key in enumerate(spec["ids"]):
        sheet.paste(Image.open(home / "src" / f"{key}.webp").convert("RGB").resize((TILE, TILE), Image.LANCZOS), (i * TILE, 0))
    out = root / "assets/ui/commands.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, "WEBP", quality=88, method=6)
    print(f"{out.relative_to(root)}: {len(spec['ids'])} tiles, {sheet.width}x{sheet.height}, {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    args = sys.argv[1:]
    verb = args.pop(0) if args else ""
    opt = lambda k, d=None: (args.pop(args.index(k) + 1), args.remove(k))[0] if k in args else d
    only, quality = opt("--only"), opt("--quality", "high")
    if verb == "gen":
        sys.exit(1 if gen(only.split(",") if only else None, "--force" in args, quality) else 0)
    elif verb == "build":
        build()
    else:
        sys.exit(__doc__)
