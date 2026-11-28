(() => {
  try {
    const theme = localStorage.getItem('study-theme-v1');
    if (theme === 'light' || theme === 'sepia' || theme === 'dark') {
      document.documentElement.dataset.theme = theme;
    }
  } catch (_) {}
})();
