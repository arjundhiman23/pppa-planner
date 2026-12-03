import { motion } from 'framer-motion';

// Progress ring: solid arc = passed, soft arc = planned, little notch = scholarship minimum
export default function Ring({ passed, planned, min, goal, size = 150, stroke = 14, label, sub }) {
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const max = Math.max(goal, planned, passed, 1);
  const frac = (v) => Math.min(v / max, 1);
  const minAngle = frac(min) * 360 - 90;
  const rad = (minAngle * Math.PI) / 180;
  const cx = size / 2;
  const id = `g${label}${size}`.replace(/\W/g, '');

  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#facc15" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={stroke} />
        <motion.circle
          cx={cx} cy={cx} r={r} fill="none" stroke="rgba(255,255,255,.38)" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={C} transform={`rotate(-90 ${cx} ${cx})`}
          initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - frac(planned)) }}
          transition={{ type: 'spring', stiffness: 60, damping: 16 }}
        />
        <motion.circle
          cx={cx} cy={cx} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={C} transform={`rotate(-90 ${cx} ${cx})`}
          style={{ filter: 'drop-shadow(0 0 6px rgba(250,204,21,.7))' }}
          initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - frac(passed)) }}
          transition={{ type: 'spring', stiffness: 60, damping: 16, delay: 0.1 }}
        />
        {min > 0 && (
          <line
            x1={cx + (r - stroke / 2 - 3) * Math.cos(rad)} y1={cx + (r - stroke / 2 - 3) * Math.sin(rad)}
            x2={cx + (r + stroke / 2 + 3) * Math.cos(rad)} y2={cx + (r + stroke / 2 + 3) * Math.sin(rad)}
            stroke="#fff" strokeWidth="3" strokeLinecap="round"
          />
        )}
      </svg>
      <div className="ring-center">
        <motion.span key={passed} className="ring-num" initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          {passed}
        </motion.span>
        <span className="ring-of">{sub}</span>
      </div>
    </div>
  );
}
