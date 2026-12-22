/**
 * « Dans cette patinoire… » (patinoire) — les personnages, en boîtes et plaques (lots instanciés), visage en texture expressive. Apparence
 * FIXE d'un plan à l'autre :
 * - JADE (15 ans) : gros PULL ROUGE FRAMBOISE à col roulé, legging noir, PATINS BLANCS (baskets blanches à la maison), longue
 *   QUEUE-DE-CHEVAL noire, ÉCHARPE CRÈME ;
 * - LOU (10 ans) : ANORAK TURQUOISE, BONNET JAUNE À DEUX POMPONS, deux petites nattes noires, MOUFLES ROUGES ; fauteuil roulant VIOLET aux
 *   autocollants étoilés, ou CHAISE DE CUISINE JAUNE à lames (ceinture à la taille, deux petits bâtons) ;
 * - LE GARDIEN (~60 ans) : casquette marron, moustache grise, gilet matelassé vert sur chemise crème, trousseau de clés.
 */
import * as THREE from "three";
import type { Act } from "./histoire";
import { bx, cy, liste, pq, type Fam, type Liste } from "./objets";
import { PI, pt, squelette, tr, type M4, type V3 } from "./poses";
import { texEtoile, texVichy, texVisage } from "./toile";

export const C = {
  peau: "#F2C6A2",
  pull: "#D41C5C",
  pullF: "#A81246",
  legging: "#1C1C24",
  patin: "#F4F4F0",
  lame: "#D2DCE6",
  cheveux: "#17161C",
  echarpe: "#F6E8CC",
  echarpeF: "#E0CCA4",
  anorak: "#1EB6C2",
  anorakF: "#12909C",
  bonnet: "#FFCE22",
  bonnetF: "#E8A810",
  moufle: "#DC2430",
  jean: "#3A4A78",
  gilet: "#3E6E3A",
  giletF: "#2C5229",
  chemise: "#EFE6D2",
  casquette: "#6A4428",
  casquetteF: "#4E301A",
  pantalonG: "#4A4640",
  peauG: "#E6B48E",
  moustache: "#B4B4B4",
  chaise: "#FFC91E",
  chaiseF: "#E6A60C",
  fauteuil: "#7E3CC8",
  fauteuilF: "#5C2A98",
};
type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, o: { haut: string; avant?: string; bas: string; chauss: string; mains: string; large?: number; jambes?: number; patins?: boolean; moufles?: boolean }): void {
  const w = o.large ?? 1;
  const wj = o.jambes ?? 1;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46 * wj, 0.475, 0.46 * wj], o.bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45 * wj, 0.335, 0.45 * wj], o.bas, "mat", undefined, g);
    if (o.patins) {
      // bottine blanche, lacets, lame et ses deux supports
      bx(L, [0, -0.3, 0.02], [0.47, 0.32, 0.5], o.chauss, "lisse", undefined, g);
      bx(L, [0, -0.41, 0.1], [0.46, 0.14, 0.66], o.chauss, "lisse", undefined, g);
      for (let i = 0; i < 3; i++) bx(L, [0, -0.2 - i * 0.07, 0.275], [0.26, 0.025, 0.02], "#9AA6B4", "mat", undefined, g);
      for (const z of [-0.14, 0.24]) bx(L, [0, -0.52, z], [0.07, 0.1, 0.12], "#A8B2BE", "metal", undefined, g);
      bx(L, [0, -0.575, 0.07], [0.05, 0.07, 0.86], C.lame, "metal", undefined, g);
    } else bx(L, [0, -0.39, 0.06], [0.49, 0.2, 0.62], o.chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44 * w, 0.5, 0.44 * w], o.haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43 * w, 0.34, 0.43 * w], o.avant ?? o.haut, "mat", undefined, c);
    bx(L, [0, -0.43, 0], [o.moufles ? 0.44 : 0.37, 0.18, o.moufles ? 0.44 : 0.37], o.mains, "mat", undefined, c);
  }
}
function tronc(L: Liste, sq: Sq, haut: string, bas: string, peau: string, l = 0.98) {
  bx(L, [0, 0.5, 0], [l, 1.0, 0.5], haut, "mat", undefined, sq.torse);
  bx(L, [0, -0.02, 0], [l * 0.94, 0.14, 0.49], bas, "mat", undefined, sq.bassin);
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, sq.tete);
}
/** Barre (boîte allongée) de `a` à `b`, section `ep`. */
export function barre(L: Liste, a: V3, b: V3, ep: number, c: string, k: Fam = "mat", lum?: number): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = d.length();
  if (long < 1e-4) return;
  const y = d.normalize();
  const ref = Math.abs(y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const x = new THREE.Vector3().crossVectors(ref, y).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(ep), y.clone().multiplyScalar(long), z.multiplyScalar(ep)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  L.b.push({ m, c, k, lum });
}
export function assombrir(L: Liste, k: number): void {
  if (k <= 0.01) return;
  const nuit = new THREE.Color("#070C18");
  for (const l of [L.b, L.c]) for (const b of l) b.c = `#${new THREE.Color(b.c).lerp(nuit, Math.min(1, k) * 0.96).getHexString()}`;
  // le visage : dans l'ombre (aucune plaque)
  if (k > 0.35) L.p.length = 0;
}

/** Le personnage, ajouté à la liste `S`. */
export function figure(S: Liste, a: Act, T: number): void {
  const L = liste();
  const sq = squelette(a.p, a.ry, a.pose, a.ech, a.rx ?? 0);
  const TT = sq.torse;
  const H = sq.tete;
  const vent = a.vent ?? 0;
  const visage = (o: Parameters<typeof texVisage>[0]) => pq(L, [0, 0.4, 0.404], [0.8, 0.8], texVisage({ ...o, ouv: Math.round((a.ouv ?? 0) * 10) / 10 }), { M: H, rug: 0.75 });
  switch (a.role) {
    case "jade": {
      membres(L, sq, { haut: C.pull, bas: C.legging, chauss: C.patin, mains: C.peau, large: 1.1, patins: a.patins });
      tronc(L, sq, C.pull, C.pull, C.peau, 1.02);
      // grosses mailles, ourlets, col roulé
      for (const x of [-0.3, 0, 0.3]) bx(L, [x, 0.5, 0.255], [0.1, 0.86, 0.02], C.pullF, "mat", undefined, TT);
      bx(L, [0, 0.03, 0], [1.05, 0.12, 0.54], C.pullF, "mat", undefined, TT);
      for (const c of [sq.coudeG, sq.coudeD]) bx(L, [0, -0.32, 0], [0.5, 0.08, 0.5], C.pullF, "mat", undefined, c);
      bx(L, [0, 1.0, 0], [0.62, 0.18, 0.56], C.pull, "mat", undefined, TT);
      // écharpe crème : un tour, deux pans (l'un vole derrière quand elle glisse)
      bx(L, [0, 0.94, 0.02], [0.82, 0.2, 0.66], C.echarpe, "mat", undefined, TT);
      bx(L, [0, 0.9, 0.34], [0.34, 0.24, 0.1], C.echarpeF, "mat", undefined, TT);
      bx(L, [0.18, 0.62, 0.33], [0.22, 0.52, 0.07], C.echarpe, "mat", undefined, TT);
      bx(L, [0.18, 0.35, 0.335], [0.22, 0.06, 0.08], C.echarpeF, "mat", undefined, TT);
      const ec = tr(TT, [-0.22, 0.94, -0.3], [0.35 + 1.0 * vent + 0.12 * Math.sin(T * 7) * vent, 0, 0.1 * Math.sin(T * 5)]);
      bx(L, [0, -0.34, 0], [0.22, 0.66, 0.07], C.echarpe, "mat", undefined, ec);
      bx(L, [0, -0.64, 0], [0.22, 0.07, 0.08], C.echarpeF, "mat", undefined, ec);
      // cheveux noirs : calotte, mèche, longue queue-de-cheval (trois maillons)
      bx(L, [0, 0.84, -0.03], [0.88, 0.16, 0.88], C.cheveux, "mat", undefined, H);
      bx(L, [0, 0.56, -0.42], [0.88, 0.62, 0.12], C.cheveux, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.42, 0.62, -0.1], [0.07, 0.4, 0.66], C.cheveux, "mat", undefined, H);
      bx(L, [-0.16, 0.76, 0.41], [0.52, 0.1, 0.07], C.cheveux, "mat", [0, 0, 0.14], H);
      bx(L, [0, 0.8, -0.5], [0.2, 0.2, 0.14], C.echarpe, "mat", undefined, H);
      let M = tr(H, [0, 0.8, -0.56], [0.35 + 0.75 * vent + 0.1 * Math.sin(T * 6.5) * (0.3 + vent), 0, 0.08 * Math.sin(T * 4.2)]);
      for (let i = 0; i < 3; i++) {
        bx(L, [0, -0.2, 0], [0.26 - i * 0.05, 0.44, 0.22 - i * 0.04], C.cheveux, "mat", undefined, M);
        M = tr(M, [0, -0.38, 0], [-0.2 + 0.14 * Math.sin(T * 6.5 - i) * vent, 0, 0]);
      }
      visage({ peau: C.peau, face: a.face, cils: true, sourcil: C.cheveux, levres: "#C04A5A" });
      break;
    }
    case "lou": {
      membres(L, sq, { haut: C.anorak, bas: C.jean, chauss: a.patins ? C.patin : "#5A3A8A", mains: C.moufle, large: 1.1, patins: a.patins, moufles: true });
      tronc(L, sq, C.anorak, C.anorak, C.peau, 1.02);
      for (const y of [0.24, 0.5, 0.76]) bx(L, [0, y, 0], [1.05, 0.05, 0.53], C.anorakF, "mat", undefined, TT);
      bx(L, [0, 0.5, 0.262], [0.07, 0.94, 0.02], "#FFE27A", "lisse", undefined, TT);
      bx(L, [0, 0.99, -0.02], [0.8, 0.2, 0.66], C.anorakF, "mat", undefined, TT);
      // bonnet jaune, revers côtelé, DEUX pompons
      bx(L, [0, 0.88, -0.02], [0.92, 0.26, 0.92], C.bonnet, "mat", undefined, H);
      bx(L, [0, 1.04, -0.02], [0.76, 0.12, 0.76], C.bonnet, "mat", undefined, H);
      bx(L, [0, 0.75, -0.02], [0.97, 0.15, 0.97], C.bonnetF, "mat", undefined, H);
      for (const s of [-1, 1]) {
        bx(L, [s * 0.36, 1.18, -0.02], [0.3, 0.3, 0.3], C.bonnet, "mat", [0.3, 0.5, 0.2], H);
        bx(L, [s * 0.36, 1.18, -0.02], [0.26, 0.34, 0.26], "#FFE27A", "mat", [0.8, 0.2, 0.7], H);
        // nattes noires, élastiques rouges
        const N = tr(H, [s * 0.44, 0.5, -0.12], [0.1 * Math.sin(T * 6 + s) * (0.2 + vent) + 0.5 * vent, 0, s * 0.18]);
        bx(L, [0, -0.14, 0], [0.17, 0.36, 0.17], C.cheveux, "mat", undefined, N);
        bx(L, [0, -0.38, 0], [0.15, 0.18, 0.15], C.cheveux, "mat", undefined, N);
        bx(L, [0, -0.3, 0], [0.19, 0.06, 0.19], C.moufle, "mat", undefined, N);
      }
      bx(L, [0, 0.66, 0.4], [0.7, 0.07, 0.05], C.cheveux, "mat", undefined, H);
      bx(L, [0, 0.45, -0.42], [0.8, 0.5, 0.06], C.cheveux, "mat", undefined, H);
      if (a.sur) bx(L, [0, 0.14, 0], [1.07, 0.1, 0.56], "#2A2A32", "mat", undefined, TT);
      if (a.sur === "chaise") bx(L, [0, 0.14, 0.29], [0.18, 0.14, 0.04], "#D8DEE6", "metal", undefined, TT);
      visage({ peau: C.peau, face: a.face, enfant: true, cils: true, sourcil: C.cheveux, levres: "#D05A62" });
      break;
    }
    case "gardien": {
      membres(L, sq, { haut: C.chemise, bas: C.pantalonG, chauss: "#3A2A20", mains: C.peauG, large: 1.0 });
      tronc(L, sq, C.gilet, C.pantalonG, C.peauG, 1.08);
      for (const y of [0.18, 0.4, 0.62, 0.84]) bx(L, [0, y, 0], [1.11, 0.045, 0.54], C.giletF, "mat", undefined, TT);
      bx(L, [0, 0.52, 0.262], [0.12, 0.92, 0.02], C.chemise, "mat", undefined, TT);
      bx(L, [0, 0.98, 0.02], [0.66, 0.16, 0.56], C.chemise, "mat", undefined, TT);
      // cheveux gris, casquette marron à visière
      bx(L, [0, 0.55, -0.42], [0.84, 0.36, 0.08], C.moustache, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.42, 0.56, -0.14], [0.06, 0.26, 0.5], C.moustache, "mat", undefined, H);
      bx(L, [0, 0.86, -0.02], [0.92, 0.22, 0.92], C.casquette, "mat", undefined, H);
      bx(L, [0, 0.99, -0.06], [0.78, 0.1, 0.8], C.casquette, "mat", undefined, H);
      bx(L, [0, 0.79, 0.52], [0.82, 0.07, 0.36], C.casquetteF, "mat", [0.12, 0, 0], H);
      // grosse moustache grise
      bx(L, [0, 0.235, 0.43], [0.46, 0.12, 0.08], C.moustache, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.25, 0.2, 0.42], [0.12, 0.14, 0.07], C.moustache, "mat", [0, 0, s * 0.4], H);
      visage({ peau: C.peauG, face: a.face, sourcil: "#8A8A8A", rides: 0.6 });
      // trousseau de clés à la ceinture
      const K = tr(sq.bassin, [-0.52, -0.02, 0.2], [0, 0, 0.12 * Math.sin(T * 7)]);
      cy(L, [0, -0.06, 0], [0.18, 0.03, 0.18], "#D8B04A", "metal", [PI / 2, 0, 0], K);
      for (let i = -1; i <= 1; i++) bx(L, [i * 0.06, -0.24, 0.02 * i], [0.05, 0.24, 0.03], i ? "#C8CED6" : "#D8B04A", "metal", [0, 0, i * 0.25], K);
      break;
    }
  }
  if (a.tient?.includes("batons"))
    for (const c of [sq.coudeG, sq.coudeD]) {
      const h = pt(c, [0, -0.44, 0]);
      const v = Math.max(0.2, h[1]);
      const b: V3 = [h[0] - Math.sin(a.ry) * v * 0.45, 0.03, h[2] - Math.cos(a.ry) * v * 0.45];
      const u: V3 = [h[0] + (h[0] - b[0]) * 0.18, h[1] + (h[1] - b[1]) * 0.18, h[2] + (h[2] - b[2]) * 0.18];
      barre(L, u, b, 0.075, "#B4743A", "mat");
      barre(L, [b[0] + (h[0] - b[0]) * 0.12, b[1] + (h[1] - b[1]) * 0.12, b[2] + (h[2] - b[2]) * 0.12], b, 0.05, "#C8CED6", "metal");
    }
  if (a.tient?.includes("patins")) {
    // la paire de patins blancs tendue par les lacets (main droite)
    const h = pt(sq.coudeD, [0, -0.48, 0]);
    for (const s of [-1, 1]) {
      const M = tr(null, [h[0] + s * 0.17, h[1] - 0.5, h[2]], [0, a.ry + s * 0.3, 0.1 * s], 0.85);
      bx(L, [0, 0.12, -0.05], [0.24, 0.34, 0.3], C.patin, "lisse", undefined, M);
      bx(L, [0, 0, 0.08], [0.24, 0.16, 0.52], C.patin, "lisse", undefined, M);
      bx(L, [0, -0.15, 0.05], [0.05, 0.08, 0.62], C.lame, "metal", undefined, M);
      barre(L, h, [h[0] + s * 0.15, h[1] - 0.3, h[2]], 0.03, "#C8CED6", "mat");
    }
  }
  if (a.sur === "fauteuil") fauteuil(L, a.p, a.ry, T);
  assombrir(L, a.sombre ?? 0);
  for (const b of L.b) S.b.push(b);
  for (const b of L.c) S.c.push(b);
  for (const b of L.p) S.p.push(b);
}

/** La CHAISE DE CUISINE JAUNE ; `lames` : quatre lames de patin vissées aux pieds (repère : la glace à y = 0, dossier vers −z). */
export function chaiseJaune(L: Liste, p: V3, ry: number, rz = 0, lames = true): void {
  // renversée : elle pivote autour du bord de ses pieds
  const M = tr(null, p, [0, ry, 0]);
  const px = rz > 0 ? -0.27 : 0.27;
  const N = rz ? tr(tr(M, [px, 0.03, 0], [0, 0, rz]), [-px, -0.03, 0]) : M;
  const y0 = lames ? 0.17 : 0;
  const j = C.chaise;
  const f = C.chaiseF;
  for (const x of [-0.27, 0.27])
    for (const z of [-0.27, 0.27]) {
      bx(L, [x, y0 + 0.27, z], [0.09, 0.54, 0.09], j, "lisse", undefined, N);
      if (!lames) continue;
      // la lame : semelle d'acier, deux VIS dorées, deux supports, lame courbée aux bouts
      bx(L, [x, 0.17, z], [0.13, 0.045, 0.2], "#AEBAC8", "lisse", undefined, N);
      for (const s of [-1, 1]) {
        bx(L, [x + 0.055 * Math.sign(x), 0.255, z + s * 0.022], [0.03, 0.028, 0.028], "#FFB020", "lisse", undefined, N);
        bx(L, [x, 0.12, z + s * 0.07], [0.03, 0.08, 0.04], "#C4D0DC", "lisse", undefined, N);
        bx(L, [x, 0.066, z + s * 0.175], [0.026, 0.05, 0.08], "#F2F8FF", "lisse", [s * -0.5, 0, 0], N);
      }
      bx(L, [x + 0.05 * Math.sign(x), 0.245, z], [0.02, 0.12, 0.1], "#C4D0DC", "lisse", undefined, N);
      bx(L, [x, 0.05, z], [0.028, 0.075, 0.3], "#F2F8FF", "lisse", undefined, N);
    }
  // traverses, cale-pieds, assise, coussin vichy
  for (const x of [-0.27, 0.27]) bx(L, [x, y0 + 0.2, 0], [0.05, 0.05, 0.5], f, "lisse", undefined, N);
  bx(L, [0, y0 + 0.2, 0.4], [0.62, 0.05, 0.2], f, "lisse", undefined, N);
  bx(L, [0, y0 + 0.55, 0], [0.74, 0.08, 0.72], j, "lisse", undefined, N);
  bx(L, [0, y0 + 0.61, 0.02], [0.64, 0.06, 0.6], "#E85A5E", "mat", undefined, N);
  pq(L, [0, y0 + 0.645, 0.02], [0.62, 0.58], texVichy(), { r: [-PI / 2, 0, 0], M: N, rug: 0.9 });
  // dossier : deux montants, trois barreaux arrondis
  for (const x of [-0.3, 0.3]) bx(L, [x, y0 + 0.98, -0.34], [0.08, 0.86, 0.08], j, "lisse", [-0.07, 0, 0], N);
  bx(L, [0, y0 + 1.36, -0.37], [0.7, 0.18, 0.07], j, "lisse", [-0.07, 0, 0], N);
  bx(L, [0, y0 + 1.08, -0.345], [0.54, 0.11, 0.05], j, "lisse", [-0.07, 0, 0], N);
  bx(L, [0, y0 + 0.86, -0.33], [0.54, 0.11, 0.05], j, "lisse", [-0.07, 0, 0], N);
}
/** Le fauteuil roulant VIOLET aux autocollants étoilés. */
export function fauteuil(L: Liste, p: V3, ry: number, T: number): void {
  const M = tr(null, p, [0, ry, 0]);
  const v = C.fauteuil;
  const f = C.fauteuilF;
  bx(L, [0, 0.56, 0], [0.8, 0.1, 0.74], f, "mat", undefined, M);
  bx(L, [0, 1.02, -0.4], [0.8, 0.9, 0.09], v, "mat", [-0.08, 0, 0], M);
  pq(L, [0, 1.1, -0.46], [0.34, 0.34], texEtoile(), { alpha: true, r: [0.08, PI, 0], M });
  for (const s of [-1, 1]) {
    // grande roue : pneu, jante, rayons, moyeu
    const R = tr(M, [s * 0.52, 0.52, -0.12], [0, 0, 0]);
    cy(L, [0, 0, 0], [1.04, 0.07, 1.04], "#22222A", "mat", [0, 0, PI / 2], R);
    cy(L, [s * 0.02, 0, 0], [0.9, 0.075, 0.9], "#C9B6F0", "lisse", [0, 0, PI / 2], R);
    cy(L, [s * 0.03, 0, 0], [0.78, 0.08, 0.78], v, "lisse", [0, 0, PI / 2], R);
    pq(L, [s * 0.082, 0, 0], [0.5, 0.5], texEtoile(s > 0 ? "#FFD83A" : "#3AE0E0"), { alpha: true, r: [0, (s * PI) / 2, 0], M: R });
    // accoudoir, montant, poignée, petite roue, repose-pied
    bx(L, [s * 0.44, 0.92, 0.0], [0.1, 0.07, 0.6], "#22222A", "mat", undefined, M);
    bx(L, [s * 0.42, 0.72, 0.3], [0.06, 0.4, 0.06], v, "metal", undefined, M);
    bx(L, [s * 0.36, 1.42, -0.54], [0.07, 0.07, 0.26], "#22222A", "mat", undefined, M);
    cy(L, [s * 0.36, 0.13, 0.42], [0.26, 0.07, 0.26], "#22222A", "mat", [0, 0, PI / 2], M);
    bx(L, [s * 0.36, 0.38, 0.42], [0.05, 0.36, 0.05], v, "metal", undefined, M);
    bx(L, [s * 0.18, 0.24, 0.72], [0.3, 0.05, 0.28], f, "lisse", undefined, M);
    bx(L, [s * 0.3, 0.42, 0.56], [0.05, 0.4, 0.05], v, "metal", [-0.6, 0, 0], M);
  }
  void T;
}
