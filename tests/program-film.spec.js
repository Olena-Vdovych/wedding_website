/* global process */
import { test, expect } from '@playwright/test';

// Програма над живим морем: лише зі звичайними анімаціями та WebGL.
// Без них сайт показує простий розклад, його перевіряє content.spec.js.
test.use({
  reducedMotion: 'no-preference',
  launchOptions: {
    ...(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {}),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
});

async function openProgram(page, query) {
  await page.goto(`/?${query}`);
  await page.locator('.ev').click();
  const film = page.locator('#program.film');
  await expect(film).toBeAttached({ timeout: 15_000 });
  await expect(page.locator('.ev')).toHaveCount(0, { timeout: 15_000 });
  await film.evaluate((el) => el.scrollIntoView());
  return film;
}

test('програма: весь розклад одразу, дотик показує годину й пояснення', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const film = await openProgram(page, 'lang=nl');
  const rows = film.locator('.film-panel li');
  await expect(rows).toHaveCount(10);
  // У кожного пункту своя іконка
  const icons = await rows.locator('button > svg:first-child').evaluateAll((els) => els.map((el) => el.innerHTML));
  expect(new Set(icons).size).toBe(10);

  // Спільний танець до заходу сонця, hardstyle — фінал вечірки
  await expect(rows.locator('time')).toHaveText(['13:30', '14:00', '15:00', '17:30', '19:30', '20:00', '20:30', '~21:30', '~23:35', '00:00']);

  const hardstyle = rows.filter({ hasText: '23:35' });
  await expect(hardstyle.locator('.film-extra p')).toBeHidden();
  await hardstyle.getByRole('button').click();
  await expect(hardstyle.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  await expect(hardstyle.locator('.film-extra p')).toBeVisible();
  await expect(film).toHaveClass(/film-dark/); // настала ніч

  await rows.first().getByRole('button').click();
  await expect(film).not.toHaveClass(/film-dark/, { timeout: 10_000 });
  await expect(film.locator('.is-on')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('програма: день іде сам, вечірні гості бачать лише вечір', async ({ page }) => {
  const film = await openProgram(page, 'lang=ua&type=party');
  const rows = film.locator('.film-panel li');
  await expect(rows).toHaveCount(6);
  await expect(rows.nth(1)).toHaveClass(/is-on/, { timeout: 15_000 });
});
