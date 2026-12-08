/* An adjustable number inside the text: the reader changes it, and whatever depends on it updates.
   The paper's value is the default. A changed value is marked, with a ↺ button to go back to it.
     - drag the number sideways (mouse or pen)
     - or use the − / + arrows that appear when you point at the number or tap it
     - or focus it and use the arrow keys
   Styles: .adj in style.css. The − + ↺ symbols come from CSS, so copying the text copies only the number.

   adjustable(el, {value, min, max, step, label, names, format, onChange})
     el        an empty element in the text; the widget is built inside it
     value     the paper's value (the start, and where ↺ goes back to)
     label     what the number is, for screen readers ("q")
     names     the buttons' names for screen readers, in the page's language: {less, more, reset}
     format    value -> text (default: the value with the step's decimals)
     onChange  called with the new value
   It returns {get, set}. */

const PX_PER_STEP=6;   /* drag distance for one step */

export function adjustable(el,{value,min,max,step,label,names={less:'Decrease',more:'Increase',reset:'Back to the first value'},format,onChange}){
  const paper=value,dec=(String(step).split('.')[1]||'').length;
  const fmt=format||(v=>v.toFixed(dec));
  const clamp=v=>Math.min(max,Math.max(min,+v.toFixed(dec)));
  el.classList.add('adj');
  el.innerHTML=`<button type="button" class="adj-dn" tabindex="-1" aria-label="${names.less} ${label}"></button>`
    +`<span class="adj-v" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}"></span>`
    +`<button type="button" class="adj-up" tabindex="-1" aria-label="${names.more} ${label}"></button>`
    +`<button type="button" class="adj-reset" title="${names.reset}" aria-label="${names.reset}: ${label}"></button>`;
  const v=el.querySelector('.adj-v');
  let cur=paper;

  const set=n=>{
    n=clamp(n);const changed=n!==cur&&!Number.isNaN(cur);cur=n;
    v.textContent=fmt(cur);v.setAttribute('aria-valuenow',cur);v.setAttribute('aria-valuetext',fmt(cur));
    el.classList.toggle('changed',cur!==paper);
    if(changed&&onChange)onChange(cur);
  };
  const by=k=>set(cur+k*step);

  el.querySelector('.adj-dn').onclick=()=>by(-1);
  el.querySelector('.adj-up').onclick=()=>by(1);
  el.querySelector('.adj-reset').onclick=()=>{set(paper);v.focus()};
  v.addEventListener('keydown',e=>{
    const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];
    if(k){e.preventDefault();by(k)}
    else if(e.key==='Home'){e.preventDefault();set(paper)}
  });

  /* drag: mouse and pen only, so a finger on the number still scrolls the page (a tap shows the arrows) */
  v.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.button!==0)return;
    e.preventDefault();v.focus();
    const x0=e.clientX,start=cur;
    v.setPointerCapture(e.pointerId);el.classList.add('dragging');
    const move=m=>set(start+Math.round((m.clientX-x0)/PX_PER_STEP)*step);
    const up=()=>{v.removeEventListener('pointermove',move);v.removeEventListener('pointerup',up);v.removeEventListener('pointercancel',up);el.classList.remove('dragging')};
    v.addEventListener('pointermove',move);v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  });

  cur=NaN;set(paper);   /* first draw, without calling onChange for the paper's value */
  return{get:()=>cur,set};
}
