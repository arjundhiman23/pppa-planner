// How to actually get each kind of course/activity approved and credited.
// Sources: PPPA Student Guide 2026–27, PPPA programme description 2026/27 (tutors),
// unimi.it Italian-for-foreigners pages (SLAM test via Sifa). Checked Dec 2026.

export const LINKS = {
  unimia: 'https://unimia.unimi.it',
  informastudenti: 'https://informastudenti.unimi.it',
  pppa: 'https://pppa.cdl.unimi.it',
  syllabi: 'https://www.unimi.it/en/education/degree-programme-courses',
  italian: 'https://www.unimi.it/en/study/language-proficiency/italian-courses-and-tests/students-elective-3-credit-assessment',
  internshipItaly: 'https://www.unimi.it/en/study/traineeships-andwork/traineeships-and-internships/activating-curricular-internship',
  internshipAbroad: 'https://www.unimi.it/en/international/studyabroad/traineeships-abroad/activating-internship-abroad',
};

export const CONTACTS = [
  { who: 'PPPA programme office', email: 'pppa@unimi.it', for: 'Every academic question first: electives from other programmes, credit recognition, study plan doubts' },
  { who: 'Prof. Nicola Riva', role: 'Tutor for internships, workshops & other activities', for: 'Approving an internship before it starts, labs, other-activity credits (write via pppa@unimi.it)' },
  { who: 'Prof. Luca Ciabarri', role: 'Erasmus+ & international mobility tutor', for: 'Erasmus+, 4EU+ courses, learning agreements' },
  { who: 'Profs. Ceron, Floris, Magni', role: 'Academic guidance tutors', for: 'Choosing electives, specialisation path' },
  { who: 'Student Secretariat', link: LINKS.informastudenti, for: 'Admin problems with UNIMIA / study plan submission (InformaStudenti tickets)' },
  { who: 'SLAM Language Centre', link: LINKS.informastudenti, for: 'Italian test & courses (InformaStudenti → "Language Test" category)' },
];

// route → procedure. Every item in the plan maps to one route.
export const PROCEDURES = {
  pppa: {
    title: 'PPPA course',
    emoji: '🏛️',
    approver: 'Approved automatically',
    summary: 'Nothing to request. Just make sure it is in your study plan.',
    steps: [
      { id: 'in-plan', text: 'Included in my study plan on UNIMIA (2–26 Feb 2027)', link: LINKS.unimia },
      { id: 'register', text: 'Registered for the exam session on UNIMIA (fees paid + course evaluation questionnaire done)' },
    ],
  },
  external: {
    title: 'Course from another programme',
    emoji: '🎯',
    approver: 'Student Secretariat if it is in the Political, Economic & Social Sciences faculty, otherwise the PPPA Faculty Board',
    summary: 'Allowed as an additional elective if it ends with a grade out of 30 and does not overlap with a PPPA course.',
    steps: [
      { id: 'syllabus', text: 'Checked the syllabus: graded /30 (not pass/fail), credits, term, language', link: LINKS.syllabi },
      { id: 'overlap', text: 'Checked it doesn’t overlap with a compulsory or elective PPPA course', tip: 'Overlapping courses get the whole study plan rejected' },
      { id: 'teacher', text: 'Emailed the teacher: can I attend + access to the MyAriel page?', tip: 'Places can be limited for students of other programmes' },
      { id: 'pppa-ok', text: 'Asked pppa@unimi.it to confirm it would be approved', tip: 'Use the ready-made email in the Approval assistant' },
      { id: 'in-plan', text: 'Added it to my study plan on UNIMIA (2–26 Feb 2027)', link: LINKS.unimia },
      { id: 'approved', text: 'Study plan approved ✔', tip: 'You can’t sit exams from other programmes before this' },
      { id: 'register', text: 'Registered for the exam' },
    ],
  },
  lab: {
    title: 'Laboratory (other activities)',
    emoji: '🧪',
    approver: 'No prior authorisation needed',
    summary: 'Any UniMi lab counts if it is in the course catalogue, has ≥ 20 teaching hours and ends pass/fail. Usually 3 credits.',
    steps: [
      { id: 'criteria', text: 'Checked: in the UniMi catalogue, ≥ 20 hours, pass/fail', link: LINKS.syllabi },
      { id: 'teacher', text: 'Confirmed registration & attendance arrangements with the teacher' },
      { id: 'in-plan', text: 'Included it in my study plan on UNIMIA', link: LINKS.unimia },
      { id: 'attend', text: 'Attended (attendance is often compulsory)' },
      { id: 'register', text: 'Registered for its final examination; credits are then recorded automatically' },
    ],
  },
  italian: {
    title: 'Italian A2 (SLAM)',
    emoji: '🇮🇹',
    approver: 'SLAM Language Centre',
    summary: '3 credits. Either a valid certificate (≤ 3 years old) or the SLAM entry test, which can only be taken ONCE.',
    steps: [
      { id: 'cert', text: 'Have an A2+ certificate ≤ 3 years old? → upload it on InformaStudenti, "Language Test" category (then skip the rest)', link: LINKS.informastudenti },
      { id: 'prep', text: 'Prepared for the test: one attempt only, and missing the date counts as taking it' },
      { id: 'sifa', text: 'Registered for the February entry test on Sifa (UNIMIA → "Educational activities and other events")', link: LINKS.italian },
      { id: 'test', text: 'Took the entry test → if A2 reached: 3 credits automatically 🎉' },
      { id: 'course', text: 'If not: attending the 60-hour course in Trimester 2 (≥ 75% attendance + online activities)' },
      { id: 'final', text: 'Sat the end-of-course test in the FIRST available session' },
    ],
  },
  internship: {
    title: 'Curricular internship',
    emoji: '💼',
    approver: 'PPPA internship tutor (before it starts) + COSP agreement',
    summary: '75 hours = 3 credits, 150 hours = 6 credits. Must be approved BEFORE starting.',
    steps: [
      { id: 'find', text: 'Found a host (COSP noticeboard or contacted them myself)' },
      { id: 'tutor', text: 'Got approval from the PPPA internship tutor before starting' },
      { id: 'agreement', text: 'Host signed the agreement with COSP', link: LINKS.internshipItaly },
      { id: 'done', text: 'Completed the hours' },
      { id: 'questionnaire', text: 'Me + host tutor filled in the final questionnaires (email on the last day)' },
      { id: 'form', text: 'Filled in the online credits recognition form' },
      { id: 'email', text: 'Emailed the receipt + documents to pppa@unimi.it, subject "Documents for credit recognition"' },
    ],
  },
  recognition: {
    title: 'Work, summer school or certificate',
    emoji: '📜',
    approver: 'PPPA office (credits recognition form)',
    summary: 'Work: 75h = 3 cr, 150h = 6 cr, relevant & done while enrolled. Schools: ≥ 20 class hours per 3 cr. ICDL: 2 modules per 3 cr.',
    steps: [
      { id: 'eligible', text: 'Checked it meets the hours rule and happened while enrolled in PPPA' },
      { id: 'docs', text: 'Got the proof: contract / attendance certificate / ICDL certificates' },
      { id: 'form', text: 'Filled in the online credits recognition form' },
      { id: 'email', text: 'Emailed the receipt + proof to pppa@unimi.it, subject "Documents for credit recognition"' },
    ],
  },
};

export const ACTIVITY_ROUTES = [
  ['lab', '🧪 Laboratory'],
  ['italian', '🇮🇹 Italian language'],
  ['internship', '💼 Internship'],
  ['recognition', '📜 Work / summer school / certificate'],
];

export function routeOf(item, course) {
  if (item.route && PROCEDURES[item.route]) return item.route;
  if (course?.route) return course.route;
  if (item.kind === 'free') return item.course_id && !course?.route ? 'pppa' : 'external';
  if (item.kind === 'activity') return 'recognition';
  return 'pppa';
}

export const STUDY_PLAN = {
  opens: '2027-02-02',
  closes: '2027-02-26',
  steps: [
    'Log in to UNIMIA → Study plan section, between 2 and 26 February 2027',
    'Compulsory courses and labs are already there: check them',
    'Add one PPPA elective from each of the 4 groups',
    'Add 12 credits of additional electives (other PPPA electives or courses from other programmes, graded /30)',
    'Add 6 credits of other activities (labs, Italian, internship…)',
    'Submit. Plans with only Political, Economic & Social Sciences courses are approved by the Student Secretariat; anything from another faculty goes to the PPPA Faculty Board',
  ],
  tips: [
    'You can change it once a year in the next window, or outside it for a small fee if needed to graduate.',
    'You can sit the exam for a new elective first and change the plan afterwards.',
    'Going over 120 credits (e.g. 9 + 6 instead of 6 + 6) is fine: the plan is still approved.',
  ],
};
