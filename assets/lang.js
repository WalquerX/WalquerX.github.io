/* The reader's language, for pages that exist in English and in Spanish.
   The build adds, to each page that has a version in the other language,
   <link rel="alternate" hreflang="..."> in <head> and a link to that version in <nav class="back">.
   Clicking that link keeps the choice in localStorage; afterwards, opening a page in the other language
   moves straight to the chosen one, when it exists. Nobody is moved before they choose.
   Load it in <head> without defer, after the alternate links, so the move happens before anything is drawn. */
(()=>{
  const KEY='lang',here=document.documentElement.lang;
  let want=null;try{want=localStorage.getItem(KEY)}catch{}
  const other=want&&want!==here&&document.querySelector(`link[rel=alternate][hreflang="${want}"]`);
  if(other){location.replace(new URL(other.href).pathname);return}   /* the path only: stay on this server (a local preview too) */
  addEventListener('click',e=>{
    const a=e.target.closest('a.lang-switch');
    if(a)try{localStorage.setItem(KEY,a.hreflang)}catch{}
  });
})();
