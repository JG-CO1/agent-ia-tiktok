/**
 * « Personne ne finit ses phrases » (humour, lot 34 C) — personnages, objets tenus, bulles « … ». Boîtes, boules et plaques (lots
 * instanciés). Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   MARGOT : combinaison ROUGE TOMATE à bretelles, tee-shirt blanc, cheveux noirs très courts, foulard turquoise à pois blancs, boucles
 *   d'oreilles en forme de POINT (jaunes) ;
 *   GONTRAN : énorme, TOQUE, tablier farineux sur veste bleu pâle, moustache en guidon ;
 *   TATIE HUGUETTE : robe JAUNE CANARI, chignon blanc, lunettes papillon roses, moufles de four rouges ;
 *   STEEVE : chemise HAWAÏENNE turquoise, bermuda blanc, tongs, mèche blonde, bouquet.
 */
import { squeletteA, type Act, type Sq, type Tient } from "./histoire";
import { bl, bx, pq, type ListeP } from "./objets";
import { PI, alea, pt, tr, type M4, type V3 } from "./poses";
import { texBulle, texHawai, texPage, texPois, texRadio, texVisage } from "./toile";

export const C = { tomate: "#EE3322", blanc: "#FFFFFF", noir: "#191519", turquoise: "#16B8B4", citron: "#FFD93A", corail: "#FF6F59", canari: "#FFD21F", croute: "#D98A34", mie: "#F6DCA8" };
const PEAU: Record<string, string> = { margot: "#EDB98F", gontran: "#F2BE9A", huguette: "#F6D3BC", steeve: "#F3C096", violoniste: "#C98B5E", docteur: "#EBB894" };
const SUIE = "#2A2522";
export const peauDe = (a: Act) => (a.suie ? SUIE : a.role === "fig" ? (a.look?.peau ?? "#EDB993") : (PEAU[a.role] ?? "#EDB993"));

type OM = { avant?: string; jupe?: boolean; tibia?: string; gros?: number; main?: string; gant?: number; manche?: ReturnType<typeof texHawai> };
function membres(L: ListeP, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: OM = {}): void {
  const g0 = o.gros ?? 1;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.45 * g0, 0.475, 0.46 * g0], o.jupe ? peau : bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.44 * g0, 0.335, 0.45 * g0], o.tibia ?? (o.jupe ? peau : bas), "mat", undefined, g);
    bx(L, [0, -0.405, 0.06], [0.49 * g0, 0.17, 0.64 * g0], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.42 * g0, 0.5, 0.42 * g0], haut, "mat", undefined, b);
    if (o.manche) for (const [z, r] of [[0.214, 0], [-0.214, PI]]) pq(L, [0, -0.15, z], [0.42, 0.5], o.manche, { M: b, r: [0, r, 0] });
    bx(L, [0, -0.17, 0], [0.4 * g0, 0.36, 0.4 * g0], o.avant ?? haut, "mat", undefined, c);
    const m = o.gant ?? 1;
    bx(L, [0, -0.435, 0], [0.4 * g0 * m, 0.16 * m, 0.4 * g0 * m], o.main ?? peau, "mat", undefined, c);
  }
}
function tete(L: ListeP, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  for (const s of [1, -1]) bx(L, [s * 0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, peau, face: a.face, ouv: a.face.bouche === "aucune" ? 0 : a.ouv, cils: a.look?.cils, moustache: a.look?.moustache, lunettes: a.look?.lunettes, suie: !!a.suie, hd: a.hd }), { M: H });
}
export function mainA(a: Act, cote: "g" | "d"): M4 {
  const sq = squeletteA(a);
  return tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]);
}

// ------------------------------------------------------------------ Objets
/** Baguette (axe +z) : croûte dorée, grignes, bouts pointus ; `mordue` : un bout en moins, mie visible. */
export function baguetteB(L: ListeP, M: M4, mordue = false): void {
  const n = mordue ? 6 : 7;
  for (let i = 0; i < n; i++) {
    const z = -0.78 + i * 0.26;
    const r = i === 0 || i === 6 ? 0.2 : 0.29;
    bl(L, [0, 0, z], [r, r * 0.9, 0.44], i % 2 ? "#E09A42" : C.croute, "mat", M);
    if (i > 0 && i < 6) bx(L, [0, r * 0.42, z], [0.2, 0.04, 0.07], C.mie, "mat", [0, 0.6, 0], M);
  }
  if (mordue) bl(L, [0, 0, -0.78 + n * 0.26 - 0.08], [0.25, 0.23, 0.14], C.mie, "mat", M);
}
export function bouquetB(L: ListeP, M: M4): void {
  bx(L, [0, -0.1, 0], [0.12, 0.5, 0.12], "#2E9A4A", "mat", undefined, M);
  bx(L, [0, 0.12, 0], [0.42, 0.34, 0.36], "#FFFFFF", "mat", [0, 0.4, 0], M);
  const col = ["#FF4A6A", "#FFD23A", "#FF8AC0", "#FFFFFF", "#FF7A3A", "#C86AE8", "#FF4A6A"];
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * 2 * PI;
    const r = i === 6 ? 0 : 0.2;
    const p: V3 = [Math.cos(a) * r, 0.42 + (i === 6 ? 0.1 : 0.02 * (i % 2)), Math.sin(a) * r];
    bl(L, p, 0.25, col[i], "mat", M);
    bl(L, [p[0] * 1.12, p[1] + 0.07, p[2] * 1.12 + 0.05], 0.1, i === 1 ? "#E8821A" : "#FFE98A", "mat", M);
  }
}
export function tarteB(L: ListeP, M: M4, brule = 0): void {
  bl(L, [0, 0, 0], [1.0, 0.24, 1.0], brule ? "#2A2220" : "#D89040", "mat", M);
  bl(L, [0, 0.07, 0], [0.84, 0.2, 0.84], brule ? "#1A1514" : "#E8384A", "lisse", M);
  for (let i = 0; i < 3; i++) for (const r of [0, PI / 2]) bx(L, [r ? 0 : (i - 1) * 0.24, 0.17, r ? (i - 1) * 0.24 : 0], [r ? 0.78 : 0.08, 0.05, r ? 0.08 : 0.78], brule ? "#3A302C" : "#F2B860", "mat", undefined, M);
}
function objet(L: ListeP, a: Act, cote: "g" | "d", quoi: Tient | undefined): void {
  if (!quoi || quoi === "rien") return;
  const M = mainA(a, cote);
  const s = cote === "g" ? 1 : -1;
  switch (quoi) {
    case "baguette":
      baguetteB(L, tr(M, [0, -0.06, 0.12], [0.12, 0, 0]));
      break;
    case "baguette_mordue":
      baguetteB(L, tr(M, [0, -0.02, -0.42], [0.1, 0, 0]), true);
      break;
    case "bouquet":
      bouquetB(L, tr(M, [0, -0.06, 0.24], [PI / 2, 0, 0]));
      break;
    case "tarte":
      tarteB(L, tr(M, [-s * 0.62, -0.18, 0.2], [1.8, 0, 0]));
      break;
    case "livre":
    case "page": {
      // tenu à deux mains, au milieu
      const G = tr(M, [-s * 0.42, -0.2, 0.18], [quoi === "page" ? 1.75 : 1.5, 0, 0]);
      if (quoi === "livre") {
        for (const t of [1, -1]) {
          bx(L, [t * 0.34, 0, 0], [0.66, 0.9, 0.06], "#6A2AB8", "lisse", [0, -t * 0.3, 0], G);
          bx(L, [t * 0.33, 0, -0.06], [0.6, 0.82, 0.07], "#FFF8E8", "mat", [0, -t * 0.3, 0], G);
        }
      } else {
        // le livre est retourné vers nous : la dernière page
        const Q = tr(null, pt(squeletteA(a).racine, [0, 1.18, 1.18]), [-0.16, a.ry, 0.03 * Math.sin(a.p[0])]);
        bx(L, [0, 0, -0.05], [1.36, 1.68, 0.1], "#6A2AB8", "lisse", undefined, Q);
        bx(L, [0, 0, 0.02], [1.24, 1.58, 0.08], "#FFF8E8", "mat", undefined, Q);
        pq(L, [0, 0, 0.075], [1.2, 1.56], texPage(), { M: Q });
      }
      break;
    }
    case "radio":
      bx(L, [s * 0.1, -0.3, 0.28], [0.98, 1.2, 0.04], "#1A3A5A", "lisse", [PI / 2, 0, 0], M);
      pq(L, [s * 0.1, -0.33, 0.28], [0.92, 1.14], texRadio(), { M, r: [PI / 2, 0, 0], brut: 0.95 });
      break;
    case "pinceau":
      bx(L, [0, -0.2, 0.05], [0.07, 0.6, 0.07], "#E8B45A", "lisse", undefined, M);
      bx(L, [0, -0.55, 0.05], [0.24, 0.24, 0.1], "#FF7A5A", "mat", undefined, M);
      break;
    case "archet":
      bx(L, [0.3, -0.05, 0.12], [1.5, 0.045, 0.045], "#F2E2C0", "lisse", undefined, M);
      break;
    case "violon": {
      const G = tr(M, [-0.42, 0.18, 0.1], [0, 0, 0.35]);
      bl(L, [-0.2, 0, 0], [0.56, 0.5, 0.2], "#B85A1E", "lisse", G);
      bl(L, [0.14, 0, 0], [0.46, 0.4, 0.2], "#B85A1E", "lisse", G);
      bx(L, [0.5, 0, 0.06], [0.7, 0.09, 0.08], "#2A1A12", "lisse", undefined, G);
      break;
    }
    default:
      break;
  }
}

// ------------------------------------------------------------------ Chevelures
function courts(L: ListeP, H: M4, c: string): void {
  bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], c, "mat", undefined, H);
  for (const s of [1, -1]) bx(L, [s * 0.415, 0.68, -0.12], [0.04, 0.24, 0.42], c, "mat", undefined, H);
}
function coiffureFig(L: ListeP, H: M4, k: NonNullable<Act["look"]>): void {
  if (k.coiffure !== 4) courts(L, H, k.cheveux);
  switch (k.coiffure) {
    case 1:
      bx(L, [0, 0.2, -0.42], [0.86, 0.9, 0.1], k.cheveux, "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.43, 0.3, -0.15], [0.06, 0.7, 0.5], k.cheveux, "mat", undefined, H);
      break;
    case 2:
      bl(L, [0, 1.02, -0.2], 0.46, k.cheveux, "mat", H);
      break;
    case 3:
      bx(L, [0, 0.9, 0], [0.86, 0.2, 0.86], k.acc, "mat", undefined, H);
      bx(L, [0, 0.84, 0.55], [0.8, 0.06, 0.4], k.acc, "mat", undefined, H);
      break;
    case 4:
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.6, -0.12], [0.04, 0.2, 0.42], k.cheveux, "mat", undefined, H);
      bx(L, [0, 0.55, -0.42], [0.84, 0.3, 0.06], k.cheveux, "mat", undefined, H);
      break;
    default:
      bx(L, [0, 0.9, 0.06], [0.7, 0.1, 0.6], k.cheveux, "mat", undefined, H);
  }
}

// ------------------------------------------------------------------ Le personnage
export function figure(L: ListeP, a: Act, T = 0): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauDe(a);
  const noir = (c: string, m = 0.75): string => {
    // vêtement noirci par la suie
    if (!a.suie) return c;
    const n = parseInt(c.slice(1), 16);
    const f = (v: number, s: number) => Math.round(v * (1 - m) + s * m);
    return `#${[f((n >> 16) & 255, 40), f((n >> 8) & 255, 34), f(n & 255, 32)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  switch (a.role) {
    case "margot": {
      const R = noir(C.tomate, 0.6);
      const B = noir(C.blanc, 0.7);
      membres(L, sq, B, R, noir("#FFFFFF", 0.7), peau, { avant: peau });
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.5], B, "mat", undefined, Tq);
      bx(L, [0, 0.24, 0], [0.98, 0.5, 0.55], R, "mat", undefined, Tq);
      bx(L, [0, 0.58, 0.262], [0.62, 0.42, 0.05], R, "mat", undefined, Tq);
      bx(L, [0, 0.56, 0.295], [0.34, 0.22, 0.03], noir("#C8241A", 0.6), "mat", undefined, Tq);
      for (const s of [1, -1]) {
        bx(L, [s * 0.27, 0.88, 0.262], [0.13, 0.3, 0.04], R, "mat", undefined, Tq);
        bx(L, [s * 0.27, 1.012, 0], [0.13, 0.04, 0.54], R, "mat", undefined, Tq);
        bx(L, [s * 0.27, 0.72, -0.262], [0.13, 0.6, 0.04], R, "mat", undefined, Tq);
        bl(L, [s * 0.27, 0.76, 0.3], 0.1, C.citron, "lisse", Tq);
      }
      bx(L, [0, -0.02, 0], [0.98, 0.18, 0.55], R, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      const cv = noir(C.noir);
      courts(L, H, cv);
      for (const x of [-0.26, 0, 0.26]) bx(L, [x, 0.8, 0.41], [0.24, 0.1, 0.06], cv, "mat", [0, 0, x * 0.5], H);
      // cheveux × 3 (la baguette) : une énorme boule de boucles
      const k = Math.max(0, a.tignasse ?? 0);
      if (k > 0.02)
        for (let i = 0; i < 46; i++) {
          const th = i * 2.399963;
          const u = (i + 0.5) / 46;
          const ph = u * 1.75;
          const r = (0.42 + 0.62 * k) * (0.92 + 0.16 * alea(i));
          const p: V3 = [Math.sin(ph) * Math.cos(th) * r, 0.62 + Math.cos(ph) * r * 1.05, Math.sin(ph) * Math.sin(th) * r - 0.22];
          if (p[2] > 0.2 && p[1] < 0.98) continue; // dégage le visage
          bl(L, p, 0.36 + 0.24 * k, i % 3 ? cv : "#2C262E", "mat", H);
        }
      // foulard à pois et son nœud
      const F0 = tr(H, [0, 0.55 * k, 0.12 * k], undefined, [1 + 0.34 * k, 1 + 0.1 * k, 1 + 0.3 * k]);
      const P = texPois(C.turquoise, "#FFFFFF");
      const tq = noir(C.turquoise);
      bx(L, [0, 0.88, 0], [0.92, 0.17, 0.92], tq, "mat", undefined, F0);
      if (!a.suie) {
        pq(L, [0, 0.88, 0.466], [0.92, 0.17], P, { M: F0 });
        for (const s of [1, -1]) pq(L, [s * 0.466, 0.88, 0], [0.92, 0.17], P, { M: F0, r: [0, (s * PI) / 2, 0] });
      }
      for (const s of [1, -1]) bx(L, [0.18 + s * 0.13, 1.05, 0.3], [0.13, 0.32, 0.1], tq, "mat", [0, 0, -s * 0.7], F0);
      bl(L, [0.18, 0.98, 0.32], 0.15, tq, "mat", F0);
      // boucles d'oreilles : deux POINTS
      for (const s of [1, -1]) bl(L, [s * 0.47, 0.2, 0.06], 0.2, noir(C.citron, 0.4), "lisse", H);
      if (a.canard) {
        const D = tr(H, [-0.1, 1.06, -0.05], [0, 0.6 + 0.1 * Math.sin(T * 5), 0.08 * Math.sin(T * 9)]);
        bl(L, [0, 0.1, 0], [0.5, 0.34, 0.62], "#FFD81F", "lisse", D);
        bl(L, [0, 0.38, 0.18], 0.34, "#FFD81F", "lisse", D);
        bx(L, [0, 0.35, 0.38], [0.18, 0.07, 0.14], "#FF7A1A", "lisse", undefined, D);
        for (const s of [1, -1]) bl(L, [s * 0.11, 0.43, 0.31], 0.07, "#14100E", "lisse", D);
      }
      if (a.mouillee) {
        // gouttes qui tombent et filets d'eau
        for (let i = 0; i < 16; i++) {
          const u = (T * 1.5 + alea(i)) % 1;
          const x = (alea(i + 20) - 0.5) * 1.5;
          bl(L, [a.p[0] + x, a.p[1] + 2.4 - 1.9 * u * u, a.p[2] + 0.36 + 0.2 * alea(i + 40)], [0.07, 0.13, 0.07], "#7CD0FF", "lisse");
        }
        for (const [x, y, h] of [[-0.3, 0.72, 0.24], [0.18, 0.76, 0.18], [0.33, 0.62, 0.3]]) bx(L, [x, y, 0.42], [0.05, h, 0.03], "#8FD6FF", "lisse", undefined, H);
      }
      if (a.petales) for (let i = 0; i < 9; i++) bl(L, [(alea(i) - 0.5) * 0.8, 1.0 + 0.05 * (i % 3), (alea(i + 9) - 0.5) * 0.8], [0.2, 0.06, 0.15], i % 2 ? "#FF7AA8" : "#FF4A7A", "mat", H);
      if (a.tartine) {
        const G = tr(H, [0.1, 1.05, 0], [0.12, 0.5, -0.12], 0.75);
        tarteB(L, G, 1);
      }
      break;
    }
    case "gontran": {
      const v = "#A9CDEB";
      membres(L, sq, v, "#5A6E9A", "#4A2E1C", peau, { gros: 1.16 });
      bx(L, [0, 0.52, -0.02], [1.24, 1.0, 0.78], v, "mat", undefined, Tq);
      bl(L, [0, 0.36, 0.1], [1.34, 1.12, 1.14], v, "mat", Tq);
      // tablier farineux
      bl(L, [0, 0.33, 0.17], [1.16, 1.1, 1.12], "#FFFFFF", "mat", Tq);
      bx(L, [0, 0.82, 0.4], [0.66, 0.34, 0.06], "#FFFFFF", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.27, 1.0, 0.18], [0.09, 0.07, 0.5], "#FFFFFF", "mat", [0.25, 0, 0], Tq);
      bx(L, [0, 0.3, 0.72], [0.56, 0.34, 0.08], "#FF7F66", "mat", undefined, Tq);
      bx(L, [0, 0.47, 0.73], [0.6, 0.07, 0.1], "#FFFFFF", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.52, 0.12, 0.28], [0.34, 0.09, 0.62], "#FF7F66", "mat", [0, s * 0.75, 0], Tq);
      bx(L, [0, -0.06, 0], [1.2, 0.26, 0.76], "#5A6E9A", "mat", undefined, sq.bassin);
      bx(L, [0, -0.3, 0.4], [1.02, 0.6, 0.06], "#FFFFFF", "mat", [-0.05, 0, 0], sq.bassin);
      tete(L, a, H, peau);
      bl(L, [0, -0.02, 0.1], [0.9, 0.34, 0.76], peau, "mat", H);
      courts(L, H, "#5A3418");
      // moustache en guidon, en relief
      for (const s of [1, -1]) {
        bl(L, [s * 0.14, 0.23, 0.45], [0.34, 0.15, 0.14], "#4A2A14", "mat", H);
        bl(L, [s * 0.34, 0.25, 0.45], [0.24, 0.12, 0.12], "#4A2A14", "mat", H);
        bl(L, [s * 0.46, 0.34, 0.45], [0.11, 0.2, 0.11], "#4A2A14", "mat", H);
      }
      // la toque
      const w = 0.05 * Math.sin(T * 8);
      const Q = tr(H, [0, 0.9, 0], [0, 0, w]);
      bx(L, [0, 0.12, 0], [0.9, 0.34, 0.9], "#FFFFFF", "mat", undefined, Q);
      for (let i = 0; i < 6; i++) bl(L, [0.3 * Math.cos((i / 6) * 2 * PI), 0.46, 0.3 * Math.sin((i / 6) * 2 * PI)], [0.62, 0.52, 0.62], "#FFFFFF", "mat", Q);
      bl(L, [0, 0.6, 0], [0.7, 0.5, 0.7], "#FFFFFF", "mat", Q);
      break;
    }
    case "huguette": {
      const J = noir(C.canari, 0.6);
      membres(L, sq, J, J, noir("#E0407A", 0.6), peau, { jupe: true, main: noir("#E8283C", 0.5), gant: 1.35, avant: a.suie ? peau : undefined });
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.56], J, "mat", undefined, Tq);
      bx(L, [0, -0.2, 0], [1.14, 0.62, 0.74], J, "mat", undefined, sq.bassin);
      bx(L, [0, -0.52, 0], [1.24, 0.12, 0.84], noir("#FFFFFF", 0.6), "mat", undefined, sq.bassin);
      bx(L, [0, 0.95, 0.12], [0.62, 0.1, 0.4], noir("#FFFFFF", 0.6), "mat", undefined, Tq);
      for (let i = 0; i < 5; i++) bl(L, [-0.24 + i * 0.12, 0.84 - 0.05 * (2 - Math.abs(i - 2)), 0.32], 0.11, noir("#FF6FA0", 0.5), "lisse", Tq);
      tete(L, a, H, peau);
      const cb = noir("#F4F2F8", 0.62);
      courts(L, H, cb);
      for (let i = 0; i < 12; i++) bl(L, [0.42 * Math.cos((i / 12) * 2 * PI), 0.84, 0.36 * Math.sin((i / 12) * 2 * PI) - 0.04], 0.32, cb, "mat", H);
      bl(L, [0, a.suie ? 1.2 : 1.12, -0.06], a.suie ? [0.44, 0.8, 0.44] : [0.56, 0.5, 0.56], cb, "mat", H);
      // les pointes des lunettes papillon dépassent du visage
      for (const s of [1, -1]) bx(L, [s * 0.42, 0.62, 0.415], [0.16, 0.07, 0.05], "#FF3E8A", "lisse", [0, 0, s * 0.45], H);
      break;
    }
    case "steeve": {
      const P = texHawai();
      membres(L, sq, "#12B5B0", "#FFFFFF", "#FF8A3A", peau, { avant: peau, tibia: peau, manche: P });
      bx(L, [0, 0.48, 0], [1.0, 1.04, 0.54], "#12B5B0", "mat", undefined, Tq);
      for (const [z, r] of [[0.274, 0], [-0.274, PI]]) pq(L, [0, 0.48, z], [1.0, 1.04], P, { M: Tq, r: [0, r, 0] });
      bx(L, [0, 0.86, 0.27], [0.22, 0.28, 0.03], peau, "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.18, 0.9, 0.295], [0.2, 0.2, 0.03], "#FFFFFF", "mat", [0, 0, s * 0.5], Tq);
      bx(L, [0, -0.06, 0], [0.97, 0.2, 0.53], "#FFFFFF", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      courts(L, H, "#F2C14A");
      bl(L, [0, 0.94, 0.06], [0.88, 0.36, 0.86], "#F2C14A", "mat", H);
      bl(L, [0.16, 0.98, 0.36], [0.6, 0.3, 0.34], "#FFD770", "mat", H);
      break;
    }
    case "violoniste": {
      membres(L, sq, "#2A2A44", "#2A2A44", "#14141C", peau);
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], "#2A2A44", "mat", undefined, Tq);
      bx(L, [0, 0.7, 0.268], [0.3, 0.56, 0.02], "#FFFFFF", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.1, 0.9, 0.3], [0.18, 0.13, 0.05], "#EE3322", "mat", [0, 0, s * 0.3], Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.16, 0.53], "#2A2A44", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      courts(L, H, "#1A1210");
      for (let i = 0; i < 7; i++) bl(L, [-0.36 + i * 0.12, 0.93 + 0.05 * (i % 2), 0.05 * Math.sin(i * 2)], 0.36, "#1A1210", "mat", H);
      break;
    }
    case "docteur": {
      membres(L, sq, "#FFFFFF", "#6AA8D8", "#FFFFFF", peau);
      bx(L, [0, 0.45, 0], [1.0, 1.1, 0.56], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, 0.76, 0.285], [0.3, 0.46, 0.02], "#6AA8D8", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.2, 0.7, 0.3], [0.05, 0.6, 0.05], "#3A3A48", "lisse", [0, 0, s * 0.14], Tq);
      bl(L, [0.12, 0.38, 0.32], [0.17, 0.17, 0.08], "#C8CCD8", "metal", Tq);
      bx(L, [0, -0.2, 0], [1.04, 0.46, 0.6], "#FFFFFF", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.58, -0.12], [0.05, 0.3, 0.42], "#8A8A96", "mat", undefined, H);
      bx(L, [0, 0.55, -0.42], [0.84, 0.34, 0.06], "#8A8A96", "mat", undefined, H);
      break;
    }
    default: {
      const k = a.look!;
      membres(L, sq, k.haut, k.bas, k.chauss, peau, { jupe: k.jupe });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], k.haut, "mat", undefined, Tq);
      if (k.jupe) bx(L, [0, -0.22, 0], [1.08, 0.6, 0.66], k.bas, "mat", undefined, sq.bassin);
      else bx(L, [0, -0.02, 0], [0.97, 0.16, 0.53], k.bas, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      coiffureFig(L, H, k);
      if (a.id === "nageur") {
        bl(L, [0, 1.75, 0], [1.7, 0.34, 1.5], "#FF5A7A", "lisse", sq.racine);
        for (const s of [1, -1]) bl(L, [s * 0.72, 1.78, 0], [0.4, 0.36, 0.7], "#FFFFFF", "lisse", sq.racine);
      }
    }
  }
  objet(L, a, "d", a.droite);
  objet(L, a, "g", a.gauche);
}

// ------------------------------------------------------------------ LA BULLE 3D « … » (repère : centre, face vers +z ; largeur l, hauteur 0,58 l)
export function bulleB(L: ListeP, texte: string, l: number, M: M4, queue: 1 | -1 | 0 = 1): void {
  const h = l * 0.58;
  const r = l * 0.13;
  const e = 0.24;
  const corps = (g: number, prof: number, z: number, c: string) => {
    const W = l + 2 * g;
    const Hh = h + 2 * g;
    const R = r + g;
    bx(L, [0, 0, z], [W - 2 * R, Hh, prof], c, "mat", undefined, M);
    bx(L, [0, 0, z], [W, Hh - 2 * R, prof], c, "mat", undefined, M);
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bl(L, [x * (W / 2 - R), y * (Hh / 2 - R), z], [2 * R, 2 * R, prof], c, "mat", M);
  };
  corps(0.07, e * 0.8, -0.04, "#1D1D28");
  corps(0, e, 0.04, "#FFFFFF");
  if (queue) {
    bx(L, [queue * l * 0.2, -h / 2 - 0.04, -0.04], [0.42, 0.42, e * 0.7], "#1D1D28", "mat", [0, 0, PI / 4], M);
    bx(L, [queue * l * 0.2, -h / 2 + 0.03, 0.04], [0.36, 0.36, e * 0.7], "#FFFFFF", "mat", [0, 0, PI / 4], M);
  }
  pq(L, [0, 0, 0.04 + e / 2 + 0.02], [l * 0.92, h * 0.86], texBulle(texte, (l * 0.92) / (h * 0.86)), { M, alpha: true, brut: 1 });
}
/** Point (monde) au bout de la main. */
export const bout = (a: Act, cote: "g" | "d"): V3 => pt(mainA(a, cote), [0, -0.1, 0.05]);
