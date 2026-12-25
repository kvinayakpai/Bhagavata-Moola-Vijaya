"""Build assets/gita.js (data for the Bridge and concept-map tabs).

Takes the concept list and verse text from a checkout of kvinayakpai/Bhagavadgita
and finds half-verses whose letters are the same in both books. Matching is purely
by letters: no meaning is compared.
Run: python3 tools/build_tabs.py <path-to-Bhagavadgita>
"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_site import to_kannada

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GITA = sys.argv[1]

# word beginnings (Devanagari) that count as an occurrence of each Gita concept
FORMS = {
 'bhagavanta':'भगव','paramatma':'परमात्म','purushottama':'पुरुषोत्तम','avatara':'अवतार','vibhuti':'विभूति',
 'maya':'माया','jiva':'जीव','atma':'आत्मा|आत्मन|आत्मान|आत्मनि|आत्मनः','panchabhoota':'पञ्चभूत|महाभूत',
 'prakriti_purusha':'प्रकृति','triguna':'त्रिगुण|गुणत्रय','karmayoga':'कर्मयोग','jnanayoga':'ज्ञानयोग',
 'bhaktiyoga':'भक्तियोग','dhyana':'ध्यान','sannyasa_tyaga':'सन्न्यास|संन्यास','manas':'मनस्|मनो|मनः|मनसा|मनसि',
 'buddhi':'बुद्धि|बुद्ध्','ahankara':'अहङ्कार|अहंकार','indriya':'इन्द्रिय','shraddha':'श्रद्ध','sharanagati':'शरणा|शरणं',
 'upasane':'उपास','yajna':'यज्ञ','tapas':'तपस्|तपो|तपः|तपसा','dana':'दान(?!व|्त)','svadharma':'स्वधर्म','satya':'सत्य(?!भाम|वती|व्रत|क|ाया|जित)',
 'kama':'काम','krodha':'क्रोध','lobha':'लोभ','moha':'मोह','avidya':'अविद्य','moksha':'मोक्ष','ananda':'आनन्द',
 'shanti':'शान्ति','sthitaprajna':'स्थितप्रज्ञ',
}

js = ("const d=new Function('window',require('fs').readFileSync(process.argv[1],'utf8')+';return {NODES,SHLOKAS,TIERS}')({});"
      "console.log(JSON.stringify(d))")
d = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(GITA, 'data.js')]))
concepts = []
for n in d['NODES']:
    if n['id'] not in FORMS: continue
    s = d['SHLOKAS'].get(n['id'])
    concepts.append({'id': n['id'], 'en': n['en'], 'kn': n['kn'], 'tier': n['tier'], 'dev': n['title'].get('dev', n['en']).split('—')[0].strip(),
                     'forms': FORMS[n['id']], 'bg': s and {'ref': s['ref'], 'dev': s['dev'], 'kn': s['kn'], 'iast': s['iast']}})

def norm(x):
    x = re.sub(r'[ಙಞಣನಮ]್(?=[ಕ-ಮ])', 'ಂ', x)
    return ''.join(c for c in x if '\u0c82' <= c <= '\u0ccd')

def halves(text):
    for p in re.split(r'[।॥|\n]+', text):
        if 'ಉವಾಚ' not in p and len(norm(p)) >= 14:
            yield p.strip(), norm(p)

# the Gita text the viewer shows (FULL_GITA in viewer-src.html)
src = open(os.path.join(GITA, 'viewer-src.html'), encoding='utf-8').read()
start = src.index('const FULL_GITA = {')
full = json.loads(subprocess.check_output(['node', '-e',
    "let s='';process.stdin.on('data',c=>s+=c).on('end',()=>console.log(JSON.stringify(new Function(s+';return FULL_GITA')())))"],
    input=src[start:src.index('\n};', start) + 3].encode()))
gita = {}
for ref, text in full.items():
    for raw, key in halves(to_kannada(text)):
        gita.setdefault(key, []).append(('BG ' + ref, raw))
shared, seen = [], set()
for f in ('mula_dev.jsonl', 'appendix_mula_dev.jsonl'):
    for line in open(os.path.join(ROOT, 'data', f), encoding='utf-8'):
        r = json.loads(line)
        for part in re.split(r'[।॥]+', r['t']):
            key = norm(to_kannada(part))
            for ref, raw in gita.get(key, []):
                if (r['k'], ref) not in seen:
                    seen.add((r['k'], ref)); shared.append({'k': r['k'], 'bg': ref, 'line': part.strip(), 'gita': raw})
with open(os.path.join(ROOT, 'assets', 'gita.js'), 'w', encoding='utf-8') as out:
    out.write('window.GITA=' + json.dumps({'concepts': concepts, 'shared': shared,
                                     'tiers': [{k: t[k] for k in ('id', 'en', 'kn')} for t in d['TIERS']]}, ensure_ascii=False) + ';\n')
print(len(concepts), 'concepts;', len(shared), 'shared half-lines')
