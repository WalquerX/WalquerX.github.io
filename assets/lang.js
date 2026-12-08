/* The reader's language, for pages that exist in English and in Spanish.
   The build adds, to each page that has a version in the other language,
   <link rel="alternate" hreflang="..."> in <head> and a link to that version in <nav class="back">.
   Clicking that link keeps the choice in localStorage.
   The choice only steers moves inside the blog: coming from a page of the blog in the chosen language,
   a page that also exists in that language opens in it. A page opened from outside (a shared or pasted link,
   a search, a bookmark) always opens in the language of its address, so what you see is what you copy and share.
   Load it in <head> without defer, after the alternate links, so a move happens before anything is drawn. */
(()=>{
  const KEY='lang',here=document.documentElement.lang;
  let want=null;try{want=localStorage.getItem(KEY)}catch{}
  /* the language of the page we came from, if it is a page of this blog */
  let from=null;
  try{const r=new URL(document.referrer);if(r.origin===location.origin)from=/^\/es(\/|$)/.test(r.pathname)?'es':'en'}catch{}
  const other=want&&want!==here&&from===want&&document.querySelector(`link[rel=alternate][hreflang="${want}"]`);
  if(other){location.replace(new URL(other.href).pathname);return}   /* the path only: stay on this server (a local preview too) */
  addEventListener('click',e=>{
    const a=e.target.closest('a.lang-switch');
    if(a)try{localStorage.setItem(KEY,a.hreflang)}catch{}
  });
})();
