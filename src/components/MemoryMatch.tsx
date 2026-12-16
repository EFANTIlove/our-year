import { useEffect, useRef, useState } from 'react';
import { PixelHeart, Icon } from './PixelArt';
import HeartConfetti from './HeartConfetti';
import type { Memory } from '../lib/story';

type Card = { uid: string; pair: number; img: string };

const PAIRS_TARGET = 6;
const CROP_REGIONS = [
  { x: 0, y: 0, w: 0.5, h: 0.5 },
  { x: 0.5, y: 0, w: 0.5, h: 0.5 },
  { x: 0, y: 0.5, w: 0.5, h: 0.5 },
  { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
  { x: 0.25, y: 0.25, w: 0.5, h: 0.5 },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Не удалось загрузить фото'));
    image.src = src;
  });
}

async function cropPhoto(src: string, region: { x: number; y: number; w: number; h: number }): Promise<string> {
  const image = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 300;
  const context = canvas.getContext('2d');
  if (!context) return src;
  context.drawImage(image, image.naturalWidth * region.x, image.naturalHeight * region.y, image.naturalWidth * region.w, image.naturalHeight * region.h, 0, 0, 300, 300);
  return canvas.toDataURL('image/jpeg', 0.82);
}

/** 6 разных картинок для пар: сначала целые фото месяца, потом их крупные фрагменты. */
async function buildTileImages(photos: Memory[]): Promise<string[]> {
  const tiles: string[] = [];
  for (const photo of photos) {
    if (tiles.length >= PAIRS_TARGET) break;
    tiles.push(photo.src);
  }
  for (const photo of photos) {
    if (tiles.length >= PAIRS_TARGET) break;
    for (const region of CROP_REGIONS) {
      if (tiles.length >= PAIRS_TARGET) break;
      tiles.push(await cropPhoto(photo.src, region));
    }
  }
  return tiles.slice(0, PAIRS_TARGET);
}

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

type Props = {
  memories: Memory[];
  monthName: string;
  onClose: () => void;
  onSolved: () => void;
};

export default function MemoryMatch({ memories, monthName, onClose, onSolved }: Props) {
  const [deck, setDeck] = useState<Card[] | null>(null);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const reported = useRef(false);
  const flipTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pairsCount = deck ? deck.length / 2 : PAIRS_TARGET;
  const won = deck !== null && matched.length === pairsCount;

  const startNew = async () => {
    setDeck(null);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    reported.current = false;
    const photos = memories.filter(memory => !memory.contain);
    const images = await buildTileImages(photos);
    setDeck(shuffled(images.flatMap((img, pair) => [
      { uid: `${pair}a`, pair, img },
      { uid: `${pair}b`, pair, img },
    ])));
  };

  useEffect(() => { void startNew(); return () => clearTimeout(flipTimer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!started || won) return;
    const timer = setInterval(() => setSeconds(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [started, won]);

  useEffect(() => {
    if (won && !reported.current) {
      reported.current = true;
      onSolved();
    }
  }, [won, onSolved]);

  const flip = (card: Card) => {
    if (!deck || won || flipped.includes(card.uid) || matched.includes(card.pair) || flipped.length >= 2) return;
    setStarted(true);
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);
    if (nextFlipped.length < 2) return;
    setMoves(value => value + 1);
    const first = deck.find(item => item.uid === nextFlipped[0])!;
    if (first.pair === card.pair) {
      setMatched(current => [...current, card.pair]);
      setFlipped([]);
    } else {
      flipTimer.current = setTimeout(() => setFlipped([]), 720);
    }
  };

  const timeLabel = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return <div className="puzzle-scene">
    <p className="puzzle-title">Мини-игра · Найди пару</p>
    <p className="puzzle-sub">Переворачивай карточки и находи одинаковые фотографии из месяца «{monthName}».</p>
    {!deck ? <p className="match-loading">Готовим карточки…</p> : <>
      <p className="puzzle-moves">Ходов: {moves} · Время: {timeLabel} · Пар: {matched.length} / {pairsCount}</p>
      <div className="match-grid" role="group" aria-label="Карточки парами">
        {deck.map(card => {
          const faceUp = flipped.includes(card.uid) || matched.includes(card.pair);
          const isMatched = matched.includes(card.pair);
          return <button
            key={card.uid}
            className={`match-card${faceUp ? ' is-face-up' : ''}${isMatched ? ' is-matched' : ''}`}
            onClick={() => flip(card)}
            disabled={faceUp}
            aria-label={faceUp ? 'Открытая карточка' : 'Закрытая карточка — перевернуть'}
          >
            <span className="match-card-inner">
              <span className="match-face match-back"><PixelHeart /></span>
              <span className="match-face match-front" style={{ backgroundImage: `url(${card.img})` }}>
                {isMatched && <span className="match-badge"><PixelHeart /></span>}
              </span>
            </span>
          </button>;
        })}
      </div>
    </>}
    {won ? <div className="puzzle-win">
      {won && <HeartConfetti />}
      <div className="puzzle-hearts"><PixelHeart /><PixelHeart /><PixelHeart /><PixelHeart /><PixelHeart /></div>
      <h3>Все пары найдены!</h3>
      <p>Ходов: {moves} · Время: {timeLabel}. {monthName} собран ещё и в парах ♥</p>
      <div className="puzzle-controls">
        <button className="pixel-button" onClick={onClose}>Вернуться к фото <Icon name="right" size={16} /></button>
        <button className="album-game-button" onClick={() => void startNew()}>Сыграть ещё раз</button>
      </div>
    </div> : deck && <div className="puzzle-controls">
      <button className="album-game-button" onClick={() => void startNew()}>Перемешать заново</button>
      <button className="album-next" onClick={onClose}>Назад к воспоминаниям <Icon name="right" size={16} /></button>
    </div>}
  </div>;
}
