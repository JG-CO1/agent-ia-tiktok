/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — les personnages et les caddies, en boîtes et
 * plaques (lots instanciés du monde « projection »), visage en texture expressive. Apparence FIXE d'un plan à l'autre :
 * - LE NARRATEUR (~25 ans) : blouson en JEAN ouvert sur un sweat MOUTARDE, BONNET GRIS, jean foncé, baskets blanches, sac de toile en bandoulière ;
 * - LA CAISSIÈRE (~55 ans) : BLOUSE BORDEAUX, badge « 7 », cheveux GRIS courts, petites LUNETTES (S8 : les mêmes traits, cheveux bruns puis poivre et sel) ;
 * - LA JEUNE MÈRE (la caissière 25 ans plus tôt) : même coupe, cheveux BRUNS, MANTEAU BEIGE usé, ÉCHARPE rouille ; le bébé dans une couverture JAUNE ;
 * - LE VOISIN : moustache ; veste verte le soir, ROBE DE CHAMBRE bleue et pyjama la nuit ;
 * - figurants : le client du parking, les clients aux caddies neufs, le vigile, l'employé qui range.
 * LE CADDIE n°7 : métal rouillé, poignée rouge écaillée, grande plaque « 7 » sur la poignée (des deux côtés) et sur les flancs ; les autres sont neufs.
 * Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { Act, Cad } from "./histoire";
import { bx, cy, pq, type Liste } from "./objets";
import { PI, alea, pt, squelette, tr, type M4, type V3 } from "./poses";
import { RATIO_PLAQUE, texBadge, texPlaque7, texVisage, visageBebe } from "./toile";

export const C = {
  jean: "#4A6A98",
  jeanF: "#3A5680",
  moutarde: "#D9A23A",
  bonnet: "#7C7E84",
  jeanBas: "#2C3850",
  baskets: "#ECEBE6",
  peau: "#E8BE98",
  chatain: "#6A4428",
  toile: "#D8C8A4",
  bordeaux: "#7A1E2E",
  bordeauxF: "#5E1622",
  gris: "#B8B4AE",
  poivre: "#8A8078",
  brun: "#5A3A24",
  peauC: "#EBC4A0",
  beige: "#C8B08A",
  beigeF: "#A8926E",
  rouille: "#A8502E",
  noir: "#1E1E24",
};
const FIG = [
  { haut: "#3A6A8A", bas: "#C8B890", cheveux: "#5A3A22", peau: "#E8C0A0", jupe: false },
  { haut: "#C84A5A", bas: "#2E3442", cheveux: "#2A1C14", peau: "#C99A74", jupe: true },
  { haut: "#E8C84A", bas: "#3A4A5A", cheveux: "#B8B2A8", peau: "#F2D0B0", jupe: false },
  { haut: "#4A8A5A", bas: "#2A2A30", cheveux: "#8A5A2A", peau: "#A8764E", jupe: true },
  { haut: "#8A5AA8", bas: "#4A4A52", cheveux: "#151215", peau: "#F2D0B0", jupe: false },
  { haut: "#D8803A", bas: "#2E3A52", cheveux: "#6A4A30", peau: "#8A5A3A", jupe: true },
  { haut: "#5A8AC8", bas: "#5A5048", cheveux: "#3A2618", peau: "#E0B48E", jupe: false },
];

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, cuisse = bas): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], cuisse, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.05], [0.47, 0.14, 0.58], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], haut, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.4, 0.15, 0.4], peau, "mat", undefined, c);
  }
}
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.1, 0.83, 0.38], [0.64, 0.12, 0.1], c, "mat", [0, 0, 0.06], H);
}
/** Coupe courte au carré de la caissière et de la jeune mère (même coupe : mèche sur le côté, nuque dégagée). */
function coupeCai(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.86, -0.03], [0.88, 0.14, 0.88], c, "mat", undefined, H);
  bx(L, [0, 0.52, -0.44], [0.88, 0.62, 0.1], c, "mat", undefined, H);
  bx(L, [0.44, 0.56, -0.1], [0.08, 0.5, 0.66], c, "mat", undefined, H);
  bx(L, [-0.44, 0.56, -0.1], [0.08, 0.5, 0.66], c, "mat", undefined, H);
  bx(L, [0.12, 0.8, 0.4], [0.62, 0.14, 0.1], c, "mat", [0, 0, -0.14], H);
}
/** Bonnet gris du narrateur (revers, côtes), mèches châtain qui dépassent. */
function bonnet(L: Liste, H: M4): void {
  bx(L, [0, 0.62, -0.38], [0.84, 0.36, 0.1], C.chatain, "mat", undefined, H);
  bx(L, [0.42, 0.62, -0.05], [0.06, 0.3, 0.5], C.chatain, "mat", undefined, H);
  bx(L, [-0.42, 0.62, -0.05], [0.06, 0.3, 0.5], C.chatain, "mat", undefined, H);
  bx(L, [0, 0.83, 0], [0.9, 0.2, 0.9], "#6A6C72", "mat", undefined, H);
  bx(L, [0, 1.0, -0.02], [0.84, 0.22, 0.84], C.bonnet, "mat", undefined, H);
  bx(L, [0, 1.13, -0.03], [0.62, 0.12, 0.62], C.bonnet, "mat", undefined, H);
  for (let i = 0; i < 5; i++) bx(L, [-0.36 + i * 0.18, 0.83, 0.455], [0.05, 0.18, 0.02], "#5E6066", "mat", undefined, H);
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, 0);
  const T = sq.torse;
  const H = sq.tete;
  const visage = (o: Parameters<typeof texVisage>[0]) => pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage(o), { M: H });
  const corps = (haut: string, bas: string, chauss: string, peau: string, o: { buste?: string; cuisse?: string } = {}) => {
    membres(L, sq, haut, bas, chauss, peau, o.cuisse ?? bas);
    bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], o.buste ?? haut, "mat", undefined, T);
    bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], o.cuisse ?? bas, "mat", undefined, sq.bassin);
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  };
  switch (a.role) {
    case "nar": {
      // blouson en jean ouvert sur le sweat moutarde
      corps(C.jean, C.jeanBas, C.baskets, C.peau);
      bx(L, [0, 0.5, 0.236], [0.36, 0.96, 0.03], C.moutarde, "mat", undefined, T);
      bx(L, [0, 0.98, -0.05], [0.7, 0.16, 0.5], C.moutarde, "mat", undefined, T);
      for (const s of [-1, 1]) {
        bx(L, [s * 0.3, 0.5, 0.245], [0.26, 0.98, 0.03], C.jeanF, "mat", undefined, T);
        bx(L, [s * 0.26, 0.88, 0.258], [0.2, 0.2, 0.02], C.jean, "mat", [0, 0, s * 0.5], T);
        bx(L, [s * 0.3, 0.62, 0.262], [0.18, 0.12, 0.02], "#5A7AA8", "mat", undefined, T);
      }
      bx(L, [0, 0.04, 0], [0.95, 0.1, 0.48], C.jeanF, "mat", undefined, T);
      // le sac de toile en bandoulière (épaule droite → hanche gauche)
      bx(L, [0.02, 0.55, 0.27], [0.1, 1.2, 0.03], C.toile, "mat", [0, 0, -0.72], T);
      bx(L, [0.02, 0.55, -0.26], [0.1, 1.2, 0.03], C.toile, "mat", [0, 0, -0.72], T);
      bx(L, [0.58, -0.05, 0.02], [0.14, 0.62, 0.56], C.toile, "mat", undefined, T);
      bx(L, [0.66, -0.05, 0.02], [0.02, 0.22, 0.26], "#B8A47E", "mat", undefined, T);
      bonnet(L, H);
      visage({ peau: C.peau, face: a.face, ouv: a.ouv, sourcil: "#4A2E1A" });
      break;
    }
    case "cai":
    case "mere": {
      const mere = a.role === "mere";
      const age = mere ? 0 : (a.age ?? 2);
      const cheveux = age === 0 ? C.brun : age === 1 ? C.poivre : C.gris;
      if (mere) {
        // manteau beige usé jusqu'aux genoux, écharpe rouille
        corps(C.beige, "#3A3A44", "#2A2222", C.peauC, { cuisse: C.beige });
        for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.25, 0], [0.5, 0.52, 0.5], C.beige, "mat", undefined, j);
        bx(L, [0, -0.2, 0], [0.98, 0.4, 0.5], C.beige, "mat", undefined, sq.bassin);
        bx(L, [0, 0.5, 0.238], [0.05, 0.98, 0.02], C.beigeF, "mat", undefined, T);
        for (const y of [0.15, 0.45, 0.75]) bx(L, [-0.1, y, 0.245], [0.07, 0.07, 0.03], "#6A5A40", "lisse", undefined, T);
        bx(L, [0.3, 0.3, 0.24], [0.18, 0.12, 0.02], "#B09A76", "mat", [0, 0, 0.3], T);
        bx(L, [0, 1.0, 0.02], [0.84, 0.2, 0.58], "#A84A32", "mat", undefined, T);
        bx(L, [-0.2, 0.65, 0.27], [0.2, 0.6, 0.06], "#A84A32", "mat", [0, 0, -0.08], T);
        bx(L, [-0.2, 0.33, 0.28], [0.2, 0.06, 0.06], "#8A3A26", "mat", undefined, T);
      } else {
        // blouse de travail bordeaux, badge « 7 »
        corps(C.bordeaux, "#3A3A42", "#1E1E22", C.peauC);
        bx(L, [0, -0.16, 0], [0.97, 0.36, 0.5], C.bordeaux, "mat", undefined, sq.bassin);
        bx(L, [0, 0.5, 0.238], [0.04, 0.98, 0.02], C.bordeauxF, "mat", undefined, T);
        for (const y of [0.2, 0.45, 0.7]) bx(L, [0.03, y, 0.248], [0.06, 0.06, 0.02], "#E8DCC8", "lisse", undefined, T);
        bx(L, [-0.28, 0.25, 0.24], [0.24, 0.2, 0.02], C.bordeauxF, "mat", undefined, T);
        bx(L, [0, 0.98, 0.02], [0.66, 0.12, 0.5], "#F2EEE6", "mat", undefined, T);
        pq(L, [0.26, 0.74, 0.255], [0.2, 0.15], texBadge(), { M: T, rug: 0.5 });
      }
      coupeCai(L, H, cheveux);
      visage({ peau: C.peauC, face: a.face, ouv: a.ouv, cils: true, sourcil: age === 0 ? "#3A2414" : "#8A847C", rides: age === 2 ? 0.7 : age === 1 ? 0.35 : 0, lunettes: age >= 1, levres: "#B06A72" });
      break;
    }
    case "voisin": {
      if (a.robe) {
        // robe de chambre bleue nouée, pyjama rayé, pantoufles
        corps("#3E5A8A", "#A8C4E0", "#6A4A30", "#E0B08A", { cuisse: "#3E5A8A" });
        for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.22, 0], [0.5, 0.46, 0.5], "#3E5A8A", "mat", undefined, j);
        bx(L, [0, -0.18, 0], [0.98, 0.36, 0.5], "#3E5A8A", "mat", undefined, sq.bassin);
        for (const g of [sq.genouG, sq.genouD]) for (const y of [-0.06, -0.2]) bx(L, [0, y, 0], [0.46, 0.04, 0.46], "#6A8AB8", "mat", undefined, g);
        bx(L, [0, 0.05, 0], [0.96, 0.1, 0.5], "#2A3E62", "mat", undefined, T);
        bx(L, [0.15, -0.1, 0.25], [0.12, 0.3, 0.04], "#2A3E62", "mat", undefined, T);
        bx(L, [0.12, 0.6, 0.24], [0.08, 0.9, 0.02], "#2A3E62", "mat", [0, 0, -0.35], T);
        bx(L, [-0.12, 0.6, 0.24], [0.08, 0.9, 0.02], "#2A3E62", "mat", [0, 0, 0.35], T);
        bx(L, [0, 0.82, 0.236], [0.3, 0.3, 0.02], "#A8C4E0", "mat", undefined, T);
      } else {
        corps("#4A6A3A", "#5A5048", "#3A2A1E", "#E0B08A");
        bx(L, [0, 0.5, 0.238], [0.05, 0.98, 0.02], "#3A5A2E", "mat", undefined, T);
        bx(L, [0, 0.98, 0.02], [0.8, 0.14, 0.5], "#3A5A2E", "mat", undefined, T);
      }
      // cheveux bruns en couronne, crâne un peu dégarni
      bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], "#4A3A30", "mat", undefined, H);
      bx(L, [0.43, 0.6, -0.12], [0.06, 0.36, 0.6], "#4A3A30", "mat", undefined, H);
      bx(L, [-0.43, 0.6, -0.12], [0.06, 0.36, 0.6], "#4A3A30", "mat", undefined, H);
      visage({ peau: "#E0B08A", face: a.face, ouv: a.ouv, sourcil: "#3A2A20", moustache: "#4A3A30", rides: 0.5 });
      break;
    }
    case "vigile": {
      corps(C.noir, "#24242A", "#121216", "#A8764E");
      bx(L, [0.47, 0.7, 0], [0.04, 0.14, 0.46], "#E8C040", "mat", undefined, T);
      bx(L, [0, 0.98, 0.02], [0.7, 0.12, 0.5], "#2E2E36", "mat", undefined, T);
      cheveuxCourts(L, H, "#151215");
      visage({ peau: "#A8764E", face: a.face, ouv: a.ouv, sourcil: "#151215" });
      break;
    }
    case "employe": {
      corps("#2E7A4A", "#2A2A30", "#1A1A1E", "#F2D0B0");
      bx(L, [0, 0.3, 0.245], [0.72, 0.72, 0.03], "#E8E4DA", "mat", undefined, T);
      bx(L, [0, -0.2, 0.25], [0.74, 0.4, 0.03], "#E8E4DA", "mat", undefined, sq.bassin);
      cheveuxCourts(L, H, "#8A5A2A");
      visage({ peau: "#F2D0B0", face: a.face, ouv: a.ouv, sourcil: "#6A4A20" });
      break;
    }
    default: {
      const s = FIG[(a.v ?? 0) % FIG.length];
      corps(s.haut, s.bas, "#2A2A2E", s.peau);
      if (s.jupe) bx(L, [0, -0.3, 0], [0.98, 0.56, 0.52], s.bas, "mat", undefined, sq.bassin);
      if (s.jupe) coupeCai(L, H, s.cheveux);
      else cheveuxCourts(L, H, s.cheveux);
      visage({ peau: s.peau, face: a.face, ouv: a.ouv, sourcil: s.cheveux, cils: s.jupe });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  for (const o of a.tient ?? []) {
    if (o === "bebe") bebeObjet(L, tr(T, [0.05, 0.42, 0.5], [0, 0, 0]), true);
    if (o === "sacs")
      for (const c of [sq.coudeG, sq.coudeD]) {
        bx(L, [0, -0.85, 0], [0.5, 0.62, 0.32], "#B8946A", "mat", undefined, c);
        bx(L, [0, -0.45, 0], [0.08, 0.2, 0.08], "#8A6A4A", "mat", undefined, c);
        bx(L, [0.05, -0.5, 0], [0.12, 0.12, 0.12], "#3A8A3A", "mat", undefined, c);
      }
    if (o === "chaine") bx(L, [0, -0.55, 0.05], [0.14, 0.2, 0.08], "#C8A040", "metal", undefined, sq.coudeD);
  }
}
/** Le bébé emmailloté (couverture jaune) : repère M, `bras` = porté (debout contre la poitrine) ou couché. */
export function bebeObjet(L: Liste, M: M4, bras: boolean): void {
  const R = bras ? tr(M, [0, 0, 0], [0.9, 0, 0]) : M;
  bx(L, [0, 0, 0], [0.42, 0.26, 0.6], "#F2D24A", "mat", undefined, R);
  bx(L, [0, 0.02, -0.1], [0.46, 0.22, 0.34], "#E8C43A", "mat", undefined, R);
  bx(L, [0, 0.1, 0.36], [0.4, 0.3, 0.16], "#F2D24A", "mat", undefined, R);
  bx(L, [0, 0.03, 0.27], [0.24, 0.22, 0.22], "#F6D2B4", "mat", undefined, R);
  pq(L, [0, 0.145, 0.27], [0.22, 0.22], visageBebe(), { M: R, r: [-PI / 2, 0, 0], rug: 0.7 });
  bx(L, [0, 0.16, 0.37], [0.3, 0.08, 0.12], "#FFE27A", "mat", undefined, R);
}

// ================================================================== Les caddies
/** Segment fin (chaîne, fil) entre deux points du monde. */
export function segment(L: Liste, a: V3, b: V3, e: number, c: string, k: "mat" | "metal" | "lum" = "metal"): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const l = Math.hypot(dx, dy, dz);
  if (l < 1e-4) return;
  const ry = Math.atan2(dx, dz);
  const rx = Math.atan2(Math.hypot(dx, dz), dy);
  L.b.push({ m: tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [rx, ry, 0], [e, l, e], "YXZ"), c, k });
}
const COURSES = [
  ["#D84A3A", "#F2C230", "#3A8A4A", "#2A6AB8"],
  ["#E8E4DA", "#8A5A2A", "#D8803A", "#5AA84A"],
  ["#2A6AB8", "#C83A6A", "#F2E6B8", "#E8A03A"],
];
/** Dessine un caddie (repère : sol au centre, nez vers +z local, poignée côté −z). */
export function caddie(L: Liste, c: Cad): void {
  const M = tr(null, c.p, [c.rx ?? 0, c.ry, 0], 1, "YXZ");
  const vieux = !!c.sept && !c.neuf;
  const fil = vieux ? "#8E7A68" : "#C9CED4";
  const filK = vieux ? "mat" : "metal";
  const poi = c.sept ? (vieux ? "#A8382E" : "#D8302A") : (c.poignee ?? "#2A6ACB");
  const W = 0.3;
  // châssis bas, montants, roues
  for (const s of [-1, 1]) {
    bx(L, [s * 0.24, 0.17, 0], [0.04, 0.04, 0.96], fil, filK, undefined, M);
    bx(L, [s * 0.27, 0.3, -0.44], [0.04, 0.3, 0.04], fil, filK, undefined, M);
    bx(L, [s * 0.22, 0.3, 0.42], [0.04, 0.3, 0.04], fil, filK, [0.3, 0, 0], M);
  }
  for (const z of [-0.45, 0.44]) bx(L, [0, 0.17, z], [0.52, 0.04, 0.04], fil, filK, undefined, M);
  bx(L, [0, 0.2, 0], [0.44, 0.02, 0.8], vieux ? "#7A6A5A" : "#A8AEB4", filK, undefined, M);
  for (const [x, z, av] of [[-0.24, -0.42, 0], [0.24, -0.42, 0], [-0.24, 0.42, 1], [0.24, 0.42, 1]] as Array<[number, number, number]>) {
    const R = tr(M, [x, 0.065, z], [0, av ? c.vire + (vieux && x > 0 ? 0.25 * Math.sin(c.roue * 1.3) : 0) : 0, 0]);
    bx(L, [0, 0.07, 0], [0.03, 0.06, 0.03], fil, filK, undefined, R);
    cy(L, [0, 0, 0], [0.12, 0.045, 0.12], "#1E1E20", "lisse", [0, 0, PI / 2], R);
    bx(L, [0, 0.0, 0], [0.05, 0.03, 0.09], vieux ? "#5A5048" : "#9AA0A6", "mat", [c.roue, 0, 0], R);
  }
  // panier : fond, flancs (barres horizontales et verticales), nez, dos
  const y0 = 0.44;
  const y1 = 1.0;
  bx(L, [0, y0, 0.02], [0.58, 0.025, 0.96], fil, filK, undefined, M);
  for (const s of [-1, 1]) {
    for (const y of [y0, 0.63, 0.82, y1]) bx(L, [s * W, y, 0.02], [0.025, 0.025, 0.98], fil, filK, undefined, M);
    for (let i = 0; i < 9; i++) bx(L, [s * W, (y0 + y1) / 2, -0.46 + i * 0.12], [0.02, y1 - y0, 0.02], fil, filK, undefined, M);
  }
  for (const y of [y0, 0.63, 0.82, y1]) bx(L, [0, y, 0.5], [0.62, 0.025, 0.025], fil, filK, undefined, M);
  for (let i = 0; i < 6; i++) bx(L, [-0.25 + i * 0.1, (y0 + y1) / 2, 0.5], [0.02, y1 - y0, 0.02], fil, filK, undefined, M);
  for (const y of [y0, 0.72, y1]) bx(L, [0, y, -0.47], [0.62, 0.025, 0.025], fil, filK, undefined, M);
  for (let i = 0; i < 6; i++) bx(L, [-0.25 + i * 0.1, (y0 + y1) / 2, -0.47], [0.02, y1 - y0, 0.02], fil, filK, undefined, M);
  // poignée (deux bras, barre), plaque « 7 »
  for (const s of [-1, 1]) bx(L, [s * W, 1.04, -0.53], [0.03, 0.03, 0.14], fil, filK, [0.5, 0, 0], M);
  bx(L, [0, 1.08, -0.6], [0.66, 0.055, 0.055], poi, "lisse", undefined, M);
  if (vieux) {
    // poignée écaillée : plaques de métal nu, rouille sur les fils
    for (const x of [-0.27, -0.05, 0.2]) bx(L, [x, 1.08, -0.6], [0.07, 0.06, 0.06], "#8E8A84", "metal", undefined, M);
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1;
      bx(L, [s * (W + 0.005), 0.5 + alea(i * 3) * 0.45, -0.4 + alea(i * 7) * 0.85], [0.03, 0.05 + alea(i) * 0.06, 0.05 + alea(i * 5) * 0.08], i % 3 ? "#9A4A26" : "#7A3A1E", "mat", undefined, M);
    }
    for (let i = 0; i < 6; i++) bx(L, [-0.25 + alea(i * 11) * 0.5, y1 + 0.005, 0.5], [0.06, 0.03, 0.03], "#9A4A26", "mat", undefined, M);
  }
  if (c.sept) {
    const P = tr(M, [0, 1.25, -0.6]);
    bx(L, [0, -0.08, 0], [0.04, 0.12, 0.03], fil, filK, undefined, P);
    bx(L, [0, 0.02, 0], [0.4, 0.32, 0.03], vieux ? "#6A3A22" : "#B82A22", "lisse", undefined, P);
    const tex = texPlaque7(!!c.neuf);
    pq(L, [0, 0.02, -0.02], [0.38, 0.38 / RATIO_PLAQUE], tex, { M: P, r: [0, PI, 0], rug: 0.6 });
    pq(L, [0, 0.02, 0.02], [0.38, 0.38 / RATIO_PLAQUE], tex, { M: P, rug: 0.6 });
    // petites plaques sur les flancs
    for (const s of [-1, 1]) {
      const Q = tr(M, [s * (W + 0.03), 0.74, -0.18], [0, (s * PI) / 2, 0]);
      bx(L, [0, 0, -0.012], [0.3, 0.24, 0.02], vieux ? "#6A3A22" : "#B82A22", "lisse", undefined, Q);
      pq(L, [0, 0, 0.002], [0.28, 0.28 / RATIO_PLAQUE], tex, { M: Q, rug: 0.6 });
    }
  }
  // contenu
  if (c.courses !== undefined) {
    const cols = COURSES[c.courses % COURSES.length];
    for (let i = 0; i < 6; i++) bx(L, [-0.15 + (i % 3) * 0.15, y0 + 0.1 + Math.floor(i / 3) * 0.12, -0.2 + (i % 2) * 0.32], [0.14 + alea(i) * 0.05, 0.18, 0.2], cols[i % cols.length], "mat", [0, alea(i * 3) * 0.5, 0], M);
  }
  if (c.bebe) bebeObjet(L, tr(M, [0, y0 + 0.16, 0.06], [0, 0, 0]), false);
  if (c.chaine) {
    const a = pt(M, [-0.3, 0.6, 0.48]);
    const b = c.chaine;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const u0 = i / n;
      const u1 = (i + 1) / n;
      const sag = (u: number) => -0.25 * Math.sin(Math.PI * u);
      segment(L, [a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0 + sag(u0), a[2] + (b[2] - a[2]) * u0], [a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1 + sag(u1), a[2] + (b[2] - a[2]) * u1], i % 2 ? 0.035 : 0.05, "#8A8E94");
    }
    if (c.cadenas) {
      bx(L, [b[0] + 0.02, b[1] - 0.14, b[2] + 0.08], [0.12, 0.14, 0.06], "#C8A040", "metal");
      bx(L, [b[0] + 0.02, b[1] - 0.04, b[2] + 0.08], [0.08, 0.08, 0.02], "#9A9EA4", "metal");
    }
  }
}
