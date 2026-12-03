import { useState } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES, COURSE_BY_ID, CUSTOM_TYPES, STATUSES, TERMS } from '../data/courses.js';
import { ACTIVITY_ROUTES, PROCEDURES } from '../data/procedures.js';
import { StepList, itemRoute } from './ApprovalHub.jsx';

export function Modal({ onClose, children, title }) {
  return (
    <motion.div className="modal-back" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        className="glass modal"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      >
        <button className="modal-x" onClick={onClose} aria-label="Close">✕</button>
        {title && <h2 className="display modal-title">{title}</h2>}
        {children}
      </motion.div>
    </motion.div>
  );
}

function Seg({ value, options, onChange }) {
  return (
    <div className="seg">
      {options.map(([v, l]) => (
        <button type="button" key={String(v)} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {value === v && <motion.span layoutId={`seg-${options.map((o) => o[0]).join()}`} className="seg-glow" />}
          <span>{l}</span>
        </button>
      ))}
    </div>
  );
}

export function CourseSheet({ item, onClose, onSave, onRemove }) {
  const [d, setD] = useState(item);
  const set = (patch) => setD((x) => ({ ...x, ...patch }));
  const custom = !item.course_id;
  const note = COURSE_BY_ID[item.course_id]?.note;
  const removable = ['choice', 'free', 'activity'].includes(item.kind);
  const graded = !['lab', 'activity', 'thesis'].includes(d.kind);

  return (
    <Modal onClose={onClose} title={custom ? 'Edit your course' : null}>
      {custom ? (
        <label className="field"><span>Name</span><input value={d.name} onChange={(e) => set({ name: e.target.value })} /></label>
      ) : (
        <h2 className="display modal-title">{d.name}</h2>
      )}
      <p className="muted small">
        {CATEGORIES[d.category]?.emoji} {CATEGORIES[d.category]?.label} · {d.credits} credits{note ? ` · ${note}` : ''}
      </p>

      {custom && (
        <div className="row2">
          <label className="field"><span>Credits</span>
            <input type="number" min="1" max="30" value={d.credits} onChange={(e) => set({ credits: Number(e.target.value) })} />
          </label>
          <label className="field"><span>Category</span>
            <select value={d.category} onChange={(e) => set({ category: e.target.value })}>
              {Object.entries(CATEGORIES).filter(([k]) => k !== 'thesis').map(([k, c]) => <option key={k} value={k}>{c.emoji} {c.label}</option>)}
            </select>
          </label>
        </div>
      )}

      <div className="field"><span>Academic year</span>
        <Seg value={d.year} onChange={(v) => set({ year: v })} options={[[1, 'Year 1 · 26/27'], [2, 'Year 2 · 27/28']]} />
      </div>
      <div className="field"><span>Trimester</span>
        <Seg value={d.term ?? null} onChange={(v) => set({ term: v })} options={[[null, 'Not yet'], ...TERMS.map((t) => [t.id, `T${t.id}`])]} />
      </div>
      <div className="field"><span>Status</span>
        <Seg value={d.status} onChange={(v) => set({ status: v })} options={Object.entries(STATUSES).map(([k, s]) => [k, `${s.emoji} ${s.label}`])} />
      </div>

      {itemRoute(d) !== 'pppa' && (
        <div className="field">
          <span>{PROCEDURES[itemRoute(d)].emoji} How to get it approved · <i>{PROCEDURES[itemRoute(d)].approver}</i></span>
          <StepList compact item={d} onToggle={(_it, sid) => set({ steps: (d.steps || []).includes(sid) ? d.steps.filter((x) => x !== sid) : [...(d.steps || []), sid] })} />
        </div>
      )}

      <label className="check approve-toggle">
        <input type="checkbox" checked={Boolean(d.needs_approval)} onChange={(e) => set({ needs_approval: e.target.checked })} />
        ⏳ Still waiting for approval / confirmation
      </label>

      {d.status === 'passed' && graded && (
        <motion.div className="field" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
          <span>Grade <b className="grade-big">{d.grade || '—'}{d.laude ? ' e lode' : ''}</b></span>
          <input type="range" min="18" max="30" value={d.grade || 27} onChange={(e) => set({ grade: Number(e.target.value), laude: Number(e.target.value) === 30 ? d.laude : false })} />
          {d.grade === 30 && (
            <label className="check"><input type="checkbox" checked={d.laude} onChange={(e) => set({ laude: e.target.checked })} /> cum laude ✨</label>
          )}
        </motion.div>
      )}

      <label className="field"><span>Notes</span>
        <textarea rows="2" value={d.notes || ''} onChange={(e) => set({ notes: e.target.value })} placeholder="Emailed PPPA on…, lecturer said…, exam date…" />
      </label>

      <div className="modal-actions">
        {removable && <button className="btn-danger" onClick={() => onRemove(item)}>Remove</button>}
        <button className="btn-primary" onClick={() => onSave({ ...d, grade: d.status === 'passed' && graded ? (d.grade || 27) : null })}>Save</button>
      </div>
    </Modal>
  );
}

export function CustomSheet({ type, onClose, onAdd }) {
  const t = CUSTOM_TYPES[type];
  const [name, setName] = useState('');
  const [credits, setCredits] = useState(t.defaultCredits);
  const [category, setCategory] = useState(type === 'activity' ? 'skills' : 'politics');
  const [year, setYear] = useState(2);
  const [route, setRoute] = useState(type === 'activity' ? 'lab' : 'external');
  const presets = type === 'activity'
    ? ['Curricular internship', 'Italian language (A2)', 'French language (B2)', 'Laboratory', 'Summer school', 'Work experience', 'ICDL computer certificate']
    : [];

  return (
    <Modal onClose={onClose} title={`Add ${t.label.toLowerCase()}`}>
      <p className="muted small">{t.hint}</p>
      {presets.length > 0 && (
        <div className="chips">
          {presets.map((p) => <button key={p} className={`chip ${name === p ? 'on' : ''}`} onClick={() => setName(p)}>{p}</button>)}
        </div>
      )}
      <label className="field"><span>Name</span>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={type === 'free' ? 'e.g. Political Economy of Europe' : 'e.g. Internship at an NGO'} />
      </label>
      <div className="row2">
        <label className="field"><span>Credits</span>
          <input type="number" min="1" max="30" value={credits} onChange={(e) => setCredits(Number(e.target.value))} />
        </label>
        <label className="field"><span>Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {Object.entries(CATEGORIES).filter(([k]) => k !== 'thesis').map(([k, c]) => <option key={k} value={k}>{c.emoji} {c.label}</option>)}
          </select>
        </label>
      </div>
      {type === 'activity' && (
        <label className="field"><span>What kind of activity?</span>
          <select value={route} onChange={(e) => setRoute(e.target.value)}>
            {ACTIVITY_ROUTES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      )}
      <div className="field"><span>Academic year</span>
        <Seg value={year} onChange={setYear} options={[[1, 'Year 1'], [2, 'Year 2']]} />
      </div>
      <p className="muted small">The Approval assistant 🧭 will show you the exact steps for this one.</p>
      <div className="modal-actions">
        <button className="btn-primary" disabled={!name.trim() || !(credits >= 1)} onClick={() => onAdd({ name: name.trim(), credits, category, year, kind: type, route, steps: [], needs_approval: type === 'free' })}>
          Add to my plan
        </button>
      </div>
    </Modal>
  );
}

export function SettingsSheet({ settings, onClose, onSave, onLogout, email }) {
  const [s, setS] = useState(settings);
  return (
    <Modal onClose={onClose} title="Settings">
      {email && <p className="muted small">Logged in as {email}</p>}
      <label className="field"><span>Your name</span>
        <input value={s.display_name || ''} onChange={(e) => setS({ ...s, display_name: e.target.value })} placeholder="Full name (also signs your emails)" />
      </label>
      <label className="field"><span>Student ID (matricola) — used in the email drafts</span>
        <input value={s.student_number || ''} onChange={(e) => setS({ ...s, student_number: e.target.value })} placeholder="e.g. 12345678" />
      </label>
      <div className="row2">
        <label className="field"><span>Scholarship minimum / year</span>
          <input type="number" min="1" max="120" value={s.min_credits} onChange={(e) => setS({ ...s, min_credits: Number(e.target.value) })} />
        </label>
        <label className="field"><span>Goal / year</span>
          <input type="number" min="1" max="120" value={s.goal_credits} onChange={(e) => setS({ ...s, goal_credits: Number(e.target.value) })} />
        </label>
      </div>
      <p className="muted small">The rings count <b>passed</b> credits in each academic year against these numbers.</p>
      <div className="modal-actions">
        {onLogout && <button className="btn-ghost" onClick={onLogout}>Log out</button>}
        <button className="btn-primary" onClick={() => onSave(s)}>Save</button>
      </div>
    </Modal>
  );
}
