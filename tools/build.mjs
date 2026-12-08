/* Builds the published site into _site/. CI runs it on every push to master (.github/workflows/pages.yml).
   Run it yourself to check the result: npm run build, then python3 -m http.server -d _site

   Pages: every .html file in the repository, except in folders or files whose name starts with _ or . (posts/_template).
   For each page:
   - formulas: TeX \( ... \) and \[ ... \] becomes SVG (MathJax runs here, not in the reader's browser);
   - files: only the files the page uses are published, starting from its <link>, <script>, <img> and <a> tags.
       Stylesheets and classic scripts are minified; a <script type="module"> is bundled with all its imports into one file.
       Every published file gets its content's hash in its name (style.3f9a1c20b4.css), so a browser never mixes
       an old file with a new page, and no ?v= numbers are needed by hand;
   - head: a Content-Security-Policy, a canonical link and link-preview (Open Graph) tags from <title> and the description;
       the blocking scripts in <head> are joined into one file;
   - languages: a Spanish version lives at the same path under es/ (es/posts/x/ for posts/x/). When both exist,
       each gets a link to the other in its top bar and <link rel="alternate" hreflang>; when not, assets/lang.js is dropped.
       The two must have the same figures, notes, summaries, sections and formulas;
   - HTML comments are removed.
   Also sitemap.xml (every page) and robots.txt (which points to it).
   It also checks the house style of the explanations (checkStyle below; README "Writing explanations").
   The build stops with an error (and the live site keeps its last version) on: a TeX error, a missing description,
   a wrong <html lang>, a link to a page that does not exist, a file that does not exist, a translation whose structure differs. */
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {basename,dirname,extname,join,posix,relative} from 'node:path';
import {createRequire} from 'node:module';
import * as esbuild from 'esbuild';

const require=createRequire(import.meta.url);
const {mathjax}=require('mathjax-full/js/mathjax.js');
const {TeX}=require('mathjax-full/js/input/tex.js');
const {SVG}=require('mathjax-full/js/output/svg.js');
const {liteAdaptor}=require('mathjax-full/js/adaptors/liteAdaptor.js');
const {RegisterHTMLHandler}=require('mathjax-full/js/handlers/html.js');
const {AssistiveMmlHandler}=require('mathjax-full/js/a11y/assistive-mml.js');
const {AllPackages}=require('mathjax-full/js/input/tex/AllPackages.js');
require('mathjax-full/js/util/entities/all.js');    /* every HTML entity (&ldquo; ...) up front: MathJax would otherwise try to load them while parsing */

const SITE='https://walquerx.github.io';
const OUT='_site';
const TARGET='es2020';                               /* JavaScript the published files may use: every browser since 2020 */
/* Content-Security-Policy: the browser refuses anything not listed. No inline <script>, <style> or onclick="...":
   put code in a .js file and styles in a .css file. style="..." attributes are allowed (MathJax and the figures set them).
   connect-src 'self': a page may fetch files from this site (data for a figure), nothing from elsewhere.
   A page with <html data-math="live"> also allows MathJax from jsDelivr and the <style> it adds. */
const CSP=live=>[
  "default-src 'none'",
  live?"script-src 'self' https://cdn.jsdelivr.net":"script-src 'self'",
  live?"style-src 'self' 'unsafe-inline'":"style-src 'self'","style-src-attr 'unsafe-inline'",
  "font-src 'self'","img-src 'self'","connect-src 'self'","base-uri 'none'","form-action 'none'"
].join('; ');

const adaptor=liteAdaptor();
AssistiveMmlHandler(RegisterHTMLHandler(adaptor));     /* hidden MathML next to each SVG, so screen readers can read the formula */

const fail=msg=>{console.error('build failed: '+msg);process.exit(1)};
const hash=data=>createHash('sha256').update(data).digest('hex').slice(0,10);
const url=(fromDir,file)=>posix.normalize(relative(fromDir,file).split('\\').join('/'));
const local=u=>!!u&&!/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u);   /* not https:, mailto:, data:, //host or #anchor */

/* ---- pages */
const SKIP=f=>f.split('/').some(p=>p.startsWith('.')||p.startsWith('_'));
const listed=execFileSync('git',['ls-files','-z','--cached','--others','--exclude-standard'],{encoding:'utf8'}).split('\0').filter(Boolean);
const PAGES=listed.filter(f=>f.endsWith('.html')&&!SKIP(f)&&existsSync(f));
const isPage=f=>PAGES.includes(f)||PAGES.includes(join(f,'index.html'));
const addressOf=page=>SITE+'/'+(dirname(page)==='.'?'':dirname(page)+'/');

/* ---- languages: English pages anywhere, their Spanish versions at the same path under es/ */
const LANGS={en:['EN','English'],es:['ES','Español']};   /* the switch shows the code; screen readers and the tooltip get the name */
const langOf=page=>page.startsWith('es/')?'es':'en';
const twinOf=page=>{const t=langOf(page)==='es'?page.slice(3):'es/'+page;return PAGES.includes(t)?t:null};
const shapes=new Map();                              /* page -> its structure, to compare a page with its twin */
const warnings=[];

/* ---- house style for the explanations of an equation (<div class="cz">), see README "Writing explanations".
   Each rule is one that was broken before and made the explanations messy. */
const FOLDS={en:['Derivation:','Example:'],es:['Deducción:','Ejemplo:']};
function checkStyle(page,lang,source,doc,all,cls){
  const errs=[];
  if(/<[^>]*\sstyle\s*=/i.test(source.replace(/<pre[\s\S]*?<\/pre>/g,'')))
    errs.push('an inline style="..." attribute: give the element a class and style it in style.css or figures.css');
  const text=n=>{const t=[];(function w(x){for(const c of adaptor.childNodes(x)){const k=adaptor.kind(c);if(k==='#text')t.push(adaptor.value(c));else if(k!=='#comment')w(c)}})(n);
    return t.join(' ').replace(/\s+/g,' ').trim()};                /* the text, with a space between elements (table cells!) */
  const prevEl=n=>{let x=n;do x=adaptor.previous?adaptor.previous(x):null;while(x&&adaptor.kind(x)==='#text');return x};
  for(const cz of all('div').filter(e=>cls(e,'cz'))){
    const fig=adaptor.getAttribute(adaptor.parent(cz),'id')||'?';
    /* the hint sits right under the coloured equation */
    const hint=adaptor.childNodes(cz).find(e=>adaptor.kind(e)==='p'&&cls(e,'hint'));
    if(hint){const prev=prevEl(hint);if(!prev||!cls(prev,'eqrow'))errs.push(`${fig}: the hint (p.hint) must come right after the coloured equation (div.eqrow)`)}
    /* every fold is named "Derivation: ..." or "Example: ..." */
    const sub=[];(function w(n){for(const c of adaptor.childNodes(n))if(!['#text','#comment'].includes(adaptor.kind(c))){sub.push(c);w(c)}})(cz);
    for(const sm of sub.filter(e=>adaptor.kind(e)==='summary')){
      const t=text(sm);if(!FOLDS[lang].some(f=>t.startsWith(f)))errs.push(`${fig}: fold "${t}" must start with ${FOLDS[lang].join(' or ')}`);
    }
    /* numbers: 1000 and 1 000 000, never 1,000 */
    const m=text(cz).match(/\b\d{1,3},\d{3}\b/);if(m)errs.push(`${fig}: write ${m[0]} without the comma (1000, 1 000 000)`);
    /* a "Why" answer is short; examples and derivations go in a fold under it (tables are not counted: they are scanned, not read) */
    for(const dd of sub.filter(e=>adaptor.kind(e)==='dd')){
      let words=0;(function w(n){for(const c of adaptor.childNodes(n)){const k=adaptor.kind(c);
        if(k==='#text')words+=adaptor.value(c).split(/\s+/).filter(Boolean).length;
        else if(!['#comment','details','mjx-container','table'].includes(k))w(c)}})(dd);
      if(words>120)warnings.push(`${page} ${fig}: a "Why" answer has ${words} words outside folds; keep it short and move the rest into a fold`);
    }
  }
  /* a single letter in the text is <i>k</i>, not \(k\); the math font is for formulas */
  for(const item of doc.math){
    if(item.display||!/^\s*(?:[A-Za-z]|\\lambda)\s*$/.test(item.math))continue;
    let n=item.typesetRoot,inCz=false;while(n){if(adaptor.kind(n)!=='#text'&&cls(n,'cz')){inCz=true;break}n=adaptor.parent(n)}
    if(inCz)errs.push(`\\(${item.math.trim()}\\) in an explanation: write it as <i>${item.math.trim().replace('\\lambda','&lambda;')}</i> (or &lambda;)`);
  }
  if(errs.length)fail(`${page} breaks the house style:\n  `+[...new Set(errs)].join('\n  '));
}

/* ---- published files: asset(source path, kind) writes it once, under its hashed name, and returns the output path */
const done=new Map();
function emit(src,data){
  const ext=extname(src),out=join(dirname(src),`${basename(src,ext)}.${hash(data)}${ext}`);
  mkdirSync(join(OUT,dirname(out)),{recursive:true});
  writeFileSync(join(OUT,out),data);
  return out;
}
async function asset(src,kind){
  const key=kind+':'+src;
  if(done.has(key))return done.get(key);
  if(!existsSync(src))fail(`missing file ${src}`);
  let data=readFileSync(src);
  if(kind==='css'){
    const css=(await esbuild.transform(data.toString(),{loader:'css',minify:true})).code;
    data=await replaceAsync(css,/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,
      async(m,q,u)=>local(u)?`url(${url(dirname(src),await asset(join(dirname(src),u),'file'))})`:m);
  }
  else if(kind==='js')data=(await esbuild.transform(data.toString(),{loader:'js',minify:true,target:TARGET})).code;
  else if(kind==='module'){
    const r=await esbuild.build({entryPoints:[src],bundle:true,format:'esm',minify:true,target:TARGET,write:false,logLevel:'silent'}).catch(e=>fail(e.message));
    data=r.outputFiles[0].contents;
  }
  const out=emit(src,data);
  done.set(key,out);
  return out;
}
async function replaceAsync(s,re,fn){
  const parts=[];let last=0;
  for(const m of s.matchAll(re)){parts.push(s.slice(last,m.index),await fn(...m));last=m.index+m[0].length}
  return parts.join('')+s.slice(last);
}

/* ---- one page */
function walk(node,fn){
  for(const c of [...adaptor.childNodes(node)]){fn(c);if(!['#text','#comment'].includes(adaptor.kind(c)))walk(c,fn)}
}
async function build(page){
  const dir=dirname(page);
  const tex=new TeX({packages:AllPackages.filter(p=>p!=='noerrors'&&p!=='noundefined'),
    inlineMath:[['\\(','\\)']],displayMath:[['\\[','\\]']],
    formatError:(jax,err)=>fail(`TeX error in ${page}: ${err.message}`)});
  const svg=new SVG({fontCache:'global'});
  const source=readFileSync(page,'utf8');
  const doc=mathjax.document(source,{InputJax:tex,OutputJax:svg});
  doc.render();
  const d=doc.document,head=adaptor.head(d),html=adaptor.root(d),formulas=[...doc.math].length;
  const lang=langOf(page),twin=twinOf(page);
  if(adaptor.getAttribute(html,'lang')!==lang)fail(`${page} needs <html lang="${lang}">`);

  /* its structure: the same in both languages, or the build stops (see the end of this file) */
  const all=tag=>{const r=[];walk(html,n=>{if(adaptor.kind(n)===tag)r.push(n)});return r};
  const attrs=(els,a)=>els.map(e=>adaptor.getAttribute(e,a)).filter(Boolean);
  const cls=(e,c)=>(adaptor.getAttribute(e,'class')||'').split(/\s+/).includes(c);
  checkStyle(page,lang,source,doc,all,cls);
  shapes.set(page,{
    'figures (section.figure ids)':attrs(all('section').filter(e=>cls(e,'figure')),'id').join(' '),
    'notes (template data-note)':attrs(all('template'),'data-note').sort().join(' '),
    'note links (a.note-ref data-note)':[...new Set(attrs(all('a').filter(e=>cls(e,'note-ref')),'data-note'))].sort().join(' '),
    'summaries (aside.gloss)':all('aside').filter(e=>cls(e,'gloss')).length,
    'sections (h2.sec)':all('h2').filter(e=>cls(e,'sec')).length,
    'formulas':formulas
  });

  /* formula styles: MathJax puts them in a <style> (which the security policy refuses); move them to one shared file */
  const built=new Set();                             /* elements this build added, already pointing at published files */
  const style=adaptor.tags(head,'style').find(s=>adaptor.getAttribute(s,'id')==='MJX-SVG-styles');
  if(style){
    if(!done.has('mathjax'))done.set('mathjax',emit('assets/mathjax.css',(await esbuild.transform(adaptor.textContent(style),{loader:'css',minify:true})).code));
    const link=adaptor.node('link',{rel:'stylesheet',href:url(dir,done.get('mathjax'))});built.add(link);
    adaptor.insert(link,style);
    adaptor.remove(style);
  }
  /* assets/math.js has nothing left to do on a built page, unless the page writes TeX live (<html data-math="live">) */
  const live=adaptor.getAttribute(adaptor.root(d),'data-math')==='live';
  if(!live)
    for(const s of adaptor.tags(head,'script'))if(/(^|\/)assets\/math\.js$/.test(adaptor.getAttribute(s,'src')||''))adaptor.remove(s);

  /* the other language: a link to it in the top bar, or no language script at all */
  if(twin){
    let bar=all('nav').find(e=>cls(e,'back'));
    if(!bar){bar=adaptor.node('nav',{class:'back'});const main=all('main')[0]||adaptor.body(d);adaptor.insert(bar,adaptor.firstChild(main))}
    const tl=langOf(twin);
    adaptor.append(bar,adaptor.node('a',{class:'lang-switch',href:url(dir,dirname(twin))+'/',hreflang:tl,lang:tl,title:LANGS[tl][1],'aria-label':LANGS[tl][1]},[adaptor.text(LANGS[tl][0])]));
  }else for(const s of adaptor.tags(head,'script'))if(/(^|\/)assets\/lang\.js$/.test(adaptor.getAttribute(s,'src')||''))adaptor.remove(s);

  /* the scripts that block drawing (in <head>, without defer): one file instead of several */
  const blocking=adaptor.tags(head,'script').filter(e=>local(adaptor.getAttribute(e,'src'))&&!adaptor.hasAttribute(e,'defer')
    &&!adaptor.hasAttribute(e,'async')&&adaptor.getAttribute(e,'type')!=='module');
  if(blocking.length>1){
    const srcs=blocking.map(e=>posix.normalize(join(dir,adaptor.getAttribute(e,'src'))));
    const key='head:'+srcs.join(',');
    if(!done.has(key)){
      for(const f of srcs)if(!existsSync(f))fail(`missing file ${f}`);
      const js=(await esbuild.transform(srcs.map(f=>readFileSync(f,'utf8')).join(';\n'),{loader:'js',minify:true,target:TARGET})).code;
      done.set(key,emit(join(dirname(srcs[0]),'head.js'),js));
    }
    adaptor.setAttribute(blocking[0],'src',url(dir,done.get(key)));built.add(blocking[0]);
    blocking.slice(1).forEach(e=>adaptor.remove(e));
  }

  /* comments out; every file the page uses, published and renamed */
  const els=[];
  walk(adaptor.root(d),n=>{const k=adaptor.kind(n);if(k==='#comment')adaptor.remove(n);else if(k!=='#text')els.push(n)});
  for(const el of els){
    const attr=['href','src'].find(a=>adaptor.getAttribute(el,a)),u=attr&&adaptor.getAttribute(el,attr);
    if(!local(u)||built.has(el))continue;
    const path=u.replace(/[?#].*$/,''),suffix=u.slice(path.length),src=posix.normalize(join(dir,path));
    if(path===''||path.endsWith('/')||path.endsWith('.html')){                     /* a link to a page */
      if(!isPage(path.endsWith('.html')?src:join(src,'index.html')))fail(`${page} links to ${u}, which is not a published page`);
      continue;
    }
    const tag=adaptor.kind(el),rel=(adaptor.getAttribute(el,'rel')||'').split(/\s+/);
    const kind=tag==='link'&&rel.includes('stylesheet')?'css':tag==='script'?(adaptor.getAttribute(el,'type')==='module'?'module':'js'):'file';
    adaptor.setAttribute(el,attr,url(dir,await asset(src,kind))+suffix);
  }

  /* head: the security policy right after the charset, then the canonical address and link previews */
  const meta=name=>adaptor.tags(head,'meta').find(m=>adaptor.getAttribute(m,'name')===name);
  const desc=meta('description')&&adaptor.getAttribute(meta('description'),'content');
  if(!desc||desc.startsWith('TO WRITE'))fail(`${page} needs <meta name="description" content="..."> (one sentence about the page)`);
  const titleEl=adaptor.tags(head,'title')[0],title=titleEl&&adaptor.textContent(titleEl);
  if(!title)fail(`${page} needs a <title>`);
  const address=addressOf(page);
  const charset=adaptor.tags(head,'meta').find(m=>adaptor.getAttribute(m,'charset'));
  if(!charset)fail(`${page} needs <meta charset="utf-8"> first in <head>`);
  const csp=adaptor.node('meta',{'http-equiv':'Content-Security-Policy',content:CSP(live)});
  adaptor.insert(csp,adaptor.next(charset));
  if(twin){                                          /* both versions, for search engines and assets/lang.js; before the scripts */
    const versions=[[lang,page],[langOf(twin),twin]].sort(),after=adaptor.next(csp);
    for(const[l,p]of versions)adaptor.insert(adaptor.node('link',{rel:'alternate',hreflang:l,href:addressOf(p)}),after);
    adaptor.insert(adaptor.node('link',{rel:'alternate',hreflang:'x-default',href:addressOf(lang==='en'?page:twin)}),after);
  }
  for(const [k,v] of [['og:type',dir==='.'||dir==='es'?'website':'article'],['og:locale',lang==='es'?'es_ES':'en_US'],['og:title',title],['og:description',desc],['og:url',address]])
    adaptor.append(head,adaptor.node('meta',{property:k,content:v}));
  adaptor.append(head,adaptor.node('link',{rel:'canonical',href:address}));

  mkdirSync(join(OUT,dir),{recursive:true});
  writeFileSync(join(OUT,page),adaptor.doctype(d)+'\n'+adaptor.outerHTML(adaptor.root(d))+'\n');
  return formulas;
}

rmSync(OUT,{recursive:true,force:true});
for(const page of PAGES){
  const n=await build(page);
  console.log(page+(n?`: ${n} formulas`:''));
}
/* a page and its translation must have the same structure: same figures, notes, note links, summaries, sections, formulas.
   It catches a figure or a note added in one language and forgotten in the other; it cannot check the words. */
const drift=[];
for(const page of PAGES.filter(p=>langOf(p)==='en'&&twinOf(p))){
  const a=shapes.get(page),b=shapes.get(twinOf(page));
  for(const k in a)if(a[k]!==b[k])drift.push(`  ${k}:\n    ${page}: ${a[k]}\n    ${twinOf(page)}: ${b[k]}`);
}
if(drift.length)fail('a page and its translation differ:\n'+drift.join('\n'));

/* for search engines: every page's address, and where that list is */
writeFileSync(join(OUT,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  +PAGES.map(p=>`<url><loc>${addressOf(p)}</loc></url>\n`).join('')+'</urlset>\n');
writeFileSync(join(OUT,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
for(const w of warnings)console.warn('warning: '+w);
console.log(`built ${OUT}/: ${PAGES.length} pages, ${done.size} other files`);
