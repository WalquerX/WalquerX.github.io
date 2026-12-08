/* The English words of the post's figures: quiz, symbol tooltips and interface. main.js loads this file.
   text.es.js has the same names in Spanish. Keep the two files in the same order, so they are easy to compare. */

/* Quiz and flashcards. a = index of the correct option. Keep options of similar length and vary the position of the correct one. */
export const QUESTIONS=[
{"t": "Principle", "q": "An attacker with more hash power than the honest nodes rewrites the chain. What can he do?", "o": ["Create new coins out of nothing at all", "Spend coins from other people’s addresses", "Take back money he recently spent himself", "Change the rules that make a block valid"], "a": 2, "x": "Honest nodes reject invalid transactions and blocks. So he can only replace one of his own recent transactions: a double spend."},
{"t": "Principle", "q": "How does the paper model the race between the honest chain and the attacker’s chain?", "o": ["Each block moves the gap by one, up or down", "Each block moves the gap by a random amount", "The gap changes at a fixed speed per hour", "The chain with the next block wins the race"], "a": 0, "x": "It is a binomial random walk: an honest block makes the gap one larger, an attacker block makes it one smaller."},
{"t": "Shape", "q": "When p > q, how does q<sub>z</sub> change as z grows?", "o": ["It falls in a straight line down to zero", "It stays near 1 for a while, then drops", "It falls quickly at first, then stays flat", "It falls by the same factor for each block"], "a": 3, "x": "q<sub>z</sub> = (q/p)<sup>z</sup>. Each extra block multiplies it by q/p. This is exponential decay: a straight line on a log scale."},
{"t": "Shape", "q": "What is q<sub>z</sub> when the attacker has 50% or more of the hash power?", "o": ["1 for every value of z", "1/2 for every value of z", "(q/p)<sup>z</sup>, but more slowly", "0 once z is large enough"], "a": 0, "x": "If p ≤ q nothing pushes the gap away from him. With unlimited time he catches up for certain. Waiting longer does not help the receiver."},
{"t": "Shape", "q": "The P < 0.1% table needs z = 5 for q = 0.10 but z = 340 for q = 0.45. What shape does this show?", "o": ["z grows slowly and evenly as q grows", "z grows faster and faster as q nears 0.5", "z grows in proportion to the value of q", "z falls again once q passes about 0.3"], "a": 1, "x": "As q nears 0.5, q/p nears 1, so each extra block reduces the risk less. The required z goes to infinity as q goes to 0.5."},
{"t": "Principle", "q": "Why does the receiver give the sender a new public key shortly before signing?", "o": ["So the sender cannot see the receiver’s funds", "So the payment needs fewer confirmations", "So the honest nodes can identify the sender", "So the sender cannot build a chain in advance"], "a": 3, "x": "Without it, the sender could mine a secret chain for a long time, wait until he is lucky enough to be far ahead, and only then send the payment."},
{"t": "Principle", "q": "Why can the attacker’s progress be modelled with a Poisson distribution?", "o": ["Mining has no memory: each try is a new random try", "The attacker mines on a fixed, known schedule", "Each block takes exactly ten minutes to find", "The honest nodes see and report his progress"], "a": 0, "x": "SHA-256 acts like a random function, so each hash try has the same tiny chance, independent of earlier tries. Many such tries give a Poisson count."},
{"t": "Principle", "q": "On this page, q/p has three readings. Which one is NOT a reading of q/p?", "o": ["The attacker’s odds of finding the next block", "His mining speed divided by the honest speed", "The fraction of all blocks that are his blocks", "His chance to ever win back one block, if p > q"], "a": 2, "x": "The fraction of all blocks that are his is q, not q/p. The odds, the speed ratio and the one-block catch-up chance are all q/p."},
{"t": "Notation", "q": "In q<sub>z</sub>, what does the small z (the subscript) tell you?", "o": ["That q is raised to the power z", "That q is multiplied by z blocks", "That the chance is for a gap of z", "That z is the attacker’s number of blocks"], "a": 2, "x": "A subscript is a label, not an operation. q<sub>z</sub> is one number for each gap z. Do not confuse it with q<sup>z</sup>."},
{"t": "Notation", "q": "What does Σ with k = 0 below it and z above it tell you to do?", "o": ["Add the terms for k = 0, 1, 2, … up to z", "Multiply the terms for k = 0, 1, 2, … up to z", "Add the terms for k = 1 up to z − 1", "Find the average of k from 0 to z"], "a": 0, "x": "Σ means add. The value below is where k starts, the value above is where it stops. Both ends are included."},
{"t": "Notation", "q": "What are 3! and 0!?", "o": ["3! = 3 and 0! = 1", "3! = 6 and 0! = 0", "3! = 9 and 0! = 1", "3! = 6 and 0! = 1"], "a": 3, "x": "k! = 1 × 2 × … × k, so 3! = 6. By definition 0! = 1, which makes the Poisson term for k = 0 equal to e<sup>−λ</sup>."},
{"t": "Notation", "q": "What does P(catch up | k) mean?", "o": ["The chance to catch up, divided by the number k", "The chance to catch up, given he has k blocks", "The chance of k blocks, given he caught up", "The chance to catch up or to have k blocks"], "a": 1, "x": "The bar | means “given that”. It is the chance to catch up when we already know that he has k blocks."},
{"t": "Notation", "q": "In the derivation of equation (1), x = q + p·x². What does x² stand for?", "o": ["The chance to lose two blocks in a row", "The square of the attacker’s hash power", "The chance to close a gap of two blocks", "The chance that both sides find a block"], "a": 2, "x": "After an honest block the gap is two. He must close one block (x), then one more (x again), so x · x."},
{"t": "Intuition", "q": "The attacker’s share of the hash power doubles, from 10% to 20%. What happens to his odds q/p?", "o": ["They just double, from 1/9 to 2/9", "They more than double, from 1/9 to 1/4", "They grow a little, from 1/9 to 1/8", "They stay the same, because p + q = 1"], "a": 1, "x": "p falls when q grows, so the odds q/(1 − q) grow faster than q. Near q = 0.5 the odds go to 1, which is why the risk explodes there."},
{"t": "Intuition", "q": "The receiver waits for twice as many blocks (z doubles). What happens to λ?", "o": ["λ stays the same, as q and p do not change", "λ is halved, as the attacker falls behind", "λ doubles too: it grows in proportion to z", "λ grows four times, as both sides mine"], "a": 2, "x": "λ = z · q/p. More waiting gives the attacker more time, so his expected progress grows with z. The risk still falls, because the gap grows faster than his expected progress."},
{"t": "Intuition", "q": "When λ is below 1, what is the most likely number of blocks the attacker has found?", "o": ["Exactly λ blocks, rounded to a whole number", "One block, because he always finds some", "All values of k are about equally likely", "Zero: the chances fall from k = 0 upward"], "a": 3, "x": "Each Poisson chance is the one before it times λ/k. When λ < 1 that factor is always below 1, so k = 0 is the most likely value and the chances only fall."},
{"t": "Intuition", "q": "With z = 0 (no blocks after the transaction yet), what is the attacker’s chance in this model?", "o": ["1, as an equal length counts as caught up", "q, his chance to find the next block", "q/p, his odds of finding the next block", "0, as his secret chain has not started"], "a": 0, "x": "With z = 0 the gap is already 0, and the model counts a tie as catching up. The table starts at P = 1 for z = 0: a payment with no confirmations gives no protection."},
{"t": "Principle", "q": "Why is equation (3) different from putting k = λ into equation (1)?", "o": ["The Poisson chances do not add up to 1 in total", "The average chance is not the chance at average k", "Equation (1) works only when k is a whole number", "The attacker’s real k is always a lot larger than λ"], "a": 1, "x": "The catch-up chance grows very fast with k, so rare large head starts count much more. For q = 0.1, z = 6 the sum is about 30 times the value at k = λ."},
{"t": "Shape", "q": "In the worked example (q = 0.1, z = 6), which values of k add most to the attack chance?", "o": ["k = 0 to 2, because they are the most likely", "k = 7 and more, because success is certain", "All values of k add about the same amount", "k = 4 to 6: unlikely, but strong head starts"], "a": 3, "x": "Likely small k leave a gap too large to close. Most of the total comes from rare head starts near z: the “lucky lunge forward early on”."},
{"t": "Principle", "q": "Why does equation (4) need only z + 1 terms?", "o": ["For k > z he cannot fail, so those terms are 0", "For k > z the Poisson chance is exactly equal to 0", "The paper decides to ignore all k larger than z", "For k > z the attacker simply stops the attack"], "a": 0, "x": "Equation (4) adds up failures. If he is already ahead, his chance to fail is 0. The infinite tail disappears; its Poisson chances are still above 0."},
{"t": "Shape", "q": "In the q = 0.1 table, each extra block multiplies P by about 0.27, not by q/p = 1/9. Why?", "o": ["The table has rounding errors at small values", "The honest nodes slow down a little as z grows", "While the receiver waits, the attacker mines", "The receiver checks fewer blocks at each step"], "a": 2, "x": "Each extra block makes the gap one larger, but in that time the attacker is expected to find q/p more blocks (λ grows). So the risk falls more slowly than (q/p)<sup>z</sup>."},
{"t": "Principle", "q": "The paper fixes the time for z honest blocks at its average. What does a full model show?", "o": ["The attacker’s chances are somewhat lower", "The attacker’s chances are somewhat higher", "The attacker’s chances do not change at all", "The attacker can then no longer catch up"], "a": 1, "x": "The time is random too. In the slow cases the attacker has more time. With that included, his count is negative binomial and his chances are somewhat higher."}
];

/* Symbol tooltips (figures/symbols.js). Key = the symbol's name in the text; label = how it shows in the tooltip.
   p, q, qz: the paper's own definitions. z, k, λ: the "where" lines of equations (2) and (3). */
export const SYMBOLS={
  p:{label:'<i>p</i>',def:'probability an honest node finds the next block'},
  q:{label:'<i>q</i>',def:'probability the attacker finds the next block'},
  qz:{label:'<i>q<sub>z</sub></i>',def:'probability the attacker will ever catch up from <i>z</i> blocks behind'},
  z:{label:'<i>z</i>',def:'the number of blocks added after the transaction'},
  k:{label:'<i>k</i>',def:'the number of blocks the attacker may have found so far'},
  lambda:{label:'&lambda;',def:'the number of blocks the attacker is expected to have found while the recipient waits (equation 2: &lambda; = <i>z</i>&middot;<i>q</i>/<i>p</i>)'}
};

/* Interface words of the figures. */
export const UI={
  copy:'Copy',copied:'Copied',copyFail:'Select and copy',
  colourOn:'Colour this equation and explain it',colourOff:'Show the plain equation',
  adj:{less:'Decrease',more:'Increase',reset:"Back to the paper's value"},
  graph:{
    scaleTip:lin=>`Click to switch to the ${lin?'logarithmic':'linear'} scale`,
    xAxis:'<tspan font-style="italic">z</tspan>: blocks the receiver waits',
    yAxis:'<tspan font-style="italic">P</tspan>: chance the attacker catches up',
    scale:lin=>`${lin?'linear':'logarithmic'} scale`,
    line:(q,pct)=>`<tspan font-style="italic">q</tspan> = ${q} · ${pct}%`,
    paperDots:"the paper's values (click one to find its table row)"
  },
  check:{
    tags:{All:'All',Principle:'Principle',Shape:'Shape of the result',Intuition:'Intuition',Notation:'Notation'},
    review:n=>`To review (${n})`,
    position:(i,n)=>`${i} of ${n}`,
    empty:'Nothing to review.',
    emptyHint:'Questions you miss in the quiz, or mark “No” on a card, are kept here for your next visit.',
    score:(s,n)=>`Score: ${s} of ${n}`,
    allCorrect:'All correct.',
    missed:'Go back to the notes for the ones you missed, then try again. They are kept under “To review” for your next visit.',
    again:'Try again',scoreNow:s=>`Score ${s}`,next:'Next question',seeScore:'See your score',
    knew:'Did you know it?',yes:'Yes',no:'No, review it later',
    prev:'Previous',show:'Show answer',hide:'Hide answer',fnext:'Next',
    correct:'Correct.',wrong:'Not this one.'
  }
};
