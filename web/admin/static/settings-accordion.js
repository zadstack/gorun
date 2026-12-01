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
})();
