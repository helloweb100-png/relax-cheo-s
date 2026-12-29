/* ==========================================================
   RELAX CHEO'S — script.js
   Cada módulo va en safe(): si uno falla, los demás siguen y
   el contenido nunca se queda oculto.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Constantes (el número vive solo aquí) ---------- */
  const WHATSAPP_NUMBER = '529542266508';
  const NEGOCIO = "RELAX CHEO'S";

  /* ---------- Utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn('[relax]', e); } };
  const waLink = (t) => WHATSAPP_NUMBER ? 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(t || '') : '#';

  root.classList.add('rdy');
  if (!RM) root.classList.add('fx');

  let setCat = function () {};
  let burst = function () {};

  /* ---------- WhatsApp: enlaces y ocultar si no hay número ---------- */
  safe(function () {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(function (a) { a.href = waLink(a.dataset.wa); });
  });

  /* ---------- Cargador ---------- */
  safe(function () {
    const L = $('#loader'); if (!L) return;
    const num = $('#ldNum');
    const MIN = RM ? 500 : 1500, MAX = RM ? 700 : 1800;
    const t0 = performance.now();
    let closed = false, loaded = document.readyState === 'complete';
    function tick() {
      if (closed) return;
      const v = Math.min(100, Math.round((performance.now() - t0) / MIN * 100));
      if (num) num.textContent = String(v).padStart(3, '0');
      if (v < 100) requestAnimationFrame(tick);
    }
    tick();
    function close() {
      if (closed) return; closed = true;
      if (num) num.textContent = '100';
      L.classList.add('done');
      setTimeout(function () { L.style.display = 'none'; }, 700);
    }
    window.addEventListener('load', function () { loaded = true; });
    setTimeout(function () {
      if (loaded) close();
      else { window.addEventListener('load', close, { once: true }); setTimeout(close, MAX - MIN); }
    }, MIN);
  });

  /* ---------- Reveal con IntersectionObserver + respaldo por geometría ---------- */
  const revEls = $$('[data-reveal]');
  let pending = revEls.length;
  let io = null;
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in'); pending--;
    if (io) io.unobserve(el);
  }
  function geoReveal() {
    if (pending <= 0) return;
    const h = window.innerHeight;
    revEls.forEach(function (el) {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.95 && r.bottom > 0) show(el);
    });
  }
  safe(function () {
    if (RM) { revEls.forEach(show); return; }
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) show(e.target); });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      revEls.forEach(function (el) { io.observe(el); });
    } else {
      revEls.forEach(show);
    }
    setTimeout(geoReveal, 2000);
    setTimeout(geoReveal, 3500);
  });

  /* ---------- Manifiesto: palabras ---------- */
  let words = [];
  safe(function () {
    const mt = $('#manifText'); if (!mt) return;
    const frag = document.createDocumentFragment();
    function add(txt, key) {
      if (!/^\s/.test(txt) && frag.lastChild && frag.lastChild.nodeType === 3) frag.removeChild(frag.lastChild);
      txt.split(/\s+/).filter(Boolean).forEach(function (w) {
        const sp = document.createElement('span');
        sp.className = 'w' + (key ? ' key' : '');
        sp.textContent = w;
        frag.appendChild(sp);
        frag.appendChild(document.createTextNode(' '));
      });
    }
    Array.from(mt.childNodes).forEach(function (n) { add(n.textContent, n.nodeType !== 3); });
    mt.textContent = '';
    mt.appendChild(frag);
    words = $$('.w', mt);
  });

  /* ---------- Hero: canvas de semillas ---------- */
  const hero = $('#inicio');
  safe(function () {
    if (RM || !hero) return;
    const c = $('#heroCanvas'); if (!c) return;
    const ctx = c.getContext('2d');
    let w = 0, h = 0, parts = [], visible = true, running = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -999, y: -999 };
    function mk(init) {
      return { x: Math.random() * w, y: init ? Math.random() * h : h + 20, r: 2 + Math.random() * 4, vy: 0.15 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.2, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.02,
        c: Math.random() < 0.6 ? '255,251,235' : '255,230,0', al: 0.3 + Math.random() * 0.5 };
    }
    function size() {
      const r = hero.getBoundingClientRect();
      w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = window.innerWidth < 768 ? 18 : 44;
      parts = []; for (let i = 0; i < n; i++) parts.push(mk(true));
    }
    function frame() {
      if (!visible || document.hidden) { running = false; return; }
      ctx.clearRect(0, 0, w, h);
      parts.forEach(function (p) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 110 && d > 0) { p.x += dx / d * 2.2; p.y += dy / d * 2.2; }
        p.y -= p.vy; p.x += p.vx; p.a += p.va;
        if (p.y < -20) Object.assign(p, mk(false));
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 1.6, p.r, p.a, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + p.c + ',' + p.al + ')';
        ctx.fill();
      });
      requestAnimationFrame(frame);
    }
    function start() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } }
    size();
    let rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    document.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; start(); }).observe(hero);
    }
    hero.addEventListener('pointermove', function (e) {
      const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    start();
  });

  /* ---------- Hero: foco de luz y tilt 3D (solo puntero fino ≥1024) ---------- */
  safe(function () {
    if (RM || !hero || !window.matchMedia('(pointer: fine)').matches) return;
    const tilt = $('#tilt');
    hero.addEventListener('pointermove', function (e) {
      if (window.innerWidth < 1024) return;
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      hero.classList.add('pointer');
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      if (tilt) { tilt.style.setProperty('--ry', ((nx - 0.5) * 14).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', ((0.5 - ny) * 14).toFixed(2) + 'deg'); }
    });
    hero.addEventListener('pointerleave', function () {
      hero.classList.remove('pointer');
      if (tilt) { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); }
    });
  });

  /* ---------- Ruta del antojo ---------- */
  const rutaMap = $('#rutaMap');
  const rutas = [];
  safe(function () {
    if (!rutaMap) return;
    [['#svgM', [0.02, 0.5, 0.985]], ['#svgD', [0.02, 0.5, 0.985]]].forEach(function (cfg) {
      const svg = $(cfg[0]); if (!svg) return;
      const road = $('.road-fill', svg), moto = $('.moto', svg);
      const L = road.getTotalLength();
      const sts = $$('.st', svg);
      sts.forEach(function (s, i) {
        const pt = road.getPointAtLength(L * cfg[1][i]);
        s.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
      });
      if (root.classList.contains('fx')) { road.style.strokeDasharray = L; road.style.strokeDashoffset = L; }
      rutas.push({ svg: svg, road: road, moto: moto, L: L, sts: sts, fr: cfg[1], mobile: cfg[0] === '#svgM' });
    });
    if (root.classList.contains('fx')) { $$('#rCards li').forEach(function (li) { li.classList.remove('on'); }); }
  });
  let rutaDone = false;
  function updRuta(vh) {
    if (!rutaMap || !rutas.length || !root.classList.contains('fx')) return;
    const r = rutaMap.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    const p = clamp((vh * 0.82 - r.top) / (r.height * 0.9));
    rutaMap.style.setProperty('--rp', p.toFixed(3));
    const wide = window.matchMedia('(min-width: 768px)').matches;
    const R = rutas.find(function (x) { return x.mobile !== wide; }) || rutas[0];
    R.road.style.strokeDashoffset = (R.L * (1 - p)).toFixed(1);
    const pt = R.road.getPointAtLength(R.L * p);
    const pt2 = R.road.getPointAtLength(Math.min(R.L, R.L * p + 3));
    let ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
    if (R.L * p + 3 > R.L) ang = R.lastAng || ang;
    R.lastAng = ang;
    const flip = Math.cos(ang * Math.PI / 180) < 0;
    R.moto.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + (flip ? ang + 180 : ang).toFixed(1) + ')' + (flip ? ' scale(1 -1)' : ''));
    R.sts.forEach(function (s, i) { s.classList.toggle('on', p >= R.fr[i] - 0.02); });
    $$('#rCards li').forEach(function (li, i) { li.classList.toggle('on', p >= [0, 0.45, 0.93][i]); });
    if (p > 0.97 && !rutaDone) {
      rutaDone = true;
      const b = R.svg.getBoundingClientRect();
      burst(b.left + b.width * (R.mobile ? 0.5 : 0.95), b.top + b.height * (R.mobile ? 0.95 : 0.5), 36, 700);
    }
  }

  /* ---------- Bucle de scroll ---------- */
  const hdr = $('#hdr'), bar = $('#progBar');
  const pins = $$('.pin');
  const spyLinks = $$('[data-spy]');
  const spySecs = spyLinks.map(function (a) { return $('#' + a.dataset.spy); });
  const arcPar = $('#arcPar'), sab = $('#sabores'), foot = $('.foot'), footWord = $('#footWord');
  const anatSteps = $$('#anatSteps li');
  const manifExtra = $('#manifExtra');
  let ticking = false;

  function easeOut(x) { return 1 - Math.pow(1 - x, 3); }

  function update() {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight, doc = root.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (doc > 0 ? clamp(y / doc) : 0).toFixed(4) + ')';
    if (hdr) hdr.classList.toggle('scrolled', y > 40);

    if (hero && y < vh * 1.4) {
      hero.style.setProperty('--hs', y.toFixed(1));
      if (arcPar && !RM) { arcPar.style.setProperty('--hy', (-y * 0.12).toFixed(1)); arcPar.style.setProperty('--hz', (1 + clamp(y / vh) * 0.08).toFixed(3)); }
    }

    if (root.classList.contains('fx')) {
      pins.forEach(function (s) {
        const r = s.getBoundingClientRect(), total = r.height - vh;
        if (total <= 0 || r.bottom < -vh || r.top > vh * 2) return;
        const p = clamp(-r.top / total);
        s.style.setProperty('--p', p.toFixed(4));
        if (s.id === 'pedidos') s.style.setProperty('--e', easeOut(clamp(p / 0.6)).toFixed(4));
        if (s.id === 'manifiesto' && words.length) {
          const on = Math.ceil(clamp(p / 0.72) * words.length);
          words.forEach(function (w, i) { w.classList.toggle('on', i < on); });
          if (manifExtra) manifExtra.classList.toggle('show', p > 0.85);
        }
        if (s.id === 'anatomia') {
          const idx = Math.min(anatSteps.length - 1, Math.floor(p / 0.17));
          anatSteps.forEach(function (li, i) { li.classList.toggle('on', i === idx); });
        }
      });
      updRuta(vh);
    }

    if (sab) {
      const r = sab.getBoundingClientRect();
      sab.style.setProperty('--sp', (clamp((vh - r.top) / (vh + r.height)) * 2 - 1).toFixed(3));
    }
    if (foot && footWord) {
      const r = foot.getBoundingClientRect();
      footWord.style.setProperty('--fw', ((clamp((vh - r.top) / (vh + r.height)) - 0.5) * -120).toFixed(1));
    }
    let active = -1;
    spySecs.forEach(function (s, i) {
      if (!s) return;
      const r = s.getBoundingClientRect();
      if (r.top <= vh * 0.35 && r.bottom > vh * 0.35) active = i;
    });
    spyLinks.forEach(function (a, i) { a.classList.toggle('on', i === active); });

    geoReveal();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('load', onScroll);
  update();

  /* ---------- Menú: pestañas, filas, carrito ---------- */
  safe(function () {
    const tabs = $$('.tab'), panels = $$('.mpanel'), crop = $('#menuCrop');
    const num = $('#bigNum'), nm = $('#sideName');
    if (!tabs.length || !crop) return;
    let cur = 0;

    $$('.row').forEach(function (row) {
      const st = document.createElement('div');
      st.className = 'step'; st.setAttribute('role', 'group');
      st.setAttribute('aria-label', 'Cantidad de ' + row.dataset.nombre);
      st.innerHTML = '<button type="button" class="st-m" aria-label="Quitar uno">\u2212</button><output class="st-q" aria-live="polite">0</output><button type="button" class="st-p" aria-label="Agregar uno">+</button>';
      row.appendChild(st);
    });
    panels.forEach(function (p, i) { if (i) p.hidden = true; });

    function applyCrop(ar, bs, bx, by, img) {
      crop.style.setProperty('--ar', ar); crop.style.setProperty('--bs', bs);
      crop.style.setProperty('--bx', bx); crop.style.setProperty('--by', by);
      crop.style.backgroundImage = 'url(assets/img/' + img + '-foto.jpg)';
      crop.dataset.img = img;
      crop.classList.remove('swap'); void crop.offsetWidth; crop.classList.add('swap');
    }
    function cascade(panel) {
      const rows = $$('.row', panel);
      if (RM) return;
      if (window.anime) {
        try {
          rows.forEach(function (r) { r.style.opacity = '0'; });
          window.anime({ targets: rows, opacity: [0, 1], translateY: [16, 0], delay: window.anime.stagger(40), duration: 520, easing: 'easeOutCubic',
            complete: function () { rows.forEach(function (r) { r.style.opacity = ''; r.style.transform = ''; }); } });
          setTimeout(function () { rows.forEach(function (r) { r.style.opacity = ''; r.style.transform = ''; }); }, 1800);
          return;
        } catch (e) { rows.forEach(function (r) { r.style.opacity = ''; }); }
      }
      rows.forEach(function (r, i) { r.style.setProperty('--i', i); });
      panel.classList.remove('cascade'); void panel.offsetWidth; panel.classList.add('cascade');
    }
    setCat = function (i) {
      if (i === cur) return;
      const t = tabs[i], old = panels[cur], nw = panels[i];
      cur = i;
      tabs.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
      if (num) num.textContent = '0' + (i + 1);
      if (nm) nm.textContent = t.dataset.name;
      applyCrop(t.dataset.ar, t.dataset.bs, t.dataset.bx, t.dataset.by, t.dataset.img);
      old.classList.add('out');
      setTimeout(function () {
        panels.forEach(function (p) { if (p !== nw) { p.hidden = true; p.classList.remove('out'); } });
        nw.hidden = false; nw.classList.remove('out'); cascade(nw);
      }, RM ? 0 : 180);
    };
    tabs.forEach(function (b, i) {
      b.tabIndex = i === 0 ? 0 : -1;
      b.addEventListener('click', function () { setCat(i); });
      b.addEventListener('keydown', function (e) {
        let n = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
        if (n >= 0) { e.preventDefault(); setCat(n); tabs[n].focus(); }
      });
    });
    $$('[data-tab]').forEach(function (a) { a.addEventListener('click', function () { setCat(parseInt(a.dataset.tab, 10)); }); });

    /* botanas: la fila cambia el visual */
    $$('.row[data-crop]').forEach(function (row) {
      function go() { const c = row.dataset.crop.split('|'); applyCrop(c[0], c[1], c[2], c[3], '008'); }
      row.addEventListener('mouseenter', go);
      row.addEventListener('focusin', go);
      row.addEventListener('click', go);
    });

    /* carrito */
    const cart = new Map();
    const sel = $('#bonSabor'), help = $('#bonHelp');
    const cartbar = $('#cartbar'), cbCount = $('#cbCount'), cbTotal = $('#cbTotal'), cbSend = $('#cbSend');
    const antojo = $('#fAntojo');
    let touched = false, lastTotal = 0;
    if (antojo) antojo.addEventListener('input', function () { touched = true; });

    function totals() {
      let n = 0, t = 0;
      cart.forEach(function (it) { n += it.qty; t += it.qty * it.precio; });
      return { n: n, t: t };
    }
    function lines() {
      const out = [];
      cart.forEach(function (it) {
        out.push('\u2022 ' + it.qty + ' \u00d7 ' + it.nombre + (it.sabor ? ' (sabor ' + it.sabor + ')' : '') + ' \u2014 $' + (it.qty * it.precio));
      });
      return out;
    }
    function render() {
      const T = totals();
      $$('.row').forEach(function (row) {
        const it = cart.get(row.dataset.id), q = it ? it.qty : 0;
        const o = $('.st-q', row); if (!o) return;
        const prev = row._q || 0;
        o.textContent = q; row.classList.toggle('has', q > 0);
        if (q !== prev) { const pr = $('.r-price', row); pr.classList.remove('bump'); void pr.offsetWidth; pr.classList.add('bump'); }
        row._q = q;
      });
      cbCount.textContent = T.n + (T.n === 1 ? ' antojo' : ' antojos');
      cbTotal.textContent = '$' + T.t;
      if (T.t !== lastTotal) { cbTotal.classList.remove('bump'); void cbTotal.offsetWidth; cbTotal.classList.add('bump'); lastTotal = T.t; }
      cartbar.classList.toggle('on', T.n > 0);
      const msg = '\u00a1Hola ' + NEGOCIO + '! Quiero hacer este pedido:\n' + lines().join('\n') + '\nTotal: $' + T.t + '\n\u00bfMe confirman tiempo de entrega y costo de env\u00edo?';
      if (cbSend) cbSend.href = waLink(msg);
      if (antojo && !touched) {
        const parts = [];
        cart.forEach(function (it) { parts.push(it.qty + ' \u00d7 ' + it.nombre + (it.sabor ? ' (sabor ' + it.sabor + ')' : '')); });
        antojo.value = parts.join(', ');
      }
    }
    function change(row, d) {
      const id = row.dataset.id;
      const it = cart.get(id) || { id: id, nombre: row.dataset.nombre, precio: parseInt(row.dataset.precio, 10), qty: 0 };
      if (id === 'boneless') {
        if (d > 0 && sel && !sel.value) {
          if (help) help.textContent = 'Elige primero el sabor de tus boneless.';
          sel.focus(); return;
        }
        if (sel) it.sabor = sel.value;
      }
      it.qty = Math.max(0, it.qty + d);
      if (it.qty === 0) cart.delete(id); else cart.set(id, it);
      render();
    }
    $$('.row').forEach(function (row) {
      row.addEventListener('click', function (e) {
        const b = e.target.closest('button'); if (!b) return;
        if (b.classList.contains('st-p')) change(row, 1);
        if (b.classList.contains('st-m')) change(row, -1);
      });
    });
    if (sel) sel.addEventListener('change', function () {
      if (help) help.textContent = '';
      const it = cart.get('boneless'); if (it) { it.sabor = sel.value; render(); }
    });
    const clr = $('#cbClear');
    if (clr) clr.addEventListener('click', function () { cart.clear(); touched = false; render(); });
    render();
  });

  /* ---------- Visor del menú impreso ---------- */
  safe(function () {
    const dlg = $('#visor'); if (!dlg) return;
    const img = $('#vImg');
    const set = [
      { src: 'assets/img/007-foto.jpg', alt: 'Menú impreso de RELAX CHEO\'S: hamburguesas, hot dogs, baguettes y crepas' },
      { src: 'assets/img/008-foto.jpg', alt: 'Menú impreso de RELAX CHEO\'S: botanas' }
    ];
    let i = 0;
    function paint() { img.src = set[i].src; img.alt = set[i].alt; img.classList.remove('zoom'); }
    function open(n) {
      i = n; paint();
      if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    }
    function close() { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
    const ob = $('#openVisor'); if (ob) ob.addEventListener('click', function () { open(0); });
    const crop = $('#menuCrop'); if (crop) crop.addEventListener('click', function () { open(crop.dataset.img === '008' ? 1 : 0); });
    $('#vClose').addEventListener('click', close);
    $('#vPrev').addEventListener('click', function () { i = (i + set.length - 1) % set.length; paint(); });
    $('#vNext').addEventListener('click', function () { i = (i + 1) % set.length; paint(); });
    img.addEventListener('dblclick', function () { img.classList.toggle('zoom'); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('v-stage')) close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') $('#vNext').click();
      if (e.key === 'ArrowLeft') $('#vPrev').click();
    });
  });

  /* ---------- Sabores ---------- */
  safe(function () {
    if (!sab) return;
    const chips = $$('.chip'), bgs = $$('.sb'), wds = $$('.sw');
    const nameEl = $('#sabName'), cta = $('#sabCta');
    let idx = 0, manual = false;
    if (RM) { manual = true; sab.classList.add('manual'); }
    function set(i, user) {
      idx = i;
      chips.forEach(function (c, k) { c.classList.toggle('on', k === i); c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      bgs.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      wds.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      sab.style.setProperty('--sc', chips[i].style.getPropertyValue('--c').trim());
      const n = chips[i].dataset.n;
      if (nameEl) nameEl.textContent = n;
      if (cta) { cta.dataset.wa = '\u00a1Hola ' + NEGOCIO + '! Quiero boneless sabor ' + n + '.'; if (WHATSAPP_NUMBER) cta.href = waLink(cta.dataset.wa); }
      if (user) { manual = true; sab.classList.add('manual'); }
    }
    chips.forEach(function (c, i) {
      c.addEventListener('click', function () { set(i, true); });
      const circ = $('circle', c);
      if (circ) circ.addEventListener('animationend', function () { if (!manual && c.classList.contains('on')) set((idx + 1) % chips.length, false); });
    });
    set(0, false);
  });

  /* ---------- Reloj de servicio ---------- */
  safe(function () {
    const ticks = $('#ckTicks'), hand = $('#ckHour'); if (!ticks || !hand) return;
    let s = '';
    for (let k = 0; k < 24; k++) {
      const a = k * 15 * Math.PI / 180, big = k % 6 === 0, r1 = big ? 122 : 127, r2 = 133;
      s += '<line class="ck-t" x1="' + (140 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (140 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (140 + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (140 - r2 * Math.cos(a)).toFixed(1) + '"/>';
    }
    ticks.innerHTML = s;
    function hora() {
      let h = 0, m = 0;
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
          .formatToParts(new Date()).forEach(function (p) { if (p.type === 'hour') h = parseInt(p.value, 10) % 24; if (p.type === 'minute') m = parseInt(p.value, 10); });
      } catch (e) { const d = new Date(); h = d.getHours(); m = d.getMinutes(); }
      hand.setAttribute('transform', 'rotate(' + ((h + m / 60) * 15).toFixed(2) + ' 140 140)');
    }
    hora(); setInterval(hora, 30000);
    const sec = $('.ck-sec'); if (sec) sec.style.animationDelay = '-' + new Date().getSeconds() + 's';
  });

  /* ---------- Confeti de ajonjolí ---------- */
  safe(function () {
    const cv = $('#confetti'); if (!cv) return;
    const cx = cv.getContext('2d');
    let ps = [], raf = 0, last = 0;
    function loop(t) {
      const dt = Math.min(32, t - last || 16); last = t;
      cx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(function (p) {
        p.life += dt; p.vy += 0.012 * dt; p.x += p.vx * dt * 0.06; p.y += p.vy * dt * 0.06; p.a += p.va;
        const al = clamp(1 - p.life / p.max);
        cx.beginPath(); cx.ellipse(p.x, p.y, p.r * 1.6, p.r, p.a, 0, 6.2832);
        cx.fillStyle = 'rgba(' + p.c + ',' + al.toFixed(2) + ')'; cx.fill();
      });
      ps = ps.filter(function (p) { return p.life < p.max; });
      if (ps.length) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, cv.width, cv.height); }
    }
    burst = function (x, y, n, dur) {
      if (RM) return;
      cv.width = window.innerWidth; cv.height = window.innerHeight;
      for (let i = 0; i < (n || 50); i++) {
        const a = Math.random() * 6.2832, sp = 4 + Math.random() * 9;
        ps.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, r: 2.5 + Math.random() * 3.5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4,
          c: Math.random() < 0.55 ? '255,230,0' : (Math.random() < 0.5 ? '255,251,235' : '240,50,42'), life: 0, max: dur || 700 });
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    };
  });

  /* ---------- Formulario final ---------- */
  safe(function () {
    const form = $('#orderForm'); if (!form) return;
    const err = $('#fErr'), addr = $('#addrBox');
    const nombre = $('#fNombre'), antojo = $('#fAntojo'), dir = $('#fDir');
    function syncAddr() {
      const dom = form.elements.entrega.value === 'A domicilio';
      addr.classList.toggle('open', dom);
      const inner = $('.addr-in', addr); if (inner) { if (dom) inner.removeAttribute('inert'); else inner.setAttribute('inert', ''); }
    }
    $$('input[name=entrega]', form).forEach(function (r) { r.addEventListener('change', syncAddr); });
    syncAddr();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const miss = [];
      [nombre, antojo].forEach(function (f) { f.removeAttribute('aria-invalid'); });
      if (!nombre.value.trim()) { miss.push(nombre); nombre.setAttribute('aria-invalid', 'true'); }
      if (!antojo.value.trim()) { miss.push(antojo); antojo.setAttribute('aria-invalid', 'true'); }
      if (miss.length) {
        err.textContent = miss.length === 2 ? 'Cu\u00e9ntanos tu nombre y qu\u00e9 se te antoja para armar tu pedido.' : (miss[0] === nombre ? 'Dinos tu nombre para saber a qui\u00e9n atender.' : 'Cu\u00e9ntanos qu\u00e9 se te antoja para armar tu pedido.');
        miss[0].focus(); return;
      }
      err.textContent = '';
      const tipo = form.elements.entrega.value;
      let msg = '\u00a1Hola ' + NEGOCIO + '! Soy ' + nombre.value.trim() + '.\nQuiero pedir: ' + antojo.value.trim() + '\nEntrega: ' + tipo;
      if (tipo === 'A domicilio' && dir.value.trim()) msg += '\nDirecci\u00f3n o referencia: ' + dir.value.trim();
      const btn = $('button[type=submit]', form), r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 70, 700);
      if (!WHATSAPP_NUMBER) return;
      const a = document.createElement('a');
      a.href = waLink(msg); a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    });
  });

  /* ---------- Navegación móvil ---------- */
  safe(function () {
    const b = $('#burger'), m = $('#mnav'); if (!b || !m) return;
    function open() {
      m.hidden = false; requestAnimationFrame(function () { m.classList.add('open'); });
      hdr.classList.add('menu-open'); b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-label', 'Cerrar men\u00fa');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      m.classList.remove('open'); hdr.classList.remove('menu-open');
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Abrir men\u00fa');
      document.body.style.overflow = '';
      setTimeout(function () { if (!m.classList.contains('open')) m.hidden = true; }, 360);
    }
    b.addEventListener('click', function () { if (m.classList.contains('open')) close(); else open(); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('open')) close(); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && m.classList.contains('open')) close(); });
  });

  /* ---------- Burbuja del WhatsApp flotante ---------- */
  safe(function () {
    const bub = $('#waBubble'); if (!bub || !WHATSAPP_NUMBER) return;
    setTimeout(function () {
      bub.classList.add('show');
      setTimeout(function () { bub.classList.remove('show'); }, 5000);
    }, 6000);
  });

  onScroll();
})();
