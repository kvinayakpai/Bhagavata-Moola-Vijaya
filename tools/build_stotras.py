"""Build assets/stotras.js (the Stotras tab) from data/stotras.txt and, where written,
the English and Hindi meanings in data/stotra_en.jsonl and data/stotra_hi.jsonl ({k, m}).
Kannada meanings are the ones already in assets/mula.js.

Run: python3 tools/build_stotras.py
"""
import json, os
from build_concepts import load

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    keys = [r['k'] for r in load()[0]]
    stotras = []
    for line in open(os.path.join(ROOT, 'data', 'stotras.txt'), encoding='utf-8'):
        if line.startswith('#'):
            continue
        rng, en, kn, dev = line.rstrip('\n').split('|')
        chapter, verses = rng.rsplit('.', 1)
        a, b = map(int, verses.split('-'))
        ks = [f'{chapter}.{i}' for i in range(a, b + 1)]
        missing = [k for k in ks if k not in keys]
        if missing:
            raise SystemExit(f'{rng}: not in the book data: {missing}')
        stotras.append({'en': en, 'kn': kn, 'dev': dev, 'keys': ks})
    meanings = {}
    wanted = {k for s in stotras for k in s['keys']}
    for lang in ('en', 'hi'):
        path = os.path.join(ROOT, 'data', f'stotra_{lang}.jsonl')
        meanings[lang] = {}
        if os.path.exists(path):
            for line in open(path, encoding='utf-8'):
                d = json.loads(line)
                meanings[lang][d['k']] = d['m']
        print(lang, len(meanings[lang]), 'of', len(wanted), 'meanings')
    with open(os.path.join(ROOT, 'assets', 'stotras.js'), 'w', encoding='utf-8') as fh:
        fh.write('window.STOTRAS=' + json.dumps({'list': stotras, 'm': meanings}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(stotras), 'stotras;', sum(len(s['keys']) for s in stotras), 'slokas')


if __name__ == '__main__':
    main()
