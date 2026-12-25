"""Build assets/meanings/: machine-made Sanskrit, Hindi and English meanings, one file
per language and Skandha so that only the one being read is downloaded.
Run: python3 tools/build_meanings.py
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = f'{ROOT}/assets/meanings'
rows = lambda p: [json.loads(l) for l in open(p, encoding='utf-8') if l.strip()] if os.path.exists(p) else []
os.makedirs(OUT, exist_ok=True)
files = {}
for lang in ('sa', 'hi', 'en'):
    # the stotra pages already have Hindi and English meanings: keep one wording per sloka
    stotra = {r['k']: r for r in rows(f'{ROOT}/data/stotra_{lang}.jsonl')}
    by = {}
    for r in rows(f'{ROOT}/data/{lang}_meaning.jsonl'):
        o = {x: r[x] for x in ('m', 'w', 'note') if r.get(x)}
        if r['k'] in stotra: o['m'] = stotra[r['k']]['m']
        by.setdefault(r['k'].split('.')[0], {})[r['k']] = o
    for sk, d in by.items():
        with open(f'{OUT}/{lang}-{sk}.js', 'w', encoding='utf-8') as f:
            f.write(f'window.BMV.gotMeanings("{lang}","{sk}",' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ');\n')
    files[lang] = sorted(by)
    print(lang, sum(map(len, by.values())), 'slokas')
with open(f'{OUT}/index.js', 'w', encoding='utf-8') as f:
    f.write('window.MEANING_FILES=' + json.dumps(files) + ';\n')
