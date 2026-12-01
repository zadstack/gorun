// Integrations hub: client-side search and filters for the discovered
// resource tables, binding helpers and bounded saved-snapshot polling.
// Provider requests are initiated only by explicit form posts.
(function () {
  'use strict';
  function norm(s) { return (s || '').toLowerCase(); }
  function initTables() { document.querySelectorAll('[data-resource-table]').forEach(function (section) {
    if (section.dataset.initialized) return;
    section.dataset.initialized = 'true';
    var search = section.querySelector('[data-resource-search]');
    var filter = section.querySelector('[data-resource-filter]');
    var count = section.querySelector('[data-resource-count]');
    var rows = Array.prototype.slice.call(section.querySelectorAll('tbody tr[data-search]'));
    var empty = section.querySelector('[data-resource-empty]');
    function apply() {
      var q = norm(search && search.value).trim();
      var f = filter ? filter.value : '';
      var shown = 0;
      rows.forEach(function (row) {
        var ok = !q || norm(row.getAttribute('data-search')).indexOf(q) !== -1;
        if (ok && f === 'bound') ok = row.getAttribute('data-bound') === 'bound';
        if (ok && f === 'candidate') ok = row.getAttribute('data-bound') !== 'bound';
        if (ok && f === 'identified') ok = row.getAttribute('data-identity') === 'passed';
        row.hidden = !ok;
        if (ok) shown++;
      });
      if (count) count.textContent = String(shown);
      if (empty) empty.hidden = shown !== 0;
    }
    if (search) search.addEventListener('input', apply);
    if (filter) filter.addEventListener('change', apply);
    apply();
  }); }
  initTables();

  var bind = document.getElementById('storage-bind');
  if (bind) {
    var r2 = bind.querySelector('[data-source-r2]');
    var s3 = bind.querySelector('[data-source-s3]');
    var s3Only = bind.querySelector('[data-s3-only]');
    var purposes = bind.querySelectorAll('[data-purpose]');
    var confirmBoth = bind.querySelector('[data-confirm-both]');
    function source() {
      var useS3 = !r2 || !r2.checked;
      if (s3Only) s3Only.hidden = !useS3;
    }
    function both() {
      var checked = Array.prototype.filter.call(purposes, function (p) { return p.checked; }).length;
      if (confirmBoth) confirmBoth.hidden = checked < 2;
    }
    [r2, s3].forEach(function (el) { if (el) el.addEventListener('change', source); });
    Array.prototype.forEach.call(purposes, function (p) { p.addEventListener('change', both); });
    source();
    both();
    document.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-use-bucket]');
      if (!btn || btn.disabled) return;
      if (r2 && !r2.disabled) r2.checked = true;
      source();
      var bucket = bind.querySelector('[name=bucket]');
      if (bucket) bucket.value = btn.getAttribute('data-use-bucket');
      var name = bind.querySelector('[name=name]');
      if (name && !name.value) name.value = btn.getAttribute('data-use-bucket');
      bind.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      var key = bind.querySelector('[name=access_key]');
      if (key) key.focus({ preventScroll: true });
    });
  }

  var hub = document.querySelector('[data-integrations-live]');
  if (!hub || !window.fetch || !window.AbortController) return;
  var message = hub.querySelector('[data-live-message]');
  var refreshButton = hub.querySelector('[data-refresh-integration-status]');
  var timer, controller, actionBusy = false, failures = 0, requests = 0, stopped = false;
  var MAX_REQUESTS = 90, MAX_FAILURES = 5, POLL_MS = 2000;
  function pending() { return !!hub.querySelector('[data-refresh-pending="true"]'); }
  function available() { return !document.hidden && navigator.onLine !== false && hub.isConnected; }
  function notify(text) {
    if (!message) return;
    message.hidden = !text;
    message.textContent = text;
  }
  function say(key) {
    notify(key && message ? message.dataset[key] : '');
  }
  function schedule(delay) {
    window.clearTimeout(timer);
    if (!stopped && !actionBusy && available() && pending()) timer = window.setTimeout(poll, delay);
  }
  function snapshot(html) {
    var parsed = new DOMParser().parseFromString(html, 'text/html');
    var next = parsed.querySelector('[data-integrations-live]');
    if (!next) throw new Error('Invalid snapshot');
    return { hub: next, flash: parsed.querySelector('#admin-page .admin-flash') };
  }
  function patch(next, mailTest) {
    // Reflect failures without replacing any unfinished configuration fields.
    hub.querySelectorAll('[data-section-fieldset]').forEach(function (fieldset) {
      var fresh = next.querySelector('[data-section-fieldset="' + fieldset.dataset.sectionFieldset + '"]');
      fieldset.disabled = !fresh || fresh.disabled;
    });
    hub.querySelectorAll('[data-live-region]').forEach(function (current) {
      if (current.dataset.liveRegion === 'mail-test' && !mailTest) return;
      var fresh = next.querySelector('[data-live-region="' + current.dataset.liveRegion + '"]');
      if (!fresh) { current.remove(); return; }
      if (current.matches('.integration-live-status, .integrations-overview-totals, [data-live-region^="storage-check-"]')) {
        if (current.innerHTML !== fresh.innerHTML) current.replaceChildren(...fresh.childNodes);
        if (fresh.hasAttribute('data-refresh-pending')) current.dataset.refreshPending = fresh.dataset.refreshPending;
        return;
      }
      // Keep filter choices, unfinished identity forms and keyboard position.
      var active = document.activeElement, activeKey = '';
      var sameRevision = current.dataset.configRevision === fresh.dataset.configRevision;
      function controlKey(control) {
        var form = control.closest('form');
        return (form ? form.getAttribute('action') : '') + ':' +
          (control.name || control.getAttribute('data-resource-filter') !== null && 'resource-filter' || '');
      }
      var oldControls = current.querySelectorAll('input, select, textarea');
      var newControls = fresh.querySelectorAll('input, select, textarea');
      var saved = new Map();
      oldControls.forEach(function (old) {
        var key = controlKey(old);
        if (old === active) activeKey = key;
        if (old.name !== '_csrf') saved.set(key, old);
      });
      newControls.forEach(function (replacement) {
        var old = saved.get(controlKey(replacement));
        if (!old || old.name === '_csrf' || old.type !== replacement.type) return;
        // Draft identity credentials belong to the exact account/token revision.
        if (!sameRevision && replacement.closest('form[method="post"]')) return;
        if (replacement.tagName === 'SELECT' && !Array.from(replacement.options).some(function (option) { return option.value === old.value; })) return;
        replacement.value = old.value;
        if (old.type === 'checkbox' || old.type === 'radio') replacement.checked = old.checked;
      });
      var oldDetails = new Map();
      current.querySelectorAll('details').forEach(function (detail) {
        var form = detail.querySelector('form');
        if (form) oldDetails.set(form.getAttribute('action'), detail.open);
      });
      fresh.querySelectorAll('details').forEach(function (detail) {
        var form = detail.querySelector('form');
        if (form && sameRevision) detail.open = oldDetails.get(form.getAttribute('action')) === true;
      });
      // Skip byte-identical results to avoid unnecessary layout and focus work.
      if (sameRevision && current.innerHTML === fresh.innerHTML && current.dataset.refreshPending === fresh.dataset.refreshPending) return;
      if (current.matches('details')) fresh.open = current.open;
      current.replaceWith(fresh);
      if (window.lucide) window.lucide.createIcons();
      if (activeKey) newControls.forEach(function (control) { if (controlKey(control) === activeKey) control.focus({ preventScroll: true }); });
    });
    initTables();
  }
  async function poll(manual) {
    if (!available() || actionBusy || controller || (!manual && (!pending() || stopped))) return;
    if (manual) {
      requests = 0;
      failures = 0;
      stopped = false;
      refreshButton.disabled = true;
    }
    if (requests >= MAX_REQUESTS) { stopped = true; say('failed'); return; }
    requests++;
    controller = new AbortController();
    var timeout = window.setTimeout(function () { if (controller) controller.abort(); }, 10000);
    try {
      var response = await fetch('/admin/settings/integrations' + window.location.search, {
        headers: { 'HX-Request': 'true', 'Accept': 'text/html' },
        credentials: 'same-origin', cache: 'no-store', signal: controller.signal
      });
      if (!response.ok || response.redirected) throw new Error('Snapshot unavailable');
      var next = snapshot(await response.text());
      if (available()) patch(next.hub);
      failures = 0;
      if (manual) say('updated');
    } catch (error) {
      if (available()) {
        failures++;
        if (manual) say('failed');
        if (failures >= MAX_FAILURES) { stopped = true; say('failed'); }
      }
    } finally {
      window.clearTimeout(timeout);
      controller = null;
      if (manual) refreshButton.disabled = false;
      schedule(Math.min(15000, POLL_MS * Math.pow(2, failures)));
    }
  }
  if (refreshButton) {
    refreshButton.hidden = false;
    refreshButton.addEventListener('click', function () { poll(true); });
  }
  hub.addEventListener('submit', async function (event) {
    var form = event.target;
    if (event.defaultPrevented || !form.matches('form[data-integration-check]')) return;
    event.preventDefault();
    if (actionBusy) return;
    actionBusy = true;
    window.clearTimeout(timer);
    if (controller) controller.abort();
    if (refreshButton) refreshButton.disabled = true;
    var button = event.submitter;
    var restoreFocus = button && document.activeElement === button;
    if (button) button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    say('working');
    try {
      var response = await fetch(form.action, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        body: new URLSearchParams(new FormData(form))
      });
      if (response.status >= 500) throw new Error('Check result unavailable');
      var next = snapshot(await response.text());
      var mailTest = new URL(form.action).pathname.endsWith('/mail/test');
      patch(next.hub, mailTest);
      if (restoreFocus && !button.isConnected && document.activeElement === document.body) {
        hub.querySelector('[data-live-region="mail-test"] form button')?.focus({ preventScroll: true });
      }
      requests = 0;
      failures = 0;
      stopped = false;
      if (next.flash) notify(next.flash.textContent.trim());
      else if (!response.ok && !mailTest) say('actionFailed');
      else say('');
    } catch (error) {
      say('actionFailed');
    } finally {
      form.removeAttribute('aria-busy');
      if (button) button.disabled = false;
      if (refreshButton) refreshButton.disabled = false;
      actionBusy = false;
      schedule(POLL_MS);
    }
  });
  function pauseOrResume() {
    window.clearTimeout(timer);
    if (!available()) {
      if (controller) controller.abort();
      if (navigator.onLine === false) say('paused');
      return;
    }
    if (!stopped) { say(''); schedule(0); }
  }
  document.addEventListener('visibilitychange', pauseOrResume);
  window.addEventListener('offline', pauseOrResume);
  window.addEventListener('online', pauseOrResume);
  window.addEventListener('pagehide', function () {
    stopped = true;
    window.clearTimeout(timer);
    if (controller) controller.abort();
  }, { once: true });
  schedule(POLL_MS);
})();
