// Portfolio completo: portada, fondo de fotos, visor y parte de viajes.
// Las fotos, los diseños y los vídeos antiguos se cargan desde los otros dos portfolios
// (gonxxxxxx.github.io y gonxxxxxx.github.io/viajes), que están en el mismo dominio.
const MARCA = '/assets/media/', VIAJES = '/viajes/assets/';
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad = (n, l = 2) => String(n).padStart(l, '0');
const barajar = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const movil = () => matchMedia('(max-width: 820px)').matches;

// fotos.json: v = 1 si la foto es del portfolio de viajes y 0 si es del principal; ya vienen sin repetidas
const media = f => f.v ? `${VIAJES}fotos/pm_${pad(f.n, 3)}.jpg` : `${MARCA}gm_${pad(f.n, 3)}.jpg`;
const grande = f => f.v ? `${VIAJES}fotos/pf_${pad(f.n, 3)}.jpg` : `${MARCA}gf_${pad(f.n, 3)}.jpg`;
const mini = f => f.v ? `${VIAJES}fotos/pt_${pad(f.n, 3)}.jpg` : media(f);
const urlDiseno = d => `${MARCA}tv_${pad(d.id, 3)}.png`;

window.ALL = { mini, urlDiseno };
// Las 160 primeras (esfera y principio del fondo) son del portfolio de viajes; después, todas mezcladas
ALL.fotos = fetch('assets/fotos.json').then(r => r.json()).then(l => { const v = barajar(l.filter(f => f.v)); return [...v.slice(0, 160), ...barajar([...v.slice(160), ...l.filter(f => !f.v)])]; });
ALL.disenos = fetch(MARCA + 'archivo.json').then(r => r.json());

/* ---------- Portada ---------- */
const vp = $('v-portada');
const fuera = () => document.body.classList.contains('dentro');
['canplay', 'pause'].forEach(ev => vp.addEventListener(ev, () => { if (!fuera() && vp.paused && vp.readyState >= 3) vp.play().catch(() => {}); }));
vp.play().catch(() => {});
$('sonido').onclick = () => {
  vp.muted = !vp.muted;
  $('sonido').setAttribute('aria-pressed', String(!vp.muted));
  $('sonido').querySelector('span').textContent = vp.muted ? 'Activar sonido' : 'Silenciar';
};
let ocultar = null;
function entrar() {
  if (fuera()) return;
  $('portada').classList.add('fuera');
  document.body.classList.remove('cerrado');
  document.body.classList.add('dentro');
  // Al acabar la animación se quita de verdad: si no, algunos navegadores dejan el vídeo pintado encima
  ocultar = setTimeout(() => { vp.pause(); $('portada').style.visibility = 'hidden'; }, 1300);
  dispatchEvent(new Event('entrar'));
}
$('entrar').onclick = entrar;
$('a-portada').onclick = () => {
  clearTimeout(ocultar);
  scrollTo({ top: 0, behavior: 'instant' });
  $('portada').style.visibility = '';
  document.body.classList.add('cerrado');
  document.body.classList.remove('dentro');
  requestAnimationFrame(() => $('portada').classList.remove('fuera'));
  vp.play().catch(() => {});
};
addEventListener('keydown', e => { if (e.key === 'Enter' && !fuera() && e.target === document.body) entrar(); });
if (location.hash.length > 1 && document.querySelector(location.hash)) entrar(); // enlace directo a una sección

/* ---------- Menú en pantallas pequeñas y sección actual ---------- */
const nav = $('nav'), menu = $('menu');
const abrirMenu = si => { nav.classList.toggle('abierto', si); menu.setAttribute('aria-expanded', String(si)); menu.textContent = si ? 'Cerrar' : 'Menú'; };
menu.onclick = () => abrirMenu(!nav.classList.contains('abierto'));
nav.onclick = e => { if (e.target.closest('a')) abrirMenu(false); };
const secciones = [...document.querySelectorAll('main > section')];

/* ---------- Visor: fotos, diseños y vídeo ---------- */
const lb = $('lb');
let lista = [], pos = 0;
const pintar = () => {
  pos = (pos + lista.length) % lista.length;
  const x = lista[pos];
  $('lbmedia').innerHTML = x.id !== undefined ? `<img class="dis" src="${urlDiseno(x)}" alt="Diseño GET A LIFE, ${x.anio}">` : `<img src="${grande(x)}" alt="">`;
  $('lbc').textContent = `${pos + 1} / ${lista.length}${x.anio ? ` · ${x.anio}` : ''}`;
};
const flechas = si => $('lbp').style.display = $('lbn').style.display = si ? '' : 'none';
ALL.abrir = (l, i = 0) => { lista = l; pos = i; flechas(l.length > 1); pintar(); lb.classList.add('on'); $('lbx').focus(); };
ALL.abrirVideo = src => {
  lista = []; flechas(false); $('lbc').textContent = '';
  $('lbmedia').innerHTML = `<video src="${src}" controls autoplay playsinline></video>`;
  lb.classList.add('on');
  vistas.forEach(v => v.pause()); // que el vídeo grande no compita con los del fondo
};
function cerrarVisor() { lb.classList.remove('on'); $('lbmedia').innerHTML = ''; vistas.forEach(v => { if (v.enPantalla) v.play().catch(() => {}); }); }
$('lbx').onclick = cerrarVisor;
$('lbp').onclick = () => { pos--; pintar(); };
$('lbn').onclick = () => { pos++; pintar(); };
lb.onclick = e => { if (e.target === lb || e.target.id === 'lbmedia') cerrarVisor(); };
addEventListener('keydown', e => {
  if (!lb.classList.contains('on')) return;
  if (e.key === 'Escape') cerrarVisor();
  if (e.key === 'ArrowLeft' && lista.length > 1) { pos--; pintar(); }
  if (e.key === 'ArrowRight' && lista.length > 1) { pos++; pintar(); }
});

/* ---------- Apariciones y vídeos que solo se reproducen cuando se ven ---------- */
const vistos = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); vistos.unobserve(e.target); } }), { threshold: .08 });
document.querySelectorAll('[data-rev]').forEach(el => vistos.observe(el));
const vistas = [...document.querySelectorAll('video[data-vista]')];
const enVista = new IntersectionObserver(es => es.forEach(e => {
  e.target.enPantalla = e.isIntersecting;
  if (e.isIntersecting && !lb.classList.contains('on')) e.target.play().catch(() => {}); else e.target.pause();
}), { threshold: .15 });
vistas.forEach(v => enVista.observe(v));
$('ver-escapada').onclick = () => ALL.abrirVideo(movil() ? 'assets/video/escapada-720.mp4' : 'assets/video/escapada.mp4');
$('ver-trailer').onclick = () => ALL.abrirVideo(`${VIAJES}video/${movil() ? 'viaje2-720' : 'viaje2'}.mp4?v=202611051600`);

/* ---------- Destinos ---------- */
// f = números de foto (portfolio de viajes) de cada sitio; al pulsarlo se abre la galería solo con ellas
const DESTINOS = [
  { pais: 'España', sitios: [{ n: 'Gandía', f: [86, 87, 89, 91, 96, 97, 102, 209] }, { n: 'Valencia', f: [88] }] },
  { pais: 'Portugal', sitios: [{ n: 'Lisboa', f: [196] }] },
  { pais: 'Francia', sitios: [{ n: 'París', f: [48] }, { n: 'Versalles', f: [45] }] },
  { pais: 'Bélgica', sitios: [{ n: 'Bruselas', f: [208, 212, 213, 215, 216, 219, 221, 222, 223, 224, 227] }, { n: 'Brujas', f: [210, 226, 228] }, { n: 'Amberes', f: [218, 229] }, { n: 'Gante', f: [220] }] },
  { pais: 'Países Bajos', sitios: [{ n: 'Ámsterdam', f: [3, 4, 12] }, { n: 'Zwolle', f: [5] }] },
  { pais: 'Alemania', sitios: [{ n: 'Berlín', f: [1, 245, 248] }] },
  { pais: 'Reino Unido', sitios: [{ n: 'Londres', f: [119] }, { n: 'Paignton', f: [77] }] },
  { pais: 'Estados Unidos', sitios: [{ n: 'Chicago', f: [51, 52, 53, 54, 55, 56, 57, 59, 60, 61, 63, 75] }, { n: 'Whiting (Indiana)', f: [65] },
    { n: 'Grand Haven', f: [20, 26, 28, 33, 34, 41, 42, 44, 66, 68, 69, 71, 74, 76, 78, 79, 83] }, { n: 'Spring Lake', f: [40, 67, 73, 80, 85] },
    { n: 'Fruitport', f: [19, 23, 70, 81] }, { n: 'Rockford', f: [24, 27, 43] }, { n: 'Beechwood', f: [18] }, { n: 'Norton Shores', f: [35] }, { n: 'Hart', f: [84] }] },
];
const cuantas = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
$('paises').innerHTML = DESTINOS.map(p => `<details name="pais"><summary><b>${p.pais}</b><small>${cuantas(p.sitios.length, 'sitio', 'sitios')} · ${cuantas(p.sitios.reduce((a, s) => a + s.f.length, 0), 'foto', 'fotos')}</small><i>⌄</i></summary>
  <div class="sitios">${p.sitios.map(s => `<button class="sitio" data-f="${s.f.join(',')}">${s.n}<small>${cuantas(s.f.length, 'foto', 'fotos')}</small></button>`).join('')}</div></details>`).join('');
$('paises').querySelectorAll('.sitio').forEach(b => {
  const fotos = b.dataset.f.split(',').map(n => ({ v: 1, n: +n }));
  b.onmouseenter = () => { $('foto-d').firstElementChild.src = media(fotos[0]); $('foto-d').classList.add('on'); };
  b.onmouseleave = () => $('foto-d').classList.remove('on');
  b.onclick = () => ALL.abrir(fotos);
});

/* ---------- Fondo de fotos que se va llenando ---------- */
function crearMuro({ fotos, umbral, tope, min = 14, max = 24 }) {
  const wall = document.createElement('div'); wall.id = 'wall';
  const veil = document.createElement('div'); veil.id = 'veil';
  document.body.prepend(wall, veil);
  const COLS = 8, ROWS = 6, els = [];
  let celdas = [], umbrales = [];
  const calcular = () => { umbrales = fotos.map((_, k) => umbral(k)); };
  function crear(k) {
    if (!celdas.length) celdas = barajar([...Array(COLS * ROWS).keys()]);
    const c = celdas.pop(), esc = movil() ? 1.9 : 1;
    const cx = (c % COLS + .35 + Math.random() * .3) / COLS, cy = (Math.floor(c / COLS) + .35 + Math.random() * .3) / ROWS;
    const w = (min + Math.random() * (max - min)) * esc, ratio = [.75, 1, 1.33, .66][Math.floor(Math.random() * 4)];
    const el = document.createElement('div');
    el.className = 'ph';
    el.style.cssText = `left:calc(${(cx * 100).toFixed(1)}% - ${w / 2}vw); top:calc(${(cy * 100).toFixed(1)}% - ${(w * ratio / 2).toFixed(1)}vw); width:${w.toFixed(1)}vw; height:${(w * ratio).toFixed(1)}vw; --g:${((Math.random() - .5) * 10).toFixed(1)}deg; z-index:${k}`;
    el.innerHTML = `<div><img src="${media(fotos[k])}" alt="" decoding="async"></div>`;
    el.vel = .03 + Math.random() * .07;
    wall.appendChild(el);
    return el;
  }
  let pendiente = 0;
  function update() {
    const y = scrollY;
    let n = 0, nuevas = 0;
    while (n < umbrales.length && umbrales[n] <= y) n++;
    for (let k = 0; k < Math.min(umbrales.length, n + 2); k++) {
      if (k < n - tope - 8) { if (els[k]) { els[k].remove(); els[k] = null; } continue; }
      if (!els[k]) {
        if (k < n - tope) continue; // ya tocaría que se hubiera ido
        if (++nuevas > 2) continue; // como mucho dos por fotograma; el resto, en los siguientes
        els[k] = crear(k);
      }
      const el = els[k];
      el.classList.toggle('in', k < n);
      el.classList.toggle('old', k < n - tope);
      if (k < n && k >= n - tope) el.style.transform = `translateY(${(-(y - umbrales[k]) * el.vel).toFixed(1)}px)`;
    }
    for (let k = n + 2; k < els.length; k++) {
      if (!els[k]) continue;
      if (k > n + 30) { els[k].remove(); els[k] = null; } else els[k].classList.remove('in', 'old');
    }
    if (nuevas > 2 && !pendiente) pendiente = requestAnimationFrame(() => { pendiente = 0; update(); });
  }
  calcular();
  addEventListener('resize', () => { calcular(); update(); });
  return { update, recalcular: calcular, veil };
}

ALL.fotos.then(fotos => {
  document.querySelectorAll('[data-n-fotos]').forEach(e => e.textContent = fotos.length);
  const muestra = barajar(fotos).slice(0, 9);
  $('mosaico').innerHTML = muestra.map(f => `<button aria-label="Ver foto en grande"><img loading="lazy" src="${media(f)}" alt=""></button>`).join('');
  const orden = barajar(fotos);
  [...$('mosaico').children].forEach((b, i) => b.onclick = () => ALL.abrir(orden, orden.indexOf(muestra[i])));
  $('ver-carrete').onclick = () => ALL.abrir(orden);

  // Empieza a llenarse mientras se abre la esfera; después entran unas nueve fotos por pantalla
  const hero = $('hero');
  const muro = crearMuro({
    fotos, tope: movil() ? 40 : 72,
    umbral: k => {
      const largo = hero.offsetHeight - innerHeight;
      return k < 90 ? (.22 + k / 90 * .74) * largo : largo + (k - 89) * .11 * innerHeight;
    },
  });
  const escapada = $('escapada'), marco = $('marco');
  let antes = '';
  const onScroll = () => {
    // Primero todas las medidas y después los cambios: así el navegador no recalcula la página dos veces
    const H = innerHeight, rh = hero.getBoundingClientRect(), re = escapada.getBoundingClientRect(), p = clamp(-rh.top / (rh.height - H));
    // Sección en la que estamos: cambia el acento y el velo
    const actual = secciones.find(s => { const r = s.getBoundingClientRect(); return r.top <= H * .5 && r.bottom > H * .5; });
    const parte = actual?.dataset.parte || 'viajes';
    if (document.body.dataset.parte !== parte) document.body.dataset.parte = parte;
    const id = actual?.id || '-';
    if (id !== antes) { antes = id; nav.querySelectorAll('a').forEach(a => a.classList.toggle('aqui', a.hash === '#' + id)); }
    muro.veil.style.opacity = rh.bottom > H * .5 ? .2 + p * .4 : parte === 'marca' ? .9 : .65;
    // La escapada: el marco se abre mientras se baja y al final sale la ficha
    if (re.top < H && re.bottom > 0) {
      const q = clamp((H * .35 - re.top) / (re.height - H * .75)), s = q * q * (3 - 2 * q);
      marco.style.setProperty('--p', s.toFixed(4));
      $('esc-titulo').style.opacity = 1 - clamp((q - .62) / .2);
      $('esc-ficha').style.opacity = clamp((q - .72) / .2);
      $('esc-ficha').style.pointerEvents = q > .8 ? '' : 'none';
    }
    muro.update();
  };
  addEventListener('scroll', onScroll, { passive: true });
  // La altura de la página cambia al cargar fuentes e imágenes: se vuelve a repartir
  new ResizeObserver(() => { muro.recalcular(); onScroll(); }).observe(document.querySelector('main'));
  onScroll();
});
