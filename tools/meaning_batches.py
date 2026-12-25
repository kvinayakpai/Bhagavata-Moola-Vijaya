"""Batches for the machine-made Sanskrit, Hindi and English meanings.

  python3 tools/meaning_batches.py export <skandha> <dir>   write <dir>/<skandha>-NN.jsonl inputs
  python3 tools/meaning_batches.py check <input> <outdir>   check the three outputs of one input
  python3 tools/meaning_batches.py merge <indir> <outdir>   add checked outputs to data/{sa,hi,en}_meaning.jsonl
"""
import glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ('sa', 'hi', 'en')
rows = lambda p: [json.loads(l) for l in open(p, encoding='utf-8') if l.strip()]

def source():
    out = []
    for pre in ('', 'appendix_'):
        m = {r['k']: r for r in rows(f'{ROOT}/data/{pre}kn_meaning.jsonl')}
        w = {r['k']: r for r in rows(f'{ROOT}/data/{pre}kn_words.jsonl')}
        for r in rows(f'{ROOT}/data/{pre}mula_dev.jsonl'):
            k = r['k']
            o = {'k': k}
            if r.get('sp'): o['speaker'] = r['sp']
            o['text'] = r['t']
            o['words'] = [p for p in w.get(k, {}).get('w', [])]
            if k in m:
                o['kn_meaning'] = m[k]['m']
                if m[k].get('note'): o['kn_note'] = m[k]['note']
            out.append(o)
    return out

def export(sk, d, size=40):
    part = [r for r in source() if r['k'].split('.')[0] == sk]
    os.makedirs(d, exist_ok=True)
    n = max(1, round(len(part) / size))
    for i in range(n):
        chunk = part[i * len(part) // n:(i + 1) * len(part) // n]
        with open(f'{d}/{int(sk) if sk.isdigit() else sk:0>2}-{i:02}.jsonl', 'w', encoding='utf-8') as f:
            f.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in chunk)
    print(sk, len(part), 'slokas,', n, 'batches')

def check(inp, outdir):
    bad = []
    src = rows(inp)
    name = os.path.basename(inp)[:-6]
    for lang in LANGS:
        p = f'{outdir}/{name}.{lang}.jsonl'
        if not os.path.exists(p): bad.append(f'{p}: missing'); continue
        try: out = {r['k']: r for r in rows(p)}
        except Exception as e: bad.append(f'{p}: {e}'); continue
        for s in src:
            o = out.get(s['k'])
            if not o: bad.append(f'{lang} {s["k"]}: missing'); continue
            if ('kn_meaning' in s) and not o.get('m', '').strip(): bad.append(f'{lang} {s["k"]}: no meaning')
            g = o.get('w', [])
            if len(g) != len(s['words']) or not all(isinstance(x, str) and x.strip() for x in g):
                bad.append(f'{lang} {s["k"]}: {len(g)} glosses for {len(s["words"])} words')
            if ('kn_note' in s) != bool(o.get('note')): bad.append(f'{lang} {s["k"]}: note mismatch')
            t = json.dumps(o, ensure_ascii=False)
            if re.search('[\u0c80-\u0cff]', t): bad.append(f'{lang} {s["k"]}: Kannada letters')
            letters = o.get('m', '') + ' '.join(map(str, g))
            dev, lat = len(re.findall('[\u0900-\u097f]', letters)), len(re.findall('[A-Za-z]', letters))
            if lang == 'en' and dev > lat * .15: bad.append(f'{lang} {s["k"]}: too much Devanagari')
            if lang != 'en' and lat > dev * .05 + 3: bad.append(f'{lang} {s["k"]}: Latin letters')
        if set(out) - {s['k'] for s in src}: bad.append(f'{lang} {name}: unknown keys')
    return bad

def merge(indir, outdir):
    order = {r['k']: i for i, r in enumerate(source())}
    for lang in LANGS:
        path = f'{ROOT}/data/{lang}_meaning.jsonl'
        have = {r['k']: r for r in rows(path)} if os.path.exists(path) else {}
        for inp in sorted(glob.glob(f'{indir}/*.jsonl')):
            if check(inp, outdir): continue
            for r in rows(f'{outdir}/{os.path.basename(inp)[:-6]}.{lang}.jsonl'):
                have[r['k']] = {x: r[x] for x in ('k', 'm', 'w', 'note') if r.get(x)}
        with open(path, 'w', encoding='utf-8') as f:
            f.writelines(json.dumps(have[k], ensure_ascii=False) + '\n' for k in sorted(have, key=order.get))
        print(lang, len(have))

if __name__ == '__main__':
    cmd, a, b = sys.argv[1:4]
    if cmd == 'export': export(a, b)
    elif cmd == 'check':
        bad = check(a, b); print('\n'.join(bad[:40]) or 'OK'); sys.exit(bool(bad))
    else: merge(a, b)
