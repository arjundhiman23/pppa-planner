import { useDraggable, useDroppable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { CATEGORIES, COURSES, EXTRAS, GROUPS } from '../data/courses.js';

function LibCard({ course, picked, onPick, dim }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `lib:${course.id}`,
    data: { type: 'lib', course },
  });
  const cat = CATEGORIES[course.category];
  return (
    <motion.button
      type="button"
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onPick(course)}
      className={`lib-card ${picked ? 'picked' : ''} ${isDragging ? 'dragging' : ''} ${dim ? 'dim' : ''}`}
      style={{ '--c': cat.color }}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.97 }}
    >
      <span className="card-emoji">{cat.emoji}</span>
      <span className="lib-name">{course.name}</span>
      <span className="lib-action">{picked ? '✓' : '+'}</span>
    </motion.button>
  );
}

export default function Library({ items, filter, setFilter, onPick, onAddCustom }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'library' });
  const pickedIds = new Set(items.map((i) => i.course_id));

  return (
    <aside ref={setNodeRef} className={`glass library ${isOver ? 'over' : ''}`}>
      <div className="lib-head">
        <h2 className="display">Course library</h2>
        <p className="muted small">Tap or drag a course onto a trimester. Drag one back here to remove it.</p>
      </div>

      <div className="chips">
        <button className={`chip ${!filter ? 'on' : ''}`} onClick={() => setFilter(null)}>All</button>
        {Object.entries(CATEGORIES).filter(([k]) => k !== 'thesis').map(([k, c]) => (
          <button key={k} className={`chip ${filter === k ? 'on' : ''}`} style={{ '--c': c.color }} onClick={() => setFilter(filter === k ? null : k)}>
            {c.emoji} {c.label.split(' ')[0].replace(',', '')}
          </button>
        ))}
      </div>

      {Object.entries(GROUPS).map(([gid, g]) => {
        const courses = COURSES.filter((c) => c.group === gid);
        const done = courses.some((c) => pickedIds.has(c.id));
        return (
          <div key={gid} className="group">
            <div className="group-head">
              <span className="group-theme">{g.theme}</span>
              <span className={`group-badge ${done ? 'done' : ''}`}>{done ? 'Chosen ✓' : g.label}</span>
            </div>
            {courses.map((c) => (
              <LibCard key={c.id} course={c} picked={pickedIds.has(c.id)} onPick={onPick} dim={filter && c.category !== filter} />
            ))}
          </div>
        );
      })}

      <div className="group">
        <div className="group-head">
          <span className="group-theme">💡 From your research</span>
          <span className="group-badge">Other programmes</span>
        </div>
        {EXTRAS.map((c) => (
          <LibCard key={c.id} course={c} picked={pickedIds.has(c.id)} onPick={onPick} dim={filter && c.category !== filter} />
        ))}
      </div>

      <div className="group">
        <div className="group-head"><span className="group-theme">Make it yours</span></div>
        <div className="custom-btns">
          <button className="btn-ghost" onClick={() => onAddCustom('free')}>➕ Free elective <small>12 cr</small></button>
          <button className="btn-ghost" onClick={() => onAddCustom('activity')}>🛠️ Other activity <small>6 cr</small></button>
        </div>
      </div>
    </aside>
  );
}
