/* Figure: quiz and flashcards over the same questions (QUESTIONS in text.en.js / text.es.js).
   Local state: mode, topic filter, position, score.
   Kept in the reader's browser: the questions to review. A wrong quiz answer, or "No" on a flashcard, adds one;
   a right answer, or "Yes", removes it. The "To review" chip shows them. Keyed by the question text. */
import {within} from '../../../assets/lib/dom.js';

const TAGS=['All','Principle','Shape','Intuition','Notation'];
const KEY='s11-review';
let review=new Set();try{review=new Set(JSON.parse(localStorage.getItem(KEY))||[])}catch{}
const mark=(q,wrong)=>{wrong?review.add(q.q):review.delete(q.q);try{localStorage.setItem(KEY,JSON.stringify([...review]))}catch{}};

export function mount(root,store,{QUESTIONS,UI:{check:C}}){
  const LBL=C.tags;
  const $=within(root),st=$('stage'),chips=$('chips');
  let mode='quiz',tag='All',list=[],i=0,score=0,done=false,flipped=false;
  const drawChips=()=>{
    const n=QUESTIONS.filter(q=>review.has(q.q)).length;
    chips.innerHTML=TAGS.map(t=>`<button type="button" class="chip" data-tag="${t}" aria-pressed="${t===tag}">${LBL[t]}</button>`).join('')
      +(n||tag==='Review'?`<button type="button" class="chip review" data-tag="Review" aria-pressed="${tag==='Review'}">${C.review(n)}</button>`:'');
  };
  drawChips();

  const start=()=>{list=QUESTIONS.filter(q=>tag==='All'||(tag==='Review'?review.has(q.q):q.t===tag));i=0;score=0;done=false;flipped=false;draw()};
  const head=q=>`<div class="dmeta"><span>${C.position(i+1,list.length)}</span><span class="dtag">${LBL[q.t]}</span></div>`;
  const draw=()=>{
    if(!list.length){st.innerHTML=`<div class="dcard"><p class="dq">${C.empty}</p><p>${C.emptyHint}</p></div>`;return}
    if(mode==='quiz'&&i>=list.length){
      st.innerHTML=`<div class="dcard"><p class="dq">${C.score(score,list.length)}</p><p>${score===list.length?C.allCorrect:C.missed}</p><div class="dnav"><button type="button" class="main" data-act="restart">${C.again}</button></div></div>`;
      return;
    }
    const q=list[i];
    if(mode==='quiz'){
      st.innerHTML=`<div class="dcard">${head(q)}<p class="dq">${q.q}</p>
        <div class="dopts">${q.o.map((o,j)=>`<button type="button" class="dopt" data-j="${j}">${o}</button>`).join('')}</div>
        <div class="dfb" hidden></div>
        <div class="dnav"><span class="dscore">${C.scoreNow(score)}</span><button type="button" class="main" data-act="next" hidden>${i+1<list.length?C.next:C.seeScore}</button></div></div>`;
    }else{
      st.innerHTML=`<div class="dcard flash${flipped?' on':''}">${head(q)}<p class="dq">${q.q}</p>
        ${flipped?`<div class="dback"><p class="dans">${q.o[q.a]}</p><p>${q.x}</p>
          <div class="dgrade"><span>${C.knew}</span><button type="button" data-act="knew">${C.yes}</button><button type="button" data-act="again">${C.no}</button></div></div>`:''}
        <div class="dnav"><button type="button" data-act="prev" ${i===0?'disabled':''}>${C.prev}</button><button type="button" class="main" data-act="flip">${flipped?C.hide:C.show}</button><button type="button" data-act="fnext" ${i+1>=list.length?'disabled':''}>${C.fnext}</button></div></div>`;
    }
  };

  root.addEventListener('click',e=>{
    const m=e.target.closest('[data-mode]');
    if(m){mode=m.dataset.mode;root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-selected',String(b===m)));start();return}
    const c=e.target.closest('.chip');
    if(c){tag=c.dataset.tag;drawChips();start();return}
    const o=e.target.closest('.dopt');
    if(o&&!done){
      done=true;const q=list[i],j=+o.dataset.j,ok=j===q.a;if(ok)score++;
      mark(q,!ok);drawChips();
      st.querySelectorAll('.dopt').forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add('ok');else if(k===j)b.classList.add('no')});
      const fb=st.querySelector('.dfb');fb.hidden=false;
      fb.innerHTML=`<p class="dverdict ${ok?'ok':'no'}">${ok?C.correct:C.wrong}</p><p>${q.x}</p>`;
      st.querySelector('.dscore').textContent=C.scoreNow(score);
      const n=st.querySelector('[data-act=next]');n.hidden=false;n.focus();return;
    }
    const a=e.target.closest('[data-act]');if(!a)return;
    const act=a.dataset.act;
    if(act==='next'){i++;done=false;draw()}
    else if(act==='restart')start();
    else if(act==='flip'){flipped=!flipped;draw()}
    else if(act==='prev'&&i>0){i--;flipped=false;draw()}
    else if(act==='fnext'&&i+1<list.length){i++;flipped=false;draw()}
    else if(act==='knew'||act==='again'){
      mark(list[i],act==='again');drawChips();
      if(i+1<list.length){i++;flipped=false}
      draw();
    }
  });
  /* arrow keys move between cards while the figure is on screen */
  const onScreen=()=>{const r=root.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0};
  document.addEventListener('keydown',e=>{
    if(mode!=='cards'||!onScreen()||e.target.closest('input,textarea,select'))return;
    if(e.key==='ArrowRight'&&i+1<list.length){i++;flipped=false;draw()}
    else if(e.key==='ArrowLeft'&&i>0){i--;flipped=false;draw()}
  });
  start();
}
