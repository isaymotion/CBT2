# Brief: Tagalog for the release 1.1 tools (CBT Made Simple 1.2.0)

You are translating the patient-facing English text of the app's practice tools into Tagalog, so a
psychiatry resident at Mariveles Mental Wellness and General Hospital (Bataan) can read it aloud to,
or hand it to, a Filipino patient.

## Input and output
- Input: `content/tl/srcNN.json` (English). Output: `content/tl/tNN.json` (same NN).
- The output has EXACTLY the same shape as the input: same keys, same order, same list lengths,
  every `id` value copied unchanged. Replace every other English string with its Tagalog version.
- Write UTF-8 JSON, `ensure_ascii=False`, indent 1. Check it loads with `python3 -c "import json;json.load(open(...))"`.

## Register (same as the app's existing Tagalog)
- Warm conversational Filipino as a clinician in Bataan or Manila would speak to a patient:
  respectful "po / ninyo / kayo" register. Not stiff textbook Tagalog, not word-for-word.
- Taglish is fine for words patients use every day: stress, anxiety, goal, phone, schedule, check,
  to-do list, timer, meditation, yoga, exercise, caffeine. Prefer the plain Tagalog word when it is
  just as natural (hininga, katawan, isip, galit, tulog).
- Keep the meaning exact. Do not add advice, examples or reassurance that the English does not have,
  and do not drop any part (each step, condition and number stays).
- Instructions for a guided exercise are spoken slowly by the resident: short sentences, gentle
  imperatives ("Huminga po nang malalim.", "Pansinin ninyo...").
- Quoted thoughts (permission-giving thoughts, "shoulds") are the patient's own inner voice: write
  them in the first person and casual register (no "po"), as a person would think them. The replies
  and rewrites are also the patient's own answer to themself, first person, casual.
- Self-talk phrases (`selfTalk`) are also things the patient says to themself: first person, short,
  casual, easy to remember.
- Worksheet prompts (`planPrompts`, life-area `prompts`, `checks`) are questions to the patient:
  "po / ninyo" register.
- Short names (practice names, area names, principle names, muscle-group `area`) stay short: 1 to 5
  words.
- No em dashes. No English left in a value except the Taglish words above.

## Style sample from the app (Chapter 6 Tagalog page)
"Dalawa ang puso ng mindfulness: ang presensya, o buong pansin sa ngayon, at ang pagtanggap, o
pagbukas sa karanasan habang nangyayari ito."

## Passes (mandatory)
1. Translate everything.
2. Re-read the English and your Tagalog side by side, item by item: anything missing, added, or
   changed in meaning? Any line that sounds translated rather than spoken? Fix it.
3. Run the shape check: `python3 /home/claude/work/content/tl_check.py NN` must print OK.
Report in at most 10 lines: files written, the shape check result, and any phrase you were unsure of
(English, your Tagalog, why), so the reviewer can look at it.
