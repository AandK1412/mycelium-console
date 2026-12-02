// Light / dark theme: applied before first paint, remembered per visitor.
// CSS colours live in the :root custom properties in index.html; the canvas
// animations can't read CSS variables, so they take RGB triples from pal().
(function () {
  var KEY = 'hypha-theme';
  var PAL = {
    dark:  { live: '197,227,107', failed: '240,138,85', rec: '232,212,138', fg: '236,232,223', muted: '163,157,144', la: .55, sa: .6, ea: .38 },
    light: { live: '77,106,10',   failed: '196,83,28',  rec: '168,132,26',  fg: '26,24,20',    muted: '107,102,91', la: .78, sa: .85, ea: .5 }
  };
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  var theme = saved() === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  window.HYPHA_THEME = {
    get: function () { return theme; },
    set: function (t) {
      theme = t === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      try { localStorage.setItem(KEY, theme); } catch (e) {}
      return theme;
    },
    pal: function () { return PAL[theme]; }
  };
})();
