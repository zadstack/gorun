(() => {
  'use strict';
  const root = document.querySelector('[data-agents-dock]');
  if (!root) return;
  const dialog = root.querySelector('dialog'), launcher = root.querySelector('[data-dock-open]');
  const list = root.querySelector('[data-dock-list]'), detail = root.querySelector('[data-dock-detail]');
  const status = root.querySelector('[data-dock-status]'), shortcuts = root.querySelector('[data-dock-shortcuts]');
  const labels = Object.fromEntries([...root.querySelectorAll('[data-label]')].map(el => [el.dataset.label, el.textContent]));
  let entries = [], generation = 0, selected = '', returnFocus, previousOverflow, active = true, activeTab = 'integrations';
  const el = (tag, text) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; };
  const identity = item => item.href;
  const title = item => item.title || labels.unnamed;
  // Rail initials come from the first two words, so "03 · Prepare the draft" reads "PT", not "03".
  const initials = item => (title(item).match(/\p{L}[\p{L}\p{N}]*/gu) || []).slice(0,2).map(word => [...word][0]).join('').toLocaleUpperCase() || [...title(item)].slice(0,2).join('');
  const valid = item => item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.board === 'string' && /^\/admin\/canvases\/[A-Za-z0-9]+#card-[a-f0-9-]{36}$/i.test(item.href) && ['agent','provider'].includes(item.kind);
  function showDetail(item, focus = false) {
    const focusedTab = detail.contains(document.activeElement) ? document.activeElement.dataset.dockTab : '';
    selected = identity(item); detail.replaceChildren(); detail.hidden = false; detail.dataset.dockKind = item.kind;
    const heading = el('h3', title(item)); heading.tabIndex = -1; heading.dataset.dockFocus = 'heading'; detail.append(heading);
    const state = el('p', item.configured ? labels.configured : labels.setup); state.className='agents-dock-state'; detail.append(state);
    const next = el('a', item.configured ? labels.open : labels.integrationSetup); next.href=item.href; next.className='agents-dock-next'; next.dataset.dockFocus='open'; detail.append(next);
    const tabs = el('div'); tabs.className = 'agents-dock-tabs'; tabs.setAttribute('role','tablist'); tabs.setAttribute('aria-label',labels.details);
    const panels = new Map(), buttons = new Map(), order = ['integrations','instructions','defaults'];
    const activate = (name, moveFocus = false) => {
      activeTab = name;
      for (const [id,button] of buttons) { button.setAttribute('aria-selected',String(id === name)); button.tabIndex = id === name ? 0 : -1; panels.get(id).hidden = id !== name; }
      if (moveFocus) buttons.get(name).focus();
    };
    for (const name of order) {
      const button = el('button',labels[name]); button.type = 'button'; button.id = 'agents-dock-tab-'+name;
      button.dataset.dockTab = name; button.setAttribute('role','tab'); button.setAttribute('aria-controls','agents-dock-panel-'+name);
      button.dataset.dockFocus = 'tab-'+name;
      const panel = el('div'); panel.id = 'agents-dock-panel-'+name; panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',button.id); panel.tabIndex = 0;
      panel.dataset.dockFocus = 'panel-'+name;
      button.addEventListener('click',()=>activate(name));
      button.addEventListener('keydown',event=>{
        let index = order.indexOf(name);
        if (event.key === 'Home') index = 0;
        else if (event.key === 'End') index = order.length-1;
        else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { const step = (event.key === 'ArrowRight' ? 1 : -1)*(document.documentElement.dir === 'rtl' ? -1 : 1); index = (index+step+order.length)%order.length; }
        else return;
        event.preventDefault(); activate(order[index],true);
      });
      buttons.set(name,button); panels.set(name,panel); tabs.append(button);
    }
    detail.append(tabs,...panels.values());
    const fields = el('dl');
    const field = (label, value) => { if (value) fields.append(el('dt', label), el('dd', value)); };
    field(labels.key, item.agent_name || '');
    field(labels.model, item.model);
    field(labels.execution, labels[item.mode] || labels[item.kind === 'provider' ? 'provider' : 'external']);
    const integrations = panels.get('integrations'); integrations.append(fields);
    if(item.bundle && Array.isArray(item.bundle.skills) && Array.isArray(item.bundle.connections)) {
      const summary=el('section');summary.className='agents-dock-bundle';
      summary.append(el('h4',labels.skills));
      const skills=el('ul');for(const name of item.bundle.skills.slice(0,8))skills.append(el('li',String(name)));if(!skills.children.length)skills.append(el('li',labels.none));summary.append(skills,el('h4',labels.mcp));
      const connections=el('ul');for(const connection of item.bundle.connections.slice(0,8)){const row=el('li');row.append(el('strong',connection.name||labels.unnamed),el('small',labels['connection_'+connection.status]||labels.connection_configured));if(connection.tested_at)row.append(window.gpDateTime.element(connection.tested_at));connections.append(row);}if(!connections.children.length)connections.append(el('li',labels.none));summary.append(connections);if(item.bundle.missing)summary.append(el('p',labels.missing));integrations.append(summary);
    }
    if (typeof item.bundle_url === 'string' && /^\/admin\/agents\/keys\/[0-9A-HJKMNP-TV-Z]{26}\/bundle$/.test(item.bundle_url)) { const bundle = el('a',labels.bundle); bundle.href=item.bundle_url; bundle.dataset.dockFocus='bundle'; integrations.append(bundle); }
    if (item.mode === 'external') integrations.append(el('p',labels.externalHelp));
    integrations.append(el('p',labels.limits));
    const setupLink = el('a',labels.integrationSetup); setupLink.href = item.href; setupLink.dataset.dockFocus = 'setup'; integrations.append(setupLink);
    const instructions = panels.get('instructions');
    if (item.prompt) instructions.append(el('h4',labels.prompt),el('pre',item.prompt));
    else instructions.append(el('p',labels.unavailable));
    const defaults = panels.get('defaults'), identityFields = el('dl');
    identityFields.append(el('dt',labels.card),el('dd',item.id),el('dt',labels.canvas),el('dd',item.board));
    if (['text','image','audio','video'].includes(item.generation)) identityFields.append(el('dt',labels.output),el('dd',labels[item.generation]));
    defaults.append(identityFields,el('p',labels.defaultsHelp));
    activate(order.includes(activeTab) ? activeTab : order[0]);

    for (const button of list.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.identity === selected));
    if (focus) { heading.focus(); heading.scrollIntoView({block:'nearest'}); }
    else if (focusedTab && buttons.has(focusedTab)) buttons.get(focusedTab).focus({preventScroll:true});
  }
  function render(data) {
    // A refresh may replace a cached entry while its details are being read.
    // Preserve logical focus, including non-tab controls, inside the modal.
    const before = document.activeElement, hadFocus = dialog.open && dialog.contains(before);
    const focusKey = hadFocus ? before.dataset.dockFocus : '';
    entries = Array.isArray(data.agents) ? data.agents.filter(valid) : [];
    list.replaceChildren(); shortcuts.replaceChildren();
    status.textContent = data.truncated ? labels.truncated : entries.length ? '' : labels.empty;
    entries.forEach((item,index) => {
      const button = el('button'); button.type = 'button'; button.dataset.identity = identity(item); button.dataset.dockKind = item.kind;
      button.dataset.dockFocus = 'entry-'+identity(item);
      button.setAttribute('aria-pressed', String(identity(item) === selected));
      button.append(el('strong', title(item)), el('small', `${item.board} · ${item.configured ? labels.configured : labels.setup}`));
      button.addEventListener('click', () => showDetail(item, true)); list.append(button);
      if (index < 5) {
        const shortcut = el('button'); shortcut.type = 'button';
        const shortName = el('span', initials(item));
        shortName.className = 'agents-dock-short-name';
        const fullName = el('span', title(item));
        fullName.className = 'agents-dock-full-name';
        shortcut.append(shortName, fullName);
        shortcut.title = `${title(item)} · ${item.board}`; shortcut.setAttribute('aria-label', shortcut.title);
        shortcut.setAttribute('aria-haspopup','dialog'); shortcut.addEventListener('click', () => open(shortcut,identity(item))); shortcuts.append(shortcut);
      }
    });
    const current = entries.find(item => identity(item) === selected);
    if (current) showDetail(current); else { selected = ''; detail.hidden = true; detail.replaceChildren(); }
    if (active && dialog.open && hadFocus) {
      const target = focusKey && [...dialog.querySelectorAll('[data-dock-focus]')].find(node => node.dataset.dockFocus === focusKey && node.getClientRects().length);
      if (target) target.focus({preventScroll:true});
      else if (!dialog.contains(document.activeElement)) (list.querySelector('button') || root.querySelector('[data-dock-close]')).focus({preventScroll:true});
    }
  }
  async function refresh() {
    const ownGeneration = ++generation;
    try {
      const response = await fetch('/admin/x/agents-dock', {credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});
      if (!active || ownGeneration !== generation) return;
      if (response.status === 403) { hide(); return; }
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('unavailable');
      const data = await response.json();
      if (!active || ownGeneration !== generation) return;
      if (!data.available) { hide(); return; }
      root.hidden = false; document.body.classList.add('agents-dock-visible'); render(data);
    } catch (_) { if (active && ownGeneration === generation && dialog.open) status.textContent = labels.error; }
  }
  function close() { if (dialog.open) dialog.close(); }
  function hide() { close(); root.hidden = true; entries = []; render({agents:[]}); document.body.classList.remove('agents-dock-visible'); }
  function open(trigger, id = '') {
    returnFocus = trigger; selected = id;
    // closeSidebar() schedules focus back to the main menu. A handoff to this
    // modal closes only its state, keeping focus inside the new dialog.
    const shell = window.Alpine?.$data?.(document.body);
    if (shell?.sidebarOpen) shell.sidebarOpen = false;
    if (!dialog.open) { previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; dialog.showModal(); }
    launcher.setAttribute('aria-expanded','true');
    const item = entries.find(entry => identity(entry) === id); if (item) showDetail(item);
    refresh();
  }
  launcher.addEventListener('click', () => open(launcher));
  root.querySelector('[data-dock-close]').addEventListener('click',close);
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close(); } });
  // Keep keyboard focus in the modal at both tab boundaries, including when
  // the native dialog would otherwise move focus to browser chrome.
  dialog.addEventListener('keydown', event => {
    if(event.key!=='Tab'||!dialog.open)return;
    const controls=[...dialog.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(node=>!node.disabled&&node.tabIndex>=0&&node.getClientRects().length&&!node.closest('[hidden]'));
    const first=controls[0],last=controls[controls.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  });
  dialog.addEventListener('close', () => {
    ++generation; selected = ''; detail.hidden = true; detail.replaceChildren();
    launcher.setAttribute('aria-expanded','false'); document.body.style.overflow = previousOverflow || '';
    if (active) (returnFocus?.isConnected ? returnFocus : launcher).focus();
  });
  window.addEventListener('pagehide', () => { active = false; ++generation; hide(); });
  window.addEventListener('pageshow', event => { if (event.persisted) { active = true; refresh(); } });
  refresh();
})();
