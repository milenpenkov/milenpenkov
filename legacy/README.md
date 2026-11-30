# Milen Penkov — Portfolio

Personal portfolio website for **Milen Penkov, Lead Software Engineer** (Troyan, Bulgaria).

A static site with no dependencies and no build step: `index.html`, `styles.css`, `main.js`.

## Features
- Responsive, accessible layout with dark and light themes
- Experience timeline, expertise, skills, education and certification
- Live GitHub repositories pulled from the public GitHub API
- **One-page résumé for applicant tracking systems (ATS):** click "Résumé" and choose *Save as PDF* (a print stylesheet renders a clean single-column CV)
- SEO meta tags and a schema.org `Person` (JSON-LD) entry

## Run locally
Open `index.html` in a browser, or run:

```bash
npx serve .
```

## Deploy to GitHub Pages
1. Push this repo to GitHub.
2. Go to **Settings → Pages → Build and deployment**, set *Source: Deploy from a branch*, then choose `main` and `/ (root)`.
3. To serve it at `https://milenpenkov.github.io/`, name the repository `milenpenkov.github.io`.

## Editing content
All content is in `index.html`. The résumé printed to PDF is the `<article class="resume">` block at the bottom. Keep it in sync with the experience section.
