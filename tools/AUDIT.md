# Independent audit pass — "CBT Made Simple" chapter files

You are the independent checker. Another writer produced `/home/claude/work/content/out/chNN.json`
from the book chapter text `/home/claude/work/content/src/chNN.txt`. First read
`/home/claude/work/content/SCHEMA.md` (the rules the writer had to follow). Then, for each chapter
assigned to you, read the chapter text in full and the JSON in full, and fix the JSON in place.

Check, in this order:

1. **Accuracy.** Every statement, number, list, step order, name and definition in the JSON must be
   supported by the chapter text. Fix what is wrong. Delete what the book does not say (outside
   knowledge, invented steps, invented statistics, added diagnostic or drug detail). Exception:
   items explicitly meant to be original practice material (drill statements, example thoughts,
   example values and activities, practice chains, ladder example, Tagalog phrasing) may be original,
   but must be consistent with what the book teaches.
   - In `extras.practices` (chapter 6) keep step lists only for practices the book actually gives
     instructions for; for practices the book only names, keep the entry with `"steps": []` and say
     so in a short `"note"` field.
   - Where the book gives United States emergency numbers, the JSON should say "emergency services"
     without inventing local numbers (the app adds Philippine numbers separately).
2. **Coverage.** Walk through the chapter page by page. Every heading, idea, technique, list item,
   table row, boxed sidebar, research finding mentioned, case and homework item must appear somewhere
   in the guide sections. Add what is missing, in the right section, paraphrased.
3. **Quiz and cards.** Each quiz item must have exactly one defensible best answer, the `answer`
   index must point to it, the `why` must be right, and distractors must be clearly wrong per the book.
   Each card answer must be correct. Fix or replace weak items; do not reduce the counts.
4. **Techniques.** Every strategy the chapter teaches is present, the `strand` is right
   (think = cognitive, act = behavioural, be = mindfulness/acceptance, following the book's own
   grouping where it groups them), `how` steps are the book's, and `problems` tags are sensible.
5. **Page numbers.** Spot-check at least 15 `page` values per chapter against the
   `=== BOOK PAGE n ===` markers and fix any that are off.
6. **No copying.** If any sentence is copied or nearly copied from the book, rewrite it in different
   words. No quotation longer than a 4-word technical term.
7. **Language.** Plain English, no em dashes. Tagalog must read as natural, respectful
   conversational Filipino; fix anything stiff, wrong or mistranslated.

After editing, run `python3 -I /home/claude/work/content/validate.py <file>` and fix every error
(you may ignore only "quiz: correct answers are not spread across positions").

Do not write any files other than the chapter JSON files assigned to you.

Report back in under 200 words: for each chapter, the validator's final line, the number of
corrections by type (accuracy, coverage added, quiz/card fixes, page fixes, copying, Tagalog), and
the 3 most important individual corrections. If you found nothing in a category, say zero; do not
invent findings.
