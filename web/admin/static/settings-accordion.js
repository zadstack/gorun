(() => {
  function openLinkedPanel() {
    const target = document.getElementById(location.hash.slice(1));
    const panel = target?.closest('.settings-panel');
    if (panel && !panel.open) {
      panel.open = true;
      target.scrollIntoView({ block: 'nearest' });
    }
  }

  openLinkedPanel();
  window.addEventListener('hashchange', openLinkedPanel);
  document.querySelector('.integrations-overview')?.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link?.hash && link.hash === location.hash) openLinkedPanel();
  });
})();
