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
  /* The button is under the explanation, so the page would jump when the explanation opens or closes.
     Opening: the top of the figure stays where it was, so reading starts at the beginning of the coloured view.
     Closing: the button stays where it was, so the plain equation is right above it and the paper's text right below:
     the reader is back where they were, not further down the article. */
  tog.onclick=()=>{
    const opening=cz.hidden,anchor=opening?root:tog,top=anchor.getBoundingClientRect().top;
    show(opening);
    scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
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
  /* The colour-coded Poisson term (.pcc, equation 3): each coloured part has the class c-b, c-o, c-g or c-p.
     Pointing at one (or tapping it) lights every part of the same colour in the block. */
  root.querySelectorAll('.pcc').forEach(pcc=>{
    const hl=e=>{const m=e.target.closest('.c-b,.c-o,.c-g,.c-p');if(m&&pcc.contains(m))pcc.dataset.hl=m.className.match(/\bc-([bogp])\b/)[1];else delete pcc.dataset.hl};
    pcc.addEventListener('mouseover',hl);pcc.addEventListener('click',hl);
    pcc.addEventListener('mouseleave',()=>delete pcc.dataset.hl);
  });
  cz.addEventListener('mouseover',pick);
  cz.addEventListener('click',pick);
  cz.addEventListener('mouseleave',()=>set(null));
}
