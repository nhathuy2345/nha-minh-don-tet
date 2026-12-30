export type HouseStyleId = 'nha-que' | 'nha-pho' | 'nha-go';

export interface HouseOption {
  id: HouseStyleId;
  name: string;
  subtitle: string;
  badge: string;
  stars: number;
  maxStars: number;
  bgUrl: string;
  themeHeader: string;
  themeBorder: string;
  themeBadge: string;
}

export const HOUSE_OPTIONS: HouseOption[] = [
  {
    id: 'nha-que',
    name: 'NHÀ QUÊ',
    subtitle: '(Bình Dị & Ấm Áp)',
    badge: 'Mở khóa • Cơ bản',
    stars: 3,
    maxStars: 5,
    bgUrl: '/images/bg-yard.png', // ảnh nền nhà quê hiện tại của bạn
    themeHeader: 'bg-emerald-700 text-amber-50',
    themeBorder: 'border-emerald-700/80',
    themeBadge: 'bg-emerald-800 text-emerald-50',
  },
  {
    id: 'nha-pho',
    name: 'NHÀ PHỐ',
    subtitle: '(Hiện Đại & Sầm Uất)',
    badge: 'Phổ biến • Hiện đại',
    stars: 5,
    maxStars: 5,
    bgUrl: '/images/bg-nha-pho.png', // lưu thêm ảnh nền nhà phố vào public/images/
    themeHeader: 'bg-red-700 text-amber-50',
    themeBorder: 'border-red-600',
    themeBadge: 'bg-orange-700 text-amber-50',
  },
  {
    id: 'nha-go',
    name: 'NHÀ GỖ',
    subtitle: '(Cổ Kính & Truyền Thống)',
    badge: 'Truyền thống • Ấm cúng',
    stars: 4,
    maxStars: 5,
    bgUrl: '/images/bg-nha-go.png', // lưu thêm ảnh nền nhà gỗ vào public/images/
    themeHeader: 'bg-amber-800 text-amber-50',
    themeBorder: 'border-amber-700/80',
    themeBadge: 'bg-amber-900 text-amber-50',
  },
];
