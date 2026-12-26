/**
 * Croquis de cadrage : dessine n'importe quel instant d'un monde d'atelier SANS navigateur ni file d'attente (petit rendu logiciel, moins d'une seconde par image).
 *   npx tsx scripts/croquis.ts <id> <s,s,s…> <fichier.jpg> [colonnes, 6] [largeur d'une vignette : 270 (Short) ou 480 (longue)]
 * Miniature : à la place d'une seconde, donner le fichier JSON de la miniature (`{"nom","t","cam","taille"}`) : on règle le cadre avant de prendre la file d'attente.
 * On y voit : le cadre exact, qui est où, qui cache qui, les bras, les objets coupés, les visages (yeux et bouche simplifiés), la lumière approchée,
 * et la bande où passent les sous-titres avec le mot dit. On n'y voit PAS : les vraies textures, la brillance, le flou, le bloom, les visages dessinés.
 * Sert à régler caméras, poses et objets ; la planche réelle (`sous-verrou.sh planche`) reste obligatoire ensuite, une fois, pour la lumière et la matière.
 * Les fichiers à relire sont ceux du moment : aucun paquet à refaire. Méthode : boîtes, cylindres et sphères du monde, triangles, tampon de profondeur.
 */
import "./physique/faux-dom";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import { decouper, planCourant, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansBruts, plansDe as plansCadres } from "../video/histoire/blocs/plans-registre";
import { personnage } from "../video/histoire/blocs/conte/atelier/persos";
import { bx, liste, sp } from "../video/histoire/blocs/conte/atelier/dessin";
import { teteVisible } from "../video/histoire/blocs/conte/atelier/Scene";
import { preparer } from "./physique/mondes";

// priorité réglée par place.ts
type N3 = [number, number, number];
const [, , id, temps, sortie, col = "6", largeur] = process.argv;
if (!sortie) throw new Error("Usage : tsx scripts/croquis.ts <id> <s,s,…> <fichier.jpg> [colonnes] [largeur]");
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8"));
const minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const LONG = recit.format === "longue";
let W = Number(largeur ?? (LONG ? 480 : 270)), H = Math.round(LONG ? (W * 9) / 16 : (W * 16) / 9);
const geo = (g: THREE.BufferGeometry) => Float32Array.from(g.toNonIndexed().attributes.position.array as ArrayLike<number>);
const CUBE = geo(new THREE.BoxGeometry(1, 1, 1)), CYL = geo(new THREE.CylinderGeometry(0.5, 0.5, 1, 12)), SPH = geo(new THREE.IcosahedronGeometry(0.5, 1)), PLAN = geo(new THREE.PlaneGeometry(1, 1));
const couleurs = new Map<string, N3>();
const lin = (h: string): N3 => { let c = couleurs.get(h); if (!c) { const q = new THREE.Color(h); couleurs.set(h, (c = [q.r, q.g, q.b])); } return c; };

type Mini = { nom: string; t: number; cam?: { pos: N3; look: N3; fov: number }; taille?: [number, number] };
function rendre(DEF: any, d: any, plans: any[], T: number, mini?: Mini): { image: Buffer; plan: string } {
  const pl = planCourant(plans, T), a = pl.debut, dd = pl.fin - a;
  const e = pl.def.etat({ p: (T - a) / dd, t: T - a, d: dd, T, frame: Math.round(T * 30), mot: (k: number) => tempsMot(recit, minutage, pl.def.scene, k) - a, data: d });
  if (mini?.cam) e.cam = mini.cam;
  const cam = new THREE.PerspectiveCamera(e.cam.fov, W / H, 0.1, 950); cam.position.set(...(e.cam.pos as N3)); cam.lookAt(...(e.cam.look as N3)); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const ou = DEF.lieu(d, T), lu = DEF.lumiere(d, T, ou), acts = DEF.acteurs(d, T) as any[];
  if (process.env.CAMERA) { const r = (v: number[]) => v.map((x) => Math.round(x * 100) / 100).join(", "); console.log(`${pl.def.id} ${T} cam [${r(e.cam.pos)}] vers [${r(e.cam.look)}] ouverture ${e.cam.fov.toFixed(1)} ; têtes ${acts.filter((x) => !x.figurant).map((x) => `${x.id} [${r([12, 13, 14].map((k) => x.sq.tete.elements[k]))}]`).join(" ")}`); } // CAMERA=1 : la caméra et les têtes, pour régler une miniature
  const G = liste();
  for (const x of acts) {
    if (x.figurant && Math.hypot(x.p[0] - e.cam.pos[0], x.p[2] - e.cam.pos[2]) < 1.8) continue;
    personnage(G, x, T); G.p.length = 0; // les visages dessinés n'existent pas ici : yeux et bouche en volumes
    const M = x.sq.tete, f = x.face ?? {};
    for (const s of [-1, 1]) sp(G, [s * 0.17, 0.42, 0.42], [0.13, f.yeux === "ferme" || f.yeux === "joie" ? 0.03 : 0.17, 0.05], "#101010", "lum", undefined, M);
    bx(G, [0, 0.2, 0.42], [0.22, (x.ouv ?? 0) > 0.2 || f.bouche === "o" || f.bouche === "rire" ? 0.14 : 0.04, 0.03], "#5A2020", "lum", undefined, M);
  }
  const L = [DEF.fixe(ou, d), DEF.mobile?.(d, T, ou), G, DEF.effets?.(d, T, { pos: e.cam.pos, look: e.cam.look, fov: e.cam.fov }, ou)].filter(Boolean) as any[];
  const Z = new Float32Array(W * H).fill(1e9), C = new Float32Array(W * H * 3), ciel = [lin(lu.ciel.zen), lin(lu.ciel.mil), lin(lu.ciel.hor)];
  for (let y = 0; y < H; y++) { const u = y / H, i = u < 0.5 ? 0 : 1, q = u * 2 - i; for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) C[(y * W + x) * 3 + k] = ciel[i][k] * (1 - q) + ciel[i + 1][k] * q; }
  const V = cam.matrixWorldInverse, f = H / 2 / Math.tan((e.cam.fov * Math.PI) / 360), sd = new THREE.Vector3(...(lu.soleil.dir as N3)).normalize(), sc = lin(lu.soleil.c), hc = lin(lu.hemi[0]), hb = lin(lu.hemi[1]);
  const cp = new THREE.Vector3(...(e.cam.pos as N3)), lk = new THREE.Vector3(...(e.cam.look as N3)), ap = cp.clone().lerp(lk, 0.2).add(new THREE.Vector3(0.7, 0.8, 0)), da = ap.distanceTo(lk);
  const LP = (lu.lampes ?? []).map((l: any) => { let i = l.i; for (const x of acts) { const m = x.sq.tete.elements, q = Math.max(0.25, Math.hypot(l.p[0] - m[12], l.p[1] - m[13] - 0.4, l.p[2] - m[14]) - 0.4); i = Math.min(i, 3.2 * q * q); } return { p: new THREE.Vector3(...(l.p as N3)), c: lin(l.c), i, dd: l.dd }; });
  if (lu.appoint) { // même plafond que le moteur : l'appoint qui tombe sur un visage du premier plan est réduit
    let i = lu.appoint[1] * Math.min(1.5 * da * da, 150);
    for (const x of acts) { const m = x.sq.tete.elements, h = 0.4 * (x.ech ?? 1); if (!teteVisible(e.cam.pos, e.cam.look, e.cam.fov, [m[12], m[13] + h, m[14]], W / H)) continue; const q = Math.max(0.25, Math.hypot(ap.x - m[12], ap.y - m[13] - h, ap.z - m[14]) - h); i = Math.min(i, 3.2 * q * q); }
    LP.push({ p: ap, c: lin(lu.appoint[0]), i, dd: 0 });
  }
  const br = e.brouillard, bc = br ? lin(br[0]) : null;
  const P = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], N = new THREE.Vector3(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3(), ce = new THREE.Vector3(), tl = new THREE.Vector3();
  const plot = (v: THREE.Vector3[], colr: N3, lum: number, alpha: number, damier: boolean) => {
    let r = [0, 0, 0];
    if (lum > 0) r = colr.map((x) => x * lum);
    else {
      const h = 0.5 + 0.5 * N.y;
      for (let k = 0; k < 3; k++) r[k] = (hb[k] * (1 - h) + hc[k] * h) * lu.hemi[2] + (lu.envI ?? 0) * 0.8 + sc[k] * lu.soleil.i * Math.max(0, N.dot(sd)) * 0.75;
      for (const l of LP) { tl.subVectors(l.p, ce); const D = tl.length(), w = l.dd ? Math.max(0, 1 - (D / l.dd) ** 4) ** 2 : 1, co = Math.max(0, N.dot(tl) / D); for (let k = 0; k < 3; k++) r[k] += (l.c[k] * l.i * co * w) / Math.max(0.05, D * D); }
      for (let k = 0; k < 3; k++) r[k] = ((r[k] * colr[k]) / Math.PI) * 1.35;
    }
    const S = v.map((q) => [W / 2 + (q.x / -q.z) * f, H / 2 - (q.y / -q.z) * f, -1 / q.z]);
    const x0 = Math.max(0, Math.floor(Math.min(S[0][0], S[1][0], S[2][0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(S[0][0], S[1][0], S[2][0]))), y0 = Math.max(0, Math.floor(Math.min(S[0][1], S[1][1], S[2][1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(S[0][1], S[1][1], S[2][1])));
    const A = (S[1][0] - S[0][0]) * (S[2][1] - S[0][1]) - (S[2][0] - S[0][0]) * (S[1][1] - S[0][1]);
    if (Math.abs(A) < 1e-6) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, w0 = ((S[1][0] - px) * (S[2][1] - py) - (S[2][0] - px) * (S[1][1] - py)) / A, w1 = ((S[2][0] - px) * (S[0][1] - py) - (S[0][0] - px) * (S[2][1] - py)) / A, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = 1 / (w0 * S[0][2] + w1 * S[1][2] + w2 * S[2][2]), o = y * W + x;
      if (z >= Z[o]) continue;
      if (alpha >= 1) Z[o] = z;
      const fo = bc ? Math.min(1, Math.max(0, (z - br[1]) / (br[2] - br[1]))) : 0, dk = damier && ((x >> 2) + (y >> 2)) % 2 ? 0.8 : 1;
      for (let k = 0; k < 3; k++) { let c = r[k] * dk; if (bc) c = c * (1 - fo) + bc[k] * fo; C[o * 3 + k] = C[o * 3 + k] * (1 - alpha) + c * alpha; }
    }
  };
  const objet = (g: Float32Array, m: THREE.Matrix4, colr: N3, lum: number, alpha: number, damier = false) => {
    const retourne = m.determinant() < 0;
    for (let t = 0; t < g.length; t += 9) {
      for (let k = 0; k < 3; k++) P[k].set(g[t + k * 3], g[t + k * 3 + 1], g[t + k * 3 + 2]).applyMatrix4(m);
      E1.subVectors(P[1], P[0]); E2.subVectors(P[2], P[0]); N.crossVectors(E1, E2);
      const nl = N.length(); if (nl < 1e-10) continue;
      N.divideScalar(retourne ? -nl : nl); ce.copy(P[0]).add(P[1]).add(P[2]).divideScalar(3);
      if (N.dot(tl.subVectors(cp, ce)) <= 0) continue;
      const v = P.map((q) => q.clone().applyMatrix4(V));
      if (v.every((q) => q.z > -0.1)) continue;
      if (!v.some((q) => q.z > -0.1)) { plot(v, colr, lum, alpha, damier); continue; }
      const poly: THREE.Vector3[] = []; // le triangle passe derrière l'objectif : on coupe
      for (let k = 0; k < 3; k++) { const A = v[k], B = v[(k + 1) % 3]; if (A.z <= -0.1) poly.push(A); if (A.z <= -0.1 !== B.z <= -0.1) poly.push(A.clone().lerp(B, (-0.1 - A.z) / (B.z - A.z))); }
      for (let k = 1; k + 1 < poly.length; k++) plot([poly[0], poly[k], poly[k + 1]], colr, lum, alpha, damier);
    }
  };
  for (const l of L) for (const [g, X] of [[CUBE, l.b], [CYL, l.c], [SPH, l.s]] as const) for (const q of X as any[]) if (q.k !== "verre" && q.k !== "encre" && q.k !== "mouille") objet(g, q.m, lin(q.c), q.k === "lum" ? (q.lum ?? 1) : 0, 1);
  for (const l of L) for (const q of l.p as any[]) objet(PLAN, q.m, [0.75, 0.68, 0.5], q.brut ? 0.6 * q.brut : 0, q.alpha ? 0.25 * (q.opac ?? 1) : 1, true);
  for (const l of L) for (const [g, X] of [[CUBE, l.b], [CYL, l.c], [SPH, l.s]] as const) for (const q of X as any[]) if (q.k === "verre" || q.k === "mouille") objet(g, q.m, lin(q.c), 0, q.k === "verre" ? 0.3 : 0.62);
  const [b0, b1] = mini ? [2, 2] : LONG ? [0.83, 0.95] : [0.66, 0.735]; // bande des sous-titres : on l'assombrit un peu, aucun visage ne doit y tomber
  const out = Buffer.alloc(W * H * 3);
  for (let o = 0; o < W * H * 3; o++) { const y = Math.floor(o / 3 / W) / H, x = C[o] * (y > b0 && y < b1 ? 0.72 : 1), t = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); out[o] = Math.round(255 * Math.min(1, Math.max(0, t)) ** (1 / 2.2)); }
  return { image: out, plan: String(pl.def.id) };
}
(async () => {
  const plansDe = process.env.SANS_CADRAGE ? plansBruts : plansCadres; // SANS_CADRAGE=1 : la caméra telle qu'écrite dans le monde (avant-apres.py)
  const d = await preparer(recit.mise_en_scene, recit, minutage), plans = decouper(recit, minutage, plansDe(recit.mise_en_scene, recit.episode ?? recit.id) as any[]) as any[];
  const { DEF } = await import(path.resolve("video/histoire/blocs/conte", recit.mise_en_scene, "def.ts"));
  const X = temps.split(",").map((x) => (x.endsWith(".json") ? (JSON.parse(fs.readFileSync(x, "utf8")) as Mini) : Number(x))), W0 = W, H0 = H, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "croquis-")), F: string[] = [];
  try {
    for (const [i, x] of X.entries()) {
      const mini = typeof x === "number" ? undefined : x, T = typeof x === "number" ? x : x.t;
      H = H0; W = mini?.taille ? Math.round((H0 * mini.taille[0]) / mini.taille[1]) : W0;
      const { image, plan } = rendre(DEF, d, plans, T, mini), brut = path.join(tmp, `${i}.ppm`), f = path.join(tmp, `${i}.png`), mot = mini ? mini.nom : [...minutage.mots].reverse().find((m: any) => m.debut <= T + 0.02)?.texte ?? "";
      fs.writeFileSync(brut, Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`), image]));
      execFileSync("convert", [brut, "-fill", "white", "-undercolor", "#000000A0", "-pointsize", "13", "-gravity", "NorthEast", "-annotate", "+3+3", `${plan} ${T}`, "-gravity", "North", "-pointsize", "17", "-annotate", `+0+${Math.round(H * (LONG ? 0.86 : 0.685))}`, mot, f]);
      F.push(f);
    }
    execFileSync("montage", [...F, "-tile", `${col}x`, "-geometry", "+3+3", "-quality", "88", sortie]);
    console.log(`croquis -> ${sortie} (${X.length} images)`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})();
