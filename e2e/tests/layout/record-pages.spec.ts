import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { csrf, db } from '../../lib/helpers.ts';
import { inspectWorkspace } from '../../lib/layout/workspace.ts';

for (const type of ['page', 'post']) {
  test(`existing ${type} editor keeps its actions reachable`, async ({ page }) => {
    await page.goto('/admin');
    const headers = { 'X-CSRF-Token': await csrf(page) };
    const created = await page.request.post('/api/v1/content', {
      headers,
      data: { type, title: 'Layout regression ' + randomUUID(), status: 'draft', locale: 'ar' },
    });
    expect(created.status()).toBe(201);
    const { data } = await created.json();
    try {
      for (const width of [320, 820, 1440]) {
        await page.setViewportSize({ width, height: 720 });
        const response = await page.goto(`/admin/content/${type}/${data.id}`);
        expect(response?.status()).toBe(200);
        await expect(page.locator('[data-content-editor]')).toBeVisible();
        expect(await inspectWorkspace(page), `${type} at ${width}px`).toEqual([]);
      }
    } finally {
      await page.request.delete(`/api/v1/content/${data.id}`, { headers });
    }
  });
}

test('existing account, role and content type forms stay reachable', async ({ page }) => {
  await page.goto('/admin/users');
  const account = page.locator('main a[href^="/admin/users/"]:not([href$="/new"])').first();
  const accountPath = await account.getAttribute('href');
  expect(accountPath).toBeTruthy();
  for (const path of [accountPath!, '/admin/roles/editor', '/admin/types/post']) {
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 720 });
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      expect(await inspectWorkspace(page), `${path} at ${width}px`).toEqual([]);
    }
  }
});

test('audit pagination stays above the floating agent shortcut on a phone', async ({ page }) => {
  const database = db();
  const action = 'layout.audit.' + randomUUID().slice(0, 8);
  try {
    const now = new Date().toISOString();
    const insert = database.prepare("INSERT INTO audit_log (id,at,actor_kind,action) VALUES (?,?,'system',?)");
    for (let entry = 0; entry < 55; entry++) insert.run(randomUUID(), now, action);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`/admin/agents/audit?action=${action}`);
    await expect(page.locator('main a[href*="page=2"]')).toBeVisible();
    expect(await inspectWorkspace(page)).toEqual([]);
  } finally {
    database.prepare('DELETE FROM audit_log WHERE action = ?').run(action);
    database.close();
  }
});

test('mobile navigation keeps its controls reachable with the sidebar open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/admin/commerce/products');
  const toggle = page.locator('[data-sidebar-toggle]');
  const sidebar = page.locator('#admin-sidebar');

  await toggle.click();
  await expect(sidebar).toBeVisible();
  await expect.poll(() => sidebar.evaluate(element => {
    const { left, right } = element.getBoundingClientRect();
    return Math.min(Math.abs(left), Math.abs(right - innerWidth));
  })).toBeLessThan(1);
  expect(await inspectWorkspace(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(sidebar).toBeHidden();
  await expect(toggle).toBeFocused();
});
