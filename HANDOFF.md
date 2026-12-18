# CBT Made Simple: handoff (updated 18 Dec 2026, after building release 1.1.0)

## 0. Read this first: publish state
Release **1.1.0 is built and tested but was NOT pushed** from the chat that built it (the push was blocked by the chat's safety setting and needs Dr. Navarro's go-ahead).
- Check: `git ls-remote https://github.com/isaymotion/cbt2 main` then clone and read `data/app-meta.js`. If it says `1.1.0`, the release is live; skip to section 7.
- If it still says `1.0.1`: Dr. Navarro has two zip files from that chat, `CBT2-1.1.0-app.zip` (the published files) and `CBT2-1.1.0-tools.zip` (this `tools/` folder plus this file). Ask her to attach both. Unzip the app over a fresh clone of `main`, unzip the tools to `/home/claude/work`, run the tests in section 5, then ask her before pushing `main` and `dev-tools`.
- If `dev-tools` on GitHub has no `tools/content/vig/` folder, it is still the 1.0.1 tools: use the tools zip.

## 1. Project and audience
- A GitHub Pages study app for psychiatry residents at Mariveles Mental Wellness and General Hospital, built by Dr. Isabella Navarro. Residents learn CBT chapter by chapter from Seth J. Gillihan, *Cognitive Behavioral Therapy Made Simple* (2018), practise each skill, and teach it to patients in English or Tagalog.
- Repo: `isaymotion/CBT2`. Branch `main` = the published app. Branch `dev-tools` = content source, build scripts, tests and this file.
- Live URL (once Pages is on: Settings > Pages > Deploy from a branch > `main`, `/ (root)`): https://isaymotion.github.io/CBT2/
- Current version: **1.1.0** (cache `cbt2-1.1.0`).

## 2. Fixed rules
- Load the skills `isaymotion-study-app` and `isaymotion-app-design` first; they hold the shared shell, QA scripts and delivery rules.
- Attribution, exact: `App created by Isabella Navarro, MD. Latest version <Month YYYY>. isaymotion@gmail.com`. Only the month changes.
- Storage prefix `cms:v1:`, cache prefix `cbt2-`, backup app id `cbt2`. Never change them. Colour: amber (hue 38). Her other CBT app (`isaymotion/cbt`, CBT Trainer, Sokol & Fox) is teal with prefixes `ct:v1:` / `cbt-`; keep the two apart.
- Content only from the book, paraphrased, with book page numbers. No copied sentences, no quote longer than a 4-word term, no em dashes. Original practice items (drill statements, goals, vignette scenarios) are allowed if consistent with the book.
- Tagalog: warm conversational Filipino (po/ninyo), marked "Draft for review" until Dr. Navarro reviews it. The 1.1 tools are English only.
- Worksheets save on the device only and carry the "no patient identifiers" note. Timers and worksheets are for the resident's own learning, not a treatment programme.
- Never commit book text (`content/src/`) or the PDF.
- Her preference: use subagents (Sonnet/Opus) for simpler tasks; keep design, clinical content decisions and final review yourself. Run at most two or three writers at once (seven Opus writers hit her 5-hour limit).
- Every release: changelog entry, `version` in `data/app-meta.js`, `VERSION` in `sw.js`, then `make_offline_list.py`, `check_design.py --browser`, delete `_qa/`. Ask her before pushing.

## 3. Architecture and data formats
Published files (`main`): `index.html`, `css/app.css`, `js/app.js`, `js/skins.js`, `js/offline.js`, `data/{app-meta,changelog,hospital,strings,chapters,cards,quiz,glossary,techniques,tagalog}.js`, `icons/`, `manifest.webmanifest`, `offline-files.json`, `sw.js`, `README.md`, `.nojekyll`.

**Do not hand-edit** `js/app.js`, `index.html`, `css/app.css`, `data/strings.js`, `data/changelog.js` or the six content data files: `build.py` regenerates them from:
- `base/` = pristine shell from the design starter
- `study.js` = every app screen (spliced into app.js between the shell's "APP VIEWS" marker and the Router). The 1.0 screens come first; the 1.1 screens follow the banner "RELEASE 1.1 SCREENS" and have their own click listener and NAV/search block.
- `extra.css` = study styles appended to app.css
- `content/out/chNN.json` = chapter content (ch11 = Conclusion); `content/vig/vNN.json` = case vignettes, merged by `build.py` into `extras.vignettes`
- the NAV list, changelog text and About-page additions, which live inside `build.py`

`data/app-meta.js`, `sw.js`, `manifest.webmanifest`, `README.md` and `icons/` are edited directly in the repo.

Chapter JSON (full spec in `content/SCHEMA.md`): `n, title, short, pages, strapline, objectives[], sections[{id,title,pages,blocks[]}], highYield[], cases[], techniques[{id:"c4-slug",name,strand:"think|act|be",problems[],what,how[],page,patient_en,patient_tl}], homework[], glossary[], cards[], quiz[], tagalog{}, extras{}`.
Vignette item: `{id:"v7-1", case, q, options[4], answer, why, page}`.

`extras` per chapter (all in use now):
- 2: `principles(5), checks, keepGoing, lifeAreas(6, with prompts), jeffGoals, problems(5), goalDrill(10)`
- 3: `lifeAreas, roadblocks, activationSteps, logFields`
- 4: `thinkingErrors(13), errorDrill(40), thoughtRecord, recordSteps, themes, downwardArrow`
- 5: `downwardArrow, coreBeliefExample, formFields, arrowPractice(8), responsePairs`
- 6: `myths, mythDrill(14), mythPage, practices(steps only where the book gives them), benefits`
- 7: `drivers, plannerFields, permissionThoughts(8)`
- 8: `fearTypes(6), fearDrill(18), safetyDrill(20), exposurePrinciples, exposureSteps, ladderExample, cycleExamples, terms`
- 9: `angerModel, shoulds(8), selfTalk(6), triggers, angerMeditation, costPrompts`
- 10: `selfCareAreas(8), sleepGuidelines, pmr{intro,groups[9],closing}, waysToServe, gratitudePractices`
- 11: `planPrompts(13), ifStruggling`

Routes: `chapters`, `chapter/N`, `review[/scope[/all]]`, `quiz[/scope]`, `highyield`, `glossary`, `finder`, `technique/id`, `errors[/drill]`, `record[/id]`, `arrow[/id]`, `activate[/plan|/log[/date]]`, `ladder[/id|/safety|/types]`, `homework`, `tagalog[/N]`, and new in 1.1: `goals[/drill|/mine]`, `practice[/<id>|/myths]`, `ontask[/list|/focus]`, `anger[/shoulds|/mine|/<id>]`, `vignettes[/scope]`, `selfcare[/sleep|/gratitude[/date]]`, `plan`.

Shared helpers: `mcqStart/mcqPaint` (quiz, drills, vignettes), `wsList/wsNew/wsUpdate/wsFormHTML` (sheet lists under `ws:<key>`), `wsOne` (a sheet there is one of), `mapGet/mapSet` (tick maps), `tmStart/tmEnter/tmFinish` (guided timer; phases `{k,text,secs}`, `secs:0` waits for Next; `window.CMS_FAST` speeds it up in tests), `secBlock/startSpy`, `fmt`. Clicks go through `data-act`.
Storage keys added in 1.1: `ws:goal, ws:goalnotes, ws:task, ws:anger, ws:angertrig, ws:angernotes, ws:care, ws:carenotes, ws:grat, ws:plan, prac, chime, st:goals, st:myths, st:vig`.

## 4. Recipe for a new feature or content change
1. Edit `content/out/chNN.json` or `content/vig/vNN.json` (content) and/or `study.js` + `extra.css` (screens). New screen: add `VIEWS.x`, `TITLES.x`, a NAV line in `build.py`, a `meta` line, search rows and (if it belongs to a chapter) a `CH_TOOLS` chip.
2. `python3 content/validate.py content/out/chNN.json` for each changed chapter.
3. Add the changelog entry inside `build.py`; bump `data/app-meta.js` and `sw.js` in the repo.
4. `python3 build.py`, then `node --check <repo>/js/app.js`.
5. `python3 func.py` (expect all PASS, `PAGE ERRORS: []`) and `python3 smoke.py` (no `<-- CHECK`, `ERRORS: []`). Add tests for new tools to `func.py` and routes to `smoke.py`.
6. `make_offline_list.py`, `check_design.py --browser` (must print PASS), delete `_qa/`, commit; push `main` after she agrees.
7. Copy changed tools back to `dev-tools`, update this file and the project doc `claude/handoff.md`.

New content follows three passes: writer draft (briefs: `content/SCHEMA.md`, `content/VIGNETTES.md`), the writer's own recheck, then an independent checker (`content/AUDIT.md`, `content/VIG_AUDIT.md`); finish with `NG=13 python3 content/copycheck.py` (run inside `content/`) and your own read of every new item.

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
Baseline for 1.1.0: `built: 11 chapters, 302 cards, 184 quiz, 127 glossary, 137 strategies, 49 vignettes`; `func.py` 52 PASS; `smoke.py` 104 routes clean.
Only if the book text is needed: `python3 split_book.py <PDF>` writes `content/src/ch01..11.txt`.

## 6. Status
| Item | State |
|---|---|
| Chapter guides 1 to 10 + Conclusion | Done: 302 cards, 184 quiz, 127 glossary, 137 strategies |
| Release 1.0 tools | Done |
| Release 1.1.0: goal-setting workshop, mindfulness practice (15 guided timers, myth drill), stay on task (to-do list, focus timer), anger toolkit, 49 case vignettes, self-care review, sleep guidelines, stress plan, gratitude log, staying-well plan, chapter chips, About and changelog | Built and tested; **push pending** (section 0) |
| GitHub Pages switched on | Not confirmed; she does this in repo Settings |
| Tagalog review | Pending (hers) |
| Urgent-help numbers (NCMH 1553, 0917-899-8727, 0919-057-1553, 911) on About and on the staying-well plan | Pending her confirmation |

## 7. Next steps
1. Publish 1.1.0 if section 0 shows it is not live.
2. Ask Dr. Navarro what she wants next. Candidates, none approved yet: Tagalog for the 1.1 tools (patient wording of the goal checks, calming phrases, relaxation script); her review of the 49 vignettes and 10 practice goals; an install message and preview video (skills `app-install-message`, `app-preview-video`); adding CBT Made Simple to the cross-book Topic Review.
3. Next version numbers: 1.1.1 for fixes, 1.2.0 for new features; cache `cbt2-<version>`.
Open question she has not answered: audience tone for worksheets (assumed: residents practising on themselves or made-up cases).

## 8. Pitfalls learned
- Pushing to GitHub from the chat can be blocked until she approves in that chat. Commit locally, hand her zips, and ask.
- GitHub API calls through `gh` are blocked; Pages cannot be checked or enabled from here. Git clone works.
- `curl` to outside sites is blocked; fonts fall back in test screenshots, which is fine. `rsync` is not installed; use `cp`.
- Playwright: confirm dialogs need a `dialog` handler that accepts; styled radio buttons need `check(..., force=True)`; `innerText` returns uppercase for labels styled in capitals, so compare in lower case.
- The timer ticks every 200 ms, so even with `CMS_FAST` each phase takes at least one tick in tests.
- Search folds "behaviour" and "behavior"; content prose uses British spelling.
- Quiz, drills and vignettes shuffle options, so the validator's "answers not spread" message can be ignored.
- The Chapter 8 drill has six fear types; agoraphobia is left out because the book presents it only with panic disorder. The book names the body scan, sounds and loving-kindness meditations without instructions, so they have no timer.
- `copycheck.py` reports one known 13-word run in chapter 11 (present since 1.0) and one vignette option repeats a strategy's own long name.
- Subagent reports that come back within minutes did little checking; always run the independent check and read the items yourself.

## 9. Files to re-attach
- The book PDF. Needed only to write or re-check content against the book. Not needed to build screens from existing `extras`.
- `CBT2-1.1.0-app.zip` and `CBT2-1.1.0-tools.zip`, only if section 0 says the push did not happen.
