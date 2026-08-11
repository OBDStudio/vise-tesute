/**
 * Cloudflare Pages Function — the only server-side code on the site, and so
 * the only real attack surface.
 *
 * Threat model and what answers it:
 *   spam / bot floods ....... honeypot + submit-timing + per-IP rate limit
 *   header injection ........ CR/LF stripped from every value that reaches a
 *                             mail header; reply-to only accepts a validated
 *                             address
 *   HTML injection in mail .. every value escaped before templating
 *   payload flooding ........ Content-Length ceiling + per-field truncation
 *   secret leakage .......... no key ever reaches the client; errors are
 *                             logged server-side and returned as opaque codes
 *   enquiry loss ............ the email is attempted first and decides the
 *                             response; the sheet is best-effort
 */

interface Env {
  RESEND_API_KEY: string;
  ENQUIRY_TO: string;
  ENQUIRY_FROM: string;
  SHEET_WEBHOOK_URL?: string;
  SHEET_TOKEN?: string;
  RATE?: KVNamespace;
}

const MAX_BODY = 32 * 1024;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });

/** Trim, cap, and neutralise control characters. CR and LF matter most:
 *  `nume` and `email` reach mail headers, and a newline there is a header
 *  injection. The class is C0 controls plus DEL — deliberately NOT a range
 *  starting at space, which would eat commas, apostrophes and parentheses
 *  out of every message a visitor writes. */
const clean = (v: FormDataEntryValue | null, max = 2000) =>
  typeof v === 'string'
    ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max)
    : '';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

// Deliberately conservative. Anything exotic is a support email, not a lost sale.
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,24}$/;

export const onRequest: PagesFunction<Env> = async () =>
  new Response(JSON.stringify({ ok: false, error: 'method' }), {
    status: 405,
    headers: { allow: 'POST', 'content-type': 'application/json; charset=utf-8' },
  });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  // --- size ceiling before anything is parsed ------------------------------
  const len = Number(request.headers.get('content-length') ?? 0);
  if (len > MAX_BODY) return json({ ok: false, error: 'too-large' }, 413);

  const ct = request.headers.get('content-type') ?? '';
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)/.test(ct)) {
    return json({ ok: false, error: 'bad-request' }, 415);
  }

  // --- per-IP rate limit ---------------------------------------------------
  // Optional: works when a KV namespace named RATE is bound. Without it the
  // honeypot and timing trap still apply, and Cloudflare's own WAF sits in
  // front. Five submissions per IP per hour is far above any real visitor.
  const ip = request.headers.get('cf-connecting-ip') ?? '';
  if (env.RATE && ip) {
    const key = `enq:${ip}`;
    const n = Number((await env.RATE.get(key)) ?? 0);
    if (n >= 5) return json({ ok: false, error: 'rate' }, 429);
    await env.RATE.put(key, String(n + 1), { expirationTtl: 3600 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'bad-request' }, 400);
  }

  // --- spam traps ----------------------------------------------------------
  // Both answer 200 so a bot learns nothing from the response.
  if (clean(form.get('website'))) return json({ ok: true });
  if ((Number(clean(form.get('elapsed'))) || 0) < 3) return json({ ok: true });

  // --- validation ----------------------------------------------------------
  const despre = clean(form.get('despre'), 20);
  const nume = clean(form.get('nume'), 120);
  const email = clean(form.get('email'), 200);
  if (!['comanda', 'curs', 'consultare'].includes(despre))
    return json({ ok: false, error: 'despre' }, 422);
  if (!nume) return json({ ok: false, error: 'nume' }, 422);
  if (!EMAIL.test(email)) return json({ ok: false, error: 'email' }, 422);

  const f = (k: string, max = 500) => clean(form.get(k), max);
  const record = {
    primit: new Date().toISOString(),
    despre, nume, email,
    telefon: f('telefon', 60),
    mesaj: f('mesaj', 4000),
    cine: f('cine', 40),
    perete: f('perete'),
    cand: f('cand'),
    buget: f('buget', 40),
    persoane: f('persoane', 20),
    perioada: f('perioada'),
    experienta: f('experienta', 40),
    locale: f('locale', 5) === 'ru' ? 'ru' : 'ro',
    utm_source: f('utm_source', 120),
    utm_medium: f('utm_medium', 120),
    utm_campaign: f('utm_campaign', 120),
    referrer: f('referrer', 400),
    landing: f('landing', 200),
    tara: clean(request.headers.get('cf-ipcountry'), 4),
  };

  const branch: Record<string, [string, string][]> = {
    comanda: [['Cine întreabă', record.cine], ['Peretele', record.perete],
              ['Când', record.cand], ['Buget', record.buget]],
    curs: [['Persoane', record.persoane], ['Perioada', record.perioada],
           ['Experiență', record.experienta]],
    consultare: [['Camera', record.perete], ['Când', record.cand]],
  };
  const label: Record<string, string> = {
    comanda: 'Comandă', curs: 'Curs', consultare: 'Consultare',
  };

  const rows: [string, string][] = [
    ['Nume', nume], ['E-mail', email], ['Telefon', record.telefon],
    ...branch[despre], ['Mesaj', record.mesaj],
    ['Limbă', record.locale],
    ['Sursă', [record.utm_source, record.utm_medium, record.utm_campaign].filter(Boolean).join(' / ')],
    ['Referrer', record.referrer], ['Pagina', record.landing], ['Țara', record.tara],
  ];

  const html =
    `<div style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;color:#111"><table>` +
    rows
      .filter(([, v]) => v !== '')
      .map(
        ([k, v]) =>
          `<tr><td style="padding:4px 16px 4px 0;color:#666;vertical-align:top">${esc(k)}</td>` +
          `<td style="padding:4px 0">${esc(v)}</td></tr>`,
      )
      .join('') +
    `</table></div>`;

  // --- 1. email — this decides the response --------------------------------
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
        // safe: EMAIL has matched, and CR/LF are already stripped
        reply_to: email,
        subject: `${label[despre]} — ${nume}`,
        html,
      }),
    });
    if (!res.ok) {
      console.error('resend', res.status, await res.text());
      return json({ ok: false, error: 'send' }, 502);
    }
  } catch (e) {
    console.error('resend threw', e);
    return json({ ok: false, error: 'send' }, 502);
  }

  // --- 2. spreadsheet — best effort, never blocks the response -------------
  if (env.SHEET_WEBHOOK_URL) {
    try {
      await fetch(env.SHEET_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token: env.SHEET_TOKEN ?? '', ...record }),
      });
    } catch (e) {
      console.error('sheet append failed', e);
    }
  }

  return json({ ok: true });
};
