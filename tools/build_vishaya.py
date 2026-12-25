"""Build assets/vishaya.js from data/vishaya.txt, the book's printed subject list (विषयानुक्रमणिका).

Run: python3 tools/build_vishaya.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}
for line in open(os.path.join(ROOT, 'data', 'vishaya.txt'), encoding='utf-8'):
    if line.startswith('#'):
        continue
    s, a, _, text = line.rstrip('\n').split('|')
    out[f'{s}.{a}'] = text
with open(os.path.join(ROOT, 'assets', 'vishaya.js'), 'w', encoding='utf-8') as f:
    f.write('window.VISHAYA=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'chapters')
