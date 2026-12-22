// Esfera 3D con fotos de viaje y diseños de la marca
import * as THREE from 'three';

const hero = document.getElementById('hero'), canvas = document.getElementById('esfera'), texto = document.getElementById('hero-texto'), pista = document.querySelector('.hero .pista'), fundido = document.querySelector('.hero .fundido');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(45, 1, .1, 100);
let lejos = 15.5;
const grupo = new THREE.Group();
scene.add(grupo);

// 160 fotos de viaje y 60 diseños de GET A LIFE repartidos por igual: la mezcla de los dos portfolios
const [fotos, disenos] = await Promise.all([ALL.fotos, ALL.disenos]);
const deViaje = fotos.filter(f => f.v).slice(0, 160), deMarca = [...disenos].sort(() => Math.random() - .5).slice(0, 60);
const total = deViaje.length + deMarca.length, piezas = [];
for (let i = 0, f = 0, d = 0; i < total; i++) piezas.push(d < deMarca.length && (d + 1) / deMarca.length <= (i + 1) / total ? deMarca[d++] : deViaje[f++]);
const loader = new THREE.TextureLoader();
const R = 5.8, N = piezas.length, ORO = Math.PI * (3 - Math.sqrt(5));

// Los diseños son PNG transparentes: se pintan en una tarjeta clara para que se lean sobre el negro
function tarjeta(d) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = '#EDEFEA'; x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c), im = new Image();
  im.onload = () => { const s = Math.min(212 / im.naturalWidth, 212 / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; x.drawImage(im, (256 - w) / 2, (256 - h) / 2, w, h); tex.needsUpdate = true; };
  im.src = ALL.urlDiseno(d);
  return tex;
}
const mallas = piezas.map((p, i) => {
  const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), th = ORO * i;
  const sitio = new THREE.Vector3(Math.cos(th) * r * R, y * R, Math.sin(th) * r * R);
  const esDiseno = p.id !== undefined;
  const alto = esDiseno ? 1.02 : 1.15, ancho = esDiseno ? alto : alto * Math.min(1.6, Math.max(.62, p.r));
  const tex = esDiseno ? tarjeta(p) : loader.load(ALL.mini(p));
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true }));
  m.position.copy(sitio);
  m.lookAt(sitio.clone().multiplyScalar(2));
  m.userData = { p, escala: 1 };
  grupo.add(m);
  return m;
});
const abrirPieza = p => p.id !== undefined ? ALL.abrir(deMarca, deMarca.indexOf(p)) : ALL.abrir(deViaje, deViaje.indexOf(p));

// Arrastrar para girar (con inercia) y pulsar una foto para verla en grande
let vx = .0016, vy = 0, arrastrando = false, px = 0, py = 0, movido = 0;
const ray = new THREE.Raycaster(), puntero = new THREE.Vector2(-9, -9);
const apuntar = e => { const r = canvas.getBoundingClientRect(); puntero.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
canvas.addEventListener('pointerdown', e => { apuntar(e); arrastrando = true; movido = 0; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  apuntar(e);
  if (!arrastrando) return;
  const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; movido += Math.abs(dx) + Math.abs(dy);
  vx = dx * .004; vy = dy * .004;
});
canvas.addEventListener('pointerup', () => {
  arrastrando = false;
  if (movido < 6) { ray.setFromCamera(puntero, cam); const hit = ray.intersectObjects(mallas)[0]; if (hit) abrirPieza(hit.object.userData.p); }
});
canvas.addEventListener('pointerleave', () => puntero.set(-9, -9));

// Entrada: la esfera aparece girando cuando se pulsa «Entrar»
let intro = document.body.classList.contains('dentro') ? 1 : 0, t0 = performance.now();
addEventListener('entrar', () => { t0 = performance.now(); intro = 1; });

function medir() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); lejos = Math.max(15.5, Math.min(32, 13.2 / cam.aspect)); }
new ResizeObserver(medir).observe(canvas); medir();
const suave = t => t * t * (3 - 2 * t);
let hover = null;
renderer.setAnimationLoop(now => {
  if (document.body.classList.contains('cerrado')) return; // con la portada delante no se dibuja: el vídeo va fluido
  const rh = hero.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -rh.top / (rh.height - innerHeight)));
  if (rh.bottom < 0) return; // ya pasó: no gastar
  // Giro con inercia
  if (!arrastrando) { vx += (.0016 - vx) * .02; vy *= .95; }
  grupo.rotation.y += vx; grupo.rotation.x = Math.max(-.6, Math.min(.6, grupo.rotation.x + vy));
  // Entrada
  const e = intro ? Math.min(1, (now - t0) / 1600) : (document.body.classList.contains('dentro') ? 1 : .35);
  const ent = suave(e);
  // Al bajar: la esfera se abre, la cámara entra y las fotos se van al fondo
  const s = suave(p);
  grupo.scale.setScalar((.4 + .6 * ent) * (1 + s * 2.6));
  cam.position.z = lejos - s * (lejos - 2.5);
  const alfa = 1 - suave(Math.min(1, Math.max(0, (p - .5) / .45)));
  canvas.style.opacity = alfa;
  texto.style.opacity = fundido.style.opacity = Math.max(0, 1 - p * 4) * ent;
  pista.style.opacity = Math.max(0, 1 - p * 6) * ent;
  // Foto bajo el ratón: un poco más grande
  ray.setFromCamera(puntero, cam);
  const hit = p < .2 ? ray.intersectObjects(mallas)[0] : null;
  hover = hit ? hit.object : null;
  for (const m of mallas) {
    const obj = m === hover ? 1.35 : 1;
    m.userData.escala += (obj - m.userData.escala) * .15;
    m.scale.setScalar(m.userData.escala);
    m.material.opacity = alfa;
  }
  canvas.style.cursor = hover ? 'zoom-in' : '';
  renderer.render(scene, cam);
});
