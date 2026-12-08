/* Figure: one equation. A button swaps the plain equation for the coloured explanation.
   In the coloured view, a phrase and a part of the formula share a class t-a ... t-f.
   Pointing at either one highlights every element with that class. */
const RGB={a:'214,69,61',b:'31,157,107',c:'47,111,219',d:'138,79,209',e:'201,138,0',f:'14,143,166'};
const NS='http://www.w3.org/2000/svg';

export function mount(root,store,{UI}){
  const plain=root.querySelector('.eq-plain'),cz=root.querySelector('.cz'),tog=root.querySelector('.eq-toggle');
  const show=on=>{
    cz.hidden=!on;plain.hidden=on;tog.setAttribute('aria-pressed',String(on));
    tog.textContent=on?UI.colourOff:UI.colourOn;
  };
  /* The button is under the explanation. Opening it adds a long block above the button, and the browser would keep
     the button in place, so the reader would land at the end. Instead the top of the figure stays where it was:
     reading starts at the beginning of the coloured view. */
  tog.onclick=()=>{
    const top=root.getBoundingClientRect().top;
    show(cz.hidden);
    scrollBy({top:root.getBoundingClientRect().top-top,behavior:'instant'});
  };

  /* In the formula (SVG from MathJax), draw a tinted box behind the highlighted part. */
  const boxes=k=>{
    root.querySelectorAll('.hlbox').forEach(r=>r.remove());
    if(!k)return;
    root.querySelectorAll('svg g[class~="t-'+k+'"]').forEach(g=>{
      let b;try{b=g.getBBox()}catch{return}
      if(!b.width)return;
      const pad=90,r=document.createElementNS(NS,'rect');
      r.setAttribute('class','hlbox');
      r.setAttribute('x',b.x-pad);r.setAttribute('y',b.y-pad);
      r.setAttribute('width',b.width+2*pad);r.setAttribute('height',b.height+2*pad);r.setAttribute('rx',120);
      r.setAttribute('fill','rgba('+RGB[k]+',.28)');r.setAttribute('stroke','rgba('+RGB[k]+',.9)');r.setAttribute('stroke-width',30);
      g.insertBefore(r,g.firstChild);
    });
  };
  let cur=null;
  const set=k=>{if(k===cur)return;cur=k;if(k)cz.dataset.hl=k;else delete cz.dataset.hl;boxes(k)};
  const pick=e=>{
    const m=e.target.closest('[class*="t-"]');
    const k=m&&(m.getAttribute('class')||'').match(/(?:^|\s)t-([a-f])(?:\s|$)/);
    set(k?k[1]:null);
  };
  /* The colour-coded Poisson term (.pcc, equation 3) has its own colours: each coloured element says color:var(--b), --o, --g or --p.
     Pointing at one (or tapping it) lights every element of the same colour in the block. */
  root.querySelectorAll('.pcc').forEach(pcc=>{
    const key=e=>{const m=e.target.closest('[style*="color:var(--"]');return m&&pcc.contains(m)?(m.getAttribute('style').match(/color:var\(--([bogp])\)/)||[])[1]:null};
    const hl=e=>{const k=key(e);if(k)pcc.dataset.hl=k;else delete pcc.dataset.hl};
    pcc.addEventListener('mouseover',hl);pcc.addEventListener('click',hl);
    pcc.addEventListener('mouseleave',()=>delete pcc.dataset.hl);
  });
  cz.addEventListener('mouseover',pick);
  cz.addEventListener('click',pick);
  cz.addEventListener('mouseleave',()=>set(null));
}
