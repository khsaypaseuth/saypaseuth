# Khamphone Saypaseuth — CV / Portfolio Website

A self-contained static website — no framework, no build step. Host it anywhere
(GitHub Pages, Netlify, Cloudflare Pages, or any web server).

## Structure

```
website/
├── index.html               company landing page (Saypaseuth Advance Co., Ltd.)
│                            — "Khamphone Portfolios" button, PIN-gated
├── khamphone-resume/
│   └── index.html           the CV/portfolio page (saypaseuth.com/khamphone-resume/)
├── css/style.css            styles (both pages)
├── js/main.js               resume page: project data, gallery lightbox, animations
├── assets/                  photo, donor logos
├── gallery/                 one subfolder per portfolio project
│   ├── gallery.json         generated manifest — do not edit by hand
│   ├── tvet-mis/ …          (9 project folders)
└── build-gallery.js         regenerates gallery.json
```

## Portfolio PIN

The "Khamphone Portfolios" button on the landing page asks for a PIN
(set in the inline script at the bottom of `index.html`, currently 6868).
This is a light client-side gate to deter casual visitors — it is NOT
real security: the resume page and images are still publicly reachable
by anyone who knows the direct URLs.

## Adding screenshots to the portfolio

1. Drop image files (`.jpg`, `.png`, `.webp`, `.gif`) into the project's folder,
   e.g. `gallery/tvet-mis/01-dashboard.png`.
2. Images appear in alphabetical order — prefix with numbers to control it
   (`01-login.png`, `02-dashboard.png`, …).
3. Regenerate the manifest:

   ```bash
   node build-gallery.js
   ```

4. Refresh the site — the project card shows the screenshot count and the
   gallery lightbox displays the images.

## Editing content

- **Project cards** (names, descriptions, live links): edit the `PROJECTS`
  array at the top of `js/main.js`. The `slug` must match the gallery folder name.
- **Everything else** (profile, experience, skills, education, contact):
  edit `index.html` directly.

## Previewing locally

Any static server works, e.g.:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

(Opening index.html directly with file:// also works, except the gallery
manifest cannot load — screenshot counts need a server.)

## Note on privacy

The site intentionally omits the street address and referee contact details
from the CV — only email, phone and city are published.
