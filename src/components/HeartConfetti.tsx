import { useMemo } from 'react';
import { PixelHeart } from './PixelArt';

type Props = { colors?: string[]; count?: number };

/** Взрыв пиксельных сердечек при победе в мини-игре. */
export default function HeartConfetti({ colors = ['#e86a7a', '#f3d07b', '#b7c4df', '#f6e7c8', '#9fdc9a'], count = 42 }: Props) {
  const pieces = useMemo(() => Array.from({ length: count }, (_, index) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 46 + Math.random() * 55;
    return {
      '--dx': `${Math.cos(angle) * distance}px`,
      '--dy': `${Math.sin(angle) * distance}px`,
      '--rot': `${Math.random() * 540 - 270}deg`,
      '--s': `${9 + Math.random() * 9}px`,
      '--c': colors[index % colors.length],
      '--delay': `${Math.random() * 0.4}s`,
      '--dur': `${0.9 + Math.random() * 0.7}s`,
    } as React.CSSProperties;
  }), [colors, count]);

  return <div className="heart-confetti" aria-hidden="true">
    {pieces.map((style, index) => <span key={index} style={style}><PixelHeart /></span>)}
  </div>;
}
