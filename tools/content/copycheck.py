import json, re, sys, glob
def words(s): return re.findall(r"[a-z0-9']+", s.lower().replace('\u2019', "'"))
def strings(o):
    if isinstance(o, str): yield o
    elif isinstance(o, list):
        for x in o: yield from strings(x)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k in ('patient_tl', 'tagalog'): continue
            yield from strings(v)
import os
N = int(os.environ.get("NG", "9"))
tot = 0
for f in sorted(glob.glob('out/ch*.json')):
    n = f[-7:-5]
    src = re.sub(r'=== BOOK PAGE \d+ ===', ' ', open('src/ch%s.txt' % n, encoding='utf-8').read())
    src = re.sub(r'-\n\s*', '', src)
    sw = words(src); grams = set(' '.join(sw[i:i + N]) for i in range(len(sw) - N + 1))
    hits = []
    for s in strings(json.load(open(f, encoding='utf-8'))):
        w = words(s); i = 0
        while i <= len(w) - N:
            if ' '.join(w[i:i + N]) in grams:
                j = i + N
                while j < len(w) and ' '.join(w[j - N + 1:j + 1]) in grams: j += 1
                hits.append(' '.join(w[i:j])); i = j
            else: i += 1
    tot += len(hits)
    print(n, len(hits), 'runs of >=%d shared words' % N)
    for h in hits[:40]: print('    ', h[:160])
print('total', tot)
