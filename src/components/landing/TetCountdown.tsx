'use client';

import { useEffect, useState } from 'react';
import { GameIcon } from '@/components/game/TetIcons';
import styles from '@/app/landing.module.css';

const newYear = Date.parse('2027-02-06T00:00:00+07:00');
const units = [
  { label: 'Ngày', seconds: 86_400 },
  { label: 'Giờ', seconds: 3_600, cycle: 24 },
  { label: 'Phút', seconds: 60, cycle: 60 },
  { label: 'Giây', seconds: 1, cycle: 60 },
];

export default function TetCountdown() {
  const [remaining, setRemaining] = useState<number>();

  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, Math.ceil((newYear - Date.now()) / 1000)));
    tick();
    if (Date.now() >= newYear) return;
    const timer = window.setInterval(tick, 1_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={styles.countdown}>
      <p className={styles.countdownTitle}><GameIcon name="timer" /> Đếm ngược Giao thừa Tết Đinh Mùi 2027</p>
      {remaining === 0 ? (
        <p className={styles.countdownGreeting}>Chúc mừng năm mới!</p>
      ) : (
        <dl className={styles.countdownGrid}>
          {units.map(({ label, seconds, cycle }) => {
            const value = Math.floor((remaining ?? 0) / seconds);
            return (
              <div className={styles.countdownUnit} key={label}>
                <dt>{label}</dt>
                <dd>{remaining === undefined ? '–' : String(cycle ? value % cycle : value).padStart(2, '0')}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}
