'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '@/app/landing.module.css';

const NAV_ITEMS = [
  { href: '/#home', label: 'Trang chủ' },
  { href: '/#features', label: 'Tính năng' },
  { href: '/#houses', label: 'Kiểu nhà' },
  { href: '/#events', label: 'Sự kiện' },
  { href: '/#guide', label: 'Hướng dẫn' },
];

export default function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/" aria-label="Đón Tết Nhà Mình">
          <span className={styles.brandName}>ĐÓN TẾT NHÀ MÌNH</span>
          <span className={styles.brandTagline}>GAME WEB MỪNG XUÂN 2027</span>
        </Link>

        <nav className={styles.nav} aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item, idx) => (
            <Link
              key={item.href}
              href={item.href}
              className={idx === 0 ? styles.navActive : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.headerActions}>
          <Link className={styles.headerButton} href="/game">
            CHƠI NGAY
          </Link>
          <button
            type="button"
            className={styles.menuToggle}
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className={styles.mobileNav} aria-label="Menu di động">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
