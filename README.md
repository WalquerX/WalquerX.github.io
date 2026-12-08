# Blog

Plain HTML, CSS and ES modules. CI builds the published copy (formulas as SVG, minified, only the files pages use)
and GitHub Pages serves it.

```
index.html                       list of posts
assets/
  style.css                      the look of every page: font, colours, type, figures, controls, light/dark
  fonts/                         Source Serif 4 (woff2), served from the site; OFL.txt is its licence
  favicon.svg                    the browser tab icon
  theme.js                       light/dark button (in <head>, so the page never flashes the wrong theme)
  lang.js                        remembers the reader's language; moves to the chosen version of a page
  gloss.js                       show/hide the paragraph summaries
  math.js                        loads MathJax only when a page still has TeX (a local preview, or data-math="live")
  refs.js, refs.css              text references that highlight a part of a figure (only posts that use them)
  lib/
    store.js                     tiny shared store: state + events, so figures never call each other
    stats.js                     seeded random numbers, confidence interval, number formatting
    chart.js                     SVG helpers: gridlines, labels, line paths
    dom.js                       within(root): find an element by id inside a figure
    adjust.js                    numbers the reader can drag or step (styles in style.css)
tools/
  build.mjs                      builds _site/ (see "Publish")
.github/
  workflows/pages.yml            on every push to master: build, then publish to GitHub Pages
  dependabot.yml                 monthly pull requests for newer actions and build tools
posts/
  _template/                     copy this to start a post (the underscore keeps it off the published site)
  <slug>/
    index.html                   prose, plus a <section class="figure" id="fig-..."> per figure
    main.js                      creates the store, mounts the figures (a translated post: see "Spanish version")
    model.js, data.js            the maths and the numbers (no DOM)
    figures.css                  styles for this post's figures only
    figures/<name>.js            one file per figure: export function mount(root, store)
es/                              the Spanish versions, at the same paths: es/index.html, es/posts/<slug>/index.html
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
4. Write the `<meta name="description">`: one sentence. Search results and link previews show it, and the build stops without it.

Rules the published site enforces (its Content-Security-Policy), so they hold in the source too:
no inline `<script>` or `<style>`, no `onclick="..."`; code goes in a `.js` file, styles in a `.css` file.
`style="..."` attributes are fine. Load nothing from other sites: put the file in the repository.

## Formulas

Write TeX in the HTML: `\( ... \)` in a line, `\[ ... \]` on its own line, as for MathJax.
Keep `<script defer src="../../assets/math.js"></script>` in `<head>`.

- Published site: CI turns every formula into SVG, including the ones in note `<template>`s, and removes `math.js`,
  so readers never download MathJax. A TeX typo stops the publish and GitHub emails you; the live site keeps the last good version.
- A figure that writes new TeX while the reader uses it (for example a formula that changes with a slider):
  put `data-math="live"` on `<html>`. That post then loads MathJax for real (from jsDelivr; its security policy allows that),
  and the figure calls `MathJax.typesetPromise([element])`.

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

## Writing explanations

An equation's explanation (the coloured view behind "Colour this equation and explain it") always has the same shape.
`posts/_template/explanation.html` is a complete, commented example to copy.

1. **Lead**: one sentence that reads the equation aloud, its phrases coloured like the parts of the formula.
2. **The coloured equation.** No instructions on the page: the colours and the dotted lines say it.
3. **Where**: what each symbol is.
4. **Why**: one entry per coloured part. The answer is one or two short paragraphs. A longer example or the derivation
   of that one part goes in a fold inside the answer.
5. **Derivation** of the whole equation: last, in one fold, as numbered steps that each start with a bold sentence.

House rules:

- **Folds** are named `Derivation: …` or `Example: …` (`Deducción: …`, `Ejemplo: …`).
- **No inline styles.** Spacing, sizes and colours live in `style.css` / `figures.css`, never in `style="…"`.
  The explanation's spacing scale is in `figures.css` (".cz"): do not add margins to one block.
- **Colours** mean one thing per equation: P(k) is green everywhere in equation (3), and so on. A new coloured block uses
  the equation's colours (`t-a` … `t-i`, listed in the template); a new meaning gets a colour that is not taken yet.
- **Symbols in the text** are italic: `<i>k</i>`, `<i>P</i>(<i>k</i>)`, and `&lambda;`. The math font, `\( … \)`,
  is for formulas only. Numbers: `1000`, `1 000 000`, decimals with a point (`0.1`).
- **Say it once.** If something is explained elsewhere (a derivation, a note), link to it instead of repeating it:
  `<a class="note-ref" href="#" data-note="id">…</a>` opens a note; "equation (2)" shows equation (2) on hover.
- **Text sizes**: text 17px (the lead too); secondary (where-line, tables, labels) 15px; small print 13px.
- **Colour, not weight.** A coloured phrase is a few key words in normal weight, not a whole clause in bold.
  "Why" headings are in ink with a small swatch of their colour.

The build stops when a page breaks these rules: an inline style, a fold with another name, a single letter in `\( \)` inside an explanation, a number written `1,000`. It warns (and goes on)
when a "Why" answer is longer than 120 words outside its folds.

## Spanish version

Write the post in English first. When it is stable, add its Spanish version at the same path under `es/`:
`es/posts/<slug>/index.html` for `posts/<slug>/index.html`, with `<html lang="es">`, and a line for it in `es/index.html`
(a post that has no Spanish version yet is listed there with its English link, marked "en inglés").

- Only the HTML is copied. The Spanish page uses the English post's files: `../../../posts/<slug>/figures.css`
  and `../../../posts/<slug>/main.es.js`.
- Words inside the figures (buttons, labels, quiz, tooltips) live in `text.en.js` and `text.es.js`, with the same names.
  `main.js` and `main.es.js` each pass their language to `app.js`: `start(text)`, and every figure gets it as
  a third argument, `mount(root, store, text)`. A post without a Spanish version can keep the words in its figures.
- The build links the two versions to each other (a link in the top bar, `hreflang` for search engines) only when both exist.
  The reader's choice only steers moves inside the blog: coming from a page in the chosen language, a page that
  also exists in it opens in it. A link opened from outside (shared, pasted, a search) opens in the language of its address.
- The build stops if the two versions differ in structure: figures (`section.figure` ids), notes and note links,
  summaries (`aside.gloss`), sections (`h2.sec`) or the number of formulas. So a figure or note added in English
  must be added in Spanish too, before publishing. The words themselves are not checked.
- Numbers keep the decimal point (0.1), as in the paper's tables and the code.
- `assets/theme.js` and `assets/gloss.js` take their button words from `<html lang>`.

## Publish

Push to `master`. The workflow `.github/workflows/pages.yml` runs `npm run build` and publishes `_site/`;
about a minute later the site is at `https://walquerx.github.io/`. Progress is in the repository's Actions tab.
The repository's Settings > Pages > Source must be "GitHub Actions".

What the build (`tools/build.mjs`) does to each page (every `.html` outside folders that start with `_` or `.`):

- turns the TeX into SVG;
- publishes only the files the page uses, found from its `<link>`, `<script>`, `<img>` and `<a>` tags (and `url()` in CSS).
  CSS and scripts are minified, and `main.js` is bundled with all its imports into one file.
  Each file gets its content's hash in its name, so readers never get an old file with a new page. No `?v=` by hand;
- adds the Content-Security-Policy, a canonical link and link-preview tags (from `<title>` and the description);
- removes HTML comments.

It also writes `sitemap.xml` (every page) and `robots.txt` for search engines.

It stops with an error on a TeX error, a missing description, a link to a page that does not exist, or a missing file.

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
