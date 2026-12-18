# CBT Made Simple: content pipeline (dev-tools branch)

Not part of the published app. The app lives on `main`.

- `tools/content/chNN.json`: source of all chapter content (edit these, not `data/*.js`).
- `tools/SCHEMA.md`, `tools/AUDIT.md`: writing brief and independent-check brief. `tools/validate.py` checks a chapter file; `tools/copycheck.py` flags wording close to the book (needs the chapter text, which is not stored here).
- `tools/build.py`: builds `data/*.js`, `js/app.js`, `index.html` and `css/app.css` from `tools/base/` (pristine shell), `tools/study.js` (all screens) and `tools/extra.css`. Paths at the top assume `/home/claude/work` and `/home/claude/cbt2`; adjust before running.
- `tools/func.py`, `tools/smoke.py`: Playwright tests.
