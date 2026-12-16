import { chromium, expect } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const errors = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage();
page.on('pageerror', error => errors.push(error.message));
const base = process.env.TEST_URL || 'http://localhost:5173';
const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

try {
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'artifacts/welcome.png' });
  await page.getByRole('button', { name: 'Начать нашу историю' }).click();
  await expect(page.locator('.journey-button')).toBeEnabled();
  await page.getByRole('button', { name: 'Декабрь, пока закрыт' }).click();
  await expect(page.getByRole('status')).toContainText('Сначала откройте');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Январь, до нашей истории' }).click();
  await expect(page.getByRole('status')).toContainText('Наша история началась в мае');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  console.log('PASS: future chapters are locked, pre-May months are before our story');

  const oldPosition = await page.locator('.hero-pair').evaluate(element => element.style.getPropertyValue('--pair-x'));
  await page.keyboard.press('KeyD');
  await page.waitForTimeout(220);
  const newPosition = await page.locator('.hero-pair').evaluate(element => element.style.getPropertyValue('--pair-x'));
  expect(newPosition).not.toBe(oldPosition);
  console.log('PASS: keyboard movement');

  await page.getByRole('button', { name: 'Как играть', exact: true }).click();
  await expect(page.locator('.help-steps > div')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'На весь экран', exact: true }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await page.getByRole('button', { name: 'Выйти из полноэкранного режима', exact: true }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
  console.log('PASS: help dialog and fullscreen controls');

  const solvePuzzle2x2 = async () => {
    const neighborsOf = (index) => {
      const row = Math.floor(index / 2);
      const col = index % 2;
      const out = [];
      if (row > 0) out.push(index - 2);
      if (row < 1) out.push(index + 2);
      if (col > 0) out.push(index - 1);
      if (col < 1) out.push(index + 1);
      return out;
    };
    for (let step = 0; step < 40; step += 1) {
      const raw = await page.locator('.puzzle-board > *').evaluateAll(nodes => nodes.map(node => node.classList.contains('puzzle-empty') ? 3 : Number(((node.getAttribute('aria-label') || '').match(/\d+/) || [0])[0]) - 1));
      if (raw.join() === '0,1,2,3') return;
      const key = state => state.join(',');
      const queue = [{ state: raw, path: [] }];
      const seen = new Set([key(raw)]);
      let firstMove = -1;
      while (queue.length && firstMove < 0) {
        const { state, path } = queue.shift();
        const empty = state.indexOf(3);
        for (const next of neighborsOf(empty)) {
          const moved = [...state];
          [moved[empty], moved[next]] = [moved[next], moved[empty]];
          const movedKey = key(moved);
          if (seen.has(movedKey)) continue;
          seen.add(movedKey);
          const nextPath = [...path, next];
          if (movedKey === '0,1,2,3') { firstMove = nextPath[0]; break; }
          queue.push({ state: moved, path: nextPath });
        }
      }
      if (firstMove < 0) throw new Error('2x2 puzzle unsolvable');
      await page.locator('.puzzle-board > *').nth(firstMove).click();
      await page.waitForTimeout(60);
    }
  };

  const solveMatch = async () => {
    const cards = await page.locator('.match-card').evaluateAll(nodes => nodes.map((node, index) => ({
      index,
      url: node.querySelector('.match-front')?.style.backgroundImage || '',
      matched: node.classList.contains('is-matched'),
    })));
    const byUrl = new Map();
    for (const card of cards) {
      if (card.matched) continue;
      if (!byUrl.has(card.url)) byUrl.set(card.url, []);
      byUrl.get(card.url).push(card.index);
    }
    for (const indices of byUrl.values()) {
      if (indices.length !== 2) continue;
      for (const index of indices) await page.locator('.match-grid > *').nth(index).click();
      await page.waitForTimeout(120);
    }
  };

  for (let month = 4; month < 12; month += 1) {
    await expect(page.locator('.journey-button')).toBeEnabled();
    await page.getByRole('button', { name: new RegExp(`В путь: ${months[month]}`, 'i') }).click();
    await page.getByRole('button', { name: 'Открыть воспоминания' }).click();
    await expect(page.locator('.memory-photo')).toBeVisible();
    await expect.poll(() => page.locator('.memory-photo').evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
    if (month === 4) {
      await page.locator('.memory-photo-wrap').click();
      await expect(page.locator('.photo-zoom-backdrop')).toBeVisible();
      await page.locator('.photo-zoom-backdrop').click({ position: { x: 5, y: 5 } });
      await expect(page.locator('.photo-zoom-backdrop')).toHaveCount(0);
    }
    while (await page.getByRole('button', { name: 'Следующее фото', exact: true }).isEnabled()) {
      await page.keyboard.press('ArrowRight');
    }
    const isPuzzleChapter = (month - 4) % 2 === 0;
    await expect(page.getByRole('button', { name: 'Сначала пройдите мини-игру', exact: true })).toBeDisabled();
    if (isPuzzleChapter) {
      await page.getByRole('button', { name: /собери фото/i }).click();
      await expect(page.locator('.puzzle-board')).toBeVisible();
      if (month === 4) {
        await page.locator('.puzzle-tile:enabled').first().click();
        await expect(page.locator('.puzzle-moves')).toContainText('Ходов: 1');
        await page.screenshot({ path: 'artifacts/puzzle.png' });
      }
      await page.getByRole('button', { name: /2×2/ }).click();
      await page.getByRole('button', { name: 'Легко', exact: true }).click();
      await solvePuzzle2x2();
      await expect(page.locator('.puzzle-win')).toBeVisible();
      await expect(page.locator('.heart-confetti')).toBeVisible();
      await page.getByRole('button', { name: 'Вернуться к фото' }).click();
      await expect(page.locator('.memory-photo')).toBeVisible();
      console.log(`PASS: mandatory puzzle solved in ${months[month]}`);
    } else {
      await page.getByRole('button', { name: /найди пару/i }).click();
      await expect(page.locator('.match-grid')).toBeVisible();
      if (month === 5) {
        await page.locator('.match-card:not(.is-face-up)').first().click();
        await page.locator('.match-card:not(.is-face-up)').first().click();
        await expect(page.locator('.puzzle-moves')).toContainText('Ходов: 1');
        await page.screenshot({ path: 'artifacts/match.png' });
        await page.waitForTimeout(900);
      }
      await solveMatch();
      await expect(page.locator('.puzzle-win')).toBeVisible();
      await expect(page.locator('.heart-confetti')).toBeVisible();
      await page.getByRole('button', { name: 'Вернуться к фото' }).click();
      await expect(page.locator('.memory-photo')).toBeVisible();
      console.log(`PASS: mandatory match solved in ${months[month]}`);
    }
    await expect(page.getByRole('button', { name: 'Сохранить в сердце', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Сохранить в сердце' }).click();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(month - 3));
    if (month === 4) {
      await expect(page.locator('.save-status')).toHaveClass(/saved/);
      await page.reload({ waitUntil: 'networkidle' });
      await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
      await expect(page.locator('.journey-button')).toContainText('Июнь');
      await page.getByRole('button', { name: 'Май, воспоминания собраны' }).click();
      await expect(page.locator('.memory-paper')).toBeVisible();
      await page.keyboard.press('Escape');
      console.log('PASS: progress survives reload and completed chapters can be revisited');
    }
  }
  console.log('PASS: all eight chapters from May and all memory photos');

  await page.getByRole('button', { name: 'Открыть последний подарок', exact: true }).last().click();
  await page.getByRole('button', { name: 'Развернуть подарок', exact: true }).last().click();
  await expect(page.locator('.letter-body')).toContainText('Я ТЕБЯ ЛЮБЛЮ');
  await page.getByRole('button', { name: 'Дальше', exact: true }).click();
  await expect(page.locator('.credits-names')).toContainText('Арина');
  await page.getByRole('button', { name: 'Вернуться в наш мир' }).click();
  console.log('PASS: final gift, personal letter and credits');

  await page.getByRole('button', { name: 'Сделать игру своей' }).click();
  await page.getByLabel('Первый герой').fill('Саша');
  await page.getByLabel('Второй герой').fill('Маша');
  await page.getByLabel('Год вашей истории').fill('2025');
  await page.getByRole('tab', { name: 'Месяцы' }).click();
  await page.getByLabel('Загрузить фотографии').setInputFiles('public/images/memory-2351273.jpg');
  await expect(page.locator('.editor-photo-list > button')).toHaveCount(6);
  await page.getByLabel('Что было в этот день?').fill('Наш настоящий завтрак. Проверка личной истории.');
  await page.getByLabel('Дата', { exact: true }).fill('2025-01-12');
  await page.getByRole('button', { name: 'Сохранить историю', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('.couple-title')).toContainText('Маша');
  await expect(page.locator('.couple-title')).toContainText('Саша');
  await expect(page.locator('.hud-year')).toHaveText('2025');
  await page.getByRole('button', { name: 'Май, воспоминания собраны' }).click();
  await expect(page.locator('.memory-paper')).toBeVisible();
  await page.getByRole('button', { name: 'Фото 6' }).click();
  await expect(page.locator('.memory-caption')).toHaveText('Наш настоящий завтрак. Проверка личной истории.');
  await expect(page.locator('.memory-photo')).toHaveAttribute('src', /^data:image\/jpeg/);
  await expect(page.locator('.memory-date')).toContainText('12 января');
  await page.keyboard.press('Escape');
  console.log('PASS: custom names, year, photo, caption and date survive reload');

  await page.getByRole('button', { name: 'Сделать игру своей' }).click();
  await page.getByRole('tab', { name: 'Письмо', exact: true }).click();
  await page.getByLabel('Ваше письмо').fill('Это наше особенное письмо. Люблю тебя!');
  await page.getByRole('button', { name: 'Посмотреть финальный подарок' }).click();
  await page.getByRole('button', { name: 'Развернуть подарок', exact: true }).last().click();
  await expect(page.locator('.letter-body')).toContainText('Это наше особенное письмо. Люблю тебя!');
  console.log('PASS: final-letter preview shows edited letter without voice UI');
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Письмо', exact: true }).click();
  await expect(page.getByLabel('Ваше письмо')).toHaveValue('Это наше особенное письмо. Люблю тебя!');
  await page.getByRole('tab', { name: 'Герои', exact: true }).click();
  await page.getByRole('button', { name: 'Начать путешествие заново' }).click();
  await page.getByRole('button', { name: 'Да, сбросить прогресс' }).click();
  await page.getByRole('button', { name: 'Сохранить историю', exact: true }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  console.log('PASS: final-letter preview preserves draft; progress reset preserves story');

  await page.getByRole('button', { name: 'Включить музыку' }).click();
  await expect(page.getByRole('button', { name: 'Выключить музыку' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Выключить музыку' }).click();
  console.log('PASS: background music can be switched on and off');

  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const mobile = await mobileContext.newPage();
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto(base, { waitUntil: 'networkidle' });
  await mobile.getByRole('button', { name: 'Начать нашу историю' }).click();
  await expect(mobile.locator('.hud-expandable')).toBeHidden();
  await mobile.locator('.hud-heading').click();
  await expect(mobile.locator('.hud-expandable')).toBeVisible();
  await mobile.locator('.hud-heading').click();
  await mobile.locator('.journey-button').click();
  await mobile.getByRole('button', { name: 'Открыть воспоминания' }).click();
  await mobile.screenshot({ path: 'artifacts/mobile-album.png' });
  expect(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await mobile.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await mobile.getByRole('button', { name: 'Сделать игру своей' }).click();
  await mobile.screenshot({ path: 'artifacts/mobile-editor.png' });
  await expect(mobile.getByRole('button', { name: 'Сохранить историю', exact: true })).toBeInViewport();
  expect(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await mobile.getByRole('button', { name: 'Закрыть', exact: true }).click();
  console.log('PASS: touch layout, collapsible journal, album and editor on mobile');

  for (const [width, height] of [[320, 568], [360, 640], [844, 390], [768, 1024], [1920, 1080]]) {
    await mobile.setViewportSize({ width, height });
    await mobile.waitForTimeout(800);
    expect(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(mobile.locator('.journey-button')).toBeInViewport();
    if (width <= 640 && height >= 501) {
      const speech = await mobile.locator('.speech-bubble').boundingBox();
      const editorButton = await mobile.locator('.customize-button').boundingBox();
      const heroes = await mobile.locator('.hero-pair').boundingBox();
      const action = await mobile.locator('.journey-action').boundingBox();
      const chest = await mobile.locator('.world-chest').boundingBox();
      expect(speech.y).toBeGreaterThan(editorButton.y + editorButton.height);
      expect(heroes.y + heroes.height).toBeLessThan(action.y);
      const separate = speech.x + speech.width <= chest.x || speech.x >= chest.x + chest.width || speech.y + speech.height <= chest.y || speech.y >= chest.y + chest.height;
      expect(separate).toBe(true);
    }
    if (width === 320) await mobile.screenshot({ path: 'artifacts/compact-mobile-final.png' });
  }
  expect(errors).toEqual([]);
  console.log('PASS: responsive layouts and no browser runtime errors');
  console.log('ALL GAME CHECKS PASSED');
} finally {
  await browser.close();
}