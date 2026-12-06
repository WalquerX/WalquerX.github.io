/* Formulas. Write TeX in the HTML: \( ... \) in a line, \[ ... \] on its own line.
   When the site is published, CI turns every formula into SVG (tools/build.mjs), so the live site never downloads MathJax.
   This script loads MathJax only when the page still has TeX to set:
   - a local preview, where nothing was built yet;
   - a post with <html data-math="live">, for a figure that writes new TeX while the reader uses it
     (it then calls MathJax.typesetPromise([element]) itself).
   Load it in <head> with defer. Notes in <template> count too, so a note's formula also works in a preview. */
(()=>{
  const SKIP='script,style,pre,code,textarea,noscript';
  const TEX=/\\[(\[]/;
  const hasTex=root=>{
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    for(let n;(n=w.nextNode());)if(TEX.test(n.nodeValue)&&!n.parentElement?.closest(SKIP))return true;
    return false;
  };
  const need=document.documentElement.dataset.math==='live'||hasTex(document.body)
    ||[...document.querySelectorAll('template')].some(t=>hasTex(t.content));
  if(!need)return;
  window.MathJax={tex:{inlineMath:[['\\(','\\)']],displayMath:[['\\[','\\]']]},svg:{fontCache:'global'}};
  const s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js';s.async=true;
  document.head.append(s);
})();
