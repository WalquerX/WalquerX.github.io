/* Show or hide the paragraph summaries (<aside class="gloss">), so the paper can be read alone.
   Load it in <head> without defer, like theme.js, so hidden summaries never show for a moment.
   It sets <html data-gloss="off"> when hidden and keeps the choice in localStorage. Default: shown.
   The button goes into <nav class="back">, before the light/dark button, and only when at least one summary has text. */
(()=>{
  const KEY='gloss',root=document.documentElement;
  try{if(localStorage.getItem(KEY)==='off')root.dataset.gloss='off'}catch{}
  addEventListener('DOMContentLoaded',()=>{
    if(![...document.querySelectorAll('.gloss')].some(g=>g.textContent.trim()))return;
    const bar=document.querySelector('nav.back');if(!bar)return;
    const b=document.createElement('button');
    b.type='button';b.className='gloss-toggle';
    const sync=()=>{
      const off=root.dataset.gloss==='off';
      b.textContent=off?'Show summaries':'Hide summaries';
      b.setAttribute('aria-pressed',String(!off));
    };
    b.onclick=()=>{
      if(root.dataset.gloss==='off')delete root.dataset.gloss;else root.dataset.gloss='off';
      try{localStorage.setItem(KEY,root.dataset.gloss==='off'?'off':'on')}catch{}
      sync();
    };
    sync();
    bar.append(b);       /* theme.js adds its button after this one */
  });
})();
