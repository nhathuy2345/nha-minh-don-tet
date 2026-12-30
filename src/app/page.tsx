import { GameIcon } from '@/components/game/TetIcons';
import Image from 'next/image';
import Link from 'next/link';
import HouseCard, { HouseCardData } from '@/components/landing/HouseCard';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import FireworkShowcase from '@/components/landing/FireworkShowcase';
import TetCountdown from '@/components/landing/TetCountdown';
import styles from './landing.module.css';

const courtyard = '/optimized/tet-2027-courtyard.webp';

const activities = [
  { name: 'Trang trí nhà cửa', detail: 'Chọn sân nhà và bày biện đón Tết', href: '#houses', image: '/optimized/bg-yard.webp' },
  { name: 'Hành trình đón Tết', detail: 'Làm nhiệm vụ và sưu tập dấu Du Xuân', href: '/game?open=tet-hub', image: '/optimized/bg-cho-tet.webp' },
  { name: 'Cửa hàng Tết', detail: 'Chọn cây mai, lồng đèn và bàn ghế', href: '/game?open=shop' },
  { name: 'Bắn pháo hoa online', detail: 'Cùng đón Giao thừa và gửi lời chúc', href: '/game?open=fireworks', image: courtyard },
];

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
      <LandingHeader />

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroArtwork} aria-hidden="true">
          <Image src={courtyard} alt="" fill fetchPriority="high" sizes="(max-width: 700px) 100vw, 96vw" />
        </div>
        <div className={styles.heroOrnaments} aria-hidden="true" />
        <div className={styles.heroContent}>
          <TetCountdown />
          <h1 id="hero-title">Cùng cả nước đón Tết <span>Bắn pháo hoa online</span></h1>
          <p className={styles.heroDescription}>
            Trang trí nhà cửa, gói bánh chưng và đón Giao thừa sum vầy.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.playButton} href="/game"><GameIcon name="spark" /> Chơi ngay trên web</Link>
            <Link className={styles.heroSecondary} href="#events">Thử pháo hoa</Link>
          </div>
        </div>
      </section>

      <nav className={styles.activities} aria-label="Hoạt động Tết">
        {activities.map(({ name, detail, href, image }) => (
          <Link className={styles.activity} key={href} href={href}>
            {image ? (
              <div className={`${styles.activityArtwork} ${image === courtyard ? styles.fireworkArtwork : ''}`}>
                <Image src={image} alt="" fill sizes="(max-width: 700px) 48vw, 250px" />
              </div>
            ) : (
              <div className={styles.shopArtwork} aria-hidden="true">
                <Image src="/optimized/items/mai.webp" alt="" width={100} height={100} />
                <Image src="/optimized/items/bo-ban-ghe.webp" alt="" width={150} height={102} />
                <Image src="/optimized/items/den-long.webp" alt="" width={52} height={68} />
              </div>
            )}
            <span className={styles.activityTitle}>{name}</span>
            <span className={styles.activityDetail}>{detail}</span>
          </Link>
        ))}
      </nav>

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
