/**
 * « Règle n°14 » (arbres) — les personnages, en blocs (boîtes, cylindres, sphères ; visages en texture expressive), sur le squelette du
 * monde « fleurs » (≈ 2,9 u). Apparence IDENTIQUE d'un plan à l'autre :
 *   - le NARRATEUR (12 ans, × 0,8 ; à 5 ans × 0,5) : duffle-coat bleu marine à brandebourgs, écharpe orange, cheveux châtains en bataille,
 *     moufles marron, pantalon gris, bottines brunes ;
 *   - PAPA (× 1,08) : barbe brune, chemise de bûcheron à carreaux rouges et noirs, gilet sans manches brun, bonnet gris, jean, bottes ;
 *     il MAIGRIT (`maigre`, 0 → 0,8) : buste et bras plus fins, joues creuses, cernes ;
 *   - les INSPECTRICES : long manteau vert bouteille jusqu'aux chevilles, chapeau rond, écharpe grise, gants noirs ; porte-documents,
 *     bombe de peinture rouge, mètre-ruban jaune, tampon ;
 *   - voisins et voisines (bonnets, foulards, manteaux de couleurs), un père, deux enfants, un bébé emmailloté.
 * Main droite : lanterne, bombe, tampon, mètre, sécateur, valise (et la scie quand il n'a pas de lanterne) ; main gauche : porte-documents,
 * branche, bébé. Aucun logo, aucune marque.
 */
import type { Act } from "./histoire";
import { teteDe } from "./histoire";
import { bx, cy, face, pq, sp, tube, type Fam, type ListeO } from "./objets";
import { PI, pt, squelette, tr, type M4, type V3 } from "./poses";
import { solY } from "./monde";
import { texCarreaux, texEtoile, texVisage } from "./toile";

export const C = {
  marine: "#1F2B4E",
  marineF: "#18223E",
  orange: "#E8742A",
  orangeF: "#C85A1E",
  chatain: "#7A4A2A",
  moufle: "#6A4228",
  grisP: "#5A5E66",
  botte: "#4A3020",
  peauF: "#F0C6A2",
  peauP: "#E0AC88",
  barbe: "#5A3A22",
  rouge: "#B4262A",
  gilet: "#4A4030",
  giletF: "#3A3226",
  bonnetP: "#7A7E84",
  jean: "#2E3A52",
  vert: "#26603F",
  vertF: "#1D4C33",
  chapeauI: "#1A3326",
  echarpeI: "#8E9298",
  gant: "#1A1A1E",
};
const HAUTS = ["#3E6EA8", "#B8463E", "#6C8A3E", "#7A5AA0", "#C88A2E", "#2E8A8A", "#9A4A6A", "#4A5A8A"];
const BAS = ["#33405E", "#4A3E36", "#2E3A4A", "#5A4A3A"];
const BONNETS = ["#C8322E", "#2E6EA8", "#E8E2D6", "#3E8A4E", "#D8A21E"];
const CHEVEUX = ["#3A2A20", "#6E4A2E", "#1E1E22", "#C99A4A", "#8A8A8A", "#B8562E"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];

type Sq = ReturnType<typeof squelette>;
type Style = { peau: string; haut: string; manche: string; cuisse: string; mollet: string; pied: string; main: string; jupe?: string; longue?: boolean; poil: string };
function style(a: Act): Style {
  const v = a.v;
  const peau = PEAUX[v % PEAUX.length];
  const haut = HAUTS[v % HAUTS.length];
  const bas = BAS[v % BAS.length];
  const s: Style = { peau, haut, manche: haut, cuisse: bas, mollet: bas, pied: "#2A2622", main: "#3A3434", poil: CHEVEUX[v % CHEVEUX.length] };
  switch (a.role) {
    case "fils":
      return { peau: C.peauF, haut: C.marine, manche: C.marine, cuisse: C.grisP, mollet: C.grisP, pied: C.botte, main: C.moufle, poil: C.chatain };
    case "papa":
      return { peau: C.peauP, haut: C.rouge, manche: C.rouge, cuisse: C.jean, mollet: C.jean, pied: C.botte, main: C.peauP, poil: C.barbe };
    case "insp":
      return { peau: ["#EAC4A4", "#D2A07C"][v % 2], haut: C.vert, manche: C.vert, cuisse: C.vert, mollet: "#24262C", pied: "#141418", main: C.gant, jupe: C.vert, longue: true, poil: ["#9A9A9E", "#3A2A22"][v % 2] };
    case "voisine":
      return { ...s, jupe: BAS[(v + 1) % BAS.length], longue: v % 2 === 0, mollet: "#3A2E2A", main: "#5A3A3A" };
    case "enfant":
      return { ...s, peau: PEAUX[(v * 2 + 1) % PEAUX.length], haut: ["#E8B83A", "#3E8AC8", "#C8506A"][v % 3], manche: ["#E8B83A", "#3E8AC8", "#C8506A"][v % 3], cuisse: "#3E4E7A", mollet: "#3E4E7A", main: "#E8E2D6" };
    default:
      return s;
  }
}

/** Cheveux en bataille du narrateur (mèches inclinées). */
function cheveuxFils(L: ListeO, H: M4, fam: Fam): void {
  const c = C.chatain;
  bx(L, [0, 0.84, -0.02], [0.9, 0.18, 0.9], c, fam, undefined, H);
  bx(L, [0, 0.52, -0.44], [0.9, 0.72, 0.12], c, fam, undefined, H);
  for (const s of [-1, 1]) bx(L, [s * 0.44, 0.62, -0.1], [0.08, 0.42, 0.56], c, fam, undefined, H);
  const meches: Array<[V3, V3]> = [
    [[-0.22, 0.96, 0.12], [0.3, 0.2, -0.5]],
    [[0.18, 0.98, 0.05], [-0.4, 0.3, 0.45]],
    [[0.0, 1.0, -0.2], [0.5, 0, 0.2]],
    [[-0.3, 0.92, -0.3], [0.2, 0.5, -0.6]],
    [[0.32, 0.9, -0.22], [-0.3, -0.4, 0.6]],
  ];
  for (const [p, r] of meches) bx(L, p, [0.34, 0.16, 0.3], c, fam, r, H);
  // frange qui tombe sur le front (au-dessus des sourcils)
  for (const [x, r] of [[-0.24, 0.3], [0.02, -0.15], [0.26, 0.25]] as Array<[number, number]>) bx(L, [x, 0.76, 0.4], [0.26, 0.14, 0.08], c, fam, [0.25, 0, r], H);
}
/** Écharpe orange (tour du cou + pan sur la poitrine). */
function echarpeFils(L: ListeO, sq: Sq, fam: Fam): void {
  bx(L, [0, 1.02, 0], [0.98, 0.18, 0.6], C.orange, fam, undefined, sq.torse);
  bx(L, [0.2, 0.72, 0.29], [0.2, 0.5, 0.06], C.orange, fam, [0, 0, 0.06], sq.torse);
  bx(L, [0.22, 0.44, 0.3], [0.22, 0.08, 0.06], C.orangeF, fam, undefined, sq.torse);
}
/** Le CORPS d'un personnage (famille `fam`). */
function corps(L: ListeO, sq: Sq, a: Act, fam: Fam): void {
  const st = style(a);
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3) => bx(L, p, s, col, fam, r, M);
  const role = a.role;
  const m = a.maigre ?? 0;
  const fin = role === "papa" ? 1 - 0.16 * m : 1;
  // jambes et bras
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    B([0, -0.2375, 0], [0.44 * fin, 0.475, 0.44 * fin], st.cuisse, j);
    B([0, -0.1675, 0], [0.43 * fin, 0.335, 0.43 * fin], st.mollet, g);
    if (role === "fils" || role === "papa" || role === "insp") B([0, -0.26, 0.02], [0.47, 0.36, 0.49], st.pied, g);
    B([0, -0.42, 0.07], [0.48, 0.12, 0.7], st.pied, g);
  }
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    B([0, -0.15, 0], [0.44 * fin, 0.52, 0.44 * fin], st.haut, b);
    B([0, -0.17, 0], [0.43 * fin, 0.34, 0.43 * fin], st.manche, k);
    if (role === "fils") B([0, -0.44, 0.02], [0.42, 0.22, 0.44], st.main, k);
    else if (role === "papa") {
      // poignet de chemise noir, main nue
      B([0, -0.33, 0], [0.45 * fin, 0.06, 0.45 * fin], "#1E1618", k);
      B([0, -0.43, 0], [0.34, 0.15, 0.36], st.main, k);
    } else B([0, -0.435, 0], [0.38, 0.15, 0.38], st.main, k);
  }
  // torse et bassin
  if (role === "papa") {
    const w = 0.94 * fin;
    const p = 0.5 * (1 - 0.18 * m);
    B([0, 0.5, 0], [w, 1.0, p], C.rouge, sq.torse);
    // carreaux : devant et dos (plaques un peu décollées)
    pq(L, [0, 0.5, p / 2 + 0.02], [w * 0.98, 0.98], texCarreaux([2, 2]), { M: sq.torse, rug: 0.9 });
    pq(L, [0, 0.5, -p / 2 - 0.02], [w * 0.98, 0.98], texCarreaux([2, 2]), { M: sq.torse, r: [0, PI, 0], rug: 0.9 });
    for (const [b] of [[sq.brasG], [sq.brasD]] as Array<[M4]>) pq(L, [0, -0.15, 0.24 * fin], [0.42 * fin, 0.5], texCarreaux([1, 1]), { M: b, rug: 0.9 });
    // gilet sans manches (dos et deux pans devant, ouverts)
    B([0, 0.52, -p / 2 - 0.06], [w + 0.06, 0.92, 0.08], C.gilet, sq.torse);
    for (const s of [-1, 1]) {
      B([s * (w / 2 - 0.12), 0.52, p / 2 + 0.07], [0.26, 0.92, 0.08], C.gilet, sq.torse);
      B([s * (w / 2 + 0.03), 0.52, 0], [0.08, 0.92, p + 0.2], C.giletF, sq.torse);
    }
    B([0, -0.02, 0], [w + 0.02, 0.16, p + 0.04], "#2A2220", sq.bassin);
    B([0, -0.02, 0], [0.92 * fin + 0.04, 0.14, 0.52], st.cuisse, sq.bassin);
  } else {
    B([0, 0.5, 0], [0.94, 1.0, 0.5], st.haut, sq.torse);
    if (st.jupe) {
      if (st.longue) {
        B([0, -0.16, 0], [1.02, 0.42, 0.58], st.jupe, sq.bassin);
        B([0, -0.5, 0], [1.16, 0.36, 0.64], st.jupe, sq.bassin);
        B([0, -0.8, 0], [1.28, 0.3, 0.72], role === "insp" ? C.vertF : st.jupe, sq.bassin);
      } else {
        B([0, -0.24, 0], [1.02, 0.5, 0.58], st.jupe, sq.bassin);
        B([0, -0.48, 0], [1.12, 0.12, 0.62], st.jupe, sq.bassin);
      }
    } else if (role === "fils") {
      // duffle-coat jusqu'à mi-cuisse, brandebourgs (bûchettes claires), capuche dans le dos
      B([0, -0.2, 0], [1.02, 0.5, 0.58], C.marine, sq.bassin);
      B([0, -0.42, 0], [1.06, 0.08, 0.62], C.marineF, sq.bassin);
      for (let i = 0; i < 3; i++) cy(L, [0.0, 0.66 - i * 0.28, 0.28], [0.06, 0.26, 0.06], "#D8C8A0", fam, [0, 0, PI / 2], sq.torse);
      B([0, 0.86, -0.3], [0.7, 0.4, 0.14], C.marineF, sq.torse);
    } else B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
  }
  // tête
  const H = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, H);
  switch (role) {
    case "fils":
      cheveuxFils(L, H, fam);
      echarpeFils(L, sq, fam);
      break;
    case "papa": {
      // bonnet gris à revers ; barbe brune (menton, mâchoires) ; col de chemise
      B([0, 0.56, -0.43], [0.86, 0.3, 0.08], C.barbe, H);
      B([0, 0.8, 0], [0.9, 0.22, 0.9], "#6A6E74", H);
      B([0, 0.98, -0.02], [0.84, 0.2, 0.84], C.bonnetP, H);
      B([0, 1.1, -0.04], [0.64, 0.1, 0.64], C.bonnetP, H);
      B([0, 0.03, 0.36], [0.74, 0.14, 0.14], C.barbe, H);
      B([0, -0.04, 0.2], [0.7, 0.1, 0.4], C.barbe, H);
      for (const s of [-1, 1]) B([s * 0.37, 0.2, 0.28], [0.1, 0.4, 0.26], C.barbe, H);
      B([0, 1.02, 0], [0.7, 0.1, 0.5], "#1E1618", sq.torse);
      break;
    }
    case "insp": {
      // chignon ou cheveux courts, chapeau rond (bord, calotte, ruban), écharpe grise
      B([0, 0.58, -0.43], [0.86, 0.34, 0.08], st.poil, H);
      if (a.v % 2 === 0) sp(L, [0, 0.45, -0.52], [0.34, 0.3, 0.26], st.poil, fam, undefined, H);
      cy(L, [0, 0.84, 0], [1.34, 0.06, 1.34], C.chapeauI, fam, undefined, H);
      sp(L, [0, 0.96, 0], [0.86, 0.5, 0.86], C.chapeauI, fam, undefined, H);
      cy(L, [0, 0.9, 0], [0.88, 0.08, 0.88], "#3A1E1E", fam, undefined, H);
      B([0, 1.0, 0], [1.0, 0.24, 0.6], C.echarpeI, sq.torse);
      B([-0.22, 0.62, 0.29], [0.22, 0.62, 0.06], C.echarpeI, sq.torse, [0, 0, -0.06]);
      // boutons du manteau
      for (let i = 0; i < 4; i++) sp(L, [0.0, 0.74 - i * 0.24, 0.26], [0.08, 0.08, 0.04], "#C8A040", fam, undefined, sq.torse);
      break;
    }
    case "voisine": {
      B([0, 0.86, -0.02], [0.94, 0.2, 0.94], BONNETS[a.v % BONNETS.length], H);
      B([0, 0.6, -0.46], [0.9, 0.5, 0.1], BONNETS[a.v % BONNETS.length], H);
      B([0, 0.3, -0.56], [0.24, 0.3, 0.14], BONNETS[a.v % BONNETS.length], H, [0.4, 0, PI / 4]);
      B([0, 0.98, 0], [0.98, 0.16, 0.56], "#E8E2D6", sq.torse);
      break;
    }
    default: {
      // bonnet de laine (voisin, père, enfant)
      B([0, 0.56, -0.43], [0.86, 0.36, 0.08], st.poil, H);
      B([0, 0.86, 0], [0.9, 0.24, 0.9], BONNETS[(a.v + 2) % BONNETS.length], H);
      B([0, 1.02, -0.02], [0.78, 0.16, 0.78], BONNETS[(a.v + 2) % BONNETS.length], H);
      B([0, 0.98, 0], [0.98, 0.16, 0.56], BONNETS[(a.v + 4) % BONNETS.length], sq.torse);
    }
  }
}
/** Atténuation des halos additifs tout près de la caméra : 0,2 à moins d'un mètre, 1 au-delà de 6. */
const prox = (cam: V3, p: V3) => Math.min(1, Math.max(0.2, (Math.hypot(cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]) - 1) / 5));
/** Petite branche (grise du chêne, ou rouge de l'érable avec ses feuilles) tenue dans la main, repère de l'avant-bras. */
function rameau(L: ListeO, M: M4, rouge: boolean, fam: Fam): void {
  const c = rouge ? "#7A3A22" : "#8A847A";
  const a = pt(M, [0, -0.48, 0.05]);
  const b = pt(M, [0, -0.62, 0.95]);
  const m2 = pt(M, [0, -0.56, 0.55]);
  tube(L, a, b, 0.05, c, fam);
  tube(L, m2, pt(M, [0.22, -0.4, 0.85]), 0.03, c, fam);
  tube(L, m2, pt(M, [-0.2, -0.74, 0.8]), 0.03, c, fam);
  if (rouge) for (const p of [b, pt(M, [0.22, -0.4, 0.85]), pt(M, [-0.2, -0.74, 0.8]), pt(M, [0.08, -0.6, 0.72])]) sp(L, p, [0.17, 0.06, 0.15], "#E0442A", fam, [0.4, 0.3, 0.2]);
}
/** Objets tenus. */
function objets(L: ListeO, Lh: ListeO, sq: Sq, a: Act, fam: Fam, cam: V3 | null, T: number): void {
  const t = a.tient;
  if (!t) return;
  const mD = pt(sq.coudeD, [0, -0.5, 0.04]);
  const mG = pt(sq.coudeG, [0, -0.5, 0.04]);
  if (t.lanterne) {
    const M = tr(null, [mD[0], mD[1] - 0.3, mD[2]]);
    bx(L, [0, 0.24, 0], [0.05, 0.16, 0.05], "#2A2A2E", "metal", undefined, M);
    bx(L, [0, 0.15, 0], [0.32, 0.05, 0.32], "#2A2A2E", "metal", undefined, M);
    bx(L, [0, -0.17, 0], [0.32, 0.05, 0.32], "#2A2A2E", "metal", undefined, M);
    for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) bx(L, [x, 0, z], [0.03, 0.32, 0.03], "#2A2A2E", "metal", undefined, M);
    bx(L, [0, -0.01, 0], [0.24, 0.28, 0.24], "#FFC870", "lum", undefined, M, 2.4);
    if (cam) {
      const kp = prox(cam, mD);
      face(Lh, [mD[0], mD[1] - 0.3, mD[2]], 1.6 * (0.5 + 0.5 * kp), 0.55 * kp, cam);
    }
  }
  if (t.scie) {
    // la scie : dans la main droite (lame vers l'avant) ; pendue à la main gauche quand la droite tient la lanterne
    const M = t.lanterne ? sq.coudeG : sq.coudeD;
    bx(L, [0, -0.5, 0.02], [0.09, 0.18, 0.18], "#6A3E22", fam, undefined, M);
    bx(L, [0, t.lanterne ? -0.95 : -0.52, t.lanterne ? 0.05 : 0.48], t.lanterne ? [0.025, 0.8, 0.12] : [0.025, 0.12, 0.8], "#B8BCC4", "metal", undefined, M);
  }
  if (t.secateur) {
    bx(L, [0.04, -0.52, 0.06], [0.05, 0.08, 0.26], "#C8322E", fam, undefined, sq.coudeD);
    bx(L, [-0.04, -0.52, 0.06], [0.05, 0.08, 0.26], "#C8322E", fam, undefined, sq.coudeD);
    bx(L, [0, -0.52, 0.27], [0.04, 0.05, 0.2], "#C8CCD4", "metal", undefined, sq.coudeD);
  }
  if (t.branche) rameau(L, sq.coudeG, t.branche === "rouge", fam);
  if (t.bombe) {
    // bombe de peinture rouge, buse blanche
    cy(L, [0, -0.6, 0.06], [0.15, 0.32, 0.15], "#D0281E", "lisse", undefined, sq.coudeD);
    cy(L, [0, -0.8, 0.06], [0.11, 0.08, 0.11], "#F2F2F2", "lisse", undefined, sq.coudeD);
  }
  if (t.tampon) {
    cy(L, [0, -0.55, 0.05], [0.09, 0.2, 0.09], "#8A5A32", fam, undefined, sq.coudeD);
    bx(L, [0, -0.7, 0.05], [0.24, 0.08, 0.18], "#2A2A30", fam, undefined, sq.coudeD);
  }
  if (t.metre) {
    bx(L, [0, -0.56, 0.06], [0.16, 0.2, 0.2], "#F2C230", "lisse", undefined, sq.coudeD);
    tube(L, mD, t.metre, 0.035, "#F6DA4A", "lisse");
  }
  if (t.dossier) {
    // porte-documents contre la poitrine, une feuille blanche
    const M = tr(sq.coudeG, [0.08, -0.52, 0.26], [-1.0, 0, 0]);
    bx(L, [0, 0, 0], [0.5, 0.04, 0.66], "#6A4A2E", fam, undefined, M);
    bx(L, [0, 0.03, 0.02], [0.42, 0.02, 0.56], "#F2EEE4", fam, undefined, M);
    bx(L, [0, 0.05, -0.28], [0.2, 0.04, 0.06], "#B8BCC4", "metal", undefined, M);
  }
  if (t.valise) {
    const M = tr(null, [mD[0], mD[1] - 0.32, mD[2]], [0, a.ry, 0]);
    bx(L, [0, 0, 0], [0.22, 0.5, 0.66], "#7A4A2A", fam, undefined, M);
    bx(L, [0, 0, 0], [0.24, 0.52, 0.06], "#5A3420", fam, undefined, M);
    bx(L, [0, 0.29, 0], [0.06, 0.08, 0.2], "#2A2220", fam, undefined, M);
  }
  if (t.petiteValise) {
    const M = tr(null, [mD[0], mD[1] - 0.24, mD[2]], [0, a.ry, 0]);
    bx(L, [0, 0, 0], [0.2, 0.38, 0.5], "#B8403A", fam, undefined, M);
    bx(L, [0, 0.21, 0], [0.05, 0.06, 0.16], "#2A2220", fam, undefined, M);
  }
  if (t.arbuste !== undefined) {
    // le petit arbre du nouveau-né, tenu droit entre les deux mains, motte de terre au pied (qui descend dans le trou)
    const mx = (mD[0] + mG[0]) / 2;
    const mz = (mD[2] + mG[2]) / 2;
    const y0 = solY(mx) - 0.35 * (1 - t.arbuste);
    sp(L, [mx, y0 + 0.12, mz], [0.5, 0.36, 0.5], "#5A3E2A", fam);
    tube(L, [mx, y0, mz], [mx, y0 + 1.9, mz], 0.07, "#8A7A66", fam);
    for (const [h, az, l] of [[1.0, 0.4, 0.5], [1.3, 2.6, 0.45], [1.6, 4.4, 0.4], [1.8, 1.4, 0.3]]) tube(L, [mx, y0 + h, mz], [mx + Math.sin(az) * l, y0 + h + 0.3, mz + Math.cos(az) * l], 0.035, "#8A7A66", fam);
  }
  if (t.bebe) {
    const M = tr(sq.coudeG, [0.1, -0.45, 0.32], [0.3, 0, -1.2]);
    sp(L, [0, 0, 0], [0.42, 0.75, 0.42], "#F6DC72", fam, undefined, M);
    sp(L, [0, 0.42, 0.05], [0.3, 0.3, 0.3], "#F6D6BC", fam, undefined, M);
    sp(L, [0, 0.5, -0.04], [0.34, 0.24, 0.34], "#F6DC72", fam, undefined, M);
  }
  void T;
}

// ================================================================== Personnage
/** Dessine un personnage ; `Lh` reçoit les halos additifs (lanterne). */
export function figure(L: ListeO, Lh: ListeO, a: Act, cam: V3 | null, T: number): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const st = style(a);
  if (a.role === "buste" || a.buste) {
    // tête et épaules seulement (accoudé à une fenêtre) : pas d'ombre portée
    const fam: Fam = "sans";
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, fam, undefined, sq.tete);
    if (a.role === "fils") {
      cheveuxFils(L, sq.tete, fam);
      bx(L, [0, 0.72, 0], [1.1, 0.56, 0.44], C.marine, fam, undefined, sq.torse);
      echarpeFils(L, sq, fam);
    } else {
      bx(L, [0, 0.84, -0.02], [0.88, 0.16, 0.88], st.poil, fam, undefined, sq.tete);
      bx(L, [0, 0.55, -0.43], [0.88, 0.58, 0.1], st.poil, fam, undefined, sq.tete);
      bx(L, [0, 0.72, 0], [1.1, 0.56, 0.44], st.haut, fam, undefined, sq.torse);
    }
  } else {
    corps(L, sq, a, "mat");
    objets(L, Lh, sq, a, "mat", cam, T);
  }
  const iris = a.role === "fils" ? "#6A4A2A" : a.role === "papa" ? "#4A6A7A" : undefined;
  const poil = a.role === "papa" ? C.barbe : a.role === "fils" ? C.chatain : st.poil;
  const traits = a.role === "papa" ? [...(a.face.traits ?? []), "moustache" as const] : a.face.traits;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits, poil, iris }), { M: sq.tete });
}
/** Une étincelle dorée (plaque additive tournée vers la caméra). */
export function etincelle(L: ListeO, p: V3, s: number, k: number, cam: V3): void {
  face(L, p, s, k, cam, texEtoile());
}
export { teteDe };
