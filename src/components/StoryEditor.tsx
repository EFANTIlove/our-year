import { useRef, useState, type ChangeEvent } from 'react';
import Modal from './Modal';
import { Avatar, Icon, PixelHeart } from './PixelArt';
import { MONTHS, START_MONTH, imageToDataUrl, type Memory, type Story } from '../lib/story';

type Props = { story: Story; onClose: () => void; onSave: (story: Story) => Promise<void>; onPreview: (story: Story) => void };

export default function StoryEditor({ story, onClose, onSave, onPreview }: Props) {
  const [draft, setDraft] = useState<Story>(() => JSON.parse(JSON.stringify(story)) as Story);
  const [tab, setTab] = useState<'heroes' | 'memories' | 'letter'>('heroes');
  const [month, setMonth] = useState(START_MONTH);
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const uploadRef = useRef<HTMLInputElement>(null);
  const chapter = draft.chapters[month];
  const memory = chapter.memories[selectedPhoto];

  const patchMemory = (patch: Partial<Memory>) => {
    setDraft(value => ({ ...value, chapters: value.chapters.map((item, i) => i === month ? { ...item, memories: item.memories.map((photo, j) => j === selectedPhoto ? { ...photo, ...patch } : photo) } : item) }));
  };

  const uploadPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    setError('');
    if (files.some(file => file.size > 20 * 1024 * 1024)) { setError('Выберите фотографии размером до 20 МБ каждая.'); return; }
    if (files.length + chapter.memories.filter(photo => !photo.demo).length > 24) { setError('В одну главу можно добавить до 24 фотографий.'); return; }
    setBusy(true);
    try {
      const photos: Memory[] = await Promise.all(files.map(async (file, i) => ({
        id: `photo-${Date.now()}-${i}`,
        src: await imageToDataUrl(file),
        caption: 'Один из наших любимых моментов. Напиши, что хочется запомнить...',
        date: `${draft.year}-${String(month + 1).padStart(2, '0')}-01`,
      })));
      setDraft(value => ({ ...value, chapters: value.chapters.map((item, i) => i === month ? { ...item, memories: [...item.memories.filter(photo => !photo.demo), ...photos] } : item) }));
      setSelectedPhoto(chapter.memories.filter(photo => !photo.demo).length);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Не удалось загрузить фото. Попробуйте ещё раз.'); }
    finally { setBusy(false); }
  };

  const save = async () => {
    if (!draft.sender.trim() || !draft.recipient.trim()) { setError('Напишите имена обоих героев.'); setTab('heroes'); return; }
    if (draft.year < 1900 || draft.year > 2100) { setError('Выберите год от 1900 до 2100.'); setTab('heroes'); return; }
    setBusy(true);
    setError('');
    try { await onSave({ ...draft, sender: draft.sender.trim(), recipient: draft.recipient.trim() }); }
    catch { setError('Не удалось сохранить историю. Возможно, в браузере закончилось место. Удалите несколько фото и попробуйте снова.'); setBusy(false); }
  };

  return <Modal onClose={onClose} title="Настроить нашу историю" className="editor-backdrop">
    <div className="editor-shell">
      <header className="editor-heading"><p className="eyebrow">САМОЕ ЛИЧНОЕ ПРИКЛЮЧЕНИЕ</p><h2>Это наша история</h2><p>Добавьте то, что хочется сохранить навсегда.</p></header>
      <div className="editor-tabs" role="tablist" aria-label="Разделы редактора">{([{ id: 'heroes', text: 'Герои', icon: 'edit' }, { id: 'memories', text: 'Месяцы', icon: 'photo' }, { id: 'letter', text: 'Письмо', icon: 'mail' }] as const).map(item => <button key={item.id} role="tab" aria-selected={tab === item.id} onClick={() => { setTab(item.id); setError(''); }} className={tab === item.id ? 'active' : ''}><Icon name={item.icon} size={16} />{item.text}</button>)}</div>

      <div className="editor-content">
        {tab === 'heroes' && <div className="heroes-editor">
          <div className="editor-avatar-preview"><div><Avatar /><span>{draft.recipient || 'Твоё имя'}</span></div><PixelHeart /><div><Avatar girl /><span>{draft.sender || 'Твоё имя'}</span></div></div>
          <div className="form-grid"><label>Первый герой<input maxLength={16} value={draft.recipient} onChange={event => setDraft(value => ({ ...value, recipient: event.target.value }))} placeholder="Иван" /></label><label>Второй герой<input maxLength={16} value={draft.sender} onChange={event => setDraft(value => ({ ...value, sender: event.target.value }))} placeholder="Арина" /></label></div>
          <label className="year-field">Год вашей истории<input type="number" min={1900} max={2100} value={draft.year || ''} onChange={event => { const year = Number(event.target.value); setDraft(value => ({ ...value, year })); }} /></label>
          <div className="privacy-note"><Icon name="lock" size={17} /><p>Ваша история хранится только в этом браузере. Фотографии и письма никуда не отправляются.</p></div>
          <div className="reset-section">{confirmReset ? <><span>Пройти все месяцы сначала? Фото и письмо останутся.</span><button className="text-button danger" onClick={() => { setDraft(value => ({ ...value, completed: [] })); setConfirmReset(false); }}>Да, сбросить прогресс</button><button className="text-button" onClick={() => setConfirmReset(false)}>Отмена</button></> : <button className="text-button muted" onClick={() => setConfirmReset(true)}>Начать путешествие заново</button>}</div>
        </div>}

        {tab === 'memories' && <div className="memories-editor">
          <div className="form-grid month-title-fields"><label>Месяц<select value={month} onChange={event => { setMonth(Number(event.target.value)); setSelectedPhoto(0); }}>{MONTHS.map((name, i) => i < START_MONTH ? null : <option key={name} value={i}>{String(i + 1).padStart(2, '0')}. {name}</option>)}</select></label><label>Название главы<input value={chapter.title} maxLength={70} onChange={event => setDraft(value => ({ ...value, chapters: value.chapters.map((item, i) => i === month ? { ...item, title: event.target.value } : item) }))} /></label></div>
          <input ref={uploadRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple onChange={uploadPhotos} aria-label="Загрузить фотографии" />
          <button className="photo-upload" disabled={busy} onClick={() => uploadRef.current?.click()}><Icon name="upload" size={25} /><span>{busy ? 'Бережно собираем ваши воспоминания...' : 'Добавить свои фотографии'}</span><small>JPG, PNG, WebP · до 24 фото в главе</small></button>
          <p className="demo-hint">При загрузке ваших снимков демонстрационные фото этой главы заменятся.</p>
          <div className="editor-photo-list">{chapter.memories.map((photo, i) => <button key={photo.id} className={selectedPhoto === i ? 'selected' : ''} onClick={() => setSelectedPhoto(i)} aria-label={`Редактировать фото ${i + 1}`}><img src={photo.src} alt="" /><span>{i + 1}</span></button>)}</div>
          {memory && <div className="photo-details"><label>Что было в этот день?<textarea rows={3} maxLength={1000} value={memory.caption} onChange={event => patchMemory({ caption: event.target.value })} /></label><div className="photo-details-bottom"><label>Дата<input type="date" value={memory.date} onChange={event => patchMemory({ date: event.target.value })} /></label><button className="text-button danger" disabled={chapter.memories.length <= 1} onClick={() => { setDraft(value => ({ ...value, chapters: value.chapters.map((item, i) => i === month ? { ...item, memories: item.memories.filter((_, j) => j !== selectedPhoto) } : item) })); setSelectedPhoto(0); }} title={chapter.memories.length <= 1 ? 'Оставьте хотя бы одно фото в главе' : 'Удалить фото'}><Icon name="trash" size={16} />Удалить фото</button></div></div>}
        </div>}

        {tab === 'letter' && <div className="letter-editor"><div className="letter-editor-title"><PixelHeart /><p>Самые важные слова ждут в последнем подарке.</p></div><label>Ваше письмо<textarea rows={9} maxLength={6000} value={draft.letter} onChange={event => setDraft(value => ({ ...value, letter: event.target.value }))} placeholder="Я хочу тебе сказать..." /></label><button className="text-button letter-preview" onClick={() => onPreview(draft)}>Посмотреть финальный подарок <Icon name="right" size={15} /></button></div>}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <footer className="editor-footer"><span><PixelHeart />С любовью к вашим моментам</span><button className="pixel-button" onClick={save} disabled={busy}>{busy ? 'Сохраняем...' : 'Сохранить историю'}<Icon name="check" size={17} /></button></footer>
    </div>
  </Modal>;
}