# CBT Made Simple: content pipeline (dev-tools branch)

Not part of the published app; the app is on `main`. Start with `HANDOFF.md`.

Copy `tools/` to `/home/claude/work` and clone `main` to `/home/claude/cbt2` (the scripts expect those two paths; `build.py` also accepts `CMS_REPO=/path/to/repo`).

- `tools/content/out/chNN.json`: source of all chapter content. Edit these, not `data/*.js`.
- `tools/content/SCHEMA.md`, `AUDIT.md`: writing brief and independent-check brief. `validate.py` checks a chapter file. `copycheck.py` flags wording close to the book; it needs `content/src/`, which is never committed (run `tools/split_book.py <PDF>` to recreate it).
- `tools/build.py`: builds the app's `data/*.js`, `js/app.js`, `index.html`, `css/app.css`, `data/strings.js` and `data/changelog.js` from `tools/base/` (pristine shell), `tools/study.js` (all screens) and `tools/extra.css`.
- `tools/func.py`, `tools/smoke.py`: Playwright tests (need `mkdir -p /home/claude/work/shots`).
- `tools/icon-source.png`: the cropped app icon artwork.
