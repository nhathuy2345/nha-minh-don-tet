'use client';

import { GameIcon, SavedIcon } from '@/components/game/TetIcons';
import { useState } from 'react';

export interface UserAccount {
  id: string;
  username: string;
  avatar: string;
}

const AVATARS = ['🧑', '👩', '👨', '👧', '👦', '🧧'];

interface AccountModalProps {
  currentAccount: UserAccount | null;
  onLogin: (email: string, password: string, username: string, avatar: string, register: boolean) => Promise<void>;
  onLogout: () => Promise<void>;
  onClose: () => void;
}

export default function AccountModal({
  currentAccount,
  onLogin,
  onLogout,
  onClose,
}: AccountModalProps) {
  const [register, setRegister] = useState(false);
  const [username, setUsername] = useState(currentAccount?.username ?? '');
  const [avatar, setAvatar] = useState(currentAccount?.avatar ?? '🧑');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if ((register && !trimmed) || !email.trim() || password.length < 6) return;
    setError('');
    setIsSubmitting(true);
    try {
      await onLogin(email.trim(), password, trimmed, avatar, register);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Không thể đăng nhập');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-3xl border-4 border-amber-400 bg-amber-50 p-5 text-amber-950 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-black text-red-700 uppercase">Tài Khoản</h3>
          <button
            onClick={onClose}
            className="rounded-full bg-amber-200 px-3 py-1 text-xs font-bold hover:bg-amber-300"
          >
            <GameIcon name="close" label="Đóng" />
          </button>
        </div>

        {currentAccount ? (
          <div className="space-y-3 text-amber-950">
            <p><SavedIcon value={currentAccount.avatar} /> {currentAccount.username}</p>
            {error && <p role="alert">{error}</p>}
            <button type="button" disabled={isSubmitting} className="rounded-xl bg-red-700 p-3 text-white"
              onClick={async () => {
                setIsSubmitting(true);
                try { await onLogout(); }
                catch (e) { setError(e instanceof Error ? e.message : 'Không thể đăng xuất'); }
                finally { setIsSubmitting(false); }
              }}>Đăng xuất</button>
          </div>
        ) : <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-extrabold text-amber-900">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              required
              className="w-full rounded-xl border-2 border-amber-300 bg-white px-3 py-2 text-sm font-bold text-amber-950 outline-none focus:border-red-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-extrabold text-amber-900">
              Mật khẩu
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              minLength={6}
              required
              className="w-full rounded-xl border-2 border-amber-300 bg-white px-3 py-2 text-sm font-bold text-amber-950 outline-none focus:border-red-500"
            />
          </div>
          {register && <>
          <div>
            <label className="mb-1 block text-xs font-extrabold text-amber-900">
              Tên người chơi
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ví dụ: Nhật Huy"
              maxLength={20}
              className="w-full rounded-xl border-2 border-amber-300 bg-white px-3 py-2 text-sm font-bold text-amber-950 outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-extrabold text-amber-900">
              Chọn ảnh đại diện
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {AVATARS.map((av) => (
                <button
                  key={av}
                  aria-label={av}
                  aria-pressed={avatar === av}
                  type="button"
                  onClick={() => setAvatar(av)}
                  className={`flex h-10 items-center justify-center rounded-xl border-2 text-xl transition ${
                    avatar === av
                      ? 'scale-105 border-red-500 bg-red-100 shadow'
                      : 'border-amber-200 bg-white hover:bg-amber-100/60'
                  }`}
                >
                  <SavedIcon value={av} />
                </button>
              ))}
            </div>
          </div>

          </>}
          {error && (
            <p className="rounded-xl bg-red-100 px-3 py-2 text-xs font-bold text-red-700">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button type="button" disabled={isSubmitting} className="text-amber-900 underline"
              onClick={() => { setRegister(!register); setError(''); }}>
              {register ? 'Đã có tài khoản' : 'Tạo tài khoản mới'}
            </button>
            <button
              type="submit"
              disabled={(register && !username.trim()) || !email.trim() || password.length < 6 || isSubmitting}
              className="flex-1 rounded-xl bg-emerald-600 py-2 text-sm font-extrabold text-white shadow transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              {isSubmitting ? 'Đang xử lý...' : register ? 'Đăng ký' : 'Đăng nhập'}
            </button>
          </div>
        </form>}
      </div>
    </div>
  );
}
