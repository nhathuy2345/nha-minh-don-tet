'use client';

import styles from '@/app/landing.module.css';

interface PetalSpec {
  left: string;
  duration: string;
  delay: string;
  size: number;
  kind: 'mai' | 'dao';
  drift: string;
}

const PETALS: PetalSpec[] = [
  { left: '6%', duration: '13s', delay: '-2s', size: 11, kind: 'mai', drift: '28px' },
  { left: '14%', duration: '16s', delay: '-7s', size: 9, kind: 'dao', drift: '-24px' },
  { left: '23%', duration: '14s', delay: '-4s', size: 12, kind: 'mai', drift: '22px' },
  { left: '34%', duration: '17s', delay: '-10s', size: 10, kind: 'dao', drift: '-30px' },
  { left: '46%', duration: '15s', delay: '-1s', size: 11, kind: 'mai', drift: '18px' },
  { left: '58%', duration: '18s', delay: '-8s', size: 9, kind: 'dao', drift: '-22px' },
  { left: '69%', duration: '13.5s', delay: '-5s', size: 12, kind: 'mai', drift: '26px' },
  { left: '79%', duration: '16.5s', delay: '-11s', size: 10, kind: 'dao', drift: '-28px' },
  { left: '89%', duration: '14.5s', delay: '-3s', size: 11, kind: 'mai', drift: '20px' },
  { left: '95%', duration: '15.5s', delay: '-9s', size: 9, kind: 'dao', drift: '-18px' },
];

export default function TetAmbience() {
  return (
    <>
      <div className={styles.petalLayer} aria-hidden="true">
        {PETALS.map((petal, idx) => (
          <span
            key={idx}
            className={`${styles.petal} ${petal.kind === 'mai' ? styles.petalMai : styles.petalDao}`}
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size}px`,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
              ['--petal-drift' as string]: petal.drift,
            }}
          />
        ))}
      </div>

      <div className={`${styles.lanternWrap} ${styles.lanternLeft}`} aria-hidden="true">
        <svg viewBox="0 0 90 210" className={styles.lanternSvg}>
          <line x1="45" y1="0" x2="45" y2="28" stroke="#f5d276" strokeWidth="2.2" />
          <rect x="33" y="26" width="24" height="8" rx="3" fill="#f5d276" />
          <ellipse cx="45" cy="64" rx="28" ry="32" fill="url(#lanternGradLeft)" stroke="#ffd978" strokeWidth="1.8" />
          <ellipse cx="45" cy="64" rx="16" ry="32" fill="none" stroke="rgba(255,226,138,0.45)" strokeWidth="1.2" />
          <line x1="45" y1="32" x2="45" y2="96" stroke="rgba(255,226,138,0.45)" strokeWidth="1.2" />
          <rect x="34" y="94" width="22" height="7" rx="3" fill="#f5d276" />
          <line x1="39" y1="101" x2="37" y2="132" stroke="#f5d276" strokeWidth="2" />
          <line x1="45" y1="101" x2="45" y2="136" stroke="#ffe599" strokeWidth="2.2" />
          <line x1="51" y1="101" x2="53" y2="132" stroke="#f5d276" strokeWidth="2" />
          {/* Dây pháo nhỏ trang trí */}
          <g transform="translate(8, 128)">
            <line x1="12" y1="0" x2="12" y2="66" stroke="#f5d276" strokeWidth="1.4" />
            <rect x="2" y="8" width="12" height="6" rx="2" fill="#d92b2b" stroke="#f5d276" strokeWidth="0.8" transform="rotate(-14 8 11)" />
            <rect x="10" y="18" width="12" height="6" rx="2" fill="#e03131" stroke="#f5d276" strokeWidth="0.8" transform="rotate(14 16 21)" />
            <rect x="2" y="28" width="12" height="6" rx="2" fill="#d92b2b" stroke="#f5d276" strokeWidth="0.8" transform="rotate(-14 8 31)" />
            <rect x="10" y="38" width="12" height="6" rx="2" fill="#e03131" stroke="#f5d276" strokeWidth="0.8" transform="rotate(14 16 41)" />
            <rect x="2" y="48" width="12" height="6" rx="2" fill="#d92b2b" stroke="#f5d276" strokeWidth="0.8" transform="rotate(-14 8 51)" />
          </g>
          <defs>
            <radialGradient id="lanternGradLeft" cx="45%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#ff7448" />
              <stop offset="55%" stopColor="#c92323" />
              <stop offset="100%" stopColor="#7a1015" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      <div className={`${styles.lanternWrap} ${styles.lanternRight}`} aria-hidden="true">
        <svg viewBox="0 0 90 210" className={styles.lanternSvg}>
          <line x1="45" y1="0" x2="45" y2="28" stroke="#f5d276" strokeWidth="2.2" />
          <rect x="33" y="26" width="24" height="8" rx="3" fill="#f5d276" />
          <ellipse cx="45" cy="64" rx="28" ry="32" fill="url(#lanternGradRight)" stroke="#ffd978" strokeWidth="1.8" />
          <ellipse cx="45" cy="64" rx="16" ry="32" fill="none" stroke="rgba(255,226,138,0.45)" strokeWidth="1.2" />
          <line x1="45" y1="32" x2="45" y2="96" stroke="rgba(255,226,138,0.45)" strokeWidth="1.2" />
          <rect x="34" y="94" width="22" height="7" rx="3" fill="#f5d276" />
          <line x1="39" y1="101" x2="37" y2="132" stroke="#f5d276" strokeWidth="2" />
          <line x1="45" y1="101" x2="45" y2="136" stroke="#ffe599" strokeWidth="2.2" />
          <line x1="51" y1="101" x2="53" y2="132" stroke="#f5d276" strokeWidth="2" />
          <g transform="translate(56, 128)">
            <line x1="12" y1="0" x2="12" y2="66" stroke="#f5d276" strokeWidth="1.4" />
            <rect x="2" y="8" width="12" height="6" rx="2" fill="#d92b2b" stroke="#f5d276" strokeWidth="0.8" transform="rotate(-14 8 11)" />
            <rect x="10" y="18" width="12" height="6" rx="2" fill="#e03131" stroke="#f5d276" strokeWidth="0.8" transform="rotate(14 16 21)" />
            <rect x="2" y="28" width="12" height="6" rx="2" fill="#d92b2b" stroke="#f5d276" strokeWidth="0.8" transform="rotate(-14 8 31)" />
            <rect x="10" y="38" width="12" height="6" rx="2" fill="#e03131" stroke="#f5d276" strokeWidth="0.8" transform="rotate(14 16 41)" />
            <rect x="2" y="48" width="12" height="6" rx="2" fill="#d92b2b" stroke="#f5d276" strokeWidth="0.8" transform="rotate(-14 8 51)" />
          </g>
          <defs>
            <radialGradient id="lanternGradRight" cx="45%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#ff7448" />
              <stop offset="55%" stopColor="#c92323" />
              <stop offset="100%" stopColor="#7a1015" />
            </radialGradient>
          </defs>
        </svg>
      </div>
    </>
  );
}
