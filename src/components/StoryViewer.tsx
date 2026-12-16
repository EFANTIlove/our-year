import { useEffect, useState } from 'react';
import Modal from './Modal';
import PhotoPuzzle from './PhotoPuzzle';
import MemoryMatch from './MemoryMatch';
import { Icon, PixelHeart, PixelStar } from './PixelArt';
import { MONTHS, START_MONTH, formatDate, type Story } from '../lib/story';

type ViewerProps = {
  story: Story;
  month: number;
  onClose: () => void;
  onComplete: () => Promise<void>;
};

export function ChapterIntro({ story, month, onClose, onOpen }: Omit<ViewerProps, 'onComplete'> & { onOpen: () => void }) {
  const chapterNumber = month - START_MONTH + 1;
  return <Modal onClose={onClose} title={`Глава ${chapterNumber}. ${MONTHS[month]}`} className="chapter-backdrop">
    <div className="chapter-intro">
      <div className="chapter-ornament"><span /><PixelStar /><span /></div>
      <p className="chapter-eyebrow">ГЛАВА {String(chapterNumber).padStart(2, '0')}</p>
      <h1>{MONTHS[month]}</h1>
      <p className="chapter-handwriting">{story.chapters[month].title}</p>
      <button className="pixel-button" onClick={onOpen}><Icon name="book" size={18} /><span>Открыть воспоминания</span><Icon name="right" size={16} /></button>
      <p className="chapter-footnote">Маленькие моменты. Большая любовь.</p>
    </div>
  </Modal>;
}

export default function StoryViewer({ story, month, onClose, onComplete }: ViewerProps) {
  const [index, setIndex] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [gameView, setGameView] = useState<'album' | 'puzzle' | 'match'>('album');
  const [solvedGames, setSolvedGames] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('mini-games-solved') || '[]');
      return Array.isArray(parsed) ? parsed.filter(value => typeof value === 'number') : [];
    } catch { return []; }
  });
  const markGameSolved = () => {
    setSolvedGames(current => {
      if (current.includes(month)) return current;
      const next = [...current, month];
      try { localStorage.setItem('mini-games-solved', JSON.stringify(next)); } catch { /* приватный режим */ }
      return next;
    });
  };
  const [solvedMatches, setSolvedMatches] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('match-games-solved') || '[]');
      return Array.isArray(parsed) ? parsed.filter(value => typeof value === 'number') : [];
    } catch { return []; }
  });
  const markMatchSolved = () => {
    setSolvedMatches(current => {
      if (current.includes(month)) return current;
      const next = [...current, month];
      try { localStorage.setItem('match-games-solved', JSON.stringify(next)); } catch { /* приватный режим */ }
      return next;
    });
  };
  const memories = story.chapters[month].memories;
  const memory = memories[index];
  const last = index === memories.length - 1;
  // Чередование мини-игр: главы 1, 3, 5, 7 — пазл; главы 2, 4, 6, 8 — «Найди пару».
  const isPuzzleChapter = (month - START_MONTH + 1) % 2 === 1;
  // Мини-игра обязательна: главу нельзя сохранить, пока она не пройдена.
  const solvedCurrent = isPuzzleChapter ? solvedGames.includes(month) : solvedMatches.includes(month);
  const alreadyCompleted = story.completed.includes(month);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); setIndex(value => Math.min(memories.length - 1, value + 1)); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); setIndex(value => Math.max(0, value - 1)); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [memories.length]);

  return <Modal onClose={onClose} title={`Воспоминания: ${MONTHS[month]}`} className="album-backdrop">
    {gameView === 'puzzle' ? <PhotoPuzzle memories={memories} monthName={MONTHS[month]} onClose={() => setGameView('album')} onSolved={markGameSolved} /> : gameView === 'match' ? <MemoryMatch memories={memories} monthName={MONTHS[month]} onClose={() => setGameView('album')} onSolved={markMatchSolved} /> : <>
    <div className="album-heading"><span className="pixel-text">ГЛАВА {String(month - START_MONTH + 1).padStart(2, '0')} <span className="album-slash">/</span> {MONTHS[month].toUpperCase()}</span><span className="album-heading-note">{story.chapters[month].title}</span></div>
    <div className="memory-paper" key={memory.id}>
      <span className="paper-tape" aria-hidden="true" />
      <div className="memory-photo-wrap" onClick={() => setZoom(true)} role="button" tabIndex={0} aria-label="Увеличить фото" onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setZoom(true); } }}><img className={memory.contain ? 'memory-photo memory-photo-contain' : 'memory-photo'} src={memory.src} alt={memory.caption} /><span className="photo-zoom-hint"><Icon name="expand" size={16} /></span><span className="photo-corner top-left" /><span className="photo-corner bottom-right" /></div>
      <div className="memory-note"><PixelHeart className="note-heart" /><p className="memory-caption">{memory.caption}</p><div className="memory-date"><span>{formatDate(memory.date)}</span><span>{index + 1} / {memories.length}</span></div><span className="memory-signature">из нашего {story.year}</span></div>
    </div>
    <div className="album-controls">
      <button className="album-arrow icon-button" disabled={index === 0} onClick={() => setIndex(value => value - 1)} aria-label="Предыдущее фото"><Icon name="left" /></button>
      <div className="memory-thumbnails">{memories.map((item, i) => <button key={item.id} className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)} aria-label={`Фото ${i + 1}`} aria-current={i === index ? 'true' : undefined}><img src={item.src} alt="" /></button>)}</div>
      <button className="album-arrow icon-button" disabled={last} onClick={() => setIndex(value => value + 1)} aria-label="Следующее фото"><Icon name="right" /></button>
    </div>
    <div className="album-bottom">{last ? <>{isPuzzleChapter ? <button className={`album-game-button${!solvedCurrent ? ' is-required' : ''}`} onClick={() => setGameView('puzzle')}><PixelHeart />{solvedGames.includes(month) ? 'Пазл пройден — сыграть ещё' : 'Мини-игра: собери фото'}</button> : <button className={`album-game-button${!solvedCurrent ? ' is-required' : ''}`} onClick={() => setGameView('match')}><PixelStar />{solvedMatches.includes(month) ? 'Пары найдены — сыграть ещё' : 'Мини-игра: найди пару'}</button>}<button className="pixel-button" disabled={completing || (!solvedCurrent && !alreadyCompleted)} onClick={() => { setCompleting(true); void onComplete().finally(() => setCompleting(false)); }}><PixelHeart /><span>{completing ? 'Бережно сохраняем...' : !solvedCurrent && !alreadyCompleted ? 'Сначала пройдите мини-игру' : alreadyCompleted ? 'Вернуться в нашу историю' : 'Сохранить в сердце'}</span><Icon name="right" size={16} /></button></> : <button className="album-next" onClick={() => setIndex(value => value + 1)}>Ещё один момент из этого месяца <Icon name="right" size={16} /></button>}</div>
    </>}
    {zoom && <div className="photo-zoom-backdrop" role="dialog" aria-modal="true" aria-label="Увеличенное фото" onClick={() => setZoom(false)}>
      <img src={memory.src} alt={memory.caption} onClick={event => event.stopPropagation()} />
      <button className="modal-close icon-button" onClick={() => setZoom(false)} aria-label="Закрыть увеличенное фото"><Icon name="close" /></button>
    </div>}
  </Modal>;
}