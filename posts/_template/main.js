/* Wires the post together: one store, the figures, and the actions that text references can call. */
import {createStore} from '../../assets/lib/store.js';
import * as counter from './figures/counter.js';

/* state: everything the figures draw from */
const store=createStore({count:0});

/* figure section id -> module */
const FIGURES={'fig-counter':counter};
for(const[id,figure]of Object.entries(FIGURES))figure.mount(document.getElementById(id),store);

/* data-action="name:args" in a text reference calls one of these */
window.ACTIONS={
  add:n=>store.set({count:store.get().count+ +n})     /* add:5 */
};
