/** MER — petites briques de géométrie : on empile des formes colorées, on obtient un seul maillage. */
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export type V3 = [number, number, number];
export const lin = (h: string): V3 => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
export const alea = (g: number) => () => { g = (g * 1664525 + 1013904223) >>> 0; return g / 4294967296; };
export const borne = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const doux = (x: number) => { x = borne(x); return x * x * (3 - 2 * x); };
export const pas = (a: number, b: number, x: number) => doux((x - a) / (b - a));
export type F = { f?: "b" | "s" | "c" | "k" | "t"; s: V3; p?: V3; r?: V3; c: string; e?: number; ro?: number; b?: number; n?: number; h?: number };
/** b bloc arrondi, s sphère, c cylindre (h : rayon du haut / rayon du bas), k cône, t tore */
export const forme = (o: F): T.BufferGeometry => {
  const f = o.f ?? "b", [x, y, z] = o.s; let g: T.BufferGeometry;
  if (f === "b") { const r = Math.min(o.b ?? 0.18 * Math.min(x, y, z), 0.49 * Math.min(x, y, z)); g = r < 1e-4 ? new T.BoxGeometry(x, y, z) : new RoundedBoxGeometry(x, y, z, o.n ?? 2, r); }
  else { g = f === "s" ? new T.SphereGeometry(0.5, o.n ?? 18, Math.round((o.n ?? 18) * 0.7)) : f === "t" ? new T.TorusGeometry(0.5, o.h ?? 0.12, 8, o.n ?? 20) : new T.CylinderGeometry(f === "k" ? 0 : 0.5 * (o.h ?? 1), 0.5, 1, o.n ?? 14, 1); g.scale(x, y, z); }
  if (g.index) g = g.toNonIndexed(); g.deleteAttribute("uv");
  const m = new T.Matrix4().compose(new T.Vector3(...(o.p ?? [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r ?? [0, 0, 0]))), new T.Vector3(1, 1, 1)); g.applyMatrix4(m);
  const n = g.attributes.position.count, c = lin(o.c), A = new Float32Array(n * 3), E = new Float32Array(n * 2); for (let i = 0; i < n; i++) { A.set(c, i * 3); E[i * 2] = o.e ?? 0; E[i * 2 + 1] = o.ro ?? 0.8; }
  g.setAttribute("aC", new T.BufferAttribute(A, 3)); g.setAttribute("aE", new T.BufferAttribute(E, 2)); g.morphAttributes = {}; return g; };
export const assemble = (l: F[]) => { const g = mergeGeometries(l.map(forme), false)!; g.computeBoundingSphere(); return g; };
/** un corps lissé : des anneaux elliptiques le long de z. couleur(u le long, a angle autour, 0 = ventre bas) */
export const corps = (an: { z: number; w: number; h: number; y?: number }[], seg: number, couleur: (u: number, a: number) => string, ro = 0.35, sous = 3) => {
  const P: number[] = [], C: number[] = [], I: number[] = [], L: { z: number; w: number; h: number; y: number }[] = [];
  for (let i = 0; i < an.length - 1; i++) for (let k = 0; k < sous; k++) { const t = k / sous, q = (n: "z" | "w" | "h" | "y") => { const a = an[Math.max(0, i - 1)][n] ?? 0, b = an[i][n] ?? 0, c = an[i + 1][n] ?? 0, d = an[Math.min(an.length - 1, i + 2)][n] ?? 0; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }; L.push({ z: q("z"), w: Math.max(0.0005, q("w")), h: Math.max(0.0005, q("h")), y: q("y") }); }
  const d = an[an.length - 1]; L.push({ z: d.z, w: d.w, h: d.h, y: d.y ?? 0 });
  L.forEach((r, i) => { for (let k = 0; k <= seg; k++) { const a = (k / seg) * Math.PI * 2; P.push(Math.sin(a) * r.w, r.y - Math.cos(a) * r.h, r.z); C.push(...lin(couleur(i / (L.length - 1), k / seg))); if (i && k) { const n = seg + 1, q = i * n + k; I.push(q - 1 - n, q - n, q - 1, q - n, q, q - 1); } } });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("aC", new T.Float32BufferAttribute(C, 3)); g.setAttribute("aE", new T.Float32BufferAttribute(new Array(P.length / 3).fill([0, ro]).flat(), 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
/** une liste d'instances de boîtes (ou cylindres, sphères) */
export class Tas { M: number[] = []; C: number[] = []; E: number[] = []; n = 0; private o = new T.Object3D();
  b(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string, e = 0, ro = 0.8, g = 0, gr = 0.5, ry = 0, rx = 0, rz = 0) { const o = this.o; o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz, "YXZ"); o.updateMatrix(); this.M.push(...o.matrix.elements); this.C.push(...lin(c)); this.E.push(e, ro, g, gr); this.n++; return this; }
  mesh(g: T.BufferGeometry, m: T.Material) { const i = new T.InstancedMesh(g.clone(), m, this.n); (i.instanceMatrix.array as Float32Array).set(this.M); i.geometry.setAttribute("iC", new T.InstancedBufferAttribute(new Float32Array(this.C), 3)); i.geometry.setAttribute("iE", new T.InstancedBufferAttribute(new Float32Array(this.E), 4)); i.frustumCulled = false; return i; } }
export const instances = (g: T.BufferGeometry, attrs: Record<string, [Float32Array, number]>, n: number, m: T.Material) => { const i = new T.InstancedBufferGeometry(); i.index = g.index; for (const k in g.attributes) i.setAttribute(k, g.attributes[k]); for (const k in attrs) i.setAttribute(k, new T.InstancedBufferAttribute(attrs[k][0], attrs[k][1])); i.instanceCount = n; const e = new T.Mesh(i, m); e.frustumCulled = false; return e; };
