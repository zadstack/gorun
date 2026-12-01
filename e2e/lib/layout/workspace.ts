import type { Page } from '@playwright/test';

// Probe rendered controls and native disclosures without submitting forms.
export async function inspectWorkspace(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const main = document.querySelector('main#main');
    const shell = document.querySelectorAll('.admin-topbar, #admin-sidebar, .workspace-tools-rail');
    if (!main) return ['missing admin workspace'];
    const failures = new Set<string>();
    const visited = new Set<HTMLElement>();
    const controls = 'button, [role=button], summary, select, input:not([type=hidden]), textarea, a[href], [role=tab]';

    function inspect(region: Element) {
      if (root.scrollWidth > root.clientWidth + 2) failures.add('document overflows horizontally');
      if (main!.scrollWidth > main!.clientWidth + 2) failures.add('workspace overflows horizontally');
      for (const control of region.querySelectorAll<HTMLElement>(controls)) {
        if (visited.has(control) || !control.checkVisibility({ visibilityProperty: true, opacityProperty: true }) ||
            control.closest('[inert], [aria-hidden=true], [x-cloak], .sr-only') ||
            control.matches(':disabled, [aria-disabled=true]')) continue;
        visited.add(control);
        const name = control.id || control.getAttribute('aria-label') ||
          control.getAttribute('name') || control.textContent?.trim().slice(0, 65) || control.tagName;
        control.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        const boxes = [...control.getClientRects()].filter(box => box.width > 0 && box.height > 0);
        const inViewport = boxes.filter(box => box.left >= -2 && box.right <= root.clientWidth + 2 &&
          box.top >= -2 && box.bottom <= innerHeight + 2);
        const hits = inViewport.map(box => document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
        if (!hits.some(target => control.contains(target))) {
          const target = hits.find(Boolean);
          const blockedBy = target && [target.tagName, target.id, target.getAttribute('class')].filter(Boolean).join(' ');
          failures.add(`unreachable ${name} (${inViewport.length ? blockedBy : 'outside viewport'})`);
        }
      }
    }

    function inspectDisclosures(region: Element) {
      for (const detail of region.querySelectorAll<HTMLDetailsElement>('details:not([open])')) {
        if (!detail.checkVisibility({ visibilityProperty: true })) continue;
        detail.open = true;
        inspect(detail);
        inspectDisclosures(detail);
        detail.open = false;
      }
    }

    inspect(main);
    inspectDisclosures(main);
    for (const region of shell) {
      inspect(region);
      inspectDisclosures(region);
    }
    return [...failures];
  });
}
