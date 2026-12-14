/**
 * « Il faut un PERMIS POUR PARLER dans cette ville » (humour) — personnages et objets, en boîtes et plaques (lots instanciés du monde
 * bakoutoubo). Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   LE POLICIER : uniforme bleu marine inventé (veste à boutons argentés, ceinturon, bande bleu clair au pantalon), KÉPI à bandeau doré
 *   SANS insigne, grosse moustache noire, sourcils épais, sifflet au cou, gros CARNET À SOUCHES rouge et stylo ;
 *   LE COLLÈGUE : même uniforme mais casquette plate, grand et maigre (échelle en hauteur), lunettes carrées, gobelets de café ;
 *   LE PASSANT : sweat violet, jean, baskets blanches, écouteurs blancs ; LA MAMIE : chignon blanc, gilet lavande, jupe grise, lunettes,
 *   sac à main ; LE BOULANGER : tablier blanc, toque, moustache, baguette ; L'ENFANT : casquette jaune, salopette verte (petit) ;
 *   LE MIME : marinière, pantalon noir, bretelles, béret noir, foulard rouge, visage blanc ; figurants. Aucune marque, aucun logo.
 */
import { squeletteA, type Act, type Pigeon } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, repereMain, tr, type M4, type V3 } from "./poses";
import { TICKET_RATIO, peauRouge, texCarnet, texDocument, texTicket, texVisage } from "./toile";

export const C = {
  marine: "#1A2A5A",
  marineF: "#121E44",
  bleuClair: "#6A9AE0",
  argent: "#D8DCE2",
  or: "#E2B33C",
  peauP: "#E9B48E",
  peauC: "#F1C8A8",
  violet: "#7A3FC8",
  violetF: "#5E2CA2",
  jean: "#3A4A6A",
  peauPa: "#B97A52",
  lavande: "#B79AE0",
  peauMa: "#F2D0B5",
  blanc: "#F7F7F2",
  peauB: "#E8B896",
  jaune: "#FFD21F",
  vert: "#3FA85C",
  vertF: "#2E8446",
  peauE: "#F0C09A",
  peauMi: "#F7F7F4",
};
const VILLAGEOIS: Array<{ peau: string; haut: string; bas: string; cheveux: string; coiffe: 0 | 1 | 2 | 3 | 5; chapeau?: string }> = [
  { peau: "#F1C8A8", haut: "#E86A4A", bas: "#5A4A6A", cheveux: "#5A3A22", coiffe: 3, chapeau: "#2A3A6A" },
  { peau: "#D9A27A", haut: "#4A8AC8", bas: "#3A3A44", cheveux: "#3A2A1E", coiffe: 1 },
  { peau: "#F4D4BC", haut: "#3FA85C", bas: "#4A4A56", cheveux: "#C8C8C8", coiffe: 0 },
  { peau: "#8E5A3A", haut: "#F2D24A", bas: "#2E3A5A", cheveux: "#1E1712", coiffe: 0 },
  { peau: "#F0C09A", haut: "#E84A8A", bas: "#6A3A2A", cheveux: "#B8541E", coiffe: 1 },
  { peau: "#E8B896", haut: "#8A6A4A", bas: "#4A3A2A", cheveux: "#D8D8D8", coiffe: 5, chapeau: "#6A4A2A" },
];
export const peauDe = (a: Act) =>
  ({ policier: C.peauP, collegue: C.peauC, passant: C.peauPa, mamie: C.peauMa, boulanger: C.peauB, enfant: C.peauE, mime: C.peauMi } as Record<string, string>)[a.role] ?? VILLAGEOIS[(a.v ?? 0) % VILLAGEOIS.length].peau;

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; manche?: string; semelle?: string; bande?: string } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
    if (o.bande) {
      bx(L, [0.235, -0.2375, 0], [0.02, 0.47, 0.08], o.bande, "mat", undefined, j);
      bx(L, [0.23, -0.1675, 0], [0.02, 0.33, 0.08], o.bande, "mat", undefined, g);
    }
    bx(L, [0, -0.405, 0.05], [0.48, 0.15, 0.6], chauss, "lisse", undefined, g);
    if (o.semelle) bx(L, [0, -0.47, 0.05], [0.5, 0.04, 0.62], o.semelle, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    if (o.manche) bx(L, [0, -0.33, 0], [0.45, 0.06, 0.45], o.manche, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], peau, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, v: a.v, peau: a.role === "mime" ? C.peauMi : peau, face: a.face, ouv: a.ouv }), { M: H });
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
  }
}
/** Repère de la main (monde). */
export function mainA(a: Act, cote: "g" | "d"): M4 {
  return repereMain(a.p, a.ry, a.pose, cote, a.ech ?? 1, a.rx ?? 0);
}

/** Repère du document officiel tenu à bout de bras (bras levé : retourné pour être lisible, face vers l'extérieur). */
export function repereDocument(a: Act, cote: "g" | "d" = "d"): M4 {
  return tr(mainA(a, cote), [0, -0.3, 0.1], [PI, 0, 0]);
}

// ------------------------------------------------------------------ Objets
/** Le carnet à souches (repère : centre), couverture rouge, tranche de feuillets jaunes. */
export function carnet(L: Liste, M: M4): void {
  bx(L, [0, 0, 0], [0.34, 0.48, 0.1], "#C8101E", "lisse", undefined, M);
  bx(L, [0, 0, 0.0], [0.3, 0.44, 0.12], "#FFC93C", "mat", undefined, M);
  pq(L, [0, 0, 0.061], [0.32, 0.45], texCarnet(), { M, rug: 0.5 });
}
/** Une contravention (repère : centre, face vers +z), largeur `l`. */
export function ticket(L: Liste, M: M4, montant: string, motif: string, l: number): void {
  const h = l / TICKET_RATIO;
  pq(L, [0, 0, 0], [l, h], texTicket(montant, motif), { M, rug: 0.75 });
  // le dos (papier jaune pâle)
  bx(L, [0, 0, -0.012], [l * 0.98, h * 0.98, 0.012], "#F2B42A", "mat", undefined, M);
}
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"]): void {
  if (!quoi || quoi === "rien") return;
  const M = mainA(a, cote);
  switch (quoi) {
    case "carnet":
      carnet(L, tr(M, [0, -0.2, 0.16], [-0.5, cote === "g" ? -0.6 : 0.6, 0]));
      break;
    case "stylo":
      bx(L, [0, -0.15, 0.12], [0.05, 0.05, 0.34], "#1A1A20", "lisse", [0.6, 0, 0], M);
      break;
    case "gobelet":
    case "tasse": {
      const G = tr(M, [0, -0.2, 0.14]);
      const s = quoi === "tasse" ? 0.75 : 1;
      bx(L, [0, 0, 0], [0.26 * s, 0.34 * s, 0.26 * s], "#F4F0E6", "lisse", undefined, G);
      bx(L, [0, 0.02, 0], [0.27 * s, 0.12 * s, 0.27 * s], "#8A5A2A", "mat", undefined, G);
      bx(L, [0, 0.19 * s, 0], [0.28 * s, 0.05, 0.28 * s], "#3A2A1E", "lisse", undefined, G);
      break;
    }
    case "baguette": {
      // la baguette tenue par le milieu, pointée devant lui
      const B = tr(M, [0, -0.08, 0.1], [-0.25, 0, 0]);
      bx(L, [0, 0, 0.3], [0.2, 0.18, 1.5], "#D89A4A", "mat", undefined, B);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.095, -0.25 + i * 0.36], [0.12, 0.02, 0.16], "#F2D29A", "mat", [0, 0.5, 0], B);
      break;
    }
    case "sac": {
      const S = tr(M, [0, -0.3, 0]);
      bx(L, [0, -0.22, 0], [0.48, 0.42, 0.2], "#8A3A5A", "lisse", undefined, S);
      bx(L, [0, 0.06, 0], [0.04, 0.2, 0.04], "#5A2A3A", "mat", undefined, S);
      bx(L, [0, -0.04, 0.105], [0.1, 0.06, 0.02], C.or, "metal", undefined, S);
      break;
    }
    case "document": {
      const R = repereDocument(a, cote);
      bx(L, [0, 0, -0.012], [0.6, 0.8, 0.01], "#E8E6DE", "mat", undefined, R);
      pq(L, [0, 0, 0], [0.6, 0.8], texDocument(a.doc ?? 1), { M: R, rug: 0.7 });
      break;
    }
    case "sifflet":
    default:
      break;
  }
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act, T = 0): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauRouge(peauDe(a), a.rouge ?? 0);
  switch (a.role) {
    case "policier":
    case "collegue": {
      const pol = a.role === "policier";
      membres(L, sq, C.marine, C.marine, "#121216", peau, { manche: C.marineF, bande: C.bleuClair });
      bx(L, [0, 0.5, 0.0], [0.98, 1.0, 0.5], C.marine, "mat", undefined, Tq);
      // col de chemise bleu clair, cravate, boutons argentés, poches, ceinturon
      bx(L, [0, 0.95, 0.06], [0.56, 0.12, 0.42], "#BFD4F2", "mat", undefined, Tq);
      bx(L, [0, 0.72, 0.255], [0.1, 0.34, 0.02], C.marineF, "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0.16, 0.24 + i * 0.17, 0.258], [0.06, 0.06, 0.02], C.argent, "metal", undefined, Tq);
      for (const x of [-0.26, 0.26]) bx(L, [x, 0.68, 0.256], [0.24, 0.18, 0.02], C.marineF, "mat", undefined, Tq);
      bx(L, [0, 0.04, 0.02], [1.0, 0.12, 0.54], "#121216", "lisse", undefined, Tq);
      bx(L, [0, 0.04, 0.29], [0.16, 0.1, 0.02], C.argent, "metal", undefined, Tq);
      bx(L, [-0.42, 0.0, 0.12], [0.16, 0.24, 0.22], "#121216", "lisse", undefined, Tq);
      // épaulettes
      for (const x of [-0.42, 0.42]) bx(L, [x, 1.0, 0], [0.24, 0.05, 0.44], C.marineF, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.marine, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      if (pol) {
        // cheveux noirs courts, KÉPI (bandeau doré, visière noire, SANS insigne), sifflet au cou
        cheveux(L, H, "#121216", 0);
        bx(L, [0, 1.0, -0.02], [0.9, 0.36, 0.9], C.marine, "mat", undefined, H);
        bx(L, [0, 0.86, -0.02], [0.92, 0.1, 0.92], C.or, "lisse", undefined, H);
        bx(L, [0, 1.19, -0.02], [0.94, 0.04, 0.94], C.marineF, "mat", undefined, H);
        bx(L, [0, 0.82, 0.52], [0.84, 0.05, 0.3], "#0C0C10", "lisse", [0.18, 0, 0], H);
        bx(L, [-0.1, 0.84, 0.27], [0.03, 0.34, 0.02], C.argent, "metal", [0, 0, 0.3], Tq);
        bx(L, [-0.16, 0.66, 0.3], [0.16, 0.08, 0.08], C.argent, "metal", undefined, Tq);
      } else {
        // casquette plate de service (bandeau bleu clair), cheveux châtains
        cheveux(L, H, "#5A3A22", 0);
        bx(L, [0, 0.92, -0.02], [0.9, 0.2, 0.9], C.marine, "mat", undefined, H);
        bx(L, [0, 0.84, -0.02], [0.92, 0.06, 0.92], C.bleuClair, "mat", undefined, H);
        bx(L, [0, 0.82, 0.55], [0.8, 0.05, 0.36], "#0C0C10", "lisse", undefined, H);
        // monture des lunettes en relief
        bx(L, [0, 0.47, 0.43], [0.76, 0.05, 0.04], "#1E2A3A", "lisse", undefined, H);
      }
      objet(L, a, "d", a.droite);
      objet(L, a, "g", a.gauche);
      break;
    }
    case "passant": {
      membres(L, sq, C.violet, C.jean, "#F4F4F4", peau, { manche: C.violetF, semelle: "#C8C8D0" });
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.violet, "mat", undefined, Tq);
      bx(L, [0, 0.98, -0.14], [0.86, 0.18, 0.3], C.violetF, "mat", undefined, Tq);
      bx(L, [0, 0.3, 0.245], [0.6, 0.26, 0.03], C.violetF, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.jean, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#1A1410", 0);
      bx(L, [0, 0.9, 0.05], [0.8, 0.14, 0.7], "#1A1410", "mat", undefined, H);
      // écouteurs blancs + fil
      for (const s of [1, -1]) bx(L, [s * 0.45, 0.42, 0.02], [0.08, 0.14, 0.12], "#FFFFFF", "lisse", undefined, H);
      bx(L, [0.12, 0.62, 0.26], [0.02, 0.5, 0.02], "#FFFFFF", "mat", undefined, Tq);
      break;
    }
    case "mamie": {
      membres(L, sq, C.lavande, "#6A6A72", "#4A3A2A", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.lavande, "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.245], [0.22, 0.8, 0.03], "#F4EEE2", "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0.16, 0.3 + i * 0.18, 0.255], [0.05, 0.05, 0.02], "#F4F0E6", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], "#6A6A72", "mat", undefined, sq.bassin);
      bx(L, [0, -0.32, 0.06], [1.04, 0.46, 0.6], "#6A6A72", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#F2F2F4", 4);
      objet(L, a, "d", a.droite);
      break;
    }
    case "boulanger": {
      membres(L, sq, C.blanc, "#3A3A44", "#2A2A30", peau, { avant: peau, manche: "#E8E8E0" });
      bx(L, [0, 0.5, 0], [1.02, 1.0, 0.56], "#F4F4EE", "mat", undefined, Tq);
      // tablier
      bx(L, [0, 0.36, 0.29], [0.84, 0.76, 0.03], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, 0.06, 0.02], [1.04, 0.08, 0.6], "#E8E8E0", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.98, 0.12, 0.5], "#3A3A44", "mat", undefined, sq.bassin);
      bx(L, [0, -0.25, 0.27], [0.84, 0.4, 0.03], "#FFFFFF", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#6A4426", 0);
      // toque blanche (haute, plissée)
      bx(L, [0, 0.9, 0], [0.9, 0.16, 0.9], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 1.28, 0], [1.0, 0.62, 1.0], "#FFFFFF", "mat", undefined, H);
      for (let i = 0; i < 4; i++) bx(L, [-0.36 + i * 0.24, 1.28, 0.505], [0.04, 0.6, 0.02], "#E8E8E2", "mat", undefined, H);
      objet(L, a, "d", a.droite);
      break;
    }
    case "enfant": {
      membres(L, sq, "#F4F0E6", C.vert, "#D7262E", peau, { manche: "#F4F0E6", semelle: "#FFFFFF" });
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], "#F4F0E6", "mat", undefined, Tq);
      // salopette verte : bavette + bretelles + boutons
      bx(L, [0, 0.36, 0.25], [0.7, 0.6, 0.03], C.vert, "mat", undefined, Tq);
      for (const x of [-0.26, 0.26]) {
        bx(L, [x, 0.75, 0.25], [0.14, 0.5, 0.03], C.vert, "mat", undefined, Tq);
        bx(L, [x, 0.62, 0.27], [0.08, 0.08, 0.02], C.jaune, "lisse", undefined, Tq);
      }
      bx(L, [0, 0.1, 0], [0.97, 0.22, 0.5], C.vert, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.5], C.vert, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#B8541E", 0);
      // casquette jaune, visière devant
      bx(L, [0, 0.92, -0.02], [0.9, 0.2, 0.9], C.jaune, "mat", undefined, H);
      bx(L, [0, 0.84, 0.56], [0.78, 0.05, 0.38], "#E2B00A", "mat", undefined, H);
      bx(L, [0, 1.03, -0.02], [0.12, 0.04, 0.12], "#D7262E", "mat", undefined, H);
      break;
    }
    case "mime": {
      membres(L, sq, "#F4F4F0", "#121216", "#121216", C.peauMi, { avant: "#F4F4F0", manche: "#1A2A5A" });
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], "#F4F4F0", "mat", undefined, Tq);
      // marinière : rayures bleu marine
      for (let i = 0; i < 5; i++) bx(L, [0, 0.12 + i * 0.19, 0], [0.96, 0.07, 0.5], "#1A2A5A", "mat", undefined, Tq);
      for (const [b] of [[sq.brasG], [sq.brasD]] as Array<[M4]>) for (let i = 0; i < 2; i++) bx(L, [0, -0.05 - i * 0.18, 0], [0.46, 0.06, 0.46], "#1A2A5A", "mat", undefined, b);
      // bretelles, foulard rouge
      for (const x of [-0.24, 0.24]) bx(L, [x, 0.5, 0.255], [0.08, 1.0, 0.02], "#121216", "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.12], [0.6, 0.14, 0.34], "#D7262E", "mat", undefined, Tq);
      bx(L, [0.1, 0.8, 0.27], [0.14, 0.22, 0.04], "#D7262E", "mat", [0, 0, 0.3], Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], "#121216", "mat", undefined, sq.bassin);
      tete(L, a, H, C.peauMi);
      cheveux(L, H, "#121216", 0);
      bx(L, [0.06, 0.93, 0], [0.96, 0.12, 0.96], "#121216", "mat", [0, 0, -0.14], H);
      bx(L, [0.06, 1.02, 0], [0.12, 0.08, 0.12], "#121216", "mat", undefined, H);
      break;
    }
    default: {
      const s = VILLAGEOIS[(a.v ?? 0) % VILLAGEOIS.length];
      membres(L, sq, s.haut, s.bas, "#2A2A30", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], s.haut, "mat", undefined, Tq);
      bx(L, [0, 0.96, 0.04], [0.56, 0.1, 0.44], "#F4F0E8", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], s.bas, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, s.cheveux, s.coiffe, s.chapeau);
      objet(L, a, "d", a.droite);
    }
  }
  void T;
}

// ------------------------------------------------------------------ Le pigeon
/** Pigeon gris en blocs (repère : pattes au sol, +z = bec), ailes qui battent. */
export function repPigeon(g: Pigeon): M4 {
  return tr(null, g.p, [0, g.ry, 0], 1.0);
}
export function figurePigeon(L: Liste, g: Pigeon): void {
  const M = repPigeon(g);
  const corps = tr(M, [0, 0.42, 0], [g.vol ? -0.25 : 0.12, 0, 0]);
  bx(L, [0, 0, 0], [0.42, 0.4, 0.66], "#8A909A", "mat", undefined, corps);
  bx(L, [0, -0.06, 0.2], [0.38, 0.3, 0.3], "#7A8090", "mat", undefined, corps);
  bx(L, [0, 0.02, -0.42], [0.3, 0.1, 0.3], "#5A606A", "mat", [-0.2, 0, 0], corps);
  // cou irisé, tête, bec, yeux orange
  const Tt = tr(corps, [0, 0.26 - 0.18 * g.becq, 0.34 + 0.12 * g.becq], [0.9 * g.becq, 0, 0]);
  bx(L, [0, 0, 0], [0.26, 0.24, 0.24], "#6A7A8A", "mat", undefined, Tt);
  bx(L, [0, -0.06, -0.06], [0.28, 0.14, 0.2], "#4AA08A", "lisse", undefined, Tt);
  bx(L, [0, 0.0, 0.17], [0.07, 0.06, 0.14], "#E8B86A", "lisse", undefined, Tt);
  for (const s of [1, -1]) {
    bx(L, [s * 0.13, 0.04, 0.06], [0.02, 0.06, 0.06], "#FF8A1A", "lum", undefined, Tt, 1.2);
    // ailes
    const A = tr(corps, [s * 0.21, 0.1, -0.02], [0, 0, s * (g.vol ? 0.2 + 1.0 * g.aile : 0.08 + 0.6 * Math.max(0, g.aile))]);
    bx(L, [s * 0.2, 0, 0], [0.42, 0.05, 0.52], "#9AA0AA", "mat", undefined, A);
    bx(L, [s * 0.2, 0.01, -0.12], [0.34, 0.05, 0.12], "#3A3E46", "mat", undefined, A);
  }
  // pattes
  if (!g.vol) for (const s of [1, -1]) bx(L, [s * 0.08, 0.1, 0.02], [0.05, 0.2, 0.05], "#D8566A", "mat", undefined, M);
}
/** Repère de la contravention portée par le pigeon (sous le ventre, face vers l'extérieur). */
export function repTicketPigeon(g: Pigeon): M4 {
  return tr(repPigeon(g), [0, g.vol ? 0.05 : 0.42, 0.36], [g.vol ? -0.2 : 0, 0, 0.06]);
}
void PI;
void (null as unknown as V3);
