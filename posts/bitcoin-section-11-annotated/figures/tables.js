/* Figure: the paper's result tables. root.dataset.table is "results" or "solve". */
import {RESULTS,SOLVE} from '../data.js';

export function mount(root){
  const box=root.querySelector('.tables');
  if(root.dataset.table==='results'){
    box.innerHTML=Object.entries(RESULTS).map(([q,rows])=>
      `<table class="res"><caption><i>q</i> = ${q}</caption><thead><tr><th><i>z</i></th><th><i>P</i></th></tr></thead>
      <tbody>${rows.map(([z,P])=>`<tr><td>${z}</td><td>${P}</td></tr>`).join('')}</tbody></table>`).join('');
  }else{
    box.innerHTML=`<table class="res"><thead><tr><th><i>q</i></th><th><i>z</i></th></tr></thead>
      <tbody>${SOLVE.map(([q,z])=>`<tr><td>${q}</td><td>${z}</td></tr>`).join('')}</tbody></table>`;
  }
}
