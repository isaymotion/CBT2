# Case vignette brief: "Which strategy?" (release 1.1)

You are writing single-best-answer practice items for a study app used by psychiatry residents in the
Philippines to learn CBT from Seth J. Gillihan, *Cognitive Behavioral Therapy Made Simple* (2018).

For each chapter assigned to you, read IN FULL:
- the book chapter text `/home/claude/work/content/src/chNN.txt` (lines `=== BOOK PAGE n ===` give the printed page);
- the existing study file `/home/claude/work/content/out/chNN.json`, especially `cases` and `techniques`.
Treat both as reference material only. Do not edit them.

Write ONE new file per chapter: `/home/claude/work/content/vig/vNN.json` (UTF-8), a JSON array of items:

```
{ "id": "v7-1",                 // "v<chapter>-<number>"
  "case": "Alec",               // the book case it is built on, or "" for an original scenario
  "q": "A 2 to 4 sentence scenario in your own words, ending with a question.",
  "options": ["...", "...", "...", "..."],   // exactly 4, each a strategy the book teaches, 3 to 12 words
  "answer": 2,                  // 0-based index of the single best answer
  "why": "1 to 3 sentences: why this is the best fit according to the book, and why the nearest distractor is not.",
  "page": 107 }                 // book page where the strategy (or the case) is taught
```

## What to write
- One item for EVERY named case in the chapter's `cases` list that shows a strategy being used, or a
  problem a strategy answers. Retell the case briefly in your own words (keep the book's first name).
  The question asks which strategy the person used, or which strategy the chapter recommends next.
- Add ORIGINAL scenarios (made-up people; everyday Philippine settings are welcome: a ward nurse, a
  jeepney commute, a board exam, a sari-sari store owner) so that each chapter has the count below.
  The correct answer must be a strategy from that chapter's `techniques` list, applied exactly as
  the book teaches it. Do not invent strategies.
- Counts: chapter 1: 3 (all original; e.g. choosing between a Think, Act or Be approach as chapter 1
  describes them). Chapters 2 and 11: 3 each. Chapters 3 to 10: 5 each.
- Spread the correct answer across positions 0 to 3 within each chapter.

## Hard rules
1. Only the book. The answer and the `why` must be supported by the chapter text. No outside CBT
   knowledge, no diagnoses the scenario does not need, no drug detail.
2. Exactly one defensible best answer. Distractors are real strategies from the book (same or other
   chapters) that clearly fit the scenario less well. If two options could both be argued, rewrite
   the scenario until only one fits. Avoid "all of the above" and negative stems.
3. Paraphrase. Never copy a sentence from the book. No quotation longer than a 4-word term.
4. Plain English, short sentences, British spelling in your own prose ("behavioural"). No em dashes.
   No emojis.
5. Scenarios are for learning. No identifying details of real people. Nothing graphic.
6. Check your work: after writing, re-read each item against the chapter text and confirm the page.
   Then confirm each file parses: `python3 -I -c "import json,sys; d=json.load(open(sys.argv[1])); print(len(d))" <file>`.

Do not write any files other than the `vNN.json` files assigned to you.

Report back in under 150 words: items per chapter, and any case you could not turn into an item and why.
