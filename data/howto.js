/* How to Use: this app's own guide topics and tour steps. Shared topics (menu, Aa, backup, offline, install, updates) come from js/tour.js.
   Format and writing rules: app-howto-tour skill. Test after any change: python scripts/check_howto.py <app>. */
window.HOWTO = {
  prefix: 'cms:v1:',
  restore: ['last'],   // the tour opens Chapter 1: put the reader's own place back afterwards
  quick: ['around', 'chapters', 'cards', 'strategies', 'patients', 'display', 'backup'],
  topics: [
    {
      id: 'chapters', title: 'Study a chapter', summary: 'Study guide, cards, quiz and cases',
      body: [
        'Tap **Chapters** and pick one: Chapters 1 to 10, then the Conclusion. Each has a study guide with book page numbers.',
        'The buttons at the top open the **Flashcards**, **Quiz**, **Tagalog** and **Case vignettes** for that chapter only.',
        'Tap a word with a dotted line to see what it means. **Jump to a section** takes you straight to one part.',
        'Tap **Mark as read** when you finish, so Home can show your progress.'
      ],
      tour: [
        { quick: true, home: true, target: ['.tabbar a[href="#/chapters"]', { sel: '#sidenav a[href="#/chapters"]', text: 'The book’s 10 chapters and its conclusion are here. Click to see the list.' }], title: 'Pick a chapter', text: 'The book’s 10 chapters and its conclusion are here, each with a study guide.' },
        { quick: true, at: '#/chapter/1', target: 'main a[href="#/review/1"]', title: 'Read, then test yourself', text: 'The study guide is on this page. These buttons open the cards, quiz and Tagalog for this chapter only.' },
        { at: '#/chapter/1', target: ['main section.note h2', 'main section.note'], title: 'Read the study guide', text: 'Page numbers match the book. Tap a word with a dotted line to see what it means.' },
        { at: '#/chapter/1', target: ['.jump summary', '.jumpnav'], title: 'Jump to a section', text: 'Go straight to the part you need instead of scrolling.' }   // keep after the step above, which scrolls the sticky bar into view
      ]
    },
    {
      id: 'highyield', title: 'Test yourself on key facts', summary: 'Hide them, or save a PDF',
      body: [
        { steps: ['Open **High-yield** from the menu.', 'Turn on **Hide key facts**. Each bold fact becomes a blank.', 'Say the answer, then tap the blank to check.'] },
        'Tap **Create PDF** to save one chapter or all chapters. Choose **Answer key** or **Fill-in worksheet**, then **A4** or **Letter**. PDFs work offline.'
      ],
      tour: [
        { at: '#/highyield', target: 'main .hy-tools .switch', title: 'Hide key facts', text: 'Turn this on to make each bold fact a blank. Tap a blank to check your answer.' },
        { at: '#/highyield', target: 'main .hy-tools a[href="#/hy-pdf"]', title: 'Save a PDF', text: 'One chapter or all of them, as an answer key or a worksheet to fill in.' }
      ]
    },
    {
      id: 'present', title: 'Present a chapter', summary: 'Slides for a report or teaching session',
      body: [
        { steps: ['Open a chapter and tap **Present**.', 'Choose **Short**, **Standard** or **Full**.', 'Tap **›** or swipe to move. On practice slides, the first tap shows the answer.', 'Tap **Exit** to go back to the chapter.'] },
        '**Notes** shows more to say about the slide. On a computer, **Presenter window** keeps the notes, the next slide and the clock on your own screen.',
        '**Save as PowerPoint** makes a file you can edit. It needs the internet the first time.'
      ],
      tour: [
        { at: '#/chapter/1', target: 'main a[href="#/c/1/present"]', title: 'Show it as slides', text: 'Present turns this chapter into slides, from a short talk to the full chapter.' }
      ]
    },
    {
      id: 'listen', title: 'Listen to a chapter', summary: 'Read aloud by your device',
      body: [
        { steps: ['Open a chapter, or **High-yield**, and tap **Listen**.', 'Use the player at the bottom to pause, go back a little or skip to the next section.', 'Tap the section name to choose another section.'] },
        'To change the speed, tap **Voice** in the player. The app uses the voice built into your device. **Isabella** is not recorded for this app yet, so the device voice reads instead.',
        { note: 'If there is no Listen button, go online once and open the app again.' }
      ],
      tour: [
        { at: '#/chapter/1', target: 'main [data-listen]', title: 'Listen instead of reading', text: 'Your device reads the chapter aloud, one section at a time.', optional: true }
      ]
    },
    {
      id: 'strategies', title: 'Find a strategy', summary: 'By type or by problem',
      body: [
        { steps: ['Tap **Strategies**.', 'Choose **Think**, **Act** or **Be**, or a problem such as panic or sleep.', 'Tap a strategy to see how to do it and how to explain it to a patient.'] }
      ],
      tour: [
        { quick: true, at: '#/finder', target: 'main a[href="#/technique/c1-break-it-down"]', title: 'Find a strategy', text: 'Filter by type or by problem above, then tap one for the steps and a way to explain it to a patient.' }
      ]
    },
    {
      id: 'cards', title: 'Review with flashcards', summary: 'A few cards a day, spaced for you',
      body: [
        { steps: ['Tap **Cards**, then **All chapters** or one chapter.', 'Answer in your head, then tap **Show answer**.', 'Rate yourself **Again**, **Hard**, **Good** or **Easy**.'] },
        'Cards you find hard come back sooner. You get up to 20 new cards a day.'
      ],
      tour: [
        { quick: true, at: '#/review/all', target: ['#fc .fcard', '#fc', 'main h1'], title: 'Today’s cards', text: 'Answer in your head, tap Show answer, then rate yourself. Cards you find hard come back sooner.' },
        { at: '#/review/all', target: ['#fc .btn[data-act="fc-flip"]', '#fc', 'main h1'], title: 'Check your answer', text: 'The answer opens on the card.', act: 'Tap Show answer.', try: true },
        { at: '#/review/all', target: ['#fc .rate', '#fc', 'main h1'], title: 'Rate how well you knew it', text: 'Again brings the card back soon. Good and Easy save it for later.' }
      ]
    },
    {
      id: 'practice', title: 'Practice the skills yourself', summary: 'Cases, drills and practice sheets',
      body: [
        { list: ['**Case vignettes**: choose the strategy that fits each short case.', '**Thinking error drill**: name the thinking error in a statement.', '**Thought record trainer**, **Activation planner** and **Exposure ladder**: see the method, then fill in your own.', '**Mindfulness practice**: guided timers, starting with a 5-minute breath meditation.'] },
        '**My staying-well plan** can be saved as a PDF, filled in or blank.',
        'They are all in the menu. What you write is saved on this device only.',
        { note: 'Use the sheets for your own learning or made-up cases. Do not enter patient names or other identifying details.' }
      ],
      tour: [
        { at: '#/vignettes', target: 'main a[href="#/vignettes/all"]', title: 'Case vignettes', text: 'Read a short case and choose the strategy that fits best.' },
        { at: '#/errors', target: 'main a[href="#/errors/drill"]', title: 'Name the thinking error', text: 'Learn the list below, then use the drill to practice spotting each one.' },
        { at: '#/practice', target: 'main a[href="#/practice/sitting-meditation"]', title: 'Try it for 5 minutes', text: 'A guided timer takes you through each step.' }
      ]
    },
    {
      id: 'patients', title: 'Explain it to a patient', summary: 'Tagalog points and phrases',
      body: [
        'Open **Tagalog** from the menu for key points and ready phrases for each chapter.',
        'Some practice pages also have a **Patient wording** switch for English or Tagalog.',
        { note: 'The Tagalog is a draft and still needs review. Adjust the words to the patient in front of you.' }
      ],
      tour: [
        { quick: true, at: '#/tagalog', target: 'main a[href="#/tagalog/1"]', title: 'Teach it in Tagalog', text: 'Pick a chapter for key points and phrases you can use with patients. The wording is still a draft.' }
      ]
    }
  ]
};
