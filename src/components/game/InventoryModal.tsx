'use client';

import { GameIcon } from '@/components/game/TetIcons';
import GameImage from './GameImage';

import { PlacedItem } from '@/types/game';

interface InventoryModalProps {
  items: PlacedItem[];
  onStore: (id: string, stored: boolean) => void;
  onClose: () => void;
}

export default function InventoryModal({ items, onStore, onClose }: InventoryModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-amber-950 uppercase"><GameIcon name="bag" /> Túi Đồ</h3>
          <button
            onClick={onClose}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
          >
            Đóng
          </button>
        </div>

        <div className="max-h-[65dvh] space-y-4 overflow-y-auto">
          {[true, false].map(stored => {
            const group = items.filter(item => Boolean(item.stored) === stored);
            return (
              <section key={String(stored)}>
                <h4 className="mb-2 text-sm font-bold text-amber-900">
                  {stored ? 'Trong túi' : 'Đang bày trên sân'} ({group.length})
                </h4>
                {!group.length && <p className="text-xs text-amber-800">
                  {stored ? 'Cất vật phẩm ở dưới để dùng lại sau.' : 'Chọn Bày ra sân để trang trí lại.'}
                </p>}
                <ul className="space-y-2">
                  {group.map(item => (
                    <li key={item.id} className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white p-2">
                      <GameImage alt="" src={item.imageUrl} className="h-12 w-12 object-contain" />
                      <div className="flex-1 text-sm font-bold text-amber-950">
                        {item.name}
                        <p className="text-xs font-normal text-amber-800">
                          {stored ? 'Đã cất' : `Vị trí ${item.posX}% / ${item.posY}%`}
                        </p>
                      </div>
                      <button type="button" onClick={() => onStore(item.id, !stored)}
                        aria-label={stored ? `Bày ${item.name} ra sân` : `Cất ${item.name}`}
                        className="rounded-lg bg-red-800 px-3 py-2 text-xs font-bold text-white hover:bg-red-700">
                        {stored ? 'Bày ra sân' : 'Cất vào túi'}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
