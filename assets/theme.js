/* Light/dark switch for every page.
   Load it in <head> without defer, so the page never shows the wrong theme for a moment.
   It sets <html data-theme="light|dark"> and keeps the choice in localStorage. Default: light.
   It adds the button to <nav class="back"> if the page has one, otherwise to a new bar at the top of <main>. */
(()=>{
  const KEY='theme',root=document.documentElement;
  let t='light';try{t=localStorage.getItem(KEY)||'light'}catch{}
  root.dataset.theme=t;
  addEventListener('DOMContentLoaded',()=>{
    const b=document.createElement('button');
    b.type='button';b.className='theme-toggle';
    const sync=()=>{b.textContent=root.dataset.theme==='dark'?'Light mode':'Dark mode'};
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
