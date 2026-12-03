import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { COURSE_BY_ID } from '../data/courses.js';
import { CONTACTS, PROCEDURES, STUDY_PLAN, routeOf } from '../data/procedures.js';
import { Modal } from './Sheets.jsx';

const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function itemRoute(item) {
  return routeOf(item, COURSE_BY_ID[item.course_id]);
}

export function progressOf(item) {
  const proc = PROCEDURES[itemRoute(item)];
  const done = (item.steps || []).filter((s) => proc.steps.some((p) => p.id === s)).length;
  return { proc, done, total: proc.steps.length, complete: done === proc.steps.length || item.status === 'passed' };
}

// Items that need real work beyond "put it in the study plan"
export function actionItems(items) {
  return items.filter((i) => itemRoute(i) !== 'pppa' || i.needs_approval);
}

function buildPppaEmail(items, settings) {
  const external = items.filter((i) => itemRoute(i) === 'external');
  const doubleGroup = items.filter((i) => i.kind === 'free' && i.course_id && COURSE_BY_ID[i.course_id]?.group);
  const early = items.filter((i) => COURSE_BY_ID[i.course_id]?.year === 2 && i.year === 1 && i.kind !== 'compulsory');
  const activities = items.filter((i) => i.kind === 'activity');
  const otherPending = items.filter((i) => i.needs_approval && !external.includes(i) && !activities.includes(i));
  const name = settings.display_name || '[Your full name]';
  const id = settings.student_number || '[student ID]';

  const qs = [];
  if (external.length) {
    qs.push(`Additional electives from other programmes: I would like to include ${external.map((i) => `"${i.name}" (${i.credits} ECTS)`).join(' and ')} as ${external.length > 1 ? 'additional electives' : 'an additional elective'}. Could you confirm ${external.length > 1 ? 'they are' : 'it is'} eligible (graded out of 30) and not considered too similar to any compulsory or elective PPPA course?`);
  }
  if (doubleGroup.length) {
    const g = doubleGroup.map((i) => {
      const grp = COURSE_BY_ID[i.course_id].group;
      const main = items.find((x) => x.kind === 'choice' && COURSE_BY_ID[x.course_id]?.group === grp);
      return main ? `"${main.name}" (prescribed elective) and "${i.name}" (additional elective)` : `"${i.name}" (additional elective)`;
    });
    qs.push(`Two courses from the same elective group: I would like to take ${g.join('; ')}. Is that possible?`);
  }
  if (early.length) {
    qs.push(`Taking second-year courses early: could I attend and take the exam${early.length > 1 ? 's' : ''} for ${early.map((i) => `"${i.name}"`).join(' and ')} during my first year?`);
  }
  if (activities.length) {
    qs.push(`Other activities (6 ECTS): I plan to cover them with ${activities.map((i) => `${i.name} (${i.credits} ECTS)`).join(' and ')}. Could you confirm these qualify?`);
  }
  if (otherPending.length) {
    qs.push(`I would also like to confirm: ${otherPending.map((i) => `"${i.name}"`).join(', ')}.`);
  }
  if (!qs.length) qs.push('Could you confirm that my planned study plan complies with the PPPA Educational Plan?');

  const body = `Dear PPPA Office,

I am a first-year PPPA student (enrolled 2026/27, student ID ${id}). Before the study plan submission window (2–26 February 2027), I would like to check a few choices:

${qs.map((q, n) => `${n + 1}. ${q}`).join('\n\n')}

Thank you very much for your help.

Kind regards,
${name}`;
  return {
    to: 'pppa@unimi.it',
    subject: 'PPPA 2026/27 – questions before submitting my study plan',
    body,
  };
}

function teacherEmail(item, settings) {
  return {
    subject: `Attending "${item.name}" as a PPPA student`,
    body: `Dear Professor,

I am a first-year student in the Master's in Politics, Philosophy and Public Affairs (PPPA). I would like to include your course "${item.name}" in my study plan as an additional elective.

Could you tell me whether students from other programmes can attend, and whether I could be given access to the course's MyAriel page?

Thank you very much.

Kind regards,
${settings.display_name || '[Your full name]'}${settings.student_number ? `\nStudent ID ${settings.student_number}` : ''}`,
  };
}

const mailto = ({ to = '', subject, body }) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

function EmailCard({ title, hint, email, onSent, sent }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${email.subject}\n\n${email.body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked */ }
  };
  return (
    <div className="email-card">
      <div className="email-head">
        <div>
          <b>{title}</b>
          {hint && <p className="muted small">{hint}</p>}
        </div>
        {sent && <span className="group-badge done">Sent ✓</span>}
      </div>
      <div className="email-meta small">
        {email.to && <span><b>To:</b> {email.to}</span>}
        <span><b>Subject:</b> {email.subject}</span>
      </div>
      <pre className="email-body">{email.body}</pre>
      <div className="email-actions">
        <a className="btn-primary" href={mailto(email)}>✉️ Open in mail app</a>
        <button className="btn-ghost" onClick={copy}>{copied ? 'Copied ✓' : '📋 Copy'}</button>
        {onSent && !sent && <button className="btn-ghost" onClick={onSent}>I sent it ✓</button>}
      </div>
    </div>
  );
}

export function StepList({ item, onToggle, compact }) {
  const { proc } = progressOf(item);
  const done = new Set(item.steps || []);
  return (
    <ol className={`steps ${compact ? 'compact' : ''}`}>
      {proc.steps.map((s) => (
        <li key={s.id} className={done.has(s.id) ? 'done' : ''}>
          <button type="button" className="step-tick" onClick={() => onToggle(item, s.id)} aria-label="Toggle step">
            {done.has(s.id) ? '✓' : ''}
          </button>
          <div>
            <span>{s.text}</span>
            {s.link && <a href={s.link} target="_blank" rel="noreferrer" className="step-link">open ↗</a>}
            {s.tip && <small className="step-tip">💡 {s.tip}</small>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function ApprovalHub({ items, settings, onClose, onToggleStep, onMarkSent, onOpenItem }) {
  const todo = useMemo(() => actionItems(items), [items]);
  const pppaEmail = useMemo(() => buildPppaEmail(items, settings), [items, settings]);
  const external = todo.filter((i) => itemRoute(i) === 'external');
  const pppaSent = external.length > 0 && external.every((i) => (i.steps || []).includes('pppa-ok'));
  const days = Math.ceil((new Date(STUDY_PLAN.opens) - new Date()) / 86400000);
  const [open, setOpen] = useState(todo[0]?.item_id);

  return (
    <Modal onClose={onClose}>
      <div className="hub">
        <div className="hub-head">
          <span className="eyebrow">Approval assistant</span>
          <h2 className="display">How to get everything approved 🧭</h2>
          <p className="muted">
            Study plan window: <b>{fmt(STUDY_PLAN.opens)} – {fmt(STUDY_PLAN.closes)} 2027</b>
            {days > 0 ? ` · opens in ${days} days` : ' · open now!'}
          </p>
        </div>

        <section>
          <h3 className="hub-h">① Send one email to PPPA first</h3>
          <p className="muted small">One email to the PPPA office covers everything, so you don't have to write to many people. It's written from your current plan and updates as you change it.</p>
          <EmailCard
            title="Questions for the PPPA office"
            hint={settings.student_number ? null : 'Tip: add your name and student ID in ⚙️ Settings to fill them in automatically'}
            email={pppaEmail}
            sent={pppaSent}
            onSent={external.length ? () => onMarkSent(external) : null}
          />
        </section>

        <section>
          <h3 className="hub-h">② Your to-dos, course by course</h3>
          {todo.length === 0 && <p className="muted small">Nothing special to request: all your courses are regular PPPA courses 🎉</p>}
          <div className="todo-list">
            {todo.map((it) => {
              const { proc, done, total, complete } = progressOf(it);
              const isOpen = open === it.item_id;
              return (
                <div key={it.item_id} className={`todo ${complete ? 'complete' : ''}`}>
                  <button className="todo-head" onClick={() => setOpen(isOpen ? null : it.item_id)}>
                    <span className="todo-emoji">{proc.emoji}</span>
                    <span className="todo-title">
                      <b>{it.name}</b>
                      <small>{proc.title} · {proc.approver}</small>
                    </span>
                    <span className="todo-count">{complete ? '✓' : `${done}/${total}`}</span>
                  </button>
                  <div className="todo-bar"><motion.div animate={{ width: `${(complete ? 1 : done / total) * 100}%` }} /></div>
                  {isOpen && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="todo-body">
                      <p className="small muted">{proc.summary}</p>
                      {COURSE_BY_ID[it.course_id]?.note && <p className="small note-line">📌 {COURSE_BY_ID[it.course_id].note}</p>}
                      <StepList item={it} onToggle={onToggleStep} />
                      {itemRoute(it) === 'external' && (
                        <EmailCard title="Email to the teacher" hint="Find their address on the course syllabus page" email={teacherEmail(it, settings)} />
                      )}
                      <button className="link-btn" onClick={() => onOpenItem(it)}>Edit course details →</button>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="hub-h">③ Submitting the study plan (2–26 Feb)</h3>
          <ol className="plain-steps">{STUDY_PLAN.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <ul className="tips">{STUDY_PLAN.tips.map((t) => <li key={t}>💡 {t}</li>)}</ul>
        </section>

        <section>
          <h3 className="hub-h">④ Who to ask</h3>
          <div className="contacts">
            {CONTACTS.map((c) => (
              <div key={c.who} className="contact">
                <b>{c.who}</b>
                {c.role && <small>{c.role}</small>}
                <p className="small muted">{c.for}</p>
                {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
                {c.link && <a href={c.link} target="_blank" rel="noreferrer">InformaStudenti ↗</a>}
              </div>
            ))}
          </div>
          <p className="muted small">Based on the PPPA Student Guide 2026–27 and unimi.it. When a rule matters, double-check with pppa@unimi.it.</p>
        </section>
      </div>
    </Modal>
  );
}
