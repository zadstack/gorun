(() => {
  'use strict';

  const seen = new Set();
  const endpoint = '/admin/x/browser-diagnostics';

  function bundledAsset(value) {
    if (!value) return '';
    try {
      const url = new URL(value, location.href);
      const prefix = '/static/admin/';
      return url.origin === location.origin && url.pathname.startsWith(prefix)
        ? url.pathname.slice(prefix.length)
        : '';
    } catch {
      return '';
    }
  }

  function report(kind, asset = '', line = 0, column = 0, status = 0) {
    const csrf = document.querySelector('meta[name=csrf-token]')?.content;
    if (!csrf || seen.size >= 12) return;
    const page = location.pathname;
    const key = JSON.stringify([page, kind, asset, line, column, status]);
    if (seen.has(key)) return;
    seen.add(key);
    // Error messages, stacks, inputs, query strings and response bodies can
    // contain secrets. The server receives only a classified event.
    fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      body: JSON.stringify({
        kind, page, asset, line, column, status,
        page_request_id: document.querySelector('meta[name=admin-request-id]')?.content || '',
      }),
      keepalive: true,
    }).catch(() => {});
  }

  window.addEventListener('error', event => {
    if (event instanceof ErrorEvent) {
      report('script', bundledAsset(event.filename), event.lineno, event.colno);
    } else if (event.target instanceof HTMLScriptElement || event.target instanceof HTMLLinkElement) {
      const asset = bundledAsset(event.target.src || event.target.href);
      if (asset) report('asset', asset);
    }
  }, true);
  window.addEventListener('unhandledrejection', () => report('promise'));

  document.addEventListener('htmx:responseError', event => {
    const status = event.detail?.xhr?.status;
    if (status >= 500) report('htmx', '', 0, 0, status);
  });
  for (const eventType of ['htmx:sendError', 'htmx:timeout', 'htmx:swapError']) {
    document.addEventListener(eventType, () => report('htmx'));
  }
})();
