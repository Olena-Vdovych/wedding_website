// Автотести форми RSVP для тестових посилань g001–g005 і кількох крайових випадків.
// Справжніх відповідей у Google Form НЕ надсилаємо: запит на formResponse перехоплюється,
// його поля перевіряються, а форма отримує «успішну» відповідь.
import { test, expect } from '@playwright/test';

const FORM_URL = /docs\.google\.com\/forms\/.*\/formResponse/;
const ENTRY = {
  names: 'entry.280550367',
  attending: 'entry.1728895548',
  adults: 'entry.655186030',
  kids: 'entry.1289813742',
  notes: 'entry.15760116',
};

// Перехоплює надсилання у Google Form; повертає масив зібраних відповідей
async function captureForm(page, { fail = false } = {}) {
  const sent = [];
  await page.route(FORM_URL, async (route) => {
    sent.push(new URLSearchParams(route.request().postData() || ''));
    if (fail) return route.abort('internetdisconnected');
    return route.fulfill({ status: 200, body: 'ok' });
  });
  // Зовнішні ресурси (карта тощо) тестам не потрібні
  await page.route(/google\.com\/maps|googleapis|gstatic/, (route) => route.abort());
  return sent;
}

// Відкриває персональне посилання, проходить конверт і повертає блок RSVP
async function openRsvp(page, query) {
  await page.goto(`./?${query}`);
  const envelope = page.locator('.ev[role="button"]');
  await envelope.click();
  // Друге натискання — одразу на сайт, не чекаючи таймера (якщо таймер не встиг раніше)
  await page.waitForTimeout(400);
  if (await envelope.isVisible().catch(() => false)) await envelope.click().catch(() => {});
  const rsvp = page.locator('#rsvp');
  await rsvp.scrollIntoViewIfNeeded();
  await expect(rsvp).toBeVisible();
  return rsvp;
}

const T = {
  ua: { title: 'Підтвердження присутності', yes: 'Так, із задоволенням!', no: 'Ні, на жаль, не можу', send: 'Надіслати', thanks: 'Дякуємо!', adultsPlus: 'Збільшити кількість дорослих', kidsMinus: 'Зменшити кількість дітей' },
  nl: { title: 'Aanwezigheid bevestigen', yes: 'Ja, ik ben erbij!', no: 'Nee, ik kan helaas niet', send: 'Versturen', thanks: 'Bedankt!', adultsPlus: 'Meer volwassenen', kidsMinus: 'Minder kinderen' },
  de: { title: 'Anwesenheit bestätigen', yes: 'Ja, ich bin dabei!', no: 'Nein, ich kann leider nicht', send: 'Absenden', thanks: 'Danke!', adultsPlus: 'Mehr Erwachsene', kidsMinus: 'Weniger Kinder' },
  en: { title: 'Will you join us?', yes: "Yes, I'll be there!", no: "Sadly, I can't make it", send: 'Send', thanks: 'Thank you!', adultsPlus: 'More adults', kidsMinus: 'Fewer children' },
};

test.describe('Тестові посилання g001–g005', () => {
  test('g001 · UA · 1 місце, без дітей → «Так»', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=ua&id=g001&guest=Тест+Один');
    const t = T.ua;
    await expect(rsvp.getByRole('heading', { name: t.title })).toBeVisible();
    await expect(page.locator('#rsvp-name')).toHaveValue('Тест Один');
    // 1 місце — лічильника дорослих немає, дітей немає (прохання прийти без дітей)
    await expect(rsvp.getByRole('button', { name: t.adultsPlus })).toHaveCount(0);
    await expect(rsvp.getByText('лише для дорослих', { exact: false })).toBeVisible();
    await page.locator('#rsvp-diet').fill('вегетаріанство');
    await rsvp.getByRole('button', { name: t.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(t.thanks);

    expect(sent).toHaveLength(1);
    const f = sent[0];
    expect(f.get(ENTRY.names)).toBe('[Day · UA · #g001] Тест Один');
    expect(f.get(ENTRY.attending)).toBe('Yes');
    expect(f.get(ENTRY.adults)).toBe('1');
    expect(f.get(ENTRY.kids)).toBe('0');
    expect(f.get(ENTRY.notes)).toBe('вегетаріанство');
  });

  test('g002 · NL · 2 місця → двоє дорослих', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=nl&id=g002&seats=2&guest=Test+Twee');
    const t = T.nl;
    await expect(rsvp.getByRole('heading', { name: t.title })).toBeVisible();
    // Лічильник одразу на 2 (кількість запрошених), більше вибрати не можна
    await expect(rsvp.getByRole('group', { name: 'Totaal aantal volwassenen' })).toContainText('2');
    await expect(rsvp.getByRole('button', { name: t.adultsPlus })).toBeDisabled();
    await page.locator('#rsvp-guest-0').fill('Partner Twee');
    await rsvp.getByRole('button', { name: t.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(t.thanks);

    const f = sent[0];
    expect(f.get(ENTRY.names)).toBe('[Day · NL · #g002] Test Twee, Partner Twee');
    expect(f.get(ENTRY.attending)).toBe('Yes');
    expect(f.get(ENTRY.adults)).toBe('2');
    expect(f.get(ENTRY.kids)).toBe('0');
    expect(f.get(ENTRY.notes)).toBe('None');
  });

  test('g003 · DE · 2 місця + 2 дітей → діти з іменами й віком', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=de&id=g003&seats=2&kids=2&guest=Test+Drei');
    const t = T.de;
    await expect(rsvp.getByRole('heading', { name: t.title })).toBeVisible();
    await expect(rsvp.getByText('Kinder sind bei uns natürlich herzlich willkommen', { exact: false })).toBeVisible();
    await expect(rsvp.getByRole('button', { name: t.adultsPlus })).toBeDisabled();
    await page.locator('#rsvp-guest-0').fill('Partnerin Drei');
    // За замовчуванням уже 2 дитини
    await expect(page.locator('#rsvp-kid-0')).toBeVisible();
    await expect(page.locator('#rsvp-kid-1')).toBeVisible();
    await page.locator('#rsvp-kid-0').fill('Sophie');
    await page.locator('#rsvp-kid-1').fill('Max');
    const ages = rsvp.locator('input[type="number"]');
    await ages.nth(0).fill('5');
    await ages.nth(1).fill('3');
    await rsvp.getByRole('button', { name: t.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(t.thanks);

    const f = sent[0];
    expect(f.get(ENTRY.names)).toBe('[Day · DE · #g003] Test Drei, Partnerin Drei');
    expect(f.get(ENTRY.adults)).toBe('2');
    expect(f.get(ENTRY.kids)).toBe('2');
    expect(f.get(ENTRY.notes)).toContain('Children: Sophie (5), Max (3)');
  });

  test('g004 · EN · вечірній гість, 2 місця', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=en&id=g004&type=party&seats=2&guest=Test+Four');
    const t = T.en;
    await expect(rsvp.getByRole('heading', { name: t.title })).toBeVisible();
    await expect(rsvp.getByRole('button', { name: t.adultsPlus })).toBeDisabled();
    await page.locator('#rsvp-guest-0').fill('Partner Four');
    await rsvp.getByRole('button', { name: t.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(t.thanks);

    const f = sent[0];
    expect(f.get(ENTRY.names)).toBe('[Evening · EN · #g004] Test Four, Partner Four');
    expect(f.get(ENTRY.attending)).toBe('Yes');
    expect(f.get(ENTRY.adults)).toBe('2');
  });

  test('g005 · NL · відмова «Ні» → 0 гостей, без супроводу й дітей', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=nl&id=g005&seats=2&kids=1&guest=Test+Vijf');
    const t = T.nl;
    // Спершу заповнюємо супровід, потім передумуємо — у відповідь він не має потрапити
    await expect(rsvp.getByRole('button', { name: t.adultsPlus })).toBeDisabled();
    await page.locator('#rsvp-guest-0').fill('Niet Meegaan');
    await rsvp.getByRole('button', { name: t.no }).click();
    await expect(page.locator('#rsvp-guest-0')).toHaveCount(0);
    await rsvp.getByRole('button', { name: t.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(t.thanks);
    // Конфеті й кнопка календаря лише для «Так»
    await expect(rsvp.getByRole('button', { name: 'Zet in je agenda' })).toHaveCount(0);

    const f = sent[0];
    expect(f.get(ENTRY.names)).toBe('[Day · NL · #g005] Test Vijf');
    expect(f.get(ENTRY.attending)).toBe('No');
    expect(f.get(ENTRY.adults)).toBe('0');
    expect(f.get(ENTRY.kids)).toBe('0');
  });
});

test.describe('Крайові випадки', () => {
  test('без параметрів: імʼя обовʼязкове, форма не надсилається порожньою', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=en');
    await rsvp.getByRole('button', { name: T.en.send }).click();
    await page.waitForTimeout(300);
    expect(sent).toHaveLength(0);
    const valid = await page.locator('#rsvp-name').evaluate((el) => el.checkValidity());
    expect(valid).toBe(false);
  });

  test('неправильний id не потрапляє у відповідь', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=en&id=<script>&guest=Eve');
    await rsvp.getByRole('button', { name: T.en.send }).click();
    await expect(rsvp.getByRole('status')).toBeVisible();
    expect(sent[0].get(ENTRY.names)).toBe('[Day · EN] Eve');
  });

  test('гість може взяти менше дітей, ніж запрошено', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=en&kids=2&guest=Kim');
    await page.locator('#rsvp-kid-0').fill('Lia');
    await rsvp.locator('input[type="number"]').first().fill('4');
    await rsvp.getByRole('button', { name: T.en.kidsMinus }).click();
    await rsvp.getByRole('button', { name: T.en.send }).click();
    await expect(rsvp.getByRole('status')).toBeVisible();
    expect(sent[0].get(ENTRY.kids)).toBe('1');
    expect(sent[0].get(ENTRY.notes)).toBe('Children: Lia (4)');
  });

  test('пара: лічильник одразу на 2, гість може зменшити до 1', async ({ page }) => {
    const sent = await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=en&id=g010&seats=2&guest=Solo');
    // Поле для другої особи вже є і обовʼязкове: порожнім форма не піде
    await expect(page.locator('#rsvp-guest-0')).toBeVisible();
    await rsvp.getByRole('button', { name: T.en.send }).click();
    await page.waitForTimeout(300);
    expect(sent).toHaveLength(0);
    // Приходить сам: «–» прибирає другу особу
    await rsvp.getByRole('button', { name: 'Fewer adults' }).click();
    await expect(page.locator('#rsvp-guest-0')).toHaveCount(0);
    await rsvp.getByRole('button', { name: T.en.send }).click();
    await expect(rsvp.getByRole('status')).toBeVisible();
    expect(sent[0].get(ENTRY.names)).toBe('[Day · EN · #g010] Solo');
    expect(sent[0].get(ENTRY.adults)).toBe('1');
  });

  test('немає інтернету → повідомлення про помилку, форма лишається', async ({ page }) => {
    await captureForm(page, { fail: true });
    const rsvp = await openRsvp(page, 'lang=en&guest=Offline');
    await rsvp.getByRole('button', { name: T.en.send }).click();
    await expect(rsvp.getByText("Your reply couldn't be sent", { exact: false })).toBeVisible();
    await expect(page.locator('#rsvp-name')).toHaveValue('Offline');
  });

  test('після дедлайну форма закрита', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-06-02T10:00:00'));
    await captureForm(page);
    const rsvp = await openRsvp(page, 'lang=en&guest=Late');
    await expect(rsvp.getByText('RSVPs are now closed')).toBeVisible();
    await expect(page.locator('#rsvp-name')).toHaveCount(0);
  });
});

test.describe('Повторні відповіді', () => {
  test('гість повертається: бачить свою відповідь і може її змінити', async ({ page }) => {
    const sent = await captureForm(page);
    let rsvp = await openRsvp(page, 'lang=ua&id=g003&seats=2&guest=Тест+Три');
    await expect(rsvp.getByRole('button', { name: T.ua.adultsPlus })).toBeDisabled();
    await page.locator('#rsvp-guest-0').fill('Друга Особа');
    await page.locator('#rsvp-diet').fill('без глютену');
    await rsvp.getByRole('button', { name: T.ua.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(T.ua.thanks);
    expect(sent[0].get(ENTRY.names)).toBe('[Day · UA · #g003] Тест Три, Друга Особа');

    // Повертається пізніше з того самого посилання: замість порожньої форми — його відповідь
    rsvp = await openRsvp(page, 'lang=ua&id=g003&seats=2&guest=Тест+Три');
    await expect(rsvp.getByRole('heading', { name: 'Ви вже відповіли' })).toBeVisible();
    await expect(rsvp).toContainText('Тест Три, Друга Особа');
    await expect(rsvp).toContainText('Дорослих: 2');
    await expect(rsvp).toContainText('без глютену');
    await expect(page.locator('#rsvp-name')).toHaveCount(0);

    // Змінює відповідь: форма відкривається з попередніми даними
    await rsvp.getByRole('button', { name: 'Змінити відповідь' }).click();
    await expect(page.locator('#rsvp-guest-0')).toHaveValue('Друга Особа');
    await expect(page.locator('#rsvp-diet')).toHaveValue('без глютену');
    await page.locator('#rsvp-diet').fill('без глютену, алергія на горіхи');
    await rsvp.getByRole('button', { name: T.ua.send }).click();
    await expect(rsvp.getByRole('status')).toContainText('Вашу відповідь оновлено');

    expect(sent).toHaveLength(2);
    expect(sent[1].get(ENTRY.names)).toBe('[Day · UA · update · #g003] Тест Три, Друга Особа');
    expect(sent[1].get(ENTRY.adults)).toBe('2');
    expect(sent[1].get(ENTRY.notes)).toBe('без глютену, алергія на горіхи');
  });

  test('зміна з «Так» на «Ні»', async ({ page }) => {
    const sent = await captureForm(page);
    let rsvp = await openRsvp(page, 'lang=nl&id=g005&guest=Test+Vijf');
    await rsvp.getByRole('button', { name: T.nl.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(T.nl.thanks);

    rsvp = await openRsvp(page, 'lang=nl&id=g005&guest=Test+Vijf');
    await rsvp.getByRole('button', { name: 'Reactie aanpassen' }).click();
    await rsvp.getByRole('button', { name: T.nl.no }).click();
    await rsvp.getByRole('button', { name: T.nl.send }).click();
    await expect(rsvp.getByRole('status')).toContainText('Je reactie is bijgewerkt');
    expect(sent[1].get(ENTRY.names)).toBe('[Day · NL · update · #g005] Test Vijf');
    expect(sent[1].get(ENTRY.attending)).toBe('No');
    expect(sent[1].get(ENTRY.adults)).toBe('0');
  });

  test('інший гість на тому самому пристрої бачить звичайну форму', async ({ page }) => {
    await captureForm(page);
    let rsvp = await openRsvp(page, 'lang=en&id=g004&guest=Test+Four');
    await rsvp.getByRole('button', { name: T.en.send }).click();
    await expect(rsvp.getByRole('status')).toContainText(T.en.thanks);
    rsvp = await openRsvp(page, 'lang=en&id=g099&guest=Someone+Else');
    await expect(page.locator('#rsvp-name')).toHaveValue('Someone Else');
  });
});
