import { useState } from 'react';
import Modal from './Modal';
import { Chest, Icon, PixelHeart, PixelStar } from './PixelArt';
import { Snow } from './GameWorld';
import type { Story } from '../lib/story';

export default function Finale({ story, onClose }: { story: Story; onClose: () => void }) {
  const [page, setPage] = useState<'gift' | 'letter' | 'credits'>('gift');
  const [achievements] = useState(() => {
    try {
      const puzzle = JSON.parse(localStorage.getItem('mini-games-solved') || '[]');
      const match = JSON.parse(localStorage.getItem('match-games-solved') || '[]');
      const puzzleCount = Array.isArray(puzzle) ? puzzle.filter(value => [4, 6, 8, 10].includes(value)).length : 0;
      const matchCount = Array.isArray(match) ? match.filter(value => [5, 7, 9, 11].includes(value)).length : 0;
      return { puzzle: puzzleCount, match: matchCount, allDone: puzzleCount + matchCount === 8 };
    } catch { return { puzzle: 0, match: 0, allDone: false }; }
  });

  return <Modal onClose={onClose} title="Последний подарок" className={`finale-backdrop finale-${page}`}>
    <Snow count={45} />
    {page === 'gift' && <div className="final-gift-scene"><p className="eyebrow">НЕ ПРОСТО ПОСЛЕДНЯЯ ГЛАВА</p><h2>Самое главное внутри</h2><button className="big-gift" onClick={() => setPage('letter')} aria-label="Развернуть подарок"><span className="gift-glow" /><PixelStar className="gift-star gift-star-one" /><PixelStar className="gift-star gift-star-two" /><Chest gift /><span className="gift-tag">Для тебя,<br /><strong>{story.sender}</strong><small>с любовью, {story.recipient}</small></span></button><button className="pixel-button" onClick={() => setPage('letter')}>Развернуть подарок <Icon name="right" size={17} /></button><p className="gift-footnote">Некоторые подарки не помещаются в коробку.</p></div>}

    {page === 'letter' && <div className="final-letter-scene"><article className="letter-paper"><PixelHeart className="letter-heart" /><h2>С Новым годом, мой любимый человек!</h2><div className="letter-body">{story.letter.split('\n').filter(Boolean).map((paragraph, i) => <p key={i}>{paragraph}</p>)}<p className="letter-signature">Твой {story.recipient}<PixelHeart /></p></div></article><button className="letter-continue" onClick={() => setPage('credits')}>Дальше <Icon name="right" size={17} /></button></div>}

    {page === 'credits' && <div className="credits-scene"><p className="eyebrow">В ГЛАВНЫХ РОЛЯХ</p><div className="credits-names">{story.sender}<PixelHeart />{story.recipient}</div><p className="eyebrow">СЦЕНАРИЙ</p><p className="credits-handwriting">Наш {story.year} год</p><p className="eyebrow">ЛОКАЦИИ</p><p className="credits-handwriting">Все места, где мы были вместе</p><p className="eyebrow">САУНДТРЕК</p><p className="credits-handwriting">Наш смех</p>{(achievements.puzzle > 0 || achievements.match > 0) && <><p className="eyebrow">МИНИ-ИГРЫ</p><p className="credits-handwriting">Пазлов собрано: {achievements.puzzle} из 4 · Пар найдено: {achievements.match} из 4</p></>}{achievements.allDone && <div className="secret-badge">
  <div className="secret-badge-stars"><PixelStar /><PixelStar /><PixelStar /></div>
  <p className="eyebrow">СЕКРЕТНЫЙ УРОВЕНЬ</p>
  <p className="credits-handwriting">Ты прошла все 8 мини-игр. За это — особое признание:</p>
  <p className="secret-badge-text">Ты — та, с кем я хочу прожить ещё не один год. Спасибо за каждый твой ход, за каждый день. Я люблю тебя. ♥</p>
</div>}<p className="eyebrow">ПРОДОЛЖЕНИЕ</p><p className="credits-handwriting">Обязательно следует.</p><button className="pixel-button" onClick={onClose}>Вернуться в наш мир <PixelHeart /></button></div>}
  </Modal>;
}