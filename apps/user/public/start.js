// Runs before the page is painted, so a kept theme never flashes in the other one. A file of its own, not an inline
// script: the page's content security policy allows none.
(function () {
  function kept(key, values) {
    try {
      const value = localStorage.getItem(key);
      return values.includes(value) ? value : null;
    } catch {
      return null; // a browser that keeps nothing
    }
  }
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  root.dataset.theme = kept('theme', ['light', 'dark']) ?? system;
  root.lang = kept('language', ['en', 'de', 'fr', 'ru']) ?? 'en';
})();
