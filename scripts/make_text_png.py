#!/usr/bin/env python3
"""Render centered multi-line bold text with a translucent rounded box to a
transparent PNG the size of the video frame. Used by compose-hybrid.mjs to add
on-screen hook/claim text via ffmpeg's overlay filter (this ffmpeg build lacks
drawtext/libfreetype)."""
import argparse
from PIL import Image, ImageDraw, ImageFont

FONTS = [
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
]

p = argparse.ArgumentParser()
p.add_argument("--out", required=True)
p.add_argument("--w", type=int, required=True)
p.add_argument("--h", type=int, required=True)
p.add_argument("--fontsize", type=int, default=62)
p.add_argument("--textfile", required=True)
a = p.parse_args()

font = None
for f in FONTS:
    try:
        font = ImageFont.truetype(f, a.fontsize)
        break
    except Exception:
        continue
if font is None:
    raise SystemExit("no usable font")

text = open(a.textfile, encoding="utf-8").read().strip("\n")
lines = text.split("\n")

img = Image.new("RGBA", (a.w, a.h), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
line_h = int(a.fontsize * 1.28)
text_h = line_h * len(lines)
max_w = max(d.textlength(l, font=font) for l in lines)
pad = int(a.fontsize * 0.5)
box_w = max_w + pad * 2
box_h = text_h + pad * 2
box_x = (a.w - box_w) / 2
box_y = a.h * 0.10
d.rounded_rectangle([box_x, box_y, box_x + box_w, box_y + box_h], radius=22, fill=(0, 0, 0, 150))
y = box_y + pad
for l in lines:
    lw = d.textlength(l, font=font)
    d.text(((a.w - lw) / 2, y), l, font=font, fill=(255, 255, 255, 255))
    y += line_h
img.save(a.out)
print(f"wrote {a.out} ({a.w}x{a.h}, {len(lines)} lines)")
