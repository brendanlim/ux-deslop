#!/usr/bin/env python3
"""Put matching before and after screenshots side by side.

    python3 compare.py shots/before shots/after --out shots/side-by-side

Pairs images by file name. Needs Pillow: pip install pillow
"""
import argparse
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    sys.exit("Needs Pillow: pip install pillow")

GAP, HEADER = 40, 84


def compare(before: Path, after: Path, out: Path, width: int, max_height: int) -> None:
    shots = []
    for path in (before, after):
        image = Image.open(path).convert("RGB")
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
        shots.append(image.crop((0, 0, width, min(image.height, max_height))) if max_height else image)

    height = max(s.height for s in shots) + HEADER + GAP
    sheet = Image.new("RGB", (width * 2 + GAP * 3, height), "#cbd5e1")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=36)
    for i, (shot, label) in enumerate(zip(shots, ("Before", "After"))):
        x = GAP + i * (width + GAP)
        draw.text((x, 22), label, font=font, fill="#0f172a")
        sheet.paste(shot, (x, HEADER))
    sheet.save(out, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--width", type=int, default=1100, help="width of each side in pixels (500 suits phone shots)")
    parser.add_argument("--max-height", type=int, default=0, help="crop each side to this height")
    args = parser.parse_args()

    before = {p.name for p in args.before.glob("*.png")}
    after = {p.name for p in args.after.glob("*.png")}
    if not before & after:
        sys.exit(f"No matching file names in {args.before} and {args.after}")
    args.out.mkdir(parents=True, exist_ok=True)
    for name in sorted(before & after):
        compare(args.before / name, args.after / name, args.out / name, args.width, args.max_height)
        print(args.out / name)
    for name in sorted(before ^ after):
        print(f"skipped {name}: only in {'before' if name in before else 'after'}")


if __name__ == "__main__":
    main()
