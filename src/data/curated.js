// Curated content for the prototype.
// - angles: "A new angle" picks per interest theme. Talk IDs are real CHI 2026 programme IDs;
//   the shared thread and bridge sentence are AI-assisted editorial curation.
// - tables, leftForYou: DEMO social content. In the prototype these stand in for what other
//   attendees would create; nothing here is a real person.

export const angles = {
  emotion: [
    { id: 222948, thread: 'Impulse', field: 'Responsible AI',
      bridge: 'The same "just one more" moment you study, but with a shopping cart instead of a fridge.' },
    { id: 229971, thread: 'Ritual', field: 'Virtual reality',
      bridge: 'A small action that marks "I am switching now", like the snack that tells you work is over.' },
    { id: 230123, thread: 'Listening to the body', field: 'Robots',
      bridge: 'What if a robot showed its inner signals the way hunger and stress show up in us?' },
    { id: 223164, thread: 'Shame', field: 'Reproductive health',
      bridge: 'How to design for something people find hard to talk about. Emotional eating has the same problem.' },
    { id: 222942, thread: 'Coping', field: 'AI & learning',
      bridge: 'You look at coping through food. This looks at coping through making things with AI.' },
    { id: 221839, thread: 'Stress at work', field: 'Dark sides of AI',
      bridge: 'Coping at work from the other side: when technology is the stressor, not the support.' },
  ],
};

export const tables = [
  { id: 't1', day: 2, start: '10:30', table: 'Table 4', near: 'near Room 111', people: 3, theme: 'emotion',
    question: 'Why do we reach for small comforts when we feel stressed?' },
  { id: 't2', day: 2, start: '10:30', table: 'Table 6', near: 'by the poster hall', people: 2, theme: 'access',
    question: 'What is one access need you only noticed once someone told you?' },
  { id: 't3', day: 2, start: '15:45', table: 'Table 2', near: 'by the poster hall', people: 4, theme: 'ai',
    question: 'Should an AI ever tell you how you feel?' },
  { id: 't4', day: 2, start: '15:45', table: 'Table 9', near: 'near Room 124', people: 2, theme: 'methods',
    question: 'What was the strangest prototype you ever made, and what did it teach you?' },
  { id: 't5', day: 3, start: '10:30', table: 'Table 3', near: 'near the Banquet Hall', people: 3, theme: 'learning',
    question: 'What did you learn this year that changed how you teach?' },
  { id: 't6', day: 3, start: '10:30', table: 'Table 5', near: 'near Room 112', people: 2, theme: 'xr',
    question: 'When did a virtual body ever feel like yours?' },
  { id: 't7', day: 3, start: '15:45', table: 'Table 1', near: 'by the coffee station', people: 3, theme: 'social',
    question: 'Which online community taught you the most, and why?' },
  { id: 't8', day: 3, start: '15:45', table: 'Table 8', near: 'near Room 121', people: 2, theme: 'health',
    question: 'What does "care" look like in the systems you build?' },
];

export const leftForYou = [
  { id: 'l1', talkId: 222785, from: 'someone in accessibility research',
    note: 'This changed how I think about naming feelings. Thought you might like it.' },
];

// Demo clock: the prototype pretends it is Day 2, 09:40 at CHI.
export const demoNow = { day: 2, time: '09:40' };

// DEMO thoughts left by other attendees under a talk (keyed by talk ID).
export const thoughts = {
  222786: [
    { id: 'th1', text: 'Is "reflection to action" always good? Sometimes noticing is enough.', meToo: 3 },
    { id: 'th2', text: 'Would this work for food habits, not just thoughts?', meToo: 1 },
  ],
  222948: [
    { id: 'th3', text: 'Nudging against impulse feels close to dark patterns in reverse. Where is the line?', meToo: 2 },
  ],
  222785: [
    { id: 'th4', text: 'Songwriting as a daily check-in. I want to try this with my students.', meToo: 4 },
  ],
};

// People you can leave a talk for, described only by research area (no identities).
export const leaveTargets = ['Accessibility', 'AI & creativity', 'Health & care', 'XR & the body', 'Social & community', 'Learning & education', 'Design methods', 'Emotion & wellbeing'];
