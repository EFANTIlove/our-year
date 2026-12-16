import { asset } from './assets';

export type Memory = {
  id: string;
  src: string;
  caption: string;
  date: string;
  demo?: boolean;
  /** Показать картинку целиком (скриншоты переписки), а не кропом. */
  contain?: boolean;
};

export type Chapter = {
  title: string;
  memories: Memory[];
};

export type Story = {
  version: 1;
  sender: string;
  recipient: string;
  year: number;
  completed: number[];
  chapters: Chapter[];
  letter: string;
};
export const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

export const SHORT_MONTHS = [
  'ЯНВ', 'ФЕВ', 'МАР', 'АПР', 'МАЙ', 'ИЮН',
  'ИЮЛ', 'АВГ', 'СЕН', 'ОКТ', 'НОЯ', 'ДЕК',
];

/** Наша общая история начинается в мае: раньше мы ещё не были вместе. */
export const START_MONTH = 4;
export const TOTAL_MONTHS = MONTHS.length - START_MONTH;

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export const SEASON_BY_MONTH: Season[] = [
  'winter', 'winter', 'spring', 'spring', 'spring', 'summer',
  'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter',
];

export function seasonForMonth(month: number): Season {
  return SEASON_BY_MONTH[month] ?? 'winter';
}

/** Сколько глав-месяцев уже собрано (только начиная с мая). */
export function collectedMonths(story: Story): number {
  return story.completed.filter(index => index >= START_MONTH).length;
}

/** Индекс следующей несобранной главы или -1, если всё собрано. */
export function nextChapterIndex(story: Story): number {
  return story.chapters.findIndex((_, index) => index >= START_MONTH && !story.completed.includes(index));
}

const CHAPTER_TITLES = [
  'Горячий шоколад в снегопад',
  'Счастье пахнет круассанами',
  'Тепло в самых простых вещах',
  'Город, который стал нашим',
  'Наше первое сообщение',
  'Подгорное и «необычное» свидание',
  'Полтора месяца и Комсомольская',
  'Ночной водопад и колесо обозрения',
  'Четыре месяца и бирюзовая Катунь',
  'Буба и осенние вечера',
  'Агаповка и наш кинотеатр',
  'Мы живём вместе',
];

const CAPTIONS = [
  'В тот день шёл огромный снег. Мы грели руки о кружки и никуда не торопились. Кажется, именно так и выглядит счастье.',
  'Наш завтрак растянулся до обеда. Кофе давно остыл, а разговоры всё не заканчивались. Люблю такие наши дни.',
  'Иногда для хорошего дня нужно совсем немного: что-то вкусное, тёплый плед и ты рядом.',
  'Свернули не на ту улицу и нашли новое любимое место. С тобой даже заблудиться - маленькое приключение.',
  'Собрали рюкзак и уехали встречать закат. Хочу запомнить этот вечер и то, как крепко ты держал мою руку.',
  'Так много солнца, смеха и планов. Спасибо, что самые простые моменты с тобой становятся особенными.',
  'Мы сидели у воды и слушали море. Я загадала, чтобы таких мгновений у нас было ещё очень-очень много.',
  'Последние тёплые вечера, любимая музыка и дорога впереди. Это лето навсегда останется нашим.',
  'Город потихоньку становился золотым. А мы снова шли знакомой дорогой за самым вкусным кофе.',
  'Помнишь, как нас застал дождь? Мы промокли, смеялись и прятались в маленьком кафе. Я бы повторила.',
  'За окном было холодно, а дома пахло кофе. Пожалуй, дом - это всё-таки не место. Дом - это ты.',
  'Мы снова встречаем зиму вместе. Столько всего осталось позади. И столько прекрасного у нас ещё впереди.',
];

const PHOTO_IDS = [
  [30280120, 19435099], [2351273, 31500325], [35210035, 15801049],
  [23894105], [2061284], [33247309], [38583177], [2061284],
  [34936425], [19214216], [15801049], [35210035, 30280120],
];

type RealMemory = { file: string; date: string; caption: string; contain?: boolean };

/** Наши настоящие даты и фотографии: май — декабрь 2026. */
const REAL_MEMORIES: Record<number, RealMemory[]> = {
  4: [
    { file: 'may-01-chat.png', date: '2026-05-01', contain: true, caption: 'Помнишь наше первое сообщение? «Доброе утро, красавица» — «Привет-привет, Арина». Всё началось с этих слов.' },
    { file: 'may-04-chat.png', date: '2026-05-04', contain: true, caption: 'А помнишь, как ждали встречи? «Давай в город быстрее приезжай» — «Соскучилась. Давно не видела тебя».' },
    { file: 'may-19.jpg', date: '2026-05-19', caption: 'Помнишь, как перед тем как ехать на смотровую, мы с тобой попсиховали на друг друга?' },
    { file: 'may-20.jpg', date: '2026-05-20', caption: 'Первые наши дни. Помнишь, как я уже в мае постоянно тусил у тебя?' },
    { file: 'may-28.jpg', date: '2026-05-28', caption: 'все суки собаки - одни мы хорошие' },
  ],
  5: [
    { file: 'jun-17.jpg', date: '2026-06-17', caption: 'Помнишь, как в обычный день вы с Дианой резко захотели купаться? И мы поехали на Подгорное. Надо было ещё хотя бы что-то типа шашлыка взять, хотя бы, хахаха.' },
    { file: 'jun-19-carwash.jpg', date: '2026-06-19', caption: 'Помнишь наше «необычное» свидание? Я, ты и мойка — самое то.' },
    { file: 'jun-19-car.jpg', date: '2026-06-19', caption: 'А потом ты красовалась возле моей машинки.' },
  ],
  6: [
    { file: 'jul-11.jpg', date: '2026-07-11', caption: 'Нам тут уже полтора месяца. Какие мы красавцы!' },
    { file: 'jul-23-lookout.jpg', date: '2026-07-23', caption: 'Помнишь, как поднимались на Комсомольскую? А потом, когда спустились вниз, наши белые кроссовки стали чёрными.' },
    { file: 'jul-23-selfie.jpg', date: '2026-07-23', caption: 'Смотри, какие красавцы.' },
  ],
  7: [
    { file: 'aug-03.jpg', date: '2026-08-03', caption: 'Помнишь, как в 9 вечера тебе пришла грандиозная идея — ночью ехать на водопад? А кто я такой, чтобы отказывать, — и мы поехали, ахахах.' },
    { file: 'aug-29.jpg', date: '2026-08-29', caption: 'Помнишь, как ты боялась кататься на колесе обозрения? В этот день мы с тобой хорошо провели время, а вечером дома ты испекла грушевый пирог.' },
  ],
  8: [
    { file: 'sep-19-kiss.jpg', date: '2026-09-19', caption: 'Тут мы уже вместе 4 месяца. Не понимаю, как так быстро идёт время. На этой фотке мы с тобой такие красивые — особенно я. ПУШКИН.' },
    { file: 'sep-19-hands.jpg', date: '2026-09-19', caption: 'Тот же самый день.' },
    { file: 'sep-21-eyes.jpg', date: '2026-09-21', caption: 'Поехали смотреть на бирюзовую Катунь, но она чёт не была ни капли не бирюзовой, поэтому мы немного подурачились.' },
    { file: 'sep-21-hide.jpg', date: '2026-09-21', caption: 'А ещё помнишь, как я поставил тебе засос на глазу и ты пряталась от камеры?' },
    { file: 'sep-20-river.jpg', date: '2026-09-20', caption: 'А ещё — просто сидели у воды и смотрели вдаль. Иногда это лучшая часть дня.' },
  ],
  9: [
    { file: 'oct-17.jpg', date: '2026-10-17', caption: 'Помнишь, когда ты меня заставила сделать фотку через ИИ, где мы все вместе: я, Буба и ты?' },
  ],
  10: [
    { file: 'nov-17.jpg', date: '2026-11-17', caption: 'Помнишь, когда я всё-таки уговорил тебя поехать со мной в мою Агаповку?' },
    { file: 'nov-18.jpg', date: '2026-11-18', caption: 'Помнишь, когда поехали смотреть фильм и весь кинотеатр был только наш? Кстати, фильм — имба.' },
  ],
  11: [
    { file: 'dec-04.jpg', date: '2026-12-04', caption: 'А тут мы уже живём вместе.' },
  ],
};

/** Старый демо-текст: если сохранённое письмо совпадает — подменяем на наше. */
const OLD_DEMO_LETTER = 'Я хотела сохранить для нас этот год. Не только большие события, но и самые обычные дни: наши завтраки, прогулки без маршрута, разговоры допоздна и смех над тем, что понимаем только мы.\n\nСпасибо, что ты рядом. Что согреваешь мои руки, поддерживаешь мои безумные идеи и делаешь этот мир немного добрее.\n\nНе знаю, сколько ещё приключений впереди. Но точно знаю, с кем хочу их разделить.\n\nЛюблю тебя. Давай создадим ещё больше воспоминаний?';

/** Наше финальное письмо Арине. */
export const LOVE_LETTER = 'Аришка, спасибо что ты прошла эту игру. Я очень старался тебя удивить и надеюсь, у меня это получилось.\n\nСпасибо тебе что ты появилась в моей жизни, и я очень рад что мы с тобой вместе. Спасибо тебе за все, за твою заботу, любовь, доброту ко мне и даже за то что ты сука собака.\n\nЯ люблю тебя очень очень сильно. И хоть до нового года еще две недели, я самый первый тебя поздравляю с наступающим и желаю тебе всего самого наилучшего.\n\nОчень надеюсь, что Новый год мы проведем именно с тобой, и что у нас все будет так же хорошо как сейчас.\n\nИ еще раз — Я ТЕБЯ ЛЮБЛЮ';

export function createDefaultStory(): Story {
  return {
    version: 1,
    sender: 'Арина',
    recipient: 'Иван',
    year: 2026,
    completed: [],
    chapters: MONTHS.map((_, month) => month >= START_MONTH ? {
      title: CHAPTER_TITLES[month],
      memories: REAL_MEMORIES[month].map((memory, index) => ({
        id: `real-${month}-${index}`,
        src: asset(`images/memories/${memory.file}`),
        caption: memory.caption,
        date: memory.date,
        ...(memory.contain ? { contain: true } : {}),
      })),
    } : {
      title: CHAPTER_TITLES[month],
      memories: PHOTO_IDS[month].map((photo, index) => ({
        id: `demo-${month}-${index}`,
        src: asset(`images/memory-${photo}.jpg`),
        caption: index === 0 ? CAPTIONS[month] : 'Ещё один кадр из того самого дня. Маленькое напоминание о том, как нам было хорошо вместе.',
        date: `2026-${String(month + 1).padStart(2, '0')}-${index ? '18' : '06'}`,
        demo: true,
      })),
    }),
    letter: LOVE_LETTER,
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('our-little-year', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('story');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readStory(): Promise<Story | null> {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('story').objectStore('story').get('current');
      request.onsuccess = () => {
        const value = request.result as Story | undefined;
        if (value?.version !== 1 || value.chapters.length !== 12) { resolve(null); return; }
        let next = value.letter === OLD_DEMO_LETTER ? { ...value, letter: LOVE_LETTER } : value;
        // Сохранённая демо-история: подменяем главы май–декабрь на наши фото и даты, прогресс не трогаем.
        if (next.chapters.slice(START_MONTH).some(chapter => chapter.memories.some(memory => memory.demo))) {
          const defaults = createDefaultStory();
          next = { ...next, chapters: next.chapters.map((chapter, i) => (i >= START_MONTH ? defaults.chapters[i] : chapter)) };
        }
        // Подпись фото 28 мая: заменяем старую формулировку на новую, если не меняли вручную.
        if (next.chapters[START_MONTH].memories[4]?.caption === 'Конец первого месяца — а мы уже так близко.') {
          next = { ...next, chapters: next.chapters.map((chapter, i) => i === START_MONTH ? { ...chapter, memories: chapter.memories.map((memory, j) => j === 4 ? { ...memory, caption: 'все суки собаки - одни мы хорошие' } : memory) } : chapter) };
        }
        delete (next as { audio?: string }).audio;
        resolve(next);
      };
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export async function writeStory(story: Story): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('story', 'readwrite');
      transaction.objectStore('story').put(story, 'current');
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export function formatDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

export function imageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext('2d');
      URL.revokeObjectURL(url);
      if (!context) return reject(new Error('Не удалось обработать фото.'));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Этот файл не удалось открыть. Выберите JPG, PNG или WebP.'));
    };
    image.src = url;
  });
}