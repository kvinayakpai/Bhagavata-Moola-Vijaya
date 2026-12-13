import json,re,sys
rows=[json.loads(l) for l in open('data/mula_dev.jsonl')]
D='०१२३४५६७८९'
def num(s): return int(''.join(str(D.index(c)) for c in s))
prev=None;bad=0
for r in rows:
    if r.get('pg',0)<163: prev=r['k'];continue
    k=r['k'];p=k.split('.')
    if r.get('head') or r.get('colophon'): prev=k;continue
    m=re.search(r'॥ ([०-९]+(?:-[०-९]+)?) ॥\s*$',r['t'])
    if m:
        if '-'.join(str(num(x)) for x in m.group(1).split('-'))!=p[-1] and not re.search(r'number printed [०-९]+; numbered '+p[-1]+' by sequence',r.get('flag','')): print('NUMMISMATCH',k);bad+=1
    elif 'no verse number printed' not in r.get('flag',''): print('NOEND',k);bad+=1
    lo=lambda x:x.split('-')[0]; hi=lambda x:x.split('-')[-1]
    if prev and prev.split('.')[:-1]==p[:-1] and hi(prev.split('.')[-1]).isdigit() and lo(p[-1]).isdigit() and int(lo(p[-1]))!=int(hi(prev.split('.')[-1]))+1: print('GAP',prev,k);bad+=1
    prev=k
print('bad',bad)
