# HYPHA Console · TKT, Inc

An interactive, tabbed tour of HYPHA, TKT, Inc's distributed compute fabric. It covers the fabric console simulation, the verified benchmark replays, the white papers and contact details.

A static site with no build step:

- `index.html` is the page template and its component logic.
- `js/hypha-data.js` holds all site copy, benchmark figures, white-paper links and the contact-form handler.
- `js/dc-runtime.js` is the design runtime that renders the template with React.
- `vendor/` contains React 18.3.1, served locally.
- `fonts/` contains Bricolage Grotesque and JetBrains Mono.

Run it locally with any static server, for example:

```
python -m http.server 8765
```

The contact form opens the visitor's email app, addressed to info@tktconnect.net.
