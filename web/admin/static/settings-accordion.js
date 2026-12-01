(() => {
  function openLinkedPanel() {
    const target = document.getElementById(location.hash.slice(1));
    let opened = false;
    for (let panel = target?.closest('details'); panel; panel = panel.parentElement?.closest('details')) {
      if (!panel.open) {
        panel.open = true;
        opened = true;
      }
    }
    if (opened) target.scrollIntoView({ block: 'nearest' });
  }

  openLinkedPanel();
  window.addEventListener('hashchange', openLinkedPanel);
  document.querySelector('.integrations-overview')?.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link?.hash && link.hash === location.hash) openLinkedPanel();
  });
})();
