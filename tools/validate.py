import json, sys, re
PROB = {"depression","anxiety","panic","worry","stress","anger","procrastination","sleep","self-criticism","general"}
def main(path):
    errs = []
    try:
        d = json.load(open(path, encoding='utf-8'))
    except Exception as e:
        print('INVALID JSON:', e); return 1
    def need(o, k, typ, where):
        if k not in o: errs.append('%s: missing "%s"' % (where, k)); return False
        if not isinstance(o[k], typ): errs.append('%s: "%s" wrong type' % (where, k)); return False
        if typ is str and not o[k].strip(): errs.append('%s: "%s" empty' % (where, k)); return False
        return True
    for k, typ in [("n",int),("title",str),("short",str),("pages",str),("strapline",str),("objectives",list),
                   ("sections",list),("highYield",list),("cases",list),("techniques",list),("homework",list),
                   ("glossary",list),("cards",list),("quiz",list),("tagalog",dict),("extras",dict)]:
        need(d, k, typ, 'top')
    if errs:
        print('\n'.join(errs)); return 1
    if len(d["short"]) > 22: errs.append('short > 22 chars')
    ids = set()
    words = 0
    for i, s in enumerate(d["sections"]):
        w = 'sections[%d]' % i
        for k in ("id","title","pages"): need(s, k, str, w)
        if not need(s, "blocks", list, w): continue
        if s.get("id") in ids: errs.append(w + ': duplicate id')
        ids.add(s.get("id"))
        if not re.match(r'^[a-z0-9-]+$', s.get("id","")): errs.append(w + ': id must be a lowercase slug')
        for j, b in enumerate(s["blocks"]):
            wb = '%s.blocks[%d]' % (w, j)
            t = b.get("t")
            if t == "p": need(b, "text", str, wb); words += len(b.get("text","").split())
            elif t in ("list","steps"):
                if need(b, "items", list, wb):
                    for it in b["items"]:
                        if not isinstance(it, str): errs.append(wb + ': items must be strings')
                        else: words += len(it.split())
            elif t == "table":
                if need(b, "head", list, wb) and need(b, "rows", list, wb):
                    for r in b["rows"]:
                        if not isinstance(r, list) or len(r) != len(b["head"]): errs.append(wb + ': row length != head length')
                        else: words += sum(len(str(c).split()) for c in r)
            elif t == "callout":
                need(b, "text", str, wb); need(b, "title", str, wb)
                if b.get("kind") not in ("key","example","caution","box"): errs.append(wb + ': bad callout kind')
                words += len(b.get("text","").split())
            else: errs.append(wb + ': unknown block type %r' % t)
    def pg(o, w):
        if not isinstance(o.get("page"), int): errs.append(w + ': page must be an integer')
    for i, h in enumerate(d["highYield"]): need(h, "text", str, 'highYield[%d]' % i); pg(h, 'highYield[%d]' % i)
    for i, c in enumerate(d["cases"]):
        for k in ("name","summary","lesson"): need(c, k, str, 'cases[%d]' % i)
        pg(c, 'cases[%d]' % i)
    tids = set()
    for i, t in enumerate(d["techniques"]):
        w = 'techniques[%d]' % i
        for k in ("id","name","strand","what","patient_en","patient_tl"): need(t, k, str, w)
        if t.get("strand") not in ("think","act","be"): errs.append(w + ': strand must be think|act|be')
        if not isinstance(t.get("problems"), list) or not t["problems"] or not set(t["problems"]) <= PROB: errs.append(w + ': problems invalid')
        if not isinstance(t.get("how"), list) or len(t["how"]) < 2: errs.append(w + ': how needs >= 2 steps')
        if t.get("id") in tids: errs.append(w + ': duplicate id')
        if not str(t.get("id","")).startswith('c%d-' % d["n"]): errs.append(w + ': id must start with c%d-' % d["n"])
        tids.add(t.get("id")); pg(t, w)
    for i, h in enumerate(d["homework"]):
        need(h, "id", str, 'homework[%d]' % i); need(h, "text", str, 'homework[%d]' % i); pg(h, 'homework[%d]' % i)
    for i, g in enumerate(d["glossary"]):
        need(g, "term", str, 'glossary[%d]' % i); need(g, "def", str, 'glossary[%d]' % i); pg(g, 'glossary[%d]' % i)
    for i, c in enumerate(d["cards"]):
        need(c, "q", str, 'cards[%d]' % i); need(c, "a", str, 'cards[%d]' % i); pg(c, 'cards[%d]' % i)
    ans = []
    for i, q in enumerate(d["quiz"]):
        w = 'quiz[%d]' % i
        need(q, "q", str, w); need(q, "why", str, w); pg(q, w)
        if not isinstance(q.get("options"), list) or len(q["options"]) != 4: errs.append(w + ': needs exactly 4 options')
        if q.get("answer") not in (0,1,2,3): errs.append(w + ': answer must be 0-3')
        else: ans.append(q["answer"])
    tg = d["tagalog"]
    need(tg, "title", str, 'tagalog')
    if not isinstance(tg.get("points"), list) or len(tg["points"]) < 6: errs.append('tagalog.points needs >= 6')
    if not isinstance(tg.get("phrases"), list) or len(tg["phrases"]) < 8: errs.append('tagalog.phrases needs >= 8')
    else:
        for i, p in enumerate(tg["phrases"]): need(p, "en", str, 'tagalog.phrases[%d]' % i); need(p, "tl", str, 'tagalog.phrases[%d]' % i)
    small = d["n"] == 11
    def rng(name, lo):
        if len(d[name]) < lo: errs.append('%s: only %d, need >= %d' % (name, len(d[name]), lo))
    rng("sections", 3 if small else 6); rng("highYield", 6 if small else 10); rng("glossary", 4 if small else 8)
    rng("cards", 12 if small else 24); rng("quiz", 8 if small else 14); rng("techniques", 2 if small else 4); rng("homework", 2)
    if ans and max(ans.count(k) for k in range(4)) > len(ans) * 0.45: errs.append('quiz: correct answers are not spread across positions')
    raw = json.dumps(d, ensure_ascii=False)
    if '\u2014' in raw: errs.append('em dash found; use commas or full stops')
    if re.search(r'<[a-zA-Z/]', raw): errs.append('HTML found; not allowed')
    print('guide words: %d | sections %d | techniques %d | cards %d | quiz %d | glossary %d | homework %d' % (
        words, len(d["sections"]), len(d["techniques"]), len(d["cards"]), len(d["quiz"]), len(d["glossary"]), len(d["homework"])))
    if errs:
        print('ERRORS:'); print('\n'.join(errs)); return 1
    print('OK'); return 0
sys.exit(main(sys.argv[1]))
