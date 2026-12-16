import { useCallback, useEffect, useRef, useState } from 'react';
import GameWorld, { type Position } from './components/GameWorld';
import StoryViewer, { ChapterIntro } from './components/StoryViewer';
import StoryEditor from './components/StoryEditor';
import Finale from './components/Finale';
import WelcomeScreen from './components/WelcomeScreen';
import Modal from './components/Modal';
import { Icon, PixelHeart, PixelStar } from './components/PixelArt';
import { MONTHS, SHORT_MONTHS, START_MONTH, TOTAL_MONTHS, collectedMonths, nextChapterIndex, createDefaultStory, readStory, writeStory, type Story } from './lib/story';
import { playSuccess, setMusicSeason, startMusic, stopMusic } from './lib/audio';

type Overlay = 'intro' | 'album' | 'editor' | 'help' | 'finale' | null;
const HOME: Position = { x: 48, y: 60 };

export default function App() {
  const [story, setStory] = useState<Story>(createDefaultStory);
  const [ready, setReady] = useState(false);
  const [month, setMonth] = useState(START_MONTH);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [showWelcome, setShowWelcome] = useState(() => {
    try { return sessionStorage.getItem('our-year-welcomed') !== '1'; } catch { return true; }
  });
  const [position, setPosition] = useState<Position>(HOME);
  const [walking, setWalking] = useState(false);
  const [music, setMusic] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [toast, setToast] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [expanded, setExpanded] = useState(() => !window.matchMedia('(max-width: 640px), (max-height: 500px)').matches);
  const [editorDraft, setEditorDraft] = useState<Story | null>(null);
  const [preview, setPreview] = useState<Story | null>(null);
  const walkTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const moveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const completed = collectedMonths(story);
  const nextMonth = nextChapterIndex(story);

  const notify = useCallback((message: string) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(''), 4200);
  }, []);

  useEffect(() => {
    let active = true;
    readStory().then(saved => {
      if (!active) return;
      if (saved) {
        setStory(saved);
        const next = nextChapterIndex(saved);
        setMonth(next < 0 ? 11 : next);
      }
    }).catch(() => { if (active) notify('Хранилище браузера недоступно. Прогресс сохранится только до закрытия страницы.'); }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [notify]);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      writeStory(story).then(() => { if (active) setSaveStatus('saved'); }).catch(() => { if (active) { setSaveStatus('error'); notify('Не удалось сохранить прогресс. Проверьте, доступно ли хранилище браузера.'); } });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [story, ready, notify]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => { document.removeEventListener('fullscreenchange', onFullscreen); clearTimeout(walkTimer.current); clearTimeout(moveTimer.current); clearTimeout(toastTimer.current); stopMusic(); };
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlay(null);
    setMonth(nextMonth < 0 ? 11 : nextMonth);
    setPosition(HOME);
  }, [nextMonth]);
  const closeFinale = useCallback(() => {
    if (preview) { setPreview(null); setOverlay('editor'); }
    else setOverlay(null);
  }, [preview]);

  const beginChapter = useCallback((requestedMonth?: number) => {
    if (!ready || walking || overlay) return;
    if (completed === TOTAL_MONTHS && requestedMonth === undefined) { setOverlay('finale'); return; }
    const target = requestedMonth ?? month;
    if (target < START_MONTH) { notify('Наша история началась в мае. Всё, что раньше, — просто путь к ней.'); return; }
    if (target > nextMonth && !story.completed.includes(target) && nextMonth >= 0) { notify(`Сначала откройте главу «${MONTHS[nextMonth]}». Всё хорошее по порядку!`); return; }
    setMonth(target);
    if (window.matchMedia('(max-width: 640px), (max-height: 500px)').matches) setExpanded(false);
    if (story.completed.includes(target)) { setOverlay('album'); return; }
    setWalking(true);
    const shortMobile = window.matchMedia('(max-width: 640px) and (min-height: 501px) and (max-height: 700px)').matches;
    setPosition({ x: window.innerWidth <= 640 ? 58 : 61, y: shortMobile ? 56 : 50 });
    clearTimeout(walkTimer.current);
    walkTimer.current = setTimeout(() => { setWalking(false); setOverlay('intro'); }, 850);
  }, [ready, walking, overlay, completed, month, nextMonth, story.completed, notify]);

  const move = useCallback((target: Position) => {
    if (overlay || !ready) return;
    setPosition(target);
    setWalking(true);
    clearTimeout(moveTimer.current);
    moveTimer.current = setTimeout(() => setWalking(false), 650);
  }, [overlay, ready]);

  useEffect(() => {
    if (overlay) return;
    const handleKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) return;
      const directions: Record<string, [number, number]> = { ArrowUp: [0, -1.2], KeyW: [0, -1.2], ArrowDown: [0, 1.2], KeyS: [0, 1.2], ArrowLeft: [-1.2, 0], KeyA: [-1.2, 0], ArrowRight: [1.2, 0], KeyD: [1.2, 0] };
      const direction = directions[event.code];
      if (direction) {
        event.preventDefault();
        setPosition(value => ({ x: Math.max(22, Math.min(87, value.x + direction[0])), y: Math.max(30, Math.min(82, value.y + direction[1])) }));
        setWalking(true);
        clearTimeout(moveTimer.current);
        moveTimer.current = setTimeout(() => setWalking(false), 180);
      }
      if (!event.repeat && (event.code === 'KeyE' || event.code === 'Enter') && !(event.target as HTMLElement).closest('button')) { event.preventDefault(); beginChapter(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [overlay, beginChapter]);

  const finishChapter = async () => {
    if (!story.completed.includes(month)) {
      const updated = [...story.completed, month].sort((a, b) => a - b);
      let persisted = true;
      setSaveStatus('saving');
      try { await writeStory({ ...story, completed: updated }); }
      catch { persisted = false; setSaveStatus('error'); }
      setStory(value => ({ ...value, completed: updated }));
      playSuccess();
      notify(!persisted ? 'Глава открыта, но браузер не смог сохранить прогресс на устройстве.' : collectedMonths({ ...story, completed: updated }) === TOTAL_MONTHS ? 'Все наши моменты собраны. Тебя ждёт особенный подарок!' : `${MONTHS[month]} сохранён в сердце. Впереди ещё столько тёплого!`);
      const next = nextChapterIndex({ ...story, completed: updated });
      setMonth(next < 0 ? 11 : next);
    } else if (nextMonth >= 0) setMonth(nextMonth);
    setPosition(HOME);
    setOverlay(null);
  };

  const editStory = () => { setEditorDraft(story); setOverlay('editor'); };

  const dismissWelcome = () => {
    try { sessionStorage.setItem('our-year-welcomed', '1'); } catch { /* приватный режим */ }
    setShowWelcome(false);
  };
  const startFromWelcome = () => dismissWelcome();
  const customizeFromWelcome = () => { dismissWelcome(); editStory(); };
  const helpFromWelcome = () => { dismissWelcome(); setOverlay('help'); };
  const saveEditor = async (updated: Story) => {
    await writeStory(updated);
    setStory(updated);
    const next = nextChapterIndex(updated);
    setMonth(next < 0 ? 11 : next);
    setEditorDraft(null);
    setOverlay(null);
    setPosition(HOME);
    notify('Ваша история бережно сохранена. Теперь эта игра про вас.');
  };

  const toggleMusic = async () => {
    if (music) { stopMusic(); setMusic(false); return; }
    try { await startMusic(month); setMusic(true); }
    catch { notify('Браузер не смог включить музыку. Попробуйте ещё раз.'); }
  };

  useEffect(() => { if (music) setMusicSeason(month); }, [month, music]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else notify('На этом устройстве полноэкранный режим недоступен.');
    } catch { notify('Полноэкранный режим недоступен в этом окне.'); }
  };

  return <div className="app-shell">
    {showWelcome && ready && <WelcomeScreen story={story} onStart={startFromWelcome} onCustomize={customizeFromWelcome} onHelp={helpFromWelcome} />}
    <header className="game-header">
      <a className="brand" href="./" aria-label="Наш год - главная"><span className="brand-icon"><PixelHeart /><i /></span><span><strong>НАШ ГОД</strong><small>Маленькая игра о большой любви</small></span></a>
      <button className="couple-title" onClick={editStory} title="Изменить имена героев"><span>{story.sender}</span><PixelHeart /><span>{story.recipient}</span><Icon name="edit" size={13} /></button>
      <div className="header-tools"><button className={`icon-button ${music ? 'is-on' : ''}`} onClick={toggleMusic} aria-label={music ? 'Выключить музыку' : 'Включить музыку'} aria-pressed={music} title={music ? 'Выключить музыку' : 'Включить музыку'}><Icon name={music ? 'sound' : 'mute'} /></button><button className="icon-button fullscreen-button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'} aria-pressed={fullscreen} title="На весь экран"><Icon name="expand" /></button><span className="tool-separator" /><button className="icon-button help-button" onClick={() => setOverlay('help')} aria-label="Как играть" title="Как играть"><Icon name="help" /></button></div>
    </header>

    <main className="game-stage">
      <GameWorld story={story} month={month} position={position} walking={walking} onMove={move} onChest={() => beginChapter()} />
      <aside className={`story-hud ${expanded ? 'expanded' : ''}`} aria-label="Прогресс истории">
        <div className="parchment-panel">
          <button className="hud-heading" onClick={() => setExpanded(value => !value)} aria-expanded={expanded}><span className="hud-book"><Icon name="book" size={21} /></span><span><span className="pixel-text">НАША ИСТОРИЯ</span><span className="hud-subtitle">с мая по декабрь · {TOTAL_MONTHS} месяцев</span></span><Icon name="menu" className="mobile-hud-menu" size={17} /><span className="hud-year">{story.year}</span></button>
          <div className="hud-expandable"><div className="hud-divider"><i /><PixelStar /><i /></div><div className="month-grid">{MONTHS.map((name, i) => {
            if (i < START_MONTH) {
              return <button key={name} className="month-button before-us" onClick={() => beginChapter(i)} aria-label={`${name}, до нашей истории`} title={`${name} — до нашей истории`}><Icon name="lock" size={11} /><span>{SHORT_MONTHS[i]}</span></button>;
            }
            const done = story.completed.includes(i);
            const current = i === nextMonth;
            return <button key={name} className={`month-button ${done ? 'done' : ''} ${current ? 'current' : ''}`} onClick={() => beginChapter(i)} aria-label={`${name}${done ? ', воспоминания собраны' : current ? ', текущая глава' : ', пока закрыт'}`} title={name}>{done ? <PixelHeart /> : current ? <span className="mini-chest" /> : <Icon name="lock" size={11} />}<span>{SHORT_MONTHS[i]}</span>{current && <i className="month-current-dot" />}</button>;
          })}</div><div className="hud-progress-heading"><span>Собрано месяцев</span><strong>{completed}<span> / {TOTAL_MONTHS}</span></strong></div><div className="story-progress" role="progressbar" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={TOTAL_MONTHS} aria-label="Собрано месяцев">{MONTHS.slice(START_MONTH).map(name => <i key={name} className={story.completed.includes(MONTHS.indexOf(name)) ? 'filled' : ''} />)}</div><p className="hud-footnote">{completed === TOTAL_MONTHS ? 'Всё это было не зря' : 'Самое тёплое - впереди'}</p>{completed === TOTAL_MONTHS && <button className="text-button hud-letter" onClick={() => setOverlay('finale')}><Icon name="mail" size={15} />Наш последний подарок</button>}</div>
        </div>
        <button className="customize-button" onClick={editStory}><Icon name="edit" size={15} /><span>Сделать игру своей</span><Icon name="right" size={12} /></button>
      </aside>

      <div className="world-location"><PixelStar /><span>ДОЛИНА ВОСПОМИНАНИЙ</span></div>
      <div className="journey-action"><p>{completed === TOTAL_MONTHS ? 'У этой истории есть ещё кое-что для тебя' : completed === 0 ? 'Каждый месяц - маленькое сокровище' : `${story.chapters[month].title}`}</p><button className={`pixel-button journey-button ${walking ? 'journey-walking' : ''}`} onClick={() => beginChapter()} disabled={!ready || walking}><Icon name={walking ? 'arrow' : 'play'} size={16} /><span>{!ready ? 'Загружаем историю...' : walking ? 'Уже идём...' : completed === TOTAL_MONTHS ? 'Открыть последний подарок' : `В путь: ${MONTHS[month]}`}</span><PixelStar /></button><span className="enter-hint"><kbd>Enter</kbd> {completed === 0 ? 'чтобы начать нашу историю' : 'чтобы продолжить историю'}</span></div>
      {toast && <div className="game-toast" role="status"><PixelHeart />{toast}<button onClick={() => setToast('')} aria-label="Скрыть уведомление"><Icon name="close" size={14} /></button></div>}
      <span className="map-corner-mark" aria-hidden="true"><PixelHeart /> made of little moments</span>
    </main>

    <footer className="game-footer"><div className="footer-love"><PixelHeart /><span>Наша маленькая вселенная</span></div><div className="keyboard-help"><span className="key-group"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span className="or">или</span><span className="key-group arrow-keys"><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></span><span>идти</span><span className="footer-control-divider" /><kbd>E</kbd><span>открыть</span></div><div className="mobile-controls-hint">Нажми на карту, чтобы прогуляться</div><div className={`save-status ${saveStatus}`}><i /><span>{!ready ? 'Загружаем историю' : saveStatus === 'saving' ? 'Сохраняем моменты...' : saveStatus === 'error' ? 'Не удалось сохранить' : 'Прогресс сохраняется'}</span></div></footer>

    {overlay === 'intro' && <ChapterIntro story={story} month={month} onClose={closeOverlay} onOpen={() => setOverlay('album')} />}
    {overlay === 'album' && <StoryViewer key={month} story={story} month={month} onClose={closeOverlay} onComplete={finishChapter} />}
    {overlay === 'editor' && <StoryEditor story={editorDraft || story} onClose={closeOverlay} onSave={saveEditor} onPreview={draft => { setEditorDraft(draft); setPreview(draft); setOverlay('finale'); }} />}
    {overlay === 'finale' && <Finale story={preview || story} onClose={closeFinale} />}
    {overlay === 'help' && <Modal onClose={closeOverlay} title="Как играть" className="help-backdrop"><div className="help-content"><PixelHeart className="help-heart" /><p className="eyebrow">ЗДЕСЬ НЕКУДА СПЕШИТЬ</p><h2>Это игра про вас</h2><p className="help-intro">Пройдите восемь месяцев — с мая по декабрь, соберите ваши воспоминания и откройте самый важный подарок.</p><div className="help-steps"><div><span>01</span><p><strong>Прогуляйтесь по зимнему миру</strong>Нажмите на карту или используйте стрелки и WASD.</p></div><div><span>02</span><p><strong>Открывайте месяцы по порядку</strong>Нажмите на сундук, кнопку «В путь» или клавишу E. Листайте фото стрелками.</p></div><div><span>03</span><p><strong>Сохраните каждый месяц в сердце</strong>После всех фотографий откроется следующая глава. В конце вас ждёт письмо.</p></div></div><div className="help-personalize"><Icon name="edit" /><p>Пока здесь демонстрационная история. Замените имена, фотографии и письмо, чтобы сделать её вашей.</p></div><button className="pixel-button" onClick={closeOverlay}>Всё понятно. Пойдём!<Icon name="right" size={17} /></button><p className="help-credits">Демо-фотографии: <a href="https://www.pexels.com" target="_blank" rel="noreferrer">Pexels</a>. Ваши фото хранятся только на этом устройстве.</p></div></Modal>}
  </div>;
}
