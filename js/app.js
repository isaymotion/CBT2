/* CBT Made Simple - app shell: router, menu, search, theme, text size, language, backup, What's new.
   Plain ES5 in one IIFE, no build step. To add a screen: add one entry to VIEWS and one to NAV
   (see "APP VIEWS" below). Patterns come from the isaymotion Companion apps (Stahl / DSMVapp),
   MSEtrainer and sheatrainer. */
(function () {
  'use strict';

  /* ===== Storage (try/catch so the app works with storage blocked) ===== */
  var PREFIX = 'cms:v1:';
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ }
    },
    del: function (k) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} }
  };

  /* ===== Key migration (for restyled apps whose storage PREFIX changed, so saved progress survives).
     map = { 'old:prefix:': 'sub-prefix' | function (rest, oldKey) { return 'new-suffix'; } }.
     Every localStorage key starting with an old prefix is copied under PREFIX, then the old key is removed.
     A string value is put in front of the rest of the key ('' just swaps the prefix); a function returns the new
     suffix (a falsy result skips that key). An existing key under PREFIX is never overwritten. ===== */
  function migrateKeys(map) {
    try {
      if (!map || typeof map !== 'object') return;
      var keys = [], i;
      for (i = 0; i < localStorage.length; i++) { var k0 = localStorage.key(i); if (k0) keys.push(k0); }
      Object.keys(map).forEach(function (oldP) {
        if (!oldP) return;
        var to = map[oldP], growing = PREFIX.indexOf(oldP) === 0;   // new prefix extends the old one: do not re-migrate
        keys.forEach(function (k) {
          if (k.indexOf(oldP) !== 0) return;
          if (growing && k.indexOf(PREFIX) === 0) return;
          var rest = k.slice(oldP.length), suffix = typeof to === 'function' ? to(rest, k) : (typeof to === 'string' ? to + rest : null);
          if (typeof suffix !== 'string' || !suffix) return;
          var nk = PREFIX + suffix;
          if (nk === k) return;
          try {
            if (localStorage.getItem(nk) == null) localStorage.setItem(nk, localStorage.getItem(k));
            localStorage.removeItem(k);
          } catch (e) { /* leave the old key in place */ }
        });
      });
    } catch (e) { /* storage unavailable */ }
  }
  if (window.MIGRATE_KEYS) migrateKeys(window.MIGRATE_KEYS);

  var META = window.APP_META || {};
  var CHANGELOG = window.APP_CHANGELOG || [];
  var ATTRIBUTION = META.attribution || '';
  var APP_NAME = META.name || document.title;
  var APP_LINKS = window.APP_LINKS || [];

  /* ===== Language: 'en' (default) or 'tl' (Tagalog). Shell UI strings live in data/strings.js. ===== */
  var STRINGS = window.STRINGS || {};
  var lang = store.get('lang', 'en') === 'tl' ? 'tl' : 'en';
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function t(key) {
    var s = STRINGS[lang] && has(STRINGS[lang], key) ? STRINGS[lang][key] : null;
    if (typeof s !== 'string' || !s) s = STRINGS.en && has(STRINGS.en, key) ? STRINGS.en[key] : null;
    return typeof s === 'string' && s ? s : key;
  }
  function tf(key, vars) { return t(key).replace(/\{(\w+)\}/g, function (m, k) { return vars && has(vars, k) ? String(vars[k]) : m; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[\[(.+?)\]\]/g, '<kbd>$1</kbd>'); }   // **bold** and [[key]] in strings
  function locale() { return lang === 'tl' ? 'fil' : undefined; }

  /* ===== Helpers ===== */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
    if (!m) return String(iso);
    return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(locale(), { month: 'long', day: 'numeric', year: 'numeric' });
  }

  var main = document.getElementById('main');
  var sidenav = document.getElementById('sidenav');
  var backdrop = document.getElementById('nav-backdrop');
  var menuBtn = document.getElementById('menu-btn');
  var tabMenu = document.getElementById('tab-menu');
  var qInput = document.getElementById('q');
  var suggestBox = document.getElementById('suggest');

  /* ===== Icons (inline SVG, 24x24, stroke = currentColor). NAV items refer to these by key. ===== */
  var ICONS = {
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.8v.2"/>',
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    news: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h6M9 16h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || 'nav-ico') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.star) + '</svg>';
  }

  /* ===== NAV: one entry per screen. Builds the sidenav (grouped by `group`) and the home tiles.
     {label, href, icon, group}  Optional: tile:false (keep off the home grid), badge:'news' (unseen What's new count),
     tkey:'nav.x' (label comes from data/strings.js). The "Other apps" group is added after these from window.APP_LINKS. ===== */
  var NAV = [
    { label: 'Home', tkey: 'nav.home', href: '#/', icon: 'home', group: 'Start', tile: false },
    { label: 'Chapters', href: '#/chapters', icon: 'book', group: 'Study' },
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
    /* ===== add your screens' NAV entries here, e.g. { label: 'Birthdays', href: '#/birthdays', icon: 'calendar', group: 'Screens' }, ===== */
    { label: 'How to Use', href: '#/how-to-use', icon: 'help', group: 'App', tile: false },
    { label: 'What’s new', tkey: 'nav.whatsNew', href: '#/whats-new', icon: 'news', group: 'App', tile: false, badge: 'news' },
    { label: 'About', tkey: 'nav.about', href: '#/about', icon: 'info', group: 'App', tile: false }
  ];
  var NAV_GROUPS = { Start: 'nav.start', Screens: 'nav.screens', App: 'nav.app' };   // Study / Practise / Teach show as written   // group name -> strings key
  function navLabel(n) { return n.tkey ? t(n.tkey) : n.label; }

  /* ===== Search index: fill with {title, text, href, kind}. Rebuild it from your own data if you like.
     The shell's own entries (What's new, About) are added by shellIndex() so they follow the language. ===== */
  var SEARCH_INDEX = [
    /* { title: 'Example', text: 'Words people might search for.', href: '#/example', kind: 'Screen' } */
  ];
  function shellIndex() {
    return [
      { title: t('nav.whatsNew'), text: t('search.newsText'), href: '#/whats-new', kind: t('nav.app') },
      { title: t('nav.about'), text: t('search.aboutText'), href: '#/about', kind: t('nav.app') }
    ];
  }

  /* ===== Theme: auto (match device) / light / dark. No data-theme attribute = match device. ===== */
  var THEME_ICONS = {
    auto: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function getTheme() {
    var cur = store.get('theme', 'auto');
    return cur === 'light' || cur === 'dark' ? cur : 'auto';
  }
  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === 'light' || mode === 'dark') root.setAttribute('data-theme', mode); else root.removeAttribute('data-theme');
    var dark = mode === 'dark' || (mode !== 'light' && darkMQ && darkMQ.matches);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#20190E' : '#6E501C');
    var btn = document.getElementById('theme-btn');
    if (btn) {
      var label = tf('theme.label', { name: t('theme.' + mode) });
      btn.innerHTML = THEME_ICONS[mode];
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
    var opts = document.querySelectorAll('[data-theme-opt]');
    for (var i = 0; i < opts.length; i++) opts[i].setAttribute('aria-pressed', opts[i].getAttribute('data-theme-opt') === mode ? 'true' : 'false');
    var radios = document.querySelectorAll('input[name="theme"],input[name="panelTheme"]');   // Theme segments: About page and Display panel
    for (var j = 0; j < radios.length; j++) radios[j].checked = radios[j].value === mode;
  }
  function setTheme(mode) {
    if (mode !== 'light' && mode !== 'dark') mode = 'auto';
    if (mode === 'auto') store.del('theme'); else store.set('theme', mode);
    applyTheme(mode);
  }
  applyTheme(getTheme());
  /* ===== Colour themes (js/skins.js, shared across the isaymotion apps) ===== */
  if (window.Skins) Skins.init({ get: function () { return store.get('skin', 'app'); }, set: function (v) { if (v === 'app') store.del('skin'); else store.set('skin', v); } });
  (function () {
    var btn = document.getElementById('theme-btn');
    if (btn) btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'auto';
      setTheme({ auto: 'light', light: 'dark', dark: 'auto' }[cur]);
    });
    function onDeviceChange() { applyTheme(document.documentElement.getAttribute('data-theme') || 'auto'); }
    if (darkMQ) { if (darkMQ.addEventListener) darkMQ.addEventListener('change', onDeviceChange); else if (darkMQ.addListener) darkMQ.addListener(onDeviceChange); }
  })();

  /* ===== Header height -> --top ===== */
  function headerH() { var t = document.querySelector('.topbar'); return t ? t.offsetHeight : 64; }
  function setTopVar() { document.documentElement.style.setProperty('--top', headerH() + 'px'); }
  window.addEventListener('resize', setTopVar);
  setTopVar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setTopVar);

  /* ===== Section list placement (Aa panel): 'side' (default) or 'bar' ===== */
  function applySecNav() { if (store.get('secNav', 'side') === 'bar') document.documentElement.setAttribute('data-secnav', 'bar'); else document.documentElement.removeAttribute('data-secnav'); }
  applySecNav();

  /* ===== Text size (Aa panel) ===== */
  var TEXT_SIZES = [['90', 'textsize.smaller'], ['100', 'textsize.default'], ['112.5', 'textsize.larger'], ['125', 'textsize.largest']];   // [value, strings key]
  function syncSizeRadios(v) {   // the text-size segment on the About page
    var radios = document.querySelectorAll('input[name="aboutTextSize"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === v;
  }
  function applyTextSize(v) {
    var ok = TEXT_SIZES.some(function (z) { return z[0] === v; });
    document.documentElement.style.fontSize = ok && v !== '100' ? v + '%' : '';
    setTopVar();
  }
  (function () {
    var btn = document.getElementById('textSizeBtn');
    if (!btn) return;
    var panel = document.createElement('div');
    panel.className = 'text-size-panel'; panel.id = 'textSizePanel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', t('textsize.title'));
    document.body.appendChild(panel);
    function build() {
      var cur = String(store.get('textSize', '100'));
      var th = document.documentElement.getAttribute('data-theme') || 'auto';
      panel.setAttribute('aria-label', t('display.title'));
      panel.innerHTML = '<div class="sheet__grip" aria-hidden="true"></div><div class="sheet__head"><h2 class="sheet__title">' + esc(t('display.title')) + '</h2><button type="button" class="btn sheet__done" data-close-panel>' + esc(t('display.done')) + '</button></div>' +
        '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {
        return '<label><input type="radio" name="textSize" value="' + z[0] + '"' + (cur === z[0] ? ' checked' : '') + '><span style="font-size:' + (0.82 + i * 0.1).toFixed(2) + 'rem">' + esc(t(z[1])) + '</span></label>';
      }).join('') + '</div>' +
        '<p class="text-size-panel__title">' + esc(t('theme.title')) + '</p><div class="seg">' + ['auto', 'light', 'dark'].map(function (m) {
        return '<label><input type="radio" name="panelTheme" value="' + m + '"' + (th === m ? ' checked' : '') + '><span>' + esc(t('theme.' + m)) + '</span></label>';
      }).join('') + '</div>' + secNavSeg() + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');
    }
    function secNavSeg() {   // offered only where the choice applies
      if (!window.matchMedia || !window.matchMedia('(min-width:1100px) and (orientation:landscape),(min-width:1280px)').matches) return '';
      var sn = store.get('secNav', 'side') === 'bar' ? 'bar' : 'side';
      return '<p class="text-size-panel__title">' + esc(t('secnav.title')) + '</p><div class="seg">' + ['side', 'bar'].map(function (m) {
        return '<label><input type="radio" name="secNav" value="' + m + '"' + (sn === m ? ' checked' : '') + '><span>' + esc(t('secnav.' + m)) + '</span></label>';
      }).join('') + '</div>';
    }
    function open() { build(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = panel.querySelector('input:checked'); if (f) f.focus(); }
    function close() { if (panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('click', function (e) { if (e.target.closest('[data-close-panel]')) { close(); btn.focus(); } });
    window.openDisplayPanel = function () { setTimeout(open, 0); };
    panel.addEventListener('change', function (e) {
      if (e.target.name === 'skin' && window.Skins) Skins.set(e.target.value);
      if (e.target.name === 'panelTheme') setTheme(e.target.value);
      if (e.target.name === 'secNav') { if (e.target.value === 'bar') store.set('secNav', 'bar'); else store.del('secNav'); applySecNav(); route({ keepScroll: true }); }
      if (e.target.name === 'textSize') { store.set('textSize', e.target.value); applyTextSize(e.target.value); syncSizeRadios(e.target.value); }
    });
    document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
    window.addEventListener('hashchange', close);
  })();

  /* ===== In-app back/forward buttons (index-stamped history) ===== */
  var HIST_KEY = PREFIX + 'hist';
  var hist = (function () { try { return JSON.parse(sessionStorage.getItem(HIST_KEY)) || { cur: 0, max: 0 }; } catch (e) { return { cur: 0, max: 0 }; } })();
  function saveHist() { try { sessionStorage.setItem(HIST_KEY, JSON.stringify(hist)); } catch (e) {} }
  function stamp(i) { try { history.replaceState({ spIdx: i }, ''); } catch (e) {} }
  function syncHist() {
    var st = history.state;
    if (st && typeof st.spIdx === 'number') {
      hist.cur = st.spIdx;
      if (hist.cur > hist.max) hist.max = hist.cur;
    } else {
      hist.cur = hist.cur + 1;     // a new page: anything that was ahead is discarded
      hist.max = hist.cur;
      stamp(hist.cur);
    }
    saveHist(); paintHist();
  }
  function paintHist() {
    var b = document.getElementById('nav-back'), f = document.getElementById('nav-fwd');
    if (b) b.disabled = hist.cur <= 0;
    if (f) f.disabled = hist.cur >= hist.max;
  }
  (function initHist() {
    var st = history.state;
    if (st && typeof st.spIdx === 'number') { hist.cur = st.spIdx; if (hist.max < hist.cur) hist.max = hist.cur; }
    else { hist = { cur: 0, max: 0 }; stamp(0); }
    saveHist(); paintHist();
    var b = document.getElementById('nav-back'), f = document.getElementById('nav-fwd');
    if (b) b.addEventListener('click', function () { if (!b.disabled) history.back(); });
    if (f) f.addEventListener('click', function () { if (!f.disabled) history.forward(); });
  })();

  /* Alt+Left / Alt+Right (ignores typing in fields and other modifiers) */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if (e.altKey && !typing && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') history.back(); else history.forward();
    }
  });

  /* ===== Scroll restoration (only on back/forward, not on ordinary link clicks) ===== */
  var scrollMemo = {}, scrollKey = location.hash || '#/', fromHistory = false, scrollPending = false;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('scroll', function () {
    if (scrollPending) return;
    scrollPending = true;
    setTimeout(function () { scrollPending = false; scrollMemo[scrollKey] = window.scrollY; }, 120);
  }, { passive: true });
  window.addEventListener('popstate', function (e) { fromHistory = !!(e.state && typeof e.state.spIdx === 'number'); });

  /* ===== Menu: docked sidebar on desktop, drawer on phones/tablets ===== */
  function isDrawerMode() { return window.matchMedia('(max-width: 1099px)').matches; }
  function setMenuExpanded(v) { [menuBtn, tabMenu].forEach(function (b) { if (b) b.setAttribute('aria-expanded', v ? 'true' : 'false'); }); }
  function openDrawer() {
    if (!isDrawerMode()) return;
    document.body.classList.add('drawer-open');
    backdrop.hidden = false;
    setMenuExpanded(true);
    var target = sidenav.querySelector('.sidenav__close');
    setTimeout(function () { if (target) target.focus(); }, 60);
  }
  function closeDrawer() {
    if (!document.body.classList.contains('drawer-open')) return;
    document.body.classList.remove('drawer-open');
    backdrop.hidden = true;
    setMenuExpanded(false);
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { openDrawer(); });
  if (tabMenu) tabMenu.addEventListener('click', function () { if (document.body.classList.contains('drawer-open')) closeDrawer(); else openDrawer(); });
  document.getElementById('nav-close').addEventListener('click', function () { closeDrawer(); if (menuBtn) menuBtn.focus(); });
  backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) { closeDrawer(); if (menuBtn) menuBtn.focus(); } });
  sidenav.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (!m) return;
    closeDrawer();
    if (m.getAttribute('data-more') === 'display' && window.openDisplayPanel) window.openDisplayPanel();
    if (m.getAttribute('data-more') === 'backup') { var bk = document.getElementById('backup'); if (bk) bk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) closeDrawer(); });
  /* ---------- Sidebar button: three views on iPad and desktop ----------
     Wide screens (sidebar docked, 1100px and up): sidebar shown -> sidebar hidden -> full screen -> shown.
     Tablets (721-1099px, where the sidebar is a drawer): normal -> full screen -> normal.
     Full screen hides the top bar, sidebar, bottom tabs and chapter contents rail so only the page shows.
     A small floating button in the top-right corner (or Esc) brings everything back, out of the way of
     the page's own buttons. Full screen is never remembered across reloads: the app
     always opens with its navigation in place. */
  var viewRoot = document.documentElement;
  var collapseBtn = document.getElementById('collapse-btn');
  var wideNav = window.matchMedia('(min-width: 1100px)');
  var ICON_PANEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 5v14" stroke="currentColor" stroke-width="2"/></svg>';
  var ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SHRINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var focusExit = document.createElement('button');
  focusExit.type = 'button'; focusExit.className = 'focus-exit'; focusExit.id = 'focus-exit'; focusExit.hidden = true;
  focusExit.innerHTML = ICON_SHRINK;
  document.body.appendChild(focusExit);
  var collapsedBeforeFocus = false, focusIdle = null;
  function inFocus() { return viewRoot.classList.contains('focus-mode'); }
  function nextView() {
    if (inFocus()) return 'show';
    if (wideNav.matches && !viewRoot.classList.contains('nav-collapsed')) return 'hide';
    return 'focus';
  }
  function labelCollapse() {
    var n = nextView(), key = n === 'hide' ? 'sidebar.hide' : n === 'focus' ? 'sidebar.focus' : 'sidebar.show';
    collapseBtn.setAttribute('aria-label', t(key));
    collapseBtn.setAttribute('title', t(key));
    collapseBtn.setAttribute('aria-expanded', String(!viewRoot.classList.contains('nav-collapsed') && !inFocus()));
    collapseBtn.innerHTML = n === 'hide' ? ICON_PANEL : ICON_EXPAND;
    focusExit.setAttribute('aria-label', t('focus.exit'));
    focusExit.setAttribute('title', t('focus.exit') + ' (Esc)');
  }
  function topPx() { return parseFloat(viewRoot.style.getPropertyValue('--top')) || 0; }
  /* Keep the line you were reading in the same place while the bars come and go. */
  function keepPlace(change) {
    var main = document.getElementById('main') || document.body, el = null, before = 0, gap = 0;
    if (window.scrollY > 0) {
      var r = main.getBoundingClientRect(), y0 = topPx();
      el = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 1), window.innerWidth - 1), y0 + 12);
      if (el && el.closest('.topbar, .sidenav, .focus-exit, .tabbar')) el = null;
      if (el) { before = el.getBoundingClientRect().top; gap = before - y0; }
    }
    change();
    if (el && el.isConnected) {
      var diff = el.getBoundingClientRect().top - (topPx() + gap);
      if (Math.abs(diff) > 1) window.scrollTo({ top: window.scrollY + diff, behavior: 'instant' });
    }
  }
  var standaloneApp = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function enterBrowserFullscreen() {   // also hides the browser's own bars where the browser allows it
    if (standaloneApp || fsElement()) return;
    var go = viewRoot.requestFullscreen || viewRoot.webkitRequestFullscreen;
    if (!go) return;
    try { var p = go.call(viewRoot); if (p && p.catch) p.catch(function () {}); } catch (e) { /* not allowed here: in-app full screen still works */ }
  }
  function leaveBrowserFullscreen() {
    if (!fsElement()) return;
    var stop = document.exitFullscreen || document.webkitExitFullscreen;
    try { var p = stop.call(document); if (p && p.catch) p.catch(function () {}); } catch (e) { /* already left */ }
  }
  function wakeExit() {
    if (!inFocus()) return;
    focusExit.classList.remove('is-idle');
    clearTimeout(focusIdle);
    focusIdle = setTimeout(function () { focusExit.classList.add('is-idle'); }, 2500);
  }
  function setNavView(v) {
    keepPlace(function () {
      if (v === 'focus') {
        if (document.body.classList.contains('drawer-open') && typeof closeDrawer === 'function') closeDrawer();
        collapsedBeforeFocus = viewRoot.classList.contains('nav-collapsed');
        viewRoot.classList.add('focus-mode', 'nav-collapsed');
        focusExit.hidden = false;
      } else {
        var collapsed = v === 'hidden' || (v === 'restore' && collapsedBeforeFocus);
        viewRoot.classList.remove('focus-mode');
        viewRoot.classList.toggle('nav-collapsed', collapsed);
        store.set('navCollapsed', collapsed);
        focusExit.hidden = true;
        focusExit.classList.remove('is-idle');
      }
      setTopVar();
    });
    if (v === 'focus') { enterBrowserFullscreen(); wakeExit(); } else leaveBrowserFullscreen();
    labelCollapse();
  }
  /* Leaving full screen: back to "sidebar shown" on wide screens (end of the cycle); elsewhere, as it was. */
  function exitFocus() { setNavView(wideNav.matches ? 'shown' : 'restore'); }
  collapseBtn.addEventListener('click', function () {
    var n = nextView();
    setNavView(n === 'hide' ? 'hidden' : n === 'focus' ? 'focus' : 'shown');
  });
  focusExit.addEventListener('click', function () { exitFocus(); collapseBtn.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !inFocus() || document.body.matches('.drawer-open, .presenting, .is-teaching') || document.querySelector('dialog[open]')) return;
    exitFocus(); collapseBtn.focus();
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (!fsElement() && inFocus()) exitFocus(); });   // browser's own Esc / X
  });
  ['mousemove', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, wakeExit, { passive: true }); });
  if (wideNav.addEventListener) wideNav.addEventListener('change', labelCollapse); else if (wideNav.addListener) wideNav.addListener(labelCollapse);
  labelCollapse();
  /* Keyboard: Ctrl/Cmd+\ presses the sidebar button (shown -> hidden -> full screen -> shown). */
  document.addEventListener('keydown', function (e) {
    if (e.key !== '\\' || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (inFocus()) { e.preventDefault(); exitFocus(); }
    else if (collapseBtn.offsetParent !== null) { e.preventDefault(); collapseBtn.click(); }
  });

  /* APP_LINKS minus this app's own entry (matched on the repo slug at the end of the URL). Menu only: never tiles, search or tabs. */
  function otherApps() {
    if (!window.SHOW_OTHER_APPS) return [];   // off until she is ready to interlink the apps (data/app-meta.js)
    var me = String(META.repo || '').toLowerCase();
    return APP_LINKS.filter(function (a) {
      if (!a || !a.name || !/^https?:\/\//i.test(String(a.href || ''))) return false;
      var slug = String(a.href).replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().toLowerCase();
      return !me || slug !== me;
    });
  }
  function currentKey() { var p = parts(); return p.length ? p[0] : 'home'; }
  function buildNav() {
    var cur = location.hash || '#/';
    if (cur === '#') cur = '#/';
    var groups = [], byName = {};
    NAV.forEach(function (n) {
      var g = n.group || 'Menu';
      if (!byName[g]) { byName[g] = { label: g, items: [] }; groups.push(byName[g]); }
      byName[g].items.push(n);
    });
    var html = groups.map(function (g) {
      return '<div class="nav-group"><div class="nav-label">' + esc(NAV_GROUPS[g.label] ? t(NAV_GROUPS[g.label]) : g.label) + '</div><ul>' + g.items.map(function (n) {
        var active = n.href === cur || (n.href !== '#/' && cur.indexOf(n.href + '/') === 0);
        return '<li><a class="nav-item' + (active ? ' is-active' : '') + '" href="' + esc(n.href) + '"' + (active ? ' aria-current="page"' : '') + '>' + icon(n.icon) + '<span>' + esc(navLabel(n)) + '</span>' +
          (n.badge ? '<span class="badge" data-badge="' + esc(n.badge) + '" hidden></span>' : '') + '</a></li>';
      }).join('') + '</ul></div>';
    }).join('');
    var others = otherApps();
    if (others.length) {
      html += '<div class="nav-group"><div class="nav-label">' + esc(t('nav.otherApps')) + '</div><ul>' + others.map(function (a) {
        return '<li><a class="nav-item" href="' + esc(a.href) + '" target="_blank" rel="noopener">' + icon('external') + '<span>' + esc(a.name) + '</span><span class="sr-only"> ' + esc(t('nav.newTab')) + '</span></a></li>';
      }).join('') + '</ul></div>';
    }
    html += '<div class="nav-group nav-group--more"><ul>' +
      '<li><button type="button" class="nav-item" data-more="display"><span class="nav-item__aa" aria-hidden="true">A<small>A</small></span><span>' + esc(t('more.display')) + '</span></button></li>' +
      '<li><button type="button" class="nav-item" data-more="backup"><svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0l-4-4m4 4l4-4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('more.backup')) + '</span></button></li>' +
      (window.IsabellaVoice ? '<li><button type="button" class="nav-item" data-more="voice">' + icon('sound') + '<span>' + esc(t('more.voice')) + '</span></button></li>' : '') +
      '</ul></div>';
    document.getElementById('sidenav-body').innerHTML = html;
    var tabs = document.querySelectorAll('.tabbar [data-tab]');
    var key = currentKey();
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === key;
      if (tabs[i].tagName === 'A') { tabs[i].classList.toggle('is-active', on); if (on) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current'); }
    }
  }

  /* ===== What's new: unseen badge keyed on the version string ===== */
  function latestNewsVersion() { return CHANGELOG.length ? String(CHANGELOG[0].version) : ''; }
  function seenNewsVersion() {
    var s = store.get('seenNews', null);
    if (s == null) { s = latestNewsVersion(); store.set('seenNews', s); }   // brand-new visitors start up to date
    return s;
  }
  function unseenNews() {
    var seen = seenNewsVersion(), out = [];
    for (var i = 0; i < CHANGELOG.length; i++) {
      if (String(CHANGELOG[i].version) === seen) return out;
      out.push(CHANGELOG[i]);
    }
    return out;
  }
  function updateNavBadges() {
    var n = unseenNews().length;
    var els = document.querySelectorAll('[data-badge="news"]');
    for (var i = 0; i < els.length; i++) { els[i].textContent = n; els[i].hidden = !n; }
  }

  /* ===== Search ===== */
  var sugIndex = -1, sugTimer = null, searchKind = '';
  function terms(q) { return String(q).toLowerCase().replace(/[^\p{L}\p{N}\-\s.]/gu, ' ').split(/\s+/).filter(function (t) { return t.length > 0; }); }
  function fold(s) { return s.replace(/behaviour/g, 'behavior'); }
  function runSearch(q) {
    var ts = terms(q).map(fold);
    if (!ts.length) return [];
    var out = [];
    shellIndex().concat(window.HowTo ? HowTo.searchEntries().map(function (e) { e.kind = 'Guide'; return e; }) : [], SEARCH_INDEX).forEach(function (e) {
      var t = fold(String(e.title || '').toLowerCase()), x = fold(String(e.text || '').toLowerCase()), score = 0, ok = true;
      ts.forEach(function (w) {
        var iT = t.indexOf(w), iX = x.indexOf(w);
        if (iT < 0 && iX < 0) { ok = false; return; }
        if (iT >= 0) score += iT === 0 ? 6 : 4;
        if (iX >= 0) score += 1;
      });
      if (ok) out.push({ e: e, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.map(function (r) { return r.e; });
  }
  function highlight(text, ts) {
    text = String(text == null ? '' : text);
    if (!ts.length) return esc(text);
    var re = new RegExp('(' + ts.map(escRe).join('|') + ')', 'gi');
    return text.split(re).map(function (seg, i) { return i % 2 ? '<mark>' + esc(seg) + '</mark>' : esc(seg); }).join('');
  }
  function snippet(text, ts, len) {
    text = String(text || '');
    if (text.length <= len) return text;
    var low = text.toLowerCase(), at = -1;
    for (var i = 0; i < ts.length && at < 0; i++) at = low.indexOf(ts[i]);
    var start = Math.max(0, (at < 0 ? 0 : at) - 40);
    return (start > 0 ? '…' : '') + text.slice(start, start + len) + (start + len < text.length ? '…' : '');
  }
  function openSuggest(q) {
    q = String(q || '').trim();
    if (!q) { closeSuggest(); return; }
    var ts = terms(q), res = runSearch(q), shown = res.slice(0, 6);
    sugIndex = -1;
    qInput.removeAttribute('aria-activedescendant');
    if (!shown.length) {
      suggestBox.innerHTML = '<div class="suggest__empty">' + esc(tf('search.noMatches', { q: q })) + '</div>';
    } else {
      suggestBox.innerHTML = shown.map(function (e, i) {
        return '<a class="suggest__item" role="option" id="sug-' + i + '" href="' + esc(e.href) + '" aria-selected="false"><span class="suggest__meta"><span class="kind">' + esc(e.kind || '') + '</span><span>' + highlight(e.title, ts) + '</span></span><span class="suggest__text">' + highlight(snippet(e.text, ts, 140), ts) + '</span></a>';
      }).join('') + '<a class="suggest__item suggest__all" role="option" id="sug-all" href="#/search/' + encodeURIComponent(q) + '" aria-selected="false">' + esc(tf(res.length === 1 ? 'search.seeAll1' : 'search.seeAllN', { n: res.length })) + '</a>';
    }
    suggestBox.hidden = false;
    qInput.setAttribute('aria-expanded', 'true');
  }
  function closeSuggest() {
    if (!suggestBox) return;
    suggestBox.hidden = true; sugIndex = -1;
    qInput.setAttribute('aria-expanded', 'false');
    qInput.removeAttribute('aria-activedescendant');
  }
  function moveSug(d) {
    var items = suggestBox.querySelectorAll('.suggest__item');
    if (!items.length) return;
    sugIndex = (sugIndex + d + items.length) % items.length;
    items.forEach(function (it, i) { it.setAttribute('aria-selected', String(i === sugIndex)); });
    qInput.setAttribute('aria-activedescendant', items[sugIndex].id);
    items[sugIndex].scrollIntoView({ block: 'nearest' });
  }
  qInput.addEventListener('input', function () {
    clearTimeout(sugTimer);
    sugTimer = setTimeout(function () { openSuggest(qInput.value); }, 110);
  });
  qInput.addEventListener('focus', function () { if (qInput.value.trim()) openSuggest(qInput.value); });
  qInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (suggestBox.hidden) openSuggest(qInput.value); moveSug(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSug(-1); }
    else if (e.key === 'Escape') { closeSuggest(); qInput.blur(); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      var items = suggestBox.querySelectorAll('.suggest__item');
      var target = sugIndex > -1 && items[sugIndex] ? items[sugIndex].getAttribute('href') : (qInput.value.trim() ? '#/search/' + encodeURIComponent(qInput.value.trim()) : null);
      closeSuggest();
      if (target) { if (location.hash === target) route(); else location.hash = target; qInput.blur(); }
    }
  });
  suggestBox.addEventListener('mousedown', function (e) { e.preventDefault(); });
  /* Phones: the search field lives behind the top bar's search icon and opens full screen */
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }
  function openSearch() { document.body.classList.add('search-open'); qInput.focus(); if (qInput.value.trim()) openSuggest(qInput.value); }
  function closeSearch() { document.body.classList.remove('search-open'); closeSuggest(); }
  window.openSearch = function () { if (inFocus()) exitFocus(); if (isPhone()) openSearch(); else { qInput.focus(); qInput.select(); } };
  var searchBtn = document.getElementById('search-btn'), searchCancel = document.getElementById('search-cancel');
  if (searchBtn) searchBtn.addEventListener('click', function () { openSearch(); });
  if (searchCancel) searchCancel.addEventListener('click', function () { qInput.value = ''; closeSearch(); if (searchBtn) searchBtn.focus(); });
  qInput.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('search-open')) closeSearch(); });
  window.addEventListener('hashchange', function () { if (document.body.classList.contains('search-open')) closeSearch(); });
  qInput.addEventListener('blur', function () { setTimeout(closeSuggest, 120); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !document.body.classList.contains('is-teaching') && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.matches && e.target.matches('input, textarea, select'))) { e.preventDefault(); window.openSearch(); qInput.select(); }
  });

  /* ===== Views ===== */
  var VIEWS = {};
  VIEWS['how-to-use'] = function (id) { return HowTo.page(id); };   // js/tour.js + data/howto.js
  var AFTER = {};      // optional: AFTER.myScreen = function (arg) { ...wire events after render... }
  var TITLES = { home: '' };   // key -> page title (the shell's own titles come from SHELL_TITLES)
  var SHELL_TITLES = { 'whats-new': 'nav.whatsNew', about: 'nav.about', search: 'search.title' };

  /* Home: eyebrow + headline, search field, optional Resume card, hub tiles, one What's-new line.
     Resume: define window.RESUME = function () { return { href, title, meta } or null; } in your screens section
     (e.g. the last unfinished draft or chapter). Tile status line: give a NAV entry meta: 'text' or meta: function () { return 'text'; }.
     A NAV entry with soon: true renders as a dashed "coming" tile. */
  function crumb(href, label) { return '<p class="crumb"><a href="' + href + '">' + icon('back', 'crumb__ico') + esc(label) + '</a></p>'; }
  VIEWS.home = function () {
    var tiles = NAV.filter(function (n) { return n.tile !== false && n.href !== '#/'; });
    var latest = CHANGELOG[0], unseen = unseenNews().length;
    var resume = typeof window.RESUME === 'function' ? window.RESUME() : null;
    function meta(n) { var m = typeof n.meta === 'function' ? n.meta() : n.meta; return m ? '<span class="hub__m">' + esc(m) + '</span>' : ''; }
    return '<div class="wrap home2">' +
      '<div class="home2__head"><p class="home2__eyebrow">' + esc(META.tagline || '') + '</p><h1 class="home2__h">Learn CBT one strategy at a time, practise it, then teach it to patients.</h1></div>' +
      '<button type="button" class="home2__search" data-open-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>' + esc(t('search.placeholder')) + '</span></button>' +
      (resume ? '<a class="resume" href="' + esc(resume.href) + '"><span class="resume__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="resume__body"><span class="resume__k">' + esc(t('home.resume')) + '</span><span class="resume__t">' + esc(resume.title) + '</span>' + (resume.meta ? '<span class="resume__m">' + esc(resume.meta) + '</span>' : '') + '</span>' + icon('chevron', 'resume__go') + '</a>' : '') +
      (tiles.length
        ? '<div class="hubs">' + tiles.map(function (n) {
            return '<a class="hub' + (n.soon ? ' hub--soon' : '') + '" href="' + esc(n.href) + '">' + icon(n.soon ? 'clock' : n.icon, 'hub__ico') + '<span class="hub__t">' + esc(navLabel(n)) + '</span>' + meta(n) + '</a>';
          }).join('') + '</div>'
        : '<div class="empty"><h2>' + esc(t('home.emptyTitle')) + '</h2><p>' + esc(t('home.emptyText')) + '</p></div>') +
      (latest ? '<a class="home2__news" href="#/whats-new">' + (unseen ? '<span class="home2__dot" aria-hidden="true"></span>' : '') + '<span>' + esc(tf('home.newIn', { version: latest.version, title: latest.title })) + '</span><span class="home2__see">' + esc(t('home.see')) + '</span></a>' : '') +
    '</div>';
  };
  AFTER.home = function () {
    var b = document.querySelector('[data-open-search]');
    if (b) b.addEventListener('click', function () { if (window.openSearch) window.openSearch(); });
  };

  VIEWS['whats-new'] = function () {
    var unseen = {};
    unseenNews().forEach(function (e) { unseen[String(e.version)] = true; });
    var html = '<div class="wrap page news"><header class="page__head"><h1>' + esc(t('nav.whatsNew')) + '</h1><p>' + esc(t('news.intro1')) + '<span class="news__new">' + esc(t('news.new')) + '</span>' + esc(t('news.intro2')) + '</p></header>' +
      CHANGELOG.map(function (e) {
        var isNew = !!unseen[String(e.version)];
        return '<article class="news__entry' + (isNew ? ' is-new' : '') + '"><div class="news__date"><time datetime="' + esc(e.date) + '">' + esc(fmtDate(e.date)) + '</time><span class="news__ver">' + esc(tf('news.version', { v: e.version })) + '</span>' + (isNew ? '<span class="news__new">' + esc(t('news.new')) + '</span>' : '') + '</div>' +
          '<div class="news__body"><h2>' + esc(e.title) + '</h2>' + (e.summary ? '<p>' + esc(e.summary) + '</p>' : '') + '<ul>' +
          (e.items || []).map(function (it) {
            var ty = String(it.type || 'feature'), tyLabel = t('news.type.' + ty);
            if (tyLabel === 'news.type.' + ty) tyLabel = ty.charAt(0).toUpperCase() + ty.slice(1);
            return '<li><span class="news__type news__type--' + esc(ty) + '">' + esc(tyLabel) + '</span><span class="news__text">' + esc(it.text) + (it.href ? ' <a href="' + esc(it.href) + '">' + esc(t('news.open')) + '</a>' : '') + '</span></li>';
          }).join('') + '</ul></div></article>';
      }).join('') +
      '<p class="news__note">' + esc(t('news.note')) + '<a href="mailto:isaymotion@gmail.com">isaymotion@gmail.com</a>.</p></div>';
    store.set('seenNews', latestNewsVersion());   // opening the page marks everything as seen
    return html;
  };

  function segGroup(name, label, opts, cur) {   // opts: [[value, label], ...]; radios inside the shared .seg control
    return '<fieldset class="setting"><legend>' + esc(label) + '</legend><div class="seg">' + opts.map(function (o) {
      return '<label><input type="radio" name="' + esc(name) + '" value="' + esc(o[0]) + '"' + (cur === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>';
    }).join('') + '</div></fieldset>';
  }
  VIEWS.about = function () {
    var sizes = TEXT_SIZES.map(function (z) { return [z[0], t(z[1])]; });
    return '<div class="wrap page"><header class="page__head"><h1>' + esc(t('nav.about')) + '</h1><p>' + esc(META.tagline || '') + '</p></header>' +
      '<div class="prose"><p><strong>' + esc(APP_NAME) + '</strong> · ' + esc(t('about.version')) + ' ' + esc(META.version || '') + '</p><p>' + esc(ATTRIBUTION) + '</p></div>' +
      '<h2>' + esc(t('about.settings')) + '</h2><div class="card">' +
        segGroup('lang', t('about.language'), [['en', t('about.langEn')], ['tl', t('about.langTl')]], lang) +
        segGroup('theme', t('theme.title'), [['auto', t('theme.auto')], ['light', t('theme.light')], ['dark', t('theme.dark')]], getTheme()) +
        segGroup('aboutTextSize', t('textsize.title'), sizes, String(store.get('textSize', '100'))) +
        (window.Skins ? Skins.pickerHTML(t('skin.title')) : '') +
      '</div>' +
      '<h2>About the content</h2><div class="card"><ul class="prose" style="margin:0;padding-left:1.2em">' +
        '<li>Every chapter guide, card and question is paraphrased from <em>Cognitive Behavioral Therapy Made Simple</em> (Seth J. Gillihan, 2018) and carries the book page so you can read the original.</li>' +
        '<li>Practice sheets (thought records, chains, planners, ladders) stay on this device and are included in your backup. Do not enter patient names or identifying details.</li>' +
        '<li>The Tagalog text, on the chapter pages and in the practice tools, is a draft pending Dr. Navarro’s review.</li>' +
        '<li>The guided timers and worksheets are for learning the exercises yourself before you teach them. They are not a treatment programme.</li></ul></div>' +
      '<h2>Urgent help</h2><div class="callout callout--caution"><p class="callout__title">This app is a study aid, not treatment</p>The book advises seeking professional help for severe symptoms or thoughts of self-harm. In the Philippines: NCMH Crisis Hotline 1553 (landline), 0917-899-8727 or 0919-057-1553, open 24 hours; emergency 911; or go to the nearest emergency room.</div>' +
      '<h2>' + esc(t('about.tips')) + '</h2><div class="card"><ul class="prose" style="margin:0;padding-left:1.2em">' +
        [1, 2, 3, 4, 5].map(function (i) { return '<li>' + rich(t('about.tip' + i)) + '</li>'; }).join('') +
      '</ul></div></div>';
  };

  VIEWS.search = function (q) {
    q = String(q || '');
    var ts = terms(q), res = runSearch(q);
    var kinds = [];
    res.forEach(function (e) { var k = e.kind || ''; if (k && kinds.indexOf(k) < 0) kinds.push(k); });
    if (searchKind && kinds.indexOf(searchKind) < 0) searchKind = '';
    var shown = searchKind ? res.filter(function (e) { return e.kind === searchKind; }) : res;
    return '<div class="wrap page search-page"><header class="page__head"><h1>' + esc(t('search.title')) + '</h1><p>' +
        esc(q ? tf(shown.length === 1 ? 'search.count1' : 'search.countN', { n: shown.length, q: q }) : t('search.prompt')) + '</p></header>' +
      (kinds.length > 1 ? '<div class="filters" role="group" aria-label="' + esc(t('search.filterBy')) + '"><button type="button" class="filter" data-kind="" aria-pressed="' + (!searchKind) + '">' + esc(t('search.all')) + '</button>' +
        kinds.map(function (k) { return '<button type="button" class="filter" data-kind="' + esc(k) + '" aria-pressed="' + (searchKind === k) + '">' + esc(k) + '</button>'; }).join('') + '</div>' : '') +
      (shown.length
        ? '<div class="results">' + shown.map(function (e) {
            return '<div class="result"><a href="' + esc(e.href) + '"><span class="result__meta"><span class="kind">' + esc(e.kind || '') + '</span></span><span class="result__title">' + highlight(e.title, ts) + '</span><span class="result__text">' + highlight(snippet(e.text, ts, 220), ts) + '</span></a></div>';
          }).join('') + '</div>'
        : (q ? '<div class="empty"><h2>' + esc(t('search.noneTitle')) + '</h2><p>' + esc(t('search.noneText')) + '</p></div>' : ''))
      + '</div>';
  };
  AFTER.search = function (q) { if (qInput && document.activeElement !== qInput) qInput.value = q || ''; };

  function missingView() {
    return '<div class="wrap page"><div class="empty"><h2>' + esc(t('notfound.title')) + '</h2><p>' + esc(t('notfound.text')) + '</p><p><a class="btn btn--solid" href="#/">' + esc(t('notfound.home')) + '</a></p></div></div>';
  }

  /* ===== APP VIEWS: add your screens here =====
     1. Add a function to VIEWS that returns an HTML string:   VIEWS.birthdays = function (arg) { return '<div class="wrap page">...</div>'; };
        (arg = the part of the hash after the screen name, e.g. #/birthdays/march -> 'march'.) Use esc() on all data.
     2. Add one entry to NAV above (label, href '#/birthdays', icon key from ICONS, group).
     3. Optional: add rows to SEARCH_INDEX, an entry to TITLES, and AFTER.birthdays = function () { ... } to wire events.
     The Example screen below shows the reusable classes from css/app.css. Delete it when you no longer need it. */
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

  /* ---------- High-yield tools, PDFs, Listen and Present mode ----------
     js/study-tools.js (high-yield and PDFs), js/listen.js and js/present.js read this object. Slides, PDFs and the voice are all
     built from data/*.js, so a correction there appears everywhere. */
  ICONS.sound = '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15 9a4.2 4.2 0 0 1 0 6M17.6 6.5a7.8 7.8 0 0 1 0 11"/>';
  function plain(s) { return String(s == null ? '' : s).replace(/\*\*/g, ''); }
  function listenSlot(key) { var A = window.SP && window.SP._app; return '<span class="listen-slot no-print" data-listen-slot="' + esc(key) + '">' + (A && A.listenHTML ? A.listenHTML(key) : '') + '</span>'; }
  function talkBtns(c) { return ' <a class="btn" href="#/c/' + c.n + '/present">Present</a> ' + listenSlot('ch' + c.n + '/guide') + ' <a class="btn" href="#/hy-pdf/' + c.n + '">High-yield PDF</a>'; }
  /* Blocks of a talk, drawn with this app's own classes. Types are the ones js/present.js knows. */
  function talkBlock(b) {
    if (b.type === 'list') return (b.title ? '<h3>' + fmtB(b.title) + '</h3>' : '') + (b.ordered ? '<ol>' : '<ul>') + b.items.map(function (x) { return '<li>' + fmtB(x) + '</li>'; }).join('') + (b.ordered ? '</ol>' : '</ul>');
    if (b.type === 'defs') return '<dl class="defs">' + b.items.map(function (d) { return '<dt>' + fmtB(d[0]) + '</dt><dd>' + fmtB(d[1]) + '</dd>'; }).join('') + '</dl>';
    if (b.type === 'callout') return '<div class="callout callout--' + esc(b.style || b.kind) + '"><p class="callout__title">' + esc(b.title || '') + '</p><p>' + fmtB(b.text) + '</p></div>';
    if (b.type === 'table') return '<div class="table-wrap"><table>' + (b.head ? '<thead><tr>' + b.head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + fmtB(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    return '';
  }
  function fmtB(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  /* The section a book page belongs to: the last one that starts before it, and still covers it if possible. */
  function secFor(sections, page, range) {
    var hit = null, loose = sections[0];
    sections.forEach(function (x) { var r = String(range(x) || '').split('-').map(Number); if (!r[0] || r[0] > page) return; loose = x; if ((r[1] || r[0]) >= page) hit = x; });
    return hit || loose;
  }
  /* Flashcards as questions for the room, spread over the chapter by page. */
  function talkChecks(sections, cards, range, pageOf) {
    var out = {};
    cards.forEach(function (k) { if (!pageOf(k)) return; var id = secFor(sections, pageOf(k), range).id; (out[id] = out[id] || []).push({ q: k.q, a: k.a, h: 'Recall question' }); });
    return out;
  }
  var jumpTo = null;   // a section to scroll to after leaving a talk
  function landing() { if (!jumpTo) return; var id = jumpTo; jumpTo = null; setTimeout(function () { var el = document.getElementById(id); if (el) el.scrollIntoView({ block: 'start' }); }, 60); }
  function hySections(c) {   // high-yield points under the heading of the section their page belongs to
    var out = [], at = null;
    arr(c.highYield).forEach(function (h) {
      var hit = secFor(c.sections, h.page, function (x) { return x.pages; });
      if (at !== hit) { var old = out.filter(function (o) { return o.topic === hit.title; })[0]; if (old) { old.items.push(h); return; } out.push({ topic: hit.title, items: [] }); at = hit; }
      out[out.length - 1].items.push(h);
    });
    return out;
  }
  function talk(n) {   // one chapter in the shape js/present.js reads
    var c = chOf(n); if (!c) return null;
    var ts = TECH.filter(function (x) { return x.ch === c.n; }), secs = c.sections.map(function (x) {
      return { id: x.id, title: x.title, pages: x.pages, blocks: x.blocks.map(function (b) {
        if (b.t === 'p') return { type: 'p', text: b.text };
        if (b.t === 'callout') return { type: 'callout', kind: b.kind || 'key', title: b.title, text: b.text };
        if (b.t === 'table') return { type: 'table', head: b.head, rows: b.rows };
        return { type: 'list', ordered: b.t === 'steps', items: b.items };
      }) };
    }), parts = [{ title: 'Study guide', sections: secs }];
    if (arr(c.cases).length) parts.push({ title: 'Cases', sections: [{ id: 'x-cases', title: 'Cases in this chapter', blocks: c.cases.map(function (v) { return { type: 'case', title: v.name, text: v.summary, point: v.lesson }; }) }] });
    if (ts.length) parts.push({ title: 'Strategies', sections: [{ id: 'x-tech', title: 'Strategies in this chapter', blocks: [{ type: 'defs', items: ts.map(function (x) { return [x.name, x.what]; }) }] }] });
    return {
      id: String(c.n), number: c.n, label: chLabel(c), title: c.title, short: c.short, pages: c.pages,
      guide: { intro: c.strapline, objectives: arr(c.objectives).map(function (o) { o = String(o).replace(/^After this chapter,? you can\s*/i, ''); return o.charAt(0).toUpperCase() + o.slice(1); }), parts: parts },
      highYield: hySections(c).map(function (g) { return { topic: g.topic, items: g.items.map(function (h) { return h.text; }) }; }),
      cases: arr(ex(c.n).vignettes).map(function (v) { return { tag: 'Which strategy?', q: v.q, choices: v.options, answer: v.answer, why: v.why }; }),
      learning: { checks: talkChecks(secs, CARDS.filter(function (k) { return k.ch === c.n; }), function (x) { return x.pages; }, function (k) { return k.page; }) }
    };
  }
  window.SP = { _app: {
    APP: APP_NAME, APP_NAME: APP_NAME, BOOK: BOOK, ATTRIBUTION: ATTRIBUTION, store: store, esc: esc, plain: plain, plural: plural, main: main, head: head, fmt: fmtB, blockHTML: talkBlock, LETTERS: 'ABCDEF', buildNav: buildNav,
    present: { short: ['callout:key'], leadTable: true, standard: ['table', 'list', 'defs', 'case', 'callout:key', 'callout:caution', 'callout:example'],
      foot: 'Paraphrased study aid. Check the book for the author’s own words.', end: 'An independent study aid. Not affiliated with or endorsed by the author or publisher.' },
    guideHash: function (ch, sec) { jumpTo = sec ? 's-' + sec : null; return '#/chapter/' + ch.id; },
    CH: CH, chOf: chOf, talk: talk, chTitle: chName, hy: function (c) { return arr(c.highYield); }, hyTopics: hySections, hyHref: '#/highyield', listenSlot: listenSlot, voiceApp: 'cbt2',
    srcLine: function (c) { return 'CBT Made Simple (Gillihan, 2018)' + (c ? ', pp. ' + c.pages : ''); }, chFile: function (c) { return c.n === 11 ? 'conclusion' : 'ch' + c.n; }, file: 'CBT-Made-Simple', color: '#6E501C',
    note: 'An independent study aid for psychiatry residents built from Cognitive Behavioral Therapy Made Simple (Gillihan, 2018). Not affiliated with or endorsed by the author or publisher. Not a substitute for the source book or for clinical judgment.'
  } };
  var ST = window.StudyTools(window.SP._app);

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
        '<button type="button" class="btn" data-act="read" data-n="' + c.n + '" aria-pressed="' + (!!read[c.n]) + '">' + (read[c.n] ? 'Marked as read' : 'Mark as read') + '</button>' + talkBtns(c) + '</p>' +
      (tools.length ? '<div class="chips" style="margin-bottom:18px">' + tools.map(function (x) { return '<a class="chip" href="' + x[0] + '">' + esc(x[1]) + '</a>'; }).join('') + '</div>' : '') +
      (arr(c.objectives).length ? '<div class="callout callout--good"><p class="callout__title">After this chapter you can</p><ul class="tight">' + c.objectives.map(function (o) { return '<li>' + esc(String(o).replace(/^After this chapter,? you can\s*/i, '')) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="callout"><p class="callout__title">High-yield</p><ul class="tight">' + arr(c.highYield).map(function (h) { return '<li>' + fmt(h.text) + pg(h.page) + '</li>'; }).join('') + '</ul></div>' +
      secBlock(entries, inner) +
      '<p class="actions">' + (chOf(c.n - 1) ? '<a class="btn" href="#/chapter/' + (c.n - 1) + '">‹ ' + esc(chLabel(chOf(c.n - 1))) + '</a> ' : '') + (chOf(c.n + 1) ? '<a class="btn" href="#/chapter/' + (c.n + 1) + '">' + esc(chLabel(chOf(c.n + 1))) + ' ›</a>' : '') + '</p>');
  };
  AFTER.chapter = function () { startSpy(); landing(); };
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
    return page(head('High-yield', 'The must-know points of each chapter on one page.') + '<div class="hy-page">' + ST.hyTools() + CH.map(function (c) {
      return '<h2><a href="#/chapter/' + c.n + '">' + esc(chName(c)) + '</a><a class="hy-pdf no-print" href="#/hy-pdf/' + c.n + '" aria-label="PDF of ' + esc(chLabel(c)) + '">PDF</a></h2><div class="card"><ul class="tight hy-list">' + arr(c.highYield).map(function (h) { return '<li>' + fmt(h.text) + pg(h.page) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>');
  };
  AFTER.highyield = function () { ST.hyWire(); };
  TITLES['hy-pdf'] = 'High-yield PDF';
  VIEWS['hy-pdf'] = function (n) { return ST.pdfView(n) || missingView(); };
  AFTER['hy-pdf'] = function () { ST.pdfWire(); };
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
      SEARCH_INDEX.push({ title: chName(c), text: c.strapline + ' ' + arr(c.highYield).map(function (h) { return plain(h.text); }).join(' '), href: '#/chapter/' + c.n, kind: 'Chapter' });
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
  var URGENT = 'NCMH Crisis Hotline 1553 (landline), 0917-899-8727 or 0919-057-1553, open 24 hours; emergency 911; or go to the nearest emergency room.';
  TITLES.plan = 'My staying-well plan';
  VIEWS.plan = function () {
    var X = ex(11), T11 = tlT(11), r = wsOne('plan'), filled = arr(X.planPrompts).filter(function (p, i) { return String(r['p' + i] || '').trim(); }).length;
    return page(head('My staying-well plan', 'A written record of what keeps you well, the warning signs, and what you will do. From the Conclusion.', ['#/chapter/11', 'Conclusion']) + langBar(11) + PRIVACY +
      '<p class="muted no-print">' + filled + ' of ' + arr(X.planPrompts).length + ' parts written.</p>' +
      wsFormHTML('plan', r, arr(X.planPrompts).map(function (p, i) { var t = T11 && T11.planPrompts[i]; return t ? { k: 'p' + i, label: (i + 1) + '. ' + t, hint: p } : { k: 'p' + i, label: (i + 1) + '. ' + p }; })) +
      '<p class="actions no-print"><a class="btn" href="#/goals/mine">My goals</a> <span class="muted" id="ws-saved" role="status"></span></p>' +
      '<h2 class="no-print">Save it as a PDF</h2><div class="pdfbox no-print">' + ST.seg('Contents', 'plan-blank', [['0', 'What I wrote'], ['1', 'Blank form']], filled ? '0' : '1') + ST.paperSeg() + ST.goRow('Save PDF') + '</div>' +
      '<h2>If you are still struggling</h2><div class="card">' + ul(X.ifStruggling) + '</div>' +
      '<div class="callout callout--caution"><p class="callout__title">Urgent help in the Philippines</p>' + URGENT + '</div>');
  };
  /* The PDF follows the Patient wording switch: Tagalog first, English under it, when Tagalog is on. */
  function planSheet(blank) {
    var X = ex(11), T11 = tlT(11), r = wsOne('plan');
    return { name: 'My-staying-well-plan' + (blank ? '-blank' : ''), spec: {
      title: 'My staying-well plan', kicker: 'Keeping it going', heading: T11 ? ['Plano para manatiling maayos', 'My staying-well plan'] : 'My staying-well plan', lead: 'What keeps me well, the warning signs, and what I will do.', maxPages: T11 ? 3 : 2,
      blocks: arr(X.planPrompts).map(function (p, i) { var t = T11 && T11.planPrompts[i]; return { t: 'field', label: t ? [(i + 1) + '. ' + t, p] : (i + 1) + '. ' + p, value: blank ? '' : r['p' + i], lines: 2 }; })
        .concat([{ t: 'h', x: 'If you are still struggling' }, { t: 'items', items: arr(X.ifStruggling).map(function (x) { return { h: '', d: x }; }) }, { t: 'box', h: 'Urgent help in the Philippines', x: URGENT }])
    } };
  }
  AFTER.plan = function () { growAll(); ST.wire(function () { return planSheet(ST.val('plan-blank') === '1'); }); };
  AFTER.selfcare = growAll; AFTER.record = growAll; AFTER.arrow = growAll;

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

  /* ===== Router ===== */
  function parts() {
    var h = location.hash.replace(/^#\/?/, '');
    return h.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
  }
  function titleFor(key) {
    if (has(TITLES, key)) return TITLES[key];
    if (has(SHELL_TITLES, key)) return t(SHELL_TITLES[key]);
    for (var i = 0; i < NAV.length; i++) if (NAV[i].href === '#/' + key) return navLabel(NAV[i]);
    return key;
  }
  var view = { key: null, cleanup: null };   // the present engine (js/present.js) sets a cleanup for its keys and clock
  function setView(key, html, title) {
    if (view.cleanup) { var bye = view.cleanup; view.cleanup = null; bye(); }
    view.key = key;
    main.innerHTML = html;
    document.title = title ? title + ' — ' + APP_NAME : APP_NAME;
    buildNav();
    updateNavBadges();
  }
  function route(opts) {
    opts = opts || {};
    closeSuggest(); closeDrawer();
    var p = parts(), key = p.length ? p[0] : 'home', restoreY = null;
    if (!opts.keepScroll) {
      scrollMemo[scrollKey] = window.scrollY;                 // the page we are leaving
      scrollKey = location.hash || '#/';
      restoreY = fromHistory && scrollMemo.hasOwnProperty(scrollKey) ? scrollMemo[scrollKey] : null;
      fromHistory = false;
    }
    var html, title, args = p.slice(1);
    if (key === 'c' && args[1] === 'present' && window.SP.chapterRoutes) {   // Present mode: #/c/<chapter>/present[/slide]
      var talkCh = talk(args[0]);
      if (talkCh) { if (view.key && view.key.indexOf('present:') === 0) view.key = null; window.SP.chapterRoutes.present(talkCh, args[2]); return; }
    }
    if (key !== 'missing' && Object.prototype.hasOwnProperty.call(VIEWS, key) && typeof VIEWS[key] === 'function') {
      html = VIEWS[key].apply(null, args); title = titleFor(key);
    } else {
      key = 'missing'; html = missingView(); title = t('notfound.title');
    }
    setView(key, html, title);
    if (AFTER[key]) AFTER[key].apply(null, args);
    if (opts.focus) main.focus({ preventScroll: true });
    if (opts.keepScroll) return;
    if (restoreY !== null) { window.requestAnimationFrame(function () { window.scrollTo(0, restoreY); }); return; }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', function () { syncHist(); route({ focus: true }); });
  main.addEventListener('change', function (e) {   // About > Settings
    var n = e.target && e.target.name, v = e.target && e.target.value;
    if (n === 'lang') { setLang(v); var again = main.querySelector('input[name="lang"]:checked'); if (again) again.focus(); }
    else if (n === 'theme') setTheme(v);
    else if (n === 'skin' && window.Skins) Skins.set(v);
    else if (n === 'aboutTextSize') { store.set('textSize', v); applyTextSize(v); }
  });
  main.addEventListener('click', function (e) {
    var f = e.target.closest ? e.target.closest('.search-page .filter[data-kind]') : null;
    if (f) { searchKind = f.getAttribute('data-kind'); route({ keepScroll: true }); }
  });

  /* ===== Mobile tab bar: hides on scroll down, shows on scroll up ===== */
  (function initTabbar() {
    var lastY = window.scrollY, hold = 0, ticking = false;
    // Guard both: classList.add/remove rewrite the attribute even when nothing changes,
    // which would re-fire the MutationObserver below forever.
    function show() { if (document.body.classList.contains('tabbar-hidden')) document.body.classList.remove('tabbar-hidden'); }
    function hide() { if (!document.body.classList.contains('tabbar-hidden')) document.body.classList.add('tabbar-hidden'); }
    function update() {
      ticking = false;
      var y = window.scrollY, dy = y - lastY, max = document.documentElement.scrollHeight - window.innerHeight;
      var a = document.activeElement;
      var typing = !!(a && a.matches && a.matches('input, textarea, select'));
      if (Date.now() < hold || document.body.classList.contains('drawer-open') || typing || y < 80 || y > max - 80) { show(); lastY = y; }
      else if (dy > 10) { hide(); lastY = y; }
      else if (dy < -6) { show(); lastY = y; }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('hashchange', function () { hold = Date.now() + 700; show(); });
    document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('input, textarea, select')) show(); });
    new MutationObserver(function () { if (document.body.classList.contains('drawer-open')) show(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  })();

  /* ===== Backup: export / import / undo (everything stored under PREFIX) ===== */
  var BK_APP = 'cbt2', BK_UNDO = BK_APP + ':undo-import';
  function bkCollect() {
    var data = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) data[k.slice(PREFIX.length)] = localStorage.getItem(k);
      }
    } catch (e) {}
    return data;
  }
  function bkReplace(data) {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) keys.push(k); }
    keys.forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(data).forEach(function (k) { localStorage.setItem(PREFIX + k, data[k]); });
  }
  function bkSummary(data) {
    var n = Object.keys(data || {}).filter(function (k) { return k !== 'lastBackup'; }).length;
    return n ? tf(n === 1 ? 'backup.item1' : 'backup.itemN', { n: n }) : t('backup.nothing');
  }
  function bkDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(locale(), { year: 'numeric', month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
  }
  function bkStatus(msg, isErr) {
    var el = document.getElementById('bk-status');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('is-error', !!isErr);
  }
  function bkPaint() {
    var meta = document.getElementById('bk-meta'), un = document.getElementById('bk-undo');
    var last = store.get('lastBackup', null);
    if (meta) meta.textContent = tf('backup.onDevice', { summary: bkSummary(bkCollect()) }) + ' ' + (last && bkDate(last) ? tf('backup.lastExported', { date: bkDate(last) }) : t('backup.notExported'));
    var has = false;
    try { has = !!localStorage.getItem(BK_UNDO); } catch (e) {}
    if (un) un.hidden = !has;
  }
  function bkExport() {
    var now = new Date();
    store.set('lastBackup', now.toISOString());
    var data = bkCollect();
    var payload = { app: BK_APP, format: 1, exported: now.toISOString(), attribution: ATTRIBUTION, summary: bkSummary(data), data: data };
    var name = BK_APP + '-backup-' + now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()) + '.json';
    var json = JSON.stringify(payload, null, 1);
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    var file = null;
    try { file = new File([json], name, { type: 'application/json' }); } catch (e) {}
    if (standalone && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      // Installed apps on phones cannot always download files; the share sheet can save to Files or send it on.
      navigator.share({ files: [file], title: tf('backup.shareTitle', { app: APP_NAME }) }).then(function () {
        bkStatus(t('backup.shared')); bkPaint();
      }).catch(function () { bkStatus(t('backup.exportCancelled')); });
      return;
    }
    var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    var a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    bkStatus(tf('backup.saved', { name: name }));
    bkPaint();
  }
  function bkImport(file) {
    if (!file) return;
    var reader = new FileReader();
    var bad = tf('backup.notBackup', { app: APP_NAME });
    reader.onerror = function () { bkStatus(t('backup.unreadable'), true); };
    reader.onload = function () {
      var p;
      try { p = JSON.parse(reader.result); } catch (e) { bkStatus(bad, true); return; }
      var ok = p && p.app === BK_APP && p.data && typeof p.data === 'object' &&
        Object.keys(p.data).every(function (k) { return typeof p.data[k] === 'string' && k.length < 80; });
      if (ok) Object.keys(p.data).forEach(function (k) { try { JSON.parse(p.data[k]); } catch (e) { ok = false; } });
      if (!ok) { bkStatus(bad, true); return; }
      var msg = tf('backup.confirmImport', { date: bkDate(p.exported) || t('backup.unknownDate'), backup: bkSummary(p.data), device: bkSummary(bkCollect()) });
      if (!window.confirm(msg)) { bkStatus(t('backup.importCancelled')); return; }
      try {
        localStorage.setItem(BK_UNDO, JSON.stringify({ saved: new Date().toISOString(), data: bkCollect() }));
        bkReplace(p.data);
      } catch (e) { bkStatus(t('backup.importFailed'), true); return; }
      bkStatus(t('backup.imported'));
      setTimeout(function () { location.reload(); }, 700);
    };
    reader.readAsText(file);
  }
  function bkUndo() {
    var snap; try { snap = JSON.parse(localStorage.getItem(BK_UNDO)); } catch (e) {}
    if (!snap || !snap.data) { bkPaint(); return; }
    if (!window.confirm(tf('backup.confirmUndo', { summary: bkSummary(snap.data) }))) return;
    try { bkReplace(snap.data); localStorage.removeItem(BK_UNDO); } catch (e) { bkStatus(t('backup.undoFailed'), true); return; }
    bkStatus(t('backup.restored'));
    setTimeout(function () { location.reload(); }, 700);
  }
  (function initBackup() {
    var ex = document.getElementById('bk-export'), fi = document.getElementById('bk-file'), un = document.getElementById('bk-undo');
    if (!ex || !fi) return;
    ex.addEventListener('click', bkExport);
    fi.addEventListener('change', function () { bkImport(fi.files && fi.files[0]); fi.value = ''; });
    if (un) un.addEventListener('click', bkUndo);
    bkPaint();
  })();

  /* ===== Language switching: static markup (data-i18n / data-i18n-attr in index.html), then re-render ===== */
  function applyStatic() {
    document.documentElement.setAttribute('lang', lang);
    var els = document.querySelectorAll('[data-i18n]'), i, v;
    for (i = 0; i < els.length; i++) { v = t(els[i].getAttribute('data-i18n')); if (v !== els[i].getAttribute('data-i18n')) els[i].textContent = v; }
    els = document.querySelectorAll('[data-i18n-attr]');
    for (i = 0; i < els.length; i++) {
      var pairs = els[i].getAttribute('data-i18n-attr').split(';');
      for (var j = 0; j < pairs.length; j++) {
        var at = pairs[j].indexOf(':'), key = pairs[j].slice(at + 1);
        if (at > 0 && t(key) !== key) els[i].setAttribute(pairs[j].slice(0, at), t(key));
      }
    }
    var brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('aria-label', tf('brand.home', { name: APP_NAME }));
    var panel = document.getElementById('textSizePanel');
    if (panel) panel.setAttribute('aria-label', t('textsize.title'));
    labelCollapse();
    applyTheme(getTheme());
  }
  function setLang(l) {
    lang = l === 'tl' ? 'tl' : 'en';
    store.set('lang', lang);
    applyStatic();
    bkPaint();
    var panel = document.getElementById('textSizePanel');
    if (panel && !panel.hidden) { panel.hidden = true; var tb = document.getElementById('textSizeBtn'); if (tb) tb.setAttribute('aria-expanded', 'false'); }
    route({ keepScroll: true });   // re-render the current view and the menu in the new language
  }

  window.SP._app.setView = setView; window.SP._app.view = view; window.SP._app.route = route;

  /* ===== Start ===== */
  applyStatic();
  route();

  /* ===== Service worker (https or localhost only) ===== */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
