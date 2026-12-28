import { GameIcon } from '@/components/game/TetIcons';
import Link from 'next/link';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import TetAmbience from '@/components/landing/TetAmbience';
import styles from '@/app/landing.module.css';

export interface LegalSection {
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalPageLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  activeTab: 'privacy' | 'terms';
  sections: LegalSection[];
}

export default function LegalPageLayout({
  eyebrow,
  title,
  subtitle,
  updatedAt,
  activeTab,
  sections,
}: LegalPageLayoutProps) {
  return (
    <main className={styles.landing}>
      <TetAmbience />
      <LandingHeader />

      <section className={styles.legalHero} aria-labelledby="legal-title">
        <div className={styles.legalHeroInner}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 id="legal-title" className={styles.legalTitle}>
            {title}
          </h1>
          <p className={styles.legalSubtitle}>{subtitle}</p>
          <div className={styles.legalMeta}>
            <span className={styles.legalUpdated}>Cập nhật: {updatedAt}</span>
            <div className={styles.legalTabs} role="navigation" aria-label="Chuyển đổi trang pháp lý">
              <Link
                href="/chinh-sach-bao-mat"
                className={`${styles.legalTab} ${activeTab === 'privacy' ? styles.legalTabActive : ''}`}
              >
                Chính sách bảo mật
              </Link>
              <Link
                href="/dieu-khoan-su-dung"
                className={`${styles.legalTab} ${activeTab === 'terms' ? styles.legalTabActive : ''}`}
              >
                Điều khoản sử dụng
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.legalContent} aria-label={title}>
        <div className={styles.legalCardList}>
          {sections.map((section) => (
            <article className={styles.legalCard} key={section.number}>
              <div className={styles.legalCardHeader}>
                <span className={styles.legalBadge}>{section.number}</span>
                <h2>{section.title}</h2>
              </div>
              {section.paragraphs.map((text, idx) => (
                <p className={styles.legalParagraph} key={idx}>
                  {text}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className={styles.legalBullets}>
                  {section.bullets.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        <div className={styles.legalBottomBar}>
          <Link className={styles.legalBackLink} href="/">
            <GameIcon name="back" label="Quay lại" /> Quay lại trang chủ
          </Link>
          <Link className={styles.bottomButton} href="/game">
            CHƠI NGAY
          </Link>
        </div>
      </section>

      <LandingFooter />
    </main>
  );
}
