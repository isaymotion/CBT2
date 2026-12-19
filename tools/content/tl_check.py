"""Shape check: content/tl/tNN.json must mirror content/tl/srcNN.json. Usage: tl_check.py NN [NN...]"""
import json, sys, re
import os; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tl') + '/'
ENG = re.compile(r"\b(the|and|your|you|with|when|what|this|that|then|each|from|will|have|into|would|should)\b", re.I)
def walk(a, b, path, errs):
    if isinstance(a, dict):
        if not isinstance(b, dict) or list(a) != list(b): errs.append(path + ': keys differ'); return
        for k in a:
            if k == 'id' or k == 'page':
                if a[k] != b[k]: errs.append(path + '.' + k + ': id/page changed')
            else: walk(a[k], b[k], path + '.' + k, errs)
    elif isinstance(a, list):
        if not isinstance(b, list) or len(a) != len(b): errs.append(path + ': list length %s vs %s' % (len(a), len(b) if isinstance(b, list) else '?')); return
        for i, (x, y) in enumerate(zip(a, b)): walk(x, y, path + '[%d]' % i, errs)
    elif isinstance(a, str):
        if not isinstance(b, str) or not b.strip(): errs.append(path + ': empty'); return
        if b == a: errs.append(path + ': unchanged English')
        elif len(ENG.findall(b)) >= 2: errs.append(path + ': looks like English: ' + b[:60])
        if '\u2014' in b: errs.append(path + ': em dash')
    else:
        if a != b: errs.append(path + ': value changed')
ok = True
for n in sys.argv[1:]:
    n = int(n); errs = []
    try:
        walk(json.load(open(D + 'src%02d.json' % n, encoding='utf-8')), json.load(open(D + 't%02d.json' % n, encoding='utf-8')), 't%02d' % n, errs)
    except Exception as ex: errs.append('t%02d: %s' % (n, ex))
    print('t%02d: ' % n + ('OK' if not errs else '\n  '.join(['%d problems' % len(errs)] + errs[:30])))
    ok = ok and not errs
sys.exit(0 if ok else 1)
