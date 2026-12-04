# FretMo (PWA)

Static site, no build step. Serve this folder over HTTPS (or http://localhost for testing).

- `index.html`, `css/styles.css`, `js/app.js`: the app
- `fonts/`: self-hosted Instrument Sans and Fraunces (SIL Open Font License)
- `icons/`: app icons (placeholders until the brand work)
- `manifest.webmanifest`: install details
- `sw.js`: offline caching. Change `VERSION` when you add or rename files, and keep the `CORE` list in step.

Local test: `python3 -m http.server 8080` in this folder, then open http://localhost:8080
