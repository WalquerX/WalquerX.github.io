# Blog

Plain HTML and ES modules, served by GitHub Pages. No build step.

```
index.html                       list of posts
assets/
  site.css                       colour tokens, base type, buttons and controls (every page)
  post.css                       article layer: title block, headings, prose, framed figures (every post)
  refs.js, refs.css              text references that highlight a part of a figure
  lib/
    store.js                     tiny shared store: state + events, so figures never call each other
    stats.js                     seeded random numbers, confidence interval, number formatting
    chart.js                     SVG helpers: gridlines, labels, line paths
    dom.js                       within(root): find an element by id inside a figure
posts/
  _template/                     copy this to start a post (the underscore keeps it off the published site)
  <slug>/
    index.html                   prose, plus an empty <section class="figure" id="fig-..."> per figure
    main.js                      creates the store, mounts the figures, defines the reference actions
    model.js, data.js            the maths and the numbers (no DOM)
    figures.css                  styles for this post's figures only
    figures/<name>.js            one file per figure: export function mount(root, store)
```

## Preview

ES modules do not load from `file://`, so serve the folder:

```
python3 -m http.server      # then open http://localhost:8000
```

## Write a new post

1. `cp -r posts/_template posts/my-post`, then edit `index.html` (title, text).
2. Add a link to it in the root `index.html`.
3. For each figure: add a `<section class="figure" id="fig-x">` with the elements it needs (give them ids),
   write `figures/x.js`, and add it to `FIGURES` in `main.js`.

`posts/_template/figures/counter.js` is the smallest example of a figure.

## How a figure works

```js
export function mount(root, store) {
  const $ = within(root);                       // $('id') finds an element inside this figure
  const draw = () => { /* read store.get(), write into the elements */ };
  $('button').onclick = () => store.set({ sel: [1, 2] });   // change state, never call another figure
  store.subscribe(['sel'], draw);               // redraw when these keys change
  draw();
}
```

- **State** (`store.set`, `store.subscribe`): what figures draw from. Replace objects instead of editing them.
- **Events** (`store.emit`, `store.on`): requests and one-off things, such as "recount with these settings" or "show this race".
- A figure that needs data from another reads it from the store. It never imports another figure.
- Put maths in `model.js` (plain functions, no DOM) so it can be tested and reused.

## Publish with GitHub Pages

1. Create a repository named `walquerx.github.io` (your user name + `.github.io`).
2. Put these files at the root and push to `main`.
3. In the repository: Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. After a minute the site is at `https://walquerx.github.io/`.

## Write a reference in the text

```html
<a class="ref" data-target="CSS selector" data-action="name:args" data-shape="circle">words</a>
```

- `data-target`: the part of a figure to highlight. Any CSS selector, for example
  `.cell[data-a='1'][data-z='6']` (a grid cell) or `#cmp tr[data-a='1'][data-z='6']` (a table row).
- `data-action` (optional): sets the figure up first, by calling `window.ACTIONS[name](args)`.
- `data-shape="circle"` (optional): round ring instead of a box.

Hover: the target is ringed if it is on screen. Click: the action runs, the page scrolls to the target, the ring pulses.

## Targets in the Bitcoin post

| Figure | Selector |
|---|---|
| Grid cell | `.cell[data-a='A'][data-z='Z']` |
| Row chart point | `#rowc [data-z='Z']` |
| Comparison table row | `#cmp tr[data-a='A'][data-z='Z']` (A is 1 or 3) |
| Luck strip square | `#pq rect[data-i='I']` (I from 0) |
| Attacker in the miners row | `#miners .m.a` |
| Any button or chart | its id, for example `#next`, `#pq`, `#grid` |

## Actions in the Bitcoin post

They are defined at the bottom of `posts/bitcoin-section-11/main.js`.

| Action | Effect |
|---|---|
| `select:A,Z` | selects a grid cell (row chart, many races and same-luck follow) |
| `share:A` | sets the attacker's miners in "Same luck" |
| `mode:simple` / `mode:real` | start setting |
| `rule:0` / `rule:1` | "as long as" / "one block longer" |
| `step:N` | moves the one-race view to block N |
