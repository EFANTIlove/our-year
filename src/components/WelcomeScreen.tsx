import { PixelHeart } from './PixelArt';
import { Snow } from './GameWorld';
import { MONTHS, collectedMonths, nextChapterIndex, TOTAL_MONTHS } from '../lib/story';
import type { Story } from '../lib/story';

type Props = {
  story: Story;
  onStart: () => void;
  onCustomize: () => void;
  onHelp: () => void;
};

export default function WelcomeScreen({ story, onStart, onCustomize, onHelp }: Props) {
  const completed = collectedMonths(story);
  const next = nextChapterIndex(story);
  const startLabel = completed === 0
    ? 'Начать нашу историю'
    : next < 0
      ? 'Вернуться в наш мир'
      : `Продолжить: ${MONTHS[next]}`;

  const photoPicks = [
    story.chapters[4]?.memories.find(memory => !memory.contain),
    story.chapters[5]?.memories[0],
    story.chapters[8]?.memories[0],
    story.chapters[6]?.memories.find(memory => memory.src.includes('jul-23-selfie')) ?? story.chapters[6]?.memories[2],
  ].filter((memory): memory is NonNullable<typeof memory> => Boolean(memory));

  return <div className="welcome-screen" role="dialog" aria-label="Экран приветствия">
    <Snow count={40} />
    <span className="welcome-heart welcome-heart-one" aria-hidden="true"><PixelHeart /></span>
    <span className="welcome-heart welcome-heart-two" aria-hidden="true"><PixelHeart /></span>
    <span className="welcome-heart welcome-heart-three" aria-hidden="true"><PixelHeart /></span>
    <span className="welcome-heart welcome-heart-four" aria-hidden="true"><PixelHeart /></span>
    <div className="welcome-content">
      <p className="eyebrow">Маленькая игра о большой любви</p>
      <h1 className="welcome-title">НАШ ГОД</h1>
      <p className="welcome-names">{story.sender} <PixelHeart /> {story.recipient}</p>
      <p className="welcome-sub">С мая по декабрь · {TOTAL_MONTHS} месяцев вместе · {story.year} год</p>
      {photoPicks.length > 0 && <div className="welcome-photos">
        {photoPicks.map((memory, index) => <figure key={memory.id} className={`welcome-photo welcome-photo-${index + 1}`}>
          <img src={memory.src} alt="" />
        </figure>)}
      </div>}
      <div className="welcome-actions">
        <button className="pixel-button welcome-start" onClick={onStart} autoFocus>{startLabel}</button>
        <div className="welcome-links">
          <button className="text-button" onClick={onCustomize}>Настроить историю</button>
          <button className="text-button" onClick={onHelp}>Как играть</button>
        </div>
      </div>
    </div>
  </div>;
}
