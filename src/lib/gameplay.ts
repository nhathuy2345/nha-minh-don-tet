import type { CookingPot, PlacedItem, TetQuestStageId } from '../types/game';

export function potReady(pot: CookingPot, now: number) {
  return pot.status === 'ready' ||
    (pot.status === 'cooking' && (pot.endsAt === null || now >= pot.endsAt));
}

export function isHarvestablePlant(item: Pick<PlacedItem, 'imageUrl'>) {
  return item.imageUrl.endsWith('/quat.png');
}

export function setStored(items: PlacedItem[], id: string, stored: boolean,
  available: (visible: PlacedItem[]) => { posX: number; posY: number }) {
  return items.map(item => {
    if (item.id !== id || Boolean(item.stored) === stored) return item;
    if (stored) return { ...item, stored: true };
    const visible = items.filter(i => !i.stored);
    const occupied = visible.some(i =>
      Math.abs(i.posX - item.posX) < 9 && Math.abs(i.posY - item.posY) < 9);
    return { ...item, ...(occupied ? available(visible) : {}), stored: false };
  });
}

export type JourneyProgress = {
  carpReleased: number;
  cleaned?: boolean;
  countdownDone: boolean;
  wishSent: boolean;
};

export function stageRequirements(progress: JourneyProgress, locations: string[], cooked: boolean,
  receivedLixi: boolean): Record<TetQuestStageId, string> {
  return {
    'ruoc-ong-cong': progress.carpReleased >= 3 ? '' : 'Thả đủ 3 cá chép',
    'don-nha': '',
    'goi-banh': cooked ? '' : 'Gói một mẻ bánh trong Nấu bánh',
    'mam-ngu-qua': locations.includes('cho-noi') ? '' : 'Bày mâm quả ở Chợ nổi',
    'chuc-tet': !progress.wishSent ? 'Gửi một lời chúc Tết' : receivedLixi ? '' : 'Mở một phong bao lì xì',
    'don-giao-thua': progress.countdownDone ? '' : 'Hoàn thành đếm ngược Giao thừa',
  };
}
