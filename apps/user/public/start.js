// Runs before the page is painted, so a chosen theme never flashes in the other one; without a choice the styles follow
// the system by themselves. A file of its own, not an inline script: the page's content security policy allows none.
(function () {
  try {
    const theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  } catch {
    // A browser that keeps nothing.
  }
})();
