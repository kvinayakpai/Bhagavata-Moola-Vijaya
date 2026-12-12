"""Build assets/mula.js for the viewer from data/mula_dev.jsonl.

Kannada script is a mechanical Devanagari -> Kannada letter mapping (no change of
wording, no meaning). Every row keeps its Devanagari text as typed from the book.
Run: python3 tools/build_site.py
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'mula_dev.jsonl')
OUT = os.path.join(ROOT, 'assets', 'mula.js')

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
    rows = [json.loads(l) for l in open(SRC, encoding='utf-8')]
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
        out.append(o)
    last = rows[-1]
    meta = {'rows': len(rows), 'last_key': last['k'], 'last_page': last['pg'], 'book_pages': 909}
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write('window.MULA_META=' + json.dumps(meta, ensure_ascii=False) + ';\n')
        f.write('window.MULA=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(OUT, len(out), 'rows; last', last['k'], 'page', last['pg'])

if __name__ == '__main__':
    main()
