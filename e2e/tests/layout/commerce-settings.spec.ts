import { expect, test } from '@playwright/test';
import { setLocale } from '../../lib/helpers.ts';
import { expectControlReachable, expectRegionToFitPage } from '../../lib/layout/geometry.ts';

test('commerce settings fills its workspace and keeps each action reachable', async ({ page }) => {
  const path = '/admin/commerce/settings';
  await page.goto(path);
  for (const locale of ['ar', 'en'] as const) {
    await setLocale(page, locale);
    for (const width of [320, 390, 768, 820, 1440, 1600]) {
      await test.step(`${locale} / ${width}px`, async () => {
        await page.setViewportSize({ width, height: 600 });
        const workspace = page.locator('.admin-commerce-settings');
        const status = workspace.locator('#mode-status');
        const form = workspace.locator(`form[action="${path}"]`);
        for (const region of [workspace, status, form]) {
          await expectRegionToFitPage(page, region);
        }

        const workspaceBox = await workspace.boundingBox();
        for (const panel of [status, form]) {
          const panelBox = await panel.boundingBox();
          expect(Math.abs(panelBox!.width - workspaceBox!.width)).toBeLessThanOrEqual(1);
        }

        const testKey = form.locator('#c-test-key');
        const liveKey = form.locator('#c-stripe');
        const [testBox, liveBox] = await Promise.all([testKey.boundingBox(), liveKey.boundingBox()]);
        if (width >= 1440) {
          expect(Math.abs(testBox!.y - liveBox!.y)).toBeLessThanOrEqual(1);
          expect(Math.abs(testBox!.x - liveBox!.x)).toBeGreaterThan(100);
        } else if (width < 390) {
          expect(testBox!.y).toBeGreaterThan(liveBox!.y);
        }
        for (const control of [
          form.locator('#c-mode'), liveKey, testKey, form.locator('button[type=submit]'),
          workspace.locator('form[action$="/test-event"] button'),
        ]) {
          await expectControlReachable(control);
        }
      });
    }
  }
});
