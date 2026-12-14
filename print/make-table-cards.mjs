// Генерує файли для друку QR-коду на столи (папка print/):
//   table-card-A6.pdf  — одна картка A6 (105×148 мм) на сторінку, для друкарні
//   table-cards-A4.pdf — 4 картки A6 на аркуші A4 з тонкими лініями різу, для домашнього принтера
//   qr-photos.svg / qr-photos.png — сам QR-код (векторний і 2000×2000 px)
// Посилання береться з src/config.js (PHOTO_UPLOAD_URL).
// Запуск: npm install && npm install --no-save playwright && npx playwright install chromium
//         node print/make-table-cards.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (f) => path.join(root, 'print', f);
const config = readFileSync(path.join(root, 'src/config.js'), 'utf8');
const url = config.match(/PHOTO_UPLOAD_URL\s*=\s*'([^']+)'/)?.[1];
if (!url) throw new Error('PHOTO_UPLOAD_URL у src/config.js порожній');

const GREEN = '#2C352B';
const qr = (size) =>
    renderToStaticMarkup(
        React.createElement(QRCodeSVG, { value: url, size, level: 'Q', marginSize: 0, fgColor: GREEN, bgColor: '#FFFFFF' })
    );
writeFileSync(out('qr-photos.svg'), renderToStaticMarkup(
    React.createElement(QRCodeSVG, { value: url, size: 1000, level: 'Q', marginSize: 4, fgColor: GREEN, bgColor: '#FFFFFF' })
).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

const font = (pkg, file) =>
    `data:font/woff2;base64,${readFileSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file)).toString('base64')}`;
const fonts = `
@font-face{font-family:GV;src:url(${font('great-vibes', 'great-vibes-latin-400-normal.woff2')}) format('woff2')}
@font-face{font-family:CG;font-weight:500;src:url(${font('cormorant-garamond', 'cormorant-garamond-latin-500-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:CG;font-weight:500;src:url(${font('cormorant-garamond', 'cormorant-garamond-latin-ext-500-normal.woff2')}) format('woff2');unicode-range:U+0100-024F}
@font-face{font-family:CG;font-weight:500;src:url(${font('cormorant-garamond', 'cormorant-garamond-cyrillic-500-normal.woff2')}) format('woff2');unicode-range:U+0400-04FF}
@font-face{font-family:CG;font-weight:600;src:url(${font('cormorant-garamond', 'cormorant-garamond-latin-600-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:CG;font-weight:600;src:url(${font('cormorant-garamond', 'cormorant-garamond-cyrillic-600-normal.woff2')}) format('woff2');unicode-range:U+0400-04FF}`;

const card = () => `
<div class="card"><div class="frame">
  <div class="names">Dennis &amp; Olena</div>
  <div class="date">10 · 07 · 2027</div>
  <div class="rule"></div>
  <div class="title">Deel je foto’s</div>
  <div class="langs">Teilt eure Fotos · Поділіться фото · Share your photos</div>
  <div class="qr">${qr(220)}</div>
  <div class="scan">Scan met de camera van je telefoon<br>Mit der Kamera scannen · Скануйте камерою телефона</div>
  <div class="heart">♡</div>
</div></div>`;

const css = `${fonts}
@page{margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;color:${GREEN};font-family:CG,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.card{width:105mm;height:148mm;padding:7mm;display:flex}
.frame{flex:1;border:0.35mm solid #8A9A86;border-radius:3mm;outline:0.2mm solid #CBD5CC;outline-offset:-1.6mm;
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6mm 5mm}
.names{font-family:GV,cursive;font-size:27pt;line-height:1;color:${GREEN}}
.date{font-size:10pt;letter-spacing:0.35em;color:#556652;margin-top:2mm;font-weight:600}
.rule{width:14mm;height:0.3mm;background:#8A9A86;margin:4mm 0 4mm}
.title{font-size:19pt;font-weight:600;line-height:1.1}
.langs{font-size:9.5pt;font-weight:500;color:#556652;margin-top:1.5mm}
.qr{margin:5mm 0 4mm;padding:2.5mm;border:0.3mm solid #CBD5CC;border-radius:2mm;background:#fff}
.qr svg{width:52mm;height:52mm;display:block}
.scan{font-size:9pt;font-weight:500;line-height:1.45;color:#4a5a47}
.heart{margin-top:2.5mm;color:#8A9A86;font-size:11pt}
.sheet{width:210mm;height:297mm;display:grid;grid-template-columns:105mm 105mm;grid-template-rows:148.5mm 148.5mm;position:relative}
.sheet .card{height:148.5mm}
.cut-v{position:absolute;left:105mm;top:0;bottom:0;border-left:0.15mm dashed #bbb}
.cut-h{position:absolute;top:148.5mm;left:0;right:0;border-top:0.15mm dashed #bbb}`;

const html = (body) => `<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html(card()));
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: out('table-card-A6.pdf'), width: '105mm', height: '148mm', printBackground: true });
await page.setContent(html(`<div class="sheet">${card()}${card()}${card()}${card()}<div class="cut-v"></div><div class="cut-h"></div></div>`));
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: out('table-cards-A4.pdf'), format: 'A4', printBackground: true });
const png = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });
await png.setContent(`<body style="margin:0">${readFileSync(out('qr-photos.svg'), 'utf8')}</body>`);
await png.locator('svg').screenshot({ path: out('qr-photos.png') });
await browser.close();
console.log('OK:', url);
