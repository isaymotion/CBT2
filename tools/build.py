"""Assemble CBT Made Simple from the pristine shell (work/base), study.js, extra CSS and the chapter JSON."""
import json, os, re, sys, glob
W = os.environ.get('CMS_WORK') or os.path.dirname(os.path.abspath(__file__)); R = os.environ.get('CMS_REPO', '/home/claude/cbt2')
rd = lambda p: open(p, encoding='utf-8').read()
def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
def must(s, a, b, n=1):
    assert s.count(a) >= 1, 'anchor not found: ' + a[:70]
    return s.replace(a, b, n)

# ---------- data ----------
chs = [json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(W + '/content/out/ch*.json'))]
chs.sort(key=lambda c: c['n'])
chapters, cards, quiz, gloss, tech, tl = [], [], [], [], [], {}
seen_terms = set(); nvig = 0; ntl = 0
for c in chs:
    n = c['n']
    vf = W + '/content/vig/v%02d.json' % n   # case vignettes are kept in their own files
    if os.path.exists(vf): c['extras']['vignettes'] = json.load(open(vf, encoding='utf-8')); nvig += len(c['extras']['vignettes'])
    tf = W + '/content/tl/t%02d.json' % n   # Tagalog for the 1.1 tools (drafts), kept in their own files
    if os.path.exists(tf): c['extras']['tl'] = json.load(open(tf, encoding='utf-8')); ntl += 1
    chapters.append({k: c[k] for k in ('n', 'title', 'short', 'pages', 'strapline', 'objectives', 'sections', 'highYield', 'cases', 'homework', 'extras')})
    for i, x in enumerate(c['cards']): cards.append({'id': 'c%d-%d' % (n, i + 1), 'ch': n, 'q': x['q'], 'a': x['a'], 'page': x['page']})
    for i, x in enumerate(c['quiz']): quiz.append({'id': 'q%d-%d' % (n, i + 1), 'ch': n, 'q': x['q'], 'options': x['options'], 'answer': x['answer'], 'why': x['why'], 'page': x['page']})
    for x in c['glossary']:
        k = x['term'].strip().lower()
        if k in seen_terms: continue
        seen_terms.add(k); gloss.append({'term': x['term'].strip(), 'def': x['def'], 'page': x['page'], 'ch': n})
    for x in c['techniques']:
        y = dict(x); y['ch'] = n; tech.append(y)
    tl[n] = c['tagalog']
def js(name, obj, note):
    return '/* %s Paraphrased from Gillihan, Cognitive Behavioral Therapy Made Simple (2018), with book page numbers. Built by the content pipeline; edit the source JSON, not this file. */\nwindow.%s = %s;\n' % (note, name, json.dumps(obj, ensure_ascii=False, separators=(',', ':')))
wr(R + '/data/chapters.js', js('CMS_CHAPTERS', chapters, 'Chapter study guides, cases, homework and tool content.'))
wr(R + '/data/cards.js', js('CMS_CARDS', cards, 'Flashcards.'))
wr(R + '/data/quiz.js', js('CMS_QUIZ', quiz, 'Quiz questions.'))
wr(R + '/data/glossary.js', js('CMS_GLOSSARY', gloss, 'Glossary.'))
wr(R + '/data/techniques.js', js('CMS_TECHNIQUES', tech, 'Strategies (Think, Act, Be) with patient explanations in English and Tagalog (Tagalog is a draft for review).'))
wr(R + '/data/tagalog.js', js('CMS_TAGALOG', tl, 'Tagalog teaching points and phrases (drafts for review).'))

# ---------- js/app.js ----------
a = rd(W + '/base/app.js')
nav = """    { label: 'Chapters', href: '#/chapters', icon: 'book', group: 'Study' },
    { label: 'Flashcards', href: '#/review', icon: 'cards', group: 'Study' },
    { label: 'Quiz', href: '#/quiz', icon: 'quiz', group: 'Study' },
    { label: 'High-yield', href: '#/highyield', icon: 'star', group: 'Study' },
    { label: 'Glossary', href: '#/glossary', icon: 'abc', group: 'Study' },
    { label: 'Strategy finder', href: '#/finder', icon: 'compass', group: 'Practise' },
    { label: 'Case vignettes', href: '#/vignettes', icon: 'users', group: 'Practise' },
    { label: 'Thinking error drill', href: '#/errors', icon: 'alert', group: 'Practise' },
    { label: 'Homework checklist', href: '#/homework', icon: 'check', group: 'Practise' },
    { label: 'Goal-setting workshop', href: '#/goals', icon: 'target', group: 'Tools by chapter' },
    { label: 'Activation planner', href: '#/activate', icon: 'sun', group: 'Tools by chapter' },
    { label: 'Thought record trainer', href: '#/record', icon: 'note', group: 'Tools by chapter' },
    { label: 'Downward arrow and core beliefs', href: '#/arrow', icon: 'arrowdown', group: 'Tools by chapter' },
    { label: 'Mindfulness practice', href: '#/practice', icon: 'clock', group: 'Tools by chapter' },
    { label: 'Stay on task', href: '#/ontask', icon: 'list', group: 'Tools by chapter' },
    { label: 'Exposure ladder', href: '#/ladder', icon: 'ladder', group: 'Tools by chapter' },
    { label: 'Anger toolkit', href: '#/anger', icon: 'flame', group: 'Tools by chapter' },
    { label: 'Self-care and gratitude', href: '#/selfcare', icon: 'heart', group: 'Tools by chapter' },
    { label: 'My staying-well plan', href: '#/plan', icon: 'shield', group: 'Tools by chapter' },
    { label: 'Tagalog', href: '#/tagalog', icon: 'chat', group: 'Teach' },
"""
a = must(a, "    { label: 'Example screen', href: '#/example', icon: 'star', group: 'Screens' },\n", nav)
i0 = a.index("  TITLES.example = 'Example screen';"); i1 = a.index("  /* ===== Router ===== */")
a = a[:i0] + rd(W + '/study.js') + '\n' + a[i1:]
# search matches British and American spelling of behaviour
a = must(a, "var t = String(e.title || '').toLowerCase(), x = String(e.text || '').toLowerCase(), score = 0, ok = true;", "var t = fold(String(e.title || '').toLowerCase()), x = fold(String(e.text || '').toLowerCase()), score = 0, ok = true;")
a = must(a, "    var ts = terms(q);\n    if (!ts.length) return [];\n    var out = [];", "    var ts = terms(q).map(fold);\n    if (!ts.length) return [];\n    var out = [];")
a = must(a, "  function runSearch(q) {", "  function fold(s) { return s.replace(/behaviour/g, 'behavior'); }\n  function runSearch(q) {")
# nav item is active for sub-pages too
a = must(a, "var active = n.href === cur;", "var active = n.href === cur || (n.href !== '#/' && cur.indexOf(n.href + '/') === 0);")
# section list choice in the Display sheet
a = must(a, "  /* ===== Text size (Aa panel) ===== */",
 "  /* ===== Section list placement (Aa panel): 'side' (default) or 'bar' ===== */\n  function applySecNav() { if (store.get('secNav', 'side') === 'bar') document.documentElement.setAttribute('data-secnav', 'bar'); else document.documentElement.removeAttribute('data-secnav'); }\n  applySecNav();\n\n  /* ===== Text size (Aa panel) ===== */")
a = must(a, "}).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');\n    }",
 "}).join('') + '</div>' + secNavSeg() + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');\n    }\n"
 "    function secNavSeg() {   // offered only where the choice applies\n"
 "      if (!window.matchMedia || !window.matchMedia('(min-width:1100px) and (orientation:landscape),(min-width:1280px)').matches) return '';\n"
 "      var sn = store.get('secNav', 'side') === 'bar' ? 'bar' : 'side';\n"
 "      return '<p class=\"text-size-panel__title\">' + esc(t('secnav.title')) + '</p><div class=\"seg\">' + ['side', 'bar'].map(function (m) {\n"
 "        return '<label><input type=\"radio\" name=\"secNav\" value=\"' + m + '\"' + (sn === m ? ' checked' : '') + '><span>' + esc(t('secnav.' + m)) + '</span></label>';\n"
 "      }).join('') + '</div>';\n    }")
a = must(a, "      if (e.target.name === 'panelTheme') setTheme(e.target.value);",
 "      if (e.target.name === 'panelTheme') setTheme(e.target.value);\n      if (e.target.name === 'secNav') { if (e.target.value === 'bar') store.set('secNav', 'bar'); else store.del('secNav'); applySecNav(); route({ keepScroll: true }); }")
a = must(a, "var NAV_GROUPS = { Start: 'nav.start', Screens: 'nav.screens', App: 'nav.app' };", "var NAV_GROUPS = { Start: 'nav.start', Screens: 'nav.screens', App: 'nav.app' };   // Study / Practise / Teach show as written")
a = must(a, "Learn the ten strategies of Cognitive Behavioral Therapy Made Simple chapter by chapter, practise each skill, and teach it to patients in English or Tagalog.", "Learn CBT one strategy at a time, practise it, then teach it to patients.")
wr(R + '/js/app.js', a)

# ---------- data/strings.js ----------
s = rd(W + '/base/strings.js')
if 'secnav.title' not in s:
    s = must(s, "    'skin.title': 'Colour',", "    'skin.title': 'Colour',\n    'secnav.title': 'Section list',\n    'secnav.side': 'Beside the text',\n    'secnav.bar': 'Drop-down bar',")
    s = must(s, "    'skin.title': 'Kulay',", "    'skin.title': 'Kulay',\n    'secnav.title': 'Listahan ng mga seksyon',\n    'secnav.side': 'Katabi ng teksto',\n    'secnav.bar': 'Drop-down sa itaas',")
wr(R + '/data/strings.js', s)

# ---------- index.html ----------
h = rd(W + '/base/index.html')
ico = lambda d: '<span class="tabbar__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>'
tabs = ('  <a href="#/chapters" data-tab="chapters">' + ico('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>') + '<span>Chapters</span></a>\n'
        '  <a href="#/review" data-tab="review">' + ico('<rect x="3.5" y="6" width="13" height="13" rx="2.5"/><path d="M8 3.5h10.5a2 2 0 0 1 2 2V16"/>') + '<span>Cards</span></a>\n'
        '  <a href="#/finder" data-tab="finder">' + ico('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>') + '<span>Strategies</span></a>\n')
h = must(h, '  <!-- ===== app tabs here (up to 3) ===== -->\n', tabs)
h = must(h, '<script src="js/skins.js"></script>', ''.join('<script src="data/%s.js"></script>\n' % f for f in ('chapters', 'cards', 'quiz', 'glossary', 'techniques', 'tagalog')) + '<script src="js/skins.js"></script>')
wr(R + '/index.html', h)

# ---------- css ----------
css = rd(W + '/base/app.css') + '\n' + rd(W + '/extra.css')
wr(R + '/css/app.css', css)

# ---------- About: how the app is built, urgent help, coming next ----------
about_extra = ("'<h2>About the content</h2><div class=\"card\"><ul class=\"prose\" style=\"margin:0;padding-left:1.2em\">' +\n"
 "        '<li>Every chapter guide, card and question is paraphrased from <em>Cognitive Behavioral Therapy Made Simple</em> (Seth J. Gillihan, 2018) and carries the book page so you can read the original.</li>' +\n"
 "        '<li>Practice sheets (thought records, chains, planners, ladders) stay on this device and are included in your backup. Do not enter patient names or identifying details.</li>' +\n"
 "        '<li>The Tagalog text, on the chapter pages and in the practice tools, is a draft pending Dr. Navarro’s review.</li>' +\n"
 "        '<li>The guided timers and worksheets are for learning the exercises yourself before you teach them. They are not a treatment programme.</li></ul></div>' +\n"
 "      '<h2>Urgent help</h2><div class=\"callout callout--caution\"><p class=\"callout__title\">This app is a study aid, not treatment</p>The book advises seeking professional help for severe symptoms or thoughts of self-harm. In the Philippines: NCMH Crisis Hotline 1553 (landline), 0917-899-8727 or 0919-057-1553, open 24 hours; emergency 911; or go to the nearest emergency room.</div>' +\n"
 "      '<h2>' + esc(t('about.tips')) + '</h2>")
a = rd(R + '/js/app.js')
a = must(a, "'<h2>' + esc(t('about.tips')) + '</h2>", about_extra)
wr(R + '/js/app.js', a)

wr(R + '/data/changelog.js', """/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '1.2.0',
    date: '2026-12-19',
    title: 'The practice tools in Tagalog',
    items: [
      { type: 'feature', text: 'Tagalog for the practice tools (drafts for review): a Patient wording switch shows the goal checks and life-area questions, the guided practices, replies to permission-giving thoughts, “should” rewrites, calming phrases, muscle relaxation, sleep guidelines and the staying-well plan in Tagalog, with the English underneath.', href: '#/practice' },
      { type: 'feature', text: 'The guided timers read their steps in Tagalog when Tagalog is on, so you can practise or lead an exercise in Filipino.', href: '#/practice/pmr' },
      { type: 'update', text: 'Each chapter’s Tagalog page links to that chapter’s tools in Tagalog.', href: '#/tagalog' }
    ]
  },
  {
    version: '1.1.0',
    date: '2026-12-18',
    title: 'Ten new practice tools',
    items: [
      { type: 'feature', text: 'Goal-setting workshop (Chapter 2): what makes a goal work, questions for six life areas, a “fix the goal” drill and a sheet for your own goals.', href: '#/goals' },
      { type: 'feature', text: 'Mindfulness practice: guided timers for breath meditation, mindful walking and other everyday practices, the anger meditation and progressive muscle relaxation, plus a myth drill.', href: '#/practice' },
      { type: 'feature', text: 'Stay on task (Chapter 7): drivers of procrastination, replies to permission-giving thoughts, a to-do list with priority and due date, and a 25-minute focus timer.', href: '#/ontask' },
      { type: 'feature', text: 'Anger toolkit (Chapter 9): the anger model, “should” rewrites, calming phrases, your triggers, and an anger diagram with a plan in advance.', href: '#/anger' },
      { type: 'feature', text: 'Case vignettes: %d short cases across all chapters. Choose the strategy that fits best.', href: '#/vignettes' },
      { type: 'feature', text: 'Self-care review, sleep guidelines, stress plan and gratitude log (Chapter 10), and a printable staying-well plan (Conclusion).', href: '#/selfcare' },
      { type: 'update', text: 'The menu now groups the worksheets and timers under “Tools by chapter”, and each chapter page links to its own tools.' }
    ]
  },
  {
    version: '1.0.1',
    date: '2026-12-18',
    title: 'New app icon',
    items: [
      { type: 'update', text: 'New app icon. If you installed the app before, remove it from your home screen and add it again to see the new icon.' }
    ]
  },
  {
    version: '1.0.0',
    date: '2026-12-18',
    title: 'First release',
    items: [
      { type: 'content', text: 'Study guides for all ten chapters and the conclusion of Cognitive Behavioral Therapy Made Simple, paraphrased with book page numbers, high-yield points, cases and a section list.', href: '#/chapters' },
      { type: 'feature', text: 'Flashcards with spaced repetition, a quiz for every chapter, a glossary with tap-to-define terms, and search.', href: '#/review' },
      { type: 'feature', text: 'Strategy finder: every strategy sorted by Think, Act and Be and by problem, each with steps and a patient explanation in English and Tagalog.', href: '#/finder' },
      { type: 'feature', text: 'Thinking error drill, thought record trainer, and downward arrow and core belief builder.', href: '#/errors' },
      { type: 'feature', text: 'Activation planner with values and activities and a daily log with mood rating; exposure ladder with two anxiety drills.', href: '#/activate' },
      { type: 'feature', text: 'Homework checklist for every chapter and Tagalog teaching points for each chapter (drafts for review).', href: '#/homework' }
    ]
  }
];
""" % nvig)

print('built: %d chapters, %d cards, %d quiz, %d glossary, %d strategies, %d vignettes, %d Tagalog tool sets' % (len(chapters), len(cards), len(quiz), len(gloss), len(tech), nvig, ntl))
