/* Builds the published site into _site/. CI runs it on every push to master (.github/workflows/pages.yml).
   1. Copies the files git tracks, except the ones that are not part of the site (see SKIP).
   2. In every page, turns the TeX formulas \( ... \) and \[ ... \] into SVG with MathJax,
      so the reader's browser does not download MathJax (assets/math.js then has nothing to do).
   Run it yourself to check the result: npm run build, then python3 -m http.server -d _site */
import {execFileSync} from 'node:child_process';
import {cpSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {mathjax}=require('mathjax-full/js/mathjax.js');
const {TeX}=require('mathjax-full/js/input/tex.js');
const {SVG}=require('mathjax-full/js/output/svg.js');
const {liteAdaptor}=require('mathjax-full/js/adaptors/liteAdaptor.js');
const {RegisterHTMLHandler}=require('mathjax-full/js/handlers/html.js');
const {AssistiveMmlHandler}=require('mathjax-full/js/a11y/assistive-mml.js');
const {AllPackages}=require('mathjax-full/js/input/tex/AllPackages.js');
require('mathjax-full/js/util/entities/all.js');    /* every HTML entity (&ldquo; ...) up front: MathJax would otherwise try to load them while parsing */

const OUT='_site';
/* not published: hidden and underscore folders (.github, posts/_template), the build tools, the README */
const SKIP=f=>f.split('/').some(p=>p.startsWith('.')||p.startsWith('_'))
  ||f.startsWith('tools/')||['package.json','package-lock.json','README.md'].includes(f);

const adaptor=liteAdaptor();
AssistiveMmlHandler(RegisterHTMLHandler(adaptor));     /* hidden MathML next to each SVG, so screen readers can read the formula */

/* Same settings as assets/math.js, so a local preview and the live site look the same. */
function render(html){
  const tex=new TeX({packages:AllPackages.filter(p=>p!=='noerrors'&&p!=='noundefined'),
    inlineMath:[['\\(','\\)']],displayMath:[['\\[','\\]']],
    formatError:(jax,err)=>{throw new Error(`TeX error: ${err.message}`)}});   /* a typo stops the build, so the live site keeps the last good version */
  const svg=new SVG({fontCache:'global'});
  const doc=mathjax.document(html,{InputJax:tex,OutputJax:svg});
  doc.render();
  if(![...doc.math].length)return null;                           /* no formulas: keep the file byte for byte */
  adaptor.append(adaptor.head(doc.document),svg.styleSheet(doc));
  return adaptor.doctype(doc.document)+'\n'+adaptor.outerHTML(adaptor.root(doc.document))+'\n';
}

rmSync(OUT,{recursive:true,force:true});
const files=execFileSync('git',['ls-files','-z','--cached','--others','--exclude-standard'],{encoding:'utf8'}).split('\0').filter(f=>f&&!SKIP(f));
let n=0;
for(const f of files){
  const to=join(OUT,f);
  mkdirSync(dirname(to),{recursive:true});
  if(!f.endsWith('.html')){cpSync(f,to);continue}
  const out=render(readFileSync(f,'utf8'));
  writeFileSync(to,out??readFileSync(f));
  if(out){n++;console.log('formulas set in',f)}
}
console.log(`built ${OUT}/: ${files.length} files, ${n} with formulas`);
