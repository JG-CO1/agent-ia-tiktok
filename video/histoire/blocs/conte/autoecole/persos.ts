/**
 * « L'auto-école de l'enfer » (humour) — personnages et véhicules, en boîtes et plaques (lots instanciés du monde bakoutoubo).
 * Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   LE MONITEUR : polo orange avec plaque « ROND-POINT », pantalon gris foncé, lunettes de soleil d'aviateur (peintes sur le visage), moustache,
 *   sifflet au cou, planchette à pince ; LE CANDIDAT : sweat jaune, casquette rouge à l'envers, cheveux bouclés bruns, jean, baskets blanches ;
 *   LA MAMIE : chignon gris, gilet violet, jupe grise, lunettes, tricot rose ; passants et conducteurs.
 * La voiture d'auto-école : petite citadine cubique blanche à bandes orange, panneau de toit triangulaire « AUTO-ÉCOLE », sans marque.
 * Poubelles, cônes, peau de banane. Aucune marque, aucun logo réel, aucune interface de jeu.
 */
import { AUTO, FEUILLE, repereAuto, repereChassis, squeletteA, type Act, type Auto, type Bac } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, repereMain, tr, type M4, type V3 } from "./poses";
import { peauRouge, texFeuille, texHalo, texLivre, texCalendrier, texPancarte, texPlaque, texPortiere, texReflet, texSixTours, texToit, texVisage } from "./toile";

export const C = {
  polo: "#FF7A1A",
  poloF: "#D65E0A",
  gris: "#3A3F4A",
  peauM: "#E9B48E",
  sweat: "#FFD21F",
  sweatF: "#E2B00A",
  jean: "#3A4A6A",
  peauC: "#C98E62",
  boucles: "#3A2414",
  casquette: "#D7262E",
  peauMa: "#F2D0B5",
  gilet: "#9A5AB8",
  blanc: "#F7F7F2",
  orange: "#FF7A1A",
};
const VILLAGEOIS: Array<{ peau: string; haut: string; bas: string; cheveux: string; coiffe: 0 | 1 | 2 | 3 | 4 | 5; chapeau?: string }> = [
  { peau: "#F1C8A8", haut: "#E86A4A", bas: "#5A4A6A", cheveux: "#5A3A22", coiffe: 3, chapeau: "#2A3A6A" },
  { peau: "#D9A27A", haut: "#4A8AC8", bas: "#3A3A44", cheveux: "#3A2A1E", coiffe: 1 },
  { peau: "#F4D4BC", haut: "#3FA85C", bas: "#4A4A56", cheveux: "#C8C8C8", coiffe: 0 },
  { peau: "#B97A52", haut: "#F2D24A", bas: "#2E3A5A", cheveux: "#1E1712", coiffe: 0 },
  { peau: "#F0C09A", haut: "#E84A8A", bas: "#6A3A2A", cheveux: "#B8541E", coiffe: 1 },
  { peau: "#E8B896", haut: "#8A6A4A", bas: "#4A3A2A", cheveux: "#D8D8D8", coiffe: 5, chapeau: "#6A4A2A" },
  { peau: "#C98E62", haut: "#2A9AA8", bas: "#3A3A4A", cheveux: "#2A1A12", coiffe: 0 },
  { peau: "#F2CCAE", haut: "#5A6AC8", bas: "#5A5A66", cheveux: "#E2C27A", coiffe: 1 },
  { peau: "#E9BC97", haut: "#C83A3A", bas: "#2A3A6A", cheveux: "#4A2A16", coiffe: 0 },
  { peau: "#A86A44", haut: "#F2F2EE", bas: "#3A3A3A", cheveux: "#1A1412", coiffe: 2, chapeau: "#2A6AD8" },
  { peau: "#F4D0B4", haut: "#7A4A9A", bas: "#4A3A5A", cheveux: "#7A4A2A", coiffe: 1 },
  { peau: "#DCA884", haut: "#E2B33C", bas: "#2A2A30", cheveux: "#2A1E16", coiffe: 0 },
  { peau: "#E0B090", haut: "#1F7A6A", bas: "#3A3A44", cheveux: "#5A3A22", coiffe: 0 },
  { peau: "#B47A50", haut: "#F08A2A", bas: "#2E3A5A", cheveux: "#141418", coiffe: 1 },
  { peau: "#F2CFB2", haut: "#4A6AA8", bas: "#5A4A3A", cheveux: "#B8A070", coiffe: 3, chapeau: "#C83A3A" },
];
export const peauDe = (a: Act) => (a.role === "moniteur" ? C.peauM : a.role === "candidat" ? C.peauC : a.role === "mamie" ? C.peauMa : VILLAGEOIS[(a.v ?? 0) % VILLAGEOIS.length].peau);

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; manche?: string; semelle?: string } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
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
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, v: a.v, peau, face: a.face, ouv: a.ouv, lun: a.role === "moniteur" ? (a.lun ?? 0) : undefined }), { M: H });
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
    bx(L, [0, 0.92, 0], [0.78, 0.07, 0.78], "#3A3A44", "mat", undefined, H);
  }
}
/** Repère de la main (monde), en tenant compte du repère parent (assis dans une voiture). */
export function mainA(a: Act, cote: "g" | "d"): M4 {
  const M = repereMain(a.p, a.ry, a.pose, cote, 1, a.rx ?? 0);
  return a.M ? M.premultiply(a.M) : M;
}
/** La planchette à pince (repère : centre). */
export function planchette(L: Liste, M: M4): void {
  bx(L, [0, 0, 0], [0.5, 0.68, 0.04], "#8A5A2A", "lisse", undefined, M);
  bx(L, [0, -0.03, 0.03], [0.42, 0.56, 0.02], "#FBFAF4", "mat", undefined, M);
  for (let i = 0; i < 5; i++) bx(L, [-0.04, 0.14 - i * 0.09, 0.042], [0.3, 0.025, 0.005], "#9AA0AA", "mat", undefined, M);
  bx(L, [0, 0.31, 0.04], [0.22, 0.08, 0.06], "#C8CCD2", "metal", undefined, M);
}
/** Le gros tampon (repère : poignée ; le patin en bas). */
export function tamponObj(L: Liste, M: M4): void {
  bx(L, [0, 0.12, 0], [0.14, 0.3, 0.14], "#8A5A2A", "lisse", undefined, M);
  bx(L, [0, 0.3, 0], [0.22, 0.12, 0.22], "#8A5A2A", "lisse", undefined, M);
  bx(L, [0, -0.06, 0], [0.42, 0.12, 0.3], "#3A3A44", "lisse", undefined, M);
  bx(L, [0, -0.14, 0], [0.4, 0.05, 0.28], "#E0141E", "mat", undefined, M);
}
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"]): void {
  if (!quoi || quoi === "rien" || quoi === "pancarte") return;
  const M = mainA(a, cote);
  switch (quoi) {
    case "planchette":
      planchette(L, tr(M, [0, -0.12, 0.12], [-0.3, 0, 0]));
      break;
    case "aiguilles": {
      const P = tr(M, [-0.15, -0.06, 0.2]);
      bx(L, [0.12, 0.08, 0], [0.03, 0.03, 0.5], "#C8CCD2", "metal", [0.5, 0.4, 0], P);
      bx(L, [-0.08, 0.08, 0], [0.03, 0.03, 0.5], "#C8CCD2", "metal", [0.5, -0.4, 0], P);
      bx(L, [0, -0.08, 0.02], [0.42, 0.3, 0.06], "#F28AB8", "mat", undefined, P);
      bx(L, [0.05, -0.36, 0.0], [0.24, 0.24, 0.24], "#F28AB8", "mat", [0.4, 0.4, 0], P);
      break;
    }
    case "sac": {
      const S = tr(M, [0, -0.3, 0]);
      bx(L, [0, -0.25, 0], [0.5, 0.55, 0.2], "#E8D8B0", "mat", undefined, S);
      bx(L, [0, 0.08, 0], [0.04, 0.2, 0.04], "#C8B890", "mat", undefined, S);
      break;
    }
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
    case "moniteur": {
      membres(L, sq, C.polo, C.gris, "#2A2A30", peau, { avant: peauDe(a), manche: C.poloF });
      // polo orange (torse bombé), col, boutons, plaque « ROND-POINT », ceinture, sifflet au cou
      bx(L, [0, 0.5, 0.02], [0.98, 1.0, 0.54], C.polo, "mat", undefined, Tq);
      bx(L, [0, 0.98, 0.0], [0.6, 0.1, 0.5], C.poloF, "mat", undefined, Tq);
      bx(L, [0, 0.82, 0.29], [0.12, 0.3, 0.02], C.poloF, "mat", undefined, Tq);
      pq(L, [0.24, 0.68, 0.295], [0.36, 0.135], texPancarte("ROND-POINT", "#FFFFFF", "#D65E0A", 320, 120), { M: Tq, rug: 0.6 });
      bx(L, [0, 0.04, 0.02], [1.0, 0.1, 0.56], "#2A2A30", "lisse", undefined, Tq);
      bx(L, [0, 0.04, 0.305], [0.14, 0.08, 0.02], "#C8CCD2", "metal", undefined, Tq);
      bx(L, [-0.1, 0.82, 0.3], [0.025, 0.36, 0.02], "#F4F4F4", "mat", [0, 0, 0.25], Tq);
      bx(L, [0.1, 0.82, 0.3], [0.025, 0.36, 0.02], "#F4F4F4", "mat", [0, 0, -0.25], Tq);
      bx(L, [0, 0.62, 0.33], [0.1, 0.08, 0.16], "#D8DCE2", "metal", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.gris, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // cheveux poivre et sel, courts
      cheveux(L, H, "#6A5A4E", 0);
      bx(L, [0, 0.86, 0.05], [0.7, 0.06, 0.6], "#8A7A6E", "mat", undefined, H);
      objet(L, a, "d", a.droite);
      break;
    }
    case "candidat": {
      membres(L, sq, C.sweat, C.jean, "#F4F4F4", peau, { manche: C.sweatF, semelle: "#D7262E" });
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.sweat, "mat", undefined, Tq);
      bx(L, [0, 0.3, 0.245], [0.6, 0.28, 0.03], C.sweatF, "mat", undefined, Tq);
      bx(L, [0, 0.98, -0.14], [0.86, 0.18, 0.3], C.sweatF, "mat", undefined, Tq);
      for (const x of [0.1, -0.1]) bx(L, [x, 0.8, 0.25], [0.03, 0.25, 0.03], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.jean, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // cheveux bouclés (boucles en petits blocs) sous une casquette rouge portée à l'envers
      cheveux(L, H, C.boucles, 0);
      for (let i = 0; i < 7; i++) {
        const u = (i / 6) * 2 - 1;
        bx(L, [u * 0.38, 0.72 + 0.05 * (i % 2), 0.4], [0.16, 0.16, 0.12], C.boucles, "mat", [0, 0, i * 0.6], H);
        bx(L, [u * 0.4, 0.42 + 0.06 * (i % 2), -0.44], [0.17, 0.17, 0.14], C.boucles, "mat", [0, 0, i * 0.7], H);
      }
      for (const s of [1, -1]) for (let i = 0; i < 3; i++) bx(L, [s * 0.44, 0.58 - i * 0.14, -0.2 + i * 0.1], [0.12, 0.16, 0.16], C.boucles, "mat", [i * 0.5, 0, 0], H);
      bx(L, [0, 0.92, -0.02], [0.9, 0.2, 0.9], C.casquette, "mat", undefined, H);
      bx(L, [0, 0.84, -0.58], [0.74, 0.05, 0.4], C.casquette, "mat", [-0.12, 0, 0], H);
      bx(L, [0, 1.03, -0.02], [0.12, 0.04, 0.12], "#FFFFFF", "mat", undefined, H);
      objet(L, a, "d", a.droite);
      break;
    }
    case "mamie": {
      membres(L, sq, C.gilet, "#6A6A72", "#4A3A2A", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.gilet, "mat", undefined, Tq);
      bx(L, [0, 0.62, 0.245], [0.22, 0.8, 0.03], "#F4EEE2", "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0.14, 0.3 + i * 0.18, 0.255], [0.05, 0.05, 0.02], "#F2D24A", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], "#6A6A72", "mat", undefined, sq.bassin);
      bx(L, [0, -0.32, 0.06], [1.04, 0.46, 0.6], "#6A6A72", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveux(L, H, "#D8D8DC", 4);
      bx(L, [0, 1.12, -0.28], [0.12, 0.12, 0.12], "#E86A8A", "mat", undefined, H);
      objet(L, a, "d", a.droite);
      if (a.droite === "pancarte") {
        // la pancarte « 6 TOURS », tenue à deux mains au-dessus de la tête, face à la route
        const g = mainA(a, "g");
        const d = mainA(a, "d");
        const pg = g.elements;
        const pd = d.elements;
        const c: V3 = [(pg[12] + pd[12]) / 2, (pg[13] + pd[13]) / 2 + 0.55, (pg[14] + pd[14]) / 2];
        const M = tr(null, c, [0, a.ry, 0]);
        bx(L, [0, -0.5, -0.05], [0.07, 1.0, 0.05], "#8A5A2A", "mat", undefined, M);
        bx(L, [0, 0, -0.05], [1.66, 1.0, 0.06], "#F4F0E6", "mat", undefined, M);
        pq(L, [0, 0, -0.01], [1.6, 0.94], texSixTours(), { M, rug: 0.6 });
      }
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

// ------------------------------------------------------------------ La voiture
const VERRE = { alpha: true, brut: 1.0 } as const;
/** Une roue (repère : centre), rotation `roue` autour de l'essieu. */
function roue(L: Liste, M: M4, r: number): void {
  const R = AUTO.R;
  const W = tr(M, [0, 0, 0], [r, 0, 0]);
  bx(L, [0, 0, 0], [0.46, 2 * R * 0.84, 2 * R], "#1A1A20", "lisse", undefined, W);
  bx(L, [0, 0, 0], [0.46, 2 * R, 2 * R * 0.84], "#1A1A20", "lisse", undefined, W);
  bx(L, [0, 0, 0], [0.46, 2 * R * 0.6, 2 * R * 0.6], "#1A1A20", "lisse", [PI / 4, 0, 0], W);
  // enjoliveur à branches (on voit la roue tourner)
  for (const s of [1, -1]) {
    bx(L, [s * 0.235, 0, 0], [0.02, 0.62, 0.16], "#D8DCE2", "metal", undefined, W);
    bx(L, [s * 0.235, 0, 0], [0.02, 0.16, 0.62], "#D8DCE2", "metal", undefined, W);
    bx(L, [s * 0.24, 0, 0], [0.02, 0.2, 0.2], "#8A8E96", "metal", undefined, W);
  }
}
const clignote = (T: number) => (T * 1.6) % 1 < 0.5;
/** Dessine une voiture : `a.ecole` = la voiture d'auto-école (bandes, panneau de toit, intérieur détaillé). */
export function figureAuto(L: Liste, a: Auto, T: number): void {
  const B = repereAuto(a);
  const Ch = repereChassis(a);
  const coul = a.couleur;
  const ecole = !!a.ecole;
  // roues (sur le châssis, sans roulis)
  for (const [x, z] of [[AUTO.rx, AUTO.rz], [-AUTO.rx, AUTO.rz], [AUTO.rx, -AUTO.rz], [-AUTO.rx, -AUTO.rz]] as Array<[number, number]>) {
    const M = tr(Ch, [x, AUTO.R + Math.max(0, a.saut * 0.3), z], [0, z > 0 ? a.braq : 0, 0]);
    roue(L, M, a.roue);
  }
  // ---- caisse
  bx(L, [0, 0.58, 0], [3.5, 0.18, 5.9], "#2A2E36", "mat", undefined, B);
  for (const s of [1, -1]) {
    bx(L, [s * 1.82, 1.42, 0], [0.16, 0.72, 6.3], coul, "lisse", undefined, B);
    bx(L, [s * 1.82, 0.84, 0], [0.16, 0.44, 2.4], coul, "lisse", undefined, B);
    bx(L, [s * 1.86, 0.98, 0], [0.12, 0.08, 2.4], "#2A2E36", "lisse", undefined, B);
  }
  bx(L, [0, 1.25, 2.38], [3.8, 1.06, 1.7], coul, "lisse", undefined, B);
  bx(L, [0, 1.25, -2.95], [3.8, 1.06, 0.62], coul, "lisse", undefined, B);
  // pare-chocs, calandre
  bx(L, [0, 0.78, 3.28], [3.9, 0.36, 0.26], "#5A5E66", "lisse", undefined, B);
  bx(L, [0, 0.78, -3.28], [3.9, 0.36, 0.26], "#5A5E66", "lisse", undefined, B);
  bx(L, [0, 1.3, 3.24], [1.5, 0.32, 0.04], "#2A2E36", "lisse", undefined, B);
  // phares, feux arrière, clignotants
  const cl = clignote(T);
  const onG = (a.clignoG || a.warn > 0) && cl;
  const onD = (a.clignoD || a.warn > 0) && cl;
  for (const s of [1, -1]) {
    bx(L, [s * 1.25, 1.38, 3.25], [0.78, 0.38, 0.06], "#FFF4D8", "lum", undefined, B, 1.25);
    bx(L, [s * 1.35, 1.5, -3.26], [0.62, 0.36, 0.06], a.stop ? "#FF1A1A" : "#9E1018", a.stop ? "lum" : "lisse", undefined, B, a.stop ? 3.6 : undefined);
    if (a.stop) pq(L, [s * 1.35, 1.5, -3.34], [1.5, 1.1], texHalo("#FF2A2A"), { M: B, r: [0, PI, 0], alpha: true, brut: 1.4 });
    const on = s > 0 ? onG : onD;
    bx(L, [s * 1.72, 1.38, 3.25], [0.26, 0.26, 0.07], on ? "#FFA21A" : "#C86A1A", on ? "lum" : "lisse", undefined, B, on ? 4.0 : undefined);
    bx(L, [s * 1.72, 1.12, -3.27], [0.26, 0.2, 0.07], on ? "#FFA21A" : "#C86A1A", on ? "lum" : "lisse", undefined, B, on ? 4.0 : undefined);
    bx(L, [s * 1.91, 1.55, 1.75], [0.05, 0.12, 0.3], on ? "#FFA21A" : "#C86A1A", on ? "lum" : "lisse", undefined, B, on ? 4.0 : undefined);
    if (on) pq(L, [s * 1.72, 1.38, 3.32], [0.9, 0.9], texHalo("#FFA21A"), { M: B, alpha: true, brut: 1.3 });
    if (a.recul) bx(L, [s * 0.8, 1.5, -3.26], [0.3, 0.3, 0.06], "#FFFFFF", "lum", undefined, B, 2);
  }
  // plaques (inventées)
  pq(L, [0, 0.78, 3.42], [1.3, 0.28], texPlaque(ecole ? "AE-123-RP" : "XY-" + ((a.id.length * 137) % 900 + 100) + "-ZZ"), { M: B, rug: 0.5 });
  pq(L, [0, 0.78, -3.42], [1.3, 0.28], texPlaque(ecole ? "AE-123-RP" : "XY-" + ((a.id.length * 137) % 900 + 100) + "-ZZ"), { M: B, rug: 0.5, r: [0, PI, 0] });
  // ---- habitacle : montants, toit (« sans » : ne fait pas d'ombre, l'intérieur reste éclairé), vitres (reflets seulement)
  for (const s of [1, -1]) {
    bx(L, [s * 1.76, 2.54, 1.07], [0.16, 1.78, 0.18], coul, "lisse", [-0.53, 0, 0], B);
    bx(L, [s * 1.78, 2.55, -1.0], [0.14, 1.58, 0.26], coul, "lisse", undefined, B);
    bx(L, [s * 1.76, 2.55, -2.86], [0.16, 1.58, 0.3], coul, "lisse", undefined, B);
  }
  bx(L, [0, 3.4, -1.15], [3.66, 0.16, 3.6], coul, "sans", undefined, B);
  bx(L, [0, 2.55, -3.02], [3.4, 1.58, 0.1], "#2A2E36", "sans", undefined, B);
  pq(L, [0, 2.54, 1.08], [3.36, 1.75], texReflet(), { M: B, r: [-0.53, 0, 0], ...VERRE });
  for (const s of [1, -1]) {
    pq(L, [s * 1.86, 2.55, 0.1], [1.9, 1.4], texReflet(), { M: B, r: [0, (s * PI) / 2, 0], ...VERRE });
    pq(L, [s * 1.86, 2.55, -1.95], [1.6, 1.4], texReflet(), { M: B, r: [0, (s * PI) / 2, 0], ...VERRE });
  }
  // rétroviseurs ; le droit (côté passager) peut être « puni » : retourné contre la portière
  for (const s of [1, -1]) {
    const pun = s < 0 ? (a.retro ?? 0) : 0;
    bx(L, [s * 1.98, 2.05, 1.32], [0.3, 0.08, 0.1], coul, "lisse", undefined, B);
    const R = tr(B, [s * 2.22, 2.15, 1.3], [0, -PI * 0.5 * pun * s, 0]);
    bx(L, [0, 0, 0], [0.44, 0.32, 0.2], coul, "lisse", undefined, R);
    bx(L, [0, 0, -0.11], [0.38, 0.26, 0.02], "#BFD8EE", "metal", undefined, R);
  }
  // capot : bandes orange (voiture d'école) ; portières : bande « AUTO-ÉCOLE DU ROND-POINT »
  if (ecole) {
    for (const x of [0.45, -0.45]) bx(L, [x, 1.79, 2.38], [0.3, 0.02, 1.7], C.orange, "lisse", undefined, B);
    for (const x of [0.45, -0.45]) bx(L, [x, 3.49, -1.15], [0.3, 0.02, 3.6], C.orange, "sans", undefined, B);
    for (const s of [1, -1]) {
      pq(L, [s * 1.915, 1.3, -0.3], [5.2, 1.02], texPortiere(), { M: B, r: [0, (s * PI) / 2, 0], rug: 0.4 });
    }
    // panneau de toit triangulaire « AUTO-ÉCOLE »
    bx(L, [0, 3.53, -0.7], [1.1, 0.1, 0.5], "#2A2E36", "lisse", undefined, B);
    bx(L, [0, 3.9, -0.7], [1.5, 0.66, 0.1], "#1F5FC8", "lisse", undefined, B);
    pq(L, [0, 3.9, -0.62], [1.62, 0.7], texToit(), { M: B, alpha: true, rug: 0.5 });
    pq(L, [0, 3.9, -0.78], [1.62, 0.7], texToit(), { M: B, alpha: true, rug: 0.5, r: [0, PI, 0] });
  }
  // ---- intérieur : tableau de bord, volant, sièges, frein à main
  bx(L, [0, 1.98, 1.2], [3.44, 0.5, 0.72], "#2A2E36", "lisse", undefined, B);
  bx(L, [0, 2.25, 1.0], [3.4, 0.06, 0.4], "#3A3E46", "lisse", undefined, B);
  // volant (côté conducteur, +x)
  const V = tr(B, [0.9, 2.28, 0.78], [-0.45, 0, 0]);
  for (const [p, s] of [[[0, 0.3, 0], [0.62, 0.09, 0.09]], [[0, -0.3, 0], [0.62, 0.09, 0.09]], [[0.3, 0, 0], [0.09, 0.62, 0.09]], [[-0.3, 0, 0], [0.09, 0.62, 0.09]]] as Array<[V3, V3]>) bx(L, p, s, "#1A1A20", "lisse", undefined, V);
  bx(L, [0, 0, 0.02], [0.2, 0.2, 0.08], "#3A3E46", "lisse", undefined, V);
  bx(L, [0.9, 2.12, 1.05], [0.12, 0.12, 0.5], "#1A1A20", "lisse", [-0.45, 0, 0], B);
  for (const s of [1, -1]) {
    const x = s * 0.9;
    bx(L, [x, 0.86, -0.6], [1.08, 0.3, 1.05], ecole ? "#3A4A6A" : "#4A4A52", "mat", undefined, B);
    bx(L, [x, 1.86, -1.2], [1.08, 1.7, 0.26], ecole ? "#3A4A6A" : "#4A4A52", "mat", [-0.12, 0, 0], B);
    bx(L, [x, 2.86, -1.36], [0.62, 0.36, 0.22], ecole ? "#3A4A6A" : "#4A4A52", "mat", [-0.12, 0, 0], B);
  }
  bx(L, [0, 0.86, -2.25], [3.3, 0.3, 0.85], "#4A4A52", "mat", undefined, B);
  bx(L, [0, 1.6, -2.72], [3.3, 1.3, 0.22], "#4A4A52", "mat", undefined, B);
  if (ecole) {
    // boîte à gants (côté passager, -x), couvercle articulé en bas
    const g = a.gants ?? 0;
    bx(L, [-0.9, 1.9, 0.86], [0.96, 0.34, 0.04], "#121418", "mat", undefined, B);
    const G = tr(B, [-0.9, 1.72, 0.82], [-1.45 * g, 0, 0]);
    bx(L, [0, 0.18, 0], [1.0, 0.38, 0.05], "#3A3E46", "lisse", undefined, G);
    bx(L, [0, 0.3, -0.035], [0.22, 0.06, 0.03], "#C8CCD2", "metal", undefined, G);
    // portière conducteur ouverte (S1)
    const p = a.porte ?? 0;
    if (p > 0.001) {
      const D = tr(B, [1.84, 0, 1.25], [0, 1.15 * p, 0]);
      bx(L, [0.08, 1.4, -1.25], [0.14, 0.76, 2.4], coul, "lisse", undefined, D);
    }
  }
}
/** Le frein à main (repère voiture) : levier, relevé `k` 0..1. */
export function freinMain(L: Liste, a: Auto, k: number): void {
  const B = repereAuto(a);
  const F = tr(B, [0, 1.05, -0.05], [0.25 + 0.7 * k, 0, 0]);
  bx(L, [0, 0.0, 0], [0.24, 0.1, 0.5], "#2A2E36", "lisse", undefined, tr(B, [0, 1.0, -0.1]));
  bx(L, [0, 0.0, -0.25], [0.1, 0.1, 0.55], "#3A3E46", "lisse", undefined, F);
  bx(L, [0, 0.0, -0.52], [0.14, 0.14, 0.2], "#D7262E", "lisse", undefined, F);
}
/** Contenu de la boîte à gants qui déborde : 13 feuilles RECALÉ, le livre, le calendrier (repère voiture). */
export function contenuGants(L: Liste, a: Auto, k: number): void {
  if (k <= 0.05) return;
  const B = repereAuto(a);
  // la pile de 13 feuilles « RECALÉ » sur le couvercle ouvert (en éventail ; la feuille du dessus lisible depuis l'habitacle)
  const G = tr(B, [-0.9, 1.72, 0.82], [-1.45, 0, 0]);
  const P = tr(G, [0, 0.2, -0.06], [0, 0, 0]);
  for (let i = 0; i < 13; i++) bx(L, [0.05 * Math.sin(i * 2.1), 0.03 * Math.cos(i * 1.3), -0.01 - (12 - i) * 0.018], [0.46, 0.6, 0.012], "#FBFAF4", "mat", [0, 0, 0.16 * Math.sin(i * 1.7)], P);
  pq(L, [0.05 * Math.sin(12 * 2.1), 0.03 * Math.cos(12 * 1.3), 0.0], [0.45, 0.6], texFeuille(true), { M: tr(P, [0, 0, 0], [0, 0, PI + 0.16 * Math.sin(12 * 1.7)]), rug: 0.7 });
  // le livre et le calendrier, dressés dans la boîte, face au candidat
  const S = tr(B, [-0.9, 2.12, 0.78], [0, PI, 0]);
  const m = Math.min(1, k * 1.3);
  bx(L, [-0.26, 0.08 * m, 0.02], [0.34, 0.46, 0.08], "#1F5FC8", "lisse", [0, 0, 0.12], S);
  pq(L, [-0.26, 0.08 * m, 0.065], [0.34, 0.45], texLivre(), { M: S, r: [0, 0, 0.12], rug: 0.6 });
  bx(L, [0.22, 0.3 * m, 0.0], [0.62, 0.46, 0.02], "#FFFFFF", "mat", [0, 0, -0.06], S);
  pq(L, [0.22, 0.3 * m, 0.015], [0.6, 0.45], texCalendrier(), { M: S, r: [0, 0, -0.06], rug: 0.6 });
}
/** La feuille d'examen du candidat posée sur le tableau de bord (repère voiture) ; `tamponnee` : « RECALÉ ». */
export function feuilleExamen(L: Liste, a: Auto, tamponnee: boolean): void {
  const B = repereAuto(a);
  const M = tr(B, FEUILLE, [-PI / 2 + 0.2, PI, 0.1]);
  bx(L, [0, 0, -0.01], [0.62, 0.84, 0.012], "#FBFAF4", "mat", undefined, M);
  // la face écrite est le côté -z du repère (celui qui regarde vers le haut) ; texte à l'endroit pour qui regarde vers l'avant
  pq(L, [0, 0, 0.018], [0.6, 0.8], texFeuille(tamponnee), { M: tr(M, [0, 0, 0], [PI, 0, 0]), rug: 0.7 });
}

// ------------------------------------------------------------------ Cônes, poubelles, banane
/** Cône de chantier (repère : base). `lum` > 0 : il clignote comme un gyrophare. */
export function figureCone(L: Liste, M: M4, lum = 0, T = 0): void {
  bx(L, [0, 0.05, 0], [0.86, 0.1, 0.86], "#2A2A30", "lisse", undefined, M);
  const on = lum > 0 && Math.sin(T * 18) > 0;
  const coul = on ? "#FF8A2A" : "#FF6A12";
  const k = on ? "lum" : "lisse";
  const L4: Array<[number, number, string]> = [
    [0.24, 0.6, coul],
    [0.44, 0.5, "#FFFFFF"],
    [0.64, 0.38, coul],
    [0.84, 0.28, coul],
    [1.0, 0.18, coul],
  ];
  for (const [y, w, c] of L4) bx(L, [0, y, 0], [w, 0.22, w], c, c === "#FFFFFF" ? "lisse" : k, undefined, M, on ? 2.4 : undefined);
  if (on) for (const r of [0, PI / 2]) pq(L, [0, 0.6, 0], [2.2, 2.2], texHalo("#FF7A1A"), { M: tr(M, [0, 0, 0], [0, r + T * 4, 0]), alpha: true, brut: 1.2 });
}
/** Poubelle à roulettes (repère : base) ; le couvercle est dessiné à part. */
export function figureBac(L: Liste, b: Bac, i: number): void {
  const coul = ["#3F8A5A", "#2A6AD8", "#3F8A5A", "#E2B33C", "#3F8A5A"][i % 5];
  const p: V3 = b.couche ? [b.p[0], 0.46, b.p[2]] : b.p;
  const M = tr(null, p, b.r);
  bx(L, [0, b.couche ? 0 : 0.6, 0], [0.92, 1.2, 0.86], coul, "lisse", undefined, M);
  bx(L, [0, b.couche ? -0.55 : 0.08, -0.46], [0.9, 0.12, 0.08], "#2A2A30", "lisse", undefined, M);
  if (b.couvercle) bx(L, b.couvercle.p, [1.0, 0.1, 0.94], coul, "lisse", b.couvercle.r);
  if (b.couche) {
    // déchets renversés
    for (let k = 0; k < 6; k++) bx(L, [p[0] + Math.sin(i * 3 + k * 1.7) * 1.1, 0.08, p[2] + Math.cos(i * 2 + k * 2.3) * 1.1], [0.22, 0.14, 0.18], ["#F2F2EE", "#C8643A", "#7FCBFF", "#F2D23A"][k % 4], "mat", [0, k, 0]);
  }
}
/** Peau de banane (repère : centre) : trois lanières jaunes ouvertes. */
export function peauBanane(L: Liste, M: M4, e = 1): void {
  bx(L, [0, 0, 0], [0.16 * e, 0.16 * e, 0.12 * e], "#F2D23A", "lisse", undefined, M);
  for (const [rz, rx] of [[0, 0], [2.1, 0.3], [-2.1, 0.3], [PI, 0.2]] as Array<[number, number]>) {
    const P = tr(M, [0, 0, 0], [rx, 0, rz]);
    bx(L, [0, 0.24 * e, 0], [0.12 * e, 0.42 * e, 0.05 * e], "#F2D23A", "lisse", undefined, P);
    bx(L, [0, 0.46 * e, 0], [0.08 * e, 0.06 * e, 0.05 * e], "#5A4A2A", "mat", undefined, P);
  }
}
