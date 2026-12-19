# CBT Made Simple: handoff (updated 19 Dec 2026, after building release 1.2.0)

## 0. Read this first: publish state
- **1.1.0 is live** on `main` (commit `a1070c4`). GitHub Pages is on (Dr. Navarro confirmed 19 Dec 2026): https://isaymotion.github.io/CBT2/
- **1.2.0 is committed locally, not pushed** (19 Dec 2026): `main` commit `12cf336` and a matching `dev-tools` commit holding these tools and this file. Push only after she says yes. If she has said yes, both are on GitHub and the clone commands in section 5 get 1.2.0.
- **If the push did not happen**, the new chat's clone gives 1.1.0. Ask her to attach `cbt2-1.2.0.bundle` (sent in the 19 Dec chat), then: `git clone -b main cbt2-1.2.0.bundle /home/claude/cbt2` and `git clone -b dev-tools cbt2-1.2.0.bundle /home/claude/cbt2-tools`.
- A new chat may need the repo added to the session with push access before `git push` works. Ask her before every push.

## 1. Project and audience
- A GitHub Pages study app for psychiatry residents at Mariveles Mental Wellness and General Hospital, built by Dr. Isabella Navarro. Residents learn CBT chapter by chapter from Seth J. Gillihan, *Cognitive Behavioral Therapy Made Simple* (2018), practise each skill, and teach it to patients in English or Tagalog.
- Repo: `isaymotion/CBT2`. Branch `main` = the published app. Branch `dev-tools` = content source, build scripts, tests and this file.
- Current version: **1.2.0** (cache `cbt2-1.2.0`).

## 2. Fixed rules
- Load the skills `isaymotion-study-app` and `isaymotion-app-design` first; they hold the shared shell, QA scripts and delivery rules. The design skill's scripts are on disk only after the skill is loaded.
- Attribution, exact: `App created by Isabella Navarro, MD. Latest version <Month YYYY>. isaymotion@gmail.com`. Only the month changes.
- Storage prefix `cms:v1:`, cache prefix `cbt2-`, backup app id `cbt2`. Never change them. Colour: amber (hue 38). Her other CBT app (`isaymotion/cbt`, CBT Trainer, Sokol & Fox) is teal with prefixes `ct:v1:` / `cbt-`; keep the two apart.
- Content only from the book, paraphrased, with book page numbers. No copied sentences, no quote longer than a 4-word term, no em dashes. Original practice items (drill statements, goals, vignette scenarios) are allowed if consistent with the book.
- Tagalog: warm conversational Filipino (po/ninyo for instructions and questions; first person, casual, no "po" for the patient's own thoughts and self-talk), marked "Draft for review" until Dr. Navarro reviews it. Brief: `content/TL_TOOLS.md`.
- Worksheets save on the device only and carry the "no patient identifiers" note. Timers and worksheets are for the resident's own learning, not a treatment programme.
- Never commit book text (`content/src/`) or the PDF.
- Her preference: use subagents (Sonnet/Opus) for simpler tasks; keep design, clinical content decisions and final review yourself. Run at most two or three writers at once (seven Opus writers hit her 5-hour limit).
- Every release: changelog entry (in `build.py`), `version` in `data/app-meta.js`, `VERSION` in `sw.js`, README features, then `make_offline_list.py`, `check_design.py --browser`, delete `_qa/`. Ask her before pushing.

## 3. Architecture and data formats
Published files (`main`): `index.html`, `css/app.css`, `js/app.js`, `js/skins.js`, `js/offline.js`, `data/{app-meta,changelog,hospital,strings,chapters,cards,quiz,glossary,techniques,tagalog}.js`, `icons/`, `manifest.webmanifest`, `offline-files.json`, `sw.js`, `README.md`, `.nojekyll`.

**Do not hand-edit** `js/app.js`, `index.html`, `css/app.css`, `data/strings.js`, `data/changelog.js` or the six content data files: `build.py` regenerates them from:
- `base/` = pristine shell from the design starter
- `study.js` = every app screen (spliced into app.js between the shell's "APP VIEWS" marker and the Router). The 1.0 screens come first; the 1.1 screens follow the banner "RELEASE 1.1 SCREENS" and have their own click listener and NAV/search block. The 1.2 Tagalog helpers sit just above `function tick` in the 1.1 block.
- `extra.css` = study styles appended to app.css (1.2 styles at the end: `.tl-switch`, `.tl-en`)
- `content/out/chNN.json` = chapter content (ch11 = Conclusion); `content/vig/vNN.json` = case vignettes, merged by `build.py` into `extras.vignettes`; **`content/tl/tNN.json` = Tagalog for the 1.1 tools, merged into `extras.tl`** (chapters 2, 6, 7, 9, 10, 11)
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

**Tagalog tool files (1.2).** `content/tl/srcNN.json` is the English extracted by `content/tl_src.py`; `tNN.json` has exactly the same shape with every string in Tagalog, aligned by index (ids copied). `content/tl_check.py 2 6 7 9 10 11` checks shape, empty or English-looking values and em dashes. Contents: ch2 `checks, principles[{name,explain}], lifeAreas[{name,prompts}]`; ch6 `practices[{id,name,steps}], sitPhases{settle,breath}`; ch7 `permissionThoughts[{thought,reply}]`; ch9 `shoulds[{should,rewrite}], selfTalk, angerMeditation[steps]`; ch10 `pmr{intro,groups[{area,action}],closing,phases{ready,release,breathe,return}}, sleepGuidelines, gratitudePractices`; ch11 `planPrompts`. If English extras change, rerun `tl_src.py` and update the matching `tNN.json` items.

**How 1.2 shows it.** Storage key `tlt` = `"tl"` (absent = English). `langBar(n)` draws the "Patient wording: English | Tagalog" switch (with a Draft for review badge) on goals, goals/mine, practice detail, ontask, anger/shoulds, selfcare/sleep, selfcare/gratitude and plan; a `change` listener on `name="tlt"` stores it and re-routes. Helpers: `TLX(n)` (the chapter's block), `tlOn(n)`, `tlT(n)` (block only when on), `dl(en, tl)` (Tagalog with English below in `small.tl-en`), `ulT/olT(list, tlList)`, `tlSteps(p)` (Tagalog steps for a practice). Timers read Tagalog when on: `pmrPhases` labels Maghanda / Higpitan / Bitawan / Huminga / Bumalik with (unang panig / kabilang panig); breath meditation Maghanda / Meditasyon sa hininga; other practices "Hakbang N ng M" or "Hakbang N". Plan prompts become Tagalog labels with the English as the hint. Timer buttons and worksheet UI stay English. Each chapter's `#/tagalog/N` page lists its tools (`TL_TOOLS` map) with `data-act="tl-on"` links that switch Tagalog on.

Routes: `chapters`, `chapter/N`, `review[/scope[/all]]`, `quiz[/scope]`, `highyield`, `glossary`, `finder`, `technique/id`, `errors[/drill]`, `record[/id]`, `arrow[/id]`, `activate[/plan|/log[/date]]`, `ladder[/id|/safety|/types]`, `homework`, `tagalog[/N]`, `goals[/drill|/mine]`, `practice[/<id>|/myths]`, `ontask[/list|/focus]`, `anger[/shoulds|/mine|/<id>]`, `vignettes[/scope]`, `selfcare[/sleep|/gratitude[/date]]`, `plan`.

Shared helpers: `mcqStart/mcqPaint` (quiz, drills, vignettes), `wsList/wsNew/wsUpdate/wsFormHTML` (sheet lists under `ws:<key>`; fields take `label`, `hint`), `wsOne` (a sheet there is one of), `mapGet/mapSet` (tick maps), `tmStart/tmEnter/tmFinish` (guided timer; phases `{k,text,secs}`, `secs:0` waits for Next; `window.CMS_FAST` speeds it up in tests), `secBlock/startSpy`, `fmt`. Clicks go through `data-act`.
Storage keys from 1.1: `ws:goal, ws:goalnotes, ws:task, ws:anger, ws:angertrig, ws:angernotes, ws:care, ws:carenotes, ws:grat, ws:plan, prac, chime, st:goals, st:myths, st:vig`; from 1.2: `tlt`.

## 4. Recipe for a new feature or content change
1. Edit `content/out/chNN.json`, `content/vig/vNN.json` or `content/tl/tNN.json` (content) and/or `study.js` + `extra.css` (screens). New screen: add `VIEWS.x`, `TITLES.x`, a NAV line in `build.py`, a `meta` line, search rows and (if it belongs to a chapter) a `CH_TOOLS` chip.
2. `python3 content/validate.py content/out/chNN.json` for each changed chapter; `python3 content/tl_check.py <NN...>` for Tagalog files.
3. Add the changelog entry inside `build.py`; bump `data/app-meta.js`, `sw.js` and the README features heading in the repo.
4. `python3 build.py`, then `node --check <repo>/js/app.js`.
5. `python3 func.py` (expect all PASS, `PAGE ERRORS: []`) and `python3 smoke.py` (no `<-- CHECK`, `ERRORS: []`). Add tests for new tools to `func.py` and routes to `smoke.py`.
6. `make_offline_list.py`, `check_design.py --browser` (must print PASS), delete `_qa/`, commit; push `main` after she agrees.
7. Copy changed tools back to `dev-tools` (`tools/` = base, build.py, content, extra.css, func.py, icon-source.png, smoke.py, split_book.py, study.js; not `shots/`), update this file and the project doc `claude/handoff.md`.

New content follows three passes: writer draft (briefs: `content/SCHEMA.md`, `content/VIGNETTES.md`, `content/TL_TOOLS.md`), the writer's own recheck, then an independent checker (`content/AUDIT.md`, `content/VIG_AUDIT.md`; for Tagalog, a checker briefed with TL_TOOLS.md); finish with `NG=13 python3 content/copycheck.py` (run inside `content/`) for English content and your own read of every new item.

## 5. Commands
```
git clone --depth 1 https://github.com/isaymotion/cbt2 /home/claude/cbt2
git clone --depth 1 -b dev-tools https://github.com/isaymotion/cbt2 /home/claude/cbt2-tools
cp -r /home/claude/cbt2-tools/tools /home/claude/work      # tools expect /home/claude/work and /home/claude/cbt2
cd /home/claude/work && python3 build.py                   # CMS_REPO=/path overrides the repo path
cd /home/claude/cbt2 && git status --short                 # clean baseline = no changes after build
cd /home/claude/work && mkdir -p shots && python3 func.py && python3 smoke.py
S=<isaymotion-app-design skill dir>                        # load the skill first; find with: find / -path '*isaymotion-app-design*/scripts/check_design.py'
python3 $S/scripts/make_offline_list.py /home/claude/cbt2 && python3 $S/scripts/check_design.py /home/claude/cbt2 --browser
```
Baseline for 1.2.0: `built: 11 chapters, 302 cards, 184 quiz, 127 glossary, 137 strategies, 49 vignettes, 6 Tagalog tool sets`; `func.py` 65 PASS; `smoke.py` 108 routes clean (54 desktop + 54 phone).
Only if the book text is needed: `python3 split_book.py <PDF>` writes `content/src/ch01..11.txt`.

## 6. Status
| Item | State |
|---|---|
| Chapter guides 1 to 10 + Conclusion | Done: 302 cards, 184 quiz, 127 glossary, 137 strategies |
| Release 1.0 and 1.1.0 tools | Done, live |
| GitHub Pages | On (confirmed 19 Dec 2026) |
| Release 1.2.0: Tagalog patient wording for the 1.1 tools (220 strings, 3 writers + independent checker + own read), Patient wording switch, Tagalog guided timers, tool links on each Tagalog chapter page | Built and tested, committed locally; push awaiting her yes |
| Review pack of the 10 practice goals and 49 vignettes, with a Verdict column (Keep / Change wording / Change answer / Drop) and Notes | Done, Claude Doc: https://claude.ai/artifact/3Ur3ArVmmh3NLgZRqHyBpt . Her verdicts pending |
| Tagalog review (chapter pages and 1.2 tools) | Pending (hers) |
| Urgent-help numbers (NCMH 1553, 0917-899-8727, 0919-057-1553, 911) on About and on the staying-well plan | Pending her confirmation |

Tagalog wording worth her eye: "biglang bitawan" (let go all at once, PMR); "presko" for a cool bedroom; "una kong bahagi ng trabaho" (first work block); "kumot o kobre-kama" (blanket or sheet); "kongkreto at nasusukat" (objective and measurable); the timer labels and `TL_TOOLS` subtitles Claude wrote (section 3).
Vignettes: v1-1 and v7-2 both use the name Marites.

## 7. Next steps
1. Ask her to push 1.2.0 (`main` and `dev-tools`) if not done.
2. When she fills the review doc's verdicts: read the doc (Claude Docs `read` with its link), apply the changes to `content/vig/vNN.json` and `content/out/ch02.json` (`goalDrill`), and release 1.2.1 (fixes). Likewise for her Tagalog corrections (`content/tl/tNN.json`).
3. Remaining candidates, none approved yet: an install message and preview video (skills `app-install-message`, `app-preview-video`; Pages is now on, so both can use the live site); adding CBT Made Simple to the cross-book Topic Review.
4. Next version numbers: 1.2.1 for fixes, 1.3.0 for new features; cache `cbt2-<version>`.
Open question she has not answered: audience tone for worksheets (assumed: residents practising on themselves or made-up cases).

## 8. Pitfalls learned
- Pushing to GitHub from the chat can be blocked until she approves in that chat. Commit locally, hand her a bundle or zips, and ask.
- GitHub API calls through `gh` are blocked; Pages cannot be checked or enabled from here. Git clone works.
- `curl` to outside sites is blocked; fonts fall back in test screenshots, which is fine. `rsync` is not installed; use `cp`.
- Playwright: confirm dialogs need a `dialog` handler that accepts; styled radio buttons need `check(..., force=True)`; `innerText` returns uppercase for labels styled in capitals (timer phase labels too), so compare in lower case.
- In Tagalog mode a should/permission thought and its rewrite each carry `lang="fil"`, so counts double (shoulds page: 8 + 8 + 6 = 22).
- The timer ticks every 200 ms, so even with `CMS_FAST` each phase takes at least one tick in tests.
- Search folds "behaviour" and "behavior"; content prose uses British spelling.
- Quiz, drills and vignettes shuffle options, so the validator's "answers not spread" message can be ignored.
- The Chapter 8 drill has six fear types; agoraphobia is left out because the book presents it only with panic disorder. The book names the body scan, sounds and loving-kindness meditations without instructions, so they have no timer.
- `copycheck.py` reports one known 13-word run in chapter 11 (present since 1.0) and one vignette option repeats a strategy's own long name.
- Subagent reports that come back within minutes did little checking (the 1.2 Tagalog writers took about 90 seconds each; the independent checker then fixed 22 items); always run the independent check and read the items yourself.
- Claude Docs: table cells take `**bold**` but use " · " rather than `<br>` to separate options; a dropdown column needs an enum created in the same batch (or its id reused later).

## 9. Files to re-attach
- The book PDF. Needed only to write or re-check content against the book. Not needed to build screens from existing `extras` or to edit Tagalog.
- `cbt2-1.2.0.bundle`, only if 1.2.0 was not pushed (section 0).
