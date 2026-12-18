# Chapter content brief — "CBT Made Simple" study app

You are writing study content for a web app used by psychiatry residents in the Philippines
(Mariveles Mental Wellness and General Hospital) to learn CBT techniques from
Seth J. Gillihan, *Cognitive Behavioral Therapy Made Simple* (2018), and to teach them to patients.

Source text for each chapter: `/home/claude/work/content/src/chNN.txt` (ch11 = the Conclusion,
"Keeping It Going"). Lines `=== BOOK PAGE n ===` give the printed book page; use these for every
`page` field. The text was extracted from a PDF, so tables appear as ragged columns and letter-spaced
headings look like "A NX I E T Y".

Output: ONE valid JSON file per chapter at `/home/claude/work/content/out/chNN.json` (UTF-8).
Validate each with `python3 -I /home/claude/work/content/validate.py /home/claude/work/content/out/chNN.json`
and fix every error it reports before you finish.

## Hard rules
1. **Only the book.** Every fact must come from that chapter's text. No outside knowledge, no extra
   references, no added drug or diagnostic detail. If the book does not say it, leave it out.
2. **Paraphrase. Never copy.** Write everything in your own words. Do not reproduce any sentence
   from the book; do not quote more than a 4-word technical phrase. Tables and forms: keep the
   structure and the technical terms, rewrite descriptions, and write NEW examples of your own for
   illustration unless told otherwise. Case vignettes (Beth, Susan, etc.): a 2–4 sentence summary in
   your own words plus the teaching point.
3. **Comprehensive.** A resident who reads the guide should not miss any idea, technique, step,
   list item, boxed feature, table row or homework item in the chapter. Cover every heading and every
   boxed sidebar. Aim for a guide of roughly 35–50% of the chapter's length.
4. **Plain, clear English.** Short sentences. British/Philippine clinical spelling is fine
   ("behavioural" in your own prose; keep "Cognitive Behavioral Therapy" in the book title).
   No em dashes; use commas or full stops. No emojis.
5. **Tagalog** must be natural, warm conversational Filipino as a clinician would speak to a patient
   in Bataan/Manila (respectful "po/ninyo" register, Taglish allowed for terms patients know such as
   "stress", "anxiety", "depression", "goal"). Not stiff textbook translation. These are drafts the
   doctor will review.
6. **Two passes, mandatory.** Pass 1: write the file. Pass 2: re-read the chapter text page by page
   and list for yourself anything not yet covered (ideas, list items, sidebars, numbers, steps,
   homework); add it; and check each fact and each page number against the text. Then validate.

## JSON shape
```
{
 "n": 4,                               // chapter number; Conclusion = 11
 "title": "Identify and Break Negative Thought Patterns",
 "short": "Thought patterns",           // <= 22 characters, for menus
 "pages": "52-69",                      // first-last book page
 "strapline": "One sentence saying what the chapter teaches.",
 "objectives": ["After this chapter you can ...", ... 4-6],
 "sections": [                          // the study guide, following the chapter's own order
   { "id": "power-of-thoughts",         // lowercase slug, unique in chapter
     "title": "The power of thoughts",
     "pages": "53-55",
     "blocks": [ BLOCK, ... ] }
 ],                                     // 6-12 sections; last section is always the chapter summary
 "highYield": [ {"text": "...", "page": 54}, ... ],        // 10-16 must-know points
 "cases": [ {"name":"Susan","page":52,"summary":"...","lesson":"..."} ],   // every named case in the chapter
 "techniques": [                        // EVERY distinct technique/strategy the chapter teaches
   { "id": "c4-evidence-for-against",   // "c<chapter>-<slug>", unique
     "name": "Weigh the evidence",
     "strand": "think",                 // think = cognitive, act = behavioural, be = mindfulness/acceptance
     "problems": ["depression","anxiety"],   // from: depression, anxiety, panic, worry, stress, anger, procrastination, sleep, self-criticism, general
     "what": "One or two sentences: what it is and why it works, per the book.",
     "how": ["Step 1 ...", "Step 2 ..."],    // 2-6 concrete steps
     "page": 65,
     "patient_en": "2-4 sentences explaining the technique to a patient in everyday words.",
     "patient_tl": "The same explanation in conversational Tagalog." }
 ],
 "homework": [ {"id":"c4h1","text":"...","page":68}, ... ],  // every homework/practice item at the chapter's end, one action each
 "glossary": [ {"term":"Automatic thought","def":"...","page":53}, ... ],  // 8-20 terms defined as the book uses them
 "cards": [ {"q":"...","a":"...","page":54}, ... ],          // 24-32 flashcards; answer 1-3 sentences; mix recall, application, "why"
 "quiz": [ {"q":"...","options":["..","..","..",".."],"answer":2,"why":"...","page":60}, ... ],
                                        // 14-18 single-best-answer questions, exactly 4 options, answer = 0-based index,
                                        // spread the correct index across 0-3, at least 5 are short clinical scenarios
 "tagalog": {
   "title": "Chapter title in Tagalog",
   "points": ["...", ...],              // 6-10 key teaching points of the chapter in Tagalog, one or two sentences each
   "phrases": [ {"en":"...","tl":"..."}, ... ]   // 8-12 things a clinician would SAY to a patient when teaching this chapter's skills
 },
 "extras": { ... }                      // chapter-specific; see your task. Use {} if none.
}
```

### BLOCK types (the only ones allowed)
```
{"t":"p","text":"Paragraph."}
{"t":"list","items":["...","..."]}
{"t":"steps","items":["First ...","Then ..."]}                  // ordered
{"t":"table","head":["Col A","Col B"],"rows":[["a","b"],["c","d"]]}
{"t":"callout","kind":"key","title":"Key idea","text":"..."}    // kind: key | example | caution | box (box = a boxed sidebar from the book)
```
Inside any text you may use `**bold**` for a term on first use. No other markup, no HTML.
Every boxed sidebar in the chapter becomes a `callout` of kind `box` (or a `table`) in the right section.
