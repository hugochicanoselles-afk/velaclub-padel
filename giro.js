/* VELA CLUB · la pala gira sobre sí misma según bajas y enseña sus características. */
import { crearPala, crearEscena } from "./pala3d.js?v=2";

const sec = document.getElementById("pala");
const canvas = document.getElementById("pala3d");
const pasos = [...document.querySelectorAll(".giro__paso")];
const barra = document.getElementById("giroBarra");
const plano = document.getElementById("palaPlano");

const TAU = Math.PI * 2;
// claves: p (avance), giro Y, inclinación X, ladeo Z, x, y, escala
const CLAVES = [
  { p: 0.00, ry: -0.55, rx: 0.10, rz: 0.10, x: 15, y: -2.5, s: 1 },
  { p: 0.20, ry: 0.22, rx: 0.04, rz: -0.06, x: -15, y: -2.5, s: 1 },
  { p: 0.40, ry: Math.PI + 0.42, rx: 0.06, rz: 0.08, x: 15, y: -2.5, s: 1 },
  { p: 0.60, ry: Math.PI * 1.5 + 0.85, rx: 0.16, rz: 0.04, x: -14, y: -2.5, s: 1.04 },
  { p: 0.80, ry: TAU + 0.06, rx: 0.9, rz: 0.0, x: 13, y: -16, s: 1.25 },
  { p: 1.00, ry: TAU + 0.42, rx: 0.06, rz: -0.08, x: -15, y: -2.5, s: 1 }
];
const suave = t => t * t * t * (t * (t * 6 - 15) + 10);
const mezcla = (a, b, t) => a + (b - a) * t;
function pose(p, movil) {
  let i = 0;
  while (i < CLAVES.length - 2 && p > CLAVES[i + 1].p) i++;
  const a = CLAVES[i], b = CLAVES[i + 1], t = suave(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
  const o = {};
  for (const k of ["ry", "rx", "rz", "x", "y", "s"]) o[k] = mezcla(a[k], b[k], t);
  if (movil) { o.x = 0; o.y = o.y * 0.7 + 12; o.s *= 0.72; }
  return o;
}
function avance() {
  const r = sec.getBoundingClientRect(), recorrido = r.height - innerHeight;
  return Math.min(1, Math.max(0, -r.top / recorrido));
}
function marcarPaso(p) {
  const activo = p < 0.1 ? 0 : Math.min(5, Math.round(p / 0.2));
  pasos.forEach(el => el.classList.toggle("is-activo", +el.dataset.paso === activo));
  if (barra) barra.style.transform = `scaleX(${p})`;
}

async function iniciar() {
  const { renderer, scene, camera } = crearEscena(canvas);
  const pala = await crearPala(renderer, ".");
  scene.add(pala);
  let movil = false, visible = true, actual, ultimo = performance.now();

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    movil = w < 820;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = movil ? 168 : 138;
    camera.updateProjectionMatrix();
  }
  medir();
  actual = pose(avance(), movil);
  addEventListener("resize", medir);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) ultimo = performance.now(); }).observe(sec);

  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    if (!visible) return;
    const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
    const p = avance(), obj = pose(p, movil), k = 1 - Math.exp(-dt * 7);
    for (const c in obj) actual[c] += (obj[c] - actual[c]) * k;
    const flota = Math.sin(ahora / 1400) * 0.35;
    pala.rotation.set(actual.rx, actual.ry, actual.rz);
    pala.position.set(actual.x, actual.y + flota, 0);
    pala.scale.setScalar(actual.s);
    marcarPaso(p);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(cuadro);
  sec.classList.add("is-3d");
}

function sinWebGL() {
  try { const c = document.createElement("canvas"); return !(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return true; }
}
if (sec && canvas) {
  addEventListener("scroll", () => marcarPaso(avance()), { passive: true });
  marcarPaso(avance());
  if (sinWebGL()) { plano.hidden = false; canvas.hidden = true; }
  else iniciar().catch(err => { console.warn("Pala 3D no disponible:", err); plano.hidden = false; canvas.hidden = true; });
}
