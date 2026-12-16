import { chromium } from '@playwright/test';

const sizes = [
  [320, 568],   // iPhone SE 1-го поколения
  [360, 640],   // small android
  [390, 844],   // iPhone 12/13/14
  [393, 851],   // Pixel 7
  [430, 932],   // iPhone 14 Pro Max
];

const browser = await chromium.launch({ headless: true });
const errors = [];

async function capture(name, page, result) {
  const shot = await page.screenshot({ fullPage: false });
  const path = `artifacts/mob-${name}.png`;
  const fs = await import('node:fs');
  fs.writeFileSync(path, shot);
  result.shots = result.shots || [];
  result.shots.push(path);
}

const main = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const page = await main.newPage();
page.on('pageerror', e => errors.push(e.message));

const result = {};

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

// 1. Экран приветствия
if (await page.locator('.welcome-screen').count()) {
  await capture('welcome', page, result);
  const box = await page.locator('.welcome-actions').boundingBox();
  result.welcomeActionsInViewport = !!box && box.y >= 0 && box.y + box.height <= 844;
  await page.getByRole('button', { name: 'Начать нашу историю' }).click();
}

// 2. Гл. экран: HUD свёрнут? кнопки влезают?
await page.waitForTimeout(600);
await capture('main', page, result);
result.mainScrollOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
result.hudCollapsed = await page.locator('.hud-expandable').isHidden();
const jb = await page.locator('.journey-button').boundingBox();
result.journeyInViewport = !!jb && jb.y >= 0 && jb.y + jb.height <= 844;

// 3. Открыть главу (май)
await page.getByRole('button', { name: /В путь: Май/i }).click();
await page.waitForTimeout(500);
await capture('chapter-intro', page, result);
await page.getByRole('button', { name: 'Открыть воспоминания' }).click();
await page.waitForTimeout(500);
await capture('album', page, result);
result.albumScrollOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// 4. Зум
await page.locator('.memory-photo-wrap').click();
await page.waitForTimeout(400);
await capture('zoom', page, result);
await page.locator('.photo-zoom-backdrop').click({ position: { x: 4, y: 4 } });
await page.waitForTimeout(200);

// 5. Мини-игра (пазл)
await page.keyboard.press('ArrowRight');
await page.keyboard.press('ArrowRight');
await page.keyboard.press('ArrowRight');
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(300);
result.hasMiniGameBtn = await page.getByRole('button', { name: /собери фото/i }).count();
await page.getByRole('button', { name: /собери фото/i }).click();
await page.waitForTimeout(500);
await capture('puzzle', page, result);
result.puzzleOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
await page.getByRole('button', { name: 'Назад к воспоминаниям' }).click();

// 6. Редактор
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Сделать игру своей' }).click();
await page.waitForTimeout(500);
await capture('editor', page, result);
await page.getByRole('button', { name: 'Закрыть', exact: true }).click();

// 7. Финальный подарок (пропуск — откроем напрямую не выходит, пропустим здесь)

await page.close();
await main.close();

// Перебор размеров: только проверка overflow на главном экране
for (const [w, h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  if (await p.locator('.welcome-screen').count()) await p.getByRole('button', { name: 'Начать нашу историю' }).click();
  await p.waitForTimeout(500);
  result[`overflow-${w}x${h}`] = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const jbb = await p.locator('.journey-button').boundingBox();
  result[`journey-${w}x${h}`] = !!jbb && jbb.y >= 0 && jbb.y + jbb.height <= h;
  await p.close();
  await ctx.close();
}

result.consoleErrors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();
