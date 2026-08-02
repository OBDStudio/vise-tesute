/**
 * Cloudflare Pages Function — the only server-side code on the site.
 *
 * Order of operations matters: the email is sent FIRST and its result decides
 * the response. The Google Sheet append is best-effort. If Apps Script is
 * down or its free quota is exhausted, the enquiry is still delivered — a
 * 12–22k lei commission must never be lost to a spreadsheet outage.
 */

interface Env {
  RESEND_API_KEY: string;
  ENQUIRY_TO: string;        // where enquiries land — the team inbox, never Olga's DM
  ENQUIRY_FROM: string;      // e.g. "Vise Țesute <site@visetesute.md>"
  SHEET_WEBHOOK_URL?: string; // Apps Script web app URL
  SHEET_TOKEN?: string;       // shared secret so only this site can append
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

const clean = (v: FormDataEntryValue | null, max = 2000) =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Anything that is not a POST is refused here. Without this, Pages falls
 *  through to the static asset handler and a GET quietly returns a page. */
export const onRequest: PagesFunction<Env> = async ({ request }) =>
  new Response(JSON.stringify({ ok: false, error: 'method' }), {
    status: 405,
    headers: { allow: 'POST', 'content-type': 'application/json; charset=utf-8' },
  });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'bad-request' }, 400);
  }

  // --- spam traps ---------------------------------------------------------
  // A honeypot the eye cannot see and a bot cannot resist, plus a timing
  // check. No captcha: it would wreck the register and the volume does not
  // warrant one. Both respond 200 so a bot learns nothing.
  if (clean(form.get('website'))) return json({ ok: true });
  const elapsed = Number(clean(form.get('elapsed'))) || 0;
  if (elapsed < 3) return json({ ok: true });

  // --- validation ---------------------------------------------------------
  const despre = clean(form.get('despre'), 20);
  const nume = clean(form.get('nume'), 120);
  const email = clean(form.get('email'), 200);
  if (despre !== 'comanda' && despre !== 'curs') return json({ ok: false, error: 'despre' }, 422);
  if (!nume) return json({ ok: false, error: 'nume' }, 422);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: 'email' }, 422);

  const f = (k: string, max = 500) => clean(form.get(k), max);
  const record = {
    primit: new Date().toISOString(),
    despre,
    nume,
    email,
    telefon: f('telefon', 60),
    mesaj: f('mesaj', 4000),
    // commission branch
    cine: f('cine', 40),
    perete: f('perete'),
    cand: f('cand'),
    buget: f('buget', 40),
    // course branch
    persoane: f('persoane', 20),
    perioada: f('perioada'),
    experienta: f('experienta', 40),
    // attribution — impossible to reconstruct later, so captured here
    locale: f('locale', 5) || 'ro',
    utm_source: f('utm_source', 120),
    utm_medium: f('utm_medium', 120),
    utm_campaign: f('utm_campaign', 120),
    referrer: f('referrer', 400),
    landing: f('landing', 200),
    tara: request.headers.get('cf-ipcountry') ?? '',
  };

  const rows: [string, string][] =
    despre === 'comanda'
      ? [
          ['Cine întreabă', record.cine],
          ['Peretele', record.perete],
          ['Când', record.cand],
          ['Buget', record.buget],
        ]
      : [
          ['Persoane', record.persoane],
          ['Perioada', record.perioada],
          ['Experiență', record.experienta],
        ];

  const subject = `${despre === 'comanda' ? 'Comandă' : 'Curs'} — ${nume}`;
  const body = [
    ['Nume', nume],
    ['E-mail', email],
    ['Telefon', record.telefon],
    ...rows,
    ['Mesaj', record.mesaj],
    ['—', ''],
    ['Limbă', record.locale],
    ['Sursă', [record.utm_source, record.utm_medium, record.utm_campaign].filter(Boolean).join(' / ')],
    ['Referrer', record.referrer],
    ['Pagina', record.landing],
    ['Țara', record.tara],
  ]
    .filter(([, v]) => v !== '')
    .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${esc(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('');

  // --- 1. email. This is the one that must succeed. -----------------------
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: env.ENQUIRY_FROM,
        to: [env.ENQUIRY_TO],
        reply_to: email,
        subject,
        html: `<div style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;color:#111"><table>${body}</table></div>`,
      }),
    });
    if (!res.ok) {
      console.error('resend', res.status, await res.text());
      return json({ ok: false, error: 'email' }, 502);
    }
  } catch (e) {
    console.error('resend threw', e);
    return json({ ok: false, error: 'email' }, 502);
  }

  // --- 2. spreadsheet. Best-effort; never blocks the response. ------------
  if (env.SHEET_WEBHOOK_URL) {
    try {
      await fetch(env.SHEET_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: env.SHEET_TOKEN ?? '', ...record }),
      });
    } catch (e) {
      // Logged, not surfaced. The enquiry is already delivered.
      console.error('sheet append failed', e);
    }
  }

  return json({ ok: true });
};
