# CBT Made Simple: handoff (updated 18 Dec 2026, after release 1.0.1)

## 1. Project and audience
- A GitHub Pages study app for psychiatry residents at Mariveles Mental Wellness and General Hospital, built by Dr. Isabella Navarro. Residents learn CBT chapter by chapter from Seth J. Gillihan, *Cognitive Behavioral Therapy Made Simple* (2018), practise each skill, and teach it to patients in English or Tagalog.
- Repo: `isaymotion/CBT2`. Branch `main` = the published app. Branch `dev-tools` = content source, build scripts, tests and this file.
- Live URL (once Pages is on: Settings > Pages > Deploy from a branch > `main`, `/ (root)`): https://isaymotion.github.io/CBT2/
- Current version: **1.0.1** (cache `cbt2-1.0.1`).

## 2. Fixed rules
- Load the skills `isaymotion-study-app` and `isaymotion-app-design` first; they hold the shared shell, QA scripts and delivery rules.
- Attribution, exact: `App created by Isabella Navarro, MD. Latest version <Month YYYY>. isaymotion@gmail.com`. Only the month changes.
- Storage prefix `cms:v1:`, cache prefix `cbt2-`, backup app id `cbt2`. Never change them. Colour: amber (hue 38). Her other CBT app (`isaymotion/cbt`, CBT Trainer, Sokol & Fox) is teal with prefixes `ct:v1:` / `cbt-`; keep the two apart.
- Content only from the book, paraphrased, with book page numbers. No copied sentences, no quote longer than a 4-word term, no em dashes. Original practice items (drill statements, examples) are allowed if consistent with the book.
- Tagalog: warm conversational Filipino (po/ninyo), marked "Draft for review" until Dr. Navarro reviews it.
- Worksheets save on the device only and carry the "no patient identifiers" note.
- Never commit book text (`content/src/`) or the PDF.
- Her preference: use subagents (Sonnet/Opus) for simpler tasks; keep design, clinical content decisions and final review yourself. Seven Opus writers in parallel hit her 5-hour usage limit; run fewer at once, or use Sonnet.
- Every release: changelog entry, `version` in `data/app-meta.js`, `VERSION` in `sw.js`, then `make_offline_list.py`, `check_design.py --browser`, delete `_qa/`.

## 3. Architecture and data formats
Published files (`main`): `index.html`, `css/app.css`, `js/app.js`, `js/skins.js`, `js/offline.js`, `data/{app-meta,changelog,hospital,strings,chapters,cards,quiz,glossary,techniques,tagalog}.js`, `icons/`, `manifest.webmanifest`, `offline-files.json`, `sw.js`, `README.md`, `.nojekyll`.

**Do not hand-edit** `js/app.js`, `index.html`, `css/app.css`, `data/strings.js`, `data/changelog.js` or the six content data files: `build.py` regenerates them from:
- `base/` = pristine shell from the design starter (app.js, index.html, app.css, strings.js, README.md)
- `study.js` = every app screen (spliced into app.js between the shell's "APP VIEWS" marker and the Router)
- `extra.css` = study styles appended to app.css
- `content/out/chNN.json` = all chapter content (ch11 = Conclusion)
- the changelog text and About-page additions, which live inside `build.py`

`data/app-meta.js`, `sw.js`, `manifest.webmanifest`, `README.md` and `icons/` are edited directly in the repo.

Chapter JSON (full spec in `content/SCHEMA.md`): `n, title, short, pages, strapline, objectives[], sections[{id,title,pages,blocks[]}], highYield[{text,page}], cases[{name,page,summary,lesson}], techniques[{id:"c4-slug",name,strand:"think|act|be",problems[],what,how[],page,patient_en,patient_tl}], homework[{id,text,page}], glossary[{term,def,page}], cards[{q,a,page}], quiz[{q,options[4],answer,why,page}], tagalog{title,points[],phrases[{en,tl}]}, extras{}`. Blocks: `p`, `list`, `steps`, `table`, `callout` (kind key/example/caution/box).

`extras` per chapter (already written; several are unused until 1.1):
- 2: none. 3: `lifeAreas, roadblocks, activationSteps, logFields`
- 4: `thinkingErrors(13), errorDrill(40), thoughtRecord, recordSteps, themes, downwardArrow`
- 5: `downwardArrow, coreBeliefExample, formFields, arrowPractice(8), responsePairs`
- 6: `myths, practices(steps only where the book gives them), benefits`
- 7: `drivers, plannerFields, permissionThoughts(8)`
- 8: `fearTypes(6), fearDrill(18), safetyDrill(20), exposurePrinciples, exposureSteps, ladderExample, cycleExamples, terms`
- 9: `angerModel, shoulds(8), selfTalk(6), triggers`
- 10: `selfCareAreas, sleepGuidelines, pmr{intro,groups[],closing}, waysToServe, gratitudePractices`
- 11: `planPrompts, ifStruggling`

Screens in `study.js` (routes): `chapters`, `chapter/N`, `review[/scope[/all]]`, `quiz[/scope]`, `highyield`, `glossary`, `finder`, `technique/id`, `errors[/drill]`, `record[/id]`, `arrow[/id]`, `activate[/plan|/log[/date]]`, `ladder[/id|/safety|/types]`, `homework`, `tagalog[/N]`. Shared helpers: `mcqStart/mcqPaint` (quiz and all drills), `wsList/wsNew/wsUpdate/wsFormHTML` (worksheets, stored under `ws:<key>`), `secBlock/startSpy` (section list), `fmt` (bold + tap-to-define). Clicks are delegated through `data-act` attributes in one listener.

## 4. Recipe for a new feature or content change
1. Edit `content/out/chNN.json` (content) and/or `study.js` + `extra.css` (screens). New screen: add `VIEWS.x`, `TITLES.x`, a NAV line in `build.py`, a `meta` line and search rows at the bottom of `study.js`.
2. `python3 content/validate.py content/out/chNN.json` for each changed chapter.
3. Add the changelog entry inside `build.py`; bump `data/app-meta.js` and `sw.js` in the repo.
4. `python3 build.py`, then `node --check <repo>/js/app.js`.
5. `python3 func.py` (expect all PASS, `PAGE ERRORS: []`) and `python3 smoke.py` (no `<-- CHECK`, `ERRORS: []`). Add tests for new tools to `func.py`.
6. `make_offline_list.py`, `check_design.py --browser` (must print PASS), delete `_qa/`, commit, push `main`.
7. Copy changed tools back to `dev-tools`, update this file and `claude/handoff.md`.

New chapter content follows three passes: writer draft from `content/SCHEMA.md`, writer's own page-by-page recheck, then an independent checker following `content/AUDIT.md`; finish with `NG=13 python3 content/copycheck.py` (run inside `content/`; target: 0 or near 0 runs) and your own sample review.

## 5. Commands
```
git clone --depth 1 https://github.com/isaymotion/cbt2 /home/claude/cbt2
git clone --depth 1 -b dev-tools https://github.com/isaymotion/cbt2 /home/claude/cbt2-tools
cp -r /home/claude/cbt2-tools/tools /home/claude/work      # tools expect /home/claude/work and /home/claude/cbt2
cd /home/claude/work && python3 build.py                   # CMS_REPO=/path overrides the repo path
cd /home/claude/cbt2 && git status --short                 # clean baseline = no changes after build
cd /home/claude/work && mkdir -p shots && python3 func.py && python3 smoke.py
S=<isaymotion-app-design skill dir>
python3 $S/scripts/make_offline_list.py /home/claude/cbt2 && python3 $S/scripts/check_design.py /home/claude/cbt2 --browser
```
Only if the book text is needed: `python3 split_book.py <PDF>` writes `content/src/ch01..11.txt`.

## 6. Status
| Item | State |
|---|---|
| Chapter guides 1 to 10 + Conclusion (3 passes each) | Done: 302 cards, 184 quiz, 127 glossary, 137 strategies |
| Release 1.0 tools: strategy finder, thinking error drill, thought record, downward arrow and core beliefs, activation planner, exposure ladder + 2 drills, homework checklist, Tagalog per chapter | Done, 27 functional tests pass |
| App icon from Dr. Navarro's artwork (1.0.1) | Done; source at `tools/icon-source.png` |
| GitHub Pages switched on | Not confirmed; she does this in repo Settings |
| Tagalog review | Pending (hers) |
| Urgent-help numbers on About (NCMH 1553, 0917-899-8727, 0919-057-1553, 911) | Pending her confirmation |
| Release 1.1 | Not started |

## 7. Next steps: release 1.1.0
Approved by Dr. Navarro ("yes to all"). Build, in this order, mostly from data already in `extras`:
1. Goal-setting workshop (Ch. 2): rewrite vague goals as specific, realistic ones across the six life areas. Needs a small new `extras` block for chapter 2 (life-area prompts, 8 vague goals with model rewrites).
2. Anger toolkit (Ch. 9: `shoulds`, `selfTalk`, `angerModel`, `triggers`, plan in advance) and procrastination toolkit (Ch. 7: `drivers`, `permissionThoughts`, planner with `plannerFields`).
3. Guided practice timers (Ch. 6 `practices` with steps; Ch. 10 `pmr`), plus mindfulness myths true/false from `myths`.
4. Case vignettes "which strategy?" from every chapter's `cases` (new MCQ items needed; write and audit them).
5. Self-care review and gratitude log (Ch. 10 `selfCareAreas`, `gratitudePractices`).
6. My staying-well plan (Ch. 11 `planPrompts`), printable.
7. Add CH_TOOLS chips for chapters 2, 6, 7, 9, 10, 11; remove the "Coming in 1.1" line on About; changelog 1.1.0; cache `cbt2-1.1.0`.
Open question she has not answered: audience tone for worksheets (assumed: residents practising on themselves or made-up cases).

## 8. Pitfalls learned
- GitHub API calls through `gh` are blocked in this environment; Pages cannot be checked or enabled from here. Git clone and push work.
- `curl` to outside sites is blocked; fonts fall back in test screenshots, which is fine.
- In Playwright, the confirm dialogs (delete sheet, import backup) need a `dialog` handler that accepts.
- Search folds "behaviour" and "behavior"; content prose uses British spelling.
- The quiz and drills shuffle options, so the validator's "answers not spread" message can be ignored.
- The Chapter 8 drill has six fear types; agoraphobia was left out as a separate option because the book presents it only with panic disorder.
- Maskable icon keeps the artwork at 80%; the other icons are the tight crop.
- Subagent reports that come back within seconds did little work; always run the independent check.

## 9. Files to re-attach
- The book PDF (*Cognitive Behavioral Therapy Made Simple*). Needed only to write or re-check content against the book (for 1.1: the new Chapter 2 goal items and the case-vignette questions). Not needed to build screens from existing `extras`.
