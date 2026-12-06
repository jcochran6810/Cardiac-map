import { expect, test, type Page } from '@playwright/test';

/**
 * The full-body platform on every screen size: the body atlas opens first, the heart still opens CardioSim,
 * a built module, an article, a lab test and a tool open from their own addresses, links navigate, and nothing
 * spills sideways or reports an error.
 */

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => {
    try {
      localStorage.setItem('cardiosim.welcomed', '1');
      localStorage.setItem('cardiosim.hint.ecg-leads', '1');
    } catch { /* storage unavailable */ }
  });
});

test.afterEach(() => {
  expect(errors, 'errors reported by the page').toEqual([]);
});

async function noSidewaysScroll(page: Page, where: string) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra, `${where}: the page scrolls sideways by ${extra}px`).toBeLessThanOrEqual(1);
}

test('the body atlas is the first screen and lists every system and specialty', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Explore the human body' })).toBeVisible();
  const labels = page.getByRole('navigation', { name: 'Body systems' }).getByRole('link');
  await expect(labels).toHaveCount(12);
  await noSidewaysScroll(page, 'body atlas');
  await page.getByRole('tab', { name: 'Systems list' }).click();
  await expect(page.getByRole('link', { name: /Respiratory \/ Pulmonology/ })).toBeVisible();
  await page.getByRole('tab', { name: 'Specialties' }).click();
  await expect(page.getByRole('link', { name: /^Pulmonology/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Emergency medicine/ })).toBeVisible();
  await noSidewaysScroll(page, 'specialties');
});

test('the heart opens CardioSim, and Body comes back to the atlas', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Systems list' }).click();
  await page.getByRole('link', { name: /Cardiology \/ Cardiovascular/ }).click();
  await expect(page.getByRole('button', { name: /Learn step by step/ })).toBeVisible();
  await page.getByRole('button', { name: /The whole body/ }).click();
  await expect(page.getByRole('heading', { name: 'Explore the human body' })).toBeVisible();
});

test('a new body-system module opens with its courses, and a condition shows its own flowchart', async ({ page }) => {
  await page.goto('/?system=nervous', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Neurology / Nervous' })).toBeVisible();
  await expect(page.getByText(/This module is not built yet/)).toHaveCount(0);
  await expect(page.getByRole('tab', { name: /Courses/ })).toBeVisible();
  await noSidewaysScroll(page, 'nervous module');
  await page.goto('/?go=node/cond.ischemic-stroke', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Ischemic stroke', level: 2 })).toBeVisible();
  await expect(page.getByText(/Draft for education/).first()).toBeVisible();
  await page.getByRole('button', { name: /Multisystem effects/ }).first().click();
  await expect(page.locator('#multisystem-effects svg').first()).toBeVisible();
  await noSidewaysScroll(page, 'nervous condition');
});

test('the Male / Female switch changes the body, says what it lacks, and is remembered', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const group = page.getByRole('group', { name: 'Which body to show' });
  test.skip(!(await group.isVisible().catch(() => false)) && !(await group.waitFor({ timeout: 8000 }).then(() => true).catch(() => false)),
    'no WebGL in this browser: the atlas shows the systems list instead');
  const male = group.getByRole('button', { name: 'Male', exact: true });
  const female = group.getByRole('button', { name: 'Female', exact: true });
  await expect(male).toHaveAttribute('aria-pressed', 'true');
  await female.click();
  await expect(female).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('img', { name: /3D model of the female human body/ })).toBeAttached();
  await expect(page.getByText(/Visible Human Female/).first()).toBeAttached();
  await expect(page.getByRole('navigation', { name: 'Body systems' }).getByRole('link')).toHaveCount(12);
  await noSidewaysScroll(page, 'female body');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('group', { name: 'Which body to show' }).getByRole('button', { name: 'Female', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('the respiratory module: home, library, an article, its links and its flowchart', async ({ page }) => {
  await page.goto('/?system=respiratory', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Respiratory / Pulmonology' })).toBeVisible();
  await expect(page.getByRole('tab', { name: /Courses/ })).toBeVisible();
  await noSidewaysScroll(page, 'module home');
  await page.getByRole('tab', { name: /Library/ }).click();
  await page.getByRole('link', { name: /^Obstructive disease Asthma/ }).click();
  await expect(page.getByRole('heading', { name: 'Asthma', level: 2 })).toBeVisible();
  await expect(page.getByText(/Draft for education/).first()).toBeVisible();
  await noSidewaysScroll(page, 'article');
  // an inline link opens another canonical page, and Back returns
  const first = page.locator('article section a[href*="go=node/"]').first();
  const href = await first.getAttribute('href');
  expect(href).toBeTruthy();
  await first.click();
  await expect(page.getByRole('heading', { name: 'Asthma', level: 2 })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Asthma', level: 2 })).toBeVisible();
  // the multisystem flowchart opens in place
  await page.getByRole('button', { name: /Multisystem effects/ }).first().click();
  await expect(page.locator('#multisystem-effects svg').first()).toBeVisible();
  await noSidewaysScroll(page, 'flowchart');
});

test('deep links: a lab test, the Lab Explorer, a tool and an unknown page', async ({ page }) => {
  await page.goto('/?go=node/lab.potassium', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Potassium/ }).first()).toBeVisible();
  await noSidewaysScroll(page, 'lab test');
  await page.goto('/?go=labs', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('searchbox').first()).toBeVisible();
  await noSidewaysScroll(page, 'lab explorer');
  await page.goto('/?go=tool/tool.abg-trainer', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Blood-gas trainer' }).first()).toBeVisible();
  await noSidewaysScroll(page, 'blood-gas trainer');
  await page.goto('/?go=node/cond.does-not-exist', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'This page does not exist' })).toBeVisible();
});

test('a CardioSim condition shows its multisystem flowchart and links across the body', async ({ page }) => {
  await page.goto('/?go=node/hyperkalemia', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: /Multisystem effects/ }).first()).toBeVisible();
  await expect(page.getByText(/Across the body/).first()).toBeVisible();
});

test('search finds pages across modules', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const box = page.getByRole('combobox', { name: /Search the whole platform/ });
  const first = page.getByRole('listbox').getByRole('option').first();
  // typing before the page is interactive (or before the library has loaded) shows nothing: type again until it answers
  await expect(async () => {
    await box.fill('');
    await box.fill('troponin');
    await expect(first).toContainText(/troponin/i, { timeout: 3000 });
  }).toPass({ timeout: 60_000 });
  await first.click();
  await expect(page.getByRole('heading', { name: /Troponin/i }).first()).toBeVisible();
});
