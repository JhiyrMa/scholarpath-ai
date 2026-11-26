/* theme-init.js - runs in <head> BEFORE the page paints, so there is no white flash in dark mode.
   Reads the saved choice ("light", "dark" or "system") and sets data-theme on <html>. */
(function () {
    var pref = 'system';
    try { pref = localStorage.getItem('sp-theme') || 'system'; } catch (e) { /* storage blocked: use system */ }
    var dark = pref === 'dark' || (pref !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme-pref', pref);
})();
