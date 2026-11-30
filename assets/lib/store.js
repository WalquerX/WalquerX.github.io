/* A tiny shared store, so figures never call each other.
   State is what figures draw from. Events are requests that something should change.

   store.get()                      the current state
   store.set({key: value})          change state; runs every subscriber whose keys changed
   store.subscribe(['a','b'], fn)   fn(state, changedKeys) runs after a or b changed
   store.emit('name', payload)      send an event
   store.on('name', fn)             listen for an event

   Replace objects and arrays instead of editing them (set({sel: [1, 2]}), not sel[0] = 1):
   a change is detected by comparing with !==. */
export function createStore(initial){
  let state={...initial};const subs=[],events={};
  return{
    get:()=>state,
    set(patch){
      const changed=Object.keys(patch).filter(k=>state[k]!==patch[k]);
      state={...state,...patch};
      subs.forEach(s=>{if(changed.some(k=>s.keys.includes(k)))s.fn(state,changed)});
    },
    subscribe(keys,fn){subs.push({keys,fn})},
    emit(name,payload){(events[name]||[]).forEach(f=>f(payload))},
    on(name,fn){(events[name]=events[name]||[]).push(fn)}
  };
}
