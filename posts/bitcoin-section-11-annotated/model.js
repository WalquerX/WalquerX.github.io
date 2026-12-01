/* The paper's model as plain functions. No DOM. */
import {RESULTS} from './data.js';

/* Every result in the tables that is the same point on the graph as result (t, z): same z and same printed P.
   z = 0, P = 1.0000000 is in both tables, so one dot stands for two rows. Returns [[t, z], ...]. */
export function samePoint(t,z){
  const tables=Object.values(RESULTS),P=tables[t].find(r=>r[0]===z)?.[1];
  return tables.flatMap((rows,i)=>rows.filter(r=>r[0]===z&&r[1]===P).map(r=>[i,r[0]]));
}

/* Equation (4): the chance that the attacker ever catches up, when he has a share q of the hash power
   and the receiver waits for z blocks. The same steps as the paper's C code. */
export function attackerP(q,z){
  const p=1-q,lambda=z*(q/p);
  let sum=1;
  for(let k=0;k<=z;k++){
    let poisson=Math.exp(-lambda);
    for(let i=1;i<=k;i++)poisson*=lambda/i;
    sum-=poisson*(1-Math.pow(q/p,z-k));
  }
  return Math.max(0,sum);   /* rounding can leave a tiny negative number */
}
