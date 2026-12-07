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
   - HTML comments are removed.
   Also sitemap.xml (every page) and robots.txt (which points to it).
   The build stops with an error (and the live site keeps its last version) on: a TeX error, a missing description,
   a link to a page that does not exist, a file that does not exist. */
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
  const doc=mathjax.document(readFileSync(page,'utf8'),{InputJax:tex,OutputJax:svg});
  doc.render();
  const d=doc.document,head=adaptor.head(d),formulas=[...doc.math].length;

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
  const address=SITE+'/'+(dir==='.'?'':dir+'/');
  const charset=adaptor.tags(head,'meta').find(m=>adaptor.getAttribute(m,'charset'));
  if(!charset)fail(`${page} needs <meta charset="utf-8"> first in <head>`);
  adaptor.insert(adaptor.node('meta',{'http-equiv':'Content-Security-Policy',content:CSP(live)}),adaptor.next(charset));
  for(const [k,v] of [['og:type',dir==='.'?'website':'article'],['og:title',title],['og:description',desc],['og:url',address]])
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
/* for search engines: every page's address, and where that list is */
const address=page=>SITE+'/'+(dirname(page)==='.'?'':dirname(page)+'/');
writeFileSync(join(OUT,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  +PAGES.map(p=>`<url><loc>${address(p)}</loc></url>\n`).join('')+'</urlset>\n');
writeFileSync(join(OUT,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built ${OUT}/: ${PAGES.length} pages, ${done.size} other files`);
