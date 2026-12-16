import { useEffect, useRef, useState } from 'react';
import { PixelHeart, Icon } from './PixelArt';
import HeartConfetti from './HeartConfetti';
import type { Memory } from '../lib/story';

type GridSize = 2 | 3;
type Difficulty = 'easy' | 'normal' | 'hard';

/** Минимум ходов до решения по уровням (у 2×2 максимум — 6). */
const MIN_MOVES: Record<GridSize, Record<Difficulty, number>> = {
  2: { easy: 3, normal: 5, hard: 6 },
  3: { easy: 10, normal: 15, hard: 22 },
};

function neighbors(index: number, size: GridSize): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const result: number[] = [];
  if (row > 0) result.push(index - size);
  if (row < size - 1) result.push(index + size);
  if (col > 0) result.push(index - 1);
  if (col < size - 1) result.push(index + 1);
  return result;
}

type SearchNode = { board: number[]; empty: number; g: number; f: number };

function heapPush(heap: SearchNode[], node: SearchNode) {
  heap.push(node);
  let i = heap.length - 1;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (heap[parent].f <= heap[i].f) break;
    [heap[parent], heap[i]] = [heap[i], heap[parent]];
    i = parent;
  }
}

function heapPop(heap: SearchNode[]): SearchNode {
  const top = heap[0];
  const last = heap.pop()!;
  if (heap.length) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const left = i * 2 + 1;
      const right = left + 1;
      let smallest = i;
      if (left < heap.length && heap[left].f < heap[smallest].f) smallest = left;
      if (right < heap.length && heap[right].f < heap[smallest].f) smallest = right;
      if (smallest === i) break;
      [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
      i = smallest;
    }
  }
  return top;
}

/** Точное минимальное число ходов до собранного пазла (A* по манхэттенским расстояниям). */
function optimalDistance(board: number[], size: GridSize): number {
  const cells = size * size;
  const targetKey = Array.from({ length: cells }, (_, i) => i).join(',');
  const heuristic = (state: number[]) => state.reduce((sum, tile, cell) => {
    if (tile === cells - 1) return sum;
    return sum + Math.abs(Math.floor(cell / size) - Math.floor(tile / size)) + Math.abs((cell % size) - (tile % size));
  }, 0);
  const best = new Map<string, number>();
  const heap: SearchNode[] = [{ board: [...board], empty: board.indexOf(cells - 1), g: 0, f: heuristic(board) }];
  let expansions = 0;
  while (heap.length && expansions < 80000) {
    const node = heapPop(heap);
    const key = node.board.join(',');
    if ((best.get(key) ?? Infinity) < node.g) continue;
    if (key === targetKey) return node.g;
    best.set(key, node.g);
    expansions += 1;
    for (const next of neighbors(node.empty, size)) {
      const nextBoard = [...node.board];
      [nextBoard[node.empty], nextBoard[next]] = [nextBoard[next], nextBoard[node.empty]];
      const g = node.g + 1;
      const nextKey = nextBoard.join(',');
      if ((best.get(nextKey) ?? Infinity) <= g) continue;
      heapPush(heap, { board: nextBoard, empty: next, g, f: g + heuristic(nextBoard) });
    }
  }
  return Infinity;
}

/**
 * Перемешивание честными ходами (пазл гарантированно собираем), но так,
 * чтобы до решения было не меньше ходов выбранной сложности — и каждый раз по-разному.
 */
function shuffledBoard(size: GridSize, difficulty: Difficulty): number[] {
  const cells = size * size;
  const board = Array.from({ length: cells }, (_, i) => i);
  let empty = cells - 1;
  let previous = -1;
  const walk = (steps: number) => {
    for (let i = 0; i < steps; i += 1) {
      const options = neighbors(empty, size).filter(next => next !== previous);
      const next = options[Math.floor(Math.random() * options.length)];
      [board[empty], board[next]] = [board[next], board[empty]];
      previous = empty;
      empty = next;
    }
  };
  walk(size === 2 ? 40 : 120);
  const minimum = MIN_MOVES[size][difficulty];
  for (let attempt = 0; attempt < 25 && optimalDistance(board, size) < minimum; attempt += 1) walk(30);
  return board;
}

type Props = {
  memories: Memory[];
  monthName: string;
  onClose: () => void;
  onSolved: () => void;
};

export default function PhotoPuzzle({ memories, monthName, onClose, onSolved }: Props) {
  const photos = memories.filter(memory => !memory.contain);
  const [grid, setGrid] = useState<GridSize>(3);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [photoIndex, setPhotoIndex] = useState(0);
  const [board, setBoard] = useState<number[]>(() => shuffledBoard(3, 'normal'));
  const [moves, setMoves] = useState(0);
  const [aspect, setAspect] = useState(1);
  const reported = useRef(false);
  const photo = photos[Math.min(photoIndex, photos.length - 1)];
  const won = board.every((value, index) => value === index);

  useEffect(() => {
    if (!photo) return;
    let alive = true;
    const image = new Image();
    image.onload = () => { if (alive && image.naturalHeight) setAspect(image.naturalWidth / image.naturalHeight); };
    image.src = photo.src;
    return () => { alive = false; };
  }, [photo]);

  useEffect(() => {
    if (won && !reported.current) {
      reported.current = true;
      onSolved();
    }
    if (!won) reported.current = false;
  }, [won, onSolved]);

  if (!photo) return null;

  /** Кусочек как при object-fit: cover — без растяжения, лишний край обрезан. */
  const tileStyle = (tile: number) => {
    const col = tile % grid;
    const row = Math.floor(tile / grid);
    let width: number, height: number, x: number, y: number;
    if (aspect >= 1) {
      const displayed = grid * aspect;
      width = displayed * 100; height = grid * 100;
      x = ((col + (displayed - grid) / 2) / (displayed - 1)) * 100; y = (row / (grid - 1)) * 100;
    } else {
      const displayed = grid / aspect;
      width = grid * 100; height = displayed * 100;
      x = (col / (grid - 1)) * 100; y = ((row + (displayed - grid) / 2) / (displayed - 1)) * 100;
    }
    const clamp = (value: number) => Math.min(100, Math.max(0, value));
    return {
      backgroundImage: `url(${photo.src})`,
      backgroundSize: `${width}% ${height}%`,
      backgroundPosition: `${clamp(x)}% ${clamp(y)}%`,
    };
  };

  const start = (index: number, nextGrid: GridSize, nextDifficulty: Difficulty) => {
    setPhotoIndex(((index % photos.length) + photos.length) % photos.length);
    setGrid(nextGrid);
    setDifficulty(nextDifficulty);
    setBoard(shuffledBoard(nextGrid, nextDifficulty));
    setMoves(0);
    reported.current = false;
  };

  const cells = grid * grid;
  const emptyIndex = board.indexOf(cells - 1);
  const move = (cell: number) => {
    if (won || !neighbors(emptyIndex, grid).includes(cell)) return;
    setBoard(current => {
      const next = [...current];
      [next[emptyIndex], next[cell]] = [next[cell], next[emptyIndex]];
      return next;
    });
    setMoves(value => value + 1);
  };

  return <div className="puzzle-scene">
    <p className="puzzle-title">Мини-игра · {monthName}</p>
    <p className="puzzle-sub">Собери фотографию: кликай по кусочкам рядом с пустой клеткой.</p>
    <div className="puzzle-main">
      <div className="puzzle-ref">
        <img src={photo.src} alt="" />
        <span>Собери вот так</span>
      </div>
      <div
        className="puzzle-board"
        role="group"
        aria-label="Пазл: собери фотографию"
        style={{ gridTemplateColumns: `repeat(${grid}, 1fr)`, gridTemplateRows: `repeat(${grid}, 1fr)` }}
      >
        {board.map((tile, cell) => tile === cells - 1 && !won
          ? <div key={cell} className="puzzle-empty" aria-hidden="true" />
          : <button
              key={cell}
              className="puzzle-tile"
              disabled={won || !neighbors(emptyIndex, grid).includes(cell)}
              onClick={() => move(cell)}
              style={tileStyle(tile)}
              aria-label={`Кусочек ${tile + 1}`}
            />)}
      </div>
    </div>
    {won ? <div className="puzzle-win">
      {won && <HeartConfetti />}
      <div className="puzzle-hearts"><PixelHeart /><PixelHeart /><PixelHeart /><PixelHeart /><PixelHeart /></div>
      <h3>Фото собрано!</h3>
      <p>Всего ходов: {moves}. {monthName} — теперь ещё и в картинках ♥</p>
      <div className="puzzle-controls">
        <button className="pixel-button" onClick={onClose}>Вернуться к фото <Icon name="right" size={16} /></button>
        <button className="album-game-button" onClick={() => start(photoIndex, grid, difficulty)}>Собрать ещё раз</button>
      </div>
    </div> : <div className="puzzle-controls">
      {photos.length > 1 && <span className="puzzle-photo-nav">
        <button className="icon-button" onClick={() => start(photoIndex - 1, grid, difficulty)} aria-label="Предыдущее фото для пазла"><Icon name="left" size={16} /></button>
        <span>Фото {photoIndex + 1} / {photos.length}</span>
        <button className="icon-button" onClick={() => start(photoIndex + 1, grid, difficulty)} aria-label="Следующее фото для пазла"><Icon name="right" size={16} /></button>
      </span>}
      <span className="puzzle-moves">Ходов: {moves}</span>
      <span className="puzzle-photo-nav">
        <button className={`album-game-button puzzle-size-button${grid === 2 ? ' is-active' : ''}`} onClick={() => start(photoIndex, 2, difficulty)} aria-pressed={grid === 2}>2×2</button>
        <button className={`album-game-button puzzle-size-button${grid === 3 ? ' is-active' : ''}`} onClick={() => start(photoIndex, 3, difficulty)} aria-pressed={grid === 3}>3×3</button>
      </span>
      <span className="puzzle-photo-nav">
        <button className={`album-game-button puzzle-size-button${difficulty === 'easy' ? ' is-active' : ''}`} onClick={() => start(photoIndex, grid, 'easy')} aria-pressed={difficulty === 'easy'}>Легко</button>
        <button className={`album-game-button puzzle-size-button${difficulty === 'normal' ? ' is-active' : ''}`} onClick={() => start(photoIndex, grid, 'normal')} aria-pressed={difficulty === 'normal'}>Норма</button>
        <button className={`album-game-button puzzle-size-button${difficulty === 'hard' ? ' is-active' : ''}`} onClick={() => start(photoIndex, grid, 'hard')} aria-pressed={difficulty === 'hard'}>Сложно</button>
      </span>
      <button className="album-game-button" onClick={() => start(photoIndex, grid, difficulty)}>Перемешать заново</button>
      <button className="album-next" onClick={onClose}>Назад к воспоминаниям <Icon name="right" size={16} /></button>
    </div>}
  </div>;
}
