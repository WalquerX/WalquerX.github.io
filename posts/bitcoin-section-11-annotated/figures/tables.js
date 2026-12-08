/* Figure: the paper's result tables. root.dataset.table is "results" or "solve".
   Results: the q in each caption is adjustable (assets/lib/adjust.js). The P column follows it, from equation (4).
   At the paper's q the table shows the paper's numbers; changed numbers take the accent colour.
   The current q of each table goes to store.rq, which the graph (figures/graph.js) draws.
   Clicking a row sets store.sel = {t, z}; the graph highlights that dot, and clicking a dot highlights its row here. */
import {RESULTS,SOLVE} from '../data.js';
import {attackerP,samePoint} from '../model.js';
import {adjustable} from '../../../assets/lib/adjust.js';

export function mount(root,store,{UI}){
  const box=root.querySelector('.tables');
  if(root.dataset.table==='results'){
    box.innerHTML=Object.entries(RESULTS).map(([q,rows],t)=>
      `<table class="res" style="--c:var(--s${t+1})"><caption><i>q</i> = <span class="qadj"></span></caption><thead><tr><th><i>z</i></th><th><i>P</i></th></tr></thead>
      <tbody>${rows.map(([z,P])=>`<tr data-z="${z}" tabindex="0"><td>${z}</td><td>${P}</td></tr>`).join('')}</tbody></table>`).join('');
    Object.entries(RESULTS).forEach(([q0,rows],t)=>{
      const table=box.children[t],cells=[...table.querySelectorAll('tbody td:last-child')];
      adjustable(table.querySelector('.qadj'),{
        value:+q0,min:0.01,max:0.49,step:0.01,label:'q',names:UI.adj,
        format:v=>String(+v.toFixed(2)),            /* 0.1 like the paper, 0.15 when changed */
        onChange:q=>{
          const rq=[...store.get().rq];rq[t]=q;store.set({rq});   /* the graph under the tables follows */
          rows.forEach(([z,P],i)=>{
          const own=q===+q0;
          cells[i].textContent=own?P:attackerP(q,z).toFixed(7);
          cells[i].classList.toggle('live',!own);
          });
        }
      });
    });
    /* a row and its dot in the graph are selected together */
    const rowsEl=[...box.querySelectorAll('table')].map(t=>[...t.querySelectorAll('tbody tr')]);
    const choose=(t,z)=>{const c=store.get().sel;store.set({sel:c&&c.t===t&&c.z===z?null:{t,z}})};
    rowsEl.forEach((trs,t)=>trs.forEach(tr=>{
      tr.onclick=()=>choose(t,+tr.dataset.z);
      tr.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(t,+tr.dataset.z)}};
    }));
    store.subscribe(['sel'],({sel})=>{
      const picked=sel?samePoint(sel.t,sel.z):[];   /* a dot shared by both tables lights both rows */
      rowsEl.forEach((trs,t)=>trs.forEach(tr=>tr.classList.toggle('sel',picked.some(([pt,pz])=>pt===t&&pz===+tr.dataset.z))));
    });
  }else{
    box.innerHTML=`<table class="res"><thead><tr><th><i>q</i></th><th><i>z</i></th></tr></thead>
      <tbody>${SOLVE.map(([q,z])=>`<tr><td>${q}</td><td>${z}</td></tr>`).join('')}</tbody></table>`;
  }
}
