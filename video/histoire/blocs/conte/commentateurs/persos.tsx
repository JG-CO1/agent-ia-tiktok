/**
 * « Commentateurs sportifs » (humour, lot 33 C) — personnages, objets tenus, table EN DIRECT, chien, bus. Boîtes et plaques (lots
 * instanciés). Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   NORBERT : cheveux châtains en bataille avec un épi rebelle ; pyjama rayé bleu ciel (réveil, marche, tartine), puis polo ORANGE,
 *   bermuda beige, chaussettes DÉPAREILLÉES (verte, rose) ; veste jaune d'or en S9 ;
 *   JACKY : veste ROUGE vif, chemise blanche, cravate jaune, grosse moustache, casque-micro, micro à bonnette orange ;
 *   BRIGITTE : tailleur VIOLET, brushing blond monumental, fiches et stylo, casque-micro ;
 *   CLÉMENCE : robe VERTE à pois blancs, carré ROUX, taches de rousseur, arrosoir turquoise ; même veste jaune d'or en S9.
 * Aucune marque, aucun logo, aucun personnage protégé.
 */
import * as THREE from "three";
import { squeletteA, type Act, type Sq, type Tient } from "./histoire";
import { TABLE } from "./monde";
import { bx, pq, type Liste } from "./objets";
import { PI, alea, pt, tr, type M4, type V3 } from "./poses";
import { RATIO_DIRECT, texDirect, texPois, texPyjama, texVisage } from "./toile";

export const C = {
  rouge: "#E3141B",
  jaune: "#FFD23A",
  or: "#FFC21E",
  orange: "#FF7A1A",
  violet: "#7A34C4",
  blond: "#FFD978",
  roux: "#D9501E",
  chatain: "#6B3E1C",
  vert: "#1FA85A",
  turquoise: "#22C4C8",
  blanc: "#FBFBF8",
  noir: "#1A1A22",
};
const PEAU: Record<string, string> = { norbert: "#F6CDAE", jacky: "#EDB48E", brigitte: "#F4D0B4", clemence: "#FADAC4", chauffeur: "#C98B5E" };
export const peauDe = (a: Act) => (a.role === "fig" ? (a.look?.peau ?? "#EDB993") : (PEAU[a.role] ?? "#EDB993"));

type OM = { avant?: string; jupe?: boolean; chG?: string; chD?: string; tibia?: string; texJ?: ReturnType<typeof texPyjama>; pied?: string };
function membres(L: Liste, a: Act, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: OM = {}): void {
  if (!a.buste)
    for (const [j, g, ch] of [[sq.jambeG, sq.genouG, o.chG], [sq.jambeD, sq.genouD, o.chD]] as Array<[M4, M4, string | undefined]>) {
      bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], o.jupe ? peau : bas, "mat", undefined, j);
      bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], o.tibia ?? (o.jupe ? peau : bas), "mat", undefined, g);
      if (o.texJ) {
        pq(L, [0, -0.2375, 0.233], [0.46, 0.475], o.texJ, { M: j, rug: 0.9 });
        pq(L, [0, -0.17, 0.228], [0.45, 0.33], o.texJ, { M: g, rug: 0.9 });
      }
      if (ch) bx(L, [0, -0.2, 0], [0.475, 0.28, 0.475], ch, "mat", undefined, g);
      bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], chauss, "lisse", undefined, g);
    }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    if (o.texJ) {
      for (const [z, r] of [[0.223, 0], [-0.223, PI]]) pq(L, [0, -0.15, z], [0.44, 0.5], o.texJ, { M: b, rug: 0.9, r: [0, r, 0] });
      for (const [z, r] of [[0.218, 0], [-0.218, PI]]) pq(L, [0, -0.17, z], [0.43, 0.34], o.texJ, { M: c, rug: 0.9, r: [0, r, 0] });
    }
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], peau, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, peau, face: a.face, ouv: a.ouv, cils: a.look?.cils, moustache: a.look?.moustache, lunettes: a.look?.lunettes, hd: a.hd }), { M: H });
}
/** Casque-micro de commentateur (posé sur la coiffure : `h` = hauteur de l'arceau). */
function casque(L: Liste, H: M4, h: number, l = 0.46): void {
  bx(L, [0, h, 0.02], [2 * l + 0.1, 0.09, 0.16], C.noir, "lisse", undefined, H);
  for (const s of [1, -1]) {
    bx(L, [s * (l + 0.03), (h + 0.42) / 2, 0.02], [0.07, h - 0.42, 0.14], C.noir, "lisse", undefined, H);
    bx(L, [s * (l + 0.05), 0.42, 0.02], [0.17, 0.32, 0.32], C.noir, "lisse", undefined, H);
    bx(L, [s * (l + 0.145), 0.42, 0.02], [0.03, 0.18, 0.18], C.jaune, "lisse", undefined, H);
  }
  bx(L, [l + 0.02, 0.26, 0.28], [0.045, 0.045, 0.46], C.noir, "lisse", [0.25, 0, 0], H);
  bx(L, [l - 0.1, 0.18, 0.5], [0.24, 0.1, 0.1], C.noir, "mat", undefined, H);
}
/** Repère de la main (monde). */
export function mainA(a: Act, cote: "g" | "d"): M4 {
  const sq = squeletteA(a);
  return tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]);
}
/** Micro à grosse bonnette de mousse (repère : manche vers +y). */
export function microB(L: Liste, M: M4, bonnette = C.orange): void {
  bx(L, [0, 0, 0], [0.11, 0.46, 0.11], "#2A2A34", "lisse", undefined, M);
  bx(L, [0, 0.2, 0], [0.2, 0.13, 0.2], "#FFFFFF", "lisse", undefined, M);
  bx(L, [0, 0.39, 0], [0.29, 0.27, 0.29], bonnette, "mat", undefined, M);
  bx(L, [0, 0.39, 0], [0.23, 0.35, 0.23], bonnette, "mat", undefined, M);
}
/** Repère d'un micro tenu dans la main `M`, bonnette tournée vers la bouche (repère de tête `H`). */
function versBouche(M: M4, H: M4): M4 {
  const main = new THREE.Vector3(...pt(M, [0, 0.0, 0.16]));
  const bouche = new THREE.Vector3(...pt(H, [0, -0.08, 0.7]));
  const y = bouche.clone().sub(main);
  const l = Math.max(1e-3, y.length());
  y.multiplyScalar(1 / l);
  const x = new THREE.Vector3(0.31, 0.17, 0.93).cross(y).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  // la bonnette s'arrête juste devant la bouche si la main est proche ; sinon le micro reste dans la main
  const c = main.clone().addScaledVector(y, Math.min(Math.max(l - 0.42, 0.0), 0.3));
  return new THREE.Matrix4().makeBasis(x, y, z).setPosition(c);
}
/** Tartine (repère : à plat, beurre vers +y). */
export function tartineB(L: Liste, M: M4): void {
  bx(L, [0, 0, 0], [0.62, 0.1, 0.62], "#C8843A", "mat", undefined, M);
  bx(L, [0, 0.012, 0], [0.54, 0.1, 0.54], "#F2CF8E", "mat", undefined, M);
  bx(L, [0, 0.07, 0], [0.46, 0.04, 0.46], "#FFE44A", "lisse", undefined, M);
  bx(L, [0.07, 0.11, -0.04], [0.2, 0.06, 0.16], "#FFF08A", "lisse", [0, 0.4, 0], M);
}
export function papierB(L: Liste, M: M4, k = 1): void {
  for (let i = 0; i < 4; i++) bx(L, [0, 0, 0], [0.32 * k, 0.3 * k, 0.28 * k], i % 2 ? "#FFFFFF" : "#E8ECF4", "mat", [i * 0.8, i * 1.1, i * 0.5], M);
}
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Tient | undefined): void {
  if (!quoi || quoi === "rien") return;
  const M = mainA(a, cote);
  switch (quoi) {
    case "micro":
      microB(L, versBouche(M, squeletteA(a).tete), a.role === "clemence" ? "#FF5AA0" : C.orange);
      break;
    case "tartine":
      tartineB(L, tr(M, [0, -0.1, 0.22], [1.45, 0, 0]));
      break;
    case "papier":
      papierB(L, tr(M, [cote === "d" ? 0.18 : -0.18, -0.12, 0.2]), 1.1);
      break;
    case "stylo":
      bx(L, [0, -0.1, 0.16], [0.06, 0.06, 0.42], "#FFD23A", "lisse", undefined, M);
      break;
    case "fiches":
      for (let i = 0; i < 3; i++) bx(L, [0.02 * i, -0.08 + 0.03 * i, 0.26], [0.52, 0.02, 0.4], i % 2 ? "#FFE9A8" : "#FFFFFF", "mat", [0.5, 0.1 * i, 0], M);
      break;
    case "arrosoir": {
      const G = tr(M, [0, -0.36, 0.1]);
      bx(L, [0, 0, 0], [0.42, 0.46, 0.46], C.turquoise, "lisse", undefined, G);
      bx(L, [0, 0.24, 0], [0.46, 0.05, 0.5], "#179AA0", "lisse", undefined, G);
      bx(L, [0, 0.34, -0.06], [0.08, 0.06, 0.42], "#179AA0", "lisse", undefined, G);
      bx(L, [0, 0.1, 0.42], [0.09, 0.09, 0.55], C.turquoise, "lisse", [-0.6, 0, 0], G);
      bx(L, [0, 0.27, 0.68], [0.22, 0.22, 0.08], "#FFD23A", "lisse", [-0.6, 0, 0], G);
      break;
    }
    default:
      break;
  }
}

// ------------------------------------------------------------------ Chevelures
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], c, "mat", undefined, H);
  for (const s of [1, -1]) bx(L, [s * 0.415, 0.68, -0.12], [0.04, 0.24, 0.42], c, "mat", undefined, H);
}
function coiffureFig(L: Liste, H: M4, k: NonNullable<Act["look"]>): void {
  switch (k.coiffure) {
    case 1:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.2, -0.42], [0.86, 0.9, 0.1], k.cheveux, "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.43, 0.3, -0.15], [0.06, 0.7, 0.5], k.cheveux, "mat", undefined, H);
      break;
    case 2:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.95, -0.2], [0.42, 0.32, 0.42], k.cheveux, "mat", undefined, H);
      break;
    case 3:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.9, 0], [0.86, 0.2, 0.86], k.acc, "mat", undefined, H);
      bx(L, [0, 0.84, 0.55], [0.8, 0.06, 0.4], k.acc, "mat", undefined, H);
      break;
    case 4:
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.6, -0.12], [0.04, 0.2, 0.42], k.cheveux, "mat", undefined, H);
      bx(L, [0, 0.55, -0.42], [0.84, 0.3, 0.06], k.cheveux, "mat", undefined, H);
      break;
    case 5:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.96, 0], [0.9, 0.3, 0.9], k.acc, "mat", undefined, H);
      bx(L, [0, 1.2, 0], [0.22, 0.22, 0.22], "#FFFFFF", "mat", undefined, H);
      break;
    default:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.9, 0.06], [0.7, 0.1, 0.6], k.cheveux, "mat", undefined, H);
  }
}
/** Veste de commentateur : col et revers sur la chemise. */
function veste(L: Liste, Tq: M4, c: string, cf: string, cravate?: string): void {
  bx(L, [0, 0.5, 0], [0.98, 1.0, 0.54], c, "mat", undefined, Tq);
  bx(L, [0, 0.7, 0.275], [0.34, 0.56, 0.02], "#FFFFFF", "mat", undefined, Tq);
  for (const s of [1, -1]) bx(L, [s * 0.2, 0.68, 0.285], [0.14, 0.62, 0.03], cf, "mat", [0, 0, s * 0.22], Tq);
  if (cravate) {
    bx(L, [0, 0.92, 0.3], [0.15, 0.12, 0.05], cravate, "lisse", undefined, Tq);
    bx(L, [0, 0.62, 0.3], [0.13, 0.5, 0.03], cravate, "lisse", undefined, Tq);
  }
  for (const y of [0.18, 0.34]) bx(L, [0.06, y, 0.28], [0.06, 0.06, 0.03], "#FFFFFF", "metal", undefined, Tq);
  bx(L, [-0.3, 0.72, 0.28], [0.18, 0.08, 0.03], "#FFFFFF", "mat", undefined, Tq);
}

// ------------------------------------------------------------------ Le personnage
export function figure(L: Liste, a: Act, T = 0): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauDe(a);
  const bassin = (c: string) => {
    if (!a.buste) bx(L, [0, -0.02, 0], [0.97, 0.16, 0.53], c, "mat", undefined, sq.bassin);
  };
  switch (a.role) {
    case "norbert": {
      if (a.tenue === "pyjama") {
        const P = texPyjama();
        membres(L, a, sq, "#A9D4F7", "#A9D4F7", "#FF8FB0", peau, { texJ: P });
        bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], "#A9D4F7", "mat", undefined, Tq);
        for (const [z, r] of [[0.263, 0], [-0.263, PI]]) pq(L, [0, 0.5, z], [0.96, 1.0], P, { M: Tq, rug: 0.9, r: [0, r, 0] });
        bx(L, [0, 0.5, 0.27], [0.07, 0.98, 0.02], "#FFFFFF", "mat", undefined, Tq);
        for (let i = 0; i < 4; i++) bx(L, [0, 0.16 + i * 0.23, 0.29], [0.08, 0.08, 0.03], "#2A5AA8", "lisse", undefined, Tq);
        bassin("#A9D4F7");
      } else if (a.tenue === "veste") {
        membres(L, a, sq, C.or, "#E0C79A", "#FFFFFF", peau, { chG: "#3AB84A", chD: "#FF6FB5", tibia: peau });
        veste(L, Tq, C.or, "#E8980A", C.orange);
        bassin("#E0C79A");
      } else {
        // polo orange, bermuda beige, chaussettes dépareillées
        membres(L, a, sq, C.orange, "#E0C79A", "#FFFFFF", peau, { avant: peau, chG: "#3AB84A", chD: "#FF6FB5", tibia: peau });
        bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], C.orange, "mat", undefined, Tq);
        bx(L, [0, 0.96, 0.14], [0.56, 0.1, 0.32], "#FFFFFF", "mat", undefined, Tq);
        bx(L, [0, 0.8, 0.265], [0.12, 0.26, 0.02], "#E05F08", "mat", undefined, Tq);
        bassin("#E0C79A");
      }
      tete(L, a, H, peau);
      // cheveux en bataille + épi
      cheveuxCourts(L, H, C.chatain);
      for (let i = 0; i < 9; i++) bx(L, [-0.32 + (i % 3) * 0.32, 0.93, -0.28 + Math.floor(i / 3) * 0.28], [0.3, 0.2, 0.3], i % 2 ? "#7E4C24" : C.chatain, "mat", [0.5 * (alea(i) - 0.5), i, 0.8 * (alea(i + 9) - 0.5)], H);
      for (const x of [-0.26, 0.02, 0.26]) bx(L, [x, 0.8, 0.41], [0.24, 0.13, 0.08], C.chatain, "mat", [0, 0, x * 0.9], H);
      const w = 0.12 * Math.sin(T * 7);
      if (!a.casque) {
        bx(L, [0.12, 1.14, -0.1], [0.12, 0.34, 0.12], C.chatain, "mat", [0, 0, -0.25 + w], H);
        bx(L, [0.22, 1.31, -0.1], [0.11, 0.2, 0.11], "#7E4C24", "mat", [0, 0, -0.8 + w], H);
      } else casque(L, H, 1.06);
      if (a.joue) {
        // la tartine collée à la joue, côté beurre (miniature)
        const G = tr(H, [-0.36, 0.17, 0.47], [PI / 2, 0, 0.24], 0.55, "YXZ");
        bx(L, [0, 0, 0], [0.66, 0.12, 0.62], "#A85F22", "mat", undefined, G);
        for (const x of [-0.17, 0.17]) bx(L, [x, 0.0, -0.32], [0.33, 0.115, 0.16], "#A85F22", "mat", undefined, G);
        for (const [x, z] of [[-0.14, -0.12], [0.12, 0.05], [-0.06, 0.16], [0.16, -0.17]]) bx(L, [x, 0.075, z], [0.07, 0.04, 0.05], "#D9A15A", "mat", [0, x * 5, 0], G);
        bx(L, [0, 0.03, 0], [0.52, 0.1, 0.5], "#F6DCAE", "mat", undefined, G);
        bx(L, [0, -0.075, 0], [0.84, 0.05, 0.8], "#FFE44A", "lisse", undefined, G);
        for (const [x, y, h] of [[-0.44, -0.12, 0.2], [-0.28, -0.16, 0.12], [-0.14, -0.13, 0.17]]) bx(L, [x, y, 0.42], [0.07, h, 0.035], "#FFE44A", "lisse", undefined, H);
      }
      break;
    }
    case "jacky": {
      membres(L, a, sq, C.rouge, "#24262E", "#111114", peau, {});
      veste(L, Tq, C.rouge, "#B00A12", C.jaune);
      bassin("#24262E");
      tete(L, a, H, peau);
      // cheveux noirs gominés, banane
      cheveuxCourts(L, H, "#2A1A12");
      bx(L, [0, 0.92, 0.02], [0.8, 0.12, 0.72], "#2A1A12", "mat", undefined, H);
      bx(L, [0.05, 0.96, 0.36], [0.6, 0.22, 0.24], "#3A241A", "mat", [0.3, 0, 0.12], H);
      if (a.casque) casque(L, H, 1.04);
      break;
    }
    case "brigitte": {
      membres(L, a, sq, C.violet, C.violet, "#2A1440", peau, { jupe: true });
      veste(L, Tq, C.violet, "#5A1E9A");
      bx(L, [0, 0.93, 0.29], [0.3, 0.1, 0.05], "#FFF4D0", "lisse", undefined, Tq);
      if (!a.buste) bx(L, [0, -0.22, 0], [1.04, 0.62, 0.64], C.violet, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // BRUSHING blond monumental (il ondule)
      const w = 0.04 * Math.sin(T * 5);
      cheveuxCourts(L, H, C.blond);
      bx(L, [0, 1.06, -0.06], [1.12, 0.46, 1.0], C.blond, "mat", [0, 0, w], H);
      bx(L, [0, 1.32, -0.06], [0.86, 0.26, 0.8], "#FFE49A", "mat", [0, 0, w], H);
      bx(L, [0, 0.42, -0.5], [1.2, 1.0, 0.26], C.blond, "mat", undefined, H);
      for (const s of [1, -1]) {
        bx(L, [s * 0.56, 0.42, -0.2], [0.24, 0.9, 0.5], C.blond, "mat", [0, 0, s * 0.1], H);
        bx(L, [s * 0.66, 0.02, -0.12], [0.3, 0.26, 0.46], "#FFE49A", "mat", [0, 0, s * 0.5], H);
        bx(L, [s * 0.44, 0.06, 0.3], [0.08, 0.14, 0.08], "#FFFFFF", "metal", undefined, H);
      }
      bx(L, [0.2, 0.88, 0.42], [0.62, 0.2, 0.12], "#FFE49A", "mat", [0, 0, -0.15], H);
      if (a.casque) casque(L, H, 1.5, 0.6);
      break;
    }
    case "clemence": {
      const P = texPois();
      membres(L, a, sq, a.tenue === "veste" ? C.or : C.vert, C.vert, "#FFFFFF", peau, { jupe: true, avant: a.tenue === "veste" ? C.or : peau });
      if (a.tenue === "veste") veste(L, Tq, C.or, "#E8980A", C.vert);
      else {
        bx(L, [0, 0.5, 0], [0.94, 1.0, 0.52], C.vert, "mat", undefined, Tq);
        for (const [z, r] of [[0.263, 0], [-0.263, PI]]) pq(L, [0, 0.5, z], [0.94, 1.0], P, { M: Tq, rug: 0.85, r: [0, r, 0] });
        bx(L, [0, 0.96, 0.12], [0.6, 0.09, 0.34], "#FFFFFF", "mat", undefined, Tq);
      }
      if (!a.buste) {
        bx(L, [0, -0.24, 0], [1.1, 0.66, 0.7], C.vert, "mat", undefined, sq.bassin);
        for (const [z, r] of [[0.353, 0], [-0.353, PI]]) pq(L, [0, -0.24, z], [1.1, 0.66], P, { M: sq.bassin, rug: 0.85, r: [0, r, 0] });
      }
      tete(L, a, H, peau);
      // carré roux et frange, barrette fleur
      cheveuxCourts(L, H, C.roux);
      bx(L, [0, 0.93, -0.03], [0.9, 0.16, 0.88], C.roux, "mat", undefined, H);
      bx(L, [0, 0.36, -0.45], [0.94, 0.72, 0.14], C.roux, "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.47, 0.38, -0.12], [0.13, 0.76, 0.6], C.roux, "mat", undefined, H);
      bx(L, [-0.1, 0.83, 0.42], [0.62, 0.13, 0.08], "#E8652E", "mat", [0, 0, 0.1], H);
      if (a.casque) casque(L, H, 1.07, 0.53);
      else {
        for (const [x, y] of [[0, 0.09], [0.09, 0], [0, -0.09], [-0.09, 0]]) bx(L, [0.36 + x, 0.84 + y, 0.46], [0.1, 0.1, 0.05], "#FFFFFF", "mat", undefined, H);
        bx(L, [0.36, 0.84, 0.48], [0.09, 0.09, 0.05], C.jaune, "mat", undefined, H);
      }
      break;
    }
    case "chauffeur": {
      membres(L, a, sq, "#3A5A9A", "#2A2A34", "#111114", peau);
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], "#3A5A9A", "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.262], [0.12, 0.56, 0.02], C.orange, "lisse", undefined, Tq);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#3A3A40");
      break;
    }
    default: {
      const k = a.look!;
      membres(L, a, sq, k.haut, k.bas, k.chauss, peau, { jupe: k.jupe });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], k.haut, "mat", undefined, Tq);
      if (k.jupe && !a.buste) bx(L, [0, -0.22, 0], [1.08, 0.6, 0.66], k.bas, "mat", undefined, sq.bassin);
      else bassin(k.bas);
      tete(L, a, H, peau);
      coiffureFig(L, H, k);
    }
  }
  if (a.echarpe) {
    // écharpe de supporter orange et blanche
    bx(L, [0, 0.94, 0.02], [0.78, 0.17, 0.62], C.orange, "mat", undefined, Tq);
    for (let i = 0; i < 3; i++) bx(L, [0.2, 0.72 - i * 0.18, 0.3], [0.22, 0.18, 0.06], i % 2 ? "#FFFFFF" : C.orange, "mat", undefined, Tq);
  }
  if (a.etoiles)
    for (let i = 0; i < 5; i++) {
      const r = (i / 5) * 2 * PI + T * 5;
      const E = tr(H, [0.85 * Math.cos(r), 1.15 + 0.08 * Math.sin(T * 6 + i), 0.85 * Math.sin(r)], [0, T * 4, 0], a.etoiles);
      bx(L, [0, 0, 0], [0.24, 0.24, 0.07], "#FFE11A", "lum", undefined, E, 1.1);
      bx(L, [0, 0, 0], [0.24, 0.24, 0.07], "#FFE11A", "lum", [0, 0, PI / 4], E, 1.1);
    }
  objet(L, a, "d", a.droite);
  objet(L, a, "g", a.gauche);
}
/** Point (monde) au bout de la main. */
export const bout = (a: Act, cote: "g" | "d"): V3 => pt(mainA(a, cote), [0, -0.1, 0.05]);

// ------------------------------------------------------------------ LA TABLE « EN DIRECT »
export function tableB(L: Liste, p: V3, ry: number, ech: number, micros: boolean, T: number): void {
  const M = tr(null, p, [0, ry, 0], ech);
  const { l, p: pr, h } = TABLE;
  bx(L, [0, h - 0.06, 0], [l, 0.12, pr], "#FFFFFF", "lisse", undefined, M);
  bx(L, [0, (h - 0.12) / 2, 0.02], [l - 0.1, h - 0.12, pr - 0.12], "#2A2A8A", "lisse", undefined, M);
  // le grand voyant de façade
  const lp = l - 0.3;
  const hp = Math.min(h - 0.24, lp / RATIO_DIRECT);
  bx(L, [0, (h - 0.12) / 2, pr / 2], [lp + 0.14, hp + 0.14, 0.06], C.jaune, "lisse", undefined, M);
  pq(L, [0, (h - 0.12) / 2, pr / 2 + 0.045], [hp * RATIO_DIRECT, hp], texDirect(), { M, brut: 0.95 });
  // deux gyrophares, un écran de contrôle, une tasse
  for (const s of [1, -1]) {
    bx(L, [s * (l / 2 - 0.14), h + 0.1, pr / 2 - 0.16], [0.2, 0.2, 0.2], "#FF2A34", "lum", [0, T * 6, 0], M, Math.sin(T * 7) > 0 ? 1.6 : 0.8);
  }
  bx(L, [0, h + 0.2, 0.08], [0.5, 0.34, 0.06], "#2A2A34", "lisse", [0.15, 0, 0], M);
  bx(L, [0, h + 0.03, 0.05], [0.24, 0.06, 0.2], "#2A2A34", "lisse", undefined, M);
  if (micros)
    for (const s of [1, -1]) {
      bx(L, [s * 0.42, h + 0.03, 0.22], [0.2, 0.05, 0.2], "#2A2A34", "lisse", undefined, M);
      bx(L, [s * 0.42, h + 0.18, 0.22], [0.04, 0.3, 0.04], "#C8CCD4", "metal", [0.3, 0, 0], M);
      bx(L, [s * 0.42, h + 0.36, 0.28], [0.17, 0.2, 0.17], C.orange, "mat", [0.3, 0, 0], M);
    }
}

// ------------------------------------------------------------------ LE CHIEN à corne de brume
export function chienB(L: Liste, p: V3, ry: number, souffle: number, T: number): void {
  const M = tr(null, [p[0], p[1] + 0.12 * souffle * Math.abs(Math.sin(T * 16)), p[2]], [0, ry, 0], 1.15);
  const c = "#F2E2C4";
  const f = "#B8743A";
  bx(L, [0, 0.52, -0.1], [0.5, 0.46, 0.86], c, "mat", undefined, M);
  bx(L, [0, 0.62, -0.28], [0.52, 0.3, 0.4], f, "mat", undefined, M);
  for (const [x, z] of [[0.16, 0.22], [-0.16, 0.22], [0.16, -0.42], [-0.16, -0.42]]) bx(L, [x, 0.15, z], [0.15, 0.32, 0.16], c, "mat", undefined, M);
  bx(L, [0, 0.82, -0.56], [0.1, 0.36, 0.1], f, "mat", [-0.5, 0, 0.6 * Math.sin(T * 14)], M);
  const H = tr(M, [0, 0.92, 0.38], [souffle ? -0.35 : 0.08 * Math.sin(T * 2), 0.2 * Math.sin(T * 1.3) * (1 - souffle), 0]);
  bx(L, [0, 0.06, 0], [0.54, 0.5, 0.5], c, "mat", undefined, H);
  bx(L, [0.14, 0.12, 0.02], [0.28, 0.4, 0.5], f, "mat", undefined, H);
  bx(L, [0, -0.06, 0.32], [0.28, 0.22, 0.24], "#FFF4DE", "mat", undefined, H);
  bx(L, [0, 0.03, 0.46], [0.13, 0.1, 0.06], "#1A1A22", "lisse", undefined, H);
  for (const s of [1, -1]) {
    bx(L, [s * 0.14, 0.16, 0.262], [0.1, souffle ? 0.03 : 0.13, 0.03], "#1A1A22", "lisse", undefined, H);
    bx(L, [s * 0.31, 0.08, -0.02], [0.09, 0.42, 0.24], f, "mat", [0, 0, s * (0.15 + 0.5 * souffle)], H);
  }
  // écharpe orange, corne de brume
  bx(L, [0, -0.24, -0.02], [0.52, 0.14, 0.46], C.orange, "mat", undefined, H);
  const G = tr(H, [0, -0.13, 0.62], [-0.25, 0, 0]);
  bx(L, [0, 0, -0.04], [0.14, 0.3, 0.14], "#FFFFFF", "lisse", [PI / 2, 0, 0], G);
  bx(L, [0, 0, 0.2], [0.2, 0.2, 0.16], "#E3141B", "lisse", undefined, G);
  bx(L, [0, 0, 0.32], [0.34, 0.34, 0.12], "#E3141B", "lisse", undefined, G);
  if (souffle)
    for (let i = 0; i < 3; i++) {
      // trois traits en éventail (le souffle)
      const a = (i - 1) * 0.6;
      const u = 0.55 + 0.2 * Math.sin(T * 30 + i);
      bx(L, [0, Math.sin(a) * u, 0.42 + Math.cos(a) * u], [0.09, 0.09, 0.42], "#FFFFFF", "lum", [-a, 0, 0], G, 0.95);
    }
}
