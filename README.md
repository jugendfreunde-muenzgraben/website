# jugendfreunde-münzgraben.at – neue Website

Static site (Astro) replacing the old Joomla site. No PHP, no database.

- Content: `src/content/news`, `src/content/downloads`, `src/content/seiten` (Markdown), `src/data/site.json`
- Files/PDFs/images: `public/images/` (same URLs as the old site)
- Online editing: Pages CMS (`.pages.yml`), https://app.pagescms.org
- Needs Node >= 22.23 (`.nvmrc`: 24)

```
npm install
npm run dev            # local preview at http://localhost:4321
npm run build          # production build -> dist/
node scripts/build-v2.mjs   # test copy for <domain>/v2/ -> dist-v2/ (noindex + yellow banner)
```

Test copy is uploaded via FTPS to `/www/home/v2/` on the old EDIS host (does not touch Joomla).
Credentials: `~/.secrets/jugendfreunde.env` (never in this repo).

`scrape/` = raw copy of the old site and the scripts in `scripts/` that produced it.
