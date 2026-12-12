/**
 * « Poirville » (humour) — les personnages, en boîtes et plaques (lots instanciés du monde bakoutoubo ; copie adaptée de « bourgoui »). Silhouettes
 * très lisibles et ORIGINALES : le HÉROS (sweat bleu roi à capuche, houppe noire dressée, baskets blanches) ; LE MAIRE (corps ordinaire, costume
 * prune, écharpe tricolore, cheveux gris, moustache, haut-de-forme orné d'une petite poire, broche poire : sa manie est dans ses ACCESSOIRES) ;
 * les AGENTS municipaux (uniforme vert pomme, casquette, insigne poire, sifflet) ; le BOULANGER (toque) ; le SERVEUR (gilet, nœud papillon) ;
 * douze habitants. Objets : les poires-alarmes (robots-fruits en blocs sur roulettes, yeux de dessin animé, gyrophare), les poires-musiciennes
 * de la fanfare, les poires-taxis, les scooters cubiques. Aucune marque, aucun logo, aucune figurine de jeu.
 */
import type { Act, Poire, Scooter } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, alea, repereMain, squelette, tr, type M4 } from "./poses";
import { peauRouge, texEcran, texHalo, texPancarte, texPoire, texVisage } from "./toile";

export const C = {
  sweat: "#2D5BE3",
  sweatF: "#1F43B0",
  jean: "#3A3F4A",
  peauH: "#EDC09A",
  cheveuxH: "#16161C",
  prune: "#5E2E62",
  pruneF: "#47204B",
  peauMa: "#F0C4A4",
  gris: "#C4C4CA",
  bleu: "#1F4FBF",
  rouge: "#D7262E",
  or: "#E2B33C",
  pomme: "#7CC242",
  pommeF: "#5A9A2E",
  vertF: "#2F5A22",
  poire: "#B5D334",
  poireF: "#A2C02A",
  poireO: "#C9DE4A",
  queue: "#6A4426",
  feuille: "#3FA85C",
};
const VILLAGEOIS: Array<{ peau: string; haut: string; bas: string; cheveux: string; coiffe: 0 | 1 | 2 | 3 | 4 | 5; chapeau?: string }> = [
  { peau: "#F1C8A8", haut: "#E86A4A", bas: "#5A4A6A", cheveux: "#5A3A22", coiffe: 3, chapeau: "#2A3A6A" },
  { peau: "#D9A27A", haut: "#4A8AC8", bas: "#3A3A44", cheveux: "#3A2A1E", coiffe: 1 },
  { peau: "#F4D4BC", haut: "#9A5AB8", bas: "#4A4A56", cheveux: "#C8C8C8", coiffe: 4 },
  { peau: "#B97A52", haut: "#F2D24A", bas: "#2E3A5A", cheveux: "#1E1712", coiffe: 0 },
  { peau: "#F0C09A", haut: "#E84A8A", bas: "#6A3A2A", cheveux: "#B8541E", coiffe: 1 },
  { peau: "#E8B896", haut: "#8A6A4A", bas: "#4A3A2A", cheveux: "#D8D8D8", coiffe: 5, chapeau: "#6A4A2A" },
  { peau: "#C98E62", haut: "#F08A2A", bas: "#3A3A4A", cheveux: "#2A1A12", coiffe: 0 },
  { peau: "#F2CCAE", haut: "#2A9AA8", bas: "#5A5A66", cheveux: "#E2C27A", coiffe: 1 },
  { peau: "#E9BC97", haut: "#C83A3A", bas: "#2A3A6A", cheveux: "#4A2A16", coiffe: 4 },
  { peau: "#A86A44", haut: "#F2F2EE", bas: "#3A3A3A", cheveux: "#1A1412", coiffe: 2, chapeau: "#D7262E" },
  { peau: "#F4D0B4", haut: "#5A6AC8", bas: "#4A3A5A", cheveux: "#7A4A2A", coiffe: 1 },
  { peau: "#DCA884", haut: "#E2B33C", bas: "#2A2A30", cheveux: "#2A1E16", coiffe: 0 },
];
export const peauDe = (a: Act) => (a.role === "heros" ? C.peauH : a.role === "maire" ? C.peauMa : a.role === "boulanger" ? "#E8B48E" : a.role === "agent" ? "#E2B08A" : a.role === "agent2" ? "#C98E62" : a.role === "serveur" ? "#F2D0B5" : VILLAGEOIS[(a.v ?? 0) % VILLAGEOIS.length].peau);

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, manche?: string, bas2?: string, semelle?: string): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas2 ?? bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.05], [0.48, 0.15, 0.6], chauss, "lisse", undefined, g);
    if (semelle) bx(L, [0, -0.47, 0.05], [0.5, 0.04, 0.62], semelle, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], haut, "mat", undefined, c);
    if (manche) bx(L, [0, -0.33, 0], [0.45, 0.06, 0.45], manche, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], peau, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, v: a.v, peau, face: a.face, ouv: a.ouv }), { M: H });
}
/** Coiffures : 0 courte, 1 longue, 2 casquette, 3 béret, 4 chignon, 5 chapeau. */
function cheveux(L: Liste, H: M4, col: string, coiffe: number, chapeau?: string): void {
  bx(L, [0, 0.83, -0.03], [0.86, 0.12, 0.86], col, "mat", undefined, H);
  bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], col, "mat", undefined, H);
  bx(L, [0.415, 0.66, -0.12], [0.04, 0.26, 0.42], col, "mat", undefined, H);
  bx(L, [-0.415, 0.66, -0.12], [0.04, 0.26, 0.42], col, "mat", undefined, H);
  if (coiffe === 1) {
    bx(L, [0, 0.2, -0.44], [0.86, 0.9, 0.1], col, "mat", undefined, H);
    bx(L, [0.43, 0.35, -0.1], [0.06, 0.6, 0.5], col, "mat", undefined, H);
    bx(L, [-0.43, 0.35, -0.1], [0.06, 0.6, 0.5], col, "mat", undefined, H);
    bx(L, [0, 0.79, 0.36], [0.86, 0.1, 0.12], col, "mat", undefined, H);
  }
  if (coiffe === 4) bx(L, [0, 0.95, -0.3], [0.4, 0.34, 0.38], col, "mat", [0.3, 0, 0], H);
  if (coiffe === 2 && chapeau) {
    bx(L, [0, 0.9, -0.02], [0.9, 0.2, 0.9], chapeau, "mat", undefined, H);
    bx(L, [0, 0.82, 0.55], [0.8, 0.05, 0.36], chapeau, "mat", undefined, H);
  }
  if (coiffe === 3 && chapeau) bx(L, [0.06, 0.93, 0], [0.96, 0.12, 0.96], chapeau, "mat", [0, 0, -0.12], H);
  if (coiffe === 5 && chapeau) {
    bx(L, [0, 0.86, 0], [1.12, 0.05, 1.12], chapeau, "mat", undefined, H);
    bx(L, [0, 1.04, 0], [0.76, 0.34, 0.76], chapeau, "mat", undefined, H);
    bx(L, [0, 0.92, 0], [0.78, 0.07, 0.78], "#3FA85C", "mat", undefined, H);
  }
}
/**
 * L'écharpe tricolore portée en bandoulière (épaule gauche → hanche droite), devant et derrière, franges dorées.
 * `M` : repère du torse, `zf` : profondeur de la face avant, `y0`/`y1` : bas et haut du tronc, `l` : demi-largeur.
 */
export function echarpe(L: Liste, M: M4, zf: number, y0: number, y1: number, l: number, e = 1): void {
  const dx = 2 * l * 0.86;
  const dy = y1 - y0;
  const ang = Math.atan2(dx, dy);
  const long = Math.hypot(dx, dy) * 1.05;
  const cy = (y0 + y1) / 2;
  for (const s of [1, -1]) {
    const B = tr(M, [0, cy, s * zf], [0, 0, ang * s]);
    [C.bleu, "#FFFFFF", C.rouge].forEach((c, i) => bx(L, [(i - 1) * 0.08 * e, 0, s * 0.012], [0.08 * e, long, 0.03], c, "mat", undefined, B));
  }
  const N = tr(M, [-l * 0.9, y0 + 0.02, zf + 0.02]);
  bx(L, [0, 0, 0], [0.2 * e, 0.16 * e, 0.06], C.rouge, "mat", undefined, N);
  for (let i = 0; i < 4; i++) bx(L, [(-0.075 + i * 0.05) * e, -0.15 * e, 0], [0.035 * e, 0.16 * e, 0.035], C.or, "metal", undefined, N);
}
/** Petite poire en blocs (broche, insigne, décor du chapeau) ; repère : centre ; `e` : échelle. */
export function petitePoire(L: Liste, M: M4, e = 1, corps = C.poire): void {
  bx(L, [0, -0.04 * e, 0], [0.16 * e, 0.14 * e, 0.12 * e], corps, "lisse", undefined, M);
  bx(L, [0, 0.07 * e, 0], [0.1 * e, 0.1 * e, 0.09 * e], corps, "lisse", undefined, M);
  bx(L, [0, 0.15 * e, 0], [0.025 * e, 0.07 * e, 0.025 * e], C.queue, "mat", undefined, M);
  bx(L, [0.04 * e, 0.16 * e, 0], [0.06 * e, 0.025 * e, 0.03 * e], C.feuille, "mat", [0, 0, 0.4], M);
}
/** Banane en blocs (repère : centre) ; `pelee` : la peau retombe, le fruit croqué. */
export function banane(L: Liste, M: M4, e = 1, pelee = false): void {
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const u = i / (segs - 1) - 0.5;
    const ang = u * 0.9;
    const y = u * 0.42 * e;
    const x = -0.06 * e * Math.cos(u * 2.4) + 0.03 * e;
    if (pelee && i >= 3) {
      if (i === 3) bx(L, [x, y, 0], [0.085 * e, 0.11 * e, 0.085 * e], "#F6EEC8", "mat", [0, 0, ang], M);
      continue;
    }
    bx(L, [x, y, 0], [0.11 * e, 0.12 * e, 0.11 * e], "#F2D23A", "lisse", [0, 0, ang], M);
  }
  bx(L, [0.07 * e, -0.25 * e, 0], [0.04 * e, 0.06 * e, 0.04 * e], "#5A4A2A", "mat", undefined, M);
  if (pelee) {
    // la peau ouverte en trois lanières qui retombent
    for (const [rx, rz] of [[0.0, 0.9], [0.0, -0.9], [0.9, 0]] as Array<[number, number]>) {
      const P = tr(M, [0.02 * e, 0.05 * e, 0], [rx, 0, rz]);
      bx(L, [0, -0.1 * e, 0], [0.07 * e, 0.2 * e, 0.025 * e], "#F2D23A", "lisse", undefined, P);
    }
  } else bx(L, [-0.02 * e, 0.24 * e, 0], [0.04 * e, 0.06 * e, 0.04 * e], "#7A8A2A", "mat", undefined, M);
}
/** Régime de bananes (repère : tige). */
export function regime(L: Liste, M: M4, n = 5, e = 1): void {
  bx(L, [0, 0.05 * e, 0], [0.06 * e, 0.22 * e, 0.06 * e], "#6A7A2A", "mat", undefined, M);
  for (let i = 0; i < n; i++) {
    const a = ((i - (n - 1) / 2) / n) * 1.6;
    banane(L, tr(M, [Math.sin(a) * 0.12 * e, -0.2 * e, Math.cos(a) * 0.12 * e], [0, a, 0.25]), e * 0.9);
  }
}
/** Mégaphone (repère : poignée, le pavillon vers l'avant +z). */
function megaphone(L: Liste, M: M4): void {
  bx(L, [0, -0.02, 0], [0.08, 0.2, 0.08], "#2A2A30", "lisse", undefined, M);
  const P = tr(M, [0, 0.12, 0.05], [0, 0, 0]);
  const seg: Array<[number, number, string]> = [
    [0.0, 0.14, "#F4F0E6"],
    [0.14, 0.2, "#F4F0E6"],
    [0.28, 0.27, "#D7262E"],
    [0.4, 0.34, "#F4F0E6"],
  ];
  for (const [z, w, c] of seg) bx(L, [0, 0, z], [w, w, 0.14], c, "lisse", undefined, P);
  bx(L, [0, 0, 0.48], [0.38, 0.38, 0.04], "#2A2A30", "lisse", undefined, P);
}
/** Un objet tenu dans une main. */
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"]): void {
  if (!quoi || quoi === "rien") return;
  const M = repereMain(a.p, a.ry, a.pose, cote, a.ech ?? 1, a.rx ?? 0);
  switch (quoi) {
    case "megaphone":
      megaphone(L, tr(M, [0, -0.06, 0.1], [-1.3, 0, 0]));
      break;
    case "telephone": {
      const T = tr(M, [0.02, -0.02, 0.12], [0, 0, 0]);
      bx(L, [0, 0, 0], [0.05, 0.36, 0.2], "#1A1A22", "lisse", undefined, T);
      pq(L, [-0.027, 0, 0], [0.17, 0.32], texEcran(), { M: T, r: [0, -PI / 2, 0], lum: 0.9 });
      break;
    }
    case "painchoc": {
      const P = tr(M, [0, -0.1, 0.14]);
      bx(L, [0, 0, 0], [0.32, 0.12, 0.2], "#D89040", "lisse", undefined, P);
      bx(L, [0, 0.065, 0], [0.3, 0.02, 0.18], "#B86A28", "lisse", undefined, P);
      for (const x of [-0.08, 0.08]) bx(L, [x, 0.07, 0.0], [0.04, 0.03, 0.19], "#3A1A0A", "lisse", undefined, P);
      break;
    }
    case "sifflet": {
      const S = tr(M, [0, 0.02, 0.14]);
      bx(L, [0, 0, 0], [0.08, 0.08, 0.16], "#D8DCE2", "metal", undefined, S);
      bx(L, [0, 0.03, -0.06], [0.05, 0.05, 0.06], "#D8DCE2", "metal", undefined, S);
      break;
    }
    case "banane":
      banane(L, tr(M, [0, 0.05, 0.12], [0.3, 0, -0.3]), 1.1);
      break;
    case "bananeMangee":
      banane(L, tr(M, [0.02, 0.12, 0.1], [0.2, 0, 0]), 1.05, true);
      break;
    default:
      break;
  }
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act, T = 0): void {
  const ech = a.ech ?? 1;
  const sq = squelette(a.p, a.ry, a.pose, ech, a.rx ?? 0);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauRouge(peauDe(a), a.rouge ?? 0);
  switch (a.role) {
    case "heros": {
      membres(L, sq, C.sweat, C.jean, "#F4F4F4", peau, C.sweatF, undefined, "#D7262E");
      // sweat bleu roi à capuche, poche ventrale, cordons, bande blanche aux manches
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.sweat, "mat", undefined, Tq);
      bx(L, [0, 0.3, 0.245], [0.6, 0.28, 0.03], C.sweatF, "mat", undefined, Tq);
      bx(L, [0, 0.98, -0.14], [0.86, 0.18, 0.3], C.sweatF, "mat", undefined, Tq);
      for (const x of [0.1, -0.1]) bx(L, [x, 0.8, 0.25], [0.03, 0.25, 0.03], "#FFFFFF", "mat", undefined, Tq);
      for (const b of [sq.brasG, sq.brasD]) bx(L, [0, -0.1, 0], [0.45, 0.06, 0.45], "#FFFFFF", "mat", undefined, b);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.jean, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // houppe noire dressée vers l'avant (sa signature)
      cheveux(L, H, C.cheveuxH, 0);
      bx(L, [0, 0.98, 0.12], [0.72, 0.22, 0.5], C.cheveuxH, "mat", [-0.35, 0, 0], H);
      bx(L, [0.02, 1.1, 0.24], [0.5, 0.18, 0.36], C.cheveuxH, "mat", [-0.6, 0, 0.05], H);
      bx(L, [0.0, 1.18, 0.34], [0.3, 0.12, 0.22], C.cheveuxH, "mat", [-0.85, 0, 0.1], H);
      objet(L, a, "d", a.droite);
      break;
    }
    case "maire": {
      // corps ordinaire : costume prune, chemise blanche, cravate rouge ; la manie est dans les accessoires
      membres(L, sq, C.prune, C.pruneF, "#14141A", peau, "#FFFFFF");
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.prune, "mat", undefined, Tq);
      bx(L, [0, 0.6, 0.235], [0.32, 0.82, 0.04], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0.18, 0.74, 0.262], [0.12, 0.48, 0.03], C.pruneF, "mat", [0, 0, -0.22], Tq);
      bx(L, [-0.18, 0.74, 0.262], [0.12, 0.48, 0.03], C.pruneF, "mat", [0, 0, 0.22], Tq);
      bx(L, [0, 0.86, 0.268], [0.14, 0.12, 0.03], C.rouge, "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.262], [0.1, 0.42, 0.02], C.rouge, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.pruneF, "mat", undefined, sq.bassin);
      // la broche poire au revers
      petitePoire(L, tr(Tq, [-0.3, 0.78, 0.29]), 1.2);
      echarpe(L, Tq, 0.27, 0.05, 0.95, 0.45);
      tete(L, a, H, peau);
      // cheveux gris sur les côtés et la nuque
      bx(L, [0, 0.58, -0.42], [0.84, 0.42, 0.06], C.gris, "mat", undefined, H);
      bx(L, [0.42, 0.6, -0.08], [0.06, 0.32, 0.6], C.gris, "mat", undefined, H);
      bx(L, [-0.42, 0.6, -0.08], [0.06, 0.32, 0.6], C.gris, "mat", undefined, H);
      if (a.chapeau) {
        // haut-de-forme noir, ruban vert, une petite poire piquée sur le ruban
        bx(L, [0, 0.84, 0], [1.08, 0.05, 1.08], "#18181E", "lisse", undefined, H);
        bx(L, [0, 1.17, 0], [0.74, 0.64, 0.74], "#18181E", "lisse", undefined, H);
        bx(L, [0, 0.95, 0], [0.76, 0.12, 0.76], "#3FA85C", "mat", undefined, H);
        petitePoire(L, tr(H, [0.24, 1.02, 0.39]), 1.7);
      }
      objet(L, a, "d", a.droite);
      break;
    }
    case "agent":
    case "agent2": {
      // uniforme vert pomme, ceinture noire, casquette vert foncé, insigne poire, sifflet au cordon
      membres(L, sq, C.pomme, C.vertF, "#14141A", peau, C.pommeF);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.pomme, "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.244], [0.06, 0.8, 0.02], C.pommeF, "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) bx(L, [0.09, 0.32 + i * 0.22, 0.25], [0.05, 0.05, 0.02], C.or, "metal", undefined, Tq);
      bx(L, [0, 0.06, 0], [0.97, 0.12, 0.5], "#14141A", "lisse", undefined, Tq);
      bx(L, [0, 0.06, 0.255], [0.14, 0.1, 0.02], C.or, "metal", undefined, Tq);
      // l'insigne : écusson doré, petite poire dessus
      bx(L, [0.26, 0.78, 0.25], [0.2, 0.22, 0.02], C.or, "metal", undefined, Tq);
      petitePoire(L, tr(Tq, [0.26, 0.78, 0.275]), 0.9);
      // épaulettes
      for (const x of [0.4, -0.4]) bx(L, [x, 0.99, 0], [0.18, 0.04, 0.46], C.vertF, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.vertF, "mat", undefined, sq.bassin);
      // cordon du sifflet
      bx(L, [-0.14, 0.82, 0.25], [0.02, 0.3, 0.02], "#E8E8EE", "mat", [0, 0, 0.3], Tq);
      tete(L, a, H, peau);
      if (a.role === "agent2") {
        cheveux(L, H, "#6A3A1E", 0);
        // queue de cheval
        bx(L, [0, 0.55, -0.55], [0.22, 0.5, 0.2], "#6A3A1E", "mat", [0.35, 0, 0], H);
      } else cheveux(L, H, "#3A2414", 0);
      // casquette : calot vert foncé, bandeau, visière noire, petite poire dorée
      bx(L, [0, 0.95, -0.02], [0.9, 0.24, 0.9], C.vertF, "mat", undefined, H);
      bx(L, [0, 0.86, -0.02], [0.92, 0.08, 0.92], "#14141A", "mat", undefined, H);
      bx(L, [0, 0.84, 0.56], [0.84, 0.05, 0.36], "#14141A", "lisse", [0.12, 0, 0], H);
      petitePoire(L, tr(H, [0, 0.98, 0.465]), 1.1, C.or);
      objet(L, a, "d", a.droite);
      break;
    }
    case "boulanger": {
      membres(L, sq, "#FAFAF6", "#6A6A72", "#2A2A30", peau);
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], "#FAFAF6", "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) for (const x of [0.16, -0.16]) bx(L, [x, 0.4 + i * 0.2, 0.255], [0.05, 0.05, 0.02], "#C8C8D0", "lisse", undefined, Tq);
      bx(L, [0, 0.08, 0.26], [0.8, 0.5, 0.03], "#F2EEE6", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], "#6A6A72", "mat", undefined, sq.bassin);
      bx(L, [-0.2, 0.3, 0.26], [0.2, 0.1, 0.02], "#FFFFFF", "mat", undefined, Tq);
      tete(L, a, H, peau);
      cheveux(L, H, "#3A2414", 0);
      bx(L, [0, 0.98, 0], [0.84, 0.3, 0.84], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 1.3, 0], [1.0, 0.4, 1.0], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 1.48, 0], [0.86, 0.12, 0.86], "#F4F4F4", "mat", undefined, H);
      objet(L, a, "d", a.droite);
      break;
    }
    case "serveur": {
      membres(L, sq, "#FAFAF6", "#1A1A20", "#101014", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], "#FAFAF6", "mat", undefined, Tq);
      bx(L, [0, 0.45, 0.05], [0.96, 0.9, 0.42], "#7A1E2E", "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.252], [0.26, 0.6, 0.02], "#FAFAF6", "mat", undefined, Tq);
      bx(L, [0, 0.94, 0.26], [0.26, 0.1, 0.05], "#101014", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], "#1A1A20", "mat", undefined, sq.bassin);
      bx(L, [0, -0.42, 0.27], [0.86, 0.95, 0.03], "#FFFFFF", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#141418", 0);
      bx(L, [0, 0.9, 0.05], [0.88, 0.06, 0.8], "#141418", "lisse", undefined, H);
      objet(L, a, "d", a.droite);
      break;
    }
    default: {
      const s = VILLAGEOIS[(a.v ?? 0) % VILLAGEOIS.length];
      membres(L, sq, s.haut, s.bas, "#2A2A30", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], s.haut, "mat", undefined, Tq);
      bx(L, [0, 0.96, 0.04], [0.56, 0.1, 0.44], "#F4F0E8", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], s.bas, "mat", undefined, sq.bassin);
      if (s.coiffe === 1) bx(L, [0, -0.3, 0], [1.1, 0.4, 0.66], s.bas, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, s.cheveux, s.coiffe, s.chapeau);
      objet(L, a, "d", a.droite);
    }
  }
}

// ------------------------------------------------------------------ Les poires (alarmes, taxis, musiciennes)
/** Profil de la poire : demi-largeurs des tranches (du bas vers le haut), hauteur d'une tranche. */
const PROFIL = [0.42, 0.56, 0.62, 0.62, 0.58, 0.5, 0.41, 0.35, 0.32, 0.3, 0.25];
const TRANCHE = 0.12;
/** Repère du corps d'une poire (pieds au sol). */
export function reperePoire(q: Poire): M4 {
  return tr(null, [q.p[0], q.p[1] + q.saut, q.p[2]], [q.tangage, q.ry, q.roulis], q.ech, "YXZ");
}
export function figurePoire(L: Liste, q: Poire, T: number): void {
  const R = reperePoire(q);
  const mus = q.musique;
  const y0 = mus ? 0.36 : 0.26;
  if (!mus) {
    // châssis et quatre roulettes
    bx(L, [0, 0.2, 0], [0.82, 0.08, 0.82], "#5A5E66", "metal", undefined, R);
    for (const [x, z] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]] as Array<[number, number]>) {
      const W = tr(R, [x, 0.1, z], [q.roue, 0, 0]);
      bx(L, [0, 0, 0], [0.1, 0.2, 0.2], "#1A1A20", "lisse", undefined, W);
      bx(L, [0, 0, 0], [0.11, 0.07, 0.07], "#C8CCD2", "metal", undefined, W);
    }
  } else {
    // petites jambes qui défilent au pas, chaussures rouges
    for (const s of [1, -1]) {
      const a = Math.sin(mus.phase + (s > 0 ? 0 : PI)) * 0.5;
      const J = tr(R, [s * 0.2, 0.38, 0], [a, 0, 0]);
      bx(L, [0, -0.17, 0], [0.1, 0.34, 0.1], C.pommeF, "mat", undefined, J);
      bx(L, [0, -0.34, 0.05], [0.16, 0.08, 0.24], "#D7262E", "lisse", undefined, J);
    }
  }
  // le corps en tranches (carré + carré tourné de 45°, un peu plus petit : la face avant reste plane pour le visage)
  PROFIL.forEach((r, i) => {
    const y = y0 + TRANCHE / 2 + i * TRANCHE;
    const c = i % 2 ? C.poire : C.poireF;
    bx(L, [0, y, 0], [2 * r, TRANCHE * 1.02, 2 * r * 0.9], c, "lisse", undefined, R);
    bx(L, [0, y, 0], [1.36 * r, TRANCHE * 1.02, 1.36 * r], i % 3 === 1 ? C.poireO : c, "lisse", [0, PI / 4, 0], R);
  });
  const haut = y0 + PROFIL.length * TRANCHE;
  // reflet
  bx(L, [-0.34, y0 + 0.42, 0.5], [0.1, 0.24, 0.04], "#E8F28A", "lisse", [0, 0, 0.2], R);
  // visage (plaque transparente sur la face avant)
  const zf = 0.62 * 0.9 + 0.012;
  pq(L, [0, y0 + 0.55, zf], [0.92, 0.69], texPoire(q.yeux, q.regard, q.ouv, !!mus), { M: R, alpha: true, rug: 0.5 });
  // la queue et la feuille (un peu en arrière)
  bx(L, [0.02, haut + 0.1, -0.12], [0.07, 0.22, 0.07], C.queue, "mat", [0.15, 0, -0.1], R);
  bx(L, [0.16, haut + 0.16, -0.14], [0.22, 0.04, 0.12], C.feuille, "mat", [0, 0.3, -0.45 + 0.08 * Math.sin(T * 3 + q.p[0])], R);
  if (q.taxi) {
    // petit panneau TAXI sur le front (le passager s'assied derrière)
    const P = tr(R, [0, haut - 0.12, 0.3], [0, 0, 0]);
    bx(L, [0, 0.12, 0], [0.5, 0.22, 0.14], "#FFD21F", "lisse", undefined, P);
    pq(L, [0, 0.12, 0.072], [0.46, 0.19], texPancarte("TAXI", "#FFD21F", "#1A1A22", 256, 104), { M: P, rug: 0.5 });
    pq(L, [0, 0.12, -0.072], [0.46, 0.19], texPancarte("TAXI", "#FFD21F", "#1A1A22", 256, 104), { M: P, rug: 0.5, r: [0, PI, 0] });
  } else if (mus) {
    // képi de fanfare (rouge, galon doré, plumet)
    bx(L, [0, haut + 0.02, 0.02], [0.5, 0.26, 0.5], "#D7262E", "lisse", undefined, R);
    bx(L, [0, haut - 0.08, 0.02], [0.52, 0.06, 0.52], C.or, "metal", undefined, R);
    bx(L, [0, haut - 0.1, 0.28], [0.44, 0.04, 0.2], "#14141A", "lisse", undefined, R);
    bx(L, [0, haut + 0.26, 0.02], [0.08, 0.24, 0.08], "#FFFFFF", "mat", [0.2 * Math.sin(T * 6), 0, 0], R);
    instrument(L, R, mus.instr, mus.phase, y0);
  } else if (q.gyro > 0) {
    // le gyrophare : socle, dôme rouge qui clignote (plus vite et plus fort avec le niveau), miroir qui tourne, halo
    const n = q.gyro;
    const vit = 6 + 2.5 * n;
    const on = 0.5 + 0.5 * Math.sin(T * vit * 2 + q.p[0] * 3);
    const G = tr(R, [0, haut + 0.02, 0.08]);
    bx(L, [0, 0.03, 0], [0.34, 0.07, 0.34], "#2A2A30", "lisse", undefined, G);
    const e = 1 + 0.12 * Math.min(n, 3);
    bx(L, [0, 0.17, 0], [0.24 * e, 0.22 * e, 0.24 * e], "#FF2A2A", "lum", undefined, G, 0.7 + 2.6 * on);
    bx(L, [0, 0.29 * e, 0], [0.14, 0.04, 0.14], "#FF5A5A", "lum", undefined, G, 0.8 + 2 * on);
    const M = tr(G, [0, 0.17, 0], [0, T * vit, 0]);
    bx(L, [0, 0, 0.0], [0.05, 0.12, 0.27 * e], "#FFF2F2", "lum", undefined, M, 1.2 + 1.6 * on);
    const halo = (0.55 + 0.25 * Math.min(n, 4)) * (0.35 + 0.65 * on);
    for (const a of [0, PI / 2]) pq(L, [0, 0.17, 0], [halo, halo], texHalo("#FF3030"), { M: tr(G, [0, 0, 0], [0, a + T * vit * 0.5, 0]), brut: 1.3, alpha: true });
  }
}
/** Instrument d'une poire-musicienne (avec ses petits bras). */
function instrument(L: Liste, R: M4, quoi: NonNullable<Poire["musique"]>["instr"], ph: number, y0: number): void {
  const bat = Math.max(0, Math.sin(ph * 2));
  const bras = (x: number, y: number, z: number, rx: number) => bx(L, [x, y, z], [0.07, 0.07, 0.38], C.pommeF, "mat", [rx, 0, 0], R);
  const OR = C.or;
  switch (quoi) {
    case "tambour":
    case "caisse": {
      const g = quoi === "caisse";
      const w = g ? 0.62 : 0.42;
      const P = tr(R, [0, y0 + (g ? 0.55 : 0.42), 0.72], g ? [0, 0, PI / 2] : [0, 0, 0]);
      bx(L, [0, 0, 0], [w, g ? 0.3 : 0.24, w], "#F4F0E6", "lisse", undefined, P);
      bx(L, [0, 0, 0], [w + 0.03, g ? 0.06 : 0.05, w + 0.03], "#D7262E", "lisse", undefined, P);
      for (const s of [1, -1]) {
        bras(s * 0.36, y0 + 0.62 + 0.08 * bat * (s > 0 ? 1 : 0), 0.62, -0.5 - 0.3 * bat);
        bx(L, [s * 0.18, y0 + 0.72 + 0.12 * (s > 0 ? bat : 1 - bat), 0.78], [0.04, 0.04, 0.32], "#E8D8B0", "lisse", [0.7, 0, 0], R);
      }
      break;
    }
    case "trompette": {
      const P = tr(R, [0.05, y0 + 1.0, 0.72], [-0.15 - 0.1 * bat, 0, 0]);
      bx(L, [0, 0, 0], [0.07, 0.07, 0.5], OR, "metal", undefined, P);
      bx(L, [0, 0, 0.3], [0.22, 0.22, 0.08], OR, "metal", undefined, P);
      bx(L, [0, 0.07, 0.05], [0.12, 0.08, 0.14], OR, "metal", undefined, P);
      bras(0.32, y0 + 0.92, 0.56, -0.3);
      bras(-0.32, y0 + 0.92, 0.56, -0.3);
      break;
    }
    case "trombone": {
      const P = tr(R, [-0.05, y0 + 0.95, 0.75], [-0.1, 0, 0]);
      bx(L, [0, 0, 0.1], [0.06, 0.06, 0.7], OR, "metal", undefined, P);
      bx(L, [0, -0.12, 0.25 + 0.12 * bat], [0.06, 0.06, 0.6], OR, "metal", undefined, P);
      bx(L, [0, 0, 0.5], [0.24, 0.24, 0.08], OR, "metal", undefined, P);
      bras(0.32, y0 + 0.88, 0.56, -0.3);
      bras(-0.32, y0 + 0.84, 0.6 + 0.1 * bat, -0.25);
      break;
    }
    case "cymbales": {
      const o = 0.12 + 0.18 * (1 - bat);
      for (const s of [1, -1]) {
        bx(L, [s * o, y0 + 0.85, 0.74], [0.04, 0.42, 0.42], OR, "metal", [0, 0, s * 0.15], R);
        bras(s * (o + 0.2), y0 + 0.85, 0.58, -0.2);
      }
      break;
    }
  }
}
/** Scooter cubique de la police municipale (repère : sol), gyrophares bleu et rouge. */
export function figureScooter(L: Liste, s: Scooter, T: number): void {
  const R = tr(null, s.p, [0, s.ry, s.roulis], 1, "YXZ");
  for (const z of [0.62, -0.58]) {
    const W = tr(R, [0, 0.24, z], [s.roue, 0, 0]);
    bx(L, [0, 0, 0], [0.16, 0.48, 0.48], "#1A1A20", "lisse", undefined, W);
    bx(L, [0, 0, 0], [0.17, 0.2, 0.2], "#C8CCD2", "metal", undefined, W);
  }
  bx(L, [0, 0.48, -0.05], [0.56, 0.24, 1.2], "#F4F4F0", "lisse", undefined, R);
  bx(L, [0, 0.48, -0.05], [0.58, 0.08, 1.22], C.pomme, "lisse", undefined, R);
  bx(L, [0, 0.66, -0.3], [0.52, 0.1, 0.72], "#1A1A20", "lisse", undefined, R);
  bx(L, [0, 0.85, 0.55], [0.5, 0.7, 0.22], "#F4F4F0", "lisse", [-0.25, 0, 0], R);
  bx(L, [0, 0.85, 0.56], [0.52, 0.12, 0.24], C.pomme, "lisse", [-0.25, 0, 0], R);
  bx(L, [0, 1.24, 0.44], [0.78, 0.07, 0.07], "#2A2A30", "metal", undefined, R);
  bx(L, [0, 1.12, 0.69], [0.22, 0.14, 0.06], "#FFF6C8", "lum", undefined, R, 1.6);
  // petite poire dorée sur le tablier
  petitePoire(L, tr(R, [0, 0.72, 0.7]), 1.3, C.or);
  // gyrophares
  const on = 0.5 + 0.5 * Math.sin(T * 16 + s.p[0]);
  bx(L, [0.14, 1.42, 0.4], [0.14, 0.14, 0.14], "#2A6AFF", "lum", undefined, R, 0.6 + 2.4 * on);
  bx(L, [-0.14, 1.42, 0.4], [0.14, 0.14, 0.14], "#FF2A2A", "lum", undefined, R, 0.6 + 2.4 * (1 - on));
  bx(L, [0, 1.34, 0.4], [0.4, 0.04, 0.1], "#2A2A30", "metal", undefined, R);
  void alea;
}
