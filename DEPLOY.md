# Vise Țesute — running and deploying

Static Astro site. No server, no database, no payment rail. Running cost is the
domain and nothing else.

## Local

```bash
cd site
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

## Deploying to Cloudflare Pages

1. Push the repository to GitHub.
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → connect the repo.
3. Build settings:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `site`
4. Add the environment variables below under **Settings → Environment variables**, for
   both Production and Preview.

Every push to `main` deploys. Every branch gets its own preview URL — that is how
you review before launch without anything being public.

## Environment variables

| Name | Required | What it is |
|---|---|---|
| `RESEND_API_KEY` | yes | From resend.com. Free tier is 3,000 emails/month |
| `ENQUIRY_TO` | yes | Where enquiries land. **The team inbox, not Olga's personal address** |
| `ENQUIRY_FROM` | yes | e.g. `Vise Țesute <site@visetesute.md>` — the domain must be verified in Resend |
| `SHEET_WEBHOOK_URL` | no | The Apps Script URL below. Omit and the site still works, email only |
| `SHEET_TOKEN` | no | Any long random string, matched in the Apps Script |

**Email deliverability is not optional.** Add the SPF and DKIM records Resend
gives you to the domain's DNS, then send a test to a Gmail *and* an Outlook
address. An enquiry that lands in spam is a lost commission.

## The spreadsheet

Create a Google Sheet, then **Extensions → Apps Script**, paste this, and deploy
it as a **Web app** with access set to *Anyone*:

```javascript
const TOKEN = 'paste-the-same-string-as-SHEET_TOKEN';

const COLS = ['primit','despre','nume','email','telefon','mesaj','cine','perete',
  'cand','buget','persoane','perioada','experienta','locale','utm_source',
  'utm_medium','utm_campaign','referrer','landing','tara'];

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.token !== TOKEN) return ContentService.createTextOutput('no');
  const sh = SpreadsheetApp.getActiveSheet();
  if (sh.getLastRow() === 0) sh.appendRow(COLS);       // header, once
  sh.appendRow(COLS.map(function (c) { return d[c] || ''; }));
  return ContentService.createTextOutput('ok');
}
```

Copy the deployment URL into `SHEET_WEBHOOK_URL`. Re-deploy the Apps Script
(**Deploy → Manage deployments → edit → new version**) after any change, or the
old code keeps running.

Add a `status` column by hand — `nou`, `în discuție`, `ofertă trimisă`,
`câștigat`, `pierdut` — and the sheet becomes a workable pipeline. If that ever
gets thin, it exports straight into a real database.

## Editing content without a developer

Everything is flat YAML in `src/content/`, editable through GitHub's web editor.
Commit and the site rebuilds itself.

- **Change a course price** — `src/content/cursuri/*.yaml`, the `pret_lei` line.
- **Add a one-day course** — copy a course file, set `format: o-zi`, change
  `titlu`, `ore`, `persoane_max`, `pret_lei`, `ordine`. Nothing else.
- **Add a work** — a new file in `src/content/lucrari/` plus the three image
  sizes in `public/img/`.
- **Add a tapestry to an existing work** — add a second entry under `imagini`
  with `fel: tapiserie`. The gallery pairs it with its study automatically and
  the second rail on the home page starts running.
- **Change UI wording** — `src/i18n/ui.ts`.

A typo fails the build rather than reaching the site, and Cloudflare keeps the
previous deploy live until a build succeeds.

If clicking through GitHub ever gets tiresome, Sveltia CMS points at these exact
files and gives a visual editor for free, with no migration.

## Images

Works are pre-rendered at three widths by `scratchpad/imgpipe.py` from the
originals in `Opere gata - Vise Tesute`. To add more, run it again and copy the
output into `public/img/`.

## Still to do before launch

- Real titles, years, dimensions and availability for all ten works
- Tapestry photographs — they turn on the second rail and the paired gallery view
- A portrait of Olga (`Artista` currently shows a designed empty slot, not a broken one)
- Press quotes with publication and date — the attribution is a visible slot on purpose
- Russian copy in `src/i18n/ui.ts` and the `ru:` fields in every content file
- Legal pages, and cookieless analytics (Plausible or Umami, so no consent banner)
