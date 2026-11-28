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
  { id: 't1', day: 2, start: '10:30', table: 'Table 4', near: 'near Room 111', people: 3,
    question: 'Why do we reach for small comforts when we feel stressed?', theme: 'emotion' },
  { id: 't2', day: 2, start: '15:45', table: 'Table 2', near: 'by the poster hall', people: 2,
    question: 'Should an AI ever tell you how you feel?', theme: 'ai' },
];

export const leftForYou = [
  { id: 'l1', talkId: 222785, from: 'someone in accessibility research',
    note: 'This changed how I think about naming feelings. Thought you might like it.' },
];

// Demo clock: the prototype pretends it is Day 2, 09:40 at CHI.
export const demoNow = { day: 2, time: '09:40' };
