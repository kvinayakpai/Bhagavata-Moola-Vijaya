"""Build assets/bridge.js (the Bridge tab): shared wording and shared concepts of this book and the Gita.

Wording: a run of 8 or more syllables whose letters are the same in a half-verse here and
a half-verse of the Gita (spaces, avagraha and footnote marks ignored, a nasal before its
own class of consonant read as anusvara). Concepts: the word forms of build_concepts.py,
counted in the Gita verses as well. No meaning is compared and no commentary is used.

Run: python3 tools/build_bridge.py <path-to-Bhagavadgita>
"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_concepts import CONCEPTS, load

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN = 8
AKSHARA = re.compile(r'(?:[क-हळ]्)*(?:[क-हळ](?:[ा-ौ्])?|[अ-औ])[ंः]?')


def syllables(line):
    """[(normalised syllable, start, end)] with positions in the printed line."""
    chars = [(c, i) for i, c in enumerate(line) if '\u0902' <= c <= '\u094d' and c not in '\u093c\u093d']
    s = ''.join(c for c, _ in chars)
    for m in reversed(list(re.finditer(r'[ङञणनम]्(?=[क-म])', s))):
        chars[m.start():m.end()] = [('ं', chars[m.start()][1])]
        s = s[:m.start()] + 'ं' + s[m.end():]
    out = []
    for m in AKSHARA.finditer(s):
        out.append((m.group(), chars[m.start()][1], chars[m.end() - 1][1] + 1))
    return out


def halves(text):
    for p in re.split(r'[।॥|\n]+', text):
        p = p.strip()
        if p and 'उवाच' not in p:
            yield p, syllables(p)


def common(a, b):
    """Longest run of the same syllables: (length, start in a, start in b)."""
    best, prev = (0, 0, 0), {}
    for i, x in enumerate(a):
        cur = {}
        for j, y in enumerate(b):
            if x[0] == y[0]:
                cur[j] = prev.get(j - 1, 0) + 1
                if cur[j] > best[0]:
                    best = (cur[j], i - cur[j] + 1, j - cur[j] + 1)
        prev = cur
    return best


def cut(line, syl, i, n):
    start, end = syl[i][1], syl[i + n - 1][2]
    return [line[:start], line[start:end], line[end:]]


def main():
    src = open(os.path.join(sys.argv[1], 'viewer-src.html'), encoding='utf-8').read()
    s = src.index('const FULL_GITA = {')
    gita = json.loads(subprocess.check_output(['node', '-e',
        "let s='';process.stdin.on('data',c=>s+=c).on('end',()=>console.log(JSON.stringify(new Function(s+';return FULL_GITA')())))"],
        input=src[s:src.index('\n};', s) + 3].encode()))

    index, lines = {}, []
    for ref, text in gita.items():
        for line, syl in halves(text):
            for i in range(len(syl) - MIN + 1):
                index.setdefault(tuple(x[0] for x in syl[i:i + MIN]), set()).add(len(lines))
            lines.append((ref, line, syl))

    runs = {}
    for r in load()[0]:
        for line, syl in halves(r['t']):
            near = set()
            for i in range(len(syl) - MIN + 1):
                near |= index.get(tuple(x[0] for x in syl[i:i + MIN]), set())
            for g in sorted(near):
                ref, gline, gsyl = lines[g]
                n, i, j = common(syl, gsyl)
                if (r['k'], ref) not in runs or n > runs[(r['k'], ref)]['n']:
                    runs[(r['k'], ref)] = {'k': r['k'], 'bg': ref, 'n': n, 'full': int(n == len(syl) == len(gsyl)),
                                           'a': cut(line, syl, i, n), 'b': cut(gline, gsyl, j, n)}

    keys = {}
    for cid, _, _, _, _, head, anywhere in CONCEPTS:
        h, a = re.compile('^(?:' + head + ')'), re.compile(anywhere) if anywhere else None
        keys[cid] = [ref for ref, text in gita.items()
                     if any(h.match(w) or (a and a.search(w))
                            for w in (re.sub(r'^[ऽ\'"(]+', '', w) for w in text.split()))]

    out = {'gita': gita, 'keys': keys, 'runs': sorted(runs.values(), key=lambda x: (-x['full'], -x['n']))}
    with open(os.path.join(ROOT, 'assets', 'bridge.js'), 'w', encoding='utf-8') as fh:
        fh.write('window.BRIDGE=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    r = out['runs']
    print(len(gita), 'gita verses;', len(r), 'pairs;', sum(x['full'] for x in r), 'same half-verse;',
          len({x['k'] for x in r}), 'slokas here;', len({x['bg'] for x in r}), 'gita verses;',
          sum(1 for v in keys.values() if v), 'concepts found in the gita')
    for x in r[:8] + r[-8:]:
        print(x['n'], x['k'], x['bg'], '|', x['a'], '|', x['b'])


if __name__ == '__main__':
    main()
