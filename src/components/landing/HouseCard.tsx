'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from '@/app/landing.module.css';

export interface HouseCardData {
  name: string;
  detail: string;
  image: string;
  rating: string;
  popular?: boolean;
}

interface HouseCardProps {
  house: HouseCardData;
  index: number;
}

export default function HouseCard({ house, index }: HouseCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(card);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

const HOUSE_IDS = ['nha-que', 'nha-pho', 'nha-go'] as const;

  return (
    <Link
      ref={cardRef}
      className={`${styles.houseCard} ${isVisible ? styles.houseCardVisible : ''}`}
      href={`/game?house=${HOUSE_IDS[index] ?? 'nha-que'}`}
      style={{ animationDelay: `${index * 140}ms` }}
    >
      <div className={styles.houseImage}>
        <Image
          src={house.image}
          alt={`Không gian ${house.name} ngày Tết`}
          fill
          sizes="(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 33vw"
        />
      </div>
      <div className={styles.houseInfo}>
        <div>
          <h3>{house.name}</h3>
          <p>{house.detail}</p>
        </div>
        {house.popular && <span className={styles.popular}>Phổ biến</span>}
        <span className={styles.houseNote}>{house.rating}</span>
      </div>
    </Link>
  );
}
