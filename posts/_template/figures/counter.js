/* Figure: a counter. The shape of every figure:
   mount(root, store) finds its elements inside root, draws from the store's state,
   changes the store when the reader does something, and redraws when the state it reads changes. */
import {within} from '../../../assets/lib/dom.js';

export function mount(root,store){
  const $=within(root);                                   /* $('id') finds an element inside this figure */
  const draw=()=>{$('count').textContent=`Count: ${store.get().count}`};
  $('plus').onclick=()=>store.set({count:store.get().count+1});
  $('reset').onclick=()=>store.set({count:0});
  store.subscribe(['count'],draw);                        /* redraw when count changes */
  draw();
}
