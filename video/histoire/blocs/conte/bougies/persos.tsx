/**
 * « Règle n°13 » (bougies) — les personnages, en blocs (boîtes, cylindres, sphères ; visages en texture expressive), sur le squelette du monde
 * « fleurs » (≈ 2,9 u). Apparence IDENTIQUE d'un plan à l'autre :
 *   - le NARRATEUR (12 ans, × 0,8 ; à 5 ans × 0,52) : bonnet jaune moutarde à pompon, manteau vert sapin, écharpe rayée rouge et blanc,
 *     moufles grises, pantalon gris, bottes brunes ;
 *   - SA MÈRE : manteau de laine rouge brique jusqu'aux mollets, col crème, longue tresse châtain dans le dos, mitaines ; dans le souvenir
 *     (« jeune ») : chemise de nuit crème, même tresse ;
 *   - les VEILLEURS (× 1,08) : long manteau gris anthracite jusqu'aux chevilles, chapeau rond à large bord, écharpe bordeaux, gants noirs,
 *     lanterne à la ceinture ; un long ÉTEIGNOIR de laiton (perche et petite cloche) ; le registre de cuir ;
 *   - voisins et voisines (bonnets, foulards, manteaux de couleurs), un père et un enfant, deux bébés emmaillotés (jaune, rose).
 * Aucun logo, aucune marque.
 */
import type { Act } from "./histoire";
import { teteDe } from "./histoire";
import { bx, cy, face, pq, sp, tube, type Fam, type ListeO } from "./objets";
import { PI, pt, squelette, tr, type M4, type V3 } from "./poses";
import { texEtoile, texRegistre, texVisage, RATIO_REGISTRE } from "./toile";

export const C = {
  bonnet: "#D8A21E",
  bonnetF: "#B8841A",
  vert: "#1F5A3A",
  vertF: "#174A30",
  gris: "#4A4E58",
  moufle: "#8A8E96",
  botte: "#5A3A26",
  peauF: "#F2C8A6",
  poilF: "#5A3A24",
  brique: "#A8432E",
  briqueF: "#8A3424",
  creme: "#EFE4CC",
  tresse: "#7A4A2A",
  peauM: "#EEC6A4",
  mitaine: "#6E3A2E",
  anthracite: "#3A3E46",
  anthraciteF: "#2E3138",
  chapeau: "#1E2026",
  bordeaux: "#6A2A30",
  laiton: "#C8A040",
  nuit: "#F2E8D8",
};
const HAUTS = ["#3E6EA8", "#B8463E", "#6C8A3E", "#7A5AA0", "#C88A2E", "#2E8A8A", "#9A4A6A", "#4A5A8A"];
const BAS = ["#33405E", "#4A3E36", "#2E3A4A", "#5A4A3A"];
const BONNETS = ["#C8322E", "#2E6EA8", "#E8E2D6", "#3E8A4E", "#D86A2E"];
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
      return { peau: C.peauF, haut: C.vert, manche: C.vert, cuisse: C.gris, mollet: C.gris, pied: C.botte, main: C.moufle, poil: C.poilF };
    case "mere":
      return { peau: C.peauM, haut: C.brique, manche: C.brique, cuisse: C.brique, mollet: "#3A2A26", pied: "#2E2420", main: C.mitaine, jupe: C.brique, longue: true, poil: C.tresse };
    case "jeune":
      return { peau: C.peauM, haut: C.nuit, manche: C.nuit, cuisse: C.nuit, mollet: C.nuit, pied: C.nuit, main: C.peauM, jupe: C.nuit, longue: true, poil: C.tresse };
    case "veilleur":
      return { peau: ["#E8C0A0", "#D9A27A", "#C89070"][v % 3], haut: C.anthracite, manche: C.anthracite, cuisse: C.anthracite, mollet: "#24262C", pied: "#141418", main: "#141418", jupe: C.anthracite, longue: true, poil: ["#3A3A3E", "#8A8A8A", "#5A4A3A"][v % 3] };
    case "voisine":
      return { ...s, jupe: BAS[(v + 1) % BAS.length], longue: v % 2 === 0, mollet: "#3A2E2A", main: "#5A3A3A" };
    case "enfant":
      return { ...s, peau: PEAUX[(v * 2 + 1) % PEAUX.length], haut: "#E86A3A", manche: "#E86A3A", cuisse: "#3E5EA8", mollet: "#3E5EA8", main: "#E8E2D6" };
    case "bebe":
      return { peau: "#F6D6BC", haut: v === 2 ? "#F6B8C8" : "#F6DC72", manche: "#F6DC72", cuisse: "#FFF8EE", mollet: "#FFF8EE", pied: "#FFF8EE", main: "#F6D6BC", poil: "#7A4A2A" };
    default:
      return s;
  }
}

/** Le CORPS d'un personnage (famille `fam`). */
function corps(L: ListeO, sq: Sq, a: Act, fam: Fam): void {
  const st = style(a);
  const B = (p: V3, s: V3, col: string, M: M4, r?: V3) => bx(L, p, s, col, fam, r, M);
  const role = a.role;
  // jambes (bottes) et bras (mains = moufles, mitaines, gants)
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    B([0, -0.2375, 0], [0.44, 0.475, 0.44], st.cuisse, j);
    B([0, -0.1675, 0], [0.43, 0.335, 0.43], st.mollet, g);
    if (role === "fils" || role === "veilleur" || role === "mere") B([0, -0.24, 0.02], [0.48, 0.4, 0.5], st.pied, g);
    B([0, -0.42, 0.07], [0.48, 0.12, 0.7], st.pied, g);
  }
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    B([0, -0.15, 0], [0.44, 0.52, 0.44], st.haut, b);
    B([0, -0.17, 0], [0.43, 0.34, 0.43], st.manche, k);
    if (role === "fils") B([0, -0.44, 0.02], [0.42, 0.22, 0.44], st.main, k);
    else if (role === "mere") {
      B([0, -0.42, 0], [0.4, 0.13, 0.4], st.main, k);
      B([0, -0.51, 0.02], [0.36, 0.07, 0.36], st.peau, k);
    } else B([0, -0.435, 0], [0.38, 0.15, 0.38], st.main, k);
  }
  // torse, bassin, manteau long
  B([0, 0.5, 0], [0.94, 1.0, 0.5], st.haut, sq.torse);
  if (st.jupe) {
    if (st.longue) {
      B([0, -0.16, 0], [1.02, 0.42, 0.58], st.jupe, sq.bassin);
      B([0, -0.5, 0], [1.16, 0.36, 0.64], st.jupe, sq.bassin);
      B([0, -0.78, 0], [role === "veilleur" ? 1.3 : 1.28, 0.26, 0.72], role === "mere" ? C.briqueF : role === "veilleur" ? C.anthraciteF : st.jupe, sq.bassin);
    } else {
      B([0, -0.24, 0], [1.02, 0.5, 0.58], st.jupe, sq.bassin);
      B([0, -0.48, 0], [1.12, 0.12, 0.62], st.jupe, sq.bassin);
    }
  } else if (role === "fils") {
    // manteau vert jusqu'à mi-cuisse, boutons
    B([0, -0.18, 0], [1.0, 0.46, 0.56], C.vert, sq.bassin);
    B([0, -0.38, 0], [1.04, 0.08, 0.6], C.vertF, sq.bassin);
    for (let i = 0; i < 3; i++) sp(L, [0.0, 0.75 - i * 0.26, 0.26], [0.08, 0.08, 0.04], "#E8D8A8", fam, undefined, sq.torse);
  } else B([0, -0.02, 0], [0.95, 0.14, 0.5], st.cuisse, sq.bassin);
  // tête
  const H = sq.tete;
  B([0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, H);
  switch (role) {
    case "fils": {
      // bonnet jaune moutarde à revers et pompon ; mèches brunes ; écharpe rayée rouge et blanc (tour du cou + pan sur la poitrine)
      B([0, 0.56, -0.43], [0.86, 0.36, 0.08], st.poil, H);
      for (const s of [-1, 1]) B([s * 0.43, 0.62, -0.1], [0.06, 0.28, 0.5], st.poil, H);
      B([0, 0.8, 0], [0.92, 0.22, 0.92], C.bonnetF, H);
      B([0, 0.98, -0.02], [0.86, 0.22, 0.86], C.bonnet, H);
      B([0, 1.12, -0.04], [0.68, 0.12, 0.68], C.bonnet, H);
      sp(L, [0, 1.3, -0.06], [0.3, 0.3, 0.3], "#F0D060", fam, undefined, H);
      for (let i = 0; i < 5; i++) B([0.18, 0.86 - i * 0.12, 0.28], [0.2, 0.12, 0.06], i % 2 ? "#F4F0EA" : "#C8322E", sq.torse);
      B([0, 1.05, 0], [0.98, 0.14, 0.58], "#C8322E", sq.torse);
      B([0, 0.94, 0], [0.98, 0.08, 0.58], "#F4F0EA", sq.torse);
      break;
    }
    case "mere":
    case "jeune": {
      // cheveux châtains tirés en arrière, longue tresse dans le dos (jusqu'au bas du dos), col crème (mère)
      B([0, 0.85, -0.02], [0.9, 0.16, 0.9], st.poil, H);
      B([0, 0.5, -0.45], [0.9, 0.78, 0.12], st.poil, H);
      for (const s of [-1, 1]) B([s * 0.45, 0.6, -0.12], [0.08, 0.46, 0.6], st.poil, H);
      B([0.0, 0.78, 0.42], [0.6, 0.12, 0.06], st.poil, H, [0, 0, -0.08]);
      for (let i = 0; i < 6; i++) B([0.04 * Math.sin(i), 0.15 - i * 0.24, -0.5 - 0.02 * i], [0.2 - 0.012 * i, 0.24, 0.2 - 0.012 * i], i % 2 ? "#6A3E22" : st.poil, H, [0, 0, (i % 2 ? 1 : -1) * 0.3]);
      sp(L, [0, -1.28, -0.6], [0.14, 0.14, 0.14], "#C8322E", fam, undefined, H);
      if (role === "mere") {
        B([0, 0.92, 0.02], [1.0, 0.18, 0.58], C.creme, sq.torse);
        for (let i = 0; i < 4; i++) sp(L, [0.0, 0.72 - i * 0.24, 0.26], [0.08, 0.08, 0.04], "#3A2420", fam, undefined, sq.torse);
        B([0, 0.08, 0], [1.0, 0.12, 0.54], C.briqueF, sq.torse);
      }
      break;
    }
    case "veilleur": {
      // chapeau rond à large bord, écharpe bordeaux, lanterne à la ceinture
      B([0, 0.58, -0.43], [0.86, 0.34, 0.08], st.poil, H);
      cy(L, [0, 0.86, 0], [1.6, 0.07, 1.6], C.chapeau, fam, undefined, H);
      cy(L, [0, 1.1, 0], [0.88, 0.48, 0.88], C.chapeau, fam, undefined, H);
      cy(L, [0, 0.92, 0], [0.9, 0.08, 0.9], C.bordeaux, fam, undefined, H);
      B([0, 1.0, 0], [1.0, 0.24, 0.6], C.bordeaux, sq.torse);
      B([0.22, 0.6, 0.27], [0.22, 0.66, 0.06], C.bordeaux, sq.torse, [0, 0, 0.08]);
      B([0, 0.12, 0], [0.98, 0.1, 0.54], "#1A1A1E", sq.torse);
      if (!a.tient?.lanterne) {
        const M = tr(sq.bassin, [0.5, -0.05, 0.22]);
        bx(L, [0, 0, 0], [0.2, 0.3, 0.2], "#2A2A2E", "metal", undefined, M);
        bx(L, [0, 0, 0], [0.14, 0.2, 0.14], "#FFC870", "lum", undefined, M, 2.0);
      }
      break;
    }
    case "voisine": {
      // foulard noué
      B([0, 0.86, -0.02], [0.94, 0.2, 0.94], BONNETS[a.v % BONNETS.length], H);
      B([0, 0.6, -0.46], [0.9, 0.5, 0.1], BONNETS[a.v % BONNETS.length], H);
      B([0, 0.3, -0.56], [0.24, 0.3, 0.14], BONNETS[a.v % BONNETS.length], H, [0.4, 0, PI / 4]);
      B([0, 0.98, 0], [0.98, 0.16, 0.56], "#E8E2D6", sq.torse);
      break;
    }
    case "buste":
      B([0, 0.84, -0.02], [0.88, 0.16, 0.88], st.poil, H);
      B([0, 0.55, -0.43], [0.88, 0.58, 0.1], st.poil, H);
      break;
    default: {
      // bonnet de laine (voisin, père, enfant)
      B([0, 0.56, -0.43], [0.86, 0.36, 0.08], st.poil, H);
      B([0, 0.86, 0], [0.9, 0.24, 0.9], BONNETS[(a.v + 2) % BONNETS.length], H);
      B([0, 1.02, -0.02], [0.78, 0.16, 0.78], BONNETS[(a.v + 2) % BONNETS.length], H);
      B([0, 0.98, 0], [0.98, 0.16, 0.56], BONNETS[(a.v + 4) % BONNETS.length], sq.torse);
    }
  }
}
/** Atténuation des halos additifs tout près de la caméra (gros plans) : 0.2 à moins d'un mètre, 1 au-delà de 6. */
const prox = (cam: V3, p: V3) => Math.min(1, Math.max(0.2, (Math.hypot(cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]) - 1) / 5));
/** Objets tenus : perche de l'éteignoir (et sa clochette), registre et crayon, lanterne levée, longue allumette allumée. */
function objets(L: ListeO, Lh: ListeO, sq: Sq, a: Act, fam: Fam, cam: V3 | null, T: number): void {
  const t = a.tient;
  if (!t) return;
  const mD = pt(sq.coudeD, [0, -0.5, 0.04]);
  const mG = pt(sq.coudeG, [0, -0.5, 0.04]);
  if (t.perche) {
    const tip: V3 = t.perche === "epaule" ? pt(sq.torse, [-0.75, 3.1, -1.35]) : t.perche;
    // la perche passe dans la main droite et dépasse un peu derrière
    const dir: V3 = [tip[0] - mD[0], tip[1] - mD[1], tip[2] - mD[2]];
    const l = Math.hypot(...dir) || 1;
    const u: V3 = [dir[0] / l, dir[1] / l, dir[2] / l];
    const queue: V3 = [mD[0] - u[0] * 0.5, mD[1] - u[1] * 0.5, mD[2] - u[2] * 0.5];
    tube(L, queue, tip, 0.06, C.laiton, "metal");
    // petite cloche au bout : ouverte vers le bas (cylindre court, plus large)
    const bas: V3 = [tip[0], tip[1] - 0.24, tip[2]];
    tube(L, tip, bas, 0.26, C.laiton, "metal");
    sp(L, [tip[0], tip[1] + 0.02, tip[2]], [0.14, 0.14, 0.14], C.laiton, "metal");
  }
  if (t.registre) {
    const M = tr(sq.coudeG, [0.1, -0.56, 0.24], [-0.9, 0, 0]);
    bx(L, [0, 0, 0], [0.8, 0.06, 0.56], "#4A2A1A", fam, undefined, M);
    // la page sur la face du dessous du repère (tournée vers le ciel quand il tient le livre), juste au-dessus de la couverture,
    // texte à l'endroit pour celui qui le tient (cf. registreDe)
    pq(L, [0, -0.035, 0], [0.76, 0.76 / RATIO_REGISTRE], texRegistre(), { M, r: [PI / 2, 0, PI], rug: 0.8 });
    tube(L, mD, [mD[0] + 0.05, mD[1] + 0.22, mD[2] + 0.05], 0.035, "#C8322E", "mat");
  }
  if (t.lanterne) {
    const M = tr(null, [mG[0], mG[1] - 0.28, mG[2]]);
    bx(L, [0, 0.2, 0], [0.06, 0.2, 0.06], "#2A2A2E", "metal", undefined, M);
    bx(L, [0, 0, 0], [0.3, 0.38, 0.3], "#2A2A2E", "metal", undefined, M);
    bx(L, [0, 0, 0], [0.24, 0.3, 0.24], "#FFC870", "lum", undefined, M, 2.4);
    if (cam) { const kp = prox(cam, mG); face(Lh, [mG[0], mG[1] - 0.28, mG[2]], 1.4 * (0.5 + 0.5 * kp), 0.5 * kp, cam); }
  }
  if (t.allumette) {
    // longue allumette dans le prolongement de l'avant-bras ; petite flamme au bout
    const b = pt(sq.coudeD, [0, -1.1, 0.12]);
    tube(L, mD, b, 0.03, "#E8D8B0", "mat");
    const fl = 1 + 0.15 * Math.sin(T * 17);
    sp(L, [b[0], b[1] + 0.05 * fl, b[2]], [0.06, 0.13 * fl, 0.06], "#FF9A2E", "lum", undefined, null, 2.6);
    sp(L, [b[0], b[1] + 0.03, b[2]], [0.035, 0.07, 0.035], "#FFF2C8", "lum", undefined, null, 3.2);
    if (cam) { const kp = prox(cam, b); face(Lh, [b[0], b[1] + 0.06, b[2]], 0.6 * (0.5 + 0.5 * kp), 0.5 * kp, cam); }
  }
  if (t.bebe) {
    // le bébé emmailloté dans le bras gauche
    const M = tr(sq.coudeG, [0.1, -0.45, 0.32], [0.3, 0, -1.2]);
    sp(L, [0, 0, 0], [0.42, 0.75, 0.42], "#F6DC72", fam, undefined, M);
    sp(L, [0, 0.42, 0.05], [0.3, 0.3, 0.3], "#F6D6BC", fam, undefined, M);
    sp(L, [0, 0.5, -0.04], [0.34, 0.24, 0.34], "#F6DC72", fam, undefined, M);
  }
}

// ================================================================== Personnage
/** Dessine un personnage ; `Lh` reçoit les halos additifs (lanterne, allumette). */
export function figure(L: ListeO, Lh: ListeO, a: Act, cam: V3 | null, T: number): void {
  if (a.role === "bebe" && a.id !== "bebe8") return bebe(L, a);
  if (a.role === "bebe") return;
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const fam: Fam = a.role === "buste" ? "sans" : "mat";
  if (a.role === "buste") {
    // tête et épaules seulement (derrière les rideaux)
    const st = style(a);
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], st.peau, fam, undefined, sq.tete);
    bx(L, [0, 0.84, -0.02], [0.88, 0.16, 0.88], st.poil, fam, undefined, sq.tete);
    bx(L, [0, 0.7, 0], [1.1, 0.5, 0.4], st.haut, fam, undefined, sq.torse);
  } else {
    corps(L, sq, a, fam);
    objets(L, L === Lh ? L : Lh, sq, a, fam, cam, T);
  }
  const st = style(a);
  const iris = a.role === "fils" ? "#4A6A3A" : a.role === "mere" || a.role === "jeune" ? "#5A3A2A" : undefined;
  const traits = a.role === "mere" || a.role === "jeune" ? [...(a.face.traits ?? []), "cils" as const] : a.face.traits;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau: st.peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits, poil: st.poil, iris }), { M: sq.tete });
}
/** Un bébé emmailloté, couché (le berceau du souvenir) : couverture jaune ou rose, petit visage. */
function bebe(L: ListeO, a: Act): void {
  const k = (a.ech ?? 0.26) / 0.26;
  const M = tr(null, a.p, [0, a.ry, 0], k);
  const col = a.v === 2 ? "#F6B8C8" : "#F6DC72";
  sp(L, [0, 0.1, 0.15], [0.42, 0.26, 0.72], col, "mat", undefined, M);
  bx(L, [0, 0.16, 0.05], [0.44, 0.12, 0.5], col, "mat", undefined, M);
  sp(L, [0, 0.17, -0.32], [0.3, 0.28, 0.3], "#F6D6BC", "mat", undefined, M);
  sp(L, [0, 0.24, -0.38], [0.34, 0.2, 0.3], col, "mat", undefined, M);
  pq(L, [0, 0.33, -0.32], [0.24, 0.24], texVisage({ peau: "#F6D6BC", yeux: a.face.yeux, sourcils: a.face.sourcils, bouche: a.face.bouche, traits: a.face.traits }), { M: tr(M, [0, 0, 0], [-PI / 2, 0, 0]) });
}
/** Une étincelle dorée (plaque additive tournée vers la caméra). */
export function etincelle(L: ListeO, p: V3, s: number, k: number, cam: V3): void {
  face(L, p, s, k, cam, texEtoile());
}
export { teteDe };
