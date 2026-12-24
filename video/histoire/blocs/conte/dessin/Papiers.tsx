/**
 * « Règle n°30 » (dessin) — le papier : chaque feuille est une toile peinte au crayon (canevas, aucune image externe), découpée au contour, blanche au dos, courbée sommet par sommet par `plier` ;
 * et les RUBANS (trait rouge sur le mur, bras plats qui enveloppent). Toiles partagées et gardées en mémoire (les quarante : une toile par dessin et par version, jamais une par feuille).
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../fleurs/poses";
import type { Op, Toile } from "./crayon";
import { cadreDe, cleDe, plier, toileDe, toileR, type Feuille, type Ruban } from "./papiers";

const PAPIER = "#FFFDF6", MARGE = 4.2;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let grainT: HTMLCanvasElement | undefined;
/** Le grain du papier : le crayon ne remplit jamais les creux. */
function grain(): HTMLCanvasElement {
  if (grainT) return grainT; const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!, im = x.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const a = al(i * 1.31), v = a > 0.72 ? 70 + 90 * al(i * 2.7) : a > 0.5 ? 26 : 0; im.data[i * 4] = 255; im.data[i * 4 + 1] = 253; im.data[i * 4 + 2] = 246; im.data[i * 4 + 3] = v; }
  x.putImageData(im, 0, 0); return (grainT = c);
}
function chemin(c: CanvasRenderingContext2D, o: Op, r: number, H: number): void { const p = o.p; c.beginPath(); c.moveTo(p[0] * r, H - p[1] * r); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i] * r, H - p[i + 1] * r); if (o.f === 1) c.closePath(); }
function peindre(t: Toile, res: number, plein = false): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = Math.ceil(t.w * res); c.height = Math.ceil(t.h * res); const x = c.getContext("2d")!, H = c.height; x.lineCap = "round"; x.lineJoin = "round";
  if (plein) { x.fillStyle = PAPIER; x.fillRect(0, 0, c.width, H); }
  else { x.strokeStyle = x.fillStyle = PAPIER; for (const o of t.ops) { chemin(x, o, res, H); x.lineWidth = (o.w + 2 * MARGE) * res; if (o.f === 1) x.fill(); x.stroke(); } }
  for (const o of t.ops) { if (o.f === 2) continue; x.globalAlpha = Math.min(1, o.a); chemin(x, o, res, H); if (o.f === 1) { x.fillStyle = o.c; x.fill(); } else { x.strokeStyle = o.c; x.lineWidth = o.w * res; x.stroke(); } }
  x.globalAlpha = 0.8; x.globalCompositeOperation = "source-atop"; const m = x.createPattern(grain(), "repeat"); if (m) { x.save(); const k = Math.max(0.6, res / 5); x.scale(k, k); x.fillStyle = m; x.fillRect(0, 0, c.width / k, H / k); x.restore(); }
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; T.wrapS = T.wrapT = THREE.ClampToEdgeWrapping; return T;
}
const textures = new Map<string, THREE.CanvasTexture>();
function garde(cle: string, f: () => THREE.CanvasTexture, max: number, famille: string): THREE.CanvasTexture {
  const k = `${famille}|${cle}`; let t = textures.get(k); if (t) { textures.delete(k); textures.set(k, t); return t; }
  t = f(); textures.set(k, t); const m = [...textures.keys()].filter((q) => q.startsWith(`${famille}|`)); if (m.length > max) { const v = m[0]; textures.get(v)!.dispose(); textures.delete(v); } return t;
}

type Mat = THREE.MeshStandardMaterial & { userData: { u: { uPlein: { value: number }; uLum: { value: number }; uDos: { value: number } } } };
function matiere(plat: boolean): Mat {
  const u = { uPlein: { value: 0 }, uLum: { value: 0 }, uDos: { value: 0.1 } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.94, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.5, flatShading: plat }) as Mat; m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uPlein; uniform float uLum; uniform float uDos;")
      // le bord transparent de la toile est noir : on retrouve la vraie couleur en divisant par l'opacité ; au dos, du papier blanc où le dessin transparaît à peine
      .replace("#include <map_fragment>", `#ifdef USE_MAP
        vec4 tx = texture2D( map, vMapUv ); vec3 pap = vec3( 1.0, 0.982, 0.922 ); vec3 enc = min( tx.rgb / max( tx.a, 0.04 ), vec3( 1.0 ) ); float alp = tx.a;
        if ( uPlein > 0.5 ) { enc = mix( pap, enc, smoothstep( 0.1, 0.9, tx.a ) ); alp = 1.0; }
        if ( ! gl_FrontFacing ) enc = mix( pap * 0.97, enc, uDos );
        diffuseColor.rgb *= enc; diffuseColor.a = alp;
      #endif`)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * uLum;")
      // près d'une lampe, le papier blanc brûlait et le dessin disparaissait : la lumière reçue est écrasée en douceur au-dessus de 0,55 (0,9 au plus), la teinte est gardée
      .replace("#include <opaque_fragment>", `float lR = dot( outgoingLight, vec3( 0.3333 ) ) / max( dot( diffuseColor.rgb, vec3( 0.3333 ) ), 0.03 ); float lK = lR < 0.55 ? lR : 0.55 + 0.35 * ( 1.0 - exp( - ( lR - 0.55 ) / 0.35 ) ); outgoingLight *= lK / max( lR, 0.001 );
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `papier2-${plat ? "f" : "l"}`; return m;
}
const profondeurPleine = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
const NX = 16, NY = 22;
function grille(nx: number, ny: number): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(), n = (nx + 1) * (ny + 1), ix: number[] = []; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; ix.push(a, b, d, a, d, c); } g.setIndex(ix); return g;
}
/** L'occlusion ambiante ignore ces feuilles (découpées par transparence) : les coins de mur situés DERRIÈRE se dessinaient en gris par-dessus le papier. Un double invisible, réduit aux cases
 *  couvertes par le dessin, lui donne la bonne profondeur ; il n'écrit rien dans l'image. Ses cases sont fines : trop larges, elles dessinaient un escalier clair sur le mur autour du papier. */
const doublure = (g: THREE.BufferGeometry): THREE.Mesh => {
  const b = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) { const a = g.getAttribute(n); if (a) b.setAttribute(n, a); } b.setIndex([]);
  const q = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false })); q.frustumCulled = false; q.castShadow = false; q.receiveShadow = false; return q;
};
const couverts = new WeakMap<THREE.Texture, Uint8ClampedArray>(), LC = 256, HC2 = 352;
/** `NX`, `NY` : finesse du double (six fois plus fin que la feuille pour les héros, dont on voit les bords de près ; trois fois pour l'armée). */
function alphaDe(t: THREE.CanvasTexture): Uint8ClampedArray {
  let A = couverts.get(t); if (!A) { const c = document.createElement("canvas"); c.width = LC; c.height = HC2; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(t.image as HTMLCanvasElement, 0, 0, LC, HC2); A = x.getImageData(0, 0, LC, HC2).data; couverts.set(t, A); } return A;
}
function cases(t: THREE.CanvasTexture, C: Pick<ReturnType<typeof cadreDe>, "u" | "v">, plein: boolean, NX: number, NY: number): number[] {
  const A = plein ? undefined : alphaDe(t), ix: number[] = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    let ok = plein; for (let k = NX > 16 ? 4 : 0; k < (NX > 16 ? 5 : 9) && !ok; k++) { const u = C.u[0] + ((C.u[1] - C.u[0]) * (i + (k % 3) / 2)) / NX, v = C.v[0] + ((C.v[1] - C.v[0]) * (j + Math.floor(k / 3) / 2)) / NY, X = Math.min(LC - 1, Math.max(0, Math.floor(u * LC))), Y = Math.min(HC2 - 1, Math.max(0, Math.floor((1 - v) * HC2))); ok = A![(Y * LC + X) * 4 + 3] > 120; }
    if (!ok) continue; const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; ix.push(a, b, d, a, d, c);
  }
  return ix;
}
const Papier: React.FC<{ f: Feuille }> = ({ f }) => {
  const plat = (f.f?.fr ?? 0) > 0.03, plein = !!f.carte || !!f.plein;
  const o = useMemo(() => { const g = grille(NX, NY), m = matiere(plat), q = new THREE.Mesh(g, m); q.frustumCulled = false; q.userData.horsProfondeur = true; q.receiveShadow = true; return { g, m, q, z: doublure(g), cle: "", fin: 1 }; }, [plat]);
  useEffect(() => () => { o.g.dispose(); o.m.dispose(); o.z.geometry.dispose(); (o.z.material as THREE.Material).dispose(); }, [o]);
  const res = f.res ?? 2.5, cle = `${cleDe(f.d, f.b)}|${res}`;
  const tex = garde(cle, () => peindre(toileDe(f.d, f.b), res), f.d.k === "q" ? 130 : 14, f.d.k === "q" ? "q" : "h");
  useLayoutEffect(() => {
    const C = cadreDe(f), l = C.x[1] - C.x[0], h = C.y[1] - C.y[0], P = o.g.getAttribute("position") as THREE.BufferAttribute, U = o.g.getAttribute("uv") as THREE.BufferAttribute; let k = 0;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { const u = i / NX, v = j / NY, p = plier(f.f ?? {}, C.x[0] + l * u, C.y[0] + h * v, C.x[0], l, C.y[0], h); P.setXYZ(k, p[0], p[1], p[2]); U.setXY(k, C.u[0] + (C.u[1] - C.u[0]) * u, C.v[0] + (C.v[1] - C.v[0]) * v); }
    P.needsUpdate = true; U.needsUpdate = true; o.g.computeVertexNormals();
    if (o.m.map !== tex) { const nu = !o.m.map; o.m.map = tex; if (nu) o.m.needsUpdate = true; }
    o.m.userData.u.uPlein.value = plein ? 1 : 0; o.m.userData.u.uLum.value = f.lum ?? 0.12;
    o.q.castShadow = f.ombre !== false; o.q.customDepthMaterial = plein ? profondeurPleine : undefined;
    o.q.position.set(...f.p); o.q.rotation.set(f.rx ?? 0, f.ry ?? 0, f.rz ?? 0, "YXZ"); o.q.updateMatrixWorld(); o.z.position.copy(o.q.position); o.z.rotation.copy(o.q.rotation); o.z.updateMatrixWorld();
    const K = plein || plat ? 1 : res < 5 ? 3 : 6, nx = NX * K, ny = NY * K;
    if (o.fin !== K) { const b = K === 1 ? o.g : grille(nx, ny); for (const n of ["position", "normal"]) o.z.geometry.setAttribute(n, b.getAttribute(n)); o.fin = K; o.cle = ""; }
    if (K > 1) { const Q = o.z.geometry.getAttribute("position") as THREE.BufferAttribute; let q = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, q++) { const p = plier(f.f ?? {}, C.x[0] + (l * i) / nx, C.y[0] + (h * j) / ny, C.x[0], l, C.y[0], h); Q.setXYZ(q, p[0], p[1], p[2]); } Q.needsUpdate = true; }
    const k2 = `${tex.uuid}|${plein}|${K}`; if (o.cle !== k2) { o.z.geometry.setIndex(cases(tex, C, plein, nx, ny)); o.cle = k2; }
    if (K > 1) o.z.geometry.computeVertexNormals();
  }, [f, o, tex, plein]);
  return <><primitive object={o.q} /><primitive object={o.z} /></>;
};
const Bande: React.FC<{ r: Ruban }> = ({ r }) => {
  const o = useMemo(() => { const g = new THREE.BufferGeometry(), m = matiere(false), q = new THREE.Mesh(g, m); q.frustumCulled = false; q.userData.horsProfondeur = true; q.receiveShadow = true; return { g, m, q, z: doublure(g) }; }, []);
  useEffect(() => () => { o.g.dispose(); o.m.dispose(); o.z.geometry.dispose(); (o.z.material as THREE.Material).dispose(); }, [o]);
  const tex = garde(`${r.t}|${r.b}`, () => { const t = peindre(toileR(r.t, r.b), 7); if (r.t === "trait") t.wrapS = THREE.RepeatWrapping; return t; }, 9, "r");
  useLayoutEffect(() => {
    const n = r.pts.length, P: number[] = [], U: number[] = [], I: number[] = [], K = r.t === "trait" ? 4 : 36; let s = 0; const tot = r.pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - r.pts[i - 1][0], p[1] - r.pts[i - 1][1], p[2] - r.pts[i - 1][2]) : 0), 0) || 1, A = new THREE.Vector3(), N = new THREE.Vector3(), X = new THREE.Vector3();
    r.pts.forEach((p, i) => {
      const a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(n - 1, i + 1)]; if (i) s += Math.hypot(p[0] - r.pts[i - 1][0], p[1] - r.pts[i - 1][1], p[2] - r.pts[i - 1][2]);
      A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); N.set(...r.n[i]).normalize(); X.crossVectors(N, A).normalize();
      for (let k = 0; k <= K; k++) { const v = k / K - 0.5; P.push(p[0] + X.x * v * r.l, p[1] + X.y * v * r.l, p[2] + X.z * v * r.l); U.push(r.rep ? s / r.rep : s / tot, k / K); }
      if (i) for (let k = 0; k < K; k++) { const c = i * (K + 1) + k, d = c - (K + 1); I.push(d, c, c + 1, d, c + 1, d + 1); }
    });
    o.g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); o.g.setIndex(I); o.g.computeVertexNormals(); for (const a of ["position", "normal"]) o.z.geometry.setAttribute(a, o.g.getAttribute(a)); 
    // même double que pour les feuilles : ici l'image va le long du ruban (u) et en travers (v), une ligne de sommets par point
    const Z: number[] = []; if (r.t !== "trait") { const A = alphaDe(tex); for (let i = 1; i < n; i++) for (let k = 0; k < K; k++) { let ok = false; for (let q = 4; q < 5; q++) { const ua = U[2 * ((i - 1) * (K + 1))], ub = U[2 * (i * (K + 1))], u = ua + ((ub - ua) * (q % 3)) / 2, w = (k + Math.floor(q / 3) / 2) / K; ok = A[(Math.min(HC2 - 1, Math.floor((1 - w) * HC2)) * LC + Math.min(LC - 1, Math.floor(u * LC))) * 4 + 3] > 120; } if (ok) { const c = i * (K + 1) + k, d = c - (K + 1); Z.push(d, c, c + 1, d, c + 1, d + 1); } } }
    o.z.geometry.setIndex(Z);
    if (o.m.map !== tex) { const nu = !o.m.map; o.m.map = tex; if (nu) o.m.needsUpdate = true; } o.m.userData.u.uDos.value = 1; o.m.userData.u.uLum.value = r.lum ?? 0.12; o.q.castShadow = r.ombre ?? r.t !== "trait"; o.m.polygonOffset = r.t === "trait"; o.m.polygonOffsetFactor = -2; o.m.polygonOffsetUnits = -2;
  }, [r, o, tex]);
  return r.pts.length > 1 ? <><primitive object={o.q} /><primitive object={o.z} /></> : null;
};
export const Papiers: React.FC<{ f: Feuille[]; r: Ruban[] }> = ({ f, r }) => <>{f.map((x) => <Papier key={x.id} f={x} />)}{r.map((x) => <Bande key={x.id} r={x} />)}</>;
export type { V3 };
