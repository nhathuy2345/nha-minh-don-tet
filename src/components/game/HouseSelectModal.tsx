'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useEffect, useRef } from 'react';
import GameImage from './GameImage';

import { HOUSE_OPTIONS, type HouseOption, type HouseStyleId } from '@/data/houses';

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
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const close = () => {
    dialogRef.current?.close();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="house-select-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-amber-950 via-red-950 to-stone-950 shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm open:flex open:flex-col"
    >
      {/* Nút đóng */}
      <button
        type="button"
        autoFocus
        onClick={close}
        className="absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-amber-300 bg-red-700 text-sm font-black text-amber-100 shadow hover:bg-red-600 sm:top-4 sm:right-4"
        title="Đóng"
      >
        <GameIcon name="close" label="Đóng" />
      </button>

      {/* Banner tiêu đề */}
      <div className="shrink-0 px-4 pt-3 pb-2 text-center sm:pt-5 sm:pb-4">
        <div className="mx-9 inline-block rounded-2xl border-2 border-yellow-300 bg-gradient-to-b from-red-600 to-red-800 px-3 py-2 shadow-lg sm:px-8">
          <h2 id="house-select-title" className="text-base font-black tracking-wide text-yellow-200 uppercase drop-shadow sm:text-2xl">
            CHỌN KIỂU NHÀ ĐÓN TẾT
          </h2>
        </div>
        <p className="mt-2 text-xs font-semibold text-amber-100/90 sm:text-sm">
          Chọn bối cảnh đón Tết cùng gia đình và bắt đầu nhiệm vụ!
        </p>
      </div>

      {/* 3 thẻ chọn nhà */}
      <div className="grid min-h-0 grid-cols-1 gap-4 overflow-y-auto overscroll-contain p-4 pt-2 sm:grid-cols-3 sm:p-5 sm:pt-2">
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
                  type="button"
                  onClick={() => {
                    dialogRef.current?.close();
                    onSelectHouse(house);
                  }}
                  aria-label={isSelected ? `${house.name}, đang sử dụng` : `Chọn ${house.name}`}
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
    </dialog>
  );
}
