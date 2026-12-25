// Тексти, що залежать від посилання гостя: діти (?kids=N) і вечірні гості (?type=party).
import { test, expect } from '@playwright/test';

async function openSite(page, query) {
  await page.route(/google\.com\/maps|googleapis|gstatic/, (route) => route.abort());
  await page.goto(`./?${query}`);
  const envelope = page.locator('.ev[role="button"]');
  await envelope.click();
  await page.waitForTimeout(400);
  if (await envelope.isVisible().catch(() => false)) await envelope.click().catch(() => {});
  // зі звичайними анімаціями конверт відкривається ~7,5 с
  await expect(page.locator('#faq')).toBeAttached({ timeout: 15_000 });
}

async function faqAnswer(page, question) {
  const item = page.locator('#faq details', { hasText: question });
  await item.locator('summary').click();
  return item;
}

test('FAQ про дітей: без ?kids — «лише для дорослих» і контакти', async ({ page }) => {
  await openSite(page, 'lang=nl');
  const item = await faqAnswer(page, 'Mogen er kinderen mee?');
  await expect(item).toContainText('feest voor volwassenen');
  await expect(item.locator('a[href^="tel:"]').first()).toBeVisible();
});

test('FAQ про дітей: з ?kids=2 — діти запрошені, без «лише для дорослих»', async ({ page }) => {
  await openSite(page, 'lang=nl&kids=2');
  const item = await faqAnswer(page, 'Mogen er kinderen mee?');
  await expect(item).toContainText('Je kinderen zijn ook uitgenodigd');
  await expect(item).not.toContainText('voor volwassenen');
});

test('Вечірні гості: дрес-код і FAQ без церемонії на піску', async ({ page }) => {
  await openSite(page, 'lang=nl&type=party');
  await expect(page.locator('#dresscode')).not.toContainText('ceremonie');
  const item = await faqAnswer(page, 'Wat trek ik aan?');
  await expect(item).not.toContainText('ceremonie');
  await expect(item).toContainText('dansen');
});

test('Денні гості: дрес-код згадує церемонію на пляжі', async ({ page }) => {
  await openSite(page, 'lang=nl');
  await expect(page.locator('#dresscode')).toContainText('ceremonie');
});

test('Посилання на паркінг і 9292.nl відкриваються в новій вкладці', async ({ page }) => {
  await openSite(page, 'lang=nl');
  await expect(page.locator('#venue a', { hasText: 'Parkeergarage op de kaart' })).toHaveAttribute('href', /Parkeergarage\+Boulevard\+Zeezijde/);
  await expect(page.locator('#travel a[href="https://9292.nl/"]')).toHaveAttribute('target', '_blank');
});

test('FAQ «Плани змінились»: гість може сам змінити відповідь', async ({ page }) => {
  await openSite(page, 'lang=nl');
  const item = await faqAnswer(page, 'Mijn plannen zijn veranderd');
  await expect(item).toContainText('Reactie aanpassen');
  await expect(item).toContainText('uiterlijk 1 juni 2027');
});

test('FAQ про погоду: план на дощ для денних гостей, без нього для вечірніх', async ({ page }) => {
  await openSite(page, 'lang=nl');
  await expect(await faqAnswer(page, 'Hoe wordt het weer')).toContainText('restaurant van het paviljoen');
  await openSite(page, 'lang=nl&type=party');
  await expect(await faqAnswer(page, 'Hoe wordt het weer')).not.toContainText('ceremonie');
});

test('Адреса павільйону з вулицею і дедлайн нідерландською', async ({ page }) => {
  await openSite(page, 'lang=nl');
  await expect(page.locator('#venue')).toContainText('Boulevard Zeezijde 9, Katwijk aan Zee');
  await expect(page.locator('#rsvp')).toContainText('Laat het ons uiterlijk 1 juni 2027 weten');
});

test('Кнопка на першому екрані веде до форми RSVP', async ({ page }) => {
  await openSite(page, 'lang=nl');
  await page.getByRole('button', { name: 'Laat weten of je komt' }).click();
  await expect(page.locator('#rsvp')).toBeInViewport();
});

test('Після дедлайну кнопки RSVP на першому екрані немає', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-06-15T12:00:00Z'));
  await openSite(page, 'lang=nl');
  await expect(page.getByRole('button', { name: 'Laat weten of je komt' })).toHaveCount(0);
});

test('Глибина: з вимкненими анімаціями шари стоять, зі звичайними рухаються', async ({ page }) => {
  await openSite(page, 'lang=nl');
  const layer = page.locator('header [data-depth]').first();
  await page.evaluate(() => window.scrollTo(0, 200));
  await page.waitForTimeout(200);
  expect(await layer.evaluate((el) => el.style.translate)).toBe('');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openSite(page, 'lang=nl');
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect.poll(() => layer.evaluate((el) => el.style.translate)).toBe('0px 44px');
});

test('Імʼя гостя на конверті — як у посиланні; без імені напису немає', async ({ page }) => {
  await page.goto(`./?lang=ua&guest=${encodeURIComponent('Леся, Тетяна та Роман Глод')}`);
  await expect(page.locator('.ev-guest')).toHaveText('Леся, Тетяна та Роман Глод');
  const fits = await page.locator('.ev-guest').evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight);
  expect(fits).toBe(true);
  await page.goto('./?lang=ua');
  await expect(page.locator('.ev[role="button"]')).toBeVisible();
  await expect(page.locator('.ev-guest')).toHaveCount(0);
});

test('Програма від дня до ночі: небо є для денних і вечірніх гостей', async ({ page }) => {
  await openSite(page, 'lang=nl');
  await expect(page.locator('#program [data-phase]')).toHaveCount(10);
  await expect(page.locator('#program')).toHaveCSS('background-image', /linear-gradient/);
  await openSite(page, 'lang=nl&type=party');
  await expect(page.locator('#program [data-phase]')).toHaveCount(6);
  await expect(page.locator('#program')).toHaveCSS('background-image', /linear-gradient/);
});

test('Назва програми: «дня» для денних гостей, «вечора» для вечірніх', async ({ page }) => {
  const titles = {
    ua: ['Програма дня', 'Програма вечора'],
    nl: ['Dagprogramma', 'Avondprogramma'],
    de: ['Tagesprogramm', 'Abendprogramm'],
    en: ["The Day's Programme", 'Evening Programme'],
  };
  for (const [lang, [day, evening]] of Object.entries(titles)) {
    await openSite(page, `lang=${lang}`);
    await expect(page.locator('#program h2')).toHaveText(day);
    await openSite(page, `lang=${lang}&type=party`);
    await expect(page.locator('#program h2')).toHaveText(evening);
  }
});

test('Браузер не перекладає сайт сам, мова сторінки збігається з обраною', async ({ page }) => {
  for (const [lang, htmlLang] of Object.entries({ ua: 'uk', nl: 'nl', de: 'de', en: 'en' })) {
    await page.goto(`./?lang=${lang}`);
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLang);
    await expect(page.locator('html')).toHaveAttribute('translate', 'no');
    await expect(page.locator('meta[name="google"]')).toHaveAttribute('content', 'notranslate');
  }
});

test('Розклад: примітка про можливі зміни і вечеря в ресторані на пляжі', async ({ page }) => {
  const texts = {
    ua: ['деякі пункти ще можуть змінитися', 'в ресторані на пляжі'],
    nl: ['sommige onderdelen kunnen nog wijzigen', 'in het strandrestaurant'],
    de: ['einzelne Programmpunkte können sich noch ändern', 'im Strandrestaurant'],
    en: ['some items may still change', 'in the beach restaurant'],
  };
  for (const [lang, [note, dinner]] of Object.entries(texts)) {
    await openSite(page, `lang=${lang}`);
    await expect(page.locator('#program')).toContainText(note);
    await expect(page.locator('#program')).toContainText(dinner);
    await expect(page.locator('#faq')).toContainText(note);
    await expect(page.locator('#faq')).toContainText(dinner);
  }
});

test('FAQ про спільний танець: обидві пісні чотирма мовами, також для вечірніх гостей', async ({ page }) => {
  const texts = {
    ua: ['Що таке спільний танець', 'братів Яремчуків'],
    nl: ['Wat is de gezamenlijke dans', 'Yaremchuk'],
    de: ['Was ist der gemeinsame Tanz', 'Yaremchuk'],
    en: ['What is the dance for both families', 'Yaremchuk'],
  };
  for (const [lang, [question, song]] of Object.entries(texts)) {
    await openSite(page, `lang=${lang}&type=party`);
    const item = await faqAnswer(page, question);
    await expect(item).toContainText('Hey Jude');
    await expect(item).toContainText(song);
    await expect(item).toContainText('23:45');
  }
});
