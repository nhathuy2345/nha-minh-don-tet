import { DECORATION_BUNDLES, SHOP_ITEMS, type DecorationBundle, type ShopItem } from '@/data/shop';
import { INITIAL_STATS } from '@/data/initialData';
import { COOK_ENERGY_COST } from './game-energy';
import { supabase } from './supabase';

export interface GameConfig {
  announcement: string;
  initialCoins: number;
  cookSeconds: number;
  cookEnergy: number;
  fireworkLimit: number;
  fireworkFinishedLimit: number;
  items: ShopItem[];
  bundles: DecorationBundle[];
  journey: Record<string, { title: string; description: string }>;
}

export const ITEM_ART_BUCKET = 'game-item-images';

export function getUploadedItemImage(path: string) {
  if (!/^storage:[a-f0-9-]{36}\.(png|webp|jpg|jpeg)$/.test(path)) return undefined;
  return supabase.storage.from(ITEM_ART_BUCKET).getPublicUrl(path.slice('storage:'.length)).data.publicUrl;
}

const defaultConfig: GameConfig = {
  announcement: '',
  initialCoins: INITIAL_STATS.coins,
  cookSeconds: 30,
  cookEnergy: COOK_ENERGY_COST,
  fireworkLimit: 20,
  fireworkFinishedLimit: 50,
  items: SHOP_ITEMS,
  bundles: DECORATION_BUNDLES,
  journey: {},
};

export async function loadGameConfig(): Promise<GameConfig> {
  const { data, error } = await supabase.rpc('game_public_config');
  return error || !data ? defaultConfig : data as GameConfig;
}
