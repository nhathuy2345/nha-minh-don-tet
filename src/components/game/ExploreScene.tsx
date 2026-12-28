import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';
import type { ExploreLocation } from '@/types/game';
import GameLoading from './GameLoading';

const Village = dynamic(() => import('./VillageExploreScene'), { loading: GameLoading });
const Market = dynamic(() => import('./TetMarketExploreScene'), { loading: GameLoading });
const OldQuarter = dynamic(() => import('./OldQuarterExploreScene'), { loading: GameLoading });
const Imperial = dynamic(() => import('./ImperialExploreScene'), { loading: GameLoading });
const Floating = dynamic(() => import('./FloatingMarketExploreScene'), { loading: GameLoading });

type Props = Pick<ComponentProps<typeof Village>,
  'soundOn' | 'warmth' | 'bonusClaims' | 'onBonusActivity' | 'onOpenMap' | 'onClose'> & {
  location: ExploreLocation['id'];
  explored: boolean;
  onComplete: (warmth: number, word?: string) => void;
};

export default function ExploreScene({ location, explored, onComplete, ...common }: Props) {
  switch (location) {
    case 'lang-que': return <Village {...common} isLangQueExplored={explored} onCompleteDongQuest={onComplete} />;
    case 'cho-tet': return <Market {...common} isChoTetExplored={explored} onCompleteChoTetQuest={onComplete} />;
    case 'pho-co': return <OldQuarter {...common} isPhoCoExplored={explored} onCompletePhoCoQuest={onComplete} />;
    case 'cung-dinh': return <Imperial {...common} isCungDinhExplored={explored} onCompleteCungDinhQuest={onComplete} />;
    case 'cho-noi': return <Floating {...common} isChoNoiExplored={explored} onCompleteChoNoiQuest={onComplete} />;
  }
}
