import { GameIcon } from '@/components/game/TetIcons';
import Image, { type ImageProps } from 'next/image';
import assets from '@/data/images.generated.json';
import { getUploadedItemImage } from '@/lib/game-config';

type Props = Omit<ImageProps, 'src' | 'width' | 'height'> & { src: string };

export default function GameImage({ src, alt, ...props }: Props) {
  const asset = assets[src as keyof typeof assets];
  const uploaded = getUploadedItemImage(src);
  if (uploaded) return <Image {...props} src={uploaded} width={256} height={256} alt={alt} unoptimized />;
  if (!asset) return <span role="img" aria-label={alt}><GameIcon name="gift" /></span>;
  return <Image {...props} {...asset} alt={alt} unoptimized />;
}
