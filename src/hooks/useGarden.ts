import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { INITIAL_PLACED_ITEMS } from '@/data/initialData';
import type { DecorationBundle, ShopItem } from '@/data/shop';
import type { TreeOrnament } from '@/components/game/MaiDecorModal';
import type { Loaded } from '@/lib/game-storage';
import type { ActiveModal, DailyMissionId, DecorationLayoutPreset, PlacedItem, PlayerStats, QuestActionId } from '@/types/game';
import { getAvailableDecorationPosition, getLayoutPosition } from '@/lib/decoration-layouts';
import { isHarvestablePlant, setStored } from '@/lib/gameplay';
import { playGameSound } from '@/lib/game-audio';

const PLANT_REGROW_DURATION_MS = 2 * 60_000;

const normalizeSavedItems = (items: unknown): PlacedItem[] => {
  if (!Array.isArray(items)) return INITIAL_PLACED_ITEMS;

  return items.map((item: PlacedItem) => {
    if (!item || typeof item.imageUrl !== 'string') return item;

    const imageUrl = item.imageUrl.startsWith('public/')
      ? `/${item.imageUrl.slice('public/'.length)}`
      : item.imageUrl;

    let normalizedItem =
      imageUrl === item.imageUrl ? item : { ...item, imageUrl };
    if (
      imageUrl.includes('bo-ban-ghe') &&
      item.posX === 50 &&
      item.posY === 40 &&
      item.defaultPosX === 50 &&
      item.defaultPosY === 40
    ) {
      normalizedItem = {
        ...normalizedItem,
        posX: 68,
        posY: 38,
        defaultPosX: 68,
        defaultPosY: 38,
      };
    }
    if (!isHarvestablePlant(normalizedItem)) {
      if (!item.isReady && item.readyAt === undefined) return normalizedItem;
      const { readyAt: _readyAt, ...decoration } = normalizedItem;
      return { ...decoration, isReady: false };
    }
    if (!item.isReady && typeof item.readyAt !== 'number') {
      return {
        ...normalizedItem,
        readyAt: Date.now() + PLANT_REGROW_DURATION_MS,
      };
    }
    return normalizedItem;
  });
};

interface GardenOptions {
  loaded: Loaded;
  shopItems: ShopItem[];
  stats: PlayerStats;
  setStats: Dispatch<SetStateAction<PlayerStats>>;
  setActiveModal: (modal: ActiveModal) => void;
  recordDailyAction: (id: DailyMissionId) => void;
  recordQuestAction: (id: QuestActionId) => void;
  showToast: (message: string) => void;
  soundOn: boolean;
  unlock: (id: string) => void;
}

export function useGarden({ loaded, shopItems, stats, setStats, setActiveModal, recordDailyAction,
  recordQuestAction, showToast, soundOn, unlock }: GardenOptions) {
  const { saved } = loaded;
  const [potPos, setPotPos] = useState(() => {
    if (saved?.potPos) return saved.potPos;
    if (!loaded.account || loaded.importing) {
      try {
        const pos = JSON.parse(localStorage.getItem('tet-pot-pos') ?? 'null');
        if (Number.isFinite(pos?.posX) && Number.isFinite(pos?.posY)) return { posX: Number(pos.posX), posY: Number(pos.posY) };
      } catch { /* Use default position for malformed legacy data. */ }
    }
    return { posX: 19, posY: 64 };
  });
  const [items, setItems] = useState(() => normalizeSavedItems(saved?.items));
  const visibleItems = items.filter(item => !item.stored);
  const [decoratingTree, setDecoratingTree] = useState<PlacedItem | null>(null);
  const [treeOrnaments, setTreeOrnaments] = useState<Record<string, TreeOrnament[]>>(saved?.treeOrnaments ?? {});
  // Only wake the garden when a plant is due, including plants in storage.
  const nextHarvest = items.reduce((soonest, item) =>
    !item.isReady && item.readyAt ? Math.min(soonest, item.readyAt) : soonest, Infinity);
  useEffect(() => {
    if (!Number.isFinite(nextHarvest)) return;
    const refresh = () => {
      const now = Date.now();
      if (now < nextHarvest) return;
      setItems(prev => prev.map(item => {
        if (item.isReady || !item.readyAt || item.readyAt > now) return item;
        const { readyAt: _readyAt, ...ready } = item;
        return { ...ready, isReady: true };
      }));
    };
    const timer = window.setTimeout(refresh, Math.max(0, nextHarvest - Date.now()) + 10);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [nextHarvest]);

  const handleStore = (id: string, stored: boolean) => {
    setItems(prev => setStored(prev, id, stored, getAvailableDecorationPosition));
    if (!stored) {
      recordDailyAction('decorate');
      setActiveModal('decorate');
    }
    showToast(stored ? 'Đã cất vào Túi đồ.' : 'Đã bày ra sân. Kéo để đổi vị trí.');
  };

  const handleMoveItem = (id: string, posX: number, posY: number) => {
    const item = items.find((placed) => placed.id === id);
    if (item && (item.posX !== posX || item.posY !== posY)) {
      recordDailyAction('decorate');
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, posX, posY } : item))
    );
  };

  const handleApplyLayout = (preset: DecorationLayoutPreset) => {
    recordDailyAction('decorate');
    setItems(prev => {
      let index = 0;
      return prev.map(item => item.stored ? item : { ...item, ...getLayoutPosition(preset, index++) });
    });
    showToast('Đã sắp xếp lại sân nhà theo bố cục mới!');
  };

  const handleRestoreLayout = () => {
    recordDailyAction('decorate');
    setItems((prev) => {
      const restored: PlacedItem[] = [];
      return prev.map((item) => {
        if (item.stored) return item;
        const initialItem = INITIAL_PLACED_ITEMS.find(
          (initial) => initial.id === item.id
        );
        const position =
          typeof item.defaultPosX === 'number' &&
          typeof item.defaultPosY === 'number'
            ? { posX: item.defaultPosX, posY: item.defaultPosY }
          : initialItem
            ? { posX: initialItem.posX, posY: initialItem.posY }
            : getAvailableDecorationPosition(restored);
        const restoredItem = { ...item, ...position };
        restored.push(restoredItem);
        return restoredItem;
      });
    });
    showToast('Đã khôi phục vị trí trang trí!');
  };

  const handleClickItem = (item: PlacedItem) => {
    const lowerName = item.name.toLowerCase();
    if (lowerName.includes('mai') || lowerName.includes('đào')) {
      setDecoratingTree(item);
      return;
    }

    if (isHarvestablePlant(item) && item.isReady) {
      recordDailyAction('harvest');
      const readyAt = Date.now() + PLANT_REGROW_DURATION_MS;
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, isReady: false, readyAt } : i
        )
      );
      setStats((prev) => ({ ...prev, coins: prev.coins + 300 }));
      playGameSound('reward', soundOn);
      showToast(`Thu hoạch lộc từ ${item.name} (+300 xu). Cây hồi sau 2 phút.`);
    }
  };

  const handleSaveTreeDecor = (itemId: string, ornaments: TreeOrnament[]) => {
    const treeName = decoratingTree?.name ?? 'cây';
    if (ornaments.length > 0) {
      recordDailyAction('decorate');
      recordQuestAction('decorate-tree');
      if (treeName.toLowerCase().includes('đào')) unlock('col-hoa-dao');
    }
    setTreeOrnaments((prev) => ({ ...prev, [itemId]: ornaments }));
    setDecoratingTree(null);
    showToast(`Đã lưu trang trí ${treeName} (${ornaments.length} phụ kiện)!`);
  };

  const handleBuyItem = (shopItem: ShopItem) => {
    if (stats.coins < shopItem.price) return;
    recordDailyAction('decorate');
    if (shopItem.id === 'cau-doi') {
      recordQuestAction('hang-couplet');
      unlock('col-cau-doi');
    }
    const position =
      shopItem.defaultPosition ?? getAvailableDecorationPosition(visibleItems);
    const newItem: PlacedItem = {
      id: `${shopItem.id}-${Date.now()}-${items.length}`,
      name: shopItem.name,
      imageUrl: shopItem.imageUrl,
      ...position,
      defaultPosX: position.posX,
      defaultPosY: position.posY,
      zIndex: items.length + 10,
      isReady: false,
      ...(shopItem.id === 'cay-quat' ? { readyAt: Date.now() + PLANT_REGROW_DURATION_MS } : {}),
    };
    setStats((prev) => ({ ...prev, coins: prev.coins - shopItem.price }));
    setItems((prev) => [...prev, newItem]);
    setActiveModal('decorate');
    showToast(`Đã mua ${shopItem.name}! Kéo thả để đặt vị trí.`);
  };

  const handleBuyBundle = (bundle: DecorationBundle) => {
    if (stats.coins < bundle.price) return;

    const bundleItems: ShopItem[] = [];
    for (const itemId of bundle.itemIds) {
      const shopItem = shopItems.find((item) => item.id === itemId);
      if (!shopItem) {
        console.error(`Không tìm thấy vật phẩm "${itemId}" trong bộ ${bundle.id}.`);
        showToast('Bộ trang trí hiện không khả dụng.');
        return;
      }
      bundleItems.push(shopItem);
    }

    const stagedItems = [...items];
    bundleItems.forEach((shopItem, index) => {
      const position = getAvailableDecorationPosition(stagedItems.filter(item => !item.stored));
      const placedItem: PlacedItem = {
        id: `${shopItem.id}-${Date.now()}-${items.length + index}`,
        name: shopItem.name,
        imageUrl: shopItem.imageUrl,
        ...position,
        defaultPosX: position.posX,
        defaultPosY: position.posY,
        zIndex: stagedItems.length + 10,
        isReady: false,
        ...(shopItem.id === 'cay-quat' ? { readyAt: Date.now() + PLANT_REGROW_DURATION_MS } : {}),
      };
      if (isHarvestablePlant(placedItem)) placedItem.readyAt = Date.now() + PLANT_REGROW_DURATION_MS;
      stagedItems.push(placedItem);

    });

    recordDailyAction('decorate');
    if (bundle.itemIds.includes('cau-doi')) {
      recordQuestAction('hang-couplet');
      unlock('col-cau-doi');
    }
    setStats((prev) => ({ ...prev, coins: prev.coins - bundle.price }));
    setItems(stagedItems);
    setActiveModal('decorate');
    showToast(`Đã mua bộ ${bundle.name}! Kéo thả để sắp xếp.`);
  };

  return {
    items, setItems, visibleItems, potPos, setPotPos, treeOrnaments, decoratingTree, setDecoratingTree,
    handleStore, handleMoveItem, handleApplyLayout, handleRestoreLayout, handleClickItem,
    handleSaveTreeDecor, handleBuyItem, handleBuyBundle,
  };
}
