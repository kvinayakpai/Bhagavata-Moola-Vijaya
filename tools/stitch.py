"""Stitch the two close-up halves of one book page into pages/page_NNNN.jpg.

Usage: python3 tools/stitch.py BOOKPAGE top.png bottom.png
The halves are viewer close-ups of CSS regions y=120..340 (top) and y=335..575 (bottom);
the 5 px overlap is cut from the bottom half before stacking.
"""
import sys
from PIL import Image
pg, top, bot = int(sys.argv[1]), sys.argv[2], sys.argv[3]
a = Image.open(top).convert('L'); b = Image.open(bot).convert('L')
sb = b.width / 346.0                      # px per CSS px in bottom half
b = b.crop((0, round(5 * sb), b.width, b.height))
w = min(a.width, b.width)
a = a.resize((w, round(a.height * w / a.width)))
b = b.resize((w, round(b.height * w / b.width)))
out = Image.new('L', (w, a.height + b.height), 255)
out.paste(a, (0, 0)); out.paste(b, (0, a.height))
out.save(f'pages/page_{pg:04d}.jpg', quality=70, optimize=True)
print(f'pages/page_{pg:04d}.jpg', out.size)
