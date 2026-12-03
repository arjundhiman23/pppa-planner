import { COURSES, GROUPS } from '../data/courses.js';

const sum = (list) => list.reduce((s, i) => s + (Number(i.credits) || 0), 0);

export function yearStats(items, year) {
  const inYear = items.filter((i) => i.year === year);
  return {
    planned: sum(inYear),
    passed: sum(inYear.filter((i) => i.status === 'passed')),
    attending: sum(inYear.filter((i) => i.status === 'attending')),
  };
}

export function termStats(items, year, term) {
  const list = items.filter((i) => i.year === year && (i.term ?? 0) === term);
  return { credits: sum(list), count: list.length };
}

// Weighted average of graded courses (labs, activities and thesis are pass/fail)
export function average(items) {
  const graded = items.filter((i) => i.status === 'passed' && i.grade && !['lab', 'activity', 'thesis'].includes(i.kind));
  const c = sum(graded);
  if (!c) return null;
  return graded.reduce((s, i) => s + i.grade * i.credits, 0) / c;
}

export function checklist(items) {
  const has = (id) => items.find((i) => i.item_id === id);
  const compulsory = COURSES.filter((c) => c.kind === 'compulsory' || c.kind === 'lab');
  const compulsoryPassed = compulsory.filter((c) => has(c.id)?.status === 'passed').length;

  const groupRows = Object.entries(GROUPS).map(([gid, g]) => {
    const pick = items.find((i) => i.kind === 'choice' && COURSES.find((c) => c.id === i.course_id)?.group === gid);
    return { id: gid, label: `${g.theme}`, sub: g.label, done: Boolean(pick), detail: pick ? pick.name : 'Choose one' };
  });

  const free = sum(items.filter((i) => i.kind === 'free'));
  const activity = sum(items.filter((i) => i.kind === 'activity'));
  const pending = items.filter((i) => i.needs_approval).length;
  const total = sum(items);
  const thesis = has('thesis');

  return [
    { id: 'core', label: 'Compulsory courses & labs', done: compulsoryPassed === compulsory.length, detail: `${compulsoryPassed} / ${compulsory.length} passed`, always: true },
    ...groupRows,
    { id: 'free', label: 'Free electives', done: free >= 12, detail: `${free} / 12 credits` },
    { id: 'activity', label: 'Other activities', done: activity >= 6, detail: activity > 6 ? `${activity} planned · only 6 count` : `${activity} / 6 credits` },
    { id: 'approvals', label: 'Approvals confirmed', done: pending === 0, detail: pending ? `${pending} waiting ⏳` : 'All clear' },
    { id: 'thesis', label: "Master's thesis", done: thesis?.status === 'passed', detail: thesis?.status === 'passed' ? 'Graduated! 🎓' : '15 credits' },
    { id: 'total', label: 'Total for graduation', done: total >= 120, detail: `${total} / 120 planned` },
  ];
}
