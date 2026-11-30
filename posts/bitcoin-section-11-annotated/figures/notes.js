/* Figure: the notes panel. A link <a class="note-ref" data-note="id"> (or the action note:id) sets store.note;
   the panel shows the <template data-note="id"> with that id.
   Wide screens: while a note is open, the text column moves left and the panel shows on its right. Narrow screens: it opens from the bottom. */
export function mount(root,store){
  const body=root.querySelector('.note-body');
  document.addEventListener('click',e=>{
    const a=e.target.closest('a.note-ref');if(!a)return;
    e.preventDefault();
    store.set({note:store.get().note===a.dataset.note?null:a.dataset.note});   /* a second click closes it */
  });
  const draw=()=>{
    const id=store.get().note,t=id&&root.querySelector(`template[data-note="${id}"]`);
    document.querySelectorAll('a.note-ref').forEach(a=>a.setAttribute('aria-expanded',String(!!t&&a.dataset.note===id)));
    root.classList.toggle('open',!!t);document.body.classList.toggle('note-open',!!t);
    if(!t){body.replaceChildren();return}
    body.replaceChildren(t.content.cloneNode(true));root.scrollTop=0;
    if(window.MathJax&&MathJax.typesetPromise)MathJax.typesetPromise([body]).catch(()=>{});
  };
  root.querySelector('.note-close').onclick=()=>store.set({note:null});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')store.set({note:null})});
  store.subscribe(['note'],draw);
  draw();
}
