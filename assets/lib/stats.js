/* Small number helpers: a seeded random generator, a confidence interval, and number formatting. */

/* seeded random numbers in [0,1): the same seed always gives the same sequence */
export function rng(seed){let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}

/* 95% interval for a chance, from w successes out of n tries */
export function wilson(w,n){const z=1.96,p=w/n,d=1+z*z/n,c=p+z*z/(2*n),h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));return[Math.max(0,(c-h)/d),Math.min(1,(c+h)/d)]}

/* a chance as "all", "37%" or "1 in 2.5M" */
export const fmtP=p=>p>=0.995?'all':p>=0.1?Math.round(p*100)+'%':'1 in '+(1/p>=1e9?(1/p/1e9>=100?Math.round(1/p/1e9):(1/p/1e9).toPrecision(2))+'B':1/p>=1e6?(1/p/1e6>=100?Math.round(1/p/1e6):(1/p/1e6).toPrecision(2))+'M':1/p>=1e4?Math.round(1/p/1000)+'k':Math.round(1/p).toLocaleString('en'));

/* a chance as a percentage with enough digits to read it */
export const pct=p=>p===undefined?'–':p>=0.01?(p*100).toFixed(1)+'%':p>=0.0001?(p*100).toFixed(2)+'%':(p*100).toFixed(4)+'%';
