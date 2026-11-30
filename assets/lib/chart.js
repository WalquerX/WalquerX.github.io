/* Helpers for hand-drawn SVG charts. Each returns a string to put in svg.innerHTML.
   A chart's margins are an object like {l:34, r:12, t:12, b:30} (left, right, top, bottom). */

/* a round step (1, 2, 5, 10, ...) that gives about five gridlines between lo and hi */
export function niceStep(lo,hi){const r=(hi-lo)/5,mm=10**Math.floor(Math.log10(r)),f=r/mm;return Math.max(1,(f<1.5?1:f<3.5?2:f<7.5?5:10)*mm)}

/* a small label. Options: anchor ('end', 'middle'), fill (a CSS colour), weight, baseline, size (default 11) */
export const text=(x,y,s,{anchor,fill='var(--mute)',weight,baseline,size=11}={})=>
  `<text x="${x}" y="${y}"${anchor?` text-anchor="${anchor}"`:''} font-size="${size}"${weight?` font-weight="${weight}"`:''}${baseline?` dominant-baseline="${baseline}"`:''} style="fill:${fill}">${s}</text>`;

/* horizontal gridlines with number labels on the left. sy turns a value into a y position. */
export function yGrid(m,W,sy,lo,hi){
  let g='';const stp=niceStep(lo,hi);
  for(let v=Math.ceil(lo/stp)*stp;v<=hi;v+=stp)
    g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${sy(v)}" y2="${sy(v)}" style="stroke:var(--rule)"/>`+text(m.l-6,sy(v)+4,v,{anchor:'end'});
  return g;
}

/* the d attribute of a line through values; sx turns an index into x, sy a value into y */
export const linePath=(vals,sx,sy)=>vals.map((v,i)=>(i?'L':'M')+sx(i).toFixed(1)+' '+sy(v).toFixed(1)).join('');
