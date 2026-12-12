# Notes for later sessions

- Source-only rule in README is binding. Never bring in another edition or commentary.
- Book page n = PDF page n + 44. Errata list is at the end of the front matter (ends PDF p.44 = xliv).
- PDF has no text layer. Read page images; re-check at higher zoom before any change to scripture text.
- Footnote marks are superscript numerals in the verse line; the footnotes give manuscript variants. Keep them.
- Owner chose (2026-12-12) to publish typed text and page images in this public repo batch by batch.
- From book page 124, page images are made with the Drive viewer at 150%: one capture at the page top, one after PageDown and two ArrowUp, joined by tools/stitch_vp.py (1118x1566). Pages up to 123 used the older 50% method (tools/stitch.py).
- Typing the same page number the viewer already shows does not scroll to that page's top; go from a different page.
- Row field `post`: a half-line printed on its own line after the verse number (first use 4.23.33, book p.227); keep it out of `t` so `t` still ends with the number.
