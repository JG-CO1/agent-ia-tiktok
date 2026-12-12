/**
 * « Bourg-les-Oui » (humour) — les personnages, en boîtes et plaques (lots instanciés du monde bakoutoubo). Silhouettes très lisibles :
 * MALO (sweat moutarde, jean, mèche rebelle) et ce qu'il porte (gâteau de mariage à trois étages, sac de croissants, baguette sous le bras,
 * tour de quarante tomes sanglée dans le dos, costume de radis géant) ; LE MAIRE (costume bleu nuit, écharpe tricolore à franges dorées,
 * crâne dégarni, moustache grise) ; le BOULANGER (toque, veste blanche) ; la LIBRAIRE (chignon gris, gilet vert, collier) ; le SERVEUR
 * (gilet noir, nœud papillon, tablier, plateau) ; la FILLETTE (robe rose, couettes) ; la CHÈVRE (blocs, petites cornes, clochette, grands yeux) ;
 * douze habitants. Aucune marque, aucun logo, aucune figurine de jeu.
 */
import type { Act, Chevre } from "./histoire";
import { EP_TOME, NB_TOMES } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, alea, main, repereMain, squelette, tr, type M4, type V3 } from "./poses";
import { peauRouge, texChevre, texVisage } from "./toile";

export const C = {
  sweat: "#F2B632",
  sweatF: "#D99A1A",
  jean: "#3E5C8A",
  peauM: "#EDC09A",
  cheveuxM: "#5A3A22",
  nuit: "#22305A",
  nuitF: "#1A2547",
  peauMa: "#F0C4A4",
  gris: "#B8B8BC",
  bleu: "#1F4FBF",
  rouge: "#D7262E",
  or: "#E2B33C",
  radis: "#E0245E",
  radisF: "#C21A4E",
  feuille: "#3FA85C",
  feuilleF: "#2E8B4A",
};
const VILLAGEOIS: Array<{ peau: string; haut: string; bas: string; cheveux: string; coiffe: 0 | 1 | 2 | 3 | 4 | 5; chapeau?: string }> = [
  { peau: "#F1C8A8", haut: "#E86A4A", bas: "#5A4A6A", cheveux: "#5A3A22", coiffe: 1 },
  { peau: "#D9A27A", haut: "#4A8AC8", bas: "#3A3A44", cheveux: "#3A2A1E", coiffe: 3, chapeau: "#2A2A34" },
  { peau: "#F4D4BC", haut: "#9A5AB8", bas: "#4A4A56", cheveux: "#C8C8C8", coiffe: 4 },
  { peau: "#B97A52", haut: "#3FA86A", bas: "#2E3A5A", cheveux: "#1E1712", coiffe: 0 },
  { peau: "#F0C09A", haut: "#F2D24A", bas: "#6A3A2A", cheveux: "#B8541E", coiffe: 1 },
  { peau: "#E8B896", haut: "#8A6A4A", bas: "#4A3A2A", cheveux: "#D8D8D8", coiffe: 5, chapeau: "#6A4A2A" },
  { peau: "#C98E62", haut: "#E84A8A", bas: "#3A3A4A", cheveux: "#2A1A12", coiffe: 1 },
  { peau: "#F2CCAE", haut: "#2A9AA8", bas: "#5A5A66", cheveux: "#E2C27A", coiffe: 0 },
  { peau: "#E9BC97", haut: "#F08A2A", bas: "#2A3A6A", cheveux: "#4A2A16", coiffe: 4 },
  { peau: "#A86A44", haut: "#C83A3A", bas: "#3A3A3A", cheveux: "#1A1412", coiffe: 2, chapeau: "#3A6AB8" },
  { peau: "#F4D0B4", haut: "#7AB84A", bas: "#4A3A5A", cheveux: "#7A4A2A", coiffe: 1 },
  { peau: "#DCA884", haut: "#5A6AC8", bas: "#2A2A30", cheveux: "#2A1E16", coiffe: 0 },
];
export const peauDe = (a: Act) => (a.role === "malo" ? C.peauM : a.role === "maire" ? C.peauMa : a.role === "boulanger" ? "#E8B48E" : a.role === "libraire" ? "#F2D0B5" : a.role === "serveur" ? "#E2B08A" : a.role === "fillette" ? "#F4CDB0" : VILLAGEOIS[(a.v ?? 0) % VILLAGEOIS.length].peau);

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, manche?: string, bas2?: string): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas2 ?? bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.05], [0.48, 0.15, 0.6], chauss, "lisse", undefined, g);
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
    bx(L, [0, 0.92, 0], [0.78, 0.07, 0.78], "#C8202A", "mat", undefined, H);
  }
}
/**
 * L'écharpe tricolore portée en bandoulière (épaule gauche → hanche droite), devant et derrière, franges dorées.
 * `M` : repère du torse (ou du costume), `zf` : profondeur de la face avant, `y0`/`y1` : bas et haut du tronc, `l` : demi-largeur.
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
  // nœud et franges dorées sur la hanche droite
  const N = tr(M, [-l * 0.9, y0 + 0.02, zf + 0.02]);
  bx(L, [0, 0, 0], [0.2 * e, 0.16 * e, 0.06], C.rouge, "mat", undefined, N);
  for (let i = 0; i < 4; i++) bx(L, [(-0.075 + i * 0.05) * e, -0.15 * e, 0], [0.035 * e, 0.16 * e, 0.035], C.or, "metal", undefined, N);
}
/** Le gâteau de mariage à trois étages (repère : centre du dessous). */
export function gateau(L: Liste, M: M4, ecrase = 0): void {
  const h = 1 - 0.75 * ecrase;
  const etages: Array<[number, number]> = [
    [0.72, 0.2],
    [0.54, 0.18],
    [0.38, 0.16],
  ];
  let y = 0;
  bx(L, [0, 0.015, 0], [0.84, 0.03, 0.84], "#E8E8EE", "metal", undefined, M);
  etages.forEach(([w, hh], i) => {
    const ht = hh * h;
    const x = ecrase * (i - 1) * 0.25;
    bx(L, [x, y + 0.03 + ht / 2, 0], [w, ht, w], "#FFF8F0", "lisse", undefined, M);
    bx(L, [x, y + 0.03 + ht - 0.015, 0], [w + 0.04, 0.04, w + 0.04], "#F7B8CC", "lisse", undefined, M);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * PI * 2 + i;
      bx(L, [x + Math.sin(a) * (w / 2 + 0.01), y + 0.03 + ht * 0.45, Math.cos(a) * (w / 2 + 0.01)], [0.07, 0.07, 0.07], "#F06A9A", "lisse", undefined, M);
    }
    y += ht;
  });
  if (ecrase < 0.5) {
    // les deux petits mariés sur le dessus
    bx(L, [-0.06, y + 0.12, 0], [0.07, 0.16, 0.07], "#1A1A22", "mat", undefined, M);
    bx(L, [0.06, y + 0.12, 0], [0.08, 0.16, 0.08], "#FFFFFF", "mat", undefined, M);
    bx(L, [-0.06, y + 0.23, 0], [0.06, 0.06, 0.06], "#EDC09A", "mat", undefined, M);
    bx(L, [0.06, y + 0.23, 0], [0.06, 0.06, 0.06], "#F0C9A8", "mat", undefined, M);
  } else {
    // la crème étalée autour
    for (let i = 0; i < 7; i++) bx(L, [Math.sin(i * 2.4) * 0.55, 0.02, Math.cos(i * 2.4) * 0.5], [0.22, 0.04, 0.16], i % 2 ? "#FFF8F0" : "#F7B8CC", "lisse", [0, i, 0], M);
  }
}
/** Une pile de tomes (repère : centre du dessous), `n` tomes, balancement `bal` (rad). */
export const COUL_TOMES = ["#2A4A8A", "#8A2A2A", "#2A6A4A", "#5A3A7A"];
export function pileTomes(L: Liste, M: M4, n = NB_TOMES, bal = 0): void {
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const B = tr(M, [Math.sin(bal) * k * k * 1.6 + (alea(i) - 0.5) * 0.05, i * EP_TOME + EP_TOME / 2, 0], [0, (alea(i * 3.1) - 0.5) * 0.18, bal * k * 1.4]);
    bx(L, [0, 0, 0], [0.62, EP_TOME * 0.96, 0.44], COUL_TOMES[i % 4], "mat", undefined, B);
    bx(L, [0.012, 0, 0.012], [0.6, EP_TOME * 0.7, 0.43], "#F4EEDC", "mat", undefined, B);
  }
}
/** Baguette (repère : centre). */
export function baguette(L: Liste, M: M4, l = 1.1): void {
  bx(L, [0, 0, 0], [0.13, l, 0.13], "#D9A050", "lisse", undefined, M);
  for (let i = 0; i < 4; i++) bx(L, [0, -l * 0.3 + i * l * 0.2, 0.06], [0.1, 0.06, 0.03], "#F2D08A", "mat", [0.5, 0, 0], M);
}
/** Croissant (repère : centre). */
export function croissant(L: Liste, M: M4, e = 1): void {
  bx(L, [0, 0, 0], [0.22 * e, 0.12 * e, 0.14 * e], "#E0A040", "lisse", undefined, M);
  bx(L, [0.15 * e, -0.03 * e, 0.04 * e], [0.13 * e, 0.09 * e, 0.1 * e], "#D08A30", "lisse", [0, 0.5, 0], M);
  bx(L, [-0.15 * e, -0.03 * e, 0.04 * e], [0.13 * e, 0.09 * e, 0.1 * e], "#D08A30", "lisse", [0, -0.5, 0], M);
}
/** Sac en papier de croissants (repère : poignée). */
function sac(L: Liste, M: M4, n: number): void {
  bx(L, [0, -0.32, 0], [0.4, 0.46, 0.26], "#E8D2A8", "mat", undefined, M);
  bx(L, [0, -0.08, 0], [0.42, 0.04, 0.28], "#D2B888", "mat", undefined, M);
  for (let i = 0; i < n + 1; i++) croissant(L, tr(M, [-0.08 + i * 0.1, -0.06 + 0.04 * i, 0.02 * i], [0.6, 0.3 * i, 0.4]), 0.9);
}

/** Le costume de radis géant (repère : bassin), `morsures` 0..4. */
function costumeRadis(L: Liste, B: M4, morsures: number): void {
  const rayons = [0.42, 0.62, 0.74, 0.8, 0.8, 0.76, 0.66, 0.5];
  rayons.forEach((r, i) => {
    const y = -0.5 + i * 0.2;
    const c = i % 2 ? C.radis : C.radisF;
    bx(L, [0, y, 0.04], [2 * r, 0.21, 1.7 * r], c, "lisse", undefined, B);
    bx(L, [0, y, 0.04], [1.62 * r, 0.21, 1.62 * r], c, "lisse", [0, PI / 4, 0], B);
  });
  // reflet, racine blanche
  bx(L, [0.32, 0.65, 0.62], [0.18, 0.3, 0.04], "#FF7AA2", "lisse", [0, 0, -0.3], B);
  bx(L, [0, -0.66, 0.0], [0.28, 0.14, 0.28], "#F4EEE8", "lisse", undefined, B);
  bx(L, [0.02, -0.78, -0.02], [0.16, 0.14, 0.16], "#F4EEE8", "lisse", undefined, B);
  bx(L, [0.04, -0.88, -0.04], [0.07, 0.1, 0.07], "#F4EEE8", "lisse", undefined, B);
  // morsures de la chèvre : chair blanche apparente, bord dentelé
  // (côté gauche de l'image, face caméra : là où la chèvre broute)
  const bouts: Array<[V3, number]> = [
    [[-0.44, -0.32, 0.58], -0.3],
    [[-0.2, -0.42, 0.66], 0.2],
    [[-0.6, -0.12, 0.5], -0.6],
    [[-0.34, -0.5, 0.42], -0.1],
  ];
  for (let i = 0; i < Math.min(4, morsures); i++) {
    const [p, r] = bouts[i];
    bx(L, p, [0.26, 0.2, 0.08], "#FBF4EE", "mat", [0, -0.5, r], B);
    for (let k = 0; k < 3; k++) bx(L, [p[0] - 0.09 + k * 0.09, p[1] + 0.11, p[2] + 0.01], [0.07, 0.05, 0.08], C.radisF, "lisse", [0, -0.5, r], B);
  }
}
/** Les feuilles du radis, en couronne sur la tête. */
function feuilles(L: Liste, H: M4, morsures: number, T: number): void {
  bx(L, [0, 0.84, 0], [0.86, 0.1, 0.86], C.feuilleF, "mat", undefined, H);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = -0.7 + (i / (n - 1)) * 1.4;
    const l = 0.75 + 0.15 * (i % 2);
    const w = Math.sin(T * 2.4 + i) * 0.05;
    const M = tr(H, [a * 0.25, 0.88, (i % 2 ? -0.1 : 0.08)], [0.1 * (i % 2 ? -1 : 1), 0, -a * 0.8 + w]);
    bx(L, [0, l / 2, 0], [0.07, l, 0.05], C.feuilleF, "mat", undefined, M);
    bx(L, [0, l * 0.62, 0], [0.26, l * 0.6, 0.04], i % 2 ? C.feuille : "#4CC06A", "mat", undefined, M);
  }
  void morsures;
}

/** Repère au milieu des deux mains (pour le gâteau porté à deux mains). */
function entreMains(a: Act): M4 {
  const g = main(a.p, a.ry, a.pose, "g", a.ech ?? 1, a.rx ?? 0);
  const d = main(a.p, a.ry, a.pose, "d", a.ech ?? 1, a.rx ?? 0);
  return tr(null, [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 - 0.05, (g[2] + d[2]) / 2], [0, a.ry, (a.pose.roulis ?? 0) * 0.5]);
}
/** Un objet tenu dans une main. */
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"]): void {
  if (!quoi || quoi === "rien") return;
  const M = repereMain(a.p, a.ry, a.pose, cote, a.ech ?? 1, a.rx ?? 0);
  switch (quoi) {
    case "baguette":
      baguette(L, tr(M, [0, -0.1, 0.12], [0.9, 0, 0]), 1.2);
      break;
    case "croissant":
      croissant(L, tr(M, [0, -0.12, 0.12]), 1.4);
      break;
    case "croissants":
      croissant(L, tr(M, [-0.12, -0.12, 0.12]), 1.4);
      croissant(L, tr(M, [0.16, -0.14, 0.14], [0, 0.4, 0]), 1.4);
      break;
    case "verre": {
      const V = tr(M, [0, -0.08, 0.1]);
      bx(L, [0, 0.1, 0], [0.16, 0.26, 0.16], "#DCEFF8", "lisse", undefined, V);
      bx(L, [0, 0.06, 0], [0.13, 0.16, 0.13], "#F2A23A", "lisse", undefined, V);
      bx(L, [0, 0.19, 0], [0.14, 0.04, 0.14], "#FFFFFF", "mat", undefined, V);
      break;
    }
    case "plateau": {
      const P = tr(M, [0, -0.02, 0.12], [0, 0, 0]);
      bx(L, [0, 0, 0.1], [0.7, 0.04, 0.6], "#C8CCD2", "metal", undefined, P);
      for (let i = 0; i < 3; i++) {
        bx(L, [-0.18 + i * 0.18, 0.15, 0.1 + (i % 2) * 0.1], [0.13, 0.26, 0.13], "#DCEFF8", "lisse", undefined, P);
        bx(L, [-0.18 + i * 0.18, 0.11, 0.1 + (i % 2) * 0.1], [0.11, 0.16, 0.11], i === 1 ? "#5A2A14" : "#F2A23A", "lisse", undefined, P);
      }
      break;
    }
    case "tampon": {
      const S = tr(M, [0, -0.08, 0.06]);
      bx(L, [0, 0.02, 0], [0.12, 0.2, 0.12], "#7A4A24", "lisse", undefined, S);
      bx(L, [0, -0.12, 0], [0.26, 0.1, 0.18], "#2A2A30", "lisse", undefined, S);
      bx(L, [0, -0.18, 0], [0.24, 0.03, 0.16], C.rouge, "mat", undefined, S);
      break;
    }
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
    case "malo": {
      const inv = a.inv;
      const cost = !!inv?.costume;
      membres(L, sq, cost ? C.radis : C.sweat, cost ? "#F4F0EC" : C.jean, cost ? C.feuilleF : "#F4F4F4", peau, cost ? C.radisF : C.sweatF);
      if (!cost) {
        // sweat moutarde à capuche, poche ventrale, cordons
        bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.sweat, "mat", undefined, Tq);
        bx(L, [0, 0.3, 0.245], [0.6, 0.28, 0.03], C.sweatF, "mat", undefined, Tq);
        bx(L, [0, 0.98, -0.12], [0.86, 0.16, 0.3], C.sweatF, "mat", undefined, Tq);
        for (const x of [0.1, -0.1]) bx(L, [x, 0.8, 0.25], [0.03, 0.25, 0.03], "#FFFFFF", "mat", undefined, Tq);
        bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.jean, "mat", undefined, sq.bassin);
      } else {
        costumeRadis(L, sq.bassin, inv?.morsures ?? 0);
      }
      tete(L, a, H, peau);
      // cheveux bruns, mèche rebelle
      cheveux(L, H, C.cheveuxM, 0);
      bx(L, [0.1, 0.98, 0.1], [0.1, 0.26, 0.08], C.cheveuxM, "mat", [0.3, 0, -0.5], H);
      bx(L, [-0.05, 0.98, 0.0], [0.1, 0.22, 0.08], C.cheveuxM, "mat", [0.2, 0, 0.6], H);
      if (cost) feuilles(L, H, inv?.morsures ?? 0, T);
      if (a.echarpe) {
        if (cost) echarpe(L, sq.bassin, 0.68, 0.15, 1.0, 0.62, 1.2);
        else echarpe(L, Tq, 0.255, 0.05, 0.95, 0.44);
      }
      if (inv) {
        if (inv.gateau) gateau(L, entreMains(a));
        if (inv.livres) {
          // la tour de quarante tomes sanglée dans le dos
          const zb = cost ? -0.78 : -0.5;
          const B = tr(Tq, [0, 0.05, zb], [0, 0, 0]);
          pileTomes(L, B, NB_TOMES, inv.balance * 0.06 * Math.sin(T * 3.1 + 0.6));
          for (const x of [0.28, -0.28]) bx(L, [x, 0.55, cost ? 0.05 : 0.0], [0.08, 1.05, cost ? 1.62 : 1.04], "#6A4426", "mat", undefined, Tq);
        }
        if (inv.baguette) baguette(L, tr(Tq, [cost ? 0.84 : 0.55, 0.55, 0.18], [0.35, 0, 1.15]), 1.15);
        // en costume (jour 5), le sac de croissants pend aux sangles de la tour de tomes : devant, il masquait la chèvre qui broute
        if (inv.sac > 0) sac(L, cost ? tr(Tq, [-0.5, 0.1, -0.62], [0, PI / 2, 0]) : tr(repereMain(a.p, a.ry, a.pose, "d", ech, a.rx ?? 0), [0, -0.05, 0.05]), inv.sac);
      }
      objet(L, a, "d", a.droite);
      break;
    }
    case "maire": {
      membres(L, sq, C.nuit, C.nuitF, "#14141A", peau, "#FFFFFF");
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], C.nuit, "mat", undefined, Tq);
      bx(L, [0, 0.6, 0.235], [0.34, 0.82, 0.04], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0.18, 0.74, 0.262], [0.12, 0.48, 0.03], C.nuitF, "mat", [0, 0, -0.22], Tq);
      bx(L, [-0.18, 0.74, 0.262], [0.12, 0.48, 0.03], C.nuitF, "mat", [0, 0, 0.22], Tq);
      bx(L, [0, 0.86, 0.268], [0.14, 0.12, 0.03], C.rouge, "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.262], [0.1, 0.42, 0.02], C.rouge, "mat", undefined, Tq);
      bx(L, [-0.3, 0.72, 0.27], [0.1, 0.1, 0.02], "#2E8B4A", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], C.nuitF, "mat", undefined, sq.bassin);
      // léger embonpoint
      bx(L, [0, 0.32, 0.18], [0.86, 0.5, 0.2], C.nuit, "mat", undefined, Tq);
      if (a.echarpe) echarpe(L, Tq, 0.3, 0.05, 0.95, 0.46);
      tete(L, a, H, peau);
      // crâne dégarni, couronne de cheveux gris
      bx(L, [0, 0.58, -0.42], [0.84, 0.42, 0.06], C.gris, "mat", undefined, H);
      bx(L, [0.42, 0.6, -0.08], [0.06, 0.3, 0.6], C.gris, "mat", undefined, H);
      bx(L, [-0.42, 0.6, -0.08], [0.06, 0.3, 0.6], C.gris, "mat", undefined, H);
      if (a.droite === "echarpe") {
        // l'écharpe tendue entre les deux mains
        const g = main(a.p, a.ry, a.pose, "g", ech);
        const d = main(a.p, a.ry, a.pose, "d", ech);
        const l = Math.hypot(g[0] - d[0], g[2] - d[2]) + 0.1;
        const M = tr(null, [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 - 0.12, (g[2] + d[2]) / 2], [0, a.ry, 0]);
        [C.bleu, "#FFFFFF", C.rouge].forEach((c, i) => bx(L, [0, 0.08 - i * 0.08, 0.06], [l, 0.08, 0.03], c, "mat", undefined, M));
        for (let i = 0; i < 4; i++) bx(L, [-l / 2 + 0.05 + i * 0.05, -0.22, 0.06], [0.035, 0.18, 0.035], C.or, "metal", undefined, M);
      }
      break;
    }
    case "boulanger": {
      membres(L, sq, "#FAFAF6", "#6A6A72", "#2A2A30", peau);
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], "#FAFAF6", "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) for (const x of [0.16, -0.16]) bx(L, [x, 0.4 + i * 0.2, 0.255], [0.05, 0.05, 0.02], "#C8C8D0", "lisse", undefined, Tq);
      bx(L, [0, 0.08, 0.26], [0.8, 0.5, 0.03], "#F2EEE6", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], "#6A6A72", "mat", undefined, sq.bassin);
      // farine sur la joue et les manches
      bx(L, [-0.2, 0.3, 0.26], [0.2, 0.1, 0.02], "#FFFFFF", "mat", undefined, Tq);
      tete(L, a, H, peau);
      cheveux(L, H, "#3A2414", 0);
      // la toque
      bx(L, [0, 0.98, 0], [0.84, 0.3, 0.84], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 1.3, 0], [1.0, 0.4, 1.0], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 1.48, 0], [0.86, 0.12, 0.86], "#F4F4F4", "mat", undefined, H);
      objet(L, a, "d", a.droite);
      objet(L, a, "g", a.gauche);
      break;
    }
    case "libraire": {
      membres(L, sq, "#4F7A4A", "#7A5A3A", "#4A2A2A", peau, "#3E6A3A", "#E8D8C8");
      bx(L, [0, 0.5, 0], [0.92, 1.0, 0.48], "#4F7A4A", "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.236], [0.3, 0.76, 0.03], "#F4ECDC", "mat", undefined, Tq);
      for (let i = 0; i < 7; i++) bx(L, [-0.18 + i * 0.06, 0.9 - Math.sin((i / 6) * PI) * 0.12, 0.26], [0.05, 0.05, 0.05], "#FFFFFF", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.93, 0.12, 0.5], "#7A5A3A", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#B8B8C0", 4);
      // crayon planté dans le chignon
      bx(L, [0.12, 1.1, -0.3], [0.04, 0.3, 0.04], "#F2C200", "lisse", [0, 0, -0.6], H);
      break;
    }
    case "serveur": {
      membres(L, sq, "#FAFAF6", "#1A1A20", "#101014", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], "#FAFAF6", "mat", undefined, Tq);
      bx(L, [0, 0.45, 0.05], [0.96, 0.9, 0.42], "#1E1E26", "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.252], [0.26, 0.6, 0.02], "#FAFAF6", "mat", undefined, Tq);
      bx(L, [0, 0.94, 0.26], [0.26, 0.1, 0.05], "#101014", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], "#1A1A20", "mat", undefined, sq.bassin);
      // long tablier blanc
      bx(L, [0, -0.42, 0.27], [0.86, 0.95, 0.03], "#FFFFFF", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#141418", 0);
      bx(L, [0, 0.9, 0.05], [0.88, 0.06, 0.8], "#141418", "lisse", undefined, H);
      objet(L, a, "g", a.gauche);
      objet(L, a, "d", a.droite);
      break;
    }
    case "fillette": {
      membres(L, sq, "#F28AB8", "#FFFFFF", "#E2364A", peau);
      bx(L, [0, 0.5, 0], [0.92, 1.0, 0.48], "#F28AB8", "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.04], [0.6, 0.12, 0.44], "#FFFFFF", "mat", undefined, Tq);
      // jupe évasée
      bx(L, [0, -0.15, 0], [1.25, 0.42, 0.82], "#F28AB8", "mat", undefined, sq.bassin);
      bx(L, [0, -0.35, 0], [1.3, 0.06, 0.86], "#FFFFFF", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#4A2A16", 0);
      for (const s of [1, -1]) {
        bx(L, [s * 0.56, 0.45, -0.1], [0.24, 0.55, 0.24], "#4A2A16", "mat", [0, 0, s * 0.25], H);
        bx(L, [s * 0.5, 0.72, -0.1], [0.3, 0.14, 0.14], "#FFD21F", "lisse", undefined, H);
      }
      if (a.droite) objet(L, a, "d", a.droite);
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

/** La chèvre (≈ 1,3 u au garrot de la tête) : corps crème, pattes fines, petites cornes, oreilles tombantes, barbiche, collier rouge et clochette. */
export function figureChevre(L: Liste, c: Chevre, T: number): void {
  const R = tr(null, [c.p[0], c.p[1] + c.saut, c.p[2]], [0, c.ry, 0]);
  const CR = "#F6F0E4";
  const OM = "#E4DACA";
  // corps (axe +z = avant)
  bx(L, [0, 0.72, 0], [0.56, 0.48, 1.0], CR, "mat", undefined, R);
  bx(L, [0, 0.95, -0.05], [0.5, 0.06, 0.86], OM, "mat", undefined, R);
  // pattes (petit trot quand elle marche)
  const ph = c.pas;
  for (const [x, z, k] of [[0.18, 0.36, 0], [-0.18, 0.36, 1], [0.18, -0.36, 1], [-0.18, -0.36, 0]] as Array<[number, number, number]>) {
    const a = Math.sin(ph + k * PI) * 0.35 * Math.min(1, c.pas > 0 ? 1 : 0);
    const P = tr(R, [x, 0.5, z], [a, 0, 0]);
    bx(L, [0, -0.24, 0], [0.13, 0.5, 0.13], CR, "mat", undefined, P);
    bx(L, [0, -0.47, 0.01], [0.14, 0.06, 0.16], "#5A4A3A", "lisse", undefined, P);
  }
  // petite queue qui frétille
  bx(L, [0, 0.98, -0.52], [0.1, 0.18, 0.08], CR, "mat", [-0.6 + 0.3 * Math.sin(T * 14), 0, 0], R);
  // cou et tête
  const N = tr(R, [0, 0.98, 0.42], [c.tete[1], c.tete[0], 0], 1, "YXZ");
  bx(L, [0, 0.12, 0.02], [0.26, 0.34, 0.26], CR, "mat", [-0.3, 0, 0], N);
  const Hd = tr(N, [0, 0.32, 0.18]);
  bx(L, [0, 0, 0], [0.48, 0.44, 0.42], CR, "mat", undefined, Hd);
  // (le museau, les narines et la bouche sont peints sur la face : contrôle du rendu, une boîte rose les masquait comme un masque)
  // mâchoire qui mâchouille
  bx(L, [(c.mache - 0.5) * 0.04, -0.21 - 0.03 * c.mache - 0.05 * c.bele, 0.2], [0.26, 0.06, 0.16], "#EAD8C8", "mat", undefined, Hd);
  pq(L, [0, 0.0, 0.212], [0.48, 0.44], texChevre(c.yeux, c.regard, c.mache, c.bele), { M: Hd });
  // barbiche
  bx(L, [0, -0.32, 0.18], [0.1, 0.18, 0.06], "#EDE4D4", "mat", [0.2, 0, 0], Hd);
  // oreilles tombantes, petites cornes
  for (const s of [1, -1]) {
    bx(L, [s * 0.32, 0.08, -0.02], [0.26, 0.09, 0.14], OM, "mat", [0, 0, s * -0.4 + 0.1 * Math.sin(T * 3 + s)], Hd);
    bx(L, [s * 0.12, 0.29, -0.08], [0.07, 0.16, 0.07], "#9A8A78", "lisse", [-0.45, 0, s * 0.25], Hd);
    bx(L, [s * 0.15, 0.37, -0.14], [0.05, 0.08, 0.05], "#8A7A68", "lisse", [-0.9, 0, s * 0.3], Hd);
  }
  // collier rouge, clochette dorée
  bx(L, [0, 0.0, 0.0], [0.3, 0.07, 0.3], C.rouge, "lisse", undefined, N);
  const sw = Math.sin(T * 9) * 0.25;
  const Cl = tr(N, [0, -0.06, 0.16], [sw, 0, 0]);
  bx(L, [0, -0.08, 0], [0.13, 0.13, 0.13], C.or, "metal", undefined, Cl);
  bx(L, [0, -0.16, 0], [0.16, 0.04, 0.16], C.or, "metal", undefined, Cl);
  // le bout de radis qui pend de la bouche
  if (c.morceau) {
    bx(L, [0.1, -0.24, 0.3], [0.16, 0.08, 0.06], C.radis, "lisse", [0, 0, -0.6 + 0.2 * Math.sin(T * 8)], Hd);
    bx(L, [0.18, -0.3, 0.3], [0.1, 0.06, 0.05], "#FBF4EE", "mat", [0, 0, -0.6], Hd);
  }
  // la mini écharpe tricolore de première adjointe (en travers du dos)
  if (c.echarpe) {
    const E = tr(R, [0, 0.72, 0.1], [0, 0, 0]);
    [C.bleu, "#FFFFFF", C.rouge].forEach((col, i) => bx(L, [0, 0, -0.06 + i * 0.06], [0.6, 0.5, 0.06], col, "mat", undefined, E));
    bx(L, [0.31, 0.15, 0.12], [0.06, 0.12, 0.12], C.or, "metal", undefined, E);
  }
}
