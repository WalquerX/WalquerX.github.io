/* Symbol tooltips: point at (or tap) p, q, q_z, z, k or λ anywhere in the text to see what it stands for.
   The definitions are SYMBOLS in text.en.js / text.es.js.
   Found automatically: <i>p</i>, <i>q</i>, <i>z</i>, <i>k</i>, <i>q<sub>z</sub></i>, and every λ in plain text.
   Inside MathJax, mark a symbol in the TeX with \class{sym-p}{p} (sym-q, sym-z, ...).
   Not marked: code, the quiz, the notes panel, and anything inside [data-nosym] (where a letter means something else). */
const SKIP='pre,code,script,template,mjx-container,#fig-check,.notes,[data-nosym]';

/* Every symbol gets its tooltip (data-sym). Only the first one of each kind in a paragraph gets the dotted line
   (data-sym-u), and none in headings: a dotted line on every k would be noise. */
const HEAD='dt,summary,h1,h2,h3,h4';
const BLOCK='p,li,dd,dt,td,th,figcaption';
function mark(root){
  const seen=new WeakMap();
  const tag=(el,name)=>{
    el.dataset.sym=name;
    if(el.closest(HEAD))return;
    const block=el.closest(BLOCK)||root;
    let s=seen.get(block);if(!s)seen.set(block,s=new Set());
    if(!s.has(name)){s.add(name);el.dataset.symU=''}
  };
  const found=[];
  root.querySelectorAll('i').forEach(el=>{
    if(el.closest(SKIP))return;
    const t=el.textContent.trim();
    if(t==='qz'&&el.querySelector('sub'))found.push([el,'qz']);                     /* <i>q<sub>z</sub></i> */
    else if(!el.children.length&&['p','q','z','k'].includes(t))found.push([el,t]);   /* <i>p</i> ... */
  });
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.includes('λ')&&!n.parentElement.closest(SKIP)?1:3});
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  for(const n of nodes){
    const frag=document.createDocumentFragment();
    n.nodeValue.split('λ').forEach((s,i)=>{
      if(i){const sp=document.createElement('span');sp.textContent='λ';frag.append(sp);found.push([sp,'lambda'])}
      if(s)frag.append(s);
    });
    n.replaceWith(frag);
  }
  /* in reading order, so "first" is the first one the reader meets */
  found.sort(([a],[b])=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1).forEach(([el,name])=>tag(el,name));
}

const symOf=el=>{
  const s=el.closest('[data-sym]');if(s)return[s,s.dataset.sym];
  for(let e=el;e&&e.classList;e=e.parentNode){const m=[...e.classList].find(c=>c.startsWith('sym-'));if(m)return[e,m.slice(4)]}
  return[null,null];
};

export function mount(root,store,{SYMBOLS}){
  mark(root);
  const tip=document.createElement('div');tip.className='symtip';tip.id='symtip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
  let cur=null;
  const show=(el,name)=>{
    const s=SYMBOLS[name];if(!s)return;
    cur=el;tip.innerHTML=`<span class="symtip-sym">${s.label}</span> ${s.def}`;tip.hidden=false;
    const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    const x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8);
    const y=r.top-h-8<8?r.bottom+8:r.top-h-8;
    tip.style.left=x+'px';tip.style.top=y+'px';
  };
  const hide=()=>{cur=null;tip.hidden=true};
  root.addEventListener('mouseover',e=>{const[el,n]=symOf(e.target);if(el&&el!==cur)show(el,n)});
  root.addEventListener('mouseout',e=>{if(cur&&!cur.contains(e.relatedTarget))hide()});
  document.addEventListener('click',e=>{const[el,n]=symOf(e.target);if(el&&el!==cur)show(el,n);else if(!el)hide()});   /* touch: tap to show, tap elsewhere to hide */
  addEventListener('scroll',hide,{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
}
