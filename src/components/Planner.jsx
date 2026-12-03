import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DndContext, DragOverlay, PointerSensor, TouchSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { COURSE_BY_ID, KEY_DATES, REQUIRED_IDS, TERMS } from '../data/courses.js';
import { store, supabase, DEMO, DEFAULT_SETTINGS } from '../lib/store.js';
import { average, checklist, termStats, yearStats } from '../lib/rules.js';
import Ring from './Ring.jsx';
import Slot from './Slot.jsx';
import Library from './Library.jsx';
import { CardFace } from './CourseCard.jsx';
import { CourseSheet, CustomSheet, Modal, SettingsSheet } from './Sheets.jsx';
import ApprovalHub, { actionItems, progressOf } from './ApprovalHub.jsx';

const YEARS = [
  { id: 1, label: 'Year 1', sub: '2026 – 27' },
  { id: 2, label: 'Year 2', sub: '2027 – 28' },
];

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `c${Date.now()}${Math.random().toString(36).slice(2, 8)}`);

const fromCourse = (c, patch = {}) => ({
  item_id: c.id, course_id: c.id, name: c.name, credits: c.credits, category: c.category,
  kind: c.kind, year: c.year ?? 1, term: c.term ?? null, status: 'planned', grade: null, laude: false,
  needs_approval: Boolean(c.needs_approval), notes: null, route: c.route || null, steps: [], ...patch,
});

const party = (big) => {
  const colors = ['#a855f7', '#facc15', '#ffffff', '#f0abfc', '#fde047'];
  confetti({ particleCount: big ? 180 : 70, spread: big ? 110 : 70, origin: { y: 0.6 }, colors, scalar: big ? 1.1 : 0.9 });
  if (big) setTimeout(() => confetti({ particleCount: 120, angle: 60, spread: 70, origin: { x: 0 }, colors }), 250);
  if (big) setTimeout(() => confetti({ particleCount: 120, angle: 120, spread: 70, origin: { x: 1 }, colors }), 400);
};

function YearTab({ y, active, onClick, stats, min }) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot:${y.id}:0` });
  return (
    <button ref={setNodeRef} className={`year-tab ${active ? 'on' : ''} ${isOver ? 'over' : ''}`} onClick={onClick}>
      {active && <motion.span layoutId="year-glow" className="year-glow" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />}
      <span className="yt-label">{y.label}</span>
      <span className="yt-sub">{y.sub} · {stats.passed}/{min} passed</span>
    </button>
  );
}

export default function Planner({ user }) {
  const [items, setItems] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [year, setYear] = useState(1);
  const [filter, setFilter] = useState(null);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [toast, setToast] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [showHub, setShowHub] = useState(false);
  const toastTimer = useRef();

  const say = useCallback((text, tone = 'ok') => {
    setToast({ text, tone, k: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // ── Load + make sure compulsory courses exist ─────────────
  useEffect(() => {
    (async () => {
      try {
        const data = await store.load();
        const have = new Set(data.items.map((i) => i.item_id));
        const missing = REQUIRED_IDS.filter((id) => !have.has(id)).map((id) => fromCourse(COURSE_BY_ID[id]));
        if (missing.length) await store.upsertItems(missing);
        setItems([...data.items, ...missing]);
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      } catch (e) {
        say(e.message, 'err');
        setItems([]);
      }
    })();
  }, [say]);

  // ── Mutations (optimistic) ─────────────────────────────
  const celebrate = (before, after) => {
    for (const y of [1, 2]) {
      const b = yearStats(before, y).passed;
      const a = yearStats(after, y).passed;
      if (b < settings.goal_credits && a >= settings.goal_credits) { party(true); return say(`Year ${y} goal smashed! ${a} credits 🏆`); }
      if (b < settings.min_credits && a >= settings.min_credits) { party(true); return say(`Scholarship safe for Year ${y}! 💜`); }
    }
    const newlyPassed = after.some((i) => i.status === 'passed' && before.find((b) => b.item_id === i.item_id)?.status !== 'passed');
    if (newlyPassed) { party(false); say('Exam passed — brava! 🎉'); }
  };

  const save = (changed, removeIds = []) => {
    const map = new Map(items.map((i) => [i.item_id, i]));
    removeIds.forEach((id) => map.delete(id));
    changed.forEach((c) => map.set(c.item_id, { ...map.get(c.item_id), ...c }));
    const next = [...map.values()];
    setItems(next);
    celebrate(items, next);
    Promise.all([
      ...removeIds.map((id) => store.deleteItem(id)),
      changed.length ? store.upsertItems(changed) : null,
    ]).catch((e) => say(`Couldn't save: ${e.message}`, 'err'));
  };

  const pickCourse = (course, target = {}) => {
    const existing = items.find((i) => i.item_id === course.id);
    if (existing) {
      if (target.year) return save([{ ...existing, ...target }]);
      setYear(existing.year);
      return say('Already in your plan 💜');
    }
    const rival = course.group && items.find((i) => i.kind === 'choice' && COURSE_BY_ID[i.course_id]?.group === course.group);
    if (rival) return setConflict({ course, rival, target });
    save([fromCourse(course, target)]);
    if (!target.year) setYear(course.year ?? 1);
    say(course.term ? `Added to Trimester ${course.term} ✨` : 'Added! Now drop it into a trimester ✨');
  };

  const resolveConflict = (mode) => {
    const { course, rival, target } = conflict;
    setConflict(null);
    if (mode === 'swap') {
      save([fromCourse(course, target)], [rival.item_id]);
      say(`Swapped for ${course.name.split(':')[0]} ✨`);
    } else {
      save([fromCourse(course, { ...target, kind: 'free' })]);
      say('Added as an additional elective — both count! 💜');
    }
    if (!target.year) setYear(course.year);
  };

  const removeItem = (item) => {
    if (!['choice', 'free', 'activity'].includes(item.kind)) return say('That one is compulsory 😅', 'err');
    save([], [item.item_id]);
    setEditing(null);
    say('Removed from your plan');
  };

  const addCustom = (data) => {
    save([{ item_id: newId(), course_id: null, term: null, status: 'planned', grade: null, laude: false, ...data }]);
    setAdding(null);
    setYear(data.year);
    say('Added! Drag it into a trimester ✨');
  };

  const toggleStep = (item, stepId) => {
    const cur = items.find((i) => i.item_id === item.item_id) || item;
    const steps = (cur.steps || []).includes(stepId) ? cur.steps.filter((s) => s !== stepId) : [...(cur.steps || []), stepId];
    const next = { ...cur, steps };
    if (progressOf(next).complete && !progressOf(cur).complete) {
      next.needs_approval = false;
      party(false);
      say(`All done for ${cur.name.split(':')[0]}! 🎉`);
    }
    save([next]);
  };

  const markSent = (list) => {
    save(list.map((i) => ({ ...i, steps: [...new Set([...(i.steps || []), 'pppa-ok'])] })));
    say('Email sent — now we wait for PPPA 💌');
  };

  const saveSettings = async (s) => {
    setSettings(s);
    setShowSettings(false);
    try { await store.saveSettings(s); say('Saved 💜'); } catch (e) { say(e.message, 'err'); }
  };

  // ── Drag & drop ──────────────────────────────────────────
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
  );

  const onDragEnd = ({ active, over }) => {
    setDragging(null);
    if (!over) return;
    const data = active.data.current;
    if (over.id === 'library') {
      if (data.type === 'item') removeItem(data.item);
      return;
    }
    const [, y, t] = String(over.id).split(':').map(Number);
    const target = { year: y, term: t === 0 ? null : t };
    if (data.type === 'lib') return pickCourse(data.course, target);
    const it = data.item;
    if (it.year === target.year && (it.term ?? null) === target.term) return;
    save([{ ...it, ...target }]);
    if (y !== year) { setYear(y); say(`Moved to Year ${y}`); }
  };

  const stats = useMemo(() => (items ? { 1: yearStats(items, 1), 2: yearStats(items, 2) } : null), [items]);
  const checks = useMemo(() => (items ? checklist(items) : []), [items]);
  const avg = useMemo(() => (items ? average(items) : null), [items]);

  if (!items) return <div className="center-screen"><div className="loader" /></div>;

  const totalPassed = items.filter((i) => i.status === 'passed').reduce((s, i) => s + i.credits, 0);
  const totalPlanned = items.reduce((s, i) => s + i.credits, 0);
  const ys = stats[year];
  const pendingCount = actionItems(items).filter((i) => !progressOf(i).complete).length;
  const toGo = Math.max(settings.min_credits - ys.passed, 0);
  const name = (settings.display_name || '').trim().split(/\s+/)[0] || (user?.email ? user.email.split('@')[0].split(/[._\d]/)[0] : '');
  const inSlot = (t) => items.filter((i) => i.year === year && (i.term ?? 0) === t)
    .sort((a, b) => b.credits - a.credits || a.name.localeCompare(b.name));

  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active }) => setDragging(active.data.current)}
      onDragCancel={() => setDragging(null)}
      onDragEnd={onDragEnd}
    >
      <div className="app">
        {DEMO && <div className="demo-banner">Demo mode — saved in this browser only. Add Supabase keys to go live.</div>}

        <header className="topbar glass">
          <div className="hello">
            <motion.span className="wave" animate={{ rotate: [0, 18, -8, 18, 0] }} transition={{ duration: 1.6, delay: 0.4 }}>👋</motion.span>
            <div>
              <h1 className="display">{name ? `Ciao, ${name[0].toUpperCase()}${name.slice(1)}!` : 'Ciao, bella!'}</h1>
              <p className="muted small">PPPA · Master's · {totalPassed} of 120 credits passed{avg ? ` · avg ${avg.toFixed(1)}/30` : ''}</p>
            </div>
          </div>
          <div className="top-progress">
            <div className="bar"><motion.div className="bar-fill" animate={{ width: `${Math.min(totalPassed / 120, 1) * 100}%` }} /><motion.div className="bar-plan" animate={{ width: `${Math.min(totalPlanned / 120, 1) * 100}%` }} /></div>
            <span className="small muted">{totalPlanned}/120 planned</span>
          </div>
          <button className="hub-btn" onClick={() => setShowHub(true)}>
            🧭 <span>Approvals</span>
            {pendingCount > 0 && <motion.b key={pendingCount} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="hub-count">{pendingCount}</motion.b>}
          </button>
          <button className="icon-btn" onClick={() => setShowSettings(true)} aria-label="Settings">⚙️</button>
        </header>

        <div className="layout">
          <main className="board">
            <div className="year-tabs glass">
              {YEARS.map((y) => (
                <YearTab key={y.id} y={y} active={year === y.id} onClick={() => setYear(y.id)} stats={stats[y.id]} min={settings.min_credits} />
              ))}
            </div>

            <motion.section key={year} className="glass hero" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <Ring passed={ys.passed} planned={ys.planned} min={settings.min_credits} goal={settings.goal_credits} label={`y${year}`} sub={`of ${settings.min_credits}–${settings.goal_credits}`} />
              <div className="hero-text">
                <span className="eyebrow">Scholarship tracker · Year {year}</span>
                <h2 className="display">
                  {ys.passed >= settings.goal_credits ? 'Goal reached — superstar 🏆'
                    : ys.passed >= settings.min_credits ? 'Scholarship safe! 💜'
                    : `${toGo} credits to go`}
                </h2>
                <div className="legend">
                  <span><i className="dot gold" /> {ys.passed} passed</span>
                  <span><i className="dot soft" /> {ys.planned} planned</span>
                  <span><i className="dot line" /> {settings.min_credits} minimum</span>
                </div>
                {ys.planned < settings.min_credits && (
                  <p className="warn">⚠️ Only {ys.planned} credits planned this year — add {settings.min_credits - ys.planned} more to be able to reach the minimum.</p>
                )}
              </div>
            </motion.section>

            <Slot
              id={`slot:${year}:0`} wide title="📥 Not scheduled yet" items={inSlot(0)}
              credits={termStats(items, year, 0).credits} filter={filter} onOpen={setEditing}
              empty="All placed — beautifully organised 🌸"
            />

            <div className="terms">
              {TERMS.map((t) => (
                <Slot key={t.id} id={`slot:${year}:${t.id}`} title={t.label} dates={t.dates}
                  items={inSlot(t.id)} credits={termStats(items, year, t.id).credits} filter={filter} onOpen={setEditing} />
              ))}
            </div>

            <section className="glass checks">
              <h2 className="display">Graduation checklist</h2>
              <ul>
                {checks.map((c, i) => (
                  <motion.li key={c.id} className={c.done ? 'done' : ''} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <span className="tick">{c.done ? '✓' : ''}</span>
                    <span className="c-label">{c.label}{c.sub && <small> · {c.sub}</small>}</span>
                    <span className="c-detail">{c.detail}</span>
                  </motion.li>
                ))}
              </ul>
            </section>
            <section className="glass dates">
              <h2 className="display">Key dates</h2>
              <ul>
                {KEY_DATES.map((d) => {
                  const days = Math.ceil((new Date(d.date) - new Date()) / 86400000);
                  const past = new Date(d.end || d.date) < new Date();
                  return (
                    <li key={d.label} className={past ? 'past' : ''}>
                      <span className="d-badge">{past ? '✓' : days <= 0 ? 'now' : `${days}d`}</span>
                      <span className="c-label">{d.label}{d.hint && <small> · {d.hint}</small>}</span>
                      <span className="c-detail">{new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}{d.end ? ` – ${new Date(d.end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </main>

          <Library items={items} filter={filter} setFilter={setFilter} onPick={(c) => pickCourse(c)} onAddCustom={setAdding} />
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(.2,.9,.3,1.2)' }}>
        {dragging?.type === 'item' && <CardFace item={dragging.item} overlay />}
        {dragging?.type === 'lib' && <CardFace item={fromCourse(dragging.course)} overlay />}
      </DragOverlay>

      <AnimatePresence>
        {editing && (
          <CourseSheet key="edit" item={editing} onClose={() => setEditing(null)} onRemove={removeItem}
            onSave={(d) => { save([d]); setEditing(null); if (d.year !== year) setYear(d.year); }} />
        )}
        {showHub && (
          <ApprovalHub key="hub" items={items} settings={settings} onClose={() => setShowHub(false)}
            onToggleStep={toggleStep} onMarkSent={markSent}
            onOpenItem={(it) => { setShowHub(false); setEditing(it); }} />
        )}
        {conflict && (
          <Modal key="conflict" onClose={() => setConflict(null)} title="Both look great 😍">
            <p className="muted">
              You already chose <b>{conflict.rival.name}</b> for this group. You can swap them, or keep both —
              the second one then counts toward your 12 additional-elective credits.
            </p>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => resolveConflict('swap')}>Swap them</button>
              <button className="btn-primary" onClick={() => resolveConflict('both')}>Keep both 💜</button>
            </div>
          </Modal>
        )}
        {adding && <CustomSheet key="add" type={adding} onClose={() => setAdding(null)} onAdd={addCustom} />}
        {showSettings && (
          <SettingsSheet key="set" settings={settings} email={user?.email} onClose={() => setShowSettings(false)} onSave={saveSettings}
            onLogout={DEMO ? null : () => supabase.auth.signOut()} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div key={toast.k} className={`toast glass ${toast.tone}`} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </DndContext>
  );
}

