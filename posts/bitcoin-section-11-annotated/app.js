/* Wires the post together: one store, the figures, and the copy buttons.
   start(text) is called by main.js (English) or main.es.js (Spanish) with that language's words (text.en.js, text.es.js). */
import {createStore} from '../../assets/lib/store.js';
import * as equation from './figures/equation.js';
import * as code from './figures/code.js';
import * as tables from './figures/tables.js';
import * as notes from './figures/notes.js';
import * as check from './figures/check.js';
import * as symbols from './figures/symbols.js';
import * as graph from './figures/graph.js';
import * as eqrefs from './figures/eqrefs.js';
import {RESULTS} from './data.js';

export function start(text){
  /* state: lang = language shown in the code blocks, note = id of the open note (or null) */
  let lang='c';try{lang=localStorage.getItem('s11-lang')||'c'}catch{}
  const store=createStore({lang,note:null,rq:Object.keys(RESULTS).map(Number),sel:null,scale:'linear'});   /* rq: the q of each results table; sel: the selected result {t: table index, z} or null; scale: the graph's y scale, 'log' or 'linear' */
  store.subscribe(['lang'],s=>{try{localStorage.setItem('s11-lang',s.lang)}catch{}});

  /* figure section id -> module. A list, because fig-eq4 has both a coloured equation and code. */
  const FIGURES=[
    ['fig-eq1',equation],['fig-eq2',equation],['fig-eq3',equation],['fig-eq4',equation],['fig-eq4',code],
    ['fig-code',code],['fig-results',tables],['fig-results',graph],['fig-solve',tables],['fig-notes',notes],['fig-check',check]
  ];
  for(const[id,figure]of FIGURES)figure.mount(document.getElementById(id),store,text);
  symbols.mount(document.querySelector('main'),store,text);             /* symbol tooltips over the whole text */
  eqrefs.mount(document.querySelector('main'));                        /* "equation (1)": the equation in a tooltip */

  /* Copy buttons: <button data-copy="id"> copies the text of the element with that id. */
  document.addEventListener('click',async e=>{
    const b=e.target.closest('button[data-copy]');if(!b)return;
    const el=document.getElementById(b.dataset.copy);if(!el)return;
    try{await navigator.clipboard.writeText(el.textContent);b.textContent=text.UI.copied}catch{b.textContent=text.UI.copyFail}
    setTimeout(()=>b.textContent=text.UI.copy,1600);
  });
}
