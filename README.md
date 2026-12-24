# CBT Made Simple

A study app for psychiatry residents: learn the ten strategies of *Cognitive Behavioral Therapy Made Simple* (Seth J. Gillihan, 2018) chapter by chapter, practise each skill, and teach it to patients in English or Tagalog. It runs entirely in the browser, works offline after the first visit, and can be installed on phones and desktops.

**Live site:** https://isaymotion.github.io/CBT2/

Study content is drawn only from the book, paraphrased, with book page numbers. Tagalog text is a draft pending Dr. Navarro's review.

## Features (1.2.0)

- **Chapters**: study guides for Chapters 1 to 10 and the Conclusion, with objectives, high-yield points, the book's cases, strategies, homework and a section list (beside the text on wide screens, a "Jump to a section" bar on phones).
- **Flashcards** with spaced repetition (SM-2), **Quiz** (ten questions a round, per chapter or all), **High-yield** page, **Glossary** with tap-to-define terms.
- **Strategy finder**: every strategy tagged Think (cognitive), Act (behavioural) or Be (mindfulness) and by problem, each with steps and a patient explanation in English and Tagalog.
- **Thinking error drill** (Chapter 4), **Thought record trainer** (Chapter 4), **Downward arrow and core belief builder** (Chapters 4 and 5).
- **Activation planner** (Chapter 3): values and activities with difficulty ratings, daily activities log with enjoyment, importance and a daily mood rating.
- **Exposure ladder** (Chapter 8) with two drills: safety behaviour or not, and faces of fear.
- **Goal-setting workshop** (Chapter 2): what makes a goal work, questions for six life areas, a "fix the goal" drill and a sheet for your own goals.
- **Mindfulness practice** (Chapters 6, 9 and 10): guided timers for breath meditation, mindful walking and other everyday practices, the anger meditation and progressive muscle relaxation, plus a mindfulness myth drill.
- **Stay on task** (Chapter 7): drivers of procrastination, replies to permission-giving thoughts, a to-do list with priority and due date, and a 25-minute focus timer.
- **Anger toolkit** (Chapter 9): the anger model, "should" rewrites, calming phrases, triggers, and an anger diagram with a plan in advance.
- **Case vignettes**: 49 short cases across all chapters; choose the strategy that fits best.
- **Self-care and gratitude** (Chapter 10): self-care review, sleep guidelines, stress plan and gratitude log. **My staying-well plan** (Conclusion), saved as a PDF, filled in or blank.
- **Homework checklist** for every chapter and **Tagalog** teaching points and phrases for every chapter.
- **Tagalog for the practice tools** (1.2.0): a Patient wording switch shows the goal checks, guided practice steps, permission-giving thoughts, "should" rewrites, calming phrases, muscle relaxation, sleep guidelines and the staying-well plan in Tagalog with the English underneath; the guided timers can read their steps in Tagalog.
- **High-yield tools** (1.5.0): **Hide key facts** turns each bold fact into a blank to tap; **Create PDF** (`#/hy-pdf`) saves one chapter or all chapters as an answer key or fill-in worksheet, A4 or Letter. The key facts are the `**bold**` words in the high-yield points of `data/chapters.js`. `js/study-tools.js` holds both; `js/pdf.js` and `js/pdf-fonts.js` (from the Stahl app, no dependencies) write the file.
- **Present mode** (1.5.0): `#/c/<chapter>/present`, a chapter as slides in three lengths, with notes, a time limit, a presenter window and PowerPoint export. The engine (`js/present.js`, `css/present.css`, `js/present-pptx.js`, `js/pptxgen.js`) is shared with Stahl, Kaplan and DSM-5-TR; `talk()` in `js/app.js` turns the chapter data into what it reads, so slides always match the notes.
- **Listen** (1.5.0): reads a chapter or the high-yield points aloud with the device voice. The player is the shared [isabella-voice](https://github.com/isaymotion/isabella-voice) one; `js/listen.js` only turns this app's content into text. Without the player the app works as before, with no Listen buttons.
- **How to Use** (menu > How to Use): short guides to each part of the app, with a guided tour on the real screens. The words and steps are in `data/howto.js`; `js/tour.js` is the shared engine and is the same file in every app.
- Shared isaymotion shell: search (`/`), back and forward buttons, light, dark or match-device theme, text size, colour themes, What's new, backup (export, import, undo), offline copy.
- Practice sheets and progress are saved in the browser on each device only. No accounts, servers or tracking.


## Files to upload

Upload everything in this folder to the root of the repository, keeping the folder structure:

```
.nojekyll               (empty file; tells GitHub Pages not to run Jekyll)
README.md
index.html              App shell (top bar, sidebar menu, footer, bottom tabs)
css/app.css             Styles (light and dark themes)
js/app.js               Router, menu, all screens, search, theme, backup
js/study-tools.js        High-yield tools and PDF pages
js/pdf.js, pdf-fonts.js  PDF writer and its fonts
js/listen.js             Text for the shared read-aloud player
js/present.js            Present mode engine (with present-pptx.js and pptxgen.js for PowerPoint)
css/present.css          Present mode styles
js/skins.js             Shared colour themes
js/offline.js           Shared Offline copy panel
data/app-meta.js        App name, version, attribution, links to the other apps
data/changelog.js       What's new entries
data/hospital.js        Hospital and program constants shared across apps
data/strings.js         Shell UI strings in English and Tagalog
data/chapters.js        Chapter guides, cases, homework and tool content
data/cards.js           Flashcards
data/quiz.js            Quiz questions
data/glossary.js        Glossary
data/techniques.js      Strategies with patient explanations (English and Tagalog)
data/tagalog.js         Tagalog teaching points and phrases
icons/                  App icons
manifest.webmanifest    Install metadata
offline-files.json      File list for the Offline copy panel (rewritten on every publish)
sw.js                   Offline cache
```

## Publish on GitHub Pages

1. Create a new repository named `CBT2` on GitHub and upload all files in this folder, keeping the folder structure.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://isaymotion.github.io/CBT2/`.
5. On a phone, open that link, then use **Add to Home Screen** (iPhone Safari) or **Install app** (Android Chrome).

There is no build step and no dependencies. To preview locally, run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Adding a screen

1. In `js/app.js`, inside the `APP VIEWS` section, add `VIEWS.myscreen = function (arg) { return '<div class="wrap page">...</div>'; };` (use `esc()` on any data).
2. Add one entry to the `NAV` array: `{ label: 'My screen', href: '#/myscreen', icon: 'star', group: 'Screens' }`. That adds it to the sidebar, the drawer and the home tiles.
3. Optional: add rows to `SEARCH_INDEX` (`{title, text, href, kind}`) so the screen shows up in search.
4. Add an entry to the top of `data/changelog.js` and bump the version (below).

Reusable CSS classes are in `css/app.css`: `btn`, `btn--solid`, `link-btn`, `filters`/`filter`, `seg`, `card`, `row`, `callout`, `table-wrap`, `page`/`page__head`, `crumb`, `empty`, `badge`, `meter`.

## Shared data, languages and other apps

- `data/hospital.js` defines `window.HOSPITAL` (hospital name, program, province, posts, year levels, form prefix). It is shared across the apps: edit it in one place and copy the file to the others instead of hardcoding these values.
- `data/strings.js` defines `window.STRINGS = { en, tl }` for the shell's own UI text. Use `t('key')` in `js/app.js`; it falls back to English, then to the key. The Tagalog values are a draft until Dr. Navarro reviews them. Add the same key to both languages when you add shell text.
- `window.APP_LINKS` (in `data/app-meta.js`) feeds the "Other apps" menu group. The entry matching this app's own repo slug is skipped, so the same list works in every app. These links never appear in the home tiles, search or tab bar.
- `window.MIGRATE_KEYS` (optional; a commented example is in `data/app-meta.js`) is for a restyled app whose storage prefix changed: at startup each saved key under an old prefix is copied under the new prefix and the old key removed, so saved progress survives.

## Version and What's new

- The app version is a semantic version string (for example `1.0.0`). It lives in `data/app-meta.js` (`version`), in the first entry of `data/changelog.js`, and in `sw.js` (`VERSION`).
- `data/changelog.js` is newest first. Each entry is `{version, date, title, items:[{type, text}]}` where `date` is ISO `YYYY-MM-DD` and `type` is `feature`, `update`, `correction` or `content`. Write plain sentences, sentence-case titles, no emoji, and start an item with the feature name and a colon.
- For every release: add the changelog entry at the top, update `version` in `data/app-meta.js`, set `VERSION` in `sw.js` to the same version (this makes returning users get the new files), and update "Latest version December 2026" in `index.html`, `data/app-meta.js` and this README.
- The unseen badge is keyed on the version string: visitors see a count of entries newer than the last version they opened on the What's new page.
- Storage keys start with `cms:v1:`, and cache names start with `cbt2-`. All isaymotion apps share one origin (`isaymotion.github.io`), so keep both unique per app. Do not change them after release, or saved data will be lost.

## Attribution

App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com

An independent study aid for psychiatry residents built from Cognitive Behavioral Therapy Made Simple (Gillihan, 2018). Not affiliated with or endorsed by the author or publisher. Not a substitute for the source book or for clinical judgment.
