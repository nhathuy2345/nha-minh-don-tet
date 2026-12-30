import type { GameConfig } from '@/lib/game-config';
import { supabase } from '@/lib/supabase';

export interface AdminItem {
  id: string;
  name: string;
  price: number;
  image_url: string;
  enabled: boolean;
}

export interface AdminBundle extends Omit<AdminItem, 'image_url'> {
  description: string;
  item_ids: string[];
}

export interface AdminPlayer {
  id: string;
  email: string | null;
  name: string;
  created_at: string | null;
  last_seen_at: string | null;
  suspended: boolean;
  reason: string | null;
  admin: boolean;
}

export interface AdminDashboard {
  accounts: number;
  withSave: number;
  suspended: number;
  online: number;
  activeToday: number;
  createdToday: number;
  config: GameConfig;
  items: AdminItem[];
  bundles: AdminBundle[];
  audit: { id: number; action: string; target: string; created_at: string }[];
}

export type AdminAction = 'announcement' | 'settings' | 'item' | 'bundle' | 'journey' | 'player';
export type SaveAdmin = (action: AdminAction, payload: Record<string, unknown>) => Promise<boolean>;

export async function adminRequest<T>(action: AdminAction | 'dashboard' | 'players', payload: Record<string, unknown> = {}) {
  const { data, error } = await supabase.rpc('game_admin', { p_action: action, p_payload: payload });
  if (error?.code === '42501') throw new Error('Tài khoản này không có quyền thực hiện thao tác quản trị.');
  if (error?.code === 'PGRST202') throw new Error('Supabase chưa được cài migration quản trị.');
  if (error?.code?.startsWith('22') || error?.code?.startsWith('23')) throw new Error('Dữ liệu nằm ngoài phạm vi cho phép hoặc người chơi không còn tồn tại.');
  if (error || data == null) throw new Error('Không kết nối được bảng quản trị. Hãy thử lại.');
  return data as T;
}

export function formatAdminDate(date: string | null) {
  return date ? new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(date)) : '—';
}
