import Link from 'next/link';
import styles from '@/app/landing.module.css';

export default function LandingFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <span>ĐÓN TẾT NHÀ MÌNH</span>
          <span>Game web mừng xuân 2027 · Một góc xuân nhỏ dành cho cả nhà.</span>
        </div>
        <nav className={styles.footerLinks} aria-label="Thông tin pháp lý">
          <Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link>
          <span className={styles.footerDivider} aria-hidden="true">·</span>
          <Link href="/dieu-khoan-su-dung">Điều khoản sử dụng</Link>
        </nav>
      </div>
    </footer>
  );
}
