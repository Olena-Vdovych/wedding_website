/* global process, Buffer */
// Малює нерухоме море для гостей без анімацій або WebGL (src/assets/sea/*.webp).
// Запускати, коли змінився src/filmShader.js:  node scripts/render-still-sea.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// Час доби для кожної фази розкладу (T у filmShader.js)
const HOURS = { day: 0.2, golden: 1.1, sunset: 2, night: 3.5 };
// Телефон, планшет, широкий екран: шейдер ставить сонце й обрій залежно від пропорцій
const SIZES = { phone: [720, 1800], tablet: [1080, 1200], wide: [1920, 1200] };
const TIME = 24; // мить без падаючої зірки

const shader = await readFile(new URL('../src/filmShader.js', import.meta.url), 'utf8');
const browser = await chromium.launch({
  ...(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
await page.addScriptTag({ type: 'module', content: `${shader}\nwindow.createFilm = createFilm;` });
await page.waitForFunction(() => window.createFilm);

for (const [size, [width, height]] of Object.entries(SIZES)) {
  for (const [phase, T] of Object.entries(HOURS)) {
    const url = await page.evaluate(
      ({ width, height, T, TIME }) => {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = `width:${width}px;height:${height}px`;
        document.body.replaceChildren(canvas);
        const film = window.createFilm(canvas);
        film.resize(1);
        film.draw(TIME, T, 0);
        return canvas.toDataURL('image/webp', 0.8);
      },
      { width, height, T, TIME }
    );
    const file = Buffer.from(url.split(',')[1], 'base64');
    await writeFile(new URL(`../src/assets/sea/${phase}-${size}.webp`, import.meta.url), file);
    console.log(`${phase}-${size}.webp ${Math.round(file.length / 1024)} KB`);
  }
}
await browser.close();
