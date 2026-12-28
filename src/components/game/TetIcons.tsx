export type IconName =
  | 'coin' | 'gold' | 'energy' | 'star' | 'heart' | 'flame' | 'spark'
  | 'mai' | 'peach' | 'lixi' | 'lantern' | 'bag' | 'gift' | 'cake'
  | 'pot' | 'roof' | 'house' | 'shop' | 'temple' | 'brush' | 'journey'
  | 'book' | 'pin' | 'map' | 'firework' | 'guest' | 'mom' | 'dad'
  | 'girl' | 'boy' | 'grandma' | 'grandpa' | 'friends' | 'broom' | 'sponge'
  | 'carp' | 'leaves' | 'rice' | 'beans' | 'pork' | 'coconut' | 'mango'
  | 'papaya' | 'durian' | 'apple' | 'platter' | 'boat' | 'tea' | 'water'
  | 'drum' | 'bamboo' | 'lute' | 'tohe' | 'bow' | 'bell' | 'stamp'
  | 'lock' | 'camera' | 'eye' | 'live' | 'sound' | 'mute' | 'close'
  | 'check' | 'back' | 'next' | 'tap' | 'gong' | 'senh' | 'sofa'
  | 'timer';

interface IconProps {
  name: IconName;
  size?: number | string;
  className?: string;
  label?: string;
}

export function GameIcon({ name, size = '1.25em', className = '', label }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`tet-icon ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <use href={`/icons/tet.svg#${name}`} />
    </svg>
  );
}

// Existing profiles and saved decorations use emoji as identifiers.
const savedIcons: Record<string, IconName> = {
  '🧑': 'guest', '👩': 'mom', '👨': 'dad', '👧': 'girl', '👦': 'boy',
  '👴': 'grandpa', '👵': 'grandma', '🧧': 'lixi', '🏮': 'lantern',
  '🪙': 'coin', '🎀': 'bow', '🎐': 'bell', '✨': 'spark',
};

export function SavedIcon({ value }: { value: string }) {
  const name = Object.hasOwn(savedIcons, value) ? savedIcons[value] : 'guest';
  return <GameIcon name={name} />;
}

const stages: Record<string, IconName> = {
  'ruoc-ong-cong': 'carp',
  'don-nha': 'broom',
  'goi-banh': 'cake',
  'mam-ngu-qua': 'platter',
  'chuc-tet': 'lixi',
  'don-giao-thua': 'firework',
};

export function QuestStageIcon({ stageId, className }: { stageId: string; className: string }) {
  return <GameIcon name={stages[stageId] ?? 'journey'} className={className} />;
}
