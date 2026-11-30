/* Figure: quiz and flashcards over the same questions (QUESTIONS in data.js).
   Local state only: mode, topic filter, position, score. */
import {QUESTIONS} from '../data.js';
import {within} from '../../../assets/lib/dom.js';

const TAGS=['All','Principle','Shape','Intuition','Notation'];
const LBL={Principle:'Principle',Shape:'Shape of the result',Intuition:'Intuition',Notation:'Notation'};

export function mount(root){
  const $=within(root),st=$('stage'),chips=$('chips');
  let mode='quiz',tag='All',list=[],i=0,score=0,done=false,flipped=false;
  chips.innerHTML=TAGS.map(t=>`<button type="button" class="chip" data-tag="${t}" aria-pressed="${t==='All'}">${t==='All'?'All':LBL[t]}</button>`).join('');

  const start=()=>{list=QUESTIONS.filter(q=>tag==='All'||q.t===tag);i=0;score=0;done=false;flipped=false;draw()};
  const head=q=>`<div class="dmeta"><span>${i+1} of ${list.length}</span><span class="dtag">${LBL[q.t]}</span></div>`;
  const draw=()=>{
    if(mode==='quiz'&&i>=list.length){
      st.innerHTML=`<div class="dcard"><p class="dq">Score: ${score} of ${list.length}</p><p>${score===list.length?'All correct.':'Go back to the notes for the ones you missed, then try again.'}</p><div class="dnav"><button type="button" class="main" data-act="restart">Try again</button></div></div>`;
      return;
    }
    const q=list[i];
    if(mode==='quiz'){
      st.innerHTML=`<div class="dcard">${head(q)}<p class="dq">${q.q}</p>
        <div class="dopts">${q.o.map((o,j)=>`<button type="button" class="dopt" data-j="${j}">${o}</button>`).join('')}</div>
        <div class="dfb" hidden></div>
        <div class="dnav"><span class="dscore">Score ${score}</span><button type="button" class="main" data-act="next" hidden>${i+1<list.length?'Next question':'See your score'}</button></div></div>`;
    }else{
      st.innerHTML=`<div class="dcard flash${flipped?' on':''}">${head(q)}<p class="dq">${q.q}</p>
        ${flipped?`<div class="dback"><p class="dans">${q.o[q.a]}</p><p>${q.x}</p></div>`:''}
        <div class="dnav"><button type="button" data-act="prev" ${i===0?'disabled':''}>Previous</button><button type="button" class="main" data-act="flip">${flipped?'Hide answer':'Show answer'}</button><button type="button" data-act="fnext" ${i+1>=list.length?'disabled':''}>Next</button></div></div>`;
    }
  };

  root.addEventListener('click',e=>{
    const m=e.target.closest('[data-mode]');
    if(m){mode=m.dataset.mode;root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-selected',String(b===m)));start();return}
    const c=e.target.closest('.chip');
    if(c){tag=c.dataset.tag;chips.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',String(b===c)));start();return}
    const o=e.target.closest('.dopt');
    if(o&&!done){
      done=true;const q=list[i],j=+o.dataset.j,ok=j===q.a;if(ok)score++;
      st.querySelectorAll('.dopt').forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add('ok');else if(k===j)b.classList.add('no')});
      const fb=st.querySelector('.dfb');fb.hidden=false;
      fb.innerHTML=`<p class="dverdict ${ok?'ok':'no'}">${ok?'Correct.':'Not this one.'}</p><p>${q.x}</p>`;
      st.querySelector('.dscore').textContent='Score '+score;
      const n=st.querySelector('[data-act=next]');n.hidden=false;n.focus();return;
    }
    const a=e.target.closest('[data-act]');if(!a)return;
    const act=a.dataset.act;
    if(act==='next'){i++;done=false;draw()}
    else if(act==='restart')start();
    else if(act==='flip'){flipped=!flipped;draw()}
    else if(act==='prev'&&i>0){i--;flipped=false;draw()}
    else if(act==='fnext'&&i+1<list.length){i++;flipped=false;draw()}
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
