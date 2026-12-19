  /* ===================================================================================
     CBT MADE SIMPLE SCREENS
     Content comes from data/chapters.js, cards.js, quiz.js, glossary.js, techniques.js, tagalog.js
     (all paraphrased from Gillihan, Cognitive Behavioral Therapy Made Simple, 2018, with book page numbers).
     =================================================================================== */
  var CH = window.CMS_CHAPTERS || [], CARDS = window.CMS_CARDS || [], QUIZ = window.CMS_QUIZ || [], GLOSS = window.CMS_GLOSSARY || [];
  var TECH = window.CMS_TECHNIQUES || [], TL = window.CMS_TAGALOG || {};
  var BOOK = 'Cognitive Behavioral Therapy Made Simple';
  function chOf(n) { n = Number(n); for (var i = 0; i < CH.length; i++) if (CH[i].n === n) return CH[i]; return null; }
  function chLabel(c) { return c.n === 11 ? 'Conclusion' : 'Chapter ' + c.n; }
  function chName(c) { return c.n === 11 ? c.title : 'Chapter ' + c.n + ': ' + c.title; }
  function chTag(n) { return Number(n) === 11 ? 'Conclusion' : 'Ch. ' + n; }
  function ex(n) { var c = chOf(n); return (c && c.extras) || {}; }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return list[i]; return null; }
  function pg(p) { return p ? ' <span class="pg">p.&nbsp;' + esc(p) + '</span>' : ''; }
  function head(title, sub, back) {
    return (back ? crumb(back[0], back[1]) : '') + '<header class="page__head"><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</header>';
  }
  function page(inner) { return '<div class="wrap page">' + inner + '</div>'; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function bar(p) { return '<div class="meter__bar"><span style="width:' + Math.max(0, Math.min(100, p)) + '%"></span></div>'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function isoToday() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function isoShift(iso, days) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); var d = new Date(+m[1], +m[2] - 1, +m[3] + days); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  var PRIVACY = '<div class="callout callout--box"><p class="callout__title">Practice sheet</p>Saved on this device only and included in your backup. Use it for your own learning or made-up cases. Do not enter patient names or other identifying details.</div>';
  var STRAND = { think: 'Think', act: 'Act', be: 'Be' };
  var STRAND_SUB = { think: 'Cognitive', act: 'Behavioural', be: 'Mindfulness' };
  var PROBLEMS = [['depression', 'Depression'], ['anxiety', 'Anxiety and fear'], ['panic', 'Panic'], ['worry', 'Worry'], ['stress', 'Stress'], ['anger', 'Anger'], ['procrastination', 'Procrastination'], ['sleep', 'Sleep'], ['self-criticism', 'Self-criticism'], ['general', 'General wellbeing']];

  ICONS.cards = '<rect x="3.5" y="6" width="13" height="13" rx="2.5"/><path d="M8 3.5h10.5a2 2 0 0 1 2 2V16"/>';
  ICONS.quiz = '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8M12 17v.2"/>';
  ICONS.target = '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>';
  ICONS.check = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  ICONS.abc = '<path d="M4 18l4-11 4 11M5.5 14h5M15 7v11M15 12.5a3 3 0 1 1 0 5.5"/>';
  ICONS.arrowdown = '<path d="M12 4v15M6 13l6 6 6-6"/>';
  ICONS.alert = '<path d="M12 4l9 15H3z"/><path d="M12 10v4M12 16.8v.2"/>';
  ICONS.compass = '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>';
  ICONS.note = '<path d="M5 4h14v12l-4 4H5zM15 20v-4h4M8.5 9h7M8.5 13h4"/>';
  ICONS.ladder = '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>';
  ICONS.sun = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>';
  ICONS.chat = '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H6a2 2 0 0 1-2-2z"/>';

  /* ---------- progress helpers ---------- */
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  var SRS = store.get('srs', null) || {};
  function saveSRS() { store.set('srs', SRS); }
  function srsNext(s, g) {   // SM-2, as in the Stahl / DSM apps
    s = s || { i: 0, e: 2.5, r: 0, l: 0 };
    var e = s.e, i, r = s.r, l = s.l || 0;
    if (g === 1) { e = Math.max(1.3, e - 0.2); i = 0; r = 0; l++; }
    else if (g === 2) { e = Math.max(1.3, e - 0.15); i = r === 0 ? 1 : Math.max(s.i + 1, Math.round(s.i * 1.2)); r++; }
    else if (g === 3) { i = r === 0 ? 2 : r === 1 ? 5 : Math.max(s.i + 1, Math.round(s.i * e)); r++; }
    else { e = e + 0.15; i = r === 0 ? 4 : Math.max(s.i + 2, Math.round(s.i * e * 1.3)); r++; }
    return { i: i, e: Math.round(e * 100) / 100, r: r, l: l, d: today() + i };
  }
  function ivLabel(i) { return i === 0 ? 'Today' : i === 1 ? '1 day' : i < 30 ? i + ' days' : i < 365 ? Math.round(i / 30) + ' mo' : (i / 365).toFixed(1) + ' yr'; }
  function isDue(id) { var s = SRS[id]; return !!s && s.d <= today(); }
  var NEW_PER_DAY = 20;
  function newSeenToday() { var n = store.get('newToday', null); return n && n.day === today() ? n.n : 0; }
  function deckCards(scope) { return scope === 'all' ? CARDS : CARDS.filter(function (c) { return String(c.ch) === String(scope); }); }
  function deckCounts(scope) {
    var cs = deckCards(scope), due = 0, fresh = 0, seen = 0;
    cs.forEach(function (c) { if (!SRS[c.id]) fresh++; else { seen++; if (isDue(c.id)) due++; } });
    return { total: cs.length, due: due, fresh: fresh, seen: seen };
  }
  function stats(key) { return store.get('st:' + key, null) || {}; }
  function bump(key, id, right) { var s = stats(key); var v = s[id] || [0, 0]; v[right ? 0 : 1]++; s[id] = v; store.set('st:' + key, s); }
  function rightCount(key, items) { var s = stats(key), n = 0; items.forEach(function (it) { if (s[it.id] && s[it.id][0] > 0) n++; }); return n; }
  function noteVisit(href, title, meta) { store.set('last', { href: href, title: title, meta: meta || '' }); }
  window.RESUME = function () { var l = store.get('last', null); return l && l.href ? l : null; };
  function hwMap() { return store.get('hw', null) || {}; }
  function hwCount(c) { var m = hwMap(), n = 0; arr(c.homework).forEach(function (h) { if (m[h.id]) n++; }); return n; }
  function wsList(key) { return arr(store.get('ws:' + key, null)); }
  function wsSave(key, list) { store.set('ws:' + key, list); }
  function wsGet(key, id) { return byId(wsList(key), id); }
  function wsUpdate(key, id, fn) {
    var list = wsList(key), r = byId(list, id);
    if (!r) return;
    fn(r); r.updated = Date.now(); wsSave(key, list);
  }
  function wsNew(key, seed) { var list = wsList(key), r = seed || {}; r.id = uid(); r.created = Date.now(); r.updated = r.created; list.unshift(r); wsSave(key, list); return r; }
  function wsDelete(key, id) { wsSave(key, wsList(key).filter(function (r) { return r.id !== id; })); }
  function shortDate(ms) { return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  /* ---------- glossary: tap to define ---------- */
  var GL_RE = null, GL_MAP = {};
  (function () {
    var parts = [];
    GLOSS.slice().sort(function (a, b) { return b.term.length - a.term.length; }).forEach(function (g) {
      var k = g.term.toLowerCase(); if (k.length < 4 || GL_MAP[k]) return; GL_MAP[k] = g; parts.push(escRe(esc(g.term)));
    });
    if (parts.length) GL_RE = new RegExp('(^|[^A-Za-z0-9>])(' + parts.join('|') + ')(?![A-Za-z0-9])', 'gi');
  })();
  function fmt(text, plain) {   // escaped HTML, **bold**, and the first use of each glossary term made tappable
    var h = esc(text);
    if (GL_RE && !plain) {
      var used = {};
      h = h.replace(GL_RE, function (m, pre, term) {
        var k = term.toLowerCase().replace(/&#39;/g, "'").replace(/&amp;/g, '&');
        if (!GL_MAP[k] || used[k]) return m;
        used[k] = 1;
        return pre + '<button type="button" class="term" data-term="' + esc(k) + '">' + term + '</button>';
      });
    }
    return h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }
  function showDef(k) {
    var g = GL_MAP[k]; if (!g) return;
    var box = document.getElementById('defpop');
    if (!box) { box = document.createElement('div'); box.id = 'defpop'; box.className = 'defpop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Definition'); document.body.appendChild(box); }
    box.innerHTML = '<div class="defpop__in"><p class="defpop__t">' + esc(g.term) + ' <span class="pg">' + esc(chTag(g.ch)) + ', p.&nbsp;' + esc(g.page) + '</span></p><p class="defpop__d">' + esc(g.def) + '</p><p class="defpop__a"><a href="#/glossary">Glossary</a><button type="button" class="btn" data-defclose>Close</button></p></div>';
    box.hidden = false;
    var b = box.querySelector('[data-defclose]'); if (b) b.focus();
  }
  function hideDef() { var box = document.getElementById('defpop'); if (box) box.hidden = true; }
  document.addEventListener('click', function (e) {
    var tm = e.target.closest ? e.target.closest('.term[data-term]') : null;
    if (tm) { showDef(tm.getAttribute('data-term')); return; }
    if (e.target.closest && (e.target.closest('[data-defclose]') || !e.target.closest('.defpop'))) hideDef();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideDef(); });
  window.addEventListener('hashchange', hideDef);

  /* ---------- reading blocks ---------- */
  function blockHTML(b) {
    if (b.t === 'p') return '<p>' + fmt(b.text) + '</p>';
    if (b.t === 'list') return '<ul>' + arr(b.items).map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>';
    if (b.t === 'steps') return '<ol>' + arr(b.items).map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ol>';
    if (b.t === 'table') return '<div class="table-wrap"><table><thead><tr>' + arr(b.head).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      arr(b.rows).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + fmt(c, true) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    if (b.t === 'callout') return '<div class="callout callout--' + esc(b.kind || 'key') + '"><p class="callout__title">' + esc(b.title || '') + '</p>' + fmt(b.text) + '</div>';
    return '';
  }
  function blockText(b) {
    if (b.t === 'p' || b.t === 'callout') return (b.title ? b.title + '. ' : '') + b.text;
    if (b.t === 'list' || b.t === 'steps') return arr(b.items).join(' ');
    if (b.t === 'table') return arr(b.head).join(' ') + ' ' + arr(b.rows).map(function (r) { return r.join(' '); }).join(' ');
    return '';
  }

  /* ---------- section list: beside the text on wide landscape screens, "Jump to a section" bar elsewhere ---------- */
  function jumpNav(entries, label, cls) {
    return '<nav class="jumpnav' + (cls ? ' ' + cls : '') + '" aria-label="' + esc(label) + '"><ol>' + entries.map(function (x, i) {
      return '<li><a href="#" data-jump="' + esc(x.id) + '"><span class="jumpnav__n">' + (i + 1) + '</span><span class="jumpnav__t">' + esc(x.h) + '</span></a></li>';
    }).join('') + '</ol></nav>';
  }
  function secBlock(entries, inner) {
    if (entries.length < 2) return inner;
    return '<div class="jump no-print"><details><summary><span class="jump__l">Jump to a section</span><span class="jump__cur" data-jump-cur></span></summary>' + jumpNav(entries, 'Jump to a section') + '</details></div>' +
      '<div class="readgrid">' + jumpNav(entries, 'Sections on this page', 'jumpnav--side no-print') + '<div class="readcol">' + inner + '</div></div>';
  }
  var spyFn = null;
  function stopSpy() { if (spyFn) { window.removeEventListener('scroll', spyFn); window.removeEventListener('resize', spyFn); spyFn = null; } }
  function startSpy() {
    stopSpy();
    var links = main.querySelectorAll('.jumpnav a[data-jump]'), jb = main.querySelector('.jump'), cur = main.querySelector('[data-jump-cur]'), ids = [], targets = [], i;
    if (!links.length) return;
    for (i = 0; i < links.length; i++) { var id = links[i].getAttribute('data-jump'); if (ids.indexOf(id) < 0) { ids.push(id); targets.push(document.getElementById(id)); } }
    var last = null, ticking = false;
    function mark(k) {
      last = k;
      for (var j = 0; j < links.length; j++) {
        var on = links[j].getAttribute('data-jump') === ids[k];
        links[j].classList.toggle('is-current', on);
        if (on) {
          links[j].setAttribute('aria-current', 'true');
          var nav = links[j].closest('.jumpnav');
          if (nav && nav.classList.contains('jumpnav--side') && nav.scrollHeight > nav.clientHeight) nav.scrollTop = Math.max(0, links[j].offsetTop - nav.clientHeight / 2);
        } else links[j].removeAttribute('aria-current');
      }
      if (cur) cur.textContent = (k + 1) + ' of ' + ids.length;
    }
    function run() {
      ticking = false;
      if (!targets[0] || !document.body.contains(targets[0])) { stopSpy(); return; }
      var line = headerH() + (jb && jb.offsetHeight ? jb.offsetHeight : 0) + 24, k = 0;
      for (var j = 0; j < targets.length; j++) if (targets[j] && targets[j].getBoundingClientRect().top <= line) k = j;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) k = targets.length - 1;
      if (k !== last) mark(k);
    }
    spyFn = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(run); } };
    window.addEventListener('scroll', spyFn, { passive: true }); window.addEventListener('resize', spyFn);
    mark(0); run();
  }
  main.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-jump]') : null; if (!a) return;
    e.preventDefault();
    var el = document.getElementById(a.getAttribute('data-jump')), d = a.closest('details');
    if (d) d.removeAttribute('open');
    if (el) el.scrollIntoView({ block: 'start' });
  });
  window.addEventListener('hashchange', stopSpy);

  /* ---------- Chapters ---------- */
  TITLES.chapters = 'Chapters';
  VIEWS.chapters = function () {
    var read = store.get('read', null) || {}, best = store.get('best', null) || {};
    return page(head('Chapters', BOOK + ' (Gillihan, 2018). Paraphrased study guides with book page numbers.') +
      '<div class="stack">' + CH.map(function (c) {
        var k = deckCounts(c.n), hw = arr(c.homework).length;
        return '<a class="row row--ch" href="#/chapter/' + c.n + '"><span class="row__num">' + (c.n === 11 ? '+' : c.n) + '</span><span><h3>' + esc(c.title) + '</h3><p>pp. ' + esc(c.pages) + ' · ' + k.seen + '/' + k.total + ' cards started' +
          (best[c.n] !== undefined ? ' · quiz best ' + best[c.n] + '%' : '') + (hw ? ' · homework ' + hwCount(c) + '/' + hw : '') + '</p></span>' + (read[c.n] ? '<span class="badge badge--ok">Read</span>' : '') + '</a>';
      }).join('') + '</div>' +
      '<h2>How to study a chapter</h2><div class="card"><ol class="steps"><li>Read the guide. Tap any underlined term for its definition.</li><li>Open each strategy to see its steps and how to explain it to a patient.</li><li>Do the chapter flashcards, then the quiz.</li><li>Practise with the chapter’s tool (thought record, activation planner, exposure ladder and others).</li><li>Tick off the homework, then read the Tagalog teaching points aloud.</li></ol></div>');
  };
  VIEWS.chapter = function (n) {
    var c = chOf(n); if (!c) return missingView();
    var read = store.get('read', null) || {}, k = deckCounts(c.n), hw = hwMap();
    var qn = QUIZ.filter(function (q) { return q.ch === c.n; }).length;
    var ts = TECH.filter(function (x) { return x.ch === c.n; });
    noteVisit('#/chapter/' + c.n, chName(c), 'pp. ' + c.pages);
    var entries = arr(c.sections).map(function (s) { return { id: 's-' + s.id, h: s.title }; });
    var inner = arr(c.sections).map(function (s) {
      return '<section class="note" id="s-' + esc(s.id) + '"><h2>' + esc(s.title) + pg(s.pages) + '</h2><div class="prose">' + arr(s.blocks).map(blockHTML).join('') + '</div></section>';
    }).join('');
    if (arr(c.cases).length) {
      entries.push({ id: 's-x-cases', h: 'Cases in this chapter' });
      inner += '<section class="note" id="s-x-cases"><h2>Cases in this chapter</h2>' + c.cases.map(function (v) {
        return '<div class="card vign"><p class="card__k">' + esc(v.name) + pg(v.page) + '</p><p>' + esc(v.summary) + '</p><p><strong>Teaching point.</strong> ' + esc(v.lesson) + '</p></div>';
      }).join('') + '</section>';
    }
    if (ts.length) {
      entries.push({ id: 's-x-tech', h: 'Strategies' });
      inner += '<section class="note" id="s-x-tech"><h2>Strategies in this chapter</h2><div class="stack">' + ts.map(techRow).join('') + '</div></section>';
    }
    if (arr(c.homework).length) {
      entries.push({ id: 's-x-hw', h: 'Homework' });
      inner += '<section class="note" id="s-x-hw"><h2>Homework</h2>' + hwListHTML(c, hw) + '</section>';
    }
    var tools = CH_TOOLS[c.n] || [];
    return page(head(chName(c), 'Book pages ' + c.pages, ['#/chapters', 'Chapters']) +
      '<p class="lead">' + esc(c.strapline) + '</p>' +
      '<p class="actions"><a class="btn btn--solid" href="#/review/' + c.n + '">Flashcards (' + k.total + ')</a> <a class="btn" href="#/quiz/' + c.n + '">Quiz (' + qn + ')</a> ' + (TL[c.n] ? '<a class="btn" href="#/tagalog/' + c.n + '">Tagalog</a> ' : '') +
        '<button type="button" class="btn" data-act="read" data-n="' + c.n + '" aria-pressed="' + (!!read[c.n]) + '">' + (read[c.n] ? 'Marked as read' : 'Mark as read') + '</button></p>' +
      (tools.length ? '<div class="chips" style="margin-bottom:18px">' + tools.map(function (x) { return '<a class="chip" href="' + x[0] + '">' + esc(x[1]) + '</a>'; }).join('') + '</div>' : '') +
      (arr(c.objectives).length ? '<div class="callout callout--good"><p class="callout__title">After this chapter you can</p><ul class="tight">' + c.objectives.map(function (o) { return '<li>' + esc(String(o).replace(/^After this chapter,? you can\s*/i, '')) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="callout"><p class="callout__title">High-yield</p><ul class="tight">' + arr(c.highYield).map(function (h) { return '<li>' + fmt(h.text) + pg(h.page) + '</li>'; }).join('') + '</ul></div>' +
      secBlock(entries, inner) +
      '<p class="actions">' + (chOf(c.n - 1) ? '<a class="btn" href="#/chapter/' + (c.n - 1) + '">‹ ' + esc(chLabel(chOf(c.n - 1))) + '</a> ' : '') + (chOf(c.n + 1) ? '<a class="btn" href="#/chapter/' + (c.n + 1) + '">' + esc(chLabel(chOf(c.n + 1))) + ' ›</a>' : '') + '</p>');
  };
  AFTER.chapter = function () { startSpy(); };
  var CH_TOOLS = {
    3: [['#/activate', 'Activation planner']],
    4: [['#/errors', 'Thinking error drill'], ['#/record', 'Thought record trainer'], ['#/arrow', 'Downward arrow']],
    5: [['#/arrow', 'Downward arrow and core beliefs']],
    8: [['#/ladder', 'Exposure ladder'], ['#/ladder/safety', 'Safety behaviour drill'], ['#/ladder/types', 'Faces of fear drill']]
  };

  /* ---------- Homework ---------- */
  function hwListHTML(c, m) {
    return '<ul class="skills">' + arr(c.homework).map(function (h) {
      return '<li class="skill"><button type="button" class="skill__b" data-act="hw" data-id="' + esc(h.id) + '" aria-pressed="' + (!!m[h.id]) + '" aria-label="Mark as done">' + icon('check', 'skill__ico') + '</button><span class="skill__t">' + esc(h.text) + pg(h.page) + '</span></li>';
    }).join('') + '</ul>';
  }
  TITLES.homework = 'Homework checklist';
  VIEWS.homework = function () {
    var m = hwMap(), total = 0, done = 0;
    CH.forEach(function (c) { total += arr(c.homework).length; done += hwCount(c); });
    return page(head('Homework checklist', 'Every chapter ends with practice. Tick each item when you have done it yourself.') +
      '<div class="card" style="margin-bottom:18px"><p style="margin:0 0 10px"><strong>' + done + ' of ' + total + '</strong> done</p>' + bar(pct(done, total)) + '</div>' +
      CH.filter(function (c) { return arr(c.homework).length; }).map(function (c) {
        return '<h2><a href="#/chapter/' + c.n + '">' + esc(chName(c)) + '</a> <span class="pg">' + hwCount(c) + '/' + c.homework.length + '</span></h2>' + hwListHTML(c, m);
      }).join(''));
  };

  /* ---------- Strategy finder (Think, Act, Be) ---------- */
  var FIND = { strand: '', problem: '' };
  function techRow(x) {
    return '<a class="row row--sm" href="#/technique/' + encodeURIComponent(x.id) + '"><span class="row__n tab-' + esc(x.strand) + '">' + esc(STRAND[x.strand].charAt(0)) + '</span><span><h3>' + esc(x.name) + '</h3><p class="row__meta">' + esc(STRAND[x.strand]) + ' · ' + esc(chTag(x.ch)) + ', p. ' + esc(x.page) + '</p></span></a>';
  }
  TITLES.finder = 'Strategy finder';
  VIEWS.finder = function () {
    var list = TECH.filter(function (x) { return (!FIND.strand || x.strand === FIND.strand) && (!FIND.problem || x.problems.indexOf(FIND.problem) > -1); });
    var used = {}; TECH.forEach(function (x) { x.problems.forEach(function (p) { used[p] = 1; }); });
    return page(head('Strategy finder', 'Every strategy in the book, sorted the way the author sorts them: Think (cognitive), Act (behavioural) and Be (mindfulness).') +
      '<p class="card__k">Strand</p><div class="filters" role="group" aria-label="Strand"><button type="button" class="filter" data-act="find" data-k="strand" data-v="" aria-pressed="' + (!FIND.strand) + '">All</button>' +
        ['think', 'act', 'be'].map(function (s) { return '<button type="button" class="filter" data-act="find" data-k="strand" data-v="' + s + '" aria-pressed="' + (FIND.strand === s) + '">' + STRAND[s] + ' · ' + STRAND_SUB[s] + '</button>'; }).join('') + '</div>' +
      '<p class="card__k" style="margin-top:14px">Problem</p><div class="filters" role="group" aria-label="Problem"><button type="button" class="filter" data-act="find" data-k="problem" data-v="" aria-pressed="' + (!FIND.problem) + '">All</button>' +
        PROBLEMS.filter(function (p) { return used[p[0]]; }).map(function (p) { return '<button type="button" class="filter" data-act="find" data-k="problem" data-v="' + p[0] + '" aria-pressed="' + (FIND.problem === p[0]) + '">' + esc(p[1]) + '</button>'; }).join('') + '</div>' +
      '<p class="muted" style="margin:16px 0 10px">' + plural(list.length, 'strategy', 'strategies') + '</p>' +
      (list.length ? '<div class="stack">' + list.map(techRow).join('') + '</div>' : '<div class="empty"><h2>No strategy matches both filters</h2><p>Clear one filter to see more.</p></div>'));
  };
  VIEWS.technique = function (id) {
    var x = byId(TECH, id); if (!x) return missingView();
    var c = chOf(x.ch);
    return page(head(x.name, STRAND[x.strand] + ' (' + STRAND_SUB[x.strand].toLowerCase() + ') · ' + (c ? chName(c) : '') + ', p. ' + x.page, ['#/finder', 'Strategy finder']) +
      '<p class="lead">' + fmt(x.what) + '</p>' +
      '<div class="chips" style="margin-bottom:18px">' + x.problems.map(function (p) { var q = PROBLEMS.filter(function (z) { return z[0] === p; })[0]; return '<span class="badge badge--soft">' + esc(q ? q[1] : p) + '</span>'; }).join('') + '</div>' +
      '<h2>How to do it</h2><div class="card"><ol class="steps">' + x.how.map(function (s) { return '<li>' + fmt(s) + '</li>'; }).join('') + '</ol></div>' +
      '<h2>Explain it to a patient</h2><div class="card tl2"><p class="card__k">English</p><p class="tl2__en">' + esc(x.patient_en) + '</p><p class="card__k">Tagalog <span class="badge badge--soft">Draft for review</span></p><p class="tl2__tl" lang="fil">' + esc(x.patient_tl) + '</p></div>' +
      '<p class="actions">' + (c ? '<a class="btn" href="#/chapter/' + c.n + '">Open ' + esc(chLabel(c)) + '</a>' : '') + '</p>');
  };
  TITLES.technique = 'Strategy';

  /* ---------- Flashcards (spaced repetition) ---------- */
  var FC = null;
  function scopeName(scope) { if (scope === 'all') return 'All chapters'; var c = chOf(scope); return c ? chName(c) : 'Chapter ' + scope; }
  function pickerHTML(base, line) {
    return '<div class="stack"><a class="row row--sm" href="#/' + base + '/all"><span class="row__n">All</span><span><h3>All chapters</h3><p class="row__meta">' + esc(line('all')) + '</p></span></a>' +
      CH.map(function (c) { return '<a class="row row--sm" href="#/' + base + '/' + c.n + '"><span class="row__n">' + (c.n === 11 ? '+' : c.n) + '</span><span><h3>' + esc(c.title) + '</h3><p class="row__meta">' + esc(line(c.n)) + '</p></span></a>'; }).join('') + '</div>';
  }
  TITLES.review = 'Flashcards';
  VIEWS.review = function (scope, mode) {
    if (!scope) {
      FC = null;
      return page(head('Flashcards', 'Spaced repetition: cards you find hard come back sooner. Up to ' + NEW_PER_DAY + ' new cards a day.') +
        pickerHTML('review', function (s) { var k = deckCounts(s); return k.due + ' due · ' + k.fresh + ' new · ' + k.total + ' cards'; }));
    }
    if (scope !== 'all' && !chOf(scope)) return missingView();
    var cs = deckCards(scope), queue;
    if (mode === 'all') queue = shuffle(cs);
    else {
      var due = shuffle(cs.filter(function (c) { return isDue(c.id); }));
      var room = Math.max(0, NEW_PER_DAY - newSeenToday());
      queue = due.concat(cs.filter(function (c) { return !SRS[c.id]; }).slice(0, room));
    }
    FC = { scope: scope, mode: mode || '', queue: queue, i: 0, flipped: false, done: 0, total: queue.length };
    return page(head('Flashcards', scopeName(scope), ['#/review', 'Flashcards']) + '<div id="fc"></div>');
  };
  function fcPaint() {
    var box = document.getElementById('fc'); if (!box || !FC) return;
    if (FC.i >= FC.queue.length) {
      var k = deckCounts(FC.scope);
      box.innerHTML = '<div class="result-card"><h2 style="margin-top:0">' + (FC.total ? 'Session finished' : 'Nothing due right now') + '</h2><p>' + (FC.total ? 'You reviewed ' + plural(FC.done, 'card') + '.' : 'You are up to date for this deck.') + ' ' + k.seen + ' of ' + k.total + ' cards started.</p>' +
        '<p class="actions"><a class="btn btn--solid" href="#/review/' + esc(FC.scope) + '/all">Go through every card</a> <a class="btn" href="#/review">Choose another deck</a> <a class="btn" href="#/quiz/' + esc(FC.scope) + '">Take the quiz</a></p></div>';
      return;
    }
    var c = FC.queue[FC.i], s = SRS[c.id];
    box.innerHTML = '<div class="tally"><span>' + (FC.i + 1) + ' / ' + FC.queue.length + '</span><div class="tally__bar"><span class="tally__known" style="width:' + pct(FC.i, FC.queue.length) + '%"></span></div></div>' +
      '<div class="fcard' + (FC.flipped ? ' is-flipped' : '') + '" data-act="fc-flip" tabindex="0" role="button" aria-label="' + (FC.flipped ? 'Answer shown' : 'Show answer') + '"><div class="fcard__top"><span class="fcard__tag">' + esc(chTag(c.ch)) + '</span><span>' + (s ? 'Seen before' : 'New') + ' · p. ' + esc(c.page) + '</span></div>' +
      '<p class="fcard__q">' + esc(c.q) + '</p>' + (FC.flipped ? '<div class="fcard__a"><p>' + esc(c.a) + '</p></div>' : '<p class="fcard__hint">Say the answer, then tap to check.</p>') + '</div>' +
      (FC.flipped ? '<div class="rate">' + [[1, 'Again'], [2, 'Hard'], [3, 'Good'], [4, 'Easy']].map(function (r) {
        return '<button type="button" class="btn rate__b rate__b--' + r[0] + '" data-act="fc-rate" data-g="' + r[0] + '"><span>' + r[1] + '</span><small>' + ivLabel(srsNext(s, r[0]).i) + '</small></button>';
      }).join('') + '</div>' : '<p class="actions"><button type="button" class="btn btn--solid" data-act="fc-flip">Show answer</button></p>') +
      '<p class="kbd-help"><kbd>Space</kbd> show answer · <kbd>1</kbd> to <kbd>4</kbd> rate</p>';
  }
  function fcRate(g) {
    if (!FC || !FC.flipped) return;
    var c = FC.queue[FC.i];
    if (!SRS[c.id]) store.set('newToday', { day: today(), n: newSeenToday() + 1 });
    SRS[c.id] = srsNext(SRS[c.id], g); saveSRS();
    if (g === 1) FC.queue.push(c);
    FC.done++; FC.i++; FC.flipped = false; fcPaint();
  }
  AFTER.review = function () { fcPaint(); };
  document.addEventListener('keydown', function (e) {
    if (!FC || !document.getElementById('fc') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    if (e.key === ' ' && !FC.flipped && FC.i < FC.queue.length) { e.preventDefault(); FC.flipped = true; fcPaint(); }
    else if (/^[1-4]$/.test(e.key) && FC.flipped) { e.preventDefault(); fcRate(Number(e.key)); }
  });

  /* ---------- Multiple-choice engine (quiz and drills) ---------- */
  var MCQ = null;
  function mcqStart(cfg) {   // cfg: { items:[{id,q,options,answer,why,tag,page}], statKey, grid, requeue, done(right,total) -> html }
    MCQ = { cfg: cfg, queue: cfg.items.map(function (it) {
      var order = shuffle(it.options.map(function (o, i) { return i; }));
      if (cfg.keepOrder) order = it.options.map(function (o, i) { return i; });
      return { it: it, order: order };
    }), i: 0, right: 0, first: cfg.items.length, picked: null, seen: {} };
  }
  function mcqPaint() {
    var box = document.getElementById('mcq'); if (!box || !MCQ) return;
    var cfg = MCQ.cfg;
    if (MCQ.i >= MCQ.queue.length) {
      box.innerHTML = '<div class="result-card"><h2 style="margin-top:0">' + MCQ.right + ' of ' + MCQ.first + ' right first time (' + pct(MCQ.right, MCQ.first) + '%)</h2>' + (cfg.done ? cfg.done(MCQ.right, MCQ.first) : '') + '</div>';
      return;
    }
    var cur = MCQ.queue[MCQ.i], it = cur.it, answered = MCQ.picked !== null;
    box.innerHTML = '<div class="tally"><span>' + (MCQ.i + 1) + ' / ' + MCQ.queue.length + '</span><div class="tally__bar"><span class="tally__known" style="width:' + pct(MCQ.i, MCQ.queue.length) + '%"></span></div></div>' +
      '<div class="q-card"><p class="q-card__tag">' + esc(it.tag || '') + '</p><p class="q-card__q">' + esc(it.q) + '</p><div class="opts' + (cfg.grid ? ' opts--grid' : '') + '">' + cur.order.map(function (oi, pos) {
        var cls = '';
        if (answered) cls = oi === it.answer ? ' is-correct' : (oi === MCQ.picked ? ' is-wrong' : ' is-dim');
        return '<button type="button" class="opt' + cls + '" data-act="mcq-pick" data-o="' + oi + '"' + (answered ? ' disabled' : '') + '><span class="opt__k">' + 'ABCD'.charAt(pos) + '</span><span>' + esc(it.options[oi]) + '</span></button>';
      }).join('') + '</div>' +
      (answered ? '<div class="why"><p class="verdict ' + (MCQ.picked === it.answer ? 'is-right">Correct' : 'is-wrong">Not quite') + '</p><p>' + esc(it.why || '') + (it.page ? pg(it.page) : '') + '</p></div>' : '') + '</div>' +
      (answered ? '<p class="actions"><button type="button" class="btn btn--solid" data-act="mcq-next">' + (MCQ.i + 1 >= MCQ.queue.length ? 'See result' : 'Next') + '</button></p>' : '');
    if (answered) { var nb = box.querySelector('[data-act="mcq-next"]'); if (nb) nb.focus({ preventScroll: true }); }
  }
  function mcqPick(oi) {
    if (!MCQ || MCQ.picked !== null) return;
    var cur = MCQ.queue[MCQ.i], ok = oi === cur.it.answer, firstTime = !MCQ.seen[cur.it.id];
    MCQ.picked = oi; MCQ.seen[cur.it.id] = 1;
    if (firstTime) { if (ok) MCQ.right++; if (MCQ.cfg.statKey) bump(MCQ.cfg.statKey, cur.it.id, ok); }
    if (!ok && MCQ.cfg.requeue) MCQ.queue.push({ it: cur.it, order: shuffle(cur.order) });
    mcqPaint();
  }
  function pickRound(items, statKey, n) {   // favour items not yet answered correctly
    var s = stats(statKey), fresh = shuffle(items.filter(function (it) { return !(s[it.id] && s[it.id][0] > 0); })), old = shuffle(items.filter(function (it) { return s[it.id] && s[it.id][0] > 0; }));
    return shuffle(fresh.concat(old).slice(0, n));
  }
  function distract(all, correct, n) { return shuffle(all.filter(function (x) { return x !== correct; })).slice(0, n); }

  TITLES.quiz = 'Quiz';
  VIEWS.quiz = function (scope) {
    if (!scope) {
      MCQ = null;
      var best = store.get('best', null) || {};
      return page(head('Quiz', 'Ten single-best-answer questions a round. Questions you have not yet got right come first.') +
        pickerHTML('quiz', function (s) { var qs = s === 'all' ? QUIZ : QUIZ.filter(function (q) { return String(q.ch) === String(s); }); return rightCount('quiz', qs) + ' of ' + qs.length + ' answered correctly' + (best[s] !== undefined ? ' · best ' + best[s] + '%' : ''); }));
    }
    if (scope !== 'all' && !chOf(scope)) return missingView();
    var qs = scope === 'all' ? QUIZ : QUIZ.filter(function (q) { return String(q.ch) === String(scope); });
    mcqStart({
      items: pickRound(qs, 'quiz', 10).map(function (q) { return { id: q.id, q: q.q, options: q.options, answer: q.answer, why: q.why, page: q.page, tag: chTag(q.ch) }; }),
      statKey: 'quiz',
      done: function (r, n) {
        var best = store.get('best', null) || {}, p = pct(r, n);
        if (best[scope] === undefined || p > best[scope]) { best[scope] = p; store.set('best', best); }
        return '<p>' + rightCount('quiz', qs) + ' of ' + qs.length + ' questions in this set answered correctly so far.</p><p class="actions"><a class="btn btn--solid" href="#/quiz/' + esc(scope) + '" data-act="again">New round</a> <a class="btn" href="#/review/' + esc(scope) + '">Flashcards</a> <a class="btn" href="#/quiz">Choose another set</a></p>';
      }
    });
    return page(head('Quiz', scopeName(scope), ['#/quiz', 'Quiz']) + '<div id="mcq"></div>');
  };
  AFTER.quiz = function () { mcqPaint(); };

  /* ---------- High-yield and glossary ---------- */
  TITLES.highyield = 'High-yield';
  VIEWS.highyield = function () {
    return page(head('High-yield', 'The must-know points of each chapter on one page.') + CH.map(function (c) {
      return '<h2><a href="#/chapter/' + c.n + '">' + esc(chName(c)) + '</a></h2><div class="card"><ul class="tight">' + arr(c.highYield).map(function (h) { return '<li>' + fmt(h.text) + pg(h.page) + '</li>'; }).join('') + '</ul></div>';
    }).join(''));
  };
  TITLES.glossary = 'Glossary';
  VIEWS.glossary = function () {
    var list = GLOSS.slice().sort(function (a, b) { return a.term.toLowerCase() < b.term.toLowerCase() ? -1 : 1; });
    return page(head('Glossary', plural(list.length, 'term') + ', defined as the book uses them. In the chapter guides, tap any underlined term to see its meaning.') +
      '<p><label class="lbl" for="gl-q">Filter terms</label><input class="field" id="gl-q" type="search" autocomplete="off" placeholder="Type part of a term"></p>' +
      '<dl class="gloss">' + list.map(function (g) { return '<div class="gloss__i" data-t="' + esc((g.term + ' ' + g.def).toLowerCase()) + '"><dt>' + esc(g.term) + ' <a class="pg" href="#/chapter/' + g.ch + '">' + esc(chTag(g.ch)) + ', p.&nbsp;' + esc(g.page) + '</a></dt><dd>' + esc(g.def) + '</dd></div>'; }).join('') + '</dl>');
  };
  AFTER.glossary = function () {
    var q = document.getElementById('gl-q'); if (!q) return;
    q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase(), items = main.querySelectorAll('.gloss__i');
      for (var i = 0; i < items.length; i++) items[i].hidden = !!v && items[i].getAttribute('data-t').indexOf(v) < 0;
    });
  };

  /* ---------- Tagalog teaching points ---------- */
  TITLES.tagalog = 'Tagalog';
  VIEWS.tagalog = function (n) {
    if (!n) {
      return page(head('Tagalog: teach it to a patient', 'Key points and ready phrases for explaining each chapter’s skills in Tagalog.') +
        '<div class="callout callout--box"><p class="callout__title">Draft for review</p>The Tagalog text is a draft for Dr. Navarro’s review. Adjust the wording to the patient in front of you.</div>' +
        '<div class="stack">' + CH.filter(function (c) { return TL[c.n]; }).map(function (c) {
          return '<a class="row row--sm" href="#/tagalog/' + c.n + '"><span class="row__n">' + (c.n === 11 ? '+' : c.n) + '</span><span><h3 lang="fil">' + esc(TL[c.n].title) + '</h3><p class="row__meta">' + esc(c.title) + '</p></span></a>';
        }).join('') + '</div>');
    }
    var c = chOf(n), x = TL[n]; if (!c || !x) return missingView();
    var ts = TECH.filter(function (z) { return z.ch === c.n; });
    return page(head(x.title, chName(c), ['#/tagalog', 'Tagalog']) +
      '<div class="callout callout--box"><p class="callout__title">Draft for review</p>Tagalog draft, pending Dr. Navarro’s review.</div>' +
      '<h2>Mga pangunahing punto</h2><div class="card"><ol class="steps" lang="fil">' + arr(x.points).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol></div>' +
      '<h2>Mga puwedeng sabihin sa pasyente</h2><div class="stack">' + arr(x.phrases).map(function (p) { return '<div class="card tl2"><p class="tl2__tl" lang="fil">' + esc(p.tl) + '</p><p class="tl2__en">' + esc(p.en) + '</p></div>'; }).join('') + '</div>' +
      (ts.length ? '<h2>Paliwanag ng bawat strategy</h2><div class="stack">' + ts.map(function (z) { return '<div class="card tl2"><p class="card__k"><a href="#/technique/' + encodeURIComponent(z.id) + '">' + esc(z.name) + '</a></p><p class="tl2__tl" lang="fil">' + esc(z.patient_tl) + '</p><p class="tl2__en">' + esc(z.patient_en) + '</p></div>'; }).join('') + '</div>' : '') +
      (TL_TOOLS[c.n] && TLX(c.n) ? '<h2>Mga tool sa Tagalog</h2><p class="muted">These open with the patient wording in Tagalog. Switch back to English on any tool page.</p><div class="stack">' + TL_TOOLS[c.n].map(function (t) { return '<a class="row row--sm" href="' + t[0] + '" data-act="tl-on"><span class="row__ico">' + icon('chat') + '</span><span><h3>' + esc(t[1]) + '</h3><p class="row__meta" lang="fil">' + esc(t[2]) + '</p></span></a>'; }).join('') + '</div>' : '') +
      '<p class="actions"><a class="btn" href="#/chapter/' + c.n + '">Open ' + esc(chLabel(c)) + '</a></p>');
  };
  var TL_TOOLS = {
    2: [['#/goals', 'Goal-setting workshop', 'Mga tanong sa bawat bahagi ng buhay at pagsusuri ng goal']],
    6: [['#/practice', 'Mindfulness practice', 'Mga hakbang at guided timer sa Tagalog']],
    7: [['#/ontask', 'Stay on task', 'Mga sagot sa mga dahilan para ipagpaliban']],
    9: [['#/anger/shoulds', 'Question the “shoulds”', 'Mga “dapat”, at mga pampakalmang salita'], ['#/practice/anger-meditation', 'Meditation for managing anger', 'Meditasyon para sa galit']],
    10: [['#/practice/pmr', 'Progressive muscle relaxation', 'Gabay sa pag-relax ng mga kalamnan'], ['#/selfcare/sleep', 'Sleep guidelines', 'Mga gabay para sa maayos na tulog'], ['#/selfcare/gratitude', 'Gratitude log', 'Pasasalamat']],
    11: [['#/plan', 'My staying-well plan', 'Plano para manatiling maayos']]
  };

  /* ---------- Thinking error drill (Chapter 4) ---------- */
  TITLES.errors = 'Thinking error drill';
  VIEWS.errors = function (mode) {
    var E = arr(ex(4).thinkingErrors), D = arr(ex(4).errorDrill).map(function (d, i) { d.id = d.id || 'e' + i; return d; });
    if (mode === 'drill') {
      var names = E.map(function (e) { return e.name; });
      mcqStart({
        items: pickRound(D, 'errors', 12).map(function (d) {
          var e = byId(E, d.error), nm = e ? e.name : d.error, opts = shuffle([nm].concat(distract(names, nm, 3)));
          return { id: d.id, q: '“' + d.statement + '”', options: opts, answer: opts.indexOf(nm), why: nm + '. ' + d.why, tag: 'Which thinking error?' };
        }),
        statKey: 'errors', requeue: true, keepOrder: true,
        done: function () { return '<p>' + rightCount('errors', D) + ' of ' + D.length + ' statements named correctly so far. Missed ones came back until you got them.</p><p class="actions"><a class="btn btn--solid" href="#/errors/drill" data-act="again">New round</a> <a class="btn" href="#/errors">Review the errors</a> <a class="btn" href="#/record">Thought record trainer</a></p>'; }
      });
      return page(head('Thinking error drill', 'Name the error in each thought.', ['#/errors', 'Thinking errors']) + '<div id="mcq"></div>');
    }
    MCQ = null;
    return page(head('Thinking errors', 'The book’s list of thinking errors from Chapter 4, with a drill to practise naming them.', ['#/chapter/4', 'Chapter 4']) +
      '<p class="actions"><a class="btn btn--solid" href="#/errors/drill">Start the drill</a> <span class="muted">' + rightCount('errors', D) + ' of ' + D.length + ' named correctly</span></p>' +
      '<div class="stack">' + E.map(function (e) { return '<div class="card"><p class="card__k">' + esc(e.name) + '</p><p>' + esc(e.description) + '</p><p class="muted" style="font-style:italic">“' + esc(e.example) + '”</p></div>'; }).join('') + '</div>');
  };
  AFTER.errors = function () { mcqPaint(); };

  /* ---------- Worksheet form helpers ---------- */
  function fieldHTML(f, rec) {
    var v = rec[f.k] == null ? '' : rec[f.k], id = 'f-' + f.k;
    var h = '<div class="wsf"><label class="lbl" for="' + id + '">' + esc(f.label) + '</label>' + (f.hint ? '<p class="muted wsf__h">' + esc(f.hint) + '</p>' : '');
    if (f.type === 'text') h += '<input class="field" id="' + id + '" data-wsk="' + f.k + '" value="' + esc(v) + '" autocomplete="off">';
    else if (f.type === 'chips') h += '<div class="filters" id="' + id + '">' + f.options.map(function (o) { return '<button type="button" class="filter" data-act="ws-chip" data-k="' + f.k + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (arr(v).indexOf(o[0]) > -1) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    else h += '<textarea class="field" id="' + id + '" rows="' + (f.rows || 3) + '" data-wsk="' + f.k + '">' + esc(v) + '</textarea>';
    return h + '</div>';
  }
  function wsFormHTML(key, rec, fields) { return '<div class="card" data-ws="' + key + '" data-id="' + esc(rec.id) + '">' + fields.map(function (f) { return f.h ? '<h2 style="margin-top:8px">' + esc(f.h) + '</h2>' : fieldHTML(f, rec); }).join('') + '</div>'; }
  function wsListHTML(key, base, titleOf, emptyText) {
    var list = wsList(key);
    return (list.length ? '<div class="stack">' + list.map(function (r) {
      return '<a class="row row--sm" href="#/' + base + '/' + esc(r.id) + '"><span class="row__ico">' + icon('note') + '</span><span><h3>' + esc(clip(titleOf(r), 70) || 'Untitled') + '</h3><p class="row__meta">' + esc(shortDate(r.updated || r.created)) + '</p></span></a>';
    }).join('') + '</div>' : '<p class="muted">' + esc(emptyText) + '</p>') +
      '<p class="actions"><button type="button" class="btn btn--solid" data-act="ws-new" data-ws="' + key + '" data-base="' + base + '">New</button></p>';
  }
  function wsActions(key, id, base) {
    return '<p class="actions no-print"><a class="btn btn--solid" href="#/' + base + '">Done</a> <button type="button" class="btn" data-act="print">Print</button> <button type="button" class="btn" data-act="ws-del" data-ws="' + key + '" data-id="' + esc(id) + '" data-base="' + base + '">Delete</button> <span class="muted" id="ws-saved" role="status"></span></p>';
  }
  var wsTimer = null;
  main.addEventListener('input', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-wsk'); if (!k) return;
    var f = el.closest('[data-ws]'); if (!f) return;
    wsUpdate(f.getAttribute('data-ws'), f.getAttribute('data-id'), function (r) { r[k] = el.value; });
    var s = document.getElementById('ws-saved');
    if (s) { s.textContent = 'Saved'; clearTimeout(wsTimer); wsTimer = setTimeout(function () { s.textContent = ''; }, 1500); }
  });
  function chainHTML(start, steps, end, endLabel) {
    return '<ol class="chain"><li class="chain__n"><span class="chain__k">Automatic thought</span>' + esc(start) + '</li>' + arr(steps).map(function (s) {
      return '<li class="chain__q">If that were true, what would it mean?</li><li class="chain__n">' + esc(s) + '</li>';
    }).join('') + (end ? '<li class="chain__q">If that were true, what would it mean?</li><li class="chain__n chain__n--label"><span class="chain__k">' + esc(endLabel || 'Core belief') + '</span>' + esc(end) + '</li>' : '') + '</ol>';
  }

  /* ---------- Thought record trainer (Chapter 4) ---------- */
  TITLES.record = 'Thought record trainer';
  function recFields() {
    var E = arr(ex(4).thinkingErrors).map(function (e) { return [e.id, e.name]; });
    return [
      { h: 'Record the thought' },
      { k: 'event', label: 'Event', hint: 'What happened? Just the facts.' },
      { k: 'thoughts', label: 'Thought(s)', hint: 'What went through your mind?' },
      { k: 'emotions', label: 'Emotion(s)', hint: 'What did you feel?', type: 'text' },
      { k: 'behaviors', label: 'Behaviour(s)', hint: 'What did you do?', type: 'text' },
      { h: 'Follow the facts' },
      { k: 'evidenceFor', label: 'Evidence for my thought' },
      { k: 'evidenceAgainst', label: 'Evidence against my thought' },
      { k: 'errors', label: 'Were there any errors in your thinking?', type: 'chips', options: E },
      { k: 'newThought', label: 'A more accurate and helpful way of seeing the situation' },
      { k: 'effect', label: 'What are the effects of the new thought?' }
    ];
  }
  VIEWS.record = function (id) {
    var X = ex(4), tr = X.thoughtRecord, E = arr(X.thinkingErrors);
    if (id) {
      var r = wsGet('record', id); if (!r) return missingView();
      return page(head('Thought record', 'Started ' + shortDate(r.created), ['#/record', 'Thought record trainer']) + PRIVACY + wsFormHTML('record', r, recFields()) + wsActions('record', r.id, 'record'));
    }
    function li(a) { return '<ul class="tight">' + arr(a).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
    return page(head('Thought record trainer', 'Catch a thought, follow the facts, and arrive at a more accurate one. From Chapter 4.', ['#/chapter/4', 'Chapter 4']) +
      (arr(X.recordSteps).length ? '<h2>The method</h2><div class="card"><ol class="steps">' + X.recordSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' : '') +
      (tr ? '<h2>Worked example: ' + esc(tr['case'] || 'the book’s case') + '</h2><p class="muted">Try to predict each part before you open it.</p>' +
        [['Event', '<p>' + esc(tr.event) + '</p>'], ['Thought(s)', li(tr.thoughts)], ['Emotion(s) and behaviour(s)', li(arr(tr.emotions).concat(arr(tr.behaviors)))], ['Evidence for the thought', li(tr.evidenceFor)], ['Evidence against the thought', li(tr.evidenceAgainst)],
          ['Thinking errors', li(arr(tr.errors).map(function (e) { var z = byId(E, e); return z ? z.name : e; }))], ['More accurate thought', '<p>' + esc(tr.newThought) + '</p>'], ['Effect of the new thought', '<p>' + esc(tr.effect) + '</p>']]
          .map(function (p) { return '<details class="iv"><summary>' + p[0] + '</summary><div class="steps" style="padding-left:0">' + p[1] + '</div></details>'; }).join('') : '') +
      '<h2>My practice records</h2>' + PRIVACY + wsListHTML('record', 'record', function (r) { return r.thoughts || r.event; }, 'No records yet. Start one with a recent moment when your mood dropped.') +
      '<p class="actions"><a class="btn" href="#/errors/drill">Thinking error drill</a> <a class="btn" href="#/arrow">Downward arrow</a></p>');
  };

  /* ---------- Downward arrow and core belief builder (Chapters 4 and 5) ---------- */
  TITLES.arrow = 'Downward arrow and core beliefs';
  var ARROW_FIELDS = [
    { h: 'Downward arrow' },
    { k: 'start', label: 'Automatic thought', hint: 'Start with a thought that carried a strong feeling.' },
    { k: 's1', label: 'If that were true, what would it mean?', type: 'text' },
    { k: 's2', label: 'And if that were true, what would it mean?', type: 'text' },
    { k: 's3', label: 'And what would that mean?', type: 'text' },
    { k: 's4', label: 'And what would that mean? (if needed)', type: 'text' },
    { k: 'belief', label: 'Core belief', hint: 'The broad belief about yourself, others or the world that the chain lands on.', type: 'text' },
    { h: 'Test the core belief' },
    { k: 'supporting', label: 'Evidence supporting the belief' },
    { k: 'contradicting', label: 'Evidence contradicting the belief' },
    { k: 'accuracy', label: 'Accuracy of my core belief', hint: 'Given all the evidence, how accurate is it?', type: 'text' },
    { k: 'alternative', label: 'Alternative belief', hint: 'A more realistic belief that fits all the evidence.' }
  ];
  VIEWS.arrow = function (id) {
    if (id) {
      var r = wsGet('arrow', id); if (!r) return missingView();
      return page(head('Downward arrow', 'Started ' + shortDate(r.created), ['#/arrow', 'Downward arrow and core beliefs']) + PRIVACY + wsFormHTML('arrow', r, ARROW_FIELDS) + wsActions('arrow', r.id, 'arrow'));
    }
    var a4 = ex(4).downwardArrow, a5 = ex(5).downwardArrow, cb = ex(5).coreBeliefExample, pr = arr(ex(5).arrowPractice), rp = arr(ex(5).responsePairs);
    function li(a) { return '<ul class="tight">' + arr(a).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
    return page(head('Downward arrow and core beliefs', 'Trace an automatic thought down to the belief underneath it, then test that belief against the evidence. From Chapters 4 and 5.', ['#/chapter/5', 'Chapter 5']) +
      (a4 ? '<h2>The downward arrow (Chapter 4)</h2>' + chainHTML(a4.start, a4.steps) + (a4.note ? '<p class="muted">' + esc(a4.note) + '</p>' : '') : '') +
      (a5 ? '<h2>Reaching a core belief' + (a5['case'] ? ': ' + esc(a5['case']) : '') + ' (Chapter 5)</h2>' + chainHTML(a5.start, a5.steps, a5.coreBelief) + (a5.note ? '<p class="muted">' + esc(a5.note) + '</p>' : '') : '') +
      (cb ? '<h2>Testing a core belief' + (cb['case'] ? ': ' + esc(cb['case']) : '') + '</h2><div class="card"><p class="card__k">Core belief</p><p>' + esc(cb.belief) + '</p><p class="card__k">Evidence supporting</p>' + li(cb.supporting) + '<p class="card__k">Evidence contradicting</p>' + li(cb.contradicting) + '<p class="card__k">Accuracy</p><p>' + esc(cb.accuracy) + '</p><p class="card__k">Alternative belief</p><p>' + esc(cb.alternative) + '</p></div>' : '') +
      (pr.length ? '<h2>Practice chains</h2><p class="muted">Read the starting thought, work out where the arrow leads, then open it to compare.</p>' + pr.map(function (p) { return '<details class="iv"><summary>' + esc(p.start) + '</summary>' + chainHTML(p.start, p.steps, p.coreBelief) + '</details>'; }).join('') : '') +
      (rp.length ? '<h2>Automatic thought and rational response</h2><p class="muted">Cover the right side and write your own response first.</p><div class="table-wrap"><table><thead><tr><th>Likely automatic thought</th><th>Rational response</th></tr></thead><tbody>' + rp.map(function (p) { return '<tr><td>' + esc(p.thought) + '</td><td>' + esc(p.response) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
      '<h2>My chains</h2>' + PRIVACY + wsListHTML('arrow', 'arrow', function (r) { return r.belief || r.start; }, 'No chains yet. Start with a thought from one of your thought records.'));
  };

  /* ---------- Behavioural activation planner (Chapter 3) ---------- */
  TITLES.activate = 'Activation planner';
  var DIFF = { 1: '1 · Easy', 2: '2 · Moderate', 3: '3 · Hard' };
  function logDay(d) { var all = store.get('ws:log', null) || {}; return all[d] || { mood: null, rows: [] }; }
  function logSave(d, day) { var all = store.get('ws:log', null) || {}; all[d] = day; store.set('ws:log', all); }
  function rangeHTML(id, label, v) {
    return '<label class="wsr__c"><span class="wsr__l">' + esc(label) + ' <output id="' + id + '-o">' + esc(v) + '</output></span><input type="range" min="0" max="10" step="1" value="' + esc(v) + '" id="' + id + '" data-out="' + id + '-o"></label>';
  }
  VIEWS.activate = function (tab, date) {
    var X = ex(3), areas = arr(X.lifeAreas), backTo = ['#/chapter/3', 'Chapter 3'];
    var tabs = '<div class="filters" role="group" aria-label="Planner parts"><a class="filter" href="#/activate" aria-pressed="' + (!tab) + '">Method</a><a class="filter" href="#/activate/plan" aria-pressed="' + (tab === 'plan') + '">Values and activities</a><a class="filter" href="#/activate/log" aria-pressed="' + (tab === 'log') + '">Daily log</a></div>';
    if (tab === 'plan') {
      var items = wsList('act');
      return page(head('Values and activities', 'List what matters in each life area, the activities that express it, and how hard each activity is right now.', backTo) + tabs + PRIVACY +
        '<div class="card"><div class="wsf"><label class="lbl" for="act-area">Life area</label><select class="field" id="act-area">' + areas.map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(a.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="wsf"><label class="lbl" for="act-value">Value</label><p class="muted wsf__h">What matters to you in this area? A value has no end point.</p><input class="field" id="act-value" autocomplete="off"></div>' +
        '<div class="wsf"><label class="lbl" for="act-activity">Activity</label><p class="muted wsf__h">One specific, doable action that fits the value.</p><input class="field" id="act-activity" autocomplete="off"></div>' +
        '<div class="wsf"><span class="lbl">Difficulty</span><div class="seg">' + [1, 2, 3].map(function (d) { return '<label><input type="radio" name="act-diff" value="' + d + '"' + (d === 1 ? ' checked' : '') + '><span>' + DIFF[d] + '</span></label>'; }).join('') + '</div></div>' +
        '<p class="actions" style="margin-bottom:0"><button type="button" class="btn btn--solid" data-act="act-add">Add activity</button></p></div>' +
        (items.length ? areas.filter(function (a) { return items.some(function (i) { return i.area === a.id; }); }).map(function (a) {
          return '<h2>' + esc(a.name) + '</h2><ul class="skills">' + items.filter(function (i) { return i.area === a.id; }).sort(function (p, q) { return p.diff - q.diff; }).map(function (i) {
            return '<li class="skill skill--x"><button type="button" class="skill__b" data-act="act-done" data-id="' + esc(i.id) + '" aria-pressed="' + (!!i.done) + '" aria-label="Mark as done">' + icon('check', 'skill__ico') + '</button><span class="skill__t">' + esc(i.activity) + '<small>' + (i.value ? esc(i.value) + ' · ' : '') + 'Difficulty ' + esc(DIFF[i.diff] || i.diff) + '</small></span><button type="button" class="link-btn" data-act="act-del" data-id="' + esc(i.id) + '" aria-label="Remove ' + esc(i.activity) + '">Remove</button></li>';
          }).join('') + '</ul>';
        }).join('') + '<p class="muted">Start with the easier activities and schedule them at specific times. Tick each one when done.</p>'
          : '<h2>Ideas to start from</h2>' + areas.map(function (a) { return '<div class="card" style="margin-bottom:10px"><p class="card__k">' + esc(a.name) + '</p><p><strong>Values:</strong> ' + esc(arr(a.exampleValues).join('; ')) + '</p><p><strong>Activities:</strong> ' + esc(arr(a.exampleActivities).join('; ')) + '</p></div>'; }).join('')));
    }
    if (tab === 'log') {
      var d = /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : isoToday(), day = logDay(d), week = [];
      for (var w = 6; w >= 0; w--) { var dd = isoShift(isoToday(), -w); week.push([dd, logDay(dd).mood]); }
      return page(head('Daily activities log', 'Record what you did, how much you enjoyed it and how important it was, then rate the day’s mood.', backTo) + tabs + PRIVACY +
        '<p class="actions"><a class="btn" href="#/activate/log/' + isoShift(d, -1) + '" aria-label="Previous day">‹</a> <strong>' + esc(fmtDate(d)) + (d === isoToday() ? ' (today)' : '') + '</strong> ' + (d < isoToday() ? '<a class="btn" href="#/activate/log/' + isoShift(d, 1) + '" aria-label="Next day">›</a>' : '') + '</p>' +
        (day.rows.length ? '<div class="table-wrap"><table><thead><tr><th>Time</th><th>Activity</th><th>Enjoyment</th><th>Importance</th><th><span class="sr-only">Remove</span></th></tr></thead><tbody>' + day.rows.map(function (r, i) {
          return '<tr><td>' + esc(r.time) + '</td><td>' + esc(r.activity) + '</td><td>' + esc(r.enjoy) + '</td><td>' + esc(r.imp) + '</td><td><button type="button" class="link-btn" data-act="log-del" data-d="' + d + '" data-i="' + i + '">Remove</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">Nothing logged for this day yet.</p>') +
        '<div class="card" data-log="' + d + '"><div class="wsr wsr--stack" style="--cols:2"><div class="wsr__r"><label class="wsr__c"><span class="wsr__l">Time</span><input class="field" id="log-time" type="time"></label><label class="wsr__c"><span class="wsr__l">Activity</span><input class="field" id="log-activity" autocomplete="off"></label></div>' +
        '<div class="wsr__r">' + rangeHTML('log-enjoy', 'Enjoyment (0 to 10)', 5) + rangeHTML('log-imp', 'Importance (0 to 10)', 5) + '</div></div><p class="actions" style="margin-bottom:0"><button type="button" class="btn btn--solid" data-act="log-add" data-d="' + d + '">Add to log</button></p></div>' +
        '<h2>My mood rating for the day</h2><div class="card"><div class="seg seg--11" role="group" aria-label="Mood from 0 to 10">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (m) { return '<label><input type="radio" name="log-mood" value="' + m + '" data-d="' + d + '"' + (day.mood === m ? ' checked' : '') + '><span>' + m + '</span></label>'; }).join('') + '</div><p class="muted" style="margin:10px 0 0">0 is the lowest mood, 10 the best.</p></div>' +
        '<h2>Mood over the last 7 days</h2><div class="trend" aria-hidden="true">' + week.map(function (x) { return '<div class="trend__b' + (x[1] !== null && x[1] >= 6 ? ' is-ok' : '') + '" style="height:' + (x[1] === null ? 2 : 8 + x[1] * 9) + '%" title="' + x[0] + '"></div>'; }).join('') + '</div><p class="muted">' + week.map(function (x) { return x[1] === null ? '–' : x[1]; }).join(' · ') + '</p>');
    }
    return page(head('Activation planner', 'Behavioural activation: do more of what is rewarding and in line with your values, in small steps. From Chapter 3.', backTo) + tabs +
      (arr(X.activationSteps).length ? '<h2>The method</h2><div class="card"><ol class="steps">' + X.activationSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' : '') +
      '<div class="duo" style="margin:18px 0"><a class="mini" href="#/activate/plan"><span class="mini__k">Step 1</span><span class="mini__t">Values and activities</span></a><a class="mini" href="#/activate/log"><span class="mini__k">Step 2</span><span class="mini__t">Daily activities log</span></a></div>' +
      (arr(X.roadblocks).length ? '<h2>Working through roadblocks</h2><div class="table-wrap"><table><thead><tr><th>Roadblock</th><th>What helps</th></tr></thead><tbody>' + X.roadblocks.map(function (r) { return '<tr><td>' + esc(r.problem) + '</td><td>' + esc(r.fix) + '</td></tr>'; }).join('') + '</tbody></table></div>' : ''));
  };

  /* ---------- Exposure ladder and anxiety drills (Chapter 8) ---------- */
  TITLES.ladder = 'Exposure ladder';
  VIEWS.ladder = function (id) {
    var X = ex(8), back = ['#/ladder', 'Exposure ladder'];
    if (id === 'safety') {
      var S = arr(X.safetyDrill).map(function (d, i) { d.id = d.id || 's' + i; return d; });
      mcqStart({ items: pickRound(S, 'safety', 10).map(function (d) { return { id: d.id, q: d.behavior, options: ['Safety behaviour', 'Not a safety behaviour'], answer: d.isSafety ? 0 : 1, why: d.why, tag: 'Safety behaviour or not?' }; }),
        statKey: 'safety', grid: true, requeue: true, keepOrder: true,
        done: function () { return '<p>' + rightCount('safety', S) + ' of ' + S.length + ' sorted correctly so far.</p><p class="actions"><a class="btn btn--solid" href="#/ladder/safety" data-act="again">New round</a> <a class="btn" href="#/ladder">Exposure ladder</a></p>'; } });
      return page(head('Safety behaviour drill', 'Decide whether each action is a safety behaviour that keeps fear going.', back) + '<div id="mcq"></div>');
    }
    if (id === 'types') {
      var T = arr(X.fearTypes), F = arr(X.fearDrill).map(function (d, i) { d.id = d.id || 'f' + i; return d; }), names = T.map(function (t) { return t.name; });
      mcqStart({ items: pickRound(F, 'fear', 10).map(function (d) { var t = byId(T, d.type), nm = t ? t.name : d.type, opts = shuffle([nm].concat(distract(names, nm, 3))); return { id: d.id, q: d.vignette, options: opts, answer: opts.indexOf(nm), why: nm + '. ' + d.why, tag: 'Which face of fear?' }; }),
        statKey: 'fear', requeue: true, keepOrder: true,
        done: function () { return '<p>' + rightCount('fear', F) + ' of ' + F.length + ' presentations matched correctly so far.</p><p class="actions"><a class="btn btn--solid" href="#/ladder/types" data-act="again">New round</a> <a class="btn" href="#/ladder">Exposure ladder</a></p>'; } });
      return page(head('Faces of fear drill', 'Match each short presentation to the condition as Chapter 8 describes it. A study drill, not a diagnostic tool.', back) + '<div id="mcq"></div>');
    }
    if (id) {
      var r = wsGet('ladder', id); if (!r) return missingView();
      var steps = arr(r.steps).slice().sort(function (a, b) { return a.d - b.d; });
      return page(head('Exposure ladder', 'Started ' + shortDate(r.created), back) + PRIVACY +
        '<div class="card" data-ws="ladder" data-id="' + esc(r.id) + '"><div class="wsf"><label class="lbl" for="f-fear">The fear this ladder is for</label><input class="field" id="f-fear" data-wsk="fear" value="' + esc(r.fear || '') + '" autocomplete="off"></div>' +
        '<div class="wsr wsr--stack" style="--cols:2"><div class="wsr__r"><label class="wsr__c"><span class="wsr__l">Activity</span><input class="field" id="lad-activity" autocomplete="off"></label>' + rangeHTML('lad-d', 'Discomfort level (0 to 10)', 5) + '</div></div><p class="actions" style="margin-bottom:0"><button type="button" class="btn btn--solid" data-act="lad-add" data-id="' + esc(r.id) + '">Add step</button></p></div>' +
        (steps.length ? '<h2>My ladder, easiest first</h2><ul class="skills">' + steps.map(function (s) {
          return '<li class="skill skill--x"><button type="button" class="skill__b" data-act="lad-done" data-id="' + esc(r.id) + '" data-s="' + esc(s.id) + '" aria-pressed="' + (!!s.done) + '" aria-label="Mark as practised">' + icon('check', 'skill__ico') + '</button><span class="skill__t">' + esc(s.a) + '<small>Discomfort ' + esc(s.d) + ' of 10</small></span><button type="button" class="link-btn" data-act="lad-del" data-id="' + esc(r.id) + '" data-s="' + esc(s.id) + '" aria-label="Remove ' + esc(s.a) + '">Remove</button></li>';
        }).join('') + '</ul><p class="muted">Begin with a step in the low to middle range. Repeat it until it gets easier, then move up.</p>' : '<p class="muted">Add activities across the whole range, from mildly uncomfortable to the hardest.</p>') +
        wsActions('ladder', r.id, 'ladder'));
    }
    MCQ = null;
    var le = X.ladderExample;
    return page(head('Exposure ladder', 'Face fears step by step, from easier to harder. From Chapter 8.', ['#/chapter/8', 'Chapter 8']) +
      (arr(X.exposureSteps).length ? '<h2>Building and climbing a ladder</h2><div class="card"><ol class="steps">' + X.exposureSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' : '') +
      (arr(X.exposurePrinciples).length ? '<h2>What makes exposure work</h2><div class="card"><ul class="tight">' + X.exposurePrinciples.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' : '') +
      (le ? '<h2>Example ladder</h2><p class="muted">' + esc(le.fear) + '</p><div class="table-wrap"><table><thead><tr><th>Activity</th><th>Discomfort level (0 to 10)</th></tr></thead><tbody>' + arr(le.steps).map(function (s) { return '<tr><td>' + esc(s.activity) + '</td><td>' + esc(s.discomfort) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
      '<h2>Drills</h2><div class="duo"><a class="mini" href="#/ladder/safety"><span class="mini__k">Drill</span><span class="mini__t">Safety behaviour or not?</span></a><a class="mini" href="#/ladder/types"><span class="mini__k">Drill</span><span class="mini__t">Faces of fear</span></a></div>' +
      '<h2>My ladders</h2>' + PRIVACY + wsListHTML('ladder', 'ladder', function (r) { return r.fear; }, 'No ladders yet. Build one for a made-up case or a fear of your own.'));
  };
  AFTER.ladder = function () { mcqPaint(); };

  /* ---------- Clicks and changes for the screens above ---------- */
  function val(id) { var el = document.getElementById(id); return el ? String(el.value).trim() : ''; }
  main.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null; if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id');
    if (act === 'again') { e.preventDefault(); route(); return; }
    if (act === 'print') { window.print(); return; }
    if (act === 'read') { var rd = store.get('read', null) || {}, n = el.getAttribute('data-n'); if (rd[n]) delete rd[n]; else rd[n] = today(); store.set('read', rd); el.setAttribute('aria-pressed', String(!!rd[n])); el.textContent = rd[n] ? 'Marked as read' : 'Mark as read'; return; }
    if (act === 'hw') { var m = hwMap(); if (m[id]) delete m[id]; else m[id] = today(); store.set('hw', m); if (currentKey() === 'homework') route({ keepScroll: true }); else el.setAttribute('aria-pressed', String(!!m[id])); return; }
    if (act === 'find') { FIND[el.getAttribute('data-k')] = el.getAttribute('data-v'); route({ keepScroll: true }); return; }
    if (act === 'fc-flip') { if (FC && !FC.flipped) { FC.flipped = true; fcPaint(); } return; }
    if (act === 'fc-rate') { fcRate(Number(el.getAttribute('data-g'))); return; }
    if (act === 'mcq-pick') { mcqPick(Number(el.getAttribute('data-o'))); return; }
    if (act === 'mcq-next') { if (MCQ) { MCQ.i++; MCQ.picked = null; mcqPaint(); var mb = document.getElementById('mcq'); if (mb && mb.getBoundingClientRect().top < headerH()) window.scrollTo(0, 0); } return; }
    if (act === 'ws-new') { var nr = wsNew(el.getAttribute('data-ws'), {}); location.hash = '#/' + el.getAttribute('data-base') + '/' + nr.id; return; }
    if (act === 'ws-del') { if (window.confirm('Delete this sheet? This cannot be undone.')) { wsDelete(el.getAttribute('data-ws'), id); location.hash = '#/' + el.getAttribute('data-base'); } return; }
    if (act === 'ws-chip') {
      var f = el.closest('[data-ws]'), k = el.getAttribute('data-k'), v = el.getAttribute('data-v'), on = el.getAttribute('aria-pressed') !== 'true';
      wsUpdate(f.getAttribute('data-ws'), f.getAttribute('data-id'), function (r) { var a = arr(r[k]).filter(function (x) { return x !== v; }); if (on) a.push(v); r[k] = a; });
      el.setAttribute('aria-pressed', String(on)); return;
    }
    if (act === 'act-add') {
      var activity = val('act-activity'); if (!activity) { var af = document.getElementById('act-activity'); if (af) af.focus(); return; }
      var df = main.querySelector('input[name="act-diff"]:checked');
      wsNew('act', { area: val('act-area'), value: val('act-value'), activity: activity, diff: df ? Number(df.value) : 1, done: false });
      route({ keepScroll: true }); return;
    }
    if (act === 'act-done') { wsUpdate('act', id, function (r) { r.done = !r.done; }); route({ keepScroll: true }); return; }
    if (act === 'act-del') { wsDelete('act', id); route({ keepScroll: true }); return; }
    if (act === 'log-add') {
      var la = val('log-activity'); if (!la) { var lf = document.getElementById('log-activity'); if (lf) lf.focus(); return; }
      var d = el.getAttribute('data-d'), day = logDay(d);
      day.rows.push({ time: val('log-time'), activity: la, enjoy: Number(val('log-enjoy')), imp: Number(val('log-imp')) });
      day.rows.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; });
      logSave(d, day); route({ keepScroll: true }); return;
    }
    if (act === 'log-del') { var d2 = el.getAttribute('data-d'), day2 = logDay(d2); day2.rows.splice(Number(el.getAttribute('data-i')), 1); logSave(d2, day2); route({ keepScroll: true }); return; }
    if (act === 'lad-add') {
      var a = val('lad-activity'); if (!a) { var ff = document.getElementById('lad-activity'); if (ff) ff.focus(); return; }
      wsUpdate('ladder', id, function (r) { r.steps = arr(r.steps); r.steps.push({ id: uid(), a: a, d: Number(val('lad-d')), done: false }); });
      route({ keepScroll: true }); return;
    }
    if (act === 'lad-done' || act === 'lad-del') {
      var sid = el.getAttribute('data-s');
      wsUpdate('ladder', id, function (r) { r.steps = arr(r.steps); if (act === 'lad-del') r.steps = r.steps.filter(function (s) { return s.id !== sid; }); else r.steps.forEach(function (s) { if (s.id === sid) s.done = !s.done; }); });
      route({ keepScroll: true }); return;
    }
  });
  main.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('fcard') && FC && !FC.flipped) { e.preventDefault(); FC.flipped = true; fcPaint(); } });
  main.addEventListener('input', function (e) { var o = e.target.getAttribute && e.target.getAttribute('data-out'); if (o) { var out = document.getElementById(o); if (out) out.textContent = e.target.value; } });
  main.addEventListener('change', function (e) {
    if (e.target && e.target.name === 'log-mood') { var d = e.target.getAttribute('data-d'), day = logDay(d); day.mood = Number(e.target.value); logSave(d, day); route({ keepScroll: true }); }
  });

  /* ---------- NAV status lines and the search index ---------- */
  (function () {
    function nav(href) { for (var i = 0; i < NAV.length; i++) if (NAV[i].href === href) return NAV[i]; return {}; }
    nav('#/chapters').meta = function () { var r = store.get('read', null) || {}; return Object.keys(r).length + ' of ' + CH.length + ' read'; };
    nav('#/review').meta = function () { var k = deckCounts('all'); return k.due + ' due · ' + k.total + ' cards'; };
    nav('#/quiz').meta = function () { return rightCount('quiz', QUIZ) + ' of ' + QUIZ.length + ' right'; };
    nav('#/finder').meta = function () { return TECH.length + ' strategies · Think, Act, Be'; };
    nav('#/errors').meta = function () { return arr(ex(4).thinkingErrors).length + ' errors · ' + arr(ex(4).errorDrill).length + ' statements'; };
    nav('#/record').meta = function () { return plural(wsList('record').length, 'record') + ' saved'; };
    nav('#/arrow').meta = function () { return plural(wsList('arrow').length, 'chain') + ' saved'; };
    nav('#/activate').meta = function () { return plural(wsList('act').length, 'activity', 'activities') + ' planned'; };
    nav('#/ladder').meta = function () { return plural(wsList('ladder').length, 'ladder') + ' · 2 drills'; };
    nav('#/homework').meta = function () { var t = 0, d = 0; CH.forEach(function (c) { t += arr(c.homework).length; d += hwCount(c); }); return d + ' of ' + t + ' done'; };
    nav('#/tagalog').meta = 'Teach it to a patient';
    nav('#/highyield').meta = 'Must-know points';
    nav('#/glossary').meta = function () { return GLOSS.length + ' terms'; };
    CH.forEach(function (c) {
      SEARCH_INDEX.push({ title: chName(c), text: c.strapline + ' ' + arr(c.highYield).map(function (h) { return h.text; }).join(' '), href: '#/chapter/' + c.n, kind: 'Chapter' });
      arr(c.sections).forEach(function (s) { SEARCH_INDEX.push({ title: s.title, text: arr(s.blocks).map(blockText).join(' ').replace(/\*\*/g, ''), href: '#/chapter/' + c.n, kind: chTag(c.n) }); });
      arr(c.cases).forEach(function (v) { SEARCH_INDEX.push({ title: 'Case: ' + v.name, text: v.summary + ' ' + v.lesson, href: '#/chapter/' + c.n, kind: chTag(c.n) }); });
      if (TL[c.n]) SEARCH_INDEX.push({ title: TL[c.n].title, text: arr(TL[c.n].points).join(' '), href: '#/tagalog/' + c.n, kind: 'Tagalog' });
    });
    TECH.forEach(function (x) { SEARCH_INDEX.push({ title: x.name, text: x.what + ' ' + x.how.join(' ') + ' ' + x.patient_tl, href: '#/technique/' + encodeURIComponent(x.id), kind: 'Strategy' }); });
    GLOSS.forEach(function (g) { SEARCH_INDEX.push({ title: g.term, text: g.def, href: '#/glossary', kind: 'Glossary' }); });
    arr(ex(4).thinkingErrors).forEach(function (e) { SEARCH_INDEX.push({ title: e.name, text: e.description, href: '#/errors', kind: 'Thinking error' }); });
    [['Thought record trainer', '#/record', 'event thought emotion behaviour evidence for against more accurate thought worksheet'], ['Downward arrow and core beliefs', '#/arrow', 'downward arrow core belief evidence alternative belief rational response'],
      ['Activation planner', '#/activate', 'behavioural activation values activities difficulty daily activities log enjoyment importance mood rating'], ['Exposure ladder', '#/ladder', 'exposure hierarchy discomfort level safety behaviours faces of fear phobia panic'],
      ['Homework checklist', '#/homework', 'chapter homework practice'], ['Flashcards', '#/review', 'spaced repetition review cards'], ['Quiz', '#/quiz', 'questions test'], ['High-yield', '#/highyield', 'must know summary']]
      .forEach(function (x) { SEARCH_INDEX.push({ title: x[0], text: x[2], href: x[1], kind: 'Tool' }); });
  })();

  /* ===================================================================================
     RELEASE 1.1 SCREENS: goal-setting workshop, mindfulness practice (guided timers and myths),
     stay on task, anger toolkit, case vignettes, self-care and gratitude, staying-well plan.
     =================================================================================== */
  ICONS.flame = '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2.3 1.6 1 2.4 2 2.7-.6-3 .2-6 1-8.500z"/>';
  ICONS.heart = '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>';
  ICONS.shield = '<path d="M12 3l7 3v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/><path d="M9 12l2.200 2.200L15 10.500"/>';
  function tabsRow(label, tabs, cur) {
    return '<div class="filters no-print" role="group" aria-label="' + esc(label) + '">' + tabs.map(function (x) { return '<a class="filter" href="' + x[0] + '" aria-pressed="' + (x[2] === cur) + '">' + esc(x[1]) + '</a>'; }).join('') + '</div>';
  }
  function ul(a) { return '<ul class="tight">' + arr(a).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function ol(a) { return '<ol class="steps">' + arr(a).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>'; }
  function wsOne(key) { var l = wsList(key); return l[0] || wsNew(key, {}); }   // a sheet there is only one of
  function mapGet(key) { var m = store.get('ws:' + key, null); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; }
  function mapSet(key, m) { store.set('ws:' + key, m); }
  function strandLists(n) {
    var ts = TECH.filter(function (x) { return x.ch === n; });
    return ['think', 'act', 'be'].map(function (s) {
      var l = ts.filter(function (x) { return x.strand === s; });
      return l.length ? '<details class="iv"><summary>' + STRAND[s] + ' · ' + STRAND_SUB[s] + ' <span class="pg">' + plural(l.length, 'strategy', 'strategies') + '</span></summary><div class="stack" style="padding-bottom:12px">' + l.map(techRow).join('') + '</div></details>' : '';
    }).join('');
  }
  function grow(el) { el.style.height = 'auto'; el.style.height = (el.scrollHeight + 2) + 'px'; }
  function growAll() { var t = main.querySelectorAll('textarea.field'); for (var i = 0; i < t.length; i++) grow(t[i]); }
  main.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') grow(e.target); });
  window.addEventListener('beforeprint', growAll);
  /* ---------- 1.2: Tagalog patient wording for the 1.1 tools (drafts for review) ---------- */
  function TLX(n) { var t = ex(n).tl; return t && typeof t === 'object' ? t : null; }
  function tlOn(n) { return store.get('tlt', 'en') === 'tl' && !!TLX(n); }
  function tlT(n) { return tlOn(n) ? TLX(n) : null; }             // the chapter's Tagalog block, only when switched on
  function dl(en, tl) { return tl ? '<span lang="fil">' + esc(tl) + '</span><small class="tl-en">' + esc(en) + '</small>' : esc(en); }
  function ulT(a, t) { return '<ul class="tight">' + arr(a).map(function (x, i) { return '<li>' + dl(x, t && t[i]) + '</li>'; }).join('') + '</ul>'; }
  function olT(a, t) { return '<ol class="steps">' + arr(a).map(function (x, i) { return '<li>' + dl(x, t && t[i]) + '</li>'; }).join('') + '</ol>'; }
  function langBar(n) {
    if (!TLX(n)) return '';
    var cur = tlOn(n) ? 'tl' : 'en';
    return '<div class="tl-switch no-print"><span class="lbl">Patient wording</span><div class="seg">' + [['en', 'English'], ['tl', 'Tagalog']].map(function (o) { return '<label><input type="radio" name="tlt" value="' + o[0] + '"' + (cur === o[0] ? ' checked' : '') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div>' +
      (cur === 'tl' ? '<span class="badge badge--soft">Draft for review</span>' : '') + '</div>';
  }
  function tick(act, on, label, attrs) { return '<button type="button" class="skill__b" data-act="' + act + '" ' + attrs + ' aria-pressed="' + (!!on) + '" aria-label="' + esc(label) + '">' + icon('check', 'skill__ico') + '</button>'; }

  /* ---------- Guided practice player (timers) ---------- */
  var TM = null, AC = null, WL = null, FAST = Number(window.CMS_FAST) || 1;
  function chime() {
    if (store.get('chime', 'on') === 'off') return;
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      AC = AC || new C(); if (AC.state === 'suspended') AC.resume();
      var o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime;
      o.type = 'sine'; o.frequency.value = 528;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
      o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + 1.5);
    } catch (e) {}
  }
  function wake(on) {
    try {
      if (on && navigator.wakeLock && !WL) navigator.wakeLock.request('screen').then(function (l) { WL = l; }, function () {});
      if (!on && WL) { WL.release(); WL = null; }
    } catch (e) {}
  }
  function tmStop() { if (TM) { clearInterval(TM.h); TM = null; } wake(false); }
  function clock(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + pad2(s % 60); }
  function pracLog() { return store.get('prac', null) || {}; }
  function tmStart(id, name, phases, doneHTML) {   // phases: [{k, text, secs}]; secs 0 = wait for Next
    tmStop();
    TM = { id: id, name: name, phases: phases, i: 0, left: 0, running: true, last: Date.now(), doneHTML: doneHTML || '' };
    tmEnter(0, true);
    TM.h = setInterval(function () {
      if (!TM) return;
      var now = Date.now(), d = (now - TM.last) * FAST; TM.last = now;
      var p = TM.phases[TM.i];
      if (!TM.running || !p || !p.secs) return;
      TM.left -= d;
      if (TM.left <= 0) { chime(); tmEnter(TM.i + 1); } else tmClock();
    }, 200);
    wake(true); chime();
  }
  function tmEnter(i, quiet) {
    if (!TM) return;
    if (i >= TM.phases.length) return tmFinish(true);
    TM.i = Math.max(0, i); TM.left = (TM.phases[TM.i].secs || 0) * 1000; TM.last = Date.now(); tmPaint();
  }
  function tmFinish(complete) {
    var box = document.getElementById('player'), t = TM; tmStop();
    if (!box || !t) return;
    if (complete) { var lg = pracLog(), e = lg[t.id] || { n: 0 }; e.n++; e.last = isoToday(); lg[t.id] = e; store.set('prac', lg); }
    box.innerHTML = '<div class="result-card"><h2 style="margin-top:0">' + (complete ? 'Practice complete' : 'Practice ended') + '</h2><p>' + (complete ? 'Notice how you feel now. ' : '') + esc(t.name) + (complete ? ': done ' + plural((pracLog()[t.id] || {}).n || 1, 'time') + ' on this device.' : '.') + '</p>' + t.doneHTML + '<p class="actions"><button type="button" class="btn btn--solid" data-act="again">Back to the instructions</button></p></div>';
    box.scrollIntoView({ block: 'nearest' });
  }
  function tmClock() { var c = document.getElementById('tm-clock'); if (c && TM) c.textContent = clock(TM.left); }
  function tmPaint() {
    var box = document.getElementById('player'); if (!box || !TM) return;
    var p = TM.phases[TM.i], timed = !!p.secs;
    box.innerHTML = '<div class="player" aria-live="polite"><div class="tally"><span>' + (TM.i + 1) + ' / ' + TM.phases.length + '</span><div class="tally__bar"><span class="tally__known" style="width:' + pct(TM.i, TM.phases.length) + '%"></span></div></div>' +
      '<p class="player__k">' + esc(p.k || '') + '</p><p class="player__t">' + esc(p.text) + '</p>' +
      (timed ? '<p class="player__clock" id="tm-clock" aria-hidden="true">' + clock(TM.left) + '</p>' : '<p class="muted">Take as long as you like, then go on.</p>') +
      '<p class="actions">' + (TM.i > 0 ? '<button type="button" class="btn" data-act="tm-back">Back</button> ' : '') +
      (timed ? '<button type="button" class="btn" data-act="tm-pause">' + (TM.running ? 'Pause' : 'Resume') + '</button> ' : '') +
      '<button type="button" class="btn' + (timed ? '' : ' btn--solid') + '" data-act="tm-next">' + (TM.i + 1 >= TM.phases.length ? 'Finish' : (timed ? 'Skip' : 'Next')) + '</button> <button type="button" class="btn" data-act="tm-end">End</button></p></div>';
  }
  function soundBtn() { var on = store.get('chime', 'on') !== 'off'; return '<button type="button" class="btn" data-act="tm-sound" aria-pressed="' + on + '">Chime ' + (on ? 'on' : 'off') + '</button>'; }
  function segRadio(name, label, opts, cur, unit) {
    return '<div class="wsf"><span class="lbl">' + esc(label) + '</span><div class="seg">' + opts.map(function (o) { return '<label><input type="radio" name="' + name + '" value="' + o + '"' + (o === cur ? ' checked' : '') + '><span>' + o + (unit ? ' ' + unit : '') + '</span></label>'; }).join('') + '</div></div>';
  }
  function radioVal(name, dflt) { var r = main.querySelector('input[name="' + name + '"]:checked'); return r ? Number(r.value) : dflt; }
  function practices() {
    var out = [];
    arr(ex(6).practices).forEach(function (p) { if (arr(p.steps).length) out.push({ id: p.id, name: p.name, steps: p.steps, page: p.page, ch: 6, note: p.note || '', kind: p.id === 'sitting-meditation' ? 'sit' : 'paced' }); });
    var am = ex(9).angerMeditation; if (am) out.push({ id: 'anger-meditation', name: 'Meditation for managing anger', steps: am.steps, page: am.page, ch: 9, note: am.why, kind: 'manual' });
    var pm = ex(10).pmr; if (pm) out.push({ id: 'pmr', name: 'Progressive muscle relaxation', steps: arr(pm.groups).map(function (g) { return g.area + ': ' + g.action; }), page: 170, ch: 10, note: '', kind: 'pmr' });
    return out;
  }
  function pmrPhases(relax, breathe) {
    var pm = ex(10).pmr, T = tlT(10), tp = T && T.pmr, P = tp ? tp.phases : null;
    var L = tp ? { ready: 'Maghanda', tense: 'Higpitan', release: 'Bitawan', breathe: 'Huminga', ret: 'Bumalik', sides: ['unang panig', 'kabilang panig'] } : { ready: 'Get ready', tense: 'Tense', release: 'Release', breathe: 'Breathe', ret: 'Return', sides: ['first side', 'other side'] };
    var ph = [{ k: L.ready, text: P ? P.ready : 'Sit somewhere quiet with your legs stretched out, heels on the floor and eyes closed. Silence your phone. Tense each muscle group moderately, then let go all at once and notice the change.', secs: 0 }];
    arr(pm.groups).forEach(function (g, gi) {
      var tg = tp && tp.groups[gi], area = tg ? tg.area : g.area;
      var sides = /^One (leg|arm) at a time/i.test(g.action) ? L.sides : [''];
      sides.forEach(function (s) {
        ph.push({ k: L.tense + ' · ' + area + (s ? ' (' + s + ')' : ''), text: tg ? tg.action : g.action, secs: 5 });
        ph.push({ k: L.release + ' · ' + area + (s ? ' (' + s + ')' : ''), text: P ? P.release : 'Let go all at once. Notice the shift from tense to relaxed.', secs: relax });
      });
    });
    ph.push({ k: L.breathe, text: P ? P.breathe : 'Take a few slow breaths to release what is left. Then follow the breath and silently say a relaxing word on each out-breath.', secs: breathe * 60 });
    ph.push({ k: L.ret, text: P ? P.return : 'Come back slowly. Wiggle your fingers and toes, open your eyes and notice how you feel.', secs: 0 });
    return ph;
  }
  function tlSteps(p) {   // Tagalog steps for a practice, or null
    var T = tlT(p.ch); if (!T) return null;
    if (p.kind === 'pmr') return T.pmr ? arr(T.pmr.groups).map(function (g) { return g.area + ': ' + g.action; }) : null;
    if (p.id === 'anger-meditation') return T.angerMeditation || null;
    var x = byId(arr(T.practices), p.id); return x ? x.steps : null;
  }
  TITLES.practice = 'Mindfulness practice';
  VIEWS.practice = function (id) {
    var P = practices(), lg = pracLog(), back = ['#/practice', 'Mindfulness practice'];
    if (id === 'myths') {
      var D = arr(ex(6).mythDrill);
      mcqStart({ items: pickRound(D, 'myths', 10).map(function (d) { return { id: d.id, q: d.statement, options: ['The book agrees', 'A myth, according to the book'], answer: d.isTrue ? 0 : 1, why: d.why, page: ex(6).mythPage, tag: 'Mindfulness: myth or not?' }; }),
        statKey: 'myths', grid: true, requeue: true, keepOrder: true,
        done: function () { return '<p>' + rightCount('myths', D) + ' of ' + D.length + ' statements sorted correctly so far.</p><p class="actions"><a class="btn btn--solid" href="#/practice/myths" data-act="again">New round</a> <a class="btn" href="#/practice">Mindfulness practice</a></p>'; } });
      return page(head('Mindfulness myths', 'Decide whether the book agrees with each statement or lists it as a myth. From Chapter 6.', back) + '<div id="mcq"></div>');
    }
    MCQ = null;
    if (id) {
      var p = byId(P, id); if (!p) return missingView();
      var n = (lg[p.id] || {}).n || 0, setup;
      if (p.kind === 'sit') setup = segRadio('tm-min', 'Length', [3, 5, 10, 15, 20], 5, 'min') + '<p class="muted">The book suggests five minutes as a good length to start with.</p>';
      else if (p.kind === 'paced') setup = segRadio('tm-min', 'Length', [2, 5, 10, 15], 5, 'min') + '<p class="muted">The timer moves through the points above at an even pace. You can also simply read them and practise without the timer.</p>';
      else if (p.kind === 'pmr') setup = segRadio('tm-relax', 'Relax after each muscle group for', [30, 45, 60], 30, 'sec') + segRadio('tm-min', 'Breathing with your word at the end', [3, 4, 5], 3, 'min') + '<p class="muted">Each group is tensed for about five seconds. The whole practice takes roughly ' + '10 to 20 minutes.</p>';
      else setup = '<p class="muted">This practice is not timed. Move to the next step when you are ready. If you feel overwhelmed at any point, return to the breath.</p>';
      var pm = ex(10).pmr, tps = tlSteps(p), tpm = p.kind === 'pmr' && tlT(10) ? tlT(10).pmr : null;
      return page(head(p.name, chTag(p.ch) + ', p. ' + p.page + (n ? ' · practised ' + plural(n, 'time') : ''), back) + langBar(p.ch) +
        (p.kind === 'pmr' && pm ? '<p class="lead">' + dl(pm.intro, tpm && tpm.intro) + '</p>' : '') +
        '<h2>' + (p.kind === 'pmr' ? 'Muscle groups, feet upwards' : 'How to do it') + '</h2><div class="card">' + olT(p.steps, tps) + '</div>' +
        (p.kind === 'pmr' && pm ? '<p class="muted">' + dl(pm.closing, tpm && tpm.closing) + '</p>' : (p.note ? '<p class="muted">' + esc(p.note) + '</p>' : '')) +
        (tps ? '<p class="muted no-print">The guided practice below reads its steps in Tagalog.</p>' : '') +
        '<h2 class="no-print">Guided practice</h2><div id="player" class="no-print"><div class="card">' + setup + '<p class="actions" style="margin-bottom:0"><button type="button" class="btn btn--solid" data-act="tm-start" data-id="' + esc(p.id) + '">Start</button> ' + soundBtn() + '</p></div></div>' +
        '<div class="callout callout--box"><p class="callout__title">For your own practice</p>A study aid for learning the exercises before you teach them. Stop if a practice makes you feel worse.</div>');
    }
    var groups = [[6, 'Mindfulness (Chapter 6)'], [9, 'Anger (Chapter 9)'], [10, 'Relaxation (Chapter 10)']];
    return page(head('Mindfulness practice', 'Guided timers for the exercises the book gives instructions for, and a myth drill. From Chapters 6, 9 and 10.') +
      '<div class="duo" style="margin-bottom:18px"><a class="mini" href="#/practice/sitting-meditation"><span class="mini__k">Start here</span><span class="mini__t">Breath meditation, 5 minutes</span></a><a class="mini" href="#/practice/myths"><span class="mini__k">Drill</span><span class="mini__t">Mindfulness: myth or not?</span></a></div>' +
      groups.map(function (g) {
        var l = P.filter(function (p) { return p.ch === g[0]; });
        return l.length ? '<h2>' + g[1] + '</h2><div class="stack">' + l.map(function (p) {
          var k = (lg[p.id] || {}).n || 0;
          return '<a class="row row--sm" href="#/practice/' + esc(p.id) + '"><span class="row__ico">' + icon('clock') + '</span><span><h3>' + esc(p.name) + '</h3><p class="row__meta">p. ' + esc(p.page) + ' · ' + plural(p.steps.length, 'step') + (k ? ' · practised ' + plural(k, 'time') : '') + '</p></span></a>';
        }).join('') + '</div>' : '';
      }).join('') +
      (arr(ex(6).practices).some(function (p) { return !arr(p.steps).length; }) ? '<p class="muted">The book also names the body scan, meditation on sounds and loving-kindness meditation, but gives no instructions for them, so they have no timer here.</p>' : ''));
  };
  AFTER.practice = function () { mcqPaint(); };
  window.addEventListener('hashchange', tmStop);

  /* ---------- Goal-setting workshop (Chapter 2) ---------- */
  TITLES.goals = 'Goal-setting workshop';
  VIEWS.goals = function (tab) {
    var X = ex(2), areas = arr(X.lifeAreas), back = ['#/chapter/2', 'Chapter 2'];
    var tabs = tabsRow('Workshop parts', [['#/goals', 'Method', undefined], ['#/goals/drill', 'Fix the goal', 'drill'], ['#/goals/mine', 'My goals', 'mine']], tab);
    if (tab === 'drill') {
      var D = arr(X.goalDrill), PR = arr(X.problems), names = PR.map(function (p) { return p.name; });
      mcqStart({ items: pickRound(D, 'goals', 10).map(function (d) {
          var pr = byId(PR, d.problem), nm = pr ? pr.name : d.problem, opts = shuffle([nm].concat(distract(names, nm, 3))), pn = byId(arr(X.principles), pr ? pr.principle : '');
          return { id: d.id, q: (d.context ? d.context + ' ' : '') + '“' + d.goal + '”', options: opts, answer: opts.indexOf(nm), why: d.why + ' A better version: “' + d.rewrite + '”', page: pn ? pn.page : 20, tag: 'What most needs fixing in this goal?' };
        }), statKey: 'goals', requeue: true, keepOrder: true,
        done: function () { return '<p>' + rightCount('goals', D) + ' of ' + D.length + ' goals diagnosed correctly so far.</p><p class="actions"><a class="btn btn--solid" href="#/goals/drill" data-act="again">New round</a> <a class="btn" href="#/goals/mine">Write my goals</a></p>'; } });
      return page(head('Fix the goal', 'Name the main weakness in each goal, then compare your rewrite with the model one.', back) + tabs + '<div id="mcq"></div>');
    }
    MCQ = null;
    if (tab === 'mine') {
      var items = wsList('goal'), notes = wsOne('goalnotes');
      return page(head('My goals', 'Start from your strengths, review each life area, then write goals that pass the checks.', back) + tabs + langBar(2) + PRIVACY +
        wsFormHTML('goalnotes', notes, [{ k: 'strengths', label: 'My strengths', hint: 'What do you bring to the world? What would people who love you say? Keep these in view while you set goals.' }, { k: 'tenYears', label: 'Ten years from now', hint: 'How would you want the people who know you best to describe you?' }]) +
        '<h2 class="no-print">Add a goal</h2><div class="card no-print"><div class="wsf"><label class="lbl" for="goal-area">Life area</label><select class="field" id="goal-area">' + areas.map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(a.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="wsf"><label class="lbl" for="goal-text">Goal</label><p class="muted wsf__h">Specific enough that you will know when you have met it.</p><input class="field" id="goal-text" autocomplete="off"></div>' +
        '<div class="wsf"><label class="lbl" for="goal-why">Why it matters to me</label><input class="field" id="goal-why" autocomplete="off"></div>' +
        '<p class="actions" style="margin-bottom:0"><button type="button" class="btn btn--solid" data-act="goal-add">Add goal</button></p></div>' +
        (items.length ? areas.filter(function (a) { return items.some(function (i) { return i.area === a.id; }); }).map(function (a) {
          return '<h2>' + esc(a.name) + '</h2><ul class="skills">' + items.filter(function (i) { return i.area === a.id; }).map(function (i) {
            return '<li class="skill skill--x">' + tick('list-done', i.done, 'Mark as reached', 'data-ws="goal" data-id="' + esc(i.id) + '"') + '<span class="skill__t">' + esc(i.goal) + (i.why ? '<small>' + esc(i.why) + '</small>' : '') + '</span><button type="button" class="link-btn no-print" data-act="list-del" data-ws="goal" data-id="' + esc(i.id) + '" aria-label="Remove ' + esc(i.goal) + '">Remove</button></li>';
          }).join('') + '</ul>';
        }).join('') : '<p class="muted">No goals yet. A rough placeholder is fine for now; you can sharpen it later.</p>') +
        '<div class="callout"><p class="callout__title">Check each goal</p>' + ulT(X.checks, tlT(2) && tlT(2).checks) + '</div>' +
        '<p class="actions no-print"><button type="button" class="btn" data-act="print">Print</button> <span class="muted" id="ws-saved" role="status"></span></p>');
    }
    var jg = X.jeffGoals, T2 = tlT(2);
    return page(head('Goal-setting workshop', 'Turn a wish to feel better into goals you can act on and measure. From Chapter 2.', back) + tabs + langBar(2) +
      '<h2>What makes a goal work</h2><div class="stack">' + arr(X.principles).map(function (p, i) { var t = T2 && T2.principles[i]; return '<div class="card"><p class="card__k">' + (t ? '<span lang="fil">' + esc(t.name) + '</span> · ' : '') + esc(p.name) + pg(p.page) + '</p><p>' + dl(p.explain, t && t.explain) + '</p></div>'; }).join('') + '</div>' +
      '<h2>Review six life areas</h2><p class="muted">Ask yourself, or a practice partner, the questions for each area. Note what is going well and what you would like to change.</p>' +
      areas.map(function (a, i) { var t = T2 && T2.lifeAreas[i]; return '<details class="iv"><summary>' + (t ? '<span lang="fil">' + esc(t.name) + '</span> · ' : '') + esc(a.name) + pg(a.page) + '</summary><div>' + (a.note ? '<p>' + esc(a.note) + '</p>' : '') + ulT(a.prompts, t && t.prompts) + '</div></details>'; }).join('') +
      '<div class="callout"><p class="callout__title">Check each goal</p>' + ulT(X.checks, T2 && T2.checks) + '</div>' +
      (jg ? '<h2>Example: Jeff’s goal list</h2><div class="card">' + ol(jg.goals) + '<p class="muted" style="margin-bottom:0">' + esc(jg.note) + pg(jg.page) + '</p></div>' : '') +
      '<h2>Keep the goals alive</h2><div class="card">' + ul(X.keepGoing) + '</div>' +
      '<div class="duo" style="margin:18px 0"><a class="mini" href="#/goals/drill"><span class="mini__k">Drill</span><span class="mini__t">Fix the goal</span></a><a class="mini" href="#/goals/mine"><span class="mini__k">Worksheet</span><span class="mini__t">My goals</span></a></div>');
  };
  AFTER.goals = function () { mcqPaint(); growAll(); };

  /* ---------- Stay on task: procrastination toolkit (Chapter 7) ---------- */
  TITLES.ontask = 'Stay on task';
  var PRI = { 1: 'High', 2: 'Medium', 3: 'Low' };
  VIEWS.ontask = function (tab) {
    var X = ex(7), back = ['#/chapter/7', 'Chapter 7'];
    var tabs = tabsRow('Toolkit parts', [['#/ontask', 'Toolkit', undefined], ['#/ontask/list', 'To-do list', 'list'], ['#/ontask/focus', 'Focus timer', 'focus']], tab);
    if (tab === 'list') {
      var items = wsList('task').slice().sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0) || a.pri - b.pri || (a.due || '9') .localeCompare(b.due || '9'); }), todo = byId(TECH, 'c7-todo-list');
      return page(head('To-do list', 'One list, with a priority and a due date for every task, as Chapter 7 recommends.', back) + tabs + PRIVACY +
        '<div class="card no-print"><div class="wsf"><label class="lbl" for="task-text">Task</label><p class="muted wsf__h">Break a big task into steps small enough to start.</p><input class="field" id="task-text" autocomplete="off"></div>' +
        '<div class="wsf"><span class="lbl">Priority</span><div class="seg">' + [1, 2, 3].map(function (d) { return '<label><input type="radio" name="task-pri" value="' + d + '"' + (d === 2 ? ' checked' : '') + '><span>' + PRI[d] + '</span></label>'; }).join('') + '</div></div>' +
        '<div class="wsf"><label class="lbl" for="task-due">Due date</label><input class="field" id="task-due" type="date"></div>' +
        '<p class="actions" style="margin-bottom:0"><button type="button" class="btn btn--solid" data-act="task-add">Add task</button></p></div>' +
        (items.length ? '<ul class="skills">' + items.map(function (i) {
          return '<li class="skill skill--x">' + tick('list-done', i.done, 'Mark as done', 'data-ws="task" data-id="' + esc(i.id) + '"') + '<span class="skill__t">' + esc(i.task) + '<small>' + esc(PRI[i.pri] || '') + ' priority' + (i.due ? ' · due ' + esc(fmtDate(i.due)) : '') + '</small></span><button type="button" class="link-btn no-print" data-act="list-del" data-ws="task" data-id="' + esc(i.id) + '" aria-label="Remove ' + esc(i.task) + '">Remove</button></li>';
        }).join('') + '</ul>' : '<p class="muted">No tasks yet. Add one thing you have been putting off.</p>') +
        (todo ? '<h2>Making the list work</h2><div class="card">' + ol(todo.how) + '</div>' : '') +
        '<p class="actions no-print"><button type="button" class="btn" data-act="print">Print</button></p>');
    }
    if (tab === 'focus') {
      var pom = byId(TECH, 'c7-pomodoro'), k = (pracLog().focus || {}).n || 0;
      return page(head('Focus timer', 'One short, uninterrupted work session at a time.' + (k ? ' ' + plural(k, 'session') + ' finished on this device.' : ''), back) + tabs +
        (pom ? '<p class="lead">' + esc(pom.what) + pg(pom.page) + '</p><div class="card">' + ol(pom.how) + '</div>' : '') +
        '<h2>Session</h2><div id="player"><div class="card">' + segRadio('tm-min', 'Length', [15, 25], 25, 'min') + '<p class="actions" style="margin-bottom:0"><button type="button" class="btn btn--solid" data-act="tm-start" data-id="focus">Start</button> ' + soundBtn() + '</p></div></div>');
    }
    var T7 = tlT(7);
    return page(head('Stay on task', 'Why we put things off, how to answer the thoughts that allow it, and tools to get started. From Chapter 7.', back) + tabs + langBar(7) +
      '<h2>What drives procrastination</h2><div class="stack">' + arr(X.drivers).map(function (d) { return '<div class="card"><p class="card__k">' + esc(d.name) + '</p><p>' + esc(d.explain) + '</p></div>'; }).join('') + '</div>' +
      '<h2>Answer the permission-giving thought</h2><p class="muted">Say your own reply first, then open the thought to compare.</p>' +
      arr(X.permissionThoughts).map(function (p, i) { var t = T7 && T7.permissionThoughts[i]; return '<details class="iv"><summary>' + (t ? '<span lang="fil">“' + esc(t.thought) + '”</span><small class="tl-en">“' + esc(p.thought) + '”</small>' : '“' + esc(p.thought) + '”') + '</summary><div><p>' + dl(p.reply, t && t.reply) + '</p></div></details>'; }).join('') +
      '<h2>Strategies</h2><p class="muted">Pick one or two from each strand for the task in front of you.</p>' + strandLists(7) +
      '<div class="duo" style="margin:18px 0"><a class="mini" href="#/ontask/list"><span class="mini__k">Worksheet</span><span class="mini__t">To-do list</span></a><a class="mini" href="#/ontask/focus"><span class="mini__k">Timer</span><span class="mini__t">25-minute focus session</span></a></div>');
  };

  /* ---------- Anger toolkit (Chapter 9) ---------- */
  TITLES.anger = 'Anger toolkit';
  var ANGER_FIELDS = [
    { h: 'Anger diagram' },
    { k: 'trigger', label: 'Triggering situation', hint: 'What happened? Just the facts.' },
    { k: 'thoughts', label: 'Thoughts', hint: 'How did you read the situation? Any “should”?' },
    { k: 'feelings', label: 'Feelings', type: 'text' },
    { k: 'sensations', label: 'Physical sensations', type: 'text' },
    { k: 'expression', label: 'Expression of anger', hint: 'What did you do with the anger?' },
    { h: 'Look again' },
    { k: 'rewrite', label: 'A more accurate thought', hint: 'Check the facts. Turn a “should” into a preference.' },
    { k: 'primary', label: 'Was another emotion underneath?', hint: 'For example hurt or fear.', type: 'text' },
    { h: 'Plan in advance' },
    { k: 'chain', label: 'What led up to it', hint: 'Trace the chain of events and the warning signs that came first.' },
    { k: 'plan', label: 'What I will do next time', hint: 'A helpful mind-set, calming breaths, extra time, or another strategy from the chapter.' }
  ];
  VIEWS.anger = function (tab) {
    var X = ex(9), back = ['#/chapter/9', 'Chapter 9'], AT = ['#/anger', 'Anger toolkit'];
    var tabs = tabsRow('Toolkit parts', [['#/anger', 'Toolkit', undefined], ['#/anger/shoulds', 'Shoulds', 'shoulds'], ['#/anger/mine', 'My triggers and plans', 'mine']], tab);
    if (tab === 'shoulds') {
      var q = byId(TECH, 'c9-question-shoulds'), T9 = tlT(9);
      return page(head('Question the “shoulds”', 'Rewrite each rule as a preference before you open it.', back) + tabs + langBar(9) +
        (q ? '<div class="card" style="margin-bottom:18px">' + ol(q.how) + '</div>' : '') +
        arr(X.shoulds).map(function (s, i) { var t = T9 && T9.shoulds[i]; return '<details class="iv"><summary>' + (t ? '<span lang="fil">“' + esc(t.should) + '”</span><small class="tl-en">“' + esc(s.should) + '”</small>' : '“' + esc(s.should) + '”') + '</summary><div><p>' + dl(s.rewrite, t && t.rewrite) + '</p></div></details>'; }).join('') +
        '<h2>Talk yourself down</h2><p class="muted">Short phrases to prepare in advance. Say them the way you would to an upset friend.</p><div class="card">' + ulT(X.selfTalk, T9 && T9.selfTalk) + '</div>');
    }
    if (tab === 'mine') {
      var tr = mapGet('angertrig'), notes = wsOne('angernotes');
      return page(head('My triggers and plans', 'Know your triggers, remember the costs, then plan one situation at a time.', back) + tabs + PRIVACY +
        '<h2>My triggers</h2><ul class="skills">' + arr(X.triggers).map(function (t, i) { return '<li class="skill">' + tick('map-tick', tr[i], 'This applies to me', 'data-map="angertrig" data-k="' + i + '"') + '<span class="skill__t">' + esc(t) + '</span></li>'; }).join('') + '</ul>' +
        wsFormHTML('angernotes', notes, [{ k: 'other', label: 'Other triggers of mine' }].concat(arr(X.costPrompts).map(function (c, i) { return { k: 'cost' + i, label: c }; })).concat([{ k: 'phrases', label: 'My calming phrases' }])) +
        '<h2>My anger diagrams and plans</h2>' + wsListHTML('anger', 'anger', function (r) { return r.trigger || r.thoughts; }, 'None yet. Start with a recent situation that made you angry, or a made-up case.') +
        '<p class="muted" id="ws-saved" role="status"></p>');
    }
    if (tab) {
      var r = wsGet('anger', tab); if (!r) return missingView();
      return page(head('Anger diagram and plan', 'Started ' + shortDate(r.created), ['#/anger/mine', 'My triggers and plans']) + PRIVACY + wsFormHTML('anger', r, ANGER_FIELDS) + wsActions('anger', r.id, 'anger/mine'));
    }
    return page(head('Anger toolkit', 'Break anger into its parts, question the thoughts that feed it, and plan ahead. From Chapter 9.', back) + tabs +
      '<h2>The anger model</h2><ol class="chain">' + arr(X.angerModel).map(function (s, i) { return '<li class="chain__n' + (i === 4 ? ' chain__n--label' : '') + '"><span class="chain__k">' + (i < 4 ? (i === 0 ? 'Trigger' : 'Experience of anger') : 'What we do') + '</span>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<p class="muted">Thoughts, feelings and physical sensations make up the experience of anger. Its expression is separate, and that is where we have some choice.</p>' +
      '<h2>Common triggers and contributors</h2><div class="card">' + ul(X.triggers) + '</div>' +
      '<h2>Strategies</h2><p class="muted">Pick one or two from each strand and note what works.</p>' + strandLists(9) +
      '<div class="duo" style="margin:18px 0"><a class="mini" href="#/anger/shoulds"><span class="mini__k">Practice</span><span class="mini__t">Question the “shoulds”</span></a><a class="mini" href="#/anger/mine"><span class="mini__k">Worksheet</span><span class="mini__t">My triggers and plans</span></a>' +
      '<a class="mini" href="#/practice/anger-meditation"><span class="mini__k">Guided practice</span><span class="mini__t">Meditation for managing anger</span></a><a class="mini" href="#/record"><span class="mini__k">Worksheet</span><span class="mini__t">Thought record for angry thoughts</span></a></div>');
  };
  AFTER.anger = growAll;

  /* ---------- Case vignettes: which strategy? ---------- */
  var VIG = [];
  CH.forEach(function (c) { arr(c.extras && c.extras.vignettes).forEach(function (v) { VIG.push({ id: v.id, ch: c.n, q: v.q, options: v.options, answer: v.answer, why: v.why, page: v.page }); }); });
  function vigSet(s) { return s === 'all' ? VIG : VIG.filter(function (v) { return String(v.ch) === String(s); }); }
  TITLES.vignettes = 'Case vignettes';
  VIEWS.vignettes = function (scope) {
    if (!scope) {
      MCQ = null;
      return page(head('Case vignettes', 'Short cases from the book and new ones. Choose the strategy that fits best, as the book teaches it.') +
        '<div class="stack"><a class="row row--sm" href="#/vignettes/all"><span class="row__n">All</span><span><h3>All chapters</h3><p class="row__meta">' + rightCount('vig', VIG) + ' of ' + VIG.length + ' answered correctly</p></span></a>' +
        CH.filter(function (c) { return vigSet(c.n).length; }).map(function (c) { var l = vigSet(c.n); return '<a class="row row--sm" href="#/vignettes/' + c.n + '"><span class="row__n">' + (c.n === 11 ? '+' : c.n) + '</span><span><h3>' + esc(c.title) + '</h3><p class="row__meta">' + rightCount('vig', l) + ' of ' + l.length + ' answered correctly</p></span></a>'; }).join('') + '</div>' +
        '<div class="callout callout--box"><p class="callout__title">A study drill</p>The cases teach which strategy the book pairs with which problem. They are not a guide to managing a real patient.</div>');
    }
    var l = vigSet(scope); if (!l.length) return missingView();
    mcqStart({ items: pickRound(l, 'vig', 8).map(function (v) { return { id: v.id, q: v.q, options: v.options, answer: v.answer, why: v.why, page: v.page, tag: chTag(v.ch) + ' · Which strategy?' }; }), statKey: 'vig',
      done: function () { return '<p>' + rightCount('vig', l) + ' of ' + l.length + ' cases in this set answered correctly so far.</p><p class="actions"><a class="btn btn--solid" href="#/vignettes/' + esc(scope) + '" data-act="again">New round</a> <a class="btn" href="#/vignettes">Choose another set</a> <a class="btn" href="#/finder">Strategy finder</a></p>'; } });
    return page(head('Case vignettes', scopeName(scope), ['#/vignettes', 'Case vignettes']) + '<div id="mcq"></div>');
  };
  AFTER.vignettes = function () { mcqPaint(); };

  /* ---------- Self-care review, sleep guidelines and gratitude log (Chapter 10) ---------- */
  TITLES.selfcare = 'Self-care and gratitude';
  VIEWS.selfcare = function (tab, date) {
    var X = ex(10), back = ['#/chapter/10', 'Chapter 10'], care = mapGet('care');
    var tabs = tabsRow('Self-care parts', [['#/selfcare', 'Review', undefined], ['#/selfcare/sleep', 'Sleep', 'sleep'], ['#/selfcare/gratitude', 'Gratitude log', 'gratitude']], tab);
    if (tab === 'sleep') {
      var n = arr(X.sleepGuidelines).filter(function (g, i) { return care['sleep:' + i]; }).length;
      var TS = tlT(10) && tlT(10).sleepGuidelines;
      return page(head('Sleep guidelines', 'Tick the guidelines you will follow this week. ' + n + ' chosen.', back) + tabs + langBar(10) + PRIVACY +
        '<ul class="skills">' + arr(X.sleepGuidelines).map(function (g, i) { return '<li class="skill">' + tick('map-tick', care['sleep:' + i], 'I will follow this', 'data-map="care" data-k="sleep:' + i + '"') + '<span class="skill__t">' + dl(g, TS && TS[i]) + '</span></li>'; }).join('') + '</ul>' +
        '<p class="actions"><a class="btn" href="#/practice/pmr">Progressive muscle relaxation</a> <a class="btn" href="#/practice/mindful-bedtime">Mindful going to bed</a></p>');
    }
    if (tab === 'gratitude') {
      var d = /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : isoToday(), G = mapGet('grat'), day = arr(G[d]), days = Object.keys(G).filter(function (k) { return arr(G[k]).some(function (x) { return x; }); }).sort().reverse();
      return page(head('Gratitude log', 'Each evening, write three things you are grateful for. ' + plural(days.length, 'day') + ' logged.', back) + tabs + langBar(10) + PRIVACY +
        '<p class="actions no-print"><a class="btn" href="#/selfcare/gratitude/' + isoShift(d, -1) + '" aria-label="Previous day">‹</a> <strong>' + esc(fmtDate(d)) + (d === isoToday() ? ' (today)' : '') + '</strong> ' + (d < isoToday() ? '<a class="btn" href="#/selfcare/gratitude/' + isoShift(d, 1) + '" aria-label="Next day">›</a>' : '') + '</p>' +
        '<div class="card">' + [0, 1, 2].map(function (i) { return '<div class="wsf"><label class="lbl" for="grat-' + i + '">' + (i + 1) + '. I am grateful for</label><input class="field" id="grat-' + i + '" data-grat="' + i + '" data-d="' + d + '" value="' + esc(day[i] || '') + '" autocomplete="off"></div>'; }).join('') + '<p class="muted" id="ws-saved" role="status" style="margin:0"></p></div>' +
        '<h2>Other ways to practise gratitude</h2><div class="card">' + ulT(X.gratitudePractices, tlT(10) && tlT(10).gratitudePractices) + '</div>' +
        '<div class="callout callout--caution"><p class="callout__title">A caution from the book</p>Do not press gratitude on someone who is going through a hard time.</div>' +
        (days.length ? '<h2>Earlier entries</h2>' + days.slice(0, 14).map(function (k) { return '<div class="card" style="margin-bottom:10px"><p class="card__k"><a href="#/selfcare/gratitude/' + k + '">' + esc(fmtDate(k)) + '</a></p>' + ul(arr(G[k]).filter(function (x) { return x; })) + '</div>'; }).join('') : ''));
    }
    var chosen = Object.keys(care).filter(function (k) { return care[k] === true && k.indexOf('sleep:') !== 0; }).length, coach = byId(TECH, 'c10-kind-coach'), notes = wsOne('carenotes');
    return page(head('Self-care review', 'Coach yourself the way you would someone you love: review eight areas and choose what to do this week. From Chapter 10.', back) + tabs + PRIVACY +
      (coach ? '<div class="card" style="margin-bottom:18px"><p class="card__k">' + esc(coach.name) + pg(coach.page) + '</p>' + ol(coach.how) + '</div>' : '') +
      '<p class="muted">' + plural(chosen, 'action') + ' chosen for this week.</p>' +
      arr(X.selfCareAreas).map(function (a) {
        var mine = arr(a.actions).filter(function (x, i) { return care[a.id + ':' + i]; }).length;
        return '<details class="iv"' + (mine ? ' open' : '') + '><summary>' + esc(a.name) + (mine ? ' <span class="badge badge--ok">' + mine + ' chosen</span>' : '') + '</summary><div>' + ul(a.keyPoints) +
          '<p class="card__k">This week I will</p><ul class="skills">' + arr(a.actions).map(function (x, i) { return '<li class="skill">' + tick('map-tick', care[a.id + ':' + i], 'Choose this action', 'data-map="care" data-k="' + esc(a.id) + ':' + i + '"') + '<span class="skill__t">' + esc(x) + '</span></li>'; }).join('') + '</ul>' +
          (a.id === 'serve' && arr(X.waysToServe).length ? '<p class="card__k">Ways to serve</p>' + ul(X.waysToServe) : '') +
          (a.id === 'sleep-tight' ? '<p><a class="btn" href="#/selfcare/sleep">Sleep guidelines</a></p>' : '') + (a.id === 'manage-stress' ? '<p><a class="btn" href="#/practice/pmr">Progressive muscle relaxation</a></p>' : '') + (a.id === 'give-thanks' ? '<p><a class="btn" href="#/selfcare/gratitude">Gratitude log</a></p>' : '') + '</div></details>';
      }).join('') +
      '<h2>My stress-management plan</h2>' + wsFormHTML('carenotes', notes, [{ k: 'daily', label: 'One small thing every day', type: 'text' }, { k: 'weekly', label: 'One bigger thing every week', type: 'text' }, { k: 'monthly', label: 'One thing every month', type: 'text' }]) +
      '<p class="actions no-print"><button type="button" class="btn" data-act="print">Print</button> <span class="muted" id="ws-saved" role="status"></span></p>');
  };

  /* ---------- My staying-well plan (Conclusion) ---------- */
  TITLES.plan = 'My staying-well plan';
  VIEWS.plan = function () {
    var X = ex(11), T11 = tlT(11), r = wsOne('plan'), filled = arr(X.planPrompts).filter(function (p, i) { return String(r['p' + i] || '').trim(); }).length;
    return page(head('My staying-well plan', 'A written record of what keeps you well, the warning signs, and what you will do. From the Conclusion.', ['#/chapter/11', 'Conclusion']) + langBar(11) + PRIVACY +
      '<p class="muted no-print">' + filled + ' of ' + arr(X.planPrompts).length + ' parts written.</p>' +
      wsFormHTML('plan', r, arr(X.planPrompts).map(function (p, i) { var t = T11 && T11.planPrompts[i]; return t ? { k: 'p' + i, label: (i + 1) + '. ' + t, hint: p } : { k: 'p' + i, label: (i + 1) + '. ' + p }; })) +
      '<p class="actions no-print"><button type="button" class="btn btn--solid" data-act="print">Print</button> <a class="btn" href="#/goals/mine">My goals</a> <span class="muted" id="ws-saved" role="status"></span></p>' +
      '<h2>If you are still struggling</h2><div class="card">' + ul(X.ifStruggling) + '</div>' +
      '<div class="callout callout--caution"><p class="callout__title">Urgent help in the Philippines</p>NCMH Crisis Hotline 1553 (landline), 0917-899-8727 or 0919-057-1553, open 24 hours; emergency 911; or go to the nearest emergency room.</div>');
  };
  AFTER.plan = growAll; AFTER.selfcare = growAll; AFTER.record = growAll; AFTER.arrow = growAll;

  /* ---------- Clicks and inputs for the 1.1 screens ---------- */
  main.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null; if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), ws = el.getAttribute('data-ws');
    if (act === 'tl-on') { store.set('tlt', 'tl'); return; }
    if (act === 'list-done') { wsUpdate(ws, id, function (r) { r.done = !r.done; }); route({ keepScroll: true }); return; }
    if (act === 'list-del') { wsDelete(ws, id); route({ keepScroll: true }); return; }
    if (act === 'map-tick') { var mk = el.getAttribute('data-map'), m = mapGet(mk), k = el.getAttribute('data-k'); if (m[k]) delete m[k]; else m[k] = true; mapSet(mk, m); el.setAttribute('aria-pressed', String(!!m[k])); return; }
    if (act === 'goal-add') {
      var g = val('goal-text'); if (!g) { var gf = document.getElementById('goal-text'); if (gf) gf.focus(); return; }
      wsNew('goal', { area: val('goal-area'), goal: g, why: val('goal-why'), done: false }); route({ keepScroll: true }); return;
    }
    if (act === 'task-add') {
      var tk = val('task-text'); if (!tk) { var tf2 = document.getElementById('task-text'); if (tf2) tf2.focus(); return; }
      wsNew('task', { task: tk, pri: radioVal('task-pri', 2), due: val('task-due'), done: false }); route({ keepScroll: true }); return;
    }
    if (act === 'tm-sound') { var on = store.get('chime', 'on') !== 'off'; store.set('chime', on ? 'off' : 'on'); el.setAttribute('aria-pressed', String(!on)); el.textContent = 'Chime ' + (on ? 'off' : 'on'); if (!on) chime(); return; }
    if (act === 'tm-start') {
      var mins = radioVal('tm-min', 5), p;
      if (id === 'focus') { tmStart('focus', 'Focus session', [{ k: 'Focused work', text: 'One task, full attention, no interruptions until the timer rings.', secs: mins * 60 }], '<p>Take a short break, then start another session if you need one.</p>'); return; }
      p = byId(practices(), id); if (!p) return;
      var tsp = tlSteps(p), st = tsp && tsp.length === p.steps.length ? tsp : p.steps, sp = tlT(6) && tlT(6).sitPhases;
      if (p.kind === 'sit') tmStart(p.id, p.name, [{ k: sp ? 'Maghanda' : 'Settle', text: sp ? sp.settle : 'Sit comfortably, eyes closed or gaze lowered. Put the screen where you cannot see it. A chime will mark the end.', secs: 0 }, { k: sp ? 'Meditasyon sa hininga' : 'Breath meditation', text: sp ? sp.breath : 'Feel each breath, all the way in and all the way out. When the mind drifts, guide it back without criticising yourself.', secs: mins * 60 }]);
      else if (p.kind === 'pmr') tmStart(p.id, p.name, pmrPhases(radioVal('tm-relax', 30), radioVal('tm-min', 3)));
      else if (p.kind === 'manual') tmStart(p.id, p.name, st.map(function (s, i) { return { k: (tsp ? 'Hakbang ' : 'Step ') + (i + 1), text: s, secs: 0 }; }));
      else tmStart(p.id, p.name, st.map(function (s, i) { return { k: tsp ? 'Hakbang ' + (i + 1) + ' ng ' + st.length : 'Focus ' + (i + 1) + ' of ' + st.length, text: s, secs: Math.max(10, Math.round(mins * 60 / st.length)) }; }));
      var pl = document.getElementById('player'); if (pl) pl.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (!TM) return;
    if (act === 'tm-pause') { TM.running = !TM.running; TM.last = Date.now(); tmPaint(); return; }
    if (act === 'tm-next') { tmEnter(TM.i + 1); return; }
    if (act === 'tm-back') { tmEnter(TM.i - 1); return; }
    if (act === 'tm-end') { tmFinish(false); return; }
  });
  main.addEventListener('change', function (e) {
    if (e.target.name !== 'tlt') return;
    if (e.target.value === 'tl') store.set('tlt', 'tl'); else store.del('tlt');
    tmStop(); route({ keepScroll: true });
  });
  main.addEventListener('input', function (e) {
    var gi = e.target.getAttribute && e.target.getAttribute('data-grat'); if (gi === null || gi === undefined) return;
    var d = e.target.getAttribute('data-d'), G = mapGet('grat'), day = arr(G[d]).slice(); while (day.length < 3) day.push('');
    day[Number(gi)] = e.target.value; G[d] = day; mapSet('grat', G);
    var s = document.getElementById('ws-saved'); if (s) s.textContent = 'Saved';
  });

  /* ---------- chapter chips, NAV status lines and search rows for the 1.1 screens ---------- */
  (function () {
    function add(n, row) { (CH_TOOLS[n] = CH_TOOLS[n] || []).push(row); }
    add(2, ['#/goals', 'Goal-setting workshop']); add(2, ['#/goals/drill', 'Fix the goal drill']);
    add(6, ['#/practice', 'Guided practice timers']); add(6, ['#/practice/myths', 'Mindfulness myths']);
    add(7, ['#/ontask', 'Stay on task toolkit']); add(7, ['#/ontask/list', 'To-do list']); add(7, ['#/ontask/focus', 'Focus timer']);
    add(9, ['#/anger', 'Anger toolkit']); add(9, ['#/anger/shoulds', 'Question the shoulds']); add(9, ['#/practice/anger-meditation', 'Anger meditation']);
    add(10, ['#/selfcare', 'Self-care review']); add(10, ['#/selfcare/sleep', 'Sleep guidelines']); add(10, ['#/practice/pmr', 'Muscle relaxation timer']); add(10, ['#/selfcare/gratitude', 'Gratitude log']);
    add(11, ['#/plan', 'My staying-well plan']);
    CH.forEach(function (c) { if (vigSet(c.n).length) add(c.n, ['#/vignettes/' + c.n, 'Case vignettes']); });
    function nav(href) { for (var i = 0; i < NAV.length; i++) if (NAV[i].href === href) return NAV[i]; return {}; }
    nav('#/vignettes').meta = function () { return rightCount('vig', VIG) + ' of ' + VIG.length + ' right'; };
    nav('#/goals').meta = function () { return plural(wsList('goal').length, 'goal') + ' written'; };
    nav('#/practice').meta = function () { var lg = pracLog(), n = 0; Object.keys(lg).forEach(function (k) { if (k !== 'focus') n += lg[k].n || 0; }); return practices().length + ' timers · ' + n + ' done'; };
    nav('#/ontask').meta = function () { var l = wsList('task'); return l.filter(function (x) { return !x.done; }).length + ' to do · focus timer'; };
    nav('#/anger').meta = function () { return plural(wsList('anger').length, 'plan') + ' saved'; };
    nav('#/selfcare').meta = function () { return plural(Object.keys(mapGet('grat')).length, 'gratitude day'); };
    nav('#/plan').meta = function () { var r = wsList('plan')[0] || {}, n = 0; arr(ex(11).planPrompts).forEach(function (p, i) { if (String(r['p' + i] || '').trim()) n++; }); return n + ' of ' + arr(ex(11).planPrompts).length + ' parts written'; };
    [['Goal-setting workshop', '#/goals', 'goals specific realistic right gear life areas relationships faith meaning work health home leisure strengths'], ['Fix the goal drill', '#/goals/drill', 'vague goal rewrite specific measurable'],
      ['Mindfulness practice', '#/practice', 'guided timer breath meditation mindful walking eating shower progressive muscle relaxation PMR'], ['Mindfulness myths', '#/practice/myths', 'myth true false mindfulness religion meditation'],
      ['Stay on task', '#/ontask', 'procrastination permission-giving thoughts drivers negative reinforcement'], ['To-do list', '#/ontask/list', 'tasks priority due date planner'], ['Focus timer', '#/ontask/focus', 'pomodoro 25 minutes work session timer'],
      ['Anger toolkit', '#/anger', 'anger model triggers shoulds self-talk plan in advance anger diagram'], ['Case vignettes', '#/vignettes', 'cases which strategy scenario practice'],
      ['Self-care review', '#/selfcare', 'sleep nutrition exercise stress technology nature serve others kindness coach'], ['Sleep guidelines', '#/selfcare/sleep', 'CBT-I insomnia bedtime caffeine naps'], ['Gratitude log', '#/selfcare/gratitude', 'three things grateful thanks'],
      ['My staying-well plan', '#/plan', 'relapse prevention setback warning signs slogan plan keeping it going']]
      .forEach(function (x) { SEARCH_INDEX.push({ title: x[0], text: x[2], href: x[1], kind: 'Tool' }); });
    practices().forEach(function (p) { SEARCH_INDEX.push({ title: p.name, text: 'guided practice timer ' + p.steps.join(' '), href: '#/practice/' + p.id, kind: 'Practice' }); });
  })();
