/* the same light or dark look that was chosen in Fundora */
try { if (localStorage.getItem('fdr:theme') === 'light') document.documentElement.dataset.fnd = 'light' } catch (e) {}
