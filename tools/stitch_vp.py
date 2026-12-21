"""Stitch two full-viewport captures of one book page (viewer at 150%) into pages/page_NNNN.jpg.

Usage: python3 tools/stitch_vp.py BOOKPAGE top.png bottom.png
top.png: viewer jumped to the page (page top at viewport y=75).
bottom.png: same page scrolled down so the page's lower part shows, overlapping the top capture.
The page column is x=107..1225. The overlap is found by matching row-darkness profiles.
"""
import sys
import numpy as np
from PIL import Image
pg, top, bot = int(sys.argv[1]), sys.argv[2], sys.argv[3]
import os
X0, X1, Y0 = int(os.environ.get('X0',107)), int(os.environ.get('X1',1225)), 75
a = np.asarray(Image.open(top).convert('L'), dtype=np.float32)[Y0:, X0:X1]
b = np.asarray(Image.open(bot).convert('L'), dtype=np.float32)[Y0:, X0:X1]
# trim the bottom capture where the page ends (dark viewer background below it)
rows_b = b[:, 2:30].mean(axis=1)   # page's blank left margin; dark once the page ends
end = len(rows_b)
for i in range(len(rows_b)):
    if rows_b[i] < 100:
        end = i; break
b = b[:end]
# find shift s such that b[0:h] == a[s:s+h]
h = int(os.environ.get('H',40))
best, bs = None, None
for s in range(int(os.environ.get('MINS',0)), a.shape[0] - h):
    d = np.abs(a[s:s+h] - b[:h]).mean()
    if best is None or d < best:
        best, bs = d, s
assert best < float(os.environ.get('TOL',3.0)), f'no good overlap (diff {best:.2f})'
out = np.vstack([a[:bs], b]).astype(np.uint8)
assert out.shape[0] > 1400, f'stitched page too short ({out.shape[0]} px)'
Image.fromarray(out).save(f'pages/page_{pg:04d}.jpg', quality=70, optimize=True)
print(f'pages/page_{pg:04d}.jpg', out.shape[::-1], 'shift', bs, 'diff', round(float(best), 2))
