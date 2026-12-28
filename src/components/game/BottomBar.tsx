'use client';

import { GameIcon, type IconName } from '@/components/game/TetIcons';
import { useState } from 'react';
import { ActiveModal } from '@/types/game';

interface BottomBarProps {
  activeModal: ActiveModal;
  onSelect: (modal: ActiveModal) => void;
  readyBadges?: Partial<Record<Exclude<ActiveModal, null>, boolean>>;
}

interface NavButtonDef {
  id: Exclude<ActiveModal, null>;
  label: string;
  icon: IconName;
}

const LEFT_BUTTONS: NavButtonDef[] = [
  { id: 'shop', label: 'Cửa hàng', icon: 'shop' },
  { id: 'decorate', label: 'Trang trí', icon: 'brush' },
  { id: 'tet-hub', label: 'Hành trình', icon: 'journey' },
];

const RIGHT_BUTTONS: NavButtonDef[] = [
  { id: 'cook', label: 'Nấu bánh', icon: 'pot' },
  { id: 'lixi', label: 'Lì xì', icon: 'lixi' },
  { id: 'friends', label: 'Bạn bè', icon: 'friends' },
  { id: 'inventory', label: 'Túi đồ', icon: 'bag' },
];

const MOBILE_PRIMARY: NavButtonDef[] = LEFT_BUTTONS;
const MOBILE_ACTIONS: NavButtonDef[] = RIGHT_BUTTONS;

export default function BottomBar({ activeModal, onSelect, readyBadges = {} }: BottomBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const hasActionBadge = MOBILE_ACTIONS.some((b) => readyBadges[b.id]);

  const renderBtn = (btn: NavButtonDef) => {
    const active = activeModal === btn.id;
    const hasBadge = Boolean(readyBadges[btn.id]);
    return (
      <button
        key={btn.id}
        aria-pressed={active}
        onClick={() => {
          onSelect(active ? null : btn.id);
          setMobileMenuOpen(false);
        }}
        className={`tet-nav relative flex h-16 min-w-0 flex-1 flex-col items-center justify-center rounded-2xl border-2 text-[10px] font-extrabold shadow-md transition hover:-translate-y-0.5 active:scale-95 sm:h-[76px] sm:w-[76px] sm:flex-none sm:text-[11px] ${
          active
            ? 'border-red-500 bg-amber-200 text-red-900'
            : 'border-amber-300 bg-amber-50/95 text-amber-950'
        }`}
      >
        {hasBadge && (
          <span
            className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-amber-50"
            title="Có mục sẵn sàng"
          />
        )}
        <GameIcon name={btn.icon} className="size-9 sm:size-11" />
        <span className="mt-0.5 whitespace-nowrap">{btn.label}</span>
      </button>
    );
  };

  return (
    <div className="pointer-events-none fixed right-2 bottom-2 left-2 z-[31] flex flex-col items-center gap-2 sm:right-3 sm:bottom-3 sm:left-3 sm:flex-row sm:items-end sm:justify-between">
      {mobileMenuOpen && (
        <div className="pointer-events-auto grid w-full max-w-md grid-cols-4 gap-1.5 rounded-2xl border-2 border-amber-300 bg-amber-50/95 p-2 shadow-xl sm:hidden">
          {MOBILE_ACTIONS.map(renderBtn)}
        </div>
      )}

      <div className="pointer-events-auto flex w-full max-w-md gap-1.5 sm:hidden">
        {MOBILE_PRIMARY.map(renderBtn)}
        <button
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
          className={`tet-nav relative flex h-16 min-w-0 flex-1 flex-col items-center justify-center rounded-2xl border-2 text-[10px] font-extrabold shadow-md transition active:scale-95 ${
            mobileMenuOpen
              ? 'border-red-500 bg-amber-200 text-red-900'
              : 'border-amber-300 bg-amber-50/95 text-amber-950'
          }`}
        >
          {hasActionBadge && (
            <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-amber-50" />
          )}
          <GameIcon name="spark" className="size-9" />
          <span className="mt-0.5 whitespace-nowrap">Hành động</span>
        </button>
      </div>

      <div className="pointer-events-auto hidden gap-2 sm:flex">{LEFT_BUTTONS.map(renderBtn)}</div>
      <div className="pointer-events-auto hidden gap-2 sm:flex">{RIGHT_BUTTONS.map(renderBtn)}</div>
    </div>
  );
}
