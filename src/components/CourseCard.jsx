import { useDraggable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { CATEGORIES, STATUSES } from '../data/courses.js';

const KIND_TAG = { compulsory: 'Core', lab: 'Lab', choice: 'Elective', thesis: 'Thesis', free: 'Free elective', activity: 'Activity' };

export function CardFace({ item, overlay }) {
  const cat = CATEGORIES[item.category] || CATEGORIES.skills;
  return (
    <div className={`card status-${item.status} ${overlay ? 'overlay' : ''}`} style={{ '--c': cat.color }}>
      <div className="card-top">
        <span className="card-emoji">{cat.emoji}</span>
        <span className="tag">{KIND_TAG[item.kind]}</span>
        <span className="credits">{item.credits} cr</span>
      </div>
      <div className="card-name">{item.name}</div>
      <div className="card-foot">
        {item.needs_approval && <span className="approval">⏳ needs OK</span>}
        <span className={`status-pill ${item.status}`}>{STATUSES[item.status].emoji} {STATUSES[item.status].label}</span>
        {item.status === 'passed' && item.grade ? (
          <span className="grade">{item.grade}{item.laude ? 'L' : ''}<small>/30</small></span>
        ) : null}
      </div>
    </div>
  );
}

export default function CourseCard({ item, dim, onOpen }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `item:${item.item_id}`,
    data: { type: 'item', item },
  });
  return (
    <motion.div
      layout
      layoutId={item.item_id}
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(item)}
      className={`card-wrap ${isDragging ? 'dragging' : ''} ${dim ? 'dim' : ''}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
    >
      <CardFace item={item} />
    </motion.div>
  );
}
