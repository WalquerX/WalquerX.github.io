/* Wires the post together: one store, the figures, and the actions that text references can call. */
import {createStore} from '../../assets/lib/store.js';
import * as equation from './figures/equation.js';
import * as code from './figures/code.js';
import * as tables from './figures/tables.js';
import * as notes from './figures/notes.js';
import * as check from './figures/check.js';

/* state: lang = language shown in the code blocks, note = id of the open note (or null) */
let lang='c';try{lang=localStorage.getItem('s11-lang')||'c'}catch{}
const store=createStore({lang,note:null});
store.subscribe(['lang'],s=>{try{localStorage.setItem('s11-lang',s.lang)}catch{}});

/* figure section id -> module. A list, because fig-eq4 has both a coloured equation and code. */
const FIGURES=[
  ['fig-eq1',equation],['fig-eq2',equation],['fig-eq3',equation],['fig-eq4',equation],['fig-eq4',code],
  ['fig-code',code],['fig-results',tables],['fig-solve',tables],['fig-notes',notes],['fig-check',check]
];
for(const[id,figure]of FIGURES)figure.mount(document.getElementById(id),store);

/* Copy buttons: <button data-copy="id"> copies the text of the element with that id. */
document.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-copy]');if(!b)return;
  const el=document.getElementById(b.dataset.copy);if(!el)return;
  try{await navigator.clipboard.writeText(el.textContent);b.textContent='Copied'}catch{b.textContent='Select and copy'}
  setTimeout(()=>b.textContent='Copy',1600);
});

/* data-action="name:args" in a text reference calls one of these */
window.ACTIONS={
  note:id=>store.set({note:id}),          /* note:poisson  opens a note */
  colour:n=>store.emit('colour',+n)       /* colour:3      shows equation 3 coloured */
};
