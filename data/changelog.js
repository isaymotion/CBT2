/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '1.5.0',
    date: '2026-12-25',
    title: 'PDFs, Listen and Present mode',
    items: [
      { type: 'feature', text: 'High-yield PDF: save one chapter or all chapters as a two-column PDF, as an answer key or a fill-in worksheet, on A4 or Letter.', href: '#/hy-pdf' },
      { type: 'feature', text: 'Hide key facts: on the High-yield page, turn each bold fact into a blank, say the answer, then tap to check.', href: '#/highyield' },
      { type: 'feature', text: 'Present: every chapter can be shown as slides (Short, Standard or Full), with notes, a time limit, a presenter window on a computer, and Save as PowerPoint.', href: '#/chapters' },
      { type: 'feature', text: 'Listen: the app reads a chapter guide or the high-yield points aloud with the voice built into your device.', href: '#/chapters' },
      { type: 'update', text: 'My staying-well plan is now saved as a PDF, with what you wrote or as a blank form.', href: '#/plan' }
    ]
  },
  {
    version: '1.4.0',
    date: '2026-12-24',
    title: 'How to Use, with a guided tour',
    items: [
      { type: 'feature', text: 'New How to Use page in the menu: short guides to each part of the app. Tap Show me on a topic and the app points to the real buttons, one step at a time. New users are offered a short tour the first time they open the app.', href: '#/how-to-use' }
    ]
  },
  {
    version: '1.3.1',
    date: '2026-12-24',
    title: 'Daily log fits the phone screen',
    items: [
      { type: 'correction', text: 'Activation planner: the Daily log page was slightly wider than a phone screen once it had entries, so the page could slide sideways. It now fits.', href: '#/activate/log' }
    ]
  },
  {
    version: '1.3.0',
    date: '2026-12-23',
    title: 'Full screen from the sidebar button',
    items: [
      { type: 'feature', text: 'On computers and iPad landscape, press the sidebar button once to hide the menu and again for full screen: the top bar, menu and bottom tabs disappear and the page fills the screen. On iPad portrait one press does it. The round button in the top-right corner, or Esc, brings everything back.' }
    ]
  },
  {
    version: '1.2.2',
    date: '2026-12-23',
    title: 'Top bar moved back up',
    items: [
      { type: 'correction', text: 'The top bar on iPhone sat too low after the last update. The extra space above it is now half as tall.' }
    ]
  },
  {
    version: '1.2.1',
    date: '2026-12-22',
    title: 'Clear top bar on iPhone',
    items: [
      { type: 'correction', text: 'On newer iPhones the top bar looked blurred when the app was opened from the Home Screen. The bar now sits below the blurred area.' },
      { type: 'update', text: 'Optional: to remove the extra space above the bar, export a backup first, then delete the app from the Home Screen and add it again from Safari. Deleting it can erase your progress, so do not skip the backup.' }
    ]
  },
  {
    version: '1.2.0',
    date: '2026-12-19',
    title: 'The practice tools in Tagalog',
    items: [
      { type: 'feature', text: 'Tagalog for the practice tools (drafts for review): a Patient wording switch shows the goal checks and life-area questions, the guided practices, replies to permission-giving thoughts, “should” rewrites, calming phrases, muscle relaxation, sleep guidelines and the staying-well plan in Tagalog, with the English underneath.', href: '#/practice' },
      { type: 'feature', text: 'The guided timers read their steps in Tagalog when Tagalog is on, so you can practise or lead an exercise in Filipino.', href: '#/practice/pmr' },
      { type: 'update', text: 'Each chapter’s Tagalog page links to that chapter’s tools in Tagalog.', href: '#/tagalog' }
    ]
  },
  {
    version: '1.1.0',
    date: '2026-12-18',
    title: 'Ten new practice tools',
    items: [
      { type: 'feature', text: 'Goal-setting workshop (Chapter 2): what makes a goal work, questions for six life areas, a “fix the goal” drill and a sheet for your own goals.', href: '#/goals' },
      { type: 'feature', text: 'Mindfulness practice: guided timers for breath meditation, mindful walking and other everyday practices, the anger meditation and progressive muscle relaxation, plus a myth drill.', href: '#/practice' },
      { type: 'feature', text: 'Stay on task (Chapter 7): drivers of procrastination, replies to permission-giving thoughts, a to-do list with priority and due date, and a 25-minute focus timer.', href: '#/ontask' },
      { type: 'feature', text: 'Anger toolkit (Chapter 9): the anger model, “should” rewrites, calming phrases, your triggers, and an anger diagram with a plan in advance.', href: '#/anger' },
      { type: 'feature', text: 'Case vignettes: 49 short cases across all chapters. Choose the strategy that fits best.', href: '#/vignettes' },
      { type: 'feature', text: 'Self-care review, sleep guidelines, stress plan and gratitude log (Chapter 10), and a printable staying-well plan (Conclusion).', href: '#/selfcare' },
      { type: 'update', text: 'The menu now groups the worksheets and timers under “Tools by chapter”, and each chapter page links to its own tools.' }
    ]
  },
  {
    version: '1.0.1',
    date: '2026-12-18',
    title: 'New app icon',
    items: [
      { type: 'update', text: 'New app icon. If you installed the app before, remove it from your home screen and add it again to see the new icon.' }
    ]
  },
  {
    version: '1.0.0',
    date: '2026-12-18',
    title: 'First release',
    items: [
      { type: 'content', text: 'Study guides for all ten chapters and the conclusion of Cognitive Behavioral Therapy Made Simple, paraphrased with book page numbers, high-yield points, cases and a section list.', href: '#/chapters' },
      { type: 'feature', text: 'Flashcards with spaced repetition, a quiz for every chapter, a glossary with tap-to-define terms, and search.', href: '#/review' },
      { type: 'feature', text: 'Strategy finder: every strategy sorted by Think, Act and Be and by problem, each with steps and a patient explanation in English and Tagalog.', href: '#/finder' },
      { type: 'feature', text: 'Thinking error drill, thought record trainer, and downward arrow and core belief builder.', href: '#/errors' },
      { type: 'feature', text: 'Activation planner with values and activities and a daily log with mood rating; exposure ladder with two anxiety drills.', href: '#/activate' },
      { type: 'feature', text: 'Homework checklist for every chapter and Tagalog teaching points for each chapter (drafts for review).', href: '#/homework' }
    ]
  }
];
