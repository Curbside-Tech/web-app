// Applies the saved or system colour theme before first paint, so dark-mode
// visitors never see a white flash. Kept as an external file because the
// Content-Security-Policy does not allow inline scripts.
(function () {
  try {
    var saved = localStorage.getItem('curbside-theme');
    var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark) document.documentElement.classList.add('dark');
  } catch {
    /* storage blocked: fall back to the light theme */
  }
})();
