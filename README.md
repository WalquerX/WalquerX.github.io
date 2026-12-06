# Blog

Plain HTML and ES modules, served by GitHub Pages. One build step, run by CI: formulas are turned into SVG before publishing.

```
index.html                       list of posts
assets/
  site.css                       colour tokens, base type, buttons and controls (every page)
  paper.css                      paper look (serif, thin rules); declares the Source Serif 4 font
  fonts/                         Source Serif 4 (woff2), served from the site, no Google Fonts request
  math.js                        loads MathJax only when a page still has TeX (a local preview)
  post.css                       article layer: title block, headings, prose, framed figures (every post)
  refs.js, refs.css              text references that highlight a part of a figure
  lib/
    store.js                     tiny shared store: state + events, so figures never call each other
    stats.js                     seeded random numbers, confidence interval, number formatting
    chart.js                     SVG helpers: gridlines, labels, line paths
    dom.js                       within(root): find an element by id inside a figure
tools/
  build.mjs                      builds _site/: copies the site, turns TeX into SVG (CI runs it)
.github/workflows/pages.yml      on every push to master: build, then publish to GitHub Pages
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

Formulas show through MathJax in this preview (assets/math.js loads it, because the TeX is not built yet).
To see exactly what will be published:

```
npm install                 # once
npm run build               # writes _site/; stops with an error on a TeX typo
python3 -m http.server -d _site
```

## Write a new post

1. `cp -r posts/_template posts/my-post`, then edit `index.html` (title, text).
2. Add a link to it in the root `index.html`.
3. For each figure: add a `<section class="figure" id="fig-x">` with the elements it needs (give them ids),
   write `figures/x.js`, and add it to `FIGURES` in `main.js`.
4. In `<head>`, keep one `<link rel="modulepreload" href="...">` per module that `main.js` imports, directly or not.
   The browser then fetches them all at once. A missing line breaks nothing; that module just loads a little later.

## Formulas

Write TeX in the HTML: `\( ... \)` in a line, `\[ ... \]` on its own line, as for MathJax.
Keep `<script defer src="../../assets/math.js"></script>` in `<head>`.

- Published site: CI turns every formula into SVG, including the ones in note `<template>`s, so readers never download MathJax.
  A TeX typo stops the publish and GitHub emails you; the live site keeps the last good version.
- A figure that writes new TeX while the reader uses it (for example a formula that changes with a slider):
  put `data-math="live"` on `<html>`. That post then loads MathJax for real, and the figure calls `MathJax.typesetPromise([element])`.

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

Push to `master`. The workflow `.github/workflows/pages.yml` builds `_site/` and publishes it; after about a minute the site is at `https://walquerx.github.io/`.
Its progress is in the repository's Actions tab.

The repository's Settings > Pages > Source must be "GitHub Actions".
Not published: README, `tools/`, `package*.json`, and every file or folder whose name starts with `_` or `.` (so `posts/_template`).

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
