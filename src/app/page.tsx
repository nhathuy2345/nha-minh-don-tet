import { GameIcon } from '@/components/game/TetIcons';
import Link from 'next/link';
import HouseCard, { HouseCardData } from '@/components/landing/HouseCard';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import TetAmbience from '@/components/landing/TetAmbience';
import FireworkShowcase from '@/components/landing/FireworkShowcase';
import styles from './landing.module.css';

const houses: HouseCardData[] = [
  {
    name: 'Nhà quê',
    detail: 'Sân gạch, cây nêu, bình dị và ấm áp hương vị Bắc Bộ',
    image: '/images/bg-yard.png',
    rating: 'Không gian thân quen · Miền Bắc',
  },
  {
    name: 'Nhà phố',
    detail: 'Rộn ràng sắc xuân, hiện đại và sầm uất giữa lòng đô thị',
    image: '/images/bg-nha-pho.png',
    rating: 'Được yêu thích · Miền Nam',
    popular: true,
  },
  {
    name: 'Nhà gỗ',
    detail: 'Mái ngói cổ kính, câu đối đỏ đậm chất truyền thống',
    image: '/images/bg-nha-go.png',
    rating: 'Đậm sắc Tết xưa · Miền Trung',
  },
];

const features = [
  {
    icon: 'house' as const,
    title: 'Ba kiểu nhà, một mùa Tết',
    description:
      'Chọn không gian quen thuộc theo vùng miền (nhà miền Bắc, miền Trung, miền Nam) để bắt đầu hành trình đón xuân.',
  },
  {
    icon: 'peach' as const,
    title: 'Trang trí sân nhà',
    description:
      'Tự tay sắp xếp cây mai, cây đào, câu đối đỏ, lồng đèn, bàn trà... mang đậm gu thẩm mỹ riêng của gia đình bạn.',
  },
  {
    icon: 'bamboo' as const,
    title: 'Nấu bánh chưng đón xuân',
    description:
      'Trải nghiệm canh lửa bếp hồng, chờ nồi bánh chưng chín thơm lừng và nhận ngay phần thưởng Tết hấp dẫn.',
  },
  {
    icon: 'lixi' as const,
    title: 'Sự kiện Tết 2027 & Nhiệm vụ mỗi ngày',
    description:
      'Hoàn thành các hoạt động nhỏ hàng ngày để tích điểm, mở khóa vật phẩm trang trí độc đáo và nhận quà lì xì.',
  },
  {
    icon: 'map' as const,
    title: 'Chơi ngay trên trình duyệt',
    description:
      'Không cần cài đặt phức tạp, vào game tức thì và đồng bộ mượt mà trên cả máy tính lẫn điện thoại.',
  },
];

const guideSteps = [
  {
    step: '01',
    title: 'Chọn kiểu nhà yêu thích',
    description: 'Bắt đầu từ không gian Tết đúng chất quê nhà của bạn.',
  },
  {
    step: '02',
    title: 'Dọn dẹp & trang trí',
    description: 'Làm nhiệm vụ mỗi ngày để nhận xu/lì xì, mở khóa và bày biện đồ Tết.',
  },
  {
    step: '03',
    title: 'Nấu bánh & đón giao thừa',
    description: 'Cùng gia đình nấu bánh chưng, hoàn thành mốc sự kiện xuân 2027.',
  },
  {
    step: '04',
    title: 'Bắn pháo hoa & khoe nhà',
    description: 'Chiêm ngưỡng thành quả dưới màn pháo hoa rực rỡ và chia sẻ với bạn bè.',
  },
];

export default function LandingPage() {
  return (
    <main className={styles.landing} id="home">
      <TetAmbience />
      <LandingHeader />

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.fireworkLeft} aria-hidden="true" />
        <div className={styles.fireworkRight} aria-hidden="true" />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>Tết sum vầy, nhà thêm vui</p>
          <h1 id="hero-title">
            ĐÓN TẾT
            <span>NHÀ MÌNH</span>
          </h1>
          <p className={styles.heroDescription}>
            Tự tay trang trí sân nhà, nấu bánh chưng đón xuân cùng gia đình ngay trên trình duyệt — không cần tải,
            chơi mượt trên cả máy tính và điện thoại.
          </p>
          <Link className={styles.playButton} href="/game">
            <span className={styles.playButtonTitle}>CHƠI NGAY MIỄN PHÍ</span>
            <span className={styles.playButtonCaption}>Không cần tải · Chơi trên Web và Điện thoại</span>
          </Link>
          <div className={styles.heroBadges}>
            <a href="#events"><GameIcon name="spark" /> Sự kiện Tết 2027</a>
            <a href="#features"><GameIcon name="lixi" /> Nhiệm vụ và quà mỗi ngày</a>
          </div>
        </div>
      </section>

      <section className={styles.housesSection} id="houses" aria-labelledby="houses-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Chọn không gian thân quen</p>
          <h2 id="houses-title">Ba kiểu nhà, một mùa Tết</h2>
          <p className={styles.sectionSub}>
            Mỗi mái nhà là một ký ức quê hương — chọn ngay ngôi nhà bạn muốn trang hoàng cho mùa xuân 2027.
          </p>
        </div>
        <div className={styles.houseGrid}>
          {houses.map((house, index) => (
            <HouseCard house={house} index={index} key={house.name} />
          ))}
        </div>
      </section>

      <section className={styles.featureSection} id="features" aria-labelledby="features-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Trải nghiệm trọn vẹn</p>
          <h2 id="features-title">Tính năng nổi bật ngày Tết</h2>
        </div>
        <div className={styles.featureGrid}>
          {features.map((feature) => (
            <article className={styles.featureCard} key={feature.title}>
              <div className={styles.featureIcon} aria-hidden="true">
                <GameIcon name={feature.icon} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.guideSection} id="guide" aria-labelledby="guide-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Hiểu ngay trong 10 giây</p>
          <h2 id="guide-title">Lối chơi &amp; Hướng dẫn</h2>
          <p className={styles.sectionSub}>
            Chỉ với 4 bước nhẹ nhàng, bạn đã có thể cùng cả nhà tận hưởng trọn vẹn không khí Tết cổ truyền.
          </p>
        </div>
        <ol className={styles.guideTimeline}>
          {guideSteps.map((item) => (
            <li className={styles.guideStep} key={item.step}>
              <span className={styles.guideNumber}>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <FireworkShowcase />

      <section className={styles.bottomSection} aria-labelledby="cta-title">
        <div className={styles.bottomCopy}>
          <p className={styles.eyebrow}>Xuân 2027 đang chờ</p>
          <h2 id="cta-title">Ghé thăm nhà, đón Tết thật vui</h2>
          <p>
            Bắt đầu ngay trên trình duyệt, lưu tiến trình tự động và cùng gia đình thắp sáng màn pháo hoa giao thừa.
          </p>
        </div>
        <Link className={styles.bottomButton} href="/game">
          CHƠI NGAY
        </Link>
      </section>

      <LandingFooter />
    </main>
  );
}
