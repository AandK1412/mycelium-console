# HYPHA · TKT, Inc

A short, plain-language tour of HYPHA, TKT, Inc's distributed compute fabric, told as a story on one scrolling page. The tabs jump to each section and light up as you scroll:

- **Home**: threads grow into the word HYPHA, at the centre of a mesh of computers that are all wired into it, plus four cards that lead into the story.
- **Use what you have**: add computers to a shared pool, and the AI model too big for either graphics card.
- **Self-healing**: unplug a computer and watch its work move to a healthy one.
- **Everyday jobs**: four benchmark results in plain words, and what businesses waste on underused cloud (source linked on the page).
- **Security**: the five checks every computer must pass before it gets work.
- **Know more**: three rows that open to show the verified benchmarks, white papers and architecture, for technical readers.
- **About & contact**: company values and the contact form.

A static site with no build step:

- `index.html` is the page template and its component logic.
- `js/hero.js` draws the word HYPHA on the home screen.
- On screens 900px and wider, three demos (Use what you have, Self-healing, Security) hold still and play as you scroll. Smaller screens and reduced-motion visitors get the plain versions.
- `js/hypha-data.js` holds the technical copy, white-paper links and the contact-form handler.
- `js/theme.js` sets the light or dark theme before the page draws, and remembers the visitor's choice.
- `js/dc-runtime.js` is the design runtime that renders the template with React.
- `vendor/` contains React 18.3.1, served locally.
- `fonts/` contains Bricolage Grotesque and JetBrains Mono.
- `favicon.svg` is the tab icon.

Run it locally with any static server, for example:

```
python -m http.server 8765
```

The contact form opens the visitor's email app, addressed to info@tktconnect.net.
