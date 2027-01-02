# Sadiq

The website at https://sadiq-uae.vercel.app. Plain HTML, CSS and JavaScript, with no build step. Vercel publishes the `main` branch.

| Path | What it is |
| --- | --- |
| `index.html` | The pages, the design and the checking engine |
| `data/registry.js` | The Official Directory. Add or correct an organisation here |
| `data/handles.js` | Official X accounts. Used to check an @name or an x.com link |
| `data/hints.js` | How each organisation's name is recognised in a message |
| `data/work-checks.js` | The Pre-Flight Check steps |
| `js/` | Directory page, Work Checks page, email list and free checks, soft note, dashboard |
| `api/event.js` | Counts visits. Adds country and city. Never stores an IP address |
| `supabase/` | Database set-up to paste into the Supabase SQL Editor |
| `email/` | Weekly email template |
| `docs/verified-sources.md` | Every organisation and how it was confirmed |
| `tools/demo/` | 120 invented test messages and demo numbers, for your own computer only |

`tools`, `supabase`, `docs`, `email` and this file are not published (see `.vercelignore`).

**Test on your computer:** install Node.js, then run `node tools/demo/start.mjs` and open http://localhost:4173. The live database is off there, so tests cannot reach the real email list, scans or visitor numbers.

**Changing the web address:** update `SITE_URL` at the top of `index.html`. Visits, sign-ups and results are recorded only on that address.

## Test results and the email extension

- **Admin > Test Results** runs `data/test-messages.js` through the real checker in the browser. Nothing is saved to the database.
- **`extension/`** is the Gmail and Outlook extension for Chrome and Edge. Run `node tools/build-extension.mjs` after any change to the directory, then load the folder or zip it for the Chrome Web Store.
