import { useMemo, type CSSProperties, type MouseEvent } from 'react';
import { Avatar, Chest, PixelHeart, PixelStar } from './PixelArt';
import { MONTHS, START_MONTH, TOTAL_MONTHS, collectedMonths, seasonForMonth, type Story } from '../lib/story';

export type Position = { x: number; y: number };

type WorldProps = {
  story: Story;
  month: number;
  position: Position;
  walking: boolean;
  onMove: (position: Position) => void;
  onChest: () => void;
};

export function Snow({ count = 65, className = '' }: { count?: number; className?: string }) {
  const flakes = useMemo(() => Array.from({ length: count }, (_, index) => ({
    left: `${((index * 73.17 + 19) % 100).toFixed(2)}%`,
    '--size': `${index % 5 === 0 ? 4 : index % 3 === 0 ? 3 : 2}px`,
    '--duration': `${9 + index % 13}s`,
    '--delay': `${-((index * 1.37) % 22)}s`,
    '--drift': `${index % 2 ? 55 : -45}px`,
    opacity: 0.25 + (index % 6) * 0.1,
  } as CSSProperties)), [count]);
  return <div className={`snow ${className}`} aria-hidden="true">{flakes.map((style, index) => <i key={index} style={style} />)}</div>;
}

export function Rain() {
  return <div className="rain" aria-hidden="true"><i /><i /></div>;
}

export default function GameWorld({ story, month, position, walking, onMove, onChest }: WorldProps) {
  const finished = collectedMonths(story) === TOTAL_MONTHS;
  const season = seasonForMonth(month);
  const move = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onMove({ x: Math.max(22, Math.min(87, (event.clientX - rect.left) / rect.width * 100)), y: Math.max(30, Math.min(82, (event.clientY - rect.top) / rect.height * 100)) });
  };

  return <div className={`game-world season-${season}`} onClick={move} aria-label="Зимняя карта. Нажмите на свободное место, чтобы переместить героев.">
    <div className="world-background" />
    <div className="world-atmosphere" />
    <div className="chimney-smoke" aria-hidden="true"><i /><i /><i /></div>
    <div className="wooden-sign" aria-hidden="true"><span>{story.year}</span><i /></div>
    <div className="golden-trail" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ left: `${55 + i * 1.55}%`, top: `${57 - i * 1.6}%`, animationDelay: `${i * 0.18}s` }} />)}</div>

    <div className={`hero-pair ${walking ? 'is-walking' : ''}`} style={{ '--pair-x': `${position.x}%`, '--pair-y': `${position.y}%` } as CSSProperties}>
      <div className={`speech-bubble ${walking ? 'is-hidden' : ''}`}><span>{finished ? 'Лучшее ещё впереди.' : month === START_MONTH ? 'Пойдём вспоминать\nнаш год?' : 'Помнишь, как это было?'}<PixelHeart /></span></div>
      <div className="character"><span className="character-name">{story.recipient}</span><Avatar /></div>
      <div className="character girl"><span className="character-name">{story.sender}</span><Avatar girl /></div>
      <PixelHeart className="pair-heart" />
    </div>

    <button className={`world-chest ${finished ? 'final-chest' : ''}`} onClick={event => { event.stopPropagation(); onChest(); }} aria-label={finished ? 'Открыть последний подарок' : `Открыть сундук: ${MONTHS[month]}`}>
      <span className="chest-aura" />
      <span className="quest-arrow" aria-hidden="true" />
      <PixelStar className="chest-sparkle sparkle-one" />
      <PixelStar className="chest-sparkle sparkle-two" />
      <Chest gift={finished} />
      <span className="chest-caption">{finished ? story.year + 1 : MONTHS[month]}</span>
    </button>
    {season === 'winter' && <Snow />}
    {season === 'spring' && <Snow className="petals" />}
    {season === 'autumn' && <Snow className="leaves" />}
    {(season === 'spring' || season === 'autumn') && <Rain />}
    <div className="world-vignette" />
  </div>;
}