'use client';

import { GameIcon } from '@/components/game/TetIcons';
import { useState } from 'react';

interface Friend {
  id: string;
  name: string;
  level: number;
  houseStyle: string;
  wished: boolean;
}

const INITIAL_FRIENDS: Friend[] = [
  { id: 'f1', name: 'Nhà Minh Anh', level: 28, houseStyle: 'Nhà Quê', wished: false },
  { id: 'f2', name: 'Nhà Gia Bảo', level: 19, houseStyle: 'Nhà Phố', wished: false },
  { id: 'f3', name: 'Nhà Ngọc Hân', level: 32, houseStyle: 'Nhà Gỗ', wished: false },
];

interface FriendsModalProps {
  claimed: string[];
  onSendWish: (friendName: string, message: string) => void;
  onClose: () => void;
}

export default function FriendsModal({ claimed, onSendWish, onClose }: FriendsModalProps) {
  const [friends, setFriends] = useState(() => INITIAL_FRIENDS.map(f => ({ ...f, wished: claimed.includes(f.name) })));
  const [wishText, setWishText] = useState('Chúc mừng năm mới 2027, An Khang Thịnh Vượng!');
  const [notice, setNotice] = useState<string | null>(null);

  const handleWish = (friend: Friend) => {
    if (friend.wished || !wishText.trim()) return;
    setFriends((prev) =>
      prev.map((f) => (f.id === friend.id ? { ...f, wished: true } : f))
    );
    setNotice(`Đã gửi lời chúc tới ${friend.name} (+200 xu)`);
    onSendWish(friend.name, wishText.trim());
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-amber-950 uppercase"><GameIcon name="friends" /> Xóm Nhỏ & Bạn Bè</h3>
          <button
            onClick={onClose}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
          >
            Đóng
          </button>
        </div>

        <label className="mb-1 block text-xs font-bold text-amber-900">
          Lời chúc cho hàng xóm ảo (lưu vào Nhật ký Tết)
        </label>
        <input
          maxLength={160}
          value={wishText}
          onChange={(e) => setWishText(e.target.value)}
          className="mb-3 w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs text-amber-950 outline-none focus:border-amber-500"
        />

        <div className="space-y-2">
          {friends.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between rounded-xl border border-amber-300 bg-white px-3 py-2.5 shadow-sm"
            >
              <div>
                <p className="text-sm font-extrabold text-amber-950">{f.name}</p>
                <p className="text-[11px] text-amber-800">
                  Cấp {f.level} • {f.houseStyle}
                </p>
              </div>
              <button
                disabled={f.wished || !wishText.trim()}
                onClick={() => handleWish(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  f.wished
                    ? 'cursor-default bg-emerald-100 text-emerald-800'
                    : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
                }`}
              >
                {f.wished ? <>Đã chúc <GameIcon name="check" label="Hoàn thành" /></> : 'Chúc Tết'}
              </button>
            </div>
          ))}
        </div>

        {notice && (
          <p className="mt-3 rounded-lg bg-emerald-100 px-3 py-1.5 text-center text-xs font-bold text-emerald-900">
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}
