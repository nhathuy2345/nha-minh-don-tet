'use client';

import { GameIcon } from '@/components/game/TetIcons';
import GameImage from './GameImage';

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

interface HouseSelectModalProps {
  selectedHouseId: HouseStyleId;
  onSelectHouse: (house: HouseOption) => void;
  onClose: () => void;
}

export default function HouseSelectModal({
  selectedHouseId,
  onSelectHouse,
  onClose,
}: HouseSelectModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-amber-950/95 via-red-950/95 to-stone-950/95 p-5 shadow-2xl">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-amber-300 bg-red-700 text-sm font-black text-amber-100 shadow hover:bg-red-600"
          title="Đóng"
        >
          <GameIcon name="close" label="Đóng" />
        </button>

        {/* Banner tiêu đề */}
        <div className="mb-5 text-center">
          <div className="mx-auto inline-block rounded-2xl border-2 border-yellow-300 bg-gradient-to-b from-red-600 to-red-800 px-8 py-2 shadow-lg">
            <h2 className="text-xl font-black tracking-wide text-yellow-200 uppercase drop-shadow sm:text-2xl">
              CHỌN KIỂU NHÀ ĐÓN TẾT
            </h2>
          </div>
          <p className="mt-2 text-xs font-semibold text-amber-100/90 sm:text-sm">
            Chọn bối cảnh đón Tết cùng gia đình và bắt đầu nhiệm vụ!
          </p>
        </div>

        {/* 3 thẻ chọn nhà */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {HOUSE_OPTIONS.map((house) => {
            const isSelected = selectedHouseId === house.id;
            return (
              <div
                key={house.id}
                className={`flex flex-col overflow-hidden rounded-2xl border-4 bg-amber-50 shadow-xl transition ${
                  isSelected
                    ? `${house.themeBorder} scale-[1.02] ring-4 ring-yellow-300/80`
                    : 'border-amber-200 hover:-translate-y-1'
                }`}
              >
                {/* Header thẻ */}
                <div className={`px-3 py-2 text-center ${house.themeHeader}`}>
                  <div className="text-base font-black tracking-wide">{house.name}</div>
                  <div className="text-[11px] font-medium opacity-90">{house.subtitle}</div>
                </div>

                {/* Badge */}
                <div className="flex justify-center bg-amber-50 pt-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-[10px] font-extrabold ${house.themeBadge}`}
                  >
                    {house.badge}
                  </span>
                </div>

                {/* Ảnh preview nhà */}
                <div className="p-2.5">
                  <div className="relative h-36 w-full overflow-hidden rounded-xl border-2 border-amber-300 bg-amber-100">
                    <GameImage
                      src={house.bgUrl}
                      alt={house.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                {/* Đánh giá sao */}
                <div className="flex justify-center gap-0.5 text-base">
                  {Array.from({ length: house.maxStars }).map((_, idx) => (
                    <span
                      key={idx}
                      className={idx < house.stars ? 'text-amber-400' : 'text-stone-300'}
                    >
                      <GameIcon name="star" />
                    </span>
                  ))}
                </div>

                {/* Nút chọn */}
                <div className="p-3">
                  <button
                    onClick={() => onSelectHouse(house)}
                    className={`w-full rounded-xl border-2 py-2 text-sm font-black tracking-wide uppercase shadow transition active:scale-95 ${
                      isSelected
                        ? 'border-amber-600 bg-gradient-to-b from-yellow-300 to-amber-500 text-amber-950'
                        : 'border-amber-500 bg-gradient-to-b from-amber-200 to-amber-400 text-amber-950 hover:from-yellow-300 hover:to-amber-500'
                    }`}
                  >
                    {isSelected ? <><GameIcon name="check" label="Hoàn thành" /> ĐÃ CHỌN</> : 'CHỌN'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
