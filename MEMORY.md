# Notes for later sessions

- Source-only rule in README is binding. Never bring in another edition or commentary.
- Book page n = PDF page n + 44. Errata list is at the end of the front matter (ends PDF p.44 = xliv).
- PDF has no text layer. Read page images; re-check at higher zoom before any change to scripture text.
- Footnote marks are superscript numerals in the verse line; the footnotes give manuscript variants. Keep them.
- Owner chose (2026-12-12) to publish typed text and page images in this public repo batch by batch.
- From book page 124, page images are made with the Drive viewer at 150%: one capture at the page top, one after PageDown and two ArrowUp, joined by tools/stitch_vp.py (1118x1566). Pages up to 123 used the older 50% method (tools/stitch.py).
- Typing the same page number the viewer already shows does not scroll to that page's top; go from a different page.
- Row field `post`: a half-line printed on its own line after the verse number (first use 4.23.33, book p.227); keep it out of `t` so `t` still ends with the number.
- From Skandha 5 the book prints prose passages as numbered verses. A prose line-end hyphen is layout only; the word is joined. Two verses printed under one number (e.g. ॥ २०-२१ ॥ at 5.1, book p.253) are one row keyed 5.1.20-21.
- A verse that runs over a page break: pg = page where it starts, pg2 = page where it ends; its footnotes from both pages go in its fn list. First case 5.1.23 (book pp.253-254; footnote 6 is printed on p.253).
- Kannada meanings (Dec 13, Vinayak: "Need kannada meanings also"): data/kn_meaning.jsonl, one row per key {k, m, note?}; machine-made, labelled so on the site; sample 1.1.1-23 done; rest after typing. Disputed words are left untranslated with a note.
- Dec 13: from book page 318 (6.1.18) to 385 the footnote marks were left out of `t` by mistake (175 rows on 55 pages). Pages 386 on have them again. Repaired Dec 13 from the saved scans (tools-free script /tmp/rep.py; list of every repair kept in the task notes). The ³ in 1.9.46 (कुडुम्ब³) is a correct mark, not a stray.
