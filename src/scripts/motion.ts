/**
 * Motion runtime. No framework, no scroll hijacking, no dependencies.
 *
 * Deliberate choice: scroll is left native. Smooth-scroll libraries fight the
 * compositor, break keyboard and find-in-page, and are the usual cause of the
 * juddering they are meant to cure — especially on iOS where momentum scroll
 * is driven off the main thread. Pinning is done with `position: sticky`
 * instead, and the only thing smoothed is the hero's frame index.
 */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/* ------------------------------------------------------------------ reveal */
/** Split display headlines to characters for the mask reveal. Runs after
 *  fonts settle — splitting before that causes a reflow mid-animation. */
function split(el: HTMLElement) {
  if (el.dataset.split === 'done') return;
  const text = el.textContent ?? '';
  el.textContent = '';
  let i = 0;
  for (const ch of text) {
    const mask = document.createElement('span');
    mask.className = 'ch';
    const inner = document.createElement('span');
    inner.textContent = ch === ' ' ? ' ' : ch;
    inner.style.setProperty('--d', `${i * 32}ms`);
    mask.appendChild(inner);
    el.appendChild(mask);
    if (ch !== ' ') i++;
  }
  el.dataset.split = 'done';
  el.classList.add('is-split');
}

function enters() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  document.querySelectorAll('.rise, .reveal, .stage, .wd__hero').forEach((el) => io.observe(el));
}

/* ------------------------------------------------------- hero frame scrub */
/**
 * Draws a WebP frame sequence to a canvas, indexed by scroll progress through
 * a tall track. A frame sequence rather than a <video> because the source has
 * 2 keyframes in 225 frames — seeking it would force the decoder to walk from
 * a keyframe on every scroll tick, which is exactly the stutter people mean
 * when they say scroll-video is janky. Images have no such problem.
 */
function heroScrub() {
  const track = document.querySelector<HTMLElement>('[data-scrub]');
  if (!track) return;

  const canvas = track.querySelector<HTMLCanvasElement>('canvas');
  const poster = track.querySelector<HTMLImageElement>('.scrub__poster');
  const bar = track.querySelector<HTMLElement>('.scrub__progress i');
  const acts = [...track.querySelectorAll<HTMLElement>('.scrub__act')];
  if (!canvas) return;

  const mobile = matchMedia('(max-width: 767px)').matches;
  const count = Number(mobile ? track.dataset.countM : track.dataset.countD) || 0;
  const dir = mobile ? 'm' : 'd';
  const base = track.dataset.base ?? '/hero';
  if (!count) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const frames: HTMLImageElement[] = new Array(count);
  let loaded = 0;
  let current = -1;
  let target = 0;
  let eased = 0;
  let raf = 0;

  const src = (i: number) => `${base}/${dir}/${String(i + 1).padStart(3, '0')}.webp`;

  function draw(i: number) {
    const img = frames[i];
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const cw = canvas!.width;
    const ch = canvas!.height;
    // cover-fit, centred
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx!.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    if (poster && !poster.hasAttribute('data-hidden')) poster.setAttribute('data-hidden', '');
  }

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas!.getBoundingClientRect();
    canvas!.width = Math.round(r.width * dpr);
    canvas!.height = Math.round(r.height * dpr);
    if (current >= 0) draw(current);
  }

  /** Load the first frame immediately, then every 8th, then the rest — the
   *  scrub becomes usable long before the full sequence has arrived. */
  function load() {
    const order: number[] = [];
    for (let s = 8; s >= 1; s = Math.floor(s / 2)) {
      for (let i = 0; i < count; i += s) if (!order.includes(i)) order.push(i);
      if (s === 1) break;
    }
    order.forEach((i, n) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src(i);
      img.onload = () => {
        loaded++;
        if (n === 0 || i === current) draw(i);
      };
      frames[i] = img;
    });
  }

  /** Nearest already-loaded frame, so an unloaded index never blanks. */
  function nearest(i: number) {
    const f = frames[i];
    if (f?.complete && f.naturalWidth) return i;
    for (let d = 1; d < count; d++) {
      const a = i - d;
      const b = i + d;
      if (a >= 0 && frames[a]?.complete && frames[a].naturalWidth) return a;
      if (b < count && frames[b]?.complete && frames[b].naturalWidth) return b;
    }
    return -1;
  }

  function progress() {
    const r = track!.getBoundingClientRect();
    const total = r.height - innerHeight;
    if (total <= 0) return 0;
    return clamp01(-r.top / total);
  }

  function tick() {
    // lerp toward the scroll target: this is what makes a frame sequence feel
    // like film rather than a slideshow, and it costs nothing
    eased += (target - eased) * (reduce ? 1 : 0.12);
    if (Math.abs(target - eased) < 0.0004) eased = target;

    const idx = nearest(Math.round(eased * (count - 1)));
    if (idx >= 0 && idx !== current) {
      current = idx;
      draw(idx);
    }
    if (bar) bar.style.setProperty('--p', `${(target * 100).toFixed(1)}%`);
    // retire the scroll cue as soon as the visitor has taken the hint
    track!.toggleAttribute('data-started', target > 0.02);

    // act 01 hands over to act 02 across the first 60% of the track
    if (acts.length === 2) {
      const over = target > 0.42;
      acts[0].toggleAttribute('data-off', over);
      acts[1].toggleAttribute('data-off', !over);
    }

    raf = eased === target ? 0 : requestAnimationFrame(tick);
  }

  function onScroll() {
    target = progress();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  size();
  load();
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => {
    size();
    onScroll();
  });
}

/* ------------------------------------------------------------ marquee row */
/** Cards travel mapped from vertical progress through the pinned track —
 *  on X at desktop widths, on Y below 767px. Transform only — never `left`
 *  or `top` — so it stays on the compositor either way.
 *  The mobile axis is a deliberate choice, not from the Figma file (which
 *  mocks a static two-card collage on mobile with no scroll-linked travel):
 *  keep the scroll-driven feel on mobile but let it read top-to-bottom
 *  instead of side-to-side. The start offset and travel divisor below are
 *  first-pass constants — they need real-device tuning, not just DevTools
 *  emulation, to confirm the stack starts/ends in a sensible place. */
function marquee() {
  const track = document.querySelector<HTMLElement>('[data-marquee]');
  if (!track || reduce) return;
  const row = track.querySelector<HTMLElement>('.marquee__row');
  if (!row) return;

  let raf = 0;
  function place() {
    raf = 0;
    const r = track!.getBoundingClientRect();
    const total = r.height - innerHeight;
    if (total <= 0) return;
    const p = clamp01(-r.top / total);
    if (matchMedia('(max-width: 767px)').matches) {
      const travel = row!.scrollHeight - innerHeight * 0.1;
      const y = innerHeight * 0.3 - p * travel;
      row!.style.transform = `translate3d(-50%,${y.toFixed(1)}px,0)`;
    } else {
      const travel = row!.scrollWidth - innerWidth * 0.1;
      row!.style.transform = `translate3d(${(innerWidth - p * travel).toFixed(1)}px,-50%,0)`;
    }
  }
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(place);
  };
  place();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
}

/* ------------------------------------------------------------------- menu */
function menu() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
  const panel = document.querySelector<HTMLElement>('[data-menu]');
  if (!btn || !panel) return;

  const labelEl = btn.querySelector<HTMLElement>('.hd__label');
  const openLabel = labelEl?.textContent ?? 'MENU';
  const closeLabel = btn.dataset.close ?? 'CLOSE';
  const lines = [...panel.querySelectorAll<HTMLElement>('.menu__line > *')];
  lines.forEach((l, i) => l.style.setProperty('--d', `${i * 40}ms`));

  let lastFocus: HTMLElement | null = null;

  const open = () => {
    lastFocus = document.activeElement as HTMLElement;
    panel.classList.add('is-open');
    panel.removeAttribute('inert');
    btn.setAttribute('aria-expanded', 'true');
    if (labelEl) labelEl.textContent = closeLabel;
    document.documentElement.style.overflow = 'hidden';
    panel.querySelector<HTMLAnchorElement>('a')?.focus();
  };
  const shut = () => {
    panel.classList.remove('is-open');
    panel.setAttribute('inert', '');
    btn.setAttribute('aria-expanded', 'false');
    if (labelEl) labelEl.textContent = openLabel;
    document.documentElement.style.overflow = '';
    (lastFocus ?? btn).focus();
  };

  panel.setAttribute('inert', '');
  btn.addEventListener('click', () =>
    btn.getAttribute('aria-expanded') === 'true' ? shut() : open(),
  );
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) shut();
  });
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', shut));
}

/* -------------------------------------------------------- portfolio index */
function index() {
  // filter chips
  const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const tiles = [...document.querySelectorAll<HTMLElement>('[data-cat]')];
  if (chips.length) {
    const apply = (val: string) => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === val)));
      tiles.forEach((t) => {
        const on = val === 'toate' || t.dataset.cat === val;
        t.hidden = !on;
      });
      const url = new URL(location.href);
      val === 'toate' ? url.searchParams.delete('f') : url.searchParams.set('f', val);
      history.replaceState(null, '', url);
    };
    chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.filter!)));
    const initial = new URL(location.href).searchParams.get('f');
    if (initial && chips.some((c) => c.dataset.filter === initial)) apply(initial);
  }

  // grid stagger — 60ms per column, column count branches at 767px
  const gridTiles = [...document.querySelectorAll<HTMLElement>('.idx__tile')];
  if (gridTiles.length) {
    const setStagger = () => {
      const cols = matchMedia('(max-width: 767px)').matches ? 2 : 4;
      gridTiles.forEach((el, i) => el.style.setProperty('--d', `${(i % cols) * 60}ms`));
    };
    setStagger();
    addEventListener('resize', setStagger);
  }

  // grid/line view toggle — desktop only, mobile hides the toggle via CSS
  const toggle = document.querySelector<HTMLElement>('[data-view-toggle]');
  const grid = document.getElementById('idx-grid');
  const line = document.getElementById('idx-line');
  if (toggle && grid && line) {
    const btns = [...toggle.querySelectorAll<HTMLButtonElement>('[data-view]')];
    const apply = (view: string) => {
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
      grid.hidden = view !== 'grila';
      line.hidden = view !== 'linie';
    };
    btns.forEach((b) => b.addEventListener('click', () => apply(b.dataset.view!)));
  }
}

/* ------------------------------------------------------------ enquiry form
   Lives in this bundle rather than its own file so nothing is ever emitted
   as an inline <script>: Astro inlines small single-use scripts, and the CSP
   forbids inline script outright. One bundle, one request, no exceptions. */
function enquiryForm() {
  const form = document.getElementById('enq') as HTMLFormElement | null;
  const done = document.getElementById('enq-done');

  if (form && done) {
    const started = Date.now();

    // Error copy is rendered into the DOM by Astro so it stays translated; read
    // it from data attributes rather than duplicating strings in JS.
    const msg = {
      nume: form.dataset.errNume ?? 'Am nevoie de un nume ca să știu cui răspund.',
      email: form.dataset.errEmail ?? 'Verificați adresa de e-mail — nu pot răspunde fără ea.',
      despre: form.dataset.errDespre ?? 'Alegeți despre ce este vorba.',
      retea: form.dataset.errRetea ?? 'Mesajul nu a plecat. Încercați din nou sau scrieți-mi direct.',
    };

    // Attribution has to be captured at submission; it cannot be reconstructed
    // from an email afterwards.
    const q = new URLSearchParams(location.search);
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign'] as const) {
      const el = form.elements.namedItem(k) as HTMLInputElement | null;
      if (el) el.value = q.get(k) ?? '';
    }
    const ref = form.elements.namedItem('referrer') as HTMLInputElement | null;
    if (ref) ref.value = document.referrer;
    const landing = form.elements.namedItem('landing') as HTMLInputElement | null;
    if (landing) landing.value = location.pathname;

    const branches = [...form.querySelectorAll<HTMLElement>('[data-branch]')];
    function show(which: string | null) {
      for (const b of branches) {
        const on = b.dataset.branch === which;
        b.hidden = !on;
        // a hidden branch must not submit its values
        b.querySelectorAll<HTMLInputElement>('input,select,textarea').forEach((i) => {
          i.disabled = !on;
        });
      }
    }
    show(null);

    form.querySelectorAll<HTMLInputElement>('input[name=despre]').forEach((r) =>
      r.addEventListener('change', () => {
        show(r.value);
        setErr('despre', '');
      }),
    );

    // a link may open the form already on a branch: /contact?despre=curs
    const pre = q.get('despre');
    if (pre) {
      const r = form.querySelector<HTMLInputElement>(`input[name=despre][value="${CSS.escape(pre)}"]`);
      if (r) {
        r.checked = true;
        show(pre);
      }
    }

    function setErr(name: string, text: string) {
      const s = form!.querySelector(`[data-err="${name}"]`);
      if (s) s.textContent = text;
      const f = form!.querySelector(`[data-field="${name}"]`);
      if (f) text ? f.setAttribute('data-invalid', '') : f.removeAttribute('data-invalid');
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      (['nume', 'email', 'despre', 'form'] as const).forEach((k) => setErr(k, ''));

      const fd = new FormData(form);
      let first: string | null = null;
      if (!fd.get('despre')) {
        setErr('despre', msg.despre);
        first ??= 'despre';
      }
      if (!String(fd.get('nume') ?? '').trim()) {
        setErr('nume', msg.nume);
        first ??= 'nume';
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(fd.get('email') ?? ''))) {
        setErr('email', msg.email);
        first ??= 'email';
      }
      if (first) {
        form.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] select`)?.focus();
        return;
      }

      fd.set('elapsed', String(Math.round((Date.now() - started) / 1000)));
      const btn = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
      btn.disabled = true;

      try {
        const res = await fetch(form.action, { method: 'POST', body: fd });
        if (!res.ok) throw new Error(String(res.status));
        form.hidden = true;
        done!.hidden = false;
        done!.setAttribute('tabindex', '-1');
        done!.focus();
      } catch {
        btn.disabled = false;
        setErr('form', msg.retea);
      }
    });
  }
}

/* ------------------------------------------------------------------- boot */
function boot() {
  enters();
  heroScrub();
  marquee();
  menu();
  index();
  enquiryForm();
}

// split after fonts settle, then start
if (document.fonts?.ready) {
  document.fonts.ready.then(() => {
    document.querySelectorAll<HTMLElement>('.reveal').forEach(split);
  });
} else {
  document.querySelectorAll<HTMLElement>('.reveal').forEach(split);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
