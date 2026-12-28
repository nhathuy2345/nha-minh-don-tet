import { GameIcon } from '@/components/game/TetIcons';
import Image, { type ImageProps } from 'next/image';
import assets from '@/data/images.generated.json';

type Props = Omit<ImageProps, 'src' | 'width' | 'height'> & { src: string };

export default function GameImage({ src, alt, ...props }: Props) {
  const asset = assets[src as keyof typeof assets];
  if (!asset) return <span role="img" aria-label={alt}><GameIcon name="gift" /></span>;
  return <Image {...props} {...asset} alt={alt} unoptimized />;
}
