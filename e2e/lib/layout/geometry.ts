import { expect, type Locator, type Page } from '@playwright/test';

export async function expectRegionToFitPage(page: Page, region: Locator): Promise<void> {
  const viewport = await page.evaluate(() => {
    const root = document.documentElement;
    return { width: root.clientWidth, contentWidth: root.scrollWidth };
  });
  expect(viewport.contentWidth).toBeLessThanOrEqual(viewport.width + 1);

  const width = await region.evaluate(el => {
    const { left, right } = el.getBoundingClientRect();
    return { left, right, width: el.clientWidth, contentWidth: el.scrollWidth };
  });
  expect(width.left).toBeGreaterThanOrEqual(-1);
  expect(width.right).toBeLessThanOrEqual(viewport.width + 1);
  expect(width.contentWidth).toBeLessThanOrEqual(width.width + 1);
}

export async function expectControlReachable(control: Locator): Promise<void> {
  await control.scrollIntoViewIfNeeded();
  await expect(control).toBeInViewport({ ratio: 1 });
  expect(await control.evaluate(el => {
    const box = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  })).toBe(true);
}
