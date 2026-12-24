"""Build assets/mula.js for the viewer from data/mula_dev.jsonl.

Kannada script is a mechanical Devanagari -> Kannada letter mapping (no change of
wording, no meaning). Every row keeps its Devanagari text as typed from the book.
Kannada meanings (data/kn_meaning.jsonl) are machine-made, not from the book and
not checked; the viewer labels them so.
Run: python3 tools/build_site.py
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'mula_dev.jsonl')
OUT = os.path.join(ROOT, 'assets', 'mula.js')
MEAN = os.path.join(ROOT, 'data', 'kn_meaning.jsonl')
WORDS = os.path.join(ROOT, 'data', 'kn_words.jsonl')  # word-by-word Kannada, machine-made
# appendix (keys P.*) and Māhātmya (keys M.*), book pages 882-909
ASRC = os.path.join(ROOT, 'data', 'appendix_mula_dev.jsonl')
AMEAN = os.path.join(ROOT, 'data', 'appendix_kn_meaning.jsonl')
AWORDS = os.path.join(ROOT, 'data', 'appendix_kn_words.jsonl')

SPECIAL = {'ॐ': 'ಓಂ', '।': '।', '॥': '॥'}

def to_kannada(s):
    out = []
    for ch in s:
        o = ord(ch)
        if ch in SPECIAL:
            out.append(SPECIAL[ch])
        elif 0x0900 <= o <= 0x097F:
            k = chr(o - 0x0900 + 0x0C80)
            out.append(k)
        else:
            out.append(ch)
    return ''.join(out)

def check(s):
    """Every Devanagari letter in the data must have an assigned Kannada code point."""
    import unicodedata
    for ch in to_kannada(s):
        if 0x0C80 <= ord(ch) <= 0x0CFF:
            try:
                unicodedata.name(ch)
            except ValueError:
                sys.exit(f'no Kannada letter for {ch!r} (U+{ord(ch):04X}) in: {s}')

ROMAN_SKANDHA = None

def main():
    main_rows = [json.loads(l) for l in open(SRC, encoding='utf-8')]
    rows = main_rows + [json.loads(l) for l in open(ASRC, encoding='utf-8')]
    mean = {}
    for f in (MEAN, AMEAN):
        if os.path.exists(f):
            for l in open(f, encoding='utf-8'):
                if l.strip():
                    m = json.loads(l); mean[m['k']] = m
    keys = {r['k'] for r in rows}
    for k in mean:
        if k not in keys:
            sys.exit(f'meaning for unknown key {k}')
    words = {}
    for f in (WORDS, AWORDS):
        if os.path.exists(f):
            for l in open(f, encoding='utf-8'):
                if l.strip():
                    m = json.loads(l); words[m['k']] = m['w']
    for k in words:
        if k not in keys:
            sys.exit(f'words for unknown key {k}')
    out = []
    for r in rows:
        o = {'k': r['k'], 'pg': r['pg'], 't': r['t']}
        for f in ('head', 'sp', 'colophon', 'post', 'pg_end', 'flag'):
            if r.get(f):
                o[f] = r[f]
        if r.get('fn'):
            o['fn'] = [{'n': str(x['n']), 't': x['t']} for x in r['fn']]
        kn = {}
        for f in ('t', 'head', 'sp', 'colophon', 'post'):
            if r.get(f):
                check(r[f]); kn[f] = to_kannada(r[f])
        if r.get('fn'):
            kn['fn'] = [to_kannada(x['t']) for x in r['fn']]
        o['kn'] = kn
        if r['k'] in mean:
            o['mkn'] = mean[r['k']]['m']
            if mean[r['k']].get('note'):
                o['mkn_note'] = mean[r['k']]['note']
        if r['k'] in words:
            o['w'] = words[r['k']]
        out.append(o)
    last = rows[-1]
    meta = {'rows': len(main_rows), 'extra': len(rows) - len(main_rows), 'last_key': last['k'], 'last_page': last['pg'], 'book_pages': 909, 'meanings': len(mean), 'words': len(words)}
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('window.MULA_META=' + json.dumps(meta, ensure_ascii=False) + ';\n')
        f.write('window.MULA=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(OUT, len(out), 'rows; last', last['k'], 'page', last['pg'])

if __name__ == '__main__':
    main()
