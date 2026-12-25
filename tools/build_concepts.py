"""Build assets/concepts.js (the concept map) and data/concept_research.md from the book alone.

A concept is counted in a sloka when one of its Sanskrit word forms occurs in the typed text.
Two concepts are linked when they occur in the same sloka far more often than their
separate frequencies would give by chance. No meaning is interpreted, and no commentary or
outside source is used. The choice of concepts and their grouping was made by AI (Claude).

Run: python3 tools/build_concepts.py
"""
import json, math, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

GROUPS = [('para', 'परतत्त्वम्', 'The Lord', 'ಪರತತ್ವ'), ('cosmos', 'सृष्टिः', 'Creation and cosmos', 'ಸೃಷ್ಟಿ'),
          ('self', 'जीवः', 'The self', 'ಜೀವ'), ('sadhana', 'साधनम्', 'Means', 'ಸಾಧನ'),
          ('dharma', 'धर्मः', 'Conduct', 'ಧರ್ಮ'), ('dosha', 'दोषाः', 'Bonds and faults', 'ದೋಷ ಮತ್ತು ಬಂಧನ'),
          ('phala', 'फलम्', 'Ends', 'ಫಲ')]

# id, group, Devanagari, English, Kannada, forms at the start of a word, forms anywhere in a word
CONCEPTS = [
 ('bhagavanta', 'para', 'भगवान्', 'Bhagavan', 'ಭಗವಂತ',
  'भगव', 'भगव'),
 ('brahman', 'para', 'ब्रह्म', 'Brahman', 'ಬ್ರಹ್ಮ',
  'ब्रह्म(?!ण|ा|णा|र्षि|चर्|चार)|ब्रह्मणो|ब्रह्मणि', ''),
 ('paramatma', 'para', 'परमात्मा', 'Paramatman', 'ಪರಮಾತ್ಮ',
  'परमात्म', 'परमात्म'),
 ('purushottama', 'para', 'पुरुषोत्तमः', 'Purushottama', 'ಪುರುಷೋತ್ತಮ',
  'पुरुषोत्तम', 'पुरुषोत्तम'),
 ('ishvara', 'para', 'ईश्वरः', 'Ishvara', 'ಈಶ್ವರ',
  'ईश्वर|ईशस्य|अधीश', '(?:ई|े)श्वर'),
 ('avatara', 'para', 'अवतारः', 'Avatara', 'ಅವತಾರ',
  'अवतार|अवतीर्ण', '(?:अ|ा)वतार|(?:अ|ा)वतीर्ण'),
 ('maya', 'para', 'माया', 'Maya', 'ಮಾಯೆ',
  'माया|मायया|माययै|माययेत|माययेद|माययैव', 'माया|मायया|माययै|माययेत|माययेद|माययैव'),
 ('shakti', 'para', 'शक्तिः', 'Shakti', 'ಶಕ್ತಿ',
  'शक्ति|शक्त्य', 'शक्ति'),
 ('lila', 'para', 'लीला', 'Lila', 'ಲೀಲೆ',
  'लीला|लीलया|लीलयैव|लीलयेव', 'लीला|लीलया|लीलयैव|लीलयेव'),
 ('srishti', 'cosmos', 'सृष्टिः', 'Creation', 'ಸೃಷ್ಟಿ',
  'सृष्टि|सर्ग|ससर्ज|सृज', ''),
 ('sthiti', 'cosmos', 'स्थितिः', 'Sustenance', 'ಸ್ಥಿತಿ',
  'स्थिति(?!त)|स्थित्य', ''),
 ('pralaya', 'cosmos', 'प्रलयः', 'Dissolution', 'ಪ್ರಳಯ',
  'प्रलय|प्रळय|लयं|लयः|संहार', ''),
 ('kala', 'cosmos', 'कालः', 'Time', 'ಕಾಲ',
  'काल(?!िय|िन्द|ाय|क|नेम|ेय)', ''),
 ('prakriti', 'cosmos', 'प्रकृतिः', 'Prakriti', 'ಪ್ರಕೃತಿ',
  'प्रकृति|प्रकृत्य|प्रधान', 'प्रकृति'),
 ('purusha', 'cosmos', 'पुरुषः', 'Purusha', 'ಪುರುಷ',
  'पुरुष(?!ोत्तम|र्षभ)', ''),
 ('guna', 'cosmos', 'गुणाः', 'Gunas', 'ಗುಣಗಳು',
  'गुण', '(?:निर्|त्रि|स|सद्)गुण'),
 ('tattva', 'cosmos', 'तत्त्वम्', 'Tattva', 'ತತ್ವ',
  'तत्त्व|तत्व', 'तत्त्व|तत्व'),
 ('bhuta', 'cosmos', 'भूतानि', 'Elements and beings', 'ಭೂತಗಳು',
  'भूतानि|भूतानां|भूतेषु|भूतेन्द्रिय|महाभूत', ''),
 ('loka', 'cosmos', 'लोकः', 'Worlds', 'ಲೋಕ',
  'लोक', ''),
 ('jiva', 'self', 'जीवः', 'Jiva', 'ಜೀವ',
  'जीवः|जीवो|जीवस्य|जीवं|जीवानां|जीवेन|जीवलोक|जीवेश', ''),
 ('atma', 'self', 'आत्मा', 'Atman', 'ಆತ್ಮ',
  'आत्मा(?!न\\\\S*ज)|आत्मन|आत्मनि', ''),
 ('deha', 'self', 'देहः', 'Body', 'ದೇಹ',
  'देह(?!ली)|शरीर|कलेवर', ''),
 ('manas', 'self', 'मनः', 'Mind', 'ಮನಸ್ಸು',
  'मनस्|मनः|मनसा|मनसि|मनो(?!ः|रथ|हर|रम|ज्ञ|भव|रञ्ज)', ''),
 ('buddhi', 'self', 'बुद्धिः', 'Intellect', 'ಬುದ್ಧಿ',
  'बुद्धि|बुद्ध्य', 'बुद्धि'),
 ('ahankara', 'self', 'अहङ्कारः', 'Ego', 'ಅಹಂಕಾರ',
  'अहङ्कार|अहंकार|अहम्मति|अहंमम', 'हङ्कार|हंकार'),
 ('indriya', 'self', 'इन्द्रियाणि', 'Senses', 'ಇಂದ್ರಿಯ',
  'इन्द्रिय|हृषीक(?!ेश)', '(?:इ|े)न्द्रिय'),
 ('bhakti', 'sadhana', 'भक्तिः', 'Devotion', 'ಭಕ್ತಿ',
  'भक्ति|भक्त्य|भक्त(?!्वा)', 'भक्ति'),
 ('shravana', 'sadhana', 'श्रवणम्', 'Listening', 'ಶ್ರವಣ',
  'श्रवण(?!ा)|शृण्व|श्रुत्वा', ''),
 ('kirtana', 'sadhana', 'कीर्तनम्', 'Singing praise', 'ಕೀರ್ತನ',
  'कीर्त(?!ि)|सङ्कीर्त|गायन्|गायन्त', 'कीर्तन'),
 ('smarana', 'sadhana', 'स्मरणम्', 'Remembrance', 'ಸ್ಮರಣ',
  'स्मर(?!ा)|स्मृत्वा|संस्मर|अनुस्मर', ''),
 ('katha', 'sadhana', 'कथा', 'Sacred narrative', 'ಕಥೆ',
  'कथा|कथया$|कथयैव|कथयाऽ', ''),
 ('stuti', 'sadhana', 'स्तुतिः', 'Praise', 'ಸ್ತುತಿ',
  'स्तुति|स्तोत्र|तुष्टुवु|अस्तौ', 'स्तोत्र|स्तुति'),
 ('sharana', 'sadhana', 'शरणागतिः', 'Refuge', 'ಶರಣಾಗತಿ',
  'शरणं|शरणा', ''),
 ('dhyana', 'sadhana', 'ध्यानम्', 'Meditation', 'ಧ್ಯಾನ',
  'ध्यान|ध्याय(?!ः)|ध्यात्वा', ''),
 ('yoga', 'sadhana', 'योगः', 'Yoga', 'ಯೋಗ',
  'योग(?!्य|न्धर)', '(?:भक्ति|ज्ञान|कर्म|क्रिया|आत्म|अध्यात्म)योग'),
 ('jnana', 'sadhana', 'ज्ञानम्', 'Knowledge', 'ಜ್ಞಾನ',
  'ज्ञान|विज्ञान', '(?<!अ)ज्ञान'),
 ('vairagya', 'sadhana', 'वैराग्यम्', 'Dispassion', 'ವೈರಾಗ್ಯ',
  'वैराग्य|विरक्ति|विरक्त|विरागः', 'वैराग्य'),
 ('satsanga', 'sadhana', 'सत्सङ्गः', 'Company of the good', 'ಸತ್ಸಂಗ',
  'सत्सङ्ग|सतां|साधूनां|साधुसमागम', 'सत्सङ्ग'),
 ('guru', 'sadhana', 'गुरुः', 'Teacher', 'ಗುರು',
  'गुरु(?!त)|गुरो|गुरौ', ''),
 ('seva', 'sadhana', 'सेवा', 'Service', 'ಸೇವೆ',
  'सेवा|सेवया|शुश्रूष', ''),
 ('kripa', 'sadhana', 'अनुग्रहः', 'Grace', 'ಅನುಗ್ರಹ',
  'अनुग्रह|अनुगृह|कृपा|कृपया|प्रसाद', ''),
 ('tapas', 'sadhana', 'तपः', 'Austerity', 'ತಪಸ್ಸು',
  'तपस्|तपो(?!धन)|तपः|तपसा', ''),
 ('karma', 'dharma', 'कर्म', 'Action', 'ಕರ್ಮ',
  'कर्म(?!ठ)', 'कर्म(?!ठ)'),
 ('dharma', 'dharma', 'धर्मः', 'Dharma', 'ಧರ್ಮ',
  'धर्म(?!राज|पुत्र|सुत|नन्दन)', '(?<!अ)धर्म(?!राज|पुत्र|सुत|नन्दन|ाधर्म)'),
 ('adharma', 'dharma', 'अधर्मः', 'Adharma', 'ಅಧರ್ಮ',
  'अधर्म', 'अधर्म'),
 ('yajna', 'dharma', 'यज्ञः', 'Sacrifice', 'ಯಜ್ಞ',
  'यज्ञ(?!वल्क|दत्त|पत्न)|क्रतु|मख', ''),
 ('dana', 'dharma', 'दानम्', 'Giving', 'ದಾನ',
  'दान(?!व|्त)', ''),
 ('vrata', 'dharma', 'व्रतम्', 'Vow', 'ವ್ರತ',
  'व्रत(?!ति)', ''),
 ('satya', 'dharma', 'सत्यम्', 'Truth', 'ಸತ್ಯ',
  'सत्य(?!भाम|वती|व्रत|क|ाया|जित)', ''),
 ('daya', 'dharma', 'दया', 'Compassion', 'ದಯೆ',
  'दया(?!र्ण)|करुणा|कारुण्य|दयया', ''),
 ('ashrama', 'dharma', 'आश्रमाः', 'Stages of life', 'ಆಶ್ರಮ ಧರ್ಮ',
  'ब्रह्मचर्य|ब्रह्मचारी|गृहस्थ|वानप्रस्थ|सन्न्यास|संन्यास|यति(?!ष)', ''),
 ('varna', 'dharma', 'वर्णाः', 'Varnas', 'ವರ್ಣ',
  'वर्णाश्रम|ब्राह्मण|क्षत्र|वैश्य|शूद्र', ''),
 ('tirtha', 'dharma', 'तीर्थम्', 'Holy places', 'ತೀರ್ಥ',
  'तीर्थ', 'तीर्थ'),
 ('kama', 'dosha', 'कामः', 'Desire', 'ಕಾಮ',
  'काम(?!धेनु|दुघ|्य)', ''),
 ('krodha', 'dosha', 'क्रोधः', 'Anger', 'ಕ್ರೋಧ',
  'क्रोध|क्रुद्ध|रोष', 'क्रोध'),
 ('lobha', 'dosha', 'लोभः', 'Greed', 'ಲೋಭ',
  'लोभ|लुब्ध', 'लोभ'),
 ('moha', 'dosha', 'मोहः', 'Delusion', 'ಮೋಹ',
  'मोह(?!िनी|न)', 'मोह(?!िनी|न)'),
 ('mada', 'dosha', 'अभिमानः', 'Pride', 'ಅಭಿಮಾನ',
  'अभिमान|गर्व|दर्प|मदान्ध', ''),
 ('bhaya', 'dosha', 'भयम्', 'Fear', 'ಭಯ',
  'भय(?!ोः)|भीत', ''),
 ('shoka', 'dosha', 'शोकः', 'Grief', 'ಶೋಕ',
  'शोक|शुचः', '(?<!अ)शोक'),
 ('duhkha', 'dosha', 'दुःखम्', 'Sorrow', 'ದುಃಖ',
  'दुःख', 'दुःख'),
 ('avidya', 'dosha', 'अविद्या', 'Ignorance', 'ಅವಿದ್ಯೆ',
  'अविद्य|अज्ञान', 'अविद्य(?!मान)|अज्ञान'),
 ('samsara', 'dosha', 'संसारः', 'Worldly cycle', 'ಸಂಸಾರ',
  'संसार|संसृति|भवार्ण|भवसाग', 'संसार|संसृति'),
 ('bandha', 'dosha', 'बन्धः', 'Bondage', 'ಬಂಧನ',
  'बन्धन|बन्धः|बन्धो(?!भ)|बन्धात्', ''),
 ('papa', 'dosha', 'पापम्', 'Sin', 'ಪಾಪ',
  'पाप|अघ(?!ासुर)|अंह', 'पाप'),
 ('shapa', 'dosha', 'शापः', 'Curse', 'ಶಾಪ',
  'शाप(?!थ)', 'शाप(?!थ)'),
 ('sukha', 'phala', 'सुखम्', 'Happiness', 'ಸುಖ',
  'सुख', 'सुख'),
 ('ananda', 'phala', 'आनन्दः', 'Bliss', 'ಆನಂದ',
  'आनन्द', '(?:आ|ा)नन्द'),
 ('shanti', 'phala', 'शान्तिः', 'Peace', 'ಶಾಂತಿ',
  'शान्ति|शान्त्य|प्रशान्त', 'शान्ति'),
 ('moksha', 'phala', 'मोक्षः', 'Liberation', 'ಮೋಕ್ಷ',
  'मोक्ष|मुक्ति|मुक्त्य|अपवर्ग|कैवल्य', 'मोक्ष|अपवर्ग|कैवल्य'),
 ('svarga', 'phala', 'स्वर्गः', 'Heaven', 'ಸ್ವರ್ಗ',
  'स्वर्ग|त्रिविष्टप', 'स्वर्ग'),
 ('naraka', 'phala', 'नरकः', 'Hell', 'ನರಕ',
  'नरक(?!ासुर|ान्त)|निरय', ''),
 ('vaikuntha', 'phala', 'वैकुण्ठः', 'Vaikuntha', 'ವೈಕುಂಠ',
  'वैकुण्ठ', 'वैकुण्ठ'),
]


def load():
    rows = []
    for f in ('mula_dev.jsonl', 'appendix_mula_dev.jsonl'):
        with open(os.path.join(ROOT, 'data', f), encoding='utf-8') as fh:
            rows += [json.loads(line) for line in fh]
    subjects = {}
    with open(os.path.join(ROOT, 'data', 'vishaya.txt'), encoding='utf-8') as fh:
        for line in fh:
            if not line.startswith('#'):
                s, a, _, text = line.rstrip('\n').split('|')
                subjects[f'{s}.{a}'] = text
    return rows, subjects


def main():
    rows, subjects = load()
    words = [[re.sub(r'^[ऽ\'"(]+', '', w) for w in r['t'].split()] for r in rows]
    concepts, found = [], []
    for cid, group, dev, en, kn, head, anywhere in CONCEPTS:
        h, a = re.compile('^(?:' + head + ')'), re.compile(anywhere) if anywhere else None
        hit = lambda w: h.match(w) or (a and a.search(w))
        keys, forms = [], {}
        for r, ws in zip(rows, words):
            m = [w for w in ws if hit(w)]
            if m:
                keys.append(r['k'])
                for w in m:
                    forms[w] = forms.get(w, 0) + 1
        chapters = [k for k, t in subjects.items() if any(hit(w) for w in re.split(r'[\s।\-]+', t))]
        concepts.append({'id': cid, 'g': group, 'dev': dev, 'en': en, 'kn': kn, 'head': head, 'any': anywhere,
                         'keys': keys, 'ch': chapters})
        found.append(sorted(forms, key=forms.get, reverse=True)[:8])

    total, sets = len(rows), [set(c['keys']) for c in concepts]
    links = []
    for i in range(len(concepts)):
        for j in range(i + 1, len(concepts)):
            n = len(sets[i] & sets[j])
            expected = len(sets[i]) * len(sets[j]) / total
            if n >= 4 and n >= 2 * expected:
                links.append([i, j, n, round(n / expected, 1), round((n - expected) / math.sqrt(expected), 1)])
    links.sort(key=lambda x: -x[4])
    out = {'groups': [dict(zip(('id', 'dev', 'en', 'kn'), g)) for g in GROUPS], 'concepts': concepts}
    with open(os.path.join(ROOT, 'assets', 'concepts.js'), 'w', encoding='utf-8') as fh:
        fh.write('window.CONCEPTS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')

    md = ['# Key concepts across the book', '',
          f'Counted in {total:,} typed slokas by `tools/build_concepts.py`. A link means two concepts share at least 4 slokas',
          'and at least twice as many as chance would give. This is a count of word forms, not a reading of meaning:',
          'forms hidden by sandhi can be missed and look-alike words counted. The choice of concepts and groups is AI\'s.', '']
    for gid, gdev, gen, _ in GROUPS:
        md += [f'## {gdev} ({gen})', '', '| Concept | Slokas | Chapters naming it | Commonest forms | Strongest links (shared slokas) |', '|---|---|---|---|---|']
        for i, c in sorted(enumerate(concepts), key=lambda p: -len(p[1]['keys'])):
            if c['g'] != gid:
                continue
            best = [x for x in links if i in x[:2]][:5]
            near = ', '.join(f"{concepts[x[1] if x[0] == i else x[0]]['dev']} {x[2]}" for x in best)
            md.append(f"| {c['dev']} | {len(c['keys'])} | {len(c['ch'])} | {', '.join(found[i][:5])} | {near} |")
        md.append('')
    with open(os.path.join(ROOT, 'data', 'concept_research.md'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(md))
    print(len(concepts), 'concepts;', len(links), 'links')
    for x in links[:45]:
        print(concepts[x[0]]['id'], concepts[x[1]]['id'], x[2], x[3])


if __name__ == '__main__':
    main()
