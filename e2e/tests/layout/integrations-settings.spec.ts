import { expect, test } from '@playwright/test';
import { inspectWorkspace } from '../../lib/layout/workspace.ts';

test('service panels start open and paired fields fit the available width', async ({ page }) => {
  for (const width of [320, 820, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/admin/settings/integrations');

    const panels = page.locator('.integrations .settings-accordion > details');
    await expect(panels).toHaveCount(6);
    await expect(page.locator('.integrations-automation')).toHaveJSProperty('open', false);
    await expect(page.locator('.integrations .settings-accordion > details[open]')).toHaveCount(5);

    await page.locator('#integrations-mail .integrations-editor > summary').click();
    await page.locator('#im-provider').selectOption('smtp');
    for (const [first, second] of [
      ['#cf-token', '#cf-account'],
      ['#storage-bind [name=endpoint]', '#storage-bind [name=name]'],
      ['#integrations-mail [name=username]', '#integrations-mail [name=password]'],
    ]) {
      const start = await page.locator(first).boundingBox();
      const end = await page.locator(second).boundingBox();
      expect(start).toBeTruthy();
      expect(end).toBeTruthy();
      if (width === 1440) expect(start!.y).toBeCloseTo(end!.y, 0);
      if (width === 320) expect(start!.y).toBeLessThan(end!.y);
    }

    expect(await inspectWorkspace(page), `integrations at ${width}px`).toEqual([]);
  }
});

test('general site fields fit their own settings page', async ({ page }) => {
  await page.goto('/admin/settings/general');
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const grid = page.locator('.settings-fields-pair').first();
    const geometry = await grid.evaluate(element => {
      const title = element.querySelector('#s-title')!.getBoundingClientRect();
      const tagline = element.querySelector('#s-tagline')!.getBoundingClientRect();
      return {
        grid: element.getBoundingClientRect().width,
        title: title.width,
        tagline: tagline.width,
        sameRow: Math.abs(title.top - tagline.top) < 2,
      };
    });
    if (width === 1440) {
      expect(geometry.sameRow).toBe(true);
      expect(geometry.grid - geometry.title - geometry.tagline).toBeLessThanOrEqual(12);
    } else {
      expect(geometry.sameRow).toBe(false);
      expect(geometry.title).toBeCloseTo(geometry.grid, 0);
      expect(geometry.tagline).toBeCloseTo(geometry.grid, 0);
    }
  }
});

test('storage probe updates its lamp in place and keeps draft inputs and open sections', async ({ page }) => {
  await page.goto('/admin/settings/integrations');
  const draft = page.locator('#cf-token');
  await draft.fill('unsaved-local-draft');
  await page.locator('#integrations-mail > summary').click();

  const probe = page.locator('form[action$="/storage/media/probe"] button');
  const lamp = page.locator('[data-live-region="storage-check-media"] .settings-lamp');
  await expect(lamp).toHaveAttribute('data-state', 'configured');
  await probe.click();
  const confirm = page.getByRole('dialog').filter({ visible: true });
  const requested = page.waitForRequest(request => request.url().endsWith('/storage/media/probe') && request.method() === 'POST');
  await confirm.locator('button').last().click();
  expect((await requested).resourceType()).toBe('fetch');

  await expect(lamp).toHaveAttribute('data-state', 'passed', { timeout: 30_000 });
  await expect(draft).toHaveValue('unsaved-local-draft');
  await expect(page.locator('#integrations-mail')).toHaveJSProperty('open', false);

  const refreshed = page.waitForResponse(response => response.request().resourceType() === 'fetch' &&
    new URL(response.url()).pathname === '/admin/settings/integrations');
  await page.locator('[data-refresh-integration-status]').click();
  expect((await refreshed).ok()).toBe(true);
  await expect(draft).toHaveValue('unsaved-local-draft');
});
