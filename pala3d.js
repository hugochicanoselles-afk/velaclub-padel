/* VELA CLUB · Pala VELA Control en 3D (Three.js).
   Modelo propio hecho con geometría: cabeza redonda de 26 cm con 3,8 cm de grosor,
   agujeros taladrados, puente abierto, mango con overgrip, tapón y cordón.
   Texturas pintadas en canvas: caras verde y marfil, carbono en el marco y número grabado. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

const V = "#284019", VD = "#18270f", G = "#C9A24B", G2 = "#e6c97f", M = "#F8F6EC";
const BB = { x0: -13.4, x1: 13.4, y0: -19.6, y1: 14.8 }; // caja de la cabeza (cm)

/* ---------- Contorno de la cabeza (cm, y hacia arriba) ---------- */
const DER = [[0, 14.5], [4, 14.15], [7.6, 12.95], [10.6, 10.45], [12.5, 6.85], [13.1, 2.6], [12.85, -1.8], [11.75, -6.0], [9.7, -9.8], [7.0, -13.3], [4.7, -16.2], [3.25, -18.25], [2.7, -19.35]];
function contorno() {
  const izq = DER.slice(1).map(([x, y]) => [-x, y]).reverse();
  const pts = [...izq, ...DER].map(([x, y]) => new THREE.Vector3(x, y, 0));
  const c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  return c.getPoints(260).map(p => new THREE.Vector2(p.x, p.y));
}
function corazon() {
  const P = [[-5.0, -9.55], [-2.6, -9.05], [0, -8.95], [2.6, -9.05], [5.0, -9.55], [3.5, -12.3], [1.35, -15.2], [0, -16.0], [-1.35, -15.2], [-3.5, -12.3]];
  const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal");
  return c.getPoints(120).map(p => new THREE.Vector2(p.x, p.y));
}
function dentro(pt, poly) {
  let d = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) d = !d;
  }
  return d;
}
const distMin = (pt, poly) => Math.min(...poly.map(p => p.distanceTo(pt)));
function agujeros(out) {
  const res = [], sx = 2.32, sy = 2.02;
  for (let j = 0; j <= 8; j++) {
    const y = -1.6 + j * sy;
    for (let k = -6; k <= 6; k++) {
      const x = (j % 2 ? (k + 0.5) : k) * sx;
      if (j % 2 && k === 6) continue;
      const p = new THREE.Vector2(x, y);
      if (y > 12.4 || !dentro(p, out) || distMin(p, out) < 1.85) continue;
      res.push(p);
    }
  }
  return res;
}
function forma(out, cor, hs, r) {
  const s = new THREE.Shape(out);
  s.holes.push(new THREE.Path(cor));
  hs.forEach(h => { const p = new THREE.Path(); p.absarc(h.x, h.y, r, 0, Math.PI * 2, true); s.holes.push(p); });
  return s;
}

/* ---------- Texturas en canvas ---------- */
const cargar = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
function lienzo(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function tex(c, renderer, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
function mapa(W, H) {
  return (x, y) => [(x - BB.x0) / (BB.x1 - BB.x0) * W, (1 - (y - BB.y0) / (BB.y1 - BB.y0)) * H];
}
function trama(g, x, y, w, h, a) { // tejido de carbono suave
  g.save(); g.globalAlpha = a;
  for (let i = x; i < x + w; i += 10) for (let j = y; j < y + h; j += 10) {
    g.fillStyle = ((i + j) / 10) % 2 ? "#ffffff" : "#000000"; g.fillRect(i, j, 10, 5);
  }
  g.restore();
}
function interior(out, d) { // contorno metido d cm hacia dentro
  return out.map((p, i) => {
    const a = out[(i - 1 + out.length) % out.length], b = out[(i + 1) % out.length];
    const t = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
    return new THREE.Vector2(p.x - t.y * -d, p.y + t.x * -d);
  });
}
function pintarCara(trasera, out, hojaM, hoja) {
  const W = 1200, H = Math.round(W * (BB.y1 - BB.y0) / (BB.x1 - BB.x0));
  const [c, g] = lienzo(W, H), P = mapa(W, H), s = W / (BB.x1 - BB.x0);
  const verde = g.createLinearGradient(0, 0, W, H); verde.addColorStop(0, "#3c6427"); verde.addColorStop(.55, V); verde.addColorStop(1, VD);
  const marfil = g.createLinearGradient(0, 0, W, H); marfil.addColorStop(0, "#fffdf6"); marfil.addColorStop(1, "#e6dec4");
  const serif = '"Cormorant Garamond", Georgia, serif';
  if (!trasera) {
    g.fillStyle = marfil; g.fillRect(0, 0, W, H);
    // costura: lado verde a la izquierda
    const C = [[0.7, 15.5], [-1.6, 6], [2.4, -6], [-0.3, -20]].map(([x, y]) => P(x, y));
    g.beginPath(); g.moveTo(0, 0); g.lineTo(C[0][0], 0); g.lineTo(...C[0]);
    g.bezierCurveTo(...C[1], ...C[2], ...C[3]); g.lineTo(0, H); g.closePath();
    g.fillStyle = verde; g.fill(); g.save(); g.clip(); trama(g, 0, 0, W, H, .05); g.restore();
    g.beginPath(); g.moveTo(...C[0]); g.bezierCurveTo(...C[1], ...C[2], ...C[3]);
    g.strokeStyle = G; g.lineWidth = 7; g.stroke(); g.strokeStyle = G2; g.lineWidth = 2; g.stroke();
    // logotipo y nombre en la franja sin agujeros
    const [hx, hy] = P(-6.4, -4.1), hw = 3.1 * s;
    g.drawImage(hojaM, hx - hw / 2, hy - hw * 1.12 / 2, hw, hw * 1.12);
    g.fillStyle = V; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `600 ${1.9 * s}px ${serif}`; g.letterSpacing = `${.42 * s}px`;
    let [tx, ty] = P(6.2, -4.0); g.fillText("VELA", tx, ty);
    g.font = `700 ${.55 * s}px Manrope, Arial, sans-serif`; g.letterSpacing = `${.3 * s}px`;
    [tx, ty] = P(6.2, -6.0); g.fillText("CONTROL", tx, ty);
    // textos en los brazos
    g.save(); [tx, ty] = P(3.15, -14.2); g.translate(tx, ty); g.rotate(-1.18);
    g.font = `700 ${.36 * s}px Manrope, Arial, sans-serif`; g.letterSpacing = `${.16 * s}px`; g.fillStyle = V; g.fillText("HECHA EN ESPAÑA", 0, 0); g.restore();
    g.save(); [tx, ty] = P(-3.15, -14.2); g.translate(tx, ty); g.rotate(1.18);
    g.fillStyle = G2; g.font = `700 ${.36 * s}px Manrope, Arial, sans-serif`; g.letterSpacing = `${.16 * s}px`; g.fillText("EDICIÓN 001", 0, 0); g.restore();
  } else {
    g.fillStyle = verde; g.fillRect(0, 0, W, H); trama(g, 0, 0, W, H, .06);
    // banda marfil diagonal
    g.save(); g.beginPath();
    const A = [[-14, 1.2], [14, 7.8], [14, 5.6], [-14, -1.0]].map(([x, y]) => P(x, y));
    g.moveTo(...A[0]); A.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = marfil; g.fill(); g.restore();
    g.beginPath(); g.moveTo(...P(-14, 1.45)); g.lineTo(...P(14, 8.05)); g.moveTo(...P(-14, -1.25)); g.lineTo(...P(14, 5.35));
    g.strokeStyle = G; g.lineWidth = 4; g.stroke();
    const [hx, hy] = P(0, -4.6), hw = 3.6 * s;
    g.drawImage(hojaM, hx - hw / 2, hy - hw * 1.12 / 2, hw, hw * 1.12);
    g.fillStyle = G2; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `600 ${.95 * s}px ${serif}`; g.letterSpacing = `${.5 * s}px`;
    let [tx, ty] = P(0, -7.65); g.fillText("VELA CLUB", tx, ty);
    g.save(); [tx, ty] = P(3.15, -14.2); g.translate(tx, ty); g.rotate(-1.18);
    g.font = `700 ${.36 * s}px Manrope, Arial, sans-serif`; g.letterSpacing = `${.16 * s}px`; g.fillStyle = M; g.fillText("MADRID · ESPAÑA", 0, 0); g.restore();
    g.save(); [tx, ty] = P(-3.15, -14.2); g.translate(tx, ty); g.rotate(1.18);
    g.fillStyle = G2; g.font = `700 ${.36 * s}px Manrope, Arial, sans-serif`; g.letterSpacing = `${.16 * s}px`; g.fillText("N.º 007 / 100", 0, 0); g.restore();
    void hoja;
  }
  // filete dorado junto al borde
  const ins = interior(out, .72);
  g.beginPath(); ins.forEach((p, i) => { const q = P(p.x, p.y); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath();
  g.strokeStyle = G; g.lineWidth = 4; g.stroke();
  return c;
}
function pintarCarbono() {
  const [c, g] = lienzo(256, 256);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
    const x = i * 16, y = j * 16, h = (i + j) % 2 === 0;
    const gr = h ? g.createLinearGradient(x, y, x + 16, y) : g.createLinearGradient(x, y, x, y + 16);
    gr.addColorStop(0, "#0d100b"); gr.addColorStop(.5, "#2a3125"); gr.addColorStop(1, "#0d100b");
    g.fillStyle = gr; g.fillRect(x, y, 16, 16);
  }
  return c;
}
function pintarGrip() {
  const [c, g] = lienzo(512, 512);
  g.fillStyle = "#f1ecdb"; g.fillRect(0, 0, 512, 512);
  for (let k = -512; k < 1024; k += 64) {
    g.strokeStyle = "rgba(120,110,80,.35)"; g.lineWidth = 7;
    g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 512, 512); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(k + 6, 0); g.lineTo(k + 518, 512); g.stroke();
  }
  // poro del overgrip
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(90,80,60,${Math.random() * .08})`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  return c;
}
function pintarNumero() {
  const [c, g] = lienzo(1024, 256);
  g.clearRect(0, 0, 1024, 256);
  g.fillStyle = G2; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = '600 120px "Cormorant Garamond", Georgia, serif'; g.letterSpacing = "18px";
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 4;
  g.fillText("N.º 007 / 100", 512, 132);
  return c;
}

/* ---------- Construcción del modelo ---------- */
export async function crearPala(renderer, base = ".") {
  await Promise.all([
    document.fonts.load('600 80px "Cormorant Garamond"'),
    document.fonts.load("700 40px Manrope")
  ]).catch(() => {});
  const [hojaM, hoja] = await Promise.all([cargar(base + "/img/hoja-marfil.png"), cargar(base + "/img/hoja.png")]);
  const out = contorno(), cor = corazon(), hs = agujeros(out);
  const sh = forma(out, cor, hs, .62);
  const DEPTH = 3.1, BT = .35, BS = .3, MED = DEPTH / 2 + BT;

  const carb = tex(pintarCarbono(), renderer); carb.wrapS = carb.wrapT = THREE.RepeatWrapping; carb.repeat.set(.55, .55);
  const lado = new THREE.MeshPhysicalMaterial({ color: "#2a3126", map: carb, roughness: .32, metalness: .25, clearcoat: 1, clearcoatRoughness: .18 });
  const tapa = new THREE.MeshPhysicalMaterial({ color: "#1d2418", roughness: .5 });
  const cuerpoG = new THREE.ExtrudeGeometry(sh, { depth: DEPTH, bevelEnabled: true, bevelThickness: BT, bevelSize: BS, bevelSegments: 6, curveSegments: 20 });
  cuerpoG.translate(0, 0, -DEPTH / 2);
  const grupos = cuerpoG.groups.map(g => ({ ...g }));
  const cuerpoS = toCreasedNormals(cuerpoG, Math.PI / 4);
  if (!cuerpoS.groups.length) grupos.forEach(g => cuerpoS.addGroup(g.start, g.count, g.materialIndex));
  const pala = new THREE.Group();
  pala.add(new THREE.Mesh(cuerpoS, [tapa, lado]));

  // caras impresas (calcos) delante y detrás
  const cara = (trasera) => {
    const geo = new THREE.ShapeGeometry(sh, 20), pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - BB.x0) / (BB.x1 - BB.x0), (pos.getY(i) - BB.y0) / (BB.y1 - BB.y0));
    const t = tex(pintarCara(trasera, out, hojaM, hoja), renderer);
    const m = new THREE.MeshPhysicalMaterial({ map: t, roughness: .38, metalness: 0, clearcoat: 1, clearcoatRoughness: .07, sheen: .2, polygonOffset: true, polygonOffsetFactor: -2 });
    const mesh = new THREE.Mesh(geo, m);
    if (trasera) { mesh.rotation.y = Math.PI; mesh.position.z = -MED - .003; } else mesh.position.z = MED + .003;
    return mesh;
  };
  pala.add(cara(false), cara(true));

  // número grabado en el marco superior
  const tramo = out.filter(p => p.y > 13.2 && Math.abs(p.x) < 5).sort((a, b) => a.x - b.x);
  const n = tramo.length, pos = [], uvs = [], nor = [], idx = [];
  let largo = 0; const acum = [0];
  for (let i = 1; i < n; i++) { largo += tramo[i].distanceTo(tramo[i - 1]); acum.push(largo); }
  tramo.forEach((p, i) => {
    const a = tramo[Math.max(0, i - 1)], b = tramo[Math.min(n - 1, i + 1)];
    const tg = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(), nn = new THREE.Vector2(tg.y, -tg.x);
    if (nn.y < 0) nn.negate();
    const q = p.clone().addScaledVector(nn, BS + .02);
    pos.push(q.x, q.y, -DEPTH / 2 + .2, q.x, q.y, DEPTH / 2 - .2);
    uvs.push(acum[i] / largo, 1, acum[i] / largo, 0);
    nor.push(nn.x, nn.y, 0, nn.x, nn.y, 0);
    if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  });
  const cinta = new THREE.BufferGeometry();
  cinta.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  cinta.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  cinta.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  cinta.setIndex(idx);
  pala.add(new THREE.Mesh(cinta, new THREE.MeshStandardMaterial({ map: tex(pintarNumero(), renderer), transparent: true, roughness: .25, metalness: .7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })));

  // cuello, mango con overgrip, anillo dorado, tapón y cordón
  const oro = new THREE.MeshPhysicalMaterial({ color: G, roughness: .22, metalness: 1, clearcoat: .6 });
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.78, 1.1, 48), lado);
  cuello.scale.set(1.36, 1, 1.02); cuello.position.y = -19.85; pala.add(cuello);
  const anillo1 = new THREE.Mesh(new THREE.TorusGeometry(1.78, .1, 12, 64), oro);
  anillo1.rotation.x = Math.PI / 2; anillo1.scale.set(1.36, 1.02, 1); anillo1.position.y = -20.4; pala.add(anillo1);
  const gt = tex(pintarGrip(), renderer); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(2, 2.2);
  const bump = tex(pintarGrip(), renderer, false); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.copy(gt.repeat);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.78, 10.6, 64, 1, true),
    new THREE.MeshStandardMaterial({ map: gt, bumpMap: bump, bumpScale: 1.4, roughness: .85 }));
  mango.position.y = -25.75; pala.add(mango);
  const tapon = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.98, 1.05, 64), lado);
  tapon.position.y = -31.55; pala.add(tapon);
  const anillo2 = new THREE.Mesh(new THREE.TorusGeometry(1.92, .09, 12, 64), oro);
  anillo2.rotation.x = Math.PI / 2; anillo2.position.y = -31.05; pala.add(anillo2);
  const cord = new THREE.CatmullRomCurve3([[0, -32.1, .4], [1.1, -34.2, .9], [.4, -37.6, 1.4], [-.9, -35.4, 1.0], [-.3, -32.1, .4]].map(a => new THREE.Vector3(...a)), true);
  pala.add(new THREE.Mesh(new THREE.TubeGeometry(cord, 80, .17, 10, true), new THREE.MeshStandardMaterial({ color: "#2f4a20", roughness: .7 })));

  pala.position.y = 8.7; // centra la pala en su eje de giro
  const eje = new THREE.Group(); eje.add(pala);
  return eje;
}

/* ---------- Escena ---------- */
export function crearEscena(canvas, { alpha = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance", preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .85;
  const key = new THREE.DirectionalLight("#fff3dc", 2.4); key.position.set(-30, 45, 55); scene.add(key);
  const rim = new THREE.DirectionalLight(G2, 3.2); rim.position.set(45, 25, -45); scene.add(rim);
  const rim2 = new THREE.DirectionalLight("#dfe9ff", 1.4); rim2.position.set(-45, -10, -30); scene.add(rim2);
  scene.add(new THREE.HemisphereLight("#fffbe8", "#1b2a12", .35));
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 600); camera.position.set(0, 0, 118);
  return { renderer, scene, camera, THREE };
}
