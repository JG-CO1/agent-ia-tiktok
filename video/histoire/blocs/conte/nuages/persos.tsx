/**
 * « Règle n°8 » (nuages) — les personnages, en boîtes et plaques (cf. objets.tsx), ≈ 3 u de haut, visages en texture expressive (toile.ts).
 * Le narrateur (~19 ans) : CIRÉ JAUNE à capuche, cheveux châtains, jean, bottes ; la mère (~50 ans) : cheveux mi-longs grisonnants, gilet VERT, chemisier crème ;
 * le boulanger (toque, tablier, moustache), la voisine (foulard rose), les enfants (cirés pastel), la vieille dame (manteau noir, petit chapeau, chignon gris),
 * les passants (manteaux variés). Chaque habitant tient son parapluie (sauf le boulanger… et le narrateur, dont le nuage ne pleut jamais).
 */
import type { Act } from "./histoire";
import { bx, pq, seg, type Liste } from "./objets";
import { pt, squelette, tr, type M4, type V3 } from "./poses";
import { texPapier, texVisage } from "./toile";

export const C = {
  cire: "#F2C230",
  cireF: "#D29E1A",
  chatain: "#6E4426",
  jean: "#2F3E5C",
  botte: "#263246",
  peau: "#F0C6A0",
  peauM: "#E8B992",
  peauD: "#EBC3A8",
  gilet: "#5E8C61",
  giletF: "#4B7350",
  creme: "#F1E6D2",
  jupe: "#7A5A44",
  gris: "#8E847D",
  grisC: "#B9B0A9",
  blanc: "#F7F5EF",
  noir: "#232129",
};
const MANTEAUX = ["#3E6E8E", "#8E4A5A", "#5C6B4A", "#7A6A8E", "#9A6A3E", "#4A5A7A", "#6E3E3E", "#3E7A72", "#8A7A5A", "#5A4A6E", "#2E5A6A", "#7E5A7A", "#4E6E9E", "#9E5E4E", "#5E7E4E", "#6A5A8A", "#8A4E6A"];
const CHEVEUX = ["#3A2A20", "#6E4A2E", "#1E1E22", "#A9824A", "#5A3A2A", "#8A8A8A", "#2E2420"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];

function membres(L: Liste, sq: ReturnType<typeof squelette>, haut: string, bas: string, chauss: string, peau: string, fin = 1, botte = false): void {
  const l = 0.46 * fin;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [l, 0.475, l], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [l * 0.98, 0.335, l * 0.98], botte ? chauss : bas, botte ? "lisse" : "mat", undefined, g);
    bx(L, [0, -0.405, 0.04], [0.47 * fin, 0.14, 0.56], chauss, "lisse", undefined, g);
  }
  const a = 0.44 * fin;
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [a, 0.5, a], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [a * 0.98, 0.34, a * 0.98], haut, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42 * fin, 0.15, 0.42 * fin], peau, "mat", undefined, c);
  }
}

/** Cheveux courts (calotte, nuque, côtés, frange). */
function cheveux(L: Liste, H: M4, c: string, long = 0, frange = true): void {
  bx(L, [0, 0.85, -0.02], [0.9, 0.16, 0.9], c, "mat", undefined, H);
  bx(L, [0, 0.55 - long / 2, -0.43], [0.9, 0.58 + long, 0.1], c, "mat", undefined, H);
  bx(L, [0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  bx(L, [-0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  if (frange) bx(L, [0.06, 0.76, 0.42], [0.82, 0.14, 0.07], c, "mat", [0, 0, -0.06], H);
}

/** Parapluie tenu par la main droite : toile à pans (octogone en blocs), baleines, manche. `o` = ouverture 0..1. Renvoie le centre de la toile. */
export function parapluie(L: Liste, main: V3, centre: V3, c: string, o: number, ech = 1): void {
  const r = 1.22 * ech * (0.22 + 0.78 * o);
  const h = 0.42 * ech * (1 + 1.6 * (1 - o));
  const y0 = centre[1];
  seg(L, main, [centre[0], y0 + h * 0.9, centre[2]], 0.05 * ech, "#3A3036", "lisse");
  // crosse du manche
  bx(L, [main[0], main[1] - 0.12 * ech, main[2]], [0.07 * ech, 0.22 * ech, 0.07 * ech], "#5A3A2A", "lisse");
  const M = tr(null, [centre[0], y0, centre[2]], [0, 0.3, 0]);
  for (const a of [0, Math.PI / 4]) {
    bx(L, [0, 0.0, 0], [r * 1.86, 0.1 * ech, r * 0.78], c, "lisse", [0, a, 0], M);
    bx(L, [0, 0.0, 0], [r * 0.78, 0.1 * ech, r * 1.86], c, "lisse", [0, a, 0], M);
    bx(L, [0, h * 0.42, 0], [r * 1.34, 0.12 * ech, r * 0.56], c, "lisse", [0, a, 0], M);
    bx(L, [0, h * 0.42, 0], [r * 0.56, 0.12 * ech, r * 1.34], c, "lisse", [0, a, 0], M);
  }
  bx(L, [0, h * 0.78, 0], [r * 0.62, 0.14 * ech, r * 0.62], c, "lisse", undefined, M);
  bx(L, [0, h * 1.02, 0], [0.08 * ech, 0.2 * ech, 0.08 * ech], "#3A3036", "lisse", undefined, M);
  // bord : pointes des baleines
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    bx(L, [Math.cos(a) * r * 0.93, -0.06 * ech, Math.sin(a) * r * 0.93], [0.06 * ech, 0.06 * ech, 0.06 * ech], "#3A3036", "lisse", undefined, M);
  }
}
/** Hauteur de la toile du parapluie au-dessus des pieds (× échelle). */
export const H_PARA = 3.55;

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act, T = 0): void {
  const ech = a.ech ?? 1;
  const sq = squelette(a.p, a.ry, a.pose, ech, a.rx ?? 0);
  const To = sq.torse;
  const H = sq.tete;
  const v = a.v;
  let peau = C.peau;
  let haut = MANTEAUX[v % MANTEAUX.length];
  let bas = "#3A3A44";
  let chauss = "#2A2428";
  let botte = false;
  switch (a.role) {
    case "narr":
      haut = C.cire;
      bas = C.jean;
      chauss = C.botte;
      botte = true;
      break;
    case "mere":
      peau = C.peauM;
      haut = C.gilet;
      bas = C.jupe;
      chauss = "#4A3428";
      break;
    case "boulanger":
      peau = "#F2C2A0";
      haut = "#E4EAF2";
      bas = "#5A5A62";
      break;
    case "voisine":
      peau = C.peauD;
      haut = "#8CCFB4";
      bas = "#6A4C7A";
      chauss = "#5A3A4A";
      break;
    case "enfant":
      peau = PEAUX[(v * 2) % PEAUX.length];
      haut = ["#7FD3B2", "#F2A0B8", "#9FB8F0"][v % 3];
      bas = "#3E4E7A";
      chauss = ["#E0475A", "#F2B632", "#3FA7A0"][v % 3];
      botte = true;
      break;
    case "dame":
      peau = "#EFCDB4";
      haut = C.noir;
      bas = "#2E2A34";
      chauss = "#1A1A1E";
      break;
    default:
      peau = PEAUX[v % PEAUX.length];
      bas = ["#3A3A44", "#4A3E36", "#2E3A4A"][v % 3];
  }
  membres(L, sq, haut, bas, chauss, peau, 1, botte);
  // ---------------------------------------------------------------- torse, bassin
  bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], haut, "mat", undefined, To);
  const longJupe = a.role === "dame" || a.role === "mere" || a.role === "voisine" || a.role === "narr";
  bx(L, [0, longJupe ? -0.18 : -0.02, 0], [0.95, longJupe ? 0.44 : 0.12, 0.49], a.role === "narr" ? C.cire : a.role === "dame" ? C.noir : a.role === "mere" ? C.jupe : a.role === "voisine" ? "#6A4C7A" : bas, "mat", undefined, sq.bassin);
  // ---------------------------------------------------------------- tête, visage
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  const poil = a.role === "mere" ? "#6E625A" : a.role === "narr" ? "#4A2C18" : a.role === "dame" ? "#8A8480" : a.role === "boulanger" ? "#5A3A26" : undefined;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits: a.face.traits, poil, iris: a.role === "mere" || a.role === "narr" ? "#5A3A26" : undefined }), { M: H });
  switch (a.role) {
    case "narr": {
      // ciré : rabats, boutons, poches, bande réfléchissante
      bx(L, [0, 0.5, 0.236], [0.07, 0.98, 0.02], C.cireF, "mat", undefined, To);
      for (let i = 0; i < 3; i++) bx(L, [0.12, 0.25 + i * 0.25, 0.25], [0.08, 0.05, 0.03], "#3A3036", "lisse", undefined, To);
      bx(L, [0.24, -0.15, 0.25], [0.3, 0.16, 0.03], C.cireF, "mat", undefined, sq.bassin);
      bx(L, [-0.24, -0.15, 0.25], [0.3, 0.16, 0.03], C.cireF, "mat", undefined, sq.bassin);
      if (a.capuche) {
        cheveux(L, H, C.chatain, 0, true);
        bx(L, [0, 0.92, -0.06], [1.0, 0.16, 1.0], C.cire, "lisse", undefined, H);
        bx(L, [0, 0.45, -0.5], [1.0, 0.92, 0.1], C.cire, "lisse", undefined, H);
        bx(L, [0.5, 0.48, -0.06], [0.1, 0.92, 0.92], C.cire, "lisse", undefined, H);
        bx(L, [-0.5, 0.48, -0.06], [0.1, 0.92, 0.92], C.cire, "lisse", undefined, H);
        bx(L, [0, 0.9, 0.45], [1.04, 0.1, 0.12], C.cireF, "lisse", undefined, H);
        bx(L, [0.5, 0.05, 0.36], [0.12, 0.12, 0.2], C.cireF, "lisse", undefined, H);
        bx(L, [-0.5, 0.05, 0.36], [0.12, 0.12, 0.2], C.cireF, "lisse", undefined, H);
      } else {
        cheveux(L, H, C.chatain, 0.08, true);
        bx(L, [0.18, 0.96, 0.12], [0.34, 0.16, 0.3], C.chatain, "mat", [0.2, 0.3, 0.4], H);
        bx(L, [-0.16, 0.95, -0.1], [0.3, 0.14, 0.34], C.chatain, "mat", [-0.25, 0.2, -0.35], H);
        // capuche rabattue dans le dos
        bx(L, [0, 0.96, -0.34], [0.84, 0.26, 0.3], C.cire, "lisse", [-0.35, 0, 0], To);
      }
      break;
    }
    case "mere": {
      // cheveux mi-longs grisonnants (mèches plus claires), raie sur le côté
      bx(L, [0, 0.85, -0.02], [0.9, 0.16, 0.9], C.gris, "mat", undefined, H);
      bx(L, [0, 0.38, -0.44], [0.92, 0.98, 0.12], C.gris, "mat", undefined, H);
      bx(L, [0.44, 0.42, -0.08], [0.1, 0.9, 0.72], C.gris, "mat", undefined, H);
      bx(L, [-0.44, 0.42, -0.08], [0.1, 0.9, 0.72], C.gris, "mat", undefined, H);
      bx(L, [0.2, 0.78, 0.42], [0.5, 0.16, 0.08], C.gris, "mat", [0, 0, -0.25], H);
      bx(L, [0.3, 0.5, -0.47], [0.12, 0.8, 0.04], C.grisC, "mat", undefined, H);
      bx(L, [-0.47, 0.5, 0.1], [0.04, 0.6, 0.1], C.grisC, "mat", undefined, H);
      bx(L, [0.47, 0.3, 0.0], [0.04, 0.5, 0.12], C.grisC, "mat", undefined, H);
      // gilet ouvert sur le chemisier crème, boutons
      bx(L, [0, 0.55, 0.236], [0.36, 0.9, 0.02], C.creme, "mat", undefined, To);
      bx(L, [0.2, 0.55, 0.24], [0.06, 0.9, 0.03], C.giletF, "mat", undefined, To);
      bx(L, [-0.2, 0.55, 0.24], [0.06, 0.9, 0.03], C.giletF, "mat", undefined, To);
      bx(L, [0, 0.98, 0.2], [0.44, 0.08, 0.1], C.creme, "mat", undefined, To);
      break;
    }
    case "boulanger": {
      cheveux(L, H, "#5A3A26", 0, false);
      // toque
      bx(L, [0, 1.05, 0], [0.84, 0.42, 0.84], C.blanc, "mat", undefined, H);
      bx(L, [0, 1.36, 0], [1.02, 0.3, 1.02], C.blanc, "mat", undefined, H);
      bx(L, [0, 0.86, 0], [0.88, 0.06, 0.88], "#E0DCD2", "mat", undefined, H);
      // tablier blanc, rayures de chemise
      bx(L, [0, 0.36, 0.245], [0.76, 0.72, 0.03], C.blanc, "mat", undefined, To);
      bx(L, [0, -0.24, 0.255], [0.78, 0.52, 0.03], C.blanc, "mat", undefined, sq.bassin);
      for (let i = 0; i < 3; i++) bx(L, [0, 0.82 - i * 0.08, 0.236], [0.9, 0.025, 0.015], "#9FB4CE", "mat", undefined, To);
      break;
    }
    case "voisine": {
      // foulard rose noué sous le menton
      bx(L, [0, 0.9, -0.04], [0.96, 0.18, 0.96], "#E58FA6", "mat", undefined, H);
      bx(L, [0, 0.45, -0.47], [0.96, 0.9, 0.1], "#E58FA6", "mat", undefined, H);
      bx(L, [0.47, 0.5, -0.04], [0.1, 0.86, 0.86], "#E58FA6", "mat", undefined, H);
      bx(L, [-0.47, 0.5, -0.04], [0.1, 0.86, 0.86], "#E58FA6", "mat", undefined, H);
      bx(L, [0, 0.83, 0.44], [0.96, 0.1, 0.1], "#F2B4C4", "mat", undefined, H);
      bx(L, [0.06, -0.06, 0.38], [0.22, 0.16, 0.12], "#D9728E", "mat", [0, 0, 0.4], H);
      bx(L, [0, 0.62, 0.24], [0.5, 0.2, 0.02], "#A8E0CA", "mat", undefined, To);
      break;
    }
    case "enfant": {
      const cap = ["#7FD3B2", "#F2A0B8", "#9FB8F0"][v % 3];
      cheveux(L, H, CHEVEUX[(v + 3) % CHEVEUX.length], 0, true);
      bx(L, [0, 0.92, -0.06], [0.98, 0.16, 0.98], cap, "lisse", undefined, H);
      bx(L, [0, 0.5, -0.48], [0.98, 0.84, 0.1], cap, "lisse", undefined, H);
      bx(L, [0, 0.5, 0.236], [0.06, 0.96, 0.02], "#FFFFFF", "mat", undefined, To);
      break;
    }
    case "dame": {
      // chignon gris, petit chapeau cloche prune, col
      bx(L, [0, 0.84, -0.02], [0.9, 0.16, 0.9], "#C9C4C0", "mat", undefined, H);
      bx(L, [0, 0.56, -0.43], [0.9, 0.56, 0.1], "#C9C4C0", "mat", undefined, H);
      bx(L, [0.43, 0.6, -0.1], [0.08, 0.42, 0.64], "#C9C4C0", "mat", undefined, H);
      bx(L, [-0.43, 0.6, -0.1], [0.08, 0.42, 0.64], "#C9C4C0", "mat", undefined, H);
      bx(L, [0, 0.62, -0.58], [0.4, 0.36, 0.24], "#C9C4C0", "mat", undefined, H);
      bx(L, [0, 1.02, -0.02], [0.82, 0.28, 0.82], "#5A2E4A", "mat", undefined, H);
      bx(L, [0, 0.9, 0.02], [1.04, 0.06, 1.04], "#5A2E4A", "mat", undefined, H);
      bx(L, [0.3, 1.02, 0.3], [0.12, 0.12, 0.16], "#C94A6A", "mat", undefined, H);
      bx(L, [0, 0.98, 0.22], [0.6, 0.1, 0.06], "#6A5A6A", "mat", undefined, To);
      // manteau long jusqu'aux genoux
      bx(L, [0, -0.5, 0], [0.96, 0.4, 0.5], C.noir, "mat", undefined, sq.bassin);
      break;
    }
    default: {
      // passants : cheveux, parfois un bonnet ; col de manteau
      cheveux(L, H, CHEVEUX[v % CHEVEUX.length], (v % 4 === 1 ? 0.2 : 0), v % 3 !== 2);
      if (v % 5 === 3) bx(L, [0, 0.9, 0], [0.92, 0.24, 0.92], ["#C94A4A", "#4A7AC9", "#D9A23A"][v % 3], "mat", undefined, H);
      bx(L, [0, 0.98, 0.12], [0.7, 0.1, 0.28], MANTEAUX[(v + 5) % MANTEAUX.length], "mat", undefined, To);
      bx(L, [0, -0.42, 0], [0.96, 0.36, 0.5], haut, "mat", undefined, sq.bassin);
    }
  }
  // ---------------------------------------------------------------- parapluie
  if (a.para) {
    const main = pt(sq.coudeD, [0, -0.5, 0.05]);
    const tc = pt(H, [0, 0.4, 0]);
    const cy = a.p[1] + H_PARA * ech;
    parapluie(L, main, [mel(tc[0], main[0], 0.25), cy, mel(tc[2], main[2], 0.25)], a.para.c, a.para.ouvert, ech);
  }
  // ---------------------------------------------------------------- objets tenus
  switch (a.tient) {
    case "papier": {
      // papier déplié tenu à deux mains, face au lecteur ; dos crème pour les vues de face. Tenu un peu de biais (-0,62 rad dans son plan) :
      // le plan « lecture » (caméra en arrière, au-dessus et à GAUCHE de la tête) le voit alors droit
      const M = tr(To, [0, 0.66, 0.72], [-2.24, 0, Math.PI - 0.62]);
      pq(L, [0, 0, 0], [0.62, 0.41], texPapier([a.mot ?? "PARDON"], (a.mot ?? "P").length), { M, rug: 0.9 });
      bx(L, [0, 0, -0.012], [0.62, 0.41, 0.012], "#EFE6D0", "mat", undefined, M);
      break;
    }
    case "panier": {
      const M = tr(sq.coudeG, [0, -0.55, 0.1]);
      bx(L, [0, 0, 0], [0.62, 0.34, 0.46], "#9A6A3A", "mat", undefined, M);
      bx(L, [0, 0.2, 0], [0.56, 0.06, 0.4], "#F2EAD6", "mat", undefined, M);
      seg(L, pt(M, [-0.28, 0.17, 0]), pt(M, [0, 0.55, 0]), 0.05, "#7A4E2A");
      seg(L, pt(M, [0.28, 0.17, 0]), pt(M, [0, 0.55, 0]), 0.05, "#7A4E2A");
      break;
    }
    case "pince": {
      const M = tr(sq.coudeD, [0, -0.55, 0.05]);
      bx(L, [0, 0, 0], [0.05, 0.14, 0.04], "#B07A4A", "mat", undefined, M);
      break;
    }
    case "bocal": {
      const M = tr(To, [0, 0.7, 0.86]);
      bx(L, [0, 0, 0], [0.38, 0.48, 0.38], "#DCEBF2", "verre", undefined, M);
      bx(L, [0, 0.27, 0], [0.4, 0.07, 0.4], "#B08A4A", "metal", undefined, M);
      for (let i = 0; i < 3; i++) bx(L, [-0.08 + i * 0.08, -0.12 + i * 0.05, 0.02 * i], [0.14, 0.02, 0.1], "#F7F0DE", "mat", [0.3 * i, i, 0.2], M);
      break;
    }
    default:
      break;
  }
  void T;
}
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
/** Centre de la tête (monde) d'un acteur. */
export function teteDe(a: Act): V3 {
  return pt(squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).tete, [0, 0.4, 0]);
}
