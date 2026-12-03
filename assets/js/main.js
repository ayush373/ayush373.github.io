/* The Gem House — interactions */
(() => {
  const CFG = window.TGH || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* loader: once per session */
  const loader = $('.loader');
  if (loader) {
    if (sessionStorage.getItem('tgh-seen')) loader.remove();
    else {
      sessionStorage.setItem('tgh-seen', '1');
      window.addEventListener('load', () => setTimeout(() => { loader.classList.add('done'); setTimeout(() => loader.remove(), 1000); }, 1500));
      setTimeout(() => loader.classList.add('done'), 4500);
    }
  }

  /* header */
  const hdr = $('.hdr'); let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('scrolled', y > 40);
    hdr.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    const mb = $('.mbar'); if (mb) mb.classList.toggle('show', y > 500);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('.burger')?.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    $('.burger').setAttribute('aria-expanded', open);
    document.body.classList.toggle('lock', open);
  });
  $$('.mnav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open', 'lock')));

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.mask,.lines').forEach(el => io.observe(el));

  /* play videos only when visible */
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: .15 });
  $$('video[data-auto]').forEach(v => { v.muted = true; v.playsInline = true; if (!reduce) vio.observe(v); });

  /* signature horizontal scroll */
  const sig = $('.sig-h');
  if (sig) {
    const pin = $('.pin', sig), rail = $('.rail', sig), bar = $('.progress', sig);
    const size = () => {
      if (innerWidth <= 820) { pin.style.removeProperty('--h'); return; }
      const dist = rail.scrollWidth - innerWidth;
      pin.style.setProperty('--h', (innerHeight + dist) + 'px');
    };
    const move = () => {
      if (innerWidth <= 820) return;
      const r = pin.getBoundingClientRect(); const dist = rail.scrollWidth - innerWidth;
      const p = Math.min(1, Math.max(0, -r.top / (pin.offsetHeight - innerHeight)));
      rail.style.transform = `translate3d(${-p * dist}px,0,0)`;
      bar && bar.style.setProperty('--p', p);
    };
    size(); move();
    addEventListener('resize', () => { size(); move(); });
    addEventListener('load', () => { size(); move(); });
    addEventListener('scroll', move, { passive: true });
  }

  /* testimonials */
  const qs = $$('.q');
  if (qs.length) {
    const dots = $('.dots'); let i = 0, t;
    qs.forEach((_, k) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Quote ' + (k + 1)); b.onclick = () => go(k, true); dots.appendChild(b); });
    const go = (k, user) => { qs[i].classList.remove('on'); dots.children[i].classList.remove('on'); i = k; qs[i].classList.add('on'); dots.children[i].classList.add('on'); if (user) { clearInterval(t); t = setInterval(() => go((i + 1) % qs.length), 6000); } };
    go(0); t = setInterval(() => go((i + 1) % qs.length), 6000);
  }

  /* links to WhatsApp */
  const wa = (msg) => `https://wa.me/${CFG.wa}?text=${encodeURIComponent(msg)}`;
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa || 'Hello The Gem House, I would like to know more about your jewellery.'); a.target = '_blank'; a.rel = 'noopener'; });

  /* collections: filters + modal */
  const grid = $('.grid-p');
  if (grid && window.PIECES) {
    const cards = $$('.pc', grid); const empty = $('.empty', grid);
    let cat = 'all', stone = 'all';
    const apply = () => {
      let n = 0;
      cards.forEach(c => { const ok = (cat === 'all' || c.dataset.cat === cat) && (stone === 'all' || c.dataset.stones.split(' ').includes(stone)); c.classList.toggle('hidden', !ok); if (ok) n++; });
      empty.style.display = n ? 'none' : 'block';
      $$('.chip').forEach(ch => ch.classList.toggle('on', ch.dataset.cat === cat));
    };
    $$('.chip').forEach(ch => ch.addEventListener('click', () => { cat = ch.dataset.cat; history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat); apply(); }));
    $('#stone')?.addEventListener('change', e => { stone = e.target.value; apply(); });
    const h = location.hash.slice(1); if (h && $$('.chip').some(c => c.dataset.cat === h)) cat = h;
    apply();
  }

  const modal = $('.modal');
  if (modal && window.PIECES) {
    const byId = Object.fromEntries(PIECES.map(p => [p.id, p]));
    const open = (id) => {
      const p = byId[id]; if (!p) return;
      $('.ph img', modal).src = `assets/img/${p.id}.webp`; $('.ph img', modal).alt = p.name;
      $('.cat', modal).textContent = CFG.cats[p.cat] + (p.sold ? ' · Sold' : '');
      $('h2', modal).textContent = p.name;
      $('.desc', modal).textContent = p.desc;
      $('ul', modal).innerHTML = p.specs.map(s => `<li>${s}</li>`).join('');
      const msg = `Hello The Gem House, I'm interested in the "${p.name}" I saw on your website. Could you share more details?`;
      $('.acts .w', modal).href = wa(msg);
      $('.acts .i', modal).href = 'contact.html?piece=' + encodeURIComponent(p.name);
      modal.classList.add('open'); document.body.classList.add('lock');
      history.replaceState(null, '', '#piece-' + id);
      $('.x', modal).focus();
    };
    const close = () => { modal.classList.remove('open'); document.body.classList.remove('lock'); if (location.hash.startsWith('#piece-')) history.replaceState(null, '', location.pathname); };
    document.addEventListener('click', e => { const c = e.target.closest('[data-piece]'); if (c) { e.preventDefault(); open(c.dataset.piece); } });
    $$('.x,.bg', modal).forEach(b => b.addEventListener('click', close));
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    if (location.hash.startsWith('#piece-')) open(location.hash.slice(7));
  }

  /* before/after */
  $$('.ba').forEach(ba => {
    const set = (x) => { const r = ba.getBoundingClientRect(); ba.style.setProperty('--x', Math.min(100, Math.max(0, (x - r.left) / r.width * 100)) + '%'); };
    let down = false;
    ba.addEventListener('pointerdown', e => { down = true; set(e.clientX); ba.setPointerCapture(e.pointerId); });
    ba.addEventListener('pointermove', e => { if (down || e.pointerType === 'mouse') set(e.clientX); });
    ba.addEventListener('pointerup', () => down = false);
    ba.addEventListener('pointerleave', () => { if (!down) ba.style.setProperty('--x', '50%'); });
  });

  /* appointment form -> WhatsApp */
  const form = $('#appt-form');
  if (form) {
    const pc = new URLSearchParams(location.search).get('piece');
    if (pc) { form.message.value = `I'm interested in the "${pc}".`; }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const msg = [`Hello The Gem House, I'd like to book a private appointment.`, ``, `Name: ${f.name}`, `Phone: ${f.phone}`, f.email && `Email: ${f.email}`, `Interested in: ${f.interest}`, f.date && `Preferred date: ${f.date}`, f.message && `Note: ${f.message}`].filter(Boolean).join('\n');
      window.open(wa(msg), '_blank', 'noopener');
      $('.sent', form).hidden = false;
    });
  }

  /* custom cursor */
  if (fine && !reduce) {
    const c = document.createElement('div'); c.className = 'cur'; document.body.appendChild(c);
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; c.classList.add('on'); });
    document.addEventListener('mouseleave', () => c.classList.remove('on'));
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; c.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); }; loop();
    document.addEventListener('mouseover', e => c.classList.toggle('big', !!e.target.closest('.pc,.sig-card:not(.end),.cat,.jcard')));
  }

  $$('.yr').forEach(e => e.textContent = new Date().getFullYear());
})();
