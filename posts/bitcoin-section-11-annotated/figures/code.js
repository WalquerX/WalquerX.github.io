/* Figure: code blocks with language tabs (C, Rust, Python).
   Every .langs block inside root shows the language in store.lang, so all code blocks on the page switch together. */
export function mount(root,store){
  const groups=[...root.querySelectorAll('.langs')];
  if(!groups.length)return;
  const draw=()=>{
    const l=store.get().lang;
    groups.forEach(g=>{
      g.querySelectorAll('[role=tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.lang===l)));
      g.querySelectorAll('pre[data-lang]').forEach(p=>p.hidden=p.dataset.lang!==l);
      const cp=g.querySelector('.cp'),vis=g.querySelector('pre[data-lang="'+l+'"]');
      if(cp&&vis&&vis.id)cp.dataset.copy=vis.id;
    });
  };
  root.addEventListener('click',e=>{const b=e.target.closest('.ltabs [data-lang]');if(b)store.set({lang:b.dataset.lang})});
  store.subscribe(['lang'],draw);
  draw();
}
