/* Figure: the results tables as a graph, in a fold-out under them.
   One line per table: P from equation (4) for z = 0 ... 50, at the q that table's caption shows now (store.rq).
   Hollow dots: the paper's own values. They stay put, so a line moved away from them shows the change.
   A selected row is marked where the table's value is now: on the paper's dot, or on the moved line if q was changed.
   y is a linear scale by default (gridlines 0, 0.2 ... 1). The log scale has a gridline at every power of ten, labelled with plain decimals.
   store.scale is 'log' or 'linear': the reader switches it by clicking the y-axis label or the word in the note under the graph.
   Each line is labelled directly (q and the attacker's share of the hash power); the legend only explains the dots.
   Pointing shows the values at one z. Clicking a dot selects that row (store.sel = {t, z}); clicking a table row selects its dot. */
import {RESULTS} from '../data.js';
import {attackerP,samePoint} from '../model.js';
import {text} from '../../../assets/lib/chart.js';

const ZMAX=50,LMIN=-7;                                        /* y from 1 down to 0.0000001 */
/* Size: on wide screens a 700 x 460 drawing scaled to fit. On narrow screens it is drawn at the real width,
   so its text keeps its real size (a scaled-down drawing had 6px text on a phone). Set at each draw. */
const WIDE={W:700,H:460,m:{l:84,r:72,t:30,b:50}};
let W=WIDE.W,H=WIDE.H,m=WIDE.m,narrow=false;
const size=svg=>{
  const w=Math.round(svg.getBoundingClientRect().width);
  narrow=w>0&&w<560;
  if(narrow){W=w;H=Math.round(Math.max(380,w*1.25));m={l:84,r:14,t:30,b:50}}else({W,H,m}=WIDE);
};
const PAPER=Object.entries(RESULTS);                          /* [[q, rows], ...] in table order */
const sx=z=>m.l+z/ZMAX*(W-m.l-m.r);
let lin=false;                                                /* set at the start of each draw from store.scale */
const sy=P=>lin?m.t+(1-P)*(H-m.t-m.b):m.t+(-Math.log10(P))/(-LMIN)*(H-m.t-m.b);
const visible=P=>lin||P>=10**LMIN;                            /* on a log scale, values below 0.0000001 are off the chart */
const fmt=P=>P>=1e-7?P.toFixed(7):'< 0.0000001';
const T=(x,y,s,o)=>text(x,y,s,{size:13,...o});   /* the shared text helper, a little larger than its default */

export function mount(root,store,{UI:{graph:G}}){
  const svg=root.querySelector('svg.graph'),tip=root.querySelector('.gtip'),legend=root.querySelector('.glegend');

  const scaleWord=root.querySelector('.scale-word');
  const draw=()=>{
    size(svg);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const {rq,sel,scale}=store.get();
    const picked=sel?samePoint(sel.t,sel.z):[];   /* all the results at the selected point */
    lin=scale==='linear';root.dataset.scale=scale;
    const tip2=G.scaleTip(lin);   /* hover text, on the axis label and on the word in the note */
    scaleWord.title=tip2;
    let g='';
    const ticks=lin?[0,0.2,0.4,0.6,0.8,1].map(v=>[v,v.toFixed(1)])      /* linear: 0, 0.2 ... 1 */
      :Array.from({length:-LMIN+1},(_,k)=>[10**-k,(10**-k).toFixed(k)]);   /* log: a gridline at every power of ten, 1, 0.1, 0.01 ... */
    for(const[v,label]of ticks)
      g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${sy(v)}" y2="${sy(v)}" style="stroke:var(--rule)"/>`+T(m.l-8,sy(v)+4,label,{anchor:'end'});
    for(let z=0;z<=ZMAX;z+=10)g+=T(sx(z),H-m.b+20,z,{anchor:'middle'});
    g+=T((m.l+W-m.r)/2,H-8,G.xAxis,{anchor:'middle',fill:'var(--ink)'});
    g+=`<text transform="translate(16 ${(m.t+H-m.b)/2}) rotate(-90)" text-anchor="middle" font-size="${narrow?12:13}" style="fill:var(--ink)"><title>${tip2}</title>${G.yAxis} · <tspan class="scale-toggle" text-decoration="underline" style="cursor:pointer">${G.scale(lin)}</tspan></text>`;
    PAPER.forEach(([q0,rows],i)=>{
      const q=rq[i],pts=[];
      for(let z=0;z<=ZMAX;z++){const P=attackerP(q,z);if(!visible(P))break;pts.push([z,P])}
      g+=`<path d="${pts.map(([z,P],j)=>(j?'L':'M')+sx(z).toFixed(1)+' '+sy(P).toFixed(1)).join('')}" fill="none" stroke-width="2" stroke-linejoin="round" style="stroke:var(--s${i+1})"/>`;
      const moved=q!==+q0;                                      /* the reader changed this table's q */
      for(const[z,P]of rows){
        const on=picked.some(([t,zz])=>t===i&&zz===z),big=on&&!moved;
        if(visible(+P))g+=`<circle cx="${sx(z)}" cy="${sy(+P)}" r="${big?7:4.5}" stroke-width="${big?2.5:1.5}" style="fill:${big?`var(--s${i+1})`:'var(--bg)'};stroke:var(--s${i+1})"/>`;
        if(!on)continue;
        /* the selected point is where the table's value is now: the paper's dot, or, if q was changed, a point on the moved line */
        const v=moved?attackerP(q,z):+P,shown=moved?v.toFixed(7):P;
        if(!visible(v))continue;
        if(moved)g+=`<circle cx="${sx(z)}" cy="${sy(v)}" r="7" stroke-width="2.5" style="fill:var(--s${i+1});stroke:var(--s${i+1})"/>`;
        if(sel.t===i)g+=T(sx(z)+(z>ZMAX*0.6?-12:12),sy(v)-12,`<tspan font-style="italic">z</tspan> = ${z}, <tspan font-style="italic">P</tspan> = ${shown}`,{anchor:z>ZMAX*0.6?'end':'start',fill:'var(--ink)',weight:700});
      }
      /* direct label. Log: at the end of the line. Linear: both lines end at the bottom, so label where the line is still high (P below 0.25, 0.5). */
      const[zl,Pl]=lin?pts.find(([,P])=>P<0.25+0.25*i)||pts[pts.length-1]:pts[pts.length-1];   /* linear: each line labelled at a different height, so labels never stack */
      const label=G.line(+q.toFixed(2),Math.round(q*100));
      if(narrow&&sx(zl)>W/2)   /* narrow: no room on the right, so the label ends at the line, above it */
        g+=T(sx(zl)-4,sy(Pl)-10,label,{anchor:'end',fill:'var(--ink)'});
      else g+=T(sx(zl)+8,sy(Pl)+(lin?-8:zl===ZMAX?4:-6),   /* log, at the right edge: beside the end; at the bottom: above the end, clear of the z labels */
        label,{anchor:'start',fill:'var(--ink)'});
    });
    g+=`<line class="gx" y1="${m.t}" y2="${H-m.b}" style="stroke:var(--mute)" visibility="hidden"/><rect class="ghit" x="${m.l}" y="0" width="${W-m.l-m.r}" height="${H}" fill="transparent"/>`;
    svg.innerHTML=g;
    legend.innerHTML=`<span><i class="dot"></i>${G.paperDots}</span>`;   /* the lines carry their own labels */
  };

  /* pointing: a vertical line at the nearest z, and the values there */
  svg.addEventListener('pointermove',e=>{
    const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;
    if(x<m.l||x>W-m.r){hide();return}
    const z=Math.round((x-m.l)/(W-m.l-m.r)*ZMAX),rq=store.get().rq,gx=svg.querySelector('.gx');
    gx.setAttribute('x1',sx(z));gx.setAttribute('x2',sx(z));gx.setAttribute('visibility','visible');
    tip.innerHTML=`<b><i>z</i> = ${z}</b>`+rq.map((q,i)=>`<div><i class="sw" style="background:var(--s${i+1})"></i><i>q</i> = ${+q.toFixed(2)}: ${fmt(attackerP(q,z))}</div>`).join('');
    tip.hidden=false;
    const left=sx(z)/W*r.width;
    tip.style.left=Math.min(Math.max(0,left+12),r.width-tip.offsetWidth)+'px';
  });
  /* the table point nearest to a pointer position, within reach (or null): the paper's dot, or the point on a moved line */
  const dotAt=e=>{
    const r=svg.getBoundingClientRect(),k=W/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;
    let best=null,d2=16*16;
    const rq=store.get().rq;
    PAPER.forEach(([q0,rows],t)=>rows.forEach(([z,P])=>{
      const v=rq[t]===+q0?+P:attackerP(rq[t],z);   /* the point of this table row as the table shows it now */
      if(!visible(v))return;
      const d=(sx(z)-x)**2+(sy(v)-y)**2;
      if(d<d2){d2=d;best={t,z}}
    }));
    return best;
  };
  const toggleScale=()=>store.set({scale:store.get().scale==='log'?'linear':'log'});
  scaleWord.addEventListener('click',toggleScale);
  svg.addEventListener('click',e=>{
    if(e.target.closest('.scale-toggle')){toggleScale();return}   /* the underlined words in the y-axis label */
    const hit=dotAt(e),cur=store.get().sel;
    store.set({sel:hit&&!(cur&&cur.t===hit.t&&cur.z===hit.z)?hit:null});   /* a second click on the same dot clears it */
  });
  svg.addEventListener('pointermove',e=>{svg.style.cursor=dotAt(e)?'pointer':''});
  const hide=()=>{tip.hidden=true;const gx=svg.querySelector('.gx');if(gx)gx.setAttribute('visibility','hidden')};
  svg.addEventListener('pointerleave',hide);

  store.subscribe(['rq','sel','scale'],draw);
  /* redraw when the width changes (phone turned) or the fold opens (closed, the graph has no width) */
  let lastW=0;
  new ResizeObserver(()=>{const w=Math.round(svg.getBoundingClientRect().width);if(w&&w!==lastW){lastW=w;draw()}}).observe(svg);
  draw();
}
