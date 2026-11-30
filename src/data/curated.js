// Curated content for the prototype.
// - angles: "A new angle" picks per interest theme. Talk IDs are real CHI 2026 programme IDs;
//   the shared thread and bridge sentence are AI-assisted editorial curation.
// - tables, leftForYou: DEMO social content. In the prototype these stand in for what other
//   attendees would create; nothing here is a real person.

export const angles = {
  emotion: [
    { id: 222948, to: 'ai', thread: 'Impulse', field: 'Responsible AI',
      bridge: 'The same "just one more" moment you study, but with a shopping cart instead of a fridge.' },
    { id: 229971, to: 'xr', thread: 'Ritual', field: 'Virtual reality',
      bridge: 'A small action that marks "I am switching now", like the snack that tells you work is over.' },
    { id: 230123, to: 'xr', thread: 'Listening to the body', field: 'Robots',
      bridge: 'What if a robot showed its inner signals the way hunger and stress show up in us?' },
    { id: 223164, to: 'health', thread: 'Shame', field: 'Reproductive health',
      bridge: 'How to design for something people find hard to talk about. Emotional eating has the same problem.' },
    { id: 222942, to: 'learning', thread: 'Coping', field: 'AI & learning',
      bridge: 'You look at coping through food. This looks at coping through making things with AI.' },
    { id: 221839, to: 'ai', thread: 'Stress at work', field: 'Dark sides of AI',
      bridge: 'Coping at work from the other side: when technology is the stressor, not the support.' },
  ],
  ai: [
    { id: 223046, to: 'methods', thread: 'Who owns the craft', field: 'Community practices',
      bridge: 'The question you ask of AI and art, asked of a laser cutter and a centuries-old Palestinian embroidery tradition.' },
    { id: 223105, to: 'methods', thread: 'Meaning from chance', field: 'Heritage & speculation',
      bridge: 'Tarot readers have always made meaning from randomness. What changes when the cards come from an AI?' },
    { id: 222864, to: 'methods', thread: 'Non-human collaborators', field: 'More-than-human design',
      bridge: 'You design with a machine collaborator. This hands the controller to a living plant.' },
    { id: 230115, to: 'learning', thread: 'Craft', field: 'Design education',
      bridge: 'What "good work" means when AI does part of the making, drawn from craft traditions.' },
  ],
  access: [
    { id: 229642, to: 'social', thread: 'Who gets understood', field: 'Voice & language',
      bridge: 'Being misheard by a machine is an access barrier too, even when no disability is involved.' },
    { id: 222005, to: 'health', thread: 'Hidden effort', field: 'Families & work',
      bridge: 'Access work asks who carries invisible effort. This measures it in parents leading emergency teams.' },
    { id: 221898, to: 'ai', thread: 'Waiting', field: 'AI & timing',
      bridge: 'Waiting without knowing how long is its own barrier. This tests what a simple time cue changes.' },
    { id: 223031, to: 'emotion', thread: 'Other ways of sensing', field: 'Interoception',
      bridge: 'You design for different senses. This one listens to a sense most of us ignore, and feel shy about: the gut.' },
  ],
  health: [
    { id: 221840, to: 'ai', thread: 'Care without cure', field: 'Conversational AI',
      bridge: 'Chaplains support people outside the clinic. What could a care chatbot learn from them?' },
    { id: 222621, to: 'social', thread: 'Watching as caring', field: 'Children & families',
      bridge: 'Monitoring a patient and monitoring a baby share one tension: care that can feel like surveillance.' },
    { id: 221861, to: 'methods', thread: 'Wellbeing without words', field: 'Animals & nature',
      bridge: 'Caring for someone who cannot say how they feel. Here, the patients are zoo bears.' },
    { id: 222790, to: 'social', thread: 'Care in community', field: 'Civic governance',
      bridge: 'Care outside any institution: how residents of a flooded town quietly look after their place and each other.' },
  ],
  xr: [
    { id: 222455, to: 'emotion', thread: 'Touch at a distance', field: 'Emotion & relationships',
      bridge: 'You build presence in virtual space. Couples here build it with a private language of vibrations.' },
    { id: 229854, to: 'learning', thread: 'Being in the moment', field: 'Memory & cognition',
      bridge: 'Does taking a photo pull you out of the moment? The same question as being "present" in VR.' },
    { id: 230220, to: 'ai', thread: 'Presence', field: 'Robots & nature',
      bridge: 'What makes something feel there with you, tested with a companion robot on a forest walk.' },
    { id: 225698, to: 'health', thread: 'Being in your body', field: 'Sound & wellbeing',
      bridge: 'Immersion without a headset: sound that brings your attention back into your running body.' },
  ],
  social: [
    { id: 229648, to: 'methods', thread: 'Making together', field: 'Data physicalisation',
      bridge: 'Online communities gather around a shared feed. This one gathers around beads and a loom.' },
    { id: 223469, to: 'learning', thread: 'Slow attention', field: 'Child–computer interaction',
      bridge: 'The opposite of the endless scroll: children learning to notice slowly in a food garden.' },
    { id: 230146, to: 'methods', thread: 'Strangers in conversation', field: 'Museums',
      bridge: 'How a physical space invites strangers to talk. Lessons for any platform that wants dialogue.' },
    { id: 229884, to: 'learning', thread: 'Keeping a culture alive', field: 'Language & families',
      bridge: 'Communities last through small daily rituals. Here, a family game that keeps a heritage language alive.' },
  ],
  learning: [
    { id: 223519, to: 'methods', thread: 'Making skill visible', field: 'Visualisation',
      bridge: 'Teaching depends on showing what experts feel. Here, the expressive touch of a pianist, made visible.' },
    { id: 222602, to: 'xr', thread: 'Learning from yourself', field: 'VR exergames',
      bridge: 'Learners copying a better version of themselves, tried out in VR fitness games.' },
    { id: 223532, to: 'health', thread: 'Noticing your mistakes', field: 'Neurostimulation',
      bridge: 'Self-monitoring sits at the heart of learning. This takes it somewhere unusual: the brain itself.' },
    { id: 229706, to: 'xr', thread: 'Memory', field: 'XR & AI',
      bridge: 'An ancient memory technique rebuilt in VR with AI. Worth a look before your next study tool.' },
  ],
  methods: [
    { id: 222793, to: 'ai', thread: 'Designing with failure', field: 'Living with robots',
      bridge: 'Speculative work often embraces imperfection. Roboticists are arriving at the same place.' },
    { id: 230029, to: 'ai', thread: 'Productive surprise', field: 'AI evaluation',
      bridge: 'Breaking assumptions on purpose: personas built to be unexpected, so AI is tested on more than averages.' },
    { id: 230135, to: 'ai', thread: 'Fieldwork in odd places', field: 'Industrial AI',
      bridge: 'How trust in an AI system grew on a food factory floor, without anyone understanding the model.' },
    { id: 230215, to: 'xr', thread: 'Rediscovering a sense', field: 'Interactive demos',
      bridge: 'An incense game that slows people down to notice smell. A design probe in all but name.' },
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
  { id: 'l-emotion', theme: 'emotion', talkId: 222785, from: 'someone in accessibility research',
    note: 'This changed how I think about naming feelings. Thought you might like it.' },
  { id: 'l-ai', theme: 'ai', talkId: 230175, from: 'someone in design methods',
    note: 'A payphone that lets you talk to another version of yourself. Strange and moving.' },
  { id: 'l-access', theme: 'access', talkId: 223398, from: 'someone in AI & creativity',
    note: 'Captions for the music, not just the words. I did not know this was missing.' },
  { id: 'l-health', theme: 'health', talkId: 229910, from: 'someone in emotion & wellbeing',
    note: 'Quiet, careful work about care at the end of life. Stayed with me all day.' },
  { id: 'l-xr', theme: 'xr', talkId: 230260, from: 'someone in design methods',
    note: 'A haptic glove inspired by a mole’s nose. Go and try it at the demos.' },
  { id: 'l-social', theme: 'social', talkId: 223289, from: 'someone in health & care',
    note: 'Memes as care. Made me rethink what support online can look like.' },
  { id: 'l-learning', theme: 'learning', talkId: 222625, from: 'someone in AI & creativity',
    note: 'AI that helps teens learn music without doing it for them.' },
  { id: 'l-methods', theme: 'methods', talkId: 229512, from: 'someone in social & community',
    note: 'A method you could try on yourself this week. Playful and honest.' },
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

// DEMO notes pinned on the Board by other (fictional) attendees.
export const boardNotes = [
  { id: 'n1', theme: 'access', who: 'First-time attendee', text: 'Mapping how blind gamers share tips in Discord. Not sure if "community" is the right word for what I see.', asks: ['Feedback', 'People working on this'], where: 'Usually at the side tables' },
  { id: 'n2', theme: 'emotion', who: 'PhD student, first CHI', text: 'Studying why people journal at night and quit after a week. Looking for anyone who has studied abandonment.', asks: ['Talks I should see', 'People working on this'], where: 'Poster, Tuesday afternoon' },
  { id: 'n3', theme: 'methods', who: 'Designer from industry', text: 'Can a design fiction be "wrong"? Collecting examples of speculative work that aged badly.', asks: ['Feedback'], where: '' },
  { id: 'n4', theme: 'ai', who: 'Master’s student', text: 'Building a writing tool that refuses to write for you. Is that annoying or helpful?', asks: ['Feedback', 'Talks I should see'], where: 'Demo hall, Wednesday' },
  { id: 'n5', theme: 'health', who: 'Nurse turned researcher', text: 'Night-shift nurses use group chats as informal handover. Who else looks at "unofficial" tools in care?', asks: ['People working on this'], where: '' },
  { id: 'n6', theme: 'learning', who: 'Teacher, first CHI', text: 'My students use AI to argue with, not to answer. Would love to compare notes.', asks: ['People working on this', 'Talks I should see'], where: 'Near the coffee station most breaks' },
  { id: 'n7', theme: 'xr', who: 'First-time attendee', text: 'Testing whether VR makes long-distance grandparents feel closer, or just more tired.', asks: ['Feedback'], where: '' },
  { id: 'n8', theme: 'social', who: 'Undergraduate researcher', text: 'How do small Mastodon servers decide what is off-topic? Interviewing moderators.', asks: ['Talks I should see'], where: 'Poster, Thursday morning' },
];

// DEMO replies that "arrive" after you pin your own note, so the loop can be seen in the prototype.
export const demoReplies = [
  { kind: 'pick', talkId: 223105, from: 'someone in design methods', note: 'Different topic, same question about meaning. Thought of you.' },
  { kind: 'talk', from: 'someone in health & care', note: 'I would talk about this at a side table.' },
];

// DEMO author tables: authors choose to host a small table. Seats go to first-time attendees first,
// then by lottery if more people ask than there are seats. No public contact details, no messages.
export const authorTables = [
  { id: 'a1', talkId: 222786, day: 3, start: '10:30', seats: 4, asked: 7, near: 'near Room 124' },
  { id: 'a2', talkId: 223105, day: 3, start: '15:45', seats: 4, asked: 3, near: 'near Room 121' },
  { id: 'a3', talkId: 222948, day: 2, start: '15:45', seats: 5, asked: 9, near: 'by the poster hall' },
  { id: 'a4', talkId: 229657, day: 2, start: '15:45', seats: 4, asked: 2, near: 'by the demo area' },
  { id: 'a5', talkId: 221840, day: 4, start: '10:30', seats: 4, asked: 5, near: 'near the Banquet Hall' },
];

// DEMO notes an author posts after their table, for people who could not get a seat.
export const tableNotes = {
  a1: ['Noticing a pattern is already an intervention; not every reflection needs an action plan.',
       'Small, low-effort prompts kept people engaged longer than detailed journaling.',
       'Recommended next: Moments That Matter, on just-in-time support for eating.'],
  a3: ['Friction can be kind: one extra tap before buying cut regret without killing joy.',
       'Live commerce borrows urgency tricks from games; counter-design needs the same craft.',
       'Open question from the table: who decides what counts as a rational purchase?'],
};
