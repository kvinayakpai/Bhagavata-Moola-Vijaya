# Bhagavata Moola Vijaya

A verse-keyed digital edition and viewer of the Sanskrit mūla of the Śrīmad Bhāgavatam,
Vaiṣṇava recension, modelled on the Tatva Jalam viewer (`kvinayakpai/Bhagavadgita`).

**Status (2026-12-24): first draft complete, machine-checked, not yet read in full by a person.** The main text of all 12 Skandhas (book pages 1–881, 14,367 verses), the appendix and the Māhātmya (pages 882–909, 596 verses) are typed. The viewer (`index.html`, built by `tools/build_site.py` into `assets/mula.js`) shows them in Devanagari, Kannada script and Roman (IAST) letters, with a Kannada meaning for every verse and a word-by-word Kannada meaning. The meanings are machine-made, are not from the book, and have not been checked by a scholar; doubtful words are marked. The text has been compared with the errata list. The verses and footnotes of every page have been compared with a machine reading of the scans, and the words that differed were looked at in the scan; corrections are listed in `CORRECTIONS.md`. An error that the machine reading also made can remain. Page scans are in the repository for all book pages (1–909). See `PLAN.md` and `_state.txt`.

The concept map is built by `tools/build_concepts.py` from the typed ślokas and the subject list into `assets/concepts.js`, with its figures in `data/concept_research.md`. It counts word forms and co-occurrence only; the choice and grouping of concepts was made by AI.

The Bridge tab is built by `tools/build_bridge.py <path-to-Bhagavadgita>` into `assets/bridge.js`: half-verses of the two books that share 8 or more syllables, and the concept word forms counted in the Gita verses as well. Only letters are compared.

The Stotras tab lists the stutis and gītās of `data/stotras.txt` for chanting, built by `tools/build_stotras.py`. Its English and Hindi meanings (`data/stotra_en.jsonl`, `data/stotra_hi.jsonl`) are machine-made and unchecked, like the Kannada ones.

Chapter subjects shown in the viewer come from the book's printed विषयानुक्रमणिका (front matter pp. xx–xli), typed into `data/vishaya.txt` and built into `assets/vishaya.js` by `tools/build_vishaya.py`. They were typed from the scan by AI, compared once with the page images, and not proofread by a person.

## Source: one source of truth

The only source for this project is the printed book:

> *Śrīmadbhāgavatam — Vaiṣṇavapāṭhaḥ (The Vaiṣṇava Recension)*, edited by P.S. Śeṣagiri Ācārya.
> Published by Śrī Pejāvara Adhokṣaja Maṭha, Udupi, and Pūrṇaprajña Saṃśodhana Mandiram, Bengaluru.
> Fourth edition, 2012. xliv + 910 pages. © Pūrṇaprajña Saṃśodhana Mandiram, Bangalore.

## Source-only rule

- Nothing is added from general knowledge, the internet, or memory.
- No other edition, recension, commentator or tradition is brought in, even to fill a gap.
- Printed spellings are kept as printed. Corrections come only from the book's own errata list
  (śuddhipatra), and every change is logged in `CORRECTIONS.md` with the page and the exact wording.
- Where a page cannot be read with certainty, the verse is marked as unverified in the state file.
  No placeholder text is ever written into the content files.
- Completeness is under-claimed: a verse is "verified" only after it has been checked against the page image.

## Rights

The edited text, footnotes and scans are © Pūrṇaprajña Saṃśodhana Mandiram. The owner of this project chose
on 2026-12-12 to publish the digitized text and page images in this public repository as each batch is done.

## Sanskrit, Hindi and English meanings
The देव, हिन्दी and English modes show machine-made meanings and word-by-word meanings
(written by AI from the Sanskrit and the machine-made Kannada; not from the book, not checked
by a scholar). They are added Skandha by Skandha; where not yet written, the Kannada is shown
and labelled. Data: `data/{sa,hi,en}_meaning.jsonl`; build: `python3 tools/build_meanings.py`;
batches and checks: `tools/meaning_batches.py`; points to check: `data/meaning_review.md`.
