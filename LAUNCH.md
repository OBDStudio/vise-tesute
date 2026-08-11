# What stands between this and launch

Written plainly. I am not claiming the site is bug-free — nobody can verify
that. Below is exactly what I tested, what I did not, and what still blocks
going live.

---

## Blocking — the site cannot go live without these

### 1. The enquiry form does not send
The endpoint needs three secrets in Cloudflare Pages, and none exist yet:
`RESEND_API_KEY`, `ENQUIRY_TO` (the team inbox, **not** Olga's personal
address), `ENQUIRY_FROM` on a verified domain. Until they are set, a valid
submission returns 502. Everything either side of the send — validation,
branching, spam traps, the success state — is working and tested.

Also required: **SPF and DKIM** on the domain, then a test to a Gmail *and*
an Outlook address. An enquiry in a spam folder is a lost commission.

### 2. GitHub Pages is not the launch host
It is fine for review. It cannot run the enquiry endpoint at all — Pages
serves static files only, so `/api/enquiry` 404s there. **The form only works
once the site is on Cloudflare Pages.** Nothing in the code needs to change;
the base path is already environment-driven.

### 3. Legal pages do not exist
`/termeni` and `/confidentialitate` are linked in the footer and both 404.
Needed for GDPR the moment the form collects a name and email — which it does.

### 4. Content is placeholder
The ten paintings are Olga's real work. Everything written beside them is not:

- **Titles** — shown as `Fără titlu I–X`
- **Years** — assigned for layout, none are known
- **Dimensions** — deliberately omitted; the work-detail spec row says
  *De confirmat* rather than inventing a measurement for a real object
- **Availability** — spread across the four states for design purposes
- **Press quote** — the attribution is a visible slot on purpose

### 5. Russian is nav-only
The toggle, routing and `hreflang` all work. The copy does not exist beyond
the navigation. Every missing key falls back to Romanian, so nothing breaks,
but a Russian visitor currently reads a Romanian site with a Russian menu.

---

## Not blocking, but decide before launch

**IvyMode Light.** The design specifies it; Bodoni Moda is the licensed-free
stand-in. If you licence IvyMode, check whether the cut covers Cyrillic —
Bodoni does not, which is why Prata is bound to the Cyrillic ranges under the
same family name. Russian headlines render Prata today.

**Analytics.** None installed. Plausible or Umami are cookieless, so no
consent banner is needed and the CSP only needs one origin added.

**The hero video weighs 4.7 MB on desktop** (113 WebP frames), 1.5 MB on
mobile (75 frames), behind a 36 KB poster. It is the centrepiece, and it
loads progressively — frame 1, then every 8th, then the rest — so scrubbing
works long before the sequence finishes arriving. If you want it lighter, the
lever is frame count, not quality: the weave texture is high-entropy and
compresses badly.

**No portrait of Olga, no loom footage, no press.** The `Despre` anchor
currently lands on the marquee.

---

## What I actually tested

Real browser runs against the deployed site, not assertions.

**Motion, driven not assumed**
- The canvas repaints at 5 of 5 sampled scroll positions — the scrub genuinely
  advances rather than showing one frame
- Progress bar travels 0 → 100 %
- Act 01 hands over to act 02 on the same beat
- Marquee row is transform-driven
- Headline splits to 112 characters after fonts settle
- Pin uses native `position: sticky` — no scroll hijacking anywhere

**Portfolio**
- Ten works, each a real link
- Track duplicated for the seamless loop; the clones are `inert` and
  `aria-hidden`, so keyboard and screen readers traverse ten works, not twenty
- Drift pauses on hover, on focus, and from the button

**Menu** — opens, sets `aria-expanded`, drops `inert`, moves focus inside,
closes on Escape.

**Endpoint — ten cases, all correct**

| case | result |
|---|---|
| honeypot filled | 200 `ok:true` (bot learns nothing) |
| submitted under 3 s | 200 `ok:true` |
| invalid `despre` / empty name / malformed email | 422 |
| valid submission, no API key | 502 (guards passed) |
| 40 KB body | 413 |
| wrong content-type | 415 |
| GET / DELETE | 405 |

**Security**
- CSP with **no inline script at all** — I merged the form logic into the one
  bundle after finding Astro had inlined it, which the policy would have blocked
- `frame-ancestors 'none'`, `base-uri 'none'`, `object-src 'none'`, HSTS,
  nosniff, restrictive Permissions-Policy
- No third-party origin anywhere: fonts self-hosted, no CDN, no analytics
- Control characters stripped from every field before anything reaches a mail
  header; HTML escaped before templating; `reply-to` only accepts a validated
  address
- Body ceiling, content-type check, per-IP rate limit (needs a KV namespace
  named `RATE` bound to switch on; without it the honeypot and timing trap
  still apply)

**Responsive** — 1440 and 390. No horizontal overflow on either, on any page.

---

## What I did NOT test

Being straight about this, because it matters for a launch decision.

- **Real Safari and real Firefox.** All browser testing was Chromium
  (headless Chrome). The techniques used are deliberately conservative —
  native sticky, canvas 2D, CSS animation — but *sticky + `100svh` on iOS
  Safari with a collapsing URL bar is exactly the kind of thing that needs a
  real device*. Test the hero on an actual iPhone before launch.
- **Real touch scrolling.** Momentum scroll behaves differently from
  programmatic `scrollTo`.
- **The email actually arriving**, since no key exists.
- **The Google Sheet append**, same reason.
- **Load or abuse testing** beyond the single-request cases above.
- **`prefers-reduced-motion`** is implemented throughout — scrub, drift,
  reveals and panels all collapse — but I verified it by code path, not by
  toggling the OS setting in a real browser.

---

## Deploying to Cloudflare Pages

Build `npm run build`, output `dist`, root `site`. Add the three secrets
above, optionally bind a KV namespace as `RATE`, and point the domain. The
`_headers` file ships the CSP automatically. Drop `BASE_PATH` — it exists
only for the GitHub Pages subpath.
