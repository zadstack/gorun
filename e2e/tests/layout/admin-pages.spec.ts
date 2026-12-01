import { expect, test } from '@playwright/test';
import { adminRoutes } from '../../lib/layout/admin-routes.ts';
import { inspectWorkspace } from '../../lib/layout/workspace.ts';

for (const path of adminRoutes) {
  test(`admin layout ${path}`, async ({ page }, info) => {
    const browserErrors = new Set<string>();
    page.on('pageerror', error => browserErrors.add(error.name));
    page.on('response', response => {
      if (response.status() >= 500 && new URL(response.url()).origin === new URL(page.url()).origin) {
        const requestID = response.headers()['x-request-id'] || 'unavailable';
        browserErrors.add(`HTTP ${response.status()} ${response.request().method()} ${new URL(response.url()).pathname} (${requestID})`);
      }
    });
    for (const [width, height] of [[320, 640], [820, 700], [1440, 900]]) {
      await test.step(`${width}x${height}`, async () => {
        await page.setViewportSize({ width, height });
        const response = await page.goto(path).catch(() => null);
        const status = response?.status();
        const workspaceVisible = await page.locator('body.admin-workspace main#main').isVisible();
        const failures = status !== 200 ? [`page status ${status ?? 'navigation failed'}`]
          : workspaceVisible ? await inspectWorkspace(page) : ['missing admin workspace'];
        if (workspaceVisible && width === 1440) {
          const links = await page.locator('#admin-sidebar [data-navigation-section] a, .admin-section-pages a, .workspace-tool-directory a, .integrations-overview a').evaluateAll(nodes => (
            nodes.map(node => new URL((node as HTMLAnchorElement).href))
              .filter(url => url.origin === location.origin && url.pathname.startsWith('/admin/'))
              .map(url => url.pathname)
          ));
          const known = new Set<string>(adminRoutes);
          for (const link of new Set(links)) {
            // Content types created by feature tests have their own fixtures.
            if (!known.has(link) && !/^\/admin\/content\/[^/]+$/.test(link)) failures.push(`navigation route without layout coverage ${link}`);
          }
        }
        if (failures.length || browserErrors.size) {
          await info.attach(`page-${width}`, {
            body: JSON.stringify({ path, width, height, status, requestID: response?.headers()['x-request-id'], failures, errors: [...browserErrors] }, null, 2),
            contentType: 'application/json',
          });
        }
        expect.soft(failures, `${path} at ${width}px`).toEqual([]);
        expect.soft([...browserErrors], `${path} browser errors`).toEqual([]);
      });
    }
  });
}
