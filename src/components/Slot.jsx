import { useDroppable } from '@dnd-kit/core';
import { AnimatePresence } from 'framer-motion';
import CourseCard from './CourseCard.jsx';

export default function Slot({ id, title, dates, items, credits, filter, onOpen, wide, empty }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section ref={setNodeRef} className={`glass slot ${wide ? 'wide' : ''} ${isOver ? 'over' : ''}`}>
      <header className="slot-head">
        <div>
          <h3>{title}</h3>
          {dates && <span className="muted small">{dates}</span>}
        </div>
        <span className="slot-credits">{credits} <small>cr</small></span>
      </header>
      <div className="slot-body">
        <AnimatePresence mode="popLayout">
          {items.map((it) => (
            <CourseCard key={it.item_id} item={it} onOpen={onOpen} dim={filter && it.category !== filter} />
          ))}
        </AnimatePresence>
        {items.length === 0 && <div className="slot-empty">{empty || 'Drop courses here ✨'}</div>}
      </div>
    </section>
  );
}
