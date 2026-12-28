import { DecorationLayoutPreset, PlacedItem } from '@/types/game';

interface Position {
  posX: number;
  posY: number;
}

export const DECORATION_LAYOUTS: {
  id: DecorationLayoutPreset;
  label: string;
}[] = [
  { id: 'balanced', label: 'Cân đối' },
  { id: 'garden', label: 'Sân vườn' },
  { id: 'gathering', label: 'Sum vầy' },
];

const LAYOUT_POSITIONS: Record<DecorationLayoutPreset, Position[]> = {
  balanced: [
    { posX: 22, posY: 58 },
    { posX: 43, posY: 48 },
    { posX: 64, posY: 58 },
    { posX: 82, posY: 49 },
    { posX: 32, posY: 78 },
    { posX: 52, posY: 76 },
    { posX: 72, posY: 78 },
    { posX: 12, posY: 72 },
    { posX: 90, posY: 72 },
  ],
  garden: [
    { posX: 18, posY: 64 },
    { posX: 34, posY: 52 },
    { posX: 50, posY: 64 },
    { posX: 67, posY: 52 },
    { posX: 83, posY: 64 },
    { posX: 26, posY: 81 },
    { posX: 50, posY: 78 },
    { posX: 74, posY: 81 },
    { posX: 91, posY: 78 },
  ],
  gathering: [
    { posX: 25, posY: 52 },
    { posX: 42, posY: 65 },
    { posX: 58, posY: 65 },
    { posX: 75, posY: 52 },
    { posX: 32, posY: 80 },
    { posX: 50, posY: 80 },
    { posX: 68, posY: 80 },
    { posX: 15, posY: 70 },
    { posX: 85, posY: 70 },
  ],
};

const SPAWN_POSITIONS: Position[] = [
  { posX: 20, posY: 55 },
  { posX: 34, posY: 68 },
  { posX: 50, posY: 48 },
  { posX: 66, posY: 68 },
  { posX: 82, posY: 52 },
  { posX: 25, posY: 82 },
  { posX: 48, posY: 82 },
  { posX: 72, posY: 82 },
];

export function getLayoutPosition(
  preset: DecorationLayoutPreset,
  index: number
): Position {
  const positions = LAYOUT_POSITIONS[preset];
  const base = positions[index % positions.length];
  const extraRows = Math.floor(index / positions.length);

  return {
    posX: Math.min(95, Math.max(5, base.posX + (extraRows % 2 === 0 ? 0 : 4))),
    posY: Math.min(90, Math.max(15, base.posY - extraRows * 3)),
  };
}

export function getAvailableDecorationPosition(
  items: readonly Pick<PlacedItem, 'posX' | 'posY'>[]
): Position {
  const available = SPAWN_POSITIONS.find(
    (spot) =>
      !items.some(
        (item) =>
          Math.abs(item.posX - spot.posX) < 9 &&
          Math.abs(item.posY - spot.posY) < 9
      )
  );
  if (available) return available;

  for (let index = 0; index < 40; index += 1) {
    const candidate = {
      posX: 10 + (index % 8) * 11,
      posY: 35 + Math.floor(index / 8) * 10,
    };
    const isOccupied = items.some(
      (item) =>
        Math.abs(item.posX - candidate.posX) < 9 &&
        Math.abs(item.posY - candidate.posY) < 9
    );
    if (!isOccupied) return candidate;
  }

  return { posX: 50, posY: 85 };
}
