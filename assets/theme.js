/* Light/dark switch for every page.
   Load it in <head> without defer, so the page never shows the wrong theme for a moment.
   It sets <html data-theme="light|dark"> and keeps the choice in localStorage. Default: light.
   The button is an icon: a moon in light mode (go dark), a sun in dark mode (go light).
   It goes into <nav class="back"> if the page has one, otherwise into a new bar at the top of <main>. */
(()=>{
  const KEY='theme',root=document.documentElement;
  let t='light';try{t=localStorage.getItem(KEY)||'light'}catch{}
  root.dataset.theme=t;
  const SVG='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const MOON=SVG+'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  const SUN=SVG+'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const T={es:{toLight:'Cambiar a modo claro',toDark:'Cambiar a modo oscuro',light:'Modo claro',dark:'Modo oscuro'}}[root.lang]
    ||{toLight:'Switch to light mode',toDark:'Switch to dark mode',light:'Light mode',dark:'Dark mode'};   /* by <html lang> */
  addEventListener('DOMContentLoaded',()=>{
    const b=document.createElement('button');
    b.type='button';b.className='theme-toggle';
    const sync=()=>{
      const dark=root.dataset.theme==='dark';
      b.innerHTML=dark?SUN:MOON;
      b.setAttribute('aria-label',dark?T.toLight:T.toDark);
      b.title=dark?T.light:T.dark;
    };
    b.onclick=()=>{
      root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
      try{localStorage.setItem(KEY,root.dataset.theme)}catch{}
      sync();
    };
    sync();
    let bar=document.querySelector('nav.back');
    if(!bar){bar=document.createElement('nav');bar.className='back';(document.querySelector('main')||document.body).prepend(bar)}
    bar.append(b);
  });
})();
