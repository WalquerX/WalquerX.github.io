/* Equation references: point at (or tap) "equation (1)", "(equation 2 ...)", "ecuación (3)" anywhere in the text
   to see that equation in a tooltip. The equation is a copy of the plain one in its figure (#fig-eq1 ... #fig-eq4).
   Found automatically, in both languages, also inside a note when it opens.
   Not marked: code, fold headings (summary) and buttons (a tap there already does something), the quiz,
   the colour-coded Poisson term, and anything already inside a formula. */
const SKIP='pre,code,script,template,mjx-container,summary,button,#fig-check,.pcc,.eqref';
const RE=/\b(equation|ecuación)\s+(?:\((\d)\)|(\d))/gi;
const eqOf=n=>document.querySelector(`#fig-eq${n} .eq-plain .math mjx-container`);

function mark(root){
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>
    /quation|cuación/i.test(n.nodeValue)&&!n.parentElement.closest(SKIP)?1:3});
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  for(const node of nodes){
    const s=node.nodeValue,frag=document.createDocumentFragment();let last=0,found=false;
    for(const m of s.matchAll(RE)){
      const n=m[2]||m[3];if(!eqOf(n))continue;
      frag.append(s.slice(last,m.index));
      const ref=document.createElement('span');ref.className='eqref';ref.dataset.eq=n;ref.textContent=m[0];
      frag.append(ref);last=m.index+m[0].length;found=true;
    }
    if(!found)continue;
    frag.append(s.slice(last));node.replaceWith(frag);
  }
}

export function mount(root){
  mark(root);
  const notes=document.querySelector('#fig-notes .note-body');   /* a note's text is put in when it opens */
  if(notes)new MutationObserver(()=>mark(notes)).observe(notes,{childList:true});

  const tip=document.createElement('div');tip.className='eqtip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
  let cur=null;
  const show=el=>{
    const eq=eqOf(el.dataset.eq);if(!eq)return;
    cur=el;tip.replaceChildren(eq.cloneNode(true));tip.hidden=false;
    const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8)+'px';
    tip.style.top=(r.top-h-8<8?r.bottom+8:r.top-h-8)+'px';
  };
  const hide=()=>{cur=null;tip.hidden=true};
  document.addEventListener('mouseover',e=>{const el=e.target.closest('.eqref');if(el&&el!==cur)show(el)});
  document.addEventListener('mouseout',e=>{if(cur&&!cur.contains(e.relatedTarget))hide()});
  document.addEventListener('click',e=>{const el=e.target.closest('.eqref');if(el&&el!==cur)show(el);else if(!el)hide()});   /* touch: tap to show, tap elsewhere to hide */
  addEventListener('scroll',hide,{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
}
