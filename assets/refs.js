/* References in the text that point at a part of a figure.
   Write a reference like this:
     <a class="ref" data-target="CSS selector" data-action="name:args" data-shape="circle">words</a>
   data-target : which element of a figure to highlight (any CSS selector).
   data-action : optional. Runs window.ACTIONS[name](args) first, to set the figure up.
   data-shape  : optional. "circle" draws a round ring instead of a box.
   Hover: rings the target if it is on screen. Click: runs the action, scrolls to the target, pulses the ring. */
(()=>{
  const ring=document.createElement('div');ring.className='ref-ring';document.body.appendChild(ring);
  const PAD=6;
  function place(el,shape){
    const r=el.getBoundingClientRect();
    ring.style.left=(r.left+scrollX-PAD)+'px';ring.style.top=(r.top+scrollY-PAD)+'px';
    ring.style.width=(r.width+PAD*2)+'px';ring.style.height=(r.height+PAD*2)+'px';
    ring.classList.toggle('circle',shape==='circle');ring.classList.add('on');
  }
  let pinned=0;
  const hide=()=>{if(!pinned)ring.classList.remove('on','pulse')};
  const onScreen=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
  function runAction(a){if(!a)return;const i=a.indexOf(':'),name=i<0?a:a.slice(0,i),args=i<0?[]:a.slice(i+1).split(',');
    const f=(window.ACTIONS||{})[name];if(f)f(...args);else console.warn('No action named',name)}
  document.addEventListener('mouseover',e=>{const a=e.target.closest('a.ref');if(!a||pinned)return;
    const el=document.querySelector(a.dataset.target);if(el&&onScreen(el))place(el,a.dataset.shape)});
  document.addEventListener('mouseout',e=>{if(e.target.closest('a.ref'))hide()});
  document.addEventListener('click',e=>{const a=e.target.closest('a.ref');if(!a)return;e.preventDefault();
    runAction(a.dataset.action);clearTimeout(pinned);pinned=setTimeout(()=>{pinned=0;hide()},3200);
    requestAnimationFrame(()=>{const el=document.querySelector(a.dataset.target);if(!el)return;
      el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
      setTimeout(()=>{const el2=document.querySelector(a.dataset.target)||el;place(el2,a.dataset.shape);ring.classList.remove('pulse');void ring.offsetWidth;ring.classList.add('pulse')},450)})});
  addEventListener('resize',()=>{clearTimeout(pinned);pinned=0;hide()});
})();
