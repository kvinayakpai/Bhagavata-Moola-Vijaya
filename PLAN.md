# Plan — Bhagavata Moola Vijaya

Written 2026-12-12, after a survey of the source PDF and of the Tatva Jalam repo. Method: the Tatvajalam
Replication Playbook (one source of truth, digitize from page images, verified source file first, then the rest).

## 1. What the source is

| Item | Finding |
|---|---|
| File | `bhagavata moolah vijaya.pdf` on Google Drive, 81 MB, 953 PDF pages |
| Text layer | None. Pure page scans, so every page is read from its image |
| Front matter | PDF pp. 1–44 (roman i–xliv): title, copyright, introductions (Sanskrit and English), contents (viṣayānukramaṇikā), errata (śuddhipatra) |
| Main text | PDF pp. 45–953 = book pp. 1–910. **Book page n = PDF page n + 44** |
| Language and script | Sanskrit, Devanāgarī |
| Content | Mūla ślokas only, with speaker lines (e.g. ऋषय ऊचुः), adhyāya colophons, and numbered footnotes giving variant readings (pāṭhāntara) from the palm-leaf manuscripts. No commentary, no translation |
| Structure | 12 skandhas → adhyāyas → numbered ślokas. Page 1 carries 1.1.1–1.1.12 |

## 2. Verse keying

`skandha.adhyāya.śloka`, e.g. `1.1.1`. Ślokas are numbered exactly as printed. Where the book prints a
half-verse or a prose passage under one number, it stays under that number. Extra keys:

- `1.1.0` style keys are not used. Speaker lines are stored as a `speaker` field on the śloka they introduce.
- Colophons are stored per adhyāya (`colophon` in the chapter record).
- Footnotes are stored on the śloka whose text carries the footnote mark, with the printed number.

## 3. File layout

```
data/mula_dev.js        window.BMV_MULA = { "1.1.1": {"t": "...", "sp": "...", "pg": 1}, ... }  one key per line
data/notes_dev.js       window.BMV_NOTES = { "1.1.2": [{"n":1, "t":"शुभदम् (...)"}], ... }  footnotes as printed
data/chapters.js        skandha/adhyāya list with titles from the contents pages, colophons, page ranges
data/pagemap.json       book page → first and last key on it
pages/page_NNNN.jpg     page images (held privately until the rights decision; see README)
CORRECTIONS.md          every change from the errata list or any override, with date and exact wording
_state.txt              where digitization stands: last page done, last key, open questions
MEMORY.md               notes for later sessions
tools/                  checkers and builders (numbering continuity, stray characters, duplicates, bundle checks)
viewer-src.html → viewer.html   built the same way as Tatva Jalam (single self-contained file)
```

## 4. Phases

1. **Digitize the mūla.** Read each page image at high zoom, type the ślokas, speaker lines, colophons and
   footnotes into `data/`. Batches of about 5 pages; save after each batch. A numbering check runs after every
   batch (no gaps, no repeats, adhyāya ends match the colophon).
2. **Apply the errata.** Work through the śuddhipatra (book page, line, wrong, right) and log each change in
   `CORRECTIONS.md`.
3. **Verify.** A second, separate pass compares every śloka with its page image, line by line. Only then is a
   verse marked verified. Audits: stray characters, Latin letters inside Devanāgarī, duplicate verses, verses
   leaking across keys.
4. **Other scripts.** Kannada script and IAST are generated from the verified Devanāgarī by a tested
   transliteration tool. This is script conversion, not translation.
5. **Meanings (needs a decision).** The book has no translation or commentary. Any English, Hindi or Kannada
   meaning would be newly composed, with nothing in the source to check it against. Not started until decided.
6. **Ontology (optional, later).** Only after the whole text is read, and only concepts anchored to a specific verse.
7. **Viewer and checks.** Build `viewer.html` from `viewer-src.html`; check that the file ends with `</html>`
   with balanced script tags; native review before anything is called final.

## 5. Size and pace

910 text pages. At roughly 12–20 ślokas a page the mūla is in the order of 14,000–18,000 ślokas, so phase 1
alone runs to many sessions. Progress is tracked by page in `_state.txt`.

## 6. Decisions for the project owner

1. **Publishing.** This repository is public and the edition is copyrighted. Until decided, digitized text and
   page images are kept out of this repository.
2. **Meanings.** Whether to add English, Hindi or Kannada meanings at all, given that the book has none.
3. **Konkani.** Per the playbook, only after a 10–20 verse pilot reviewed by a native speaker, dialect chosen first.
4. **Review.** Who reviews the Sanskrit text against the book before it is called final.
