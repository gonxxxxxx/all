// Parte de marca y diseño: capas, archivo, tele VHS, años, prendas y clientes. Sale del portfolio principal.
// Tocar un cliente en el móvil enseña la prenda (allí no hay ratón)
document.querySelectorAll('.client').forEach(c => c.addEventListener('click', () => c.classList.toggle('ver')));

/* ---------- Del vector a la prenda ---------- */
const capa = (pre, n) => [...Array(n).keys()].map(k => ({ src: `${pre}_${k}.png`, tipo: 'capa' }));
const DISENOS = {
  'Casino & Roulette': { meta: '2024 · 8 capas en Illustrator', desc: 'El logo «Always Ready to Gamble» de la colección Casino, capa a capa, y después llevado a chaquetas técnicas con la ruleta.',
    pasos: [...capa('lc48', 5), { src: 'mk_casino.png', tipo: 'prenda', label: 'En prenda' }, { src: 'mk_jgreen2.png', tipo: 'prenda', label: 'En prenda' }] },
  'Logo Get a Life': { meta: '2024 · 9 capas en Illustrator', desc: 'El logo clásico de la marca: óvalo, letras y la cara. Primero en vector plano y después en versión 3D.',
    pasos: [...capa('lc11', 4), { src: 'mk_logo3d1.png', tipo: 'prenda', label: 'Versión 3D' }, { src: 'mk_logo3d2.png', tipo: 'prenda', label: 'Versión 3D' }] },
  'Get a Life global': { meta: '2024 · 11 capas en Illustrator', desc: 'El sello «International services · Only for a few»: el globo, el triángulo y el texto, capa a capa.',
    pasos: capa('lc35', 6) },
  'Angels': { meta: '2024 · 12 capas en Illustrator', desc: 'Ángeles con fajos de billetes, montados uno a uno y después en tres combinaciones de color con el texto.',
    pasos: [...capa('lc22', 6), { src: 'mk_ang1.png', tipo: 'prenda', label: 'Variante' }, { src: 'mk_ang2.png', tipo: 'prenda', label: 'Variante' }] },
  'Bass Pro': { meta: '2023 · Illustrator', desc: 'Parodia del logo de Bass Pro Shops con GET A LIFE, llevada a una sudadera oliva.',
    pasos: [{ src: 'tp_091.png', tipo: 'capa' }, { src: 'mk_holive.png', tipo: 'prenda', label: 'En prenda' }] },
  'Racing Team': { meta: '2024 · 16 capas en Illustrator', desc: 'Get a Life Racing Team: el coche, el piloto y las letras cromadas.',
    pasos: capa('lc24', 3) },
};
const capasSec = $('capas'), stack = $('stack'), pick = $('pick');
let disActual = null, imgs = [];
function cargarDiseno(nombre) {
  disActual = DISENOS[nombre];
  stack.innerHTML = '';
  imgs = disActual.pasos.map(p => { const i = new Image(); i.src = MARCA + p.src; i.alt = ''; stack.appendChild(i); return i; });
  $('dname').textContent = nombre; $('dmeta').textContent = disActual.meta; $('ddesc').textContent = disActual.desc;
  $('tot').textContent = pad(imgs.length);
  pick.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.textContent === nombre));
  pintarCapas();
}
function pintarCapas() {
  if (!disActual) return;
  const r = capasSec.getBoundingClientRect();
  if (r.top > innerHeight || r.bottom < 0) return;
  const p = clamp(-r.top / (r.height - innerHeight));
  const paso = Math.min(imgs.length - 1, Math.floor(clamp((p - .04) / .88) * imgs.length));
  const enPrenda = disActual.pasos[paso].tipo === 'prenda';
  imgs.forEach((im, k) => im.classList.toggle('on', enPrenda ? k === paso : k <= paso && disActual.pasos[k].tipo === 'capa'));
  const nCapas = disActual.pasos.filter(s => s.tipo === 'capa').length;
  $('steplabel').textContent = enPrenda ? disActual.pasos[paso].label : `Capa ${paso + 1} de ${nCapas}`;
  $('cur').textContent = pad(paso + 1);
  $('bar').style.width = ((paso + 1) / imgs.length * 100) + '%';
}
Object.keys(DISENOS).forEach(n => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => cargarDiseno(n); pick.appendChild(b); });
addEventListener('scroll', pintarCapas, { passive: true });
// Las capas se descargan cuando queda poco para llegar, no al abrir la web
const cerca = (el, fn, margen = '1200px') => { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margen }); o.observe(el); };
cerca(capasSec, () => cargarDiseno('Casino & Roulette'));

/* ---------- Prendas, con filtros e inclinación ---------- */
function inclinar(el, fuerza = 10) {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * fuerza}deg`);
    el.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - .5) * fuerza}deg`);
  });
  el.addEventListener('mouseleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
}
const PRENDAS = [
  ['casino', 'Casino & Roulette', 'Chaqueta técnica', 'Chaquetas'], ['jgreen', 'Casino & Roulette', 'Chaqueta técnica · azul y verde', 'Chaquetas'],
  ['jblack', 'Chaqueta técnica', 'Negra', 'Chaquetas'], ['jplay', 'Playgirl', 'Chaqueta técnica', 'Chaquetas'],
  ['track', 'Get a Life', 'Chaqueta de chándal · amarillo', 'Chaquetas'], ['coach', 'Get a Life', 'Chaqueta', 'Chaquetas'],
  ['hnavy', 'Logo árabe', 'Sudaderas · navy', 'Sudaderas'], ['hgarab', 'Logo árabe', 'Sudaderas · verde', 'Sudaderas'], ['hbarab', 'Logo árabe', 'Sudaderas · negro', 'Sudaderas'],
  ['holive', 'Bass Pro', 'Sudadera · oliva', 'Sudaderas'], ['hroolla', 'Get a Life', 'Sudadera · navy', 'Sudaderas'], ['hnavy2', 'Get a Life', 'Sudadera · navy', 'Sudaderas'],
  ['hoods', 'Sudaderas', 'Tres colores', 'Sudaderas'], ['cap', 'Get a Life', 'Gorra · amarillo', 'Gorra'],
];
$('rail').innerHTML = PRENDAS.map(([f, t, s, tipo]) =>
  `<figure class="vidrio" data-tipo="${tipo}"><img loading="lazy" src="${MARCA}mk_${f}.png" alt="${t}, ${s}"><figcaption><b>${t}</b><span>${s}</span></figcaption></figure>`).join('');
$('rail').querySelectorAll('figure').forEach(f => inclinar(f));
['Todo', 'Chaquetas', 'Sudaderas', 'Gorra'].forEach((t, i) => {
  const b = document.createElement('button'); b.textContent = t; if (!i) b.classList.add('sel');
  b.onclick = () => {
    $('filtros').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b));
    $('rail').querySelectorAll('figure').forEach(f => f.classList.toggle('oculto', t !== 'Todo' && f.dataset.tipo !== t));
    $('rail').scrollLeft = 0;
  };
  $('filtros').appendChild(b);
});

/* ---------- La marca año a año ---------- */
const ANIOS = {
  2020: { txt: 'Nace GET A LIFE con su primer logo, el «getalife» en letra de firma.', fijos: ['tv_141.png'] },
  2021: { txt: 'Primeras camisetas: gráficos de pecho y espalda, y bordados.' },
  2022: { txt: 'Más gráficos para camisetas y los primeros emblemas.' },
  2023: { txt: 'Logos en 3D, Baby Girl, Bass Pro y las sudaderas árabe y navy.' },
  2024: { txt: 'Los clubs (Racing, Yacht, Fishing, Fight, Country), Casino & Roulette, las chaquetas, Coast Cloth y Button.' },
  2026: { txt: 'Camisetas para La Zona, en Gandía.', fijos: ['c_zona_logo.png'] },
};

ALL.disenos.then(archivo => {
  $('n-dis').textContent = $('archivo-n').textContent = archivo.length;

  // Archivo: tres filas en sentidos alternos; cada diseño sale una vez y al pulsarlo se abre en el visor
  const orden = barajar(archivo), tam = Math.ceil(orden.length / 3);
  for (let i = 0; i < 3; i++) {
    const fila = orden.slice(i * tam, (i + 1) * tam).map((d, k) => `<button data-k="${i * tam + k}" aria-label="Diseño de ${d.anio}"><img loading="lazy" src="${urlDiseno(d)}" alt=""></button>`).join('');
    $('carrusel').insertAdjacentHTML('beforeend', `<div class="reel-d${i % 2 ? ' rev' : ''}"><div class="row-d">${fila}${fila}</div></div>`);
  }
  $('carrusel').onclick = e => { const b = e.target.closest('button'); if (b) ALL.abrir(orden, +b.dataset.k); };

  // Años
  let elegido = '2024', tocado = false, visible = false;
  function mostrar(anio) {
    elegido = anio;
    $('tabs').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.textContent === anio));
    $('y-anio').textContent = anio; $('y-txt').textContent = ANIOS[anio].txt;
    const fijos = ANIOS[anio].fijos, muestra = fijos ? [] : barajar(archivo.filter(d => d.anio === anio)).slice(0, 8);
    $('y-thumbs').innerHTML = (fijos ? fijos.map(s => MARCA + s) : muestra.map(urlDiseno)).map(s => `<button aria-label="Ver en grande"><img loading="lazy" src="${s}" alt=""></button>`).join('');
    [...$('y-thumbs').children].forEach((b, i) => {
      setTimeout(() => b.classList.add('on'), 60 + i * 70);
      if (fijos) b.style.cursor = 'default'; else b.onclick = () => ALL.abrir(muestra, i);
    });
  }
  Object.keys(ANIOS).forEach(a => { const b = document.createElement('button'); b.textContent = a; b.onclick = () => { tocado = true; mostrar(a); }; $('tabs').appendChild(b); });
  cerca($('tabs'), () => mostrar(elegido));
  new IntersectionObserver(es => visible = es[0].isIntersecting).observe($('tabs').parentElement);
  setInterval(() => { if (!visible || tocado || $('lb').classList.contains('on')) return; const ks = Object.keys(ANIOS); mostrar(ks[(ks.indexOf(elegido) + 1) % ks.length]); }, 5000);

  tele(archivo);
});

/* ---------- Tele VHS: ruido blanco, aberración cromática, tracking, scanlines y viñeta ---------- */
function tele(archivo) {
  const VHS = { scan: .35, chroma: .4, bleed: .3, noise: .25, wobble: .3, vignette: .5 }; // valores de serie de SUPVISIONS
  const cv = $('tvcv'), c = cv.getContext('2d'), buf = document.createElement('canvas'), b = buf.getContext('2d');
  const rnd = (a, z) => a + Math.random() * (z - a);
  let W = 0, H = 0, DPR = 1, ruido = [], vig = null, scanPat = null;
  let img = null, cambio = -1e9, visible = false, orden = [], pos = -1, pausa = false, inicio = performance.now();

  function medir() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = Math.max(1, Math.round(cv.clientWidth * DPR)); H = cv.height = Math.max(1, Math.round(cv.clientHeight * DPR));
    buf.width = W; buf.height = H; ruido = []; vig = null; scanPat = null;
  }
  function framesRuido() {
    const nw = Math.ceil(W / 3), nh = Math.ceil(H / 3);
    for (let k = 0; k < 4; k++) {
      const cc = document.createElement('canvas'); cc.width = nw; cc.height = nh;
      const x = cc.getContext('2d'), id = x.createImageData(nw, nh), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      x.putImageData(id, 0, 0); ruido.push(cc);
    }
  }
  function patronScan() {
    const cc = document.createElement('canvas'), step = Math.max(2, Math.round(2 * DPR));
    cc.width = 1; cc.height = step * 2;
    const x = cc.getContext('2d'); x.fillStyle = 'rgba(0,0,0,0.7)'; x.fillRect(0, 0, 1, step);
    return c.createPattern(cc, 'repeat');
  }
  function vineta() {
    const cc = document.createElement('canvas'); cc.width = W; cc.height = H;
    const x = cc.getContext('2d'), g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .72);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${VHS.vignette * .85})`);
    x.fillStyle = g; x.fillRect(0, 0, W, H); return cc;
  }
  function dibujar(ms) {
    const t = ms / 1000;
    if (!ruido.length) framesRuido();
    if (!scanPat) scanPat = patronScan();
    if (!vig) vig = vineta();
    const nf = ruido[(t * 20 | 0) % 4], enCambio = ms - cambio < 420;
    // 0) fondo de ruido blanco y diseño
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#0c0e0d'; c.fillRect(0, 0, W, H);
    c.imageSmoothingEnabled = false; c.globalAlpha = enCambio ? 1 : .5; c.drawImage(nf, 0, 0, W, H); c.imageSmoothingEnabled = true; c.globalAlpha = 1;
    if (img && img.complete && img.naturalWidth && !enCambio) {
      const s = Math.min(W * .8 / img.naturalWidth, H * .78 / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
      c.drawImage(img, (W - w) / 2 + (Math.random() < .06 ? rnd(-4, 4) * DPR : 0), (H - h) / 2, w, h);
    }
    // 1) aberración cromática y sangrado
    b.clearRect(0, 0, W, H); b.drawImage(cv, 0, 0);
    const dx = (VHS.chroma * 12 + Math.sin(t * 6) * VHS.wobble * 4) * DPR;
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = .45 * VHS.chroma; c.drawImage(buf, dx, 0); c.drawImage(buf, -dx, 0);
    c.globalAlpha = .3 * VHS.bleed; c.drawImage(buf, dx * 2.2, VHS.bleed * 2 * DPR);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // 2) tracking: bandas desplazadas, más fuertes al cambiar de canal
    const wob = enCambio ? 1 : VHS.wobble, bandas = 6 + ((wob * 10) | 0);
    for (let k = 0; k < bandas; k++) {
      const by = ((k / bandas) * H + (t * 120 * wob) % (H / bandas)) | 0, bh = Math.max(2, (H / bandas) * rnd(.3, .8)) | 0;
      const off = Math.sin(t * 7 + k * 1.3) * wob * 30 * DPR + (Math.random() - .5) * wob * 10 * DPR;
      c.drawImage(buf, 0, by, W, bh, off, by, W, bh);
    }
    // 3) scanlines y barra brillante que baja
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = VHS.scan; c.fillStyle = scanPat; c.fillRect(0, 0, W, H);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const barY = ((t * 80) % (H / DPR)) * DPR, g = c.createLinearGradient(0, barY - 50 * DPR, 0, barY + 50 * DPR);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${VHS.scan * .1})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, barY - 50 * DPR, W, 100 * DPR);
    // 4) ruido encima y 5) viñeta
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = VHS.noise * .5; c.imageSmoothingEnabled = false; c.drawImage(nf, 0, 0, W, H);
    c.imageSmoothingEnabled = true; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.drawImage(vig, 0, 0);
    $('tvtrack').style.opacity = enCambio ? 1 : 0;
  }
  new IntersectionObserver(es => visible = es[0].isIntersecting).observe(cv);
  new ResizeObserver(medir).observe(cv);
  let ultimo = 0;
  (function bucle(ms) {
    requestAnimationFrame(bucle);
    if (!visible || ms - ultimo < 33 || $('lb').classList.contains('on')) return; // ~30 fps y solo en pantalla
    ultimo = ms;
    if (!W) medir();
    dibujar(ms);
    const s = Math.floor((ms - inicio) / 1000);
    $('tvtime').textContent = `SP ${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  })(0);
  function rebarajar() {
    const ult = orden[orden.length - 1];
    orden = barajar(archivo.map((_, k) => k));
    if (orden[0] === ult && orden.length > 1) [orden[0], orden[1]] = [orden[1], orden[0]];
  }
  function canal(paso) {
    pos += paso;
    if (pos >= orden.length || !orden.length) { rebarajar(); pos = 0; }
    if (pos < 0) pos = orden.length - 1;
    const d = archivo[orden[pos]];
    cambio = performance.now();
    img = new Image(); img.src = urlDiseno(d);
    $('tvch').textContent = `CH ${pad(pos + 1)}`;
    $('tvlabel').textContent = `GETALIFE.ARCHIVE · ${d.anio}`;
    $('tvcount').textContent = `${pad(pos + 1, 3)} / ${pad(orden.length, 3)}`;
  }
  $('tvnext').onclick = () => canal(1);
  $('tvprev').onclick = () => canal(-1);
  $('tv').onmouseenter = () => pausa = true; $('tv').onmouseleave = () => pausa = false;
  setInterval(() => { if (visible && !pausa) canal(1); }, 2600);
  cerca(cv, () => canal(1));
}
