// PPPA (Politics, Philosophy and Public Affairs) — University of Milan
// Educational plan for students enrolled in 2026–27.
// Credits from the official programme description (manifesto); groups from the PPPA Student Guide 2026–27.
// Terms are NOT published in the guide, so every course starts unscheduled and she places it herself.

export const CATEGORIES = {
  politics: { label: 'Politics & Institutions', emoji: '🏛️', color: '#a78bfa' },
  philosophy: { label: 'Philosophy & Ethics', emoji: '🧠', color: '#f0abfc' },
  economics: { label: 'Economics & Society', emoji: '💰', color: '#fde047' },
  rights: { label: 'Rights & Law', emoji: '⚖️', color: '#93c5fd' },
  diversity: { label: 'Migration, Gender & Diversity', emoji: '🌍', color: '#86efac' },
  skills: { label: 'Skills, Labs & Activities', emoji: '🛠️', color: '#fdba74' },
  thesis: { label: 'Thesis', emoji: '🎓', color: '#fef9c3' },
};

// kind: compulsory | lab | choice | thesis
export const COURSES = [
  // ── Year 1 compulsory ─────────────────────────────
  { id: 'conflicts', name: 'Conflicts, Political Arrangements and Legitimacy', credits: 9, year: 1, kind: 'compulsory', category: 'politics' },
  { id: 'ethical-theory', name: 'Ethical Theory and Hard Choices', credits: 6, year: 1, kind: 'compulsory', category: 'philosophy' },
  { id: 'political-order', name: 'Political Order, Violence and Institutions', credits: 9, year: 1, kind: 'compulsory', category: 'politics' },
  { id: 'rationality', name: 'Rationality, Rules and Institutions', credits: 9, year: 1, kind: 'compulsory', category: 'economics' },
  { id: 'western-tradition', name: 'The Western Tradition: Moral and Political Values', credits: 12, year: 1, kind: 'compulsory', category: 'philosophy', note: 'Two teaching units, two separate exams' },
  { id: 'critical-thinking', name: 'Critical Thinking and Argumentation', credits: 3, year: 1, kind: 'lab', category: 'skills', note: 'Compulsory laboratory' },
  { id: 'empirical-research', name: 'Empirical Research in Political Sciences', credits: 3, year: 1, kind: 'lab', category: 'skills', note: 'Compulsory laboratory' },

  // ── Year 1 electives ──────────────────────────────
  { id: 'economy-society', name: 'Economy and Society: Past, Present and Perspectives', credits: 6, year: 1, kind: 'choice', group: 'y1a', category: 'economics' },
  { id: 'labor-market', name: 'Labor Market and Inequalities', credits: 6, year: 1, kind: 'choice', group: 'y1a', category: 'economics' },
  { id: 'liberal-rights', name: 'Liberal Rights and Social Justice', credits: 6, year: 1, kind: 'choice', group: 'y1a', category: 'rights' },

  { id: 'gender-theory', name: 'Gender Theory and Social Issues', credits: 6, year: 1, kind: 'choice', group: 'y1b', category: 'diversity' },
  { id: 'migrations', name: 'Migrations and Cultural Diversity', credits: 6, year: 1, kind: 'choice', group: 'y1b', category: 'diversity' },
  { id: 'mobility', name: 'The Politics of Mobility, Displacement and Asylum', credits: 6, year: 1, kind: 'choice', group: 'y1b', category: 'diversity' },

  // ── Year 2 compulsory ─────────────────────────────
  { id: 'non-discrimination', name: 'Differences and Non-Discrimination: Rights in Action', credits: 6, year: 2, kind: 'compulsory', category: 'rights' },
  { id: 'welfare-state', name: 'The Welfare State and Social Innovation', credits: 6, year: 2, kind: 'compulsory', category: 'economics' },

  // ── Year 2 electives ──────────────────────────────
  { id: 'climate', name: 'Climate Change: Ethics and Politics', credits: 6, year: 2, kind: 'choice', group: 'y2a', category: 'philosophy' },
  { id: 'bioethics', name: 'Frontiers in Bioethics', credits: 6, year: 2, kind: 'choice', group: 'y2a', category: 'philosophy' },
  { id: 'neuroethics', name: 'Neuroethics and Human Enhancement', credits: 6, year: 2, kind: 'choice', group: 'y2a', category: 'philosophy' },
  { id: 'reasoning-data', name: 'Reasoning with Data', credits: 6, year: 2, kind: 'choice', group: 'y2a', category: 'skills' },

  { id: 'dirty-hands', name: 'Dirty-Hands Politics: Theories and Practices', credits: 6, year: 2, kind: 'choice', group: 'y2b', category: 'politics' },
  { id: 'global-democracy', name: 'Global Challenges to Democracy', credits: 6, year: 2, kind: 'choice', group: 'y2b', category: 'politics' },
  { id: 'justice-intl', name: 'Justice and International Affairs', credits: 6, year: 2, kind: 'choice', group: 'y2b', category: 'politics' },

  // ── Thesis ────────────────────────────────────────
  { id: 'thesis', name: "Final Exam — Master's Thesis", credits: 15, year: 2, kind: 'thesis', category: 'thesis', note: 'Min. 12,000 words, defended on campus' },
];

export const GROUPS = {
  y1a: { label: 'Year 1 · Pick one', theme: 'Economy, Labour & Justice', year: 1 },
  y1b: { label: 'Year 1 · Pick one', theme: 'Gender, Migration & Mobility', year: 1 },
  y2a: { label: 'Year 2 · Pick one', theme: 'Applied Ethics & Data', year: 2 },
  y2b: { label: 'Year 2 · Pick one', theme: 'Democracy & Global Justice', year: 2 },
};

// Templates for things she adds herself
export const CUSTOM_TYPES = {
  free: { label: 'Free elective', hint: 'Any course graded /30 — 12 credits needed', defaultCredits: 6 },
  activity: { label: 'Other activity', hint: 'Internship, language, lab, summer school — 6 credits needed', defaultCredits: 3 },
};

export const TERMS = [
  { id: 1, label: 'Trimester 1', dates: '14 Sep – 4 Dec' },
  { id: 2, label: 'Trimester 2', dates: '11 Jan – 25 Mar' },
  { id: 3, label: 'Trimester 3', dates: '5 Apr – 18 Jun' },
];

// Courses from other programmes she is already considering (from her research).
// kind 'free' = counts toward the 12 additional-elective credits; 'activity' = toward the 6 other-activity credits.
export const EXTRAS = [
  { id: 'phil-cog-neuro', name: 'Philosophy of Cognitive Neuroscience', credits: 6, kind: 'free', route: 'external', category: 'philosophy', term: 2, needs_approval: true,
    note: 'Human-Centered AI programme · graded /30 · 2nd semester · needs PPPA approval as an additional elective' },
  { id: 'italian-a2', name: 'Italian Language A2 (SLAM)', credits: 3, kind: 'activity', route: 'italian', category: 'skills', term: 2,
    note: 'Entry test can only be taken ONCE. If not passed: 60h course in T2, 75% attendance' },
  { id: 'art-crime-lab', name: 'Art, Culture and Organized Crime (lab)', credits: 3, kind: 'activity', route: 'lab', category: 'diversity', term: 2,
    note: 'Laboratory · 20h · in Italian · pass/fail · compulsory attendance' },
  { id: 'visual-sociology', name: 'Visual Sociology Lab', credits: 3, kind: 'activity', route: 'lab', category: 'diversity', needs_approval: true,
    note: 'Not confirmed for 2026/27 yet — check hours, ECTS and pass/fail before counting it' },
];

export const KEY_DATES = [
  { date: '2027-01-11', label: 'Trimester 2 starts' },
  { date: '2027-02-02', end: '2027-02-26', label: 'Study plan submission on UNIMIA', hint: 'Needed before exams from other programmes' },
  { date: '2027-02-28', label: 'Last chance for the Italian SLAM entry test', hint: 'Tests run Oct – Feb, one attempt only' },
  { date: '2027-04-05', label: 'Trimester 3 starts' },
  { date: '2027-06-18', label: 'Year 1 classes end' },
];

export const STATUSES = {
  planned: { label: 'Planned', emoji: '📝' },
  attending: { label: 'Attending', emoji: '📚' },
  passed: { label: 'Passed', emoji: '✅' },
};

export const COURSE_BY_ID = Object.fromEntries([...COURSES, ...EXTRAS].map((c) => [c.id, c]));

// Items that every plan must contain
export const REQUIRED_IDS = COURSES.filter((c) => c.kind !== 'choice').map((c) => c.id);
