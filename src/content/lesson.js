// Layer 1 — Content.
// A self-contained micro-lesson as a typed content model. No SCORM parser; the
// rest of the app references these pieces by id so the tutor can teach, quiz,
// and scaffold against them.

/**
 * @typedef {Object} Problem
 * @property {string} id
 * @property {string} prompt
 * @property {string} answer       - reference answer (not shown until revealed)
 * @property {string[]} hints      - graduated, least → most revealing
 */

export const lesson = {
  id: 'spaced-repetition-101',
  title: 'Spaced Repetition',
  blurb:
    'How spacing your study over time — instead of cramming — builds durable memory.',

  objectives: [
    { id: 'obj-1', text: 'Explain why spacing study over time beats cramming (the spacing effect).' },
    { id: 'obj-2', text: 'Describe how a little forgetting between reviews strengthens memory (desirable difficulty).' },
    { id: 'obj-3', text: 'Apply an expanding-interval schedule, including what to do after a lapse.' },
  ],

  chunks: [
    {
      id: 'chunk-spacing',
      title: 'The spacing effect',
      body:
        'Revisiting material across increasing gaps produces stronger, longer-lasting memory than studying it all at once. ' +
        'Each time you retrieve something after partially forgetting it, you force an effortful reconstruction — and that effort is what reinforces the memory.',
    },
    {
      id: 'chunk-difficulty',
      title: 'Desirable difficulty',
      body:
        'A little forgetting between reviews is a feature, not a bug. Reviewing right before you would have forgotten maximizes how much each review strengthens the memory. ' +
        'Robert Bjork calls this a "desirable difficulty": the struggle to recall is doing the work.',
    },
    {
      id: 'chunk-intervals',
      title: 'Expanding intervals',
      body:
        'Practical schedules expand the gaps over time — for example 1 day → 3 days → 1 week → 1 month. ' +
        'A successful recall pushes the next review further out; a lapse (a blank) pulls it back in so you can rebuild before expanding again.',
    },
  ],

  /** @type {Problem[]} */
  problems: [
    {
      id: 'p1',
      objectives: ['obj-1'],
      prompt:
        'You have 60 minutes of study time before a test in 9 days. Is it better to cram all 60 minutes tonight, or do three 20-minute sessions spread across the 9 days — and why?',
      answer:
        'Three spaced 20-minute sessions. Spacing forces repeated effortful retrieval after partial forgetting, which strengthens long-term retention far more than one massed session (the spacing effect).',
      hints: [
        'Think about what happens to a memory in the days between study sessions.',
        'Which option makes you retrieve the material more than once, each time after some forgetting?',
      ],
    },
    {
      id: 'p2',
      objectives: ['obj-3'],
      prompt:
        'After you successfully recall a flashcard, should its next review interval get shorter, stay the same, or get longer? Why?',
      answer:
        'Longer. A successful recall is evidence the memory is stronger, so you can safely wait longer before reviewing again. Expanding the interval keeps each review near the edge of forgetting, where it does the most good.',
      hints: [
        'A successful recall tells you something about how strong the memory is now.',
        'The goal is to review right before you would forget — so what can success let you do with the gap?',
      ],
    },
    {
      id: 'p3',
      objectives: ['obj-3'],
      prompt:
        'Your schedule is 1 day → 3 days → 1 week → 1 month. You blank on a card at the "1 week" review. What should happen to that card\'s interval?',
      answer:
        'It should shrink — e.g., back to about 1 day. A blank means the interval outran the memory, so you shorten it, rebuild the memory, and only then start expanding the gaps again.',
      hints: [
        'A blank means the gap was too long for that particular memory.',
        'Do you push the next review further out, or pull it closer in?',
      ],
    },
    {
      id: 'p4',
      objectives: ['obj-2'],
      prompt:
        'Why is a little forgetting between reviews actually helpful, rather than something to avoid?',
      answer:
        'Because retrieving after partial forgetting is effortful, and that effort is exactly what strengthens the memory (a "desirable difficulty"). Reviewing while the material is still perfectly fresh adds very little.',
      hints: [
        'Compare an easy review (still fresh) with an effortful one (nearly forgotten) — which strengthens memory more?',
        'Recall the term "desirable difficulty."',
      ],
    },
  ],
};

export default lesson;
