'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useState } from 'react';
import GameImage from './GameImage';

import type { ShopItem, DecorationBundle } from '@/data/shop';

interface ShopModalProps {
  coins: number;
  shopItems: ShopItem[];
  bundles: DecorationBundle[];
  onBuy: (item: ShopItem) => void;
  onBuyBundle: (bundle: DecorationBundle) => void;
  onClose: () => void;
}

export default function ShopModal({
  coins,
  shopItems,
  bundles,
  onBuy,
  onBuyBundle,
  onClose,
}: ShopModalProps) {
  const [activeTab, setActiveTab] = useState<'items' | 'bundles'>('items');

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Cửa hàng Tết"
    >
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[1.75rem] border-[3px] border-[#D4AF37] bg-[#FDF6E3] shadow-[0_24px_80px_rgba(0,0,0,0.55)] ring-4 ring-[#8B1A1A]/70">
        <header className="relative shrink-0 overflow-hidden bg-gradient-to-b from-[#9E2420] via-[#8B1A1A] to-[#641313] px-4 pb-3 pt-10 text-[#FDF6E3] sm:px-7">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-12 w-full"
            viewBox="0 0 1000 80"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="shop-roof-gold" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#FFF0A8" />
                <stop offset="42%" stopColor="#F3C623" />
                <stop offset="100%" stopColor="#B77913" />
              </linearGradient>
            </defs>
            <path
              d="M0 40 Q24 37 42 10 Q55 0 70 20 Q500 54 930 20 Q945 0 958 10 Q976 37 1000 40 L1000 64 Q500 78 0 64Z"
              fill="url(#shop-roof-gold)"
              stroke="#FFE99A"
              strokeWidth="4"
            />
            <path
              d="M65 29 Q500 65 935 29 M80 42 Q500 72 920 42"
              fill="none"
              stroke="#A86E11"
              strokeOpacity=".7"
              strokeWidth="2"
            />
            <path
              d="M140 35L145 56 M220 40L224 60 M300 44L303 63 M380 47L382 65 M460 49L461 66 M540 49L539 66 M620 47L618 65 M700 44L697 63 M780 40L776 60 M860 35L855 56"
              stroke="#FFF1B5"
              strokeOpacity=".72"
              strokeWidth="2"
            />
          </svg>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-9 flex justify-between px-1 sm:px-2">
            <div className="relative w-3 border-x border-[#F3C623]/80 bg-gradient-to-r from-[#5E1111] via-[#B52A22] to-[#6D1313] shadow-[2px_0_5px_rgba(0,0,0,.3)] sm:w-4">
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-xl drop-shadow-md sm:text-2xl"><GameIcon name="lantern" /></span>
            </div>
            <div className="relative w-3 border-x border-[#F3C623]/80 bg-gradient-to-r from-[#5E1111] via-[#B52A22] to-[#6D1313] shadow-[-2px_0_5px_rgba(0,0,0,.3)] sm:w-4">
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-xl drop-shadow-md sm:text-2xl"><GameIcon name="lantern" /></span>
            </div>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-xl border-2 border-[#F3C623] bg-gradient-to-b from-[#A32420] to-[#701313] px-4 py-1.5 shadow-[0_3px_0_#4a0d0d,0_0_14px_rgba(243,198,35,.35)] sm:px-7 sm:py-2">
              <span aria-hidden="true" className="text-lg text-[#F3C623] drop-shadow sm:text-xl"><GameIcon name="mai" /></span>
              <h3 className="text-base font-black tracking-[0.08em] text-[#FFF0A8] drop-shadow-[0_2px_0_#4a0d0d] sm:text-2xl">
                CỬA HÀNG TẾT
              </h3>
              <span aria-hidden="true" className="text-lg text-[#F3C623] drop-shadow sm:text-xl"><GameIcon name="mai" /></span>
            </div>
            <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#D4AF37] bg-[#FDF6E3] px-3.5 py-1 text-xs font-extrabold text-[#4A2916] shadow sm:text-sm">
              <span>Xu hiện có:</span>
              <GameIcon name="coin" className="h-4 w-4" />
              <span>{coins.toLocaleString('vi-VN')}</span>
            </div>
          </div>

          <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3C623]/45 pt-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={activeTab === 'items'}
                onClick={() => setActiveTab('items')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition hover:scale-[1.02] sm:px-4 sm:text-sm ${
                  activeTab === 'items'
                    ? 'border-[#F3C623] bg-[#8B1A1A] text-[#FFF0A8] shadow-[inset_0_0_0_1px_rgba(243,198,35,.35),0_2px_5px_rgba(0,0,0,.25)]'
                    : 'border-[#A77C36]/70 bg-[#4D2018] text-[#E8D5A6] hover:bg-[#63251C]'
                }`}
              >
                <span aria-hidden="true"><GameIcon name="gift" /></span>
                Vật phẩm lẻ
              </button>
              <button
                type="button"
                aria-pressed={activeTab === 'bundles'}
                onClick={() => setActiveTab('bundles')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition hover:scale-[1.02] sm:px-4 sm:text-sm ${
                  activeTab === 'bundles'
                    ? 'border-[#F3C623] bg-[#8B1A1A] text-[#FFF0A8] shadow-[inset_0_0_0_1px_rgba(243,198,35,.35),0_2px_5px_rgba(0,0,0,.25)]'
                    : 'border-[#A77C36]/70 bg-[#4D2018] text-[#E8D5A6] hover:bg-[#63251C]'
                }`}
              >
                <span aria-hidden="true"><GameIcon name="sofa" /></span>
                Bộ trang trí
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#D4AF37] bg-[#681313] px-3 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#A3221D] sm:text-sm"
            >
              <GameIcon name="close" /> Đóng
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[radial-gradient(ellipse_at_top,#fffdf7_0%,#FDF6E3_68%)] p-3 sm:p-5">
          {activeTab === 'items' ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {shopItems.length === 0 && <p className="col-span-full text-center text-amber-950">Cửa hàng hiện chưa có vật phẩm.</p>}
              {shopItems.map((item) => {
                const canAfford = coins >= item.price;
                return (
                  <div
                    key={item.id}
                    className="group relative flex min-h-40 flex-col items-center justify-between rounded-xl border-[3px] border-double border-[#C6A34A] bg-[#FDF6E3] p-2.5 text-center shadow-[0_3px_8px_rgba(80,48,16,.12),inset_0_0_0_1px_rgba(255,255,255,.9)] transition duration-200 hover:scale-105 hover:border-[#8B1A1A] hover:shadow-[0_8px_18px_rgba(80,48,16,.2)] sm:min-h-48 sm:p-3.5"
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 border-l-2 border-t-2 border-[#8B1A1A]/80" />
                    <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 border-r-2 border-t-2 border-[#8B1A1A]/80" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b-2 border-l-2 border-[#8B1A1A]/80" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 border-b-2 border-r-2 border-[#8B1A1A]/80" />
                    <GameImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-16 object-contain drop-shadow-[0_3px_3px_rgba(70,42,15,.22)] sm:h-24 sm:w-24"
                    />
                    <p className="mt-1 min-h-8 text-xs font-extrabold leading-tight text-[#4A2916] sm:mt-2 sm:min-h-10 sm:text-sm">
                      {item.name}
                    </p>
                    <button
                      disabled={!canAfford}
                      onClick={() => onBuy(item)}
                      className={`mt-2 flex w-full items-center justify-center gap-1 rounded-full border px-1.5 py-1.5 text-[10px] font-extrabold transition sm:gap-1.5 sm:px-2 sm:text-xs ${
                        canAfford
                          ? 'border-[#9A6711] bg-gradient-to-b from-[#F7D358] via-[#F0B82D] to-[#E6A117] text-[#3B2410] shadow-[0_2px_0_#8A5A12,inset_0_1px_0_rgba(255,255,255,.65)] hover:scale-105 hover:brightness-105 active:scale-95'
                          : 'cursor-not-allowed border-stone-300 bg-stone-200 text-stone-400'
                      }`}
                    >
                      <span>Mua · {item.price.toLocaleString('vi-VN')}</span>
                      <GameIcon name="coin" className="h-4 w-4 shrink-0" />
                      <span>xu</span>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {bundles.length === 0 && <p className="col-span-full text-center text-amber-950">Cửa hàng hiện chưa có bộ trang trí.</p>}
              {bundles.map((bundle) => {
                const bundleItems = bundle.itemIds
                  .map((id) => shopItems.find((item) => item.id === id))
                  .filter((item): item is ShopItem => item !== undefined);
                const originalPrice = bundleItems.reduce(
                  (total, item) => total + item.price,
                  0
                );
                const canAfford =
                  bundleItems.length === bundle.itemIds.length &&
                  coins >= bundle.price;

                return (
                  <article
                    key={bundle.id}
                    className="group relative flex flex-col rounded-xl border-[3px] border-double border-[#C6A34A] bg-[#FDF6E3] p-3 shadow-[0_3px_8px_rgba(80,48,16,.12),inset_0_0_0_1px_rgba(255,255,255,.9)] transition duration-200 hover:scale-105 hover:border-[#8B1A1A] hover:shadow-[0_8px_18px_rgba(80,48,16,.2)]"
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 border-l-2 border-t-2 border-[#8B1A1A]/80" />
                    <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 border-r-2 border-t-2 border-[#8B1A1A]/80" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b-2 border-l-2 border-[#8B1A1A]/80" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 border-b-2 border-r-2 border-[#8B1A1A]/80" />
                    <div className="flex h-16 items-center justify-center gap-2 rounded-xl bg-amber-100/60">
                      {bundleItems.map((item) => (
                        <GameImage
                          key={item.id}
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-12 w-12 object-contain"
                        />
                      ))}
                    </div>
                    <h4 className="mt-3 text-sm font-extrabold text-amber-950">
                      {bundle.name}
                    </h4>
                    <p className="mt-1 min-h-8 text-xs text-amber-800">
                      {bundle.description}
                    </p>
                    <p className="mt-2 text-[10px] font-bold text-emerald-700">
                      Tiết kiệm {Math.max(0, originalPrice - bundle.price).toLocaleString('vi-VN')} xu
                    </p>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyBundle(bundle)}
                      className={`mt-2 flex items-center justify-center gap-1.5 rounded-full border px-2 py-2 text-xs font-extrabold transition ${
                        canAfford
                          ? 'border-[#9A6711] bg-gradient-to-b from-[#F7D358] via-[#F0B82D] to-[#E6A117] text-[#3B2410] shadow-[0_2px_0_#8A5A12,inset_0_1px_0_rgba(255,255,255,.65)] hover:scale-105 hover:brightness-105 active:scale-95'
                          : 'cursor-not-allowed border-stone-300 bg-stone-200 text-stone-400'
                      }`}
                    >
                      <GameIcon name="coin" className="h-4 w-4 shrink-0" />
                      <span>Mua bộ · {bundle.price.toLocaleString('vi-VN')} xu</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
