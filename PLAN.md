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
data/mula_dev.jsonl             main text, one verse per line: k (key), pg (book page), t (text), sp (speaker),
                                fn (footnotes), colophon, head, flag (print notes)
data/kn_meaning.jsonl           Kannada meaning and note for each verse (machine-made)
data/kn_words.jsonl             word-by-word Kannada meanings (machine-made)
data/appendix_*.jsonl           the same three files for the appendix (P.*) and the Māhātmya (M.*)
pages/page_NNNN.jpg             page scans, book pages 1-909
review/Doubtful verses.xlsx     what a reader still has to confirm or decide
CORRECTIONS.md                  every change to the typed text, with the page
_state.txt                      where the work stands
MEMORY.md                       notes for later sessions
tools/                          build_site.py (builds assets/mula.js), check_numbering.py and helpers
index.html, assets/             the site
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
4. **Other scripts (done 2026-12-24).** Kannada script and IAST are generated in the viewer from the typed Devanāgarī by a tested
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

1. **Publishing.** Decided 2026-12-12 by the owner: push typed text and page images to this public repository
   as each batch is done.
2. **Meanings.** Whether to add English, Hindi or Kannada meanings at all, given that the book has none.
3. **Konkani.** Per the playbook, only after a 10–20 verse pilot reviewed by a native speaker, dialect chosen first.
4. **Review.** Who reviews the Sanskrit text against the book before it is called final.

## 7. Correction plan (2026-12-23)

Written after the review of 2026-12-22. The whole book is typed; it is a first draft. Owner's order: meanings first.

1. **Thin Kannada meanings, from book page 623.** The yardstick is length of meaning ÷ length of verse; pages 1–622
   average about 1.3. Tier A: under 0.9 (407 verses). Tier B: 0.9–1.05 (about 1,390). Tier C: read the rest and fix
   only what is incomplete. Rules: every word of the verse is covered; words not in the verse go in brackets; doubtful
   construal is said in `note`; nothing from any commentary or other edition.
2. **Two known typing errors:** 3.9.5 (वरार्हाः) and 10.74.43 (उद्बुद्ध), text and meaning.
3. **Page scans and footnotes from book page 623** added to the repository, like pages 1–622.
4. **Errata** (śuddhipatra, end of the front matter) applied; each change logged in `CORRECTIONS.md`.
5. **Proofreading** of every page against its scan, starting from page 623, with doubtful readings flagged.
6. **README updated; appendix and Māhātmya shown on the site.**

Added 2026-12-23 at the owner's word: word-by-word Kannada meanings (`data/kn_words.jsonl`), skandha by skandha from Skandha 1.


Added 2026-12-24: sweep for what can be settled without a reader. Letters were compared again with clear examples in
the same type; meanings that followed a word the book does not print were rewritten to follow the printed word; where the
book prints ऽ, the word division it gives is used. What is left is in `review/Doubtful verses.xlsx`.
