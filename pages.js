/* the same light or dark look that was chosen in Fundora */
try { if (localStorage.getItem('fdr:theme') === 'light') document.documentElement.dataset.fnd = 'light' } catch (e) {}

/* the address looks like every other page of Fundora: /#about, not /about.html */
(() => {
  const PAGES = ['about', 'contact', 'privacy', 'terms', 'disclaimer'], me = (/([a-z]+)(\.html)?$/.exec(location.pathname) || [])[1];
  if (!PAGES.includes(me)) return;
  history.replaceState(null, '', './#' + me);
  addEventListener('hashchange', () => {
    const to = location.hash.slice(1);
    if (to === me) return;
    if (PAGES.includes(to)) location.replace(to + '.html'); else location.reload();
  });
})();
