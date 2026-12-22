// Logos de GET A LIFE en 3D (cromo, esmeralda u holográfico). Sale del portfolio principal.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const MODELOS = {
  'Get a Life 3D': { f: 'm_r21', meta: '2024 · Illustrator 3D', desc: 'El logo GET A LIFE con volumen, extruido y biselado.' },
  'Get a Life arco': { f: 'm_rot', meta: '2023 · Blender', desc: 'Las letras «getalife» en arco, pensadas para girar.' },
  'Esfera': { f: 'm_sfera', meta: '2023 · Illustrator 3D', desc: 'GET A LIFE envuelto alrededor de una esfera.' },
};
// Los modelos se cargan cuando queda poco para llegar a la sección
const box = document.getElementById('viewer'), loading = document.getElementById('loading');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
box.insertBefore(renderer.domElement, box.children[1]);
const scene = new THREE.Scene();

// Estudio de alto contraste: sala negra con softboxes blancos y una tira esmeralda.
const estudio = new THREE.Scene();
estudio.background = new THREE.Color(0x000000);
const panel = (w, h, color, x, y, z, ry = 0, rx = 0, fuerza = 1) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); estudio.add(m);
};
panel(14, 4, 0xffffff, 0, 7, 0, 0, Math.PI / 2, 3);
panel(3, 12, 0xffffff, -7, 0, 0, Math.PI / 2, 0, 2.5);
panel(3, 12, 0x3be0a5, 7, 0, 0, -Math.PI / 2, 0, 2.5);
panel(14, 1.2, 0xffffff, 0, 1.5, -7, 0, 0, 2);
panel(5, 5, 0xffffff, -4, 2, 7, Math.PI * .75, 0, 2);
panel(2, 8, 0xd9fff1, 4, -1, 7, -Math.PI * .75, 0, 1.5);
panel(14, 14, 0x1a1f1d, 0, -7, 0, 0, Math.PI / 2, 1);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(estudio, .01).texture;
scene.add(new THREE.AmbientLight(0xffffff, .25));

const MATS = {
  'Cromo': new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .035, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.5, side: THREE.DoubleSide }),
  'Esmeralda': new THREE.MeshPhysicalMaterial({ color: 0x1fd394, metalness: .55, roughness: .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.6, emissive: 0x0a7a50, emissiveIntensity: .45, side: THREE.DoubleSide }),
  'Holográfico': new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: .1, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [150, 900], envMapIntensity: 1.7, side: THREE.DoubleSide }),
};
let mat = MATS['Cromo'];
const camera = new THREE.PerspectiveCamera(35, 1, .01, 1000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.enableZoom = false; controls.enablePan = false; controls.autoRotate = true; controls.autoRotateSpeed = 1.6;
controls.addEventListener('start', () => controls.autoRotate = false);
const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/'));
let actual = null;

function pintar() { if (actual) actual.traverse(o => { if (o.isMesh) o.material = mat; }); }
function cargar(nombre) {
  const m = MODELOS[nombre];
  loading.style.display = '';
  document.getElementById('m3name').textContent = nombre;
  document.getElementById('m3meta').textContent = m.meta;
  document.getElementById('m3desc').textContent = m.desc;
  document.querySelectorAll('#pick3d button').forEach(b => b.classList.toggle('sel', b.textContent === nombre));
  loader.load(`/assets/media/${m.f}.glb`, g => {
    if (actual) scene.remove(actual);
    actual = g.scene;
    actual.traverse(o => { if (o.isMesh) o.geometry.computeVertexNormals(); });
    pintar();
    const caja = new THREE.Box3().setFromObject(actual), centro = caja.getCenter(new THREE.Vector3()), tam = caja.getSize(new THREE.Vector3()).length();
    actual.position.sub(centro);
    scene.add(actual);
    const lejos = Math.max(1.6, 1.75 / camera.aspect); // en pantallas estrechas, más lejos para que quepa
    camera.position.set(0, tam * .19 * lejos, tam * lejos); camera.near = tam / 100; camera.far = tam * 10; camera.updateProjectionMatrix();
    controls.target.set(0, 0, 0); controls.autoRotate = true; controls.update();
    loading.style.display = 'none';
  }, undefined, e => { loading.textContent = 'No se pudo cargar'; console.error(e); });
}
const boton = (cont, texto, fn) => { const b = document.createElement('button'); b.textContent = texto; b.onclick = fn; document.getElementById(cont).appendChild(b); return b; };
Object.keys(MODELOS).forEach(n => boton('pick3d', n, () => cargar(n)));
Object.keys(MATS).forEach(n => boton('pickmat', n, () => {
  mat = MATS[n]; pintar();
  document.querySelectorAll('#pickmat button').forEach(b => b.classList.toggle('sel', b.textContent === n));
}));
document.querySelector('#pickmat button').classList.add('sel');

function size() { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(size).observe(box); size();
let enPantalla = false;
new IntersectionObserver(es => enPantalla = es[0].isIntersecting).observe(box);
renderer.setAnimationLoop(() => { if (!enPantalla) return; controls.update(); renderer.render(scene, camera); });
const cerca3d = new IntersectionObserver(es => { if (es[0].isIntersecting) { cerca3d.disconnect(); cargar('Get a Life 3D'); } }, { rootMargin: '1200px' });
cerca3d.observe(box);
