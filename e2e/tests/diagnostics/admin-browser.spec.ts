import { expect, test } from '@playwright/test';

test('browser errors report only safe metadata and appear in Diagnostics', async ({ page }) => {
  await page.goto('/admin/users/new');
  const posted = page.waitForRequest(request => new URL(request.url()).pathname === '/admin/x/browser-diagnostics');
  const accepted = page.waitForResponse(response => new URL(response.url()).pathname === '/admin/x/browser-diagnostics');
  await page.evaluate(() => {
    window.dispatchEvent(new ErrorEvent('error', {
      message: 'private-example-token',
      filename: location.origin + '/static/admin/admin.js?private-query',
      lineno: 42,
      colno: 3,
    }));
  });
  const request = await posted;
  expect(request.postDataJSON()).toMatchObject({
    kind: 'script',
    page: '/admin/users/new',
    asset: 'admin.js',
    line: 42,
    column: 3,
  });
  expect(request.postDataJSON().page_request_id).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
  expect(request.postData()).not.toContain('private-');
  expect((await accepted).status()).toBe(204);

  await expect.poll(async () => {
    await page.goto('/admin/system/errors?category=browser');
    return page.locator('tr').filter({ hasText: 'browser' }).count();
  }, { timeout: 10000 }).toBeGreaterThan(0);
});
