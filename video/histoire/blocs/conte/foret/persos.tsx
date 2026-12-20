/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret) — les personnages, en boîtes et plaques (lots instanciés), visage en
 * texture expressive (monde « projection »). Apparence FIXE d'un plan à l'autre :
 * - MARGOT (12 ans) : IMPERMÉABLE VERT SAPIN (boutons, poches, capuche rabattue), BOTTES JAUNES, BONNET ORANGE à pompon, cheveux CHÂTAINS
 *   en QUEUE DE CHEVAL ; la petite valise rouge (S2), la lampe torche (S6) ;
 * - LA GRAND-MÈRE (~80 ans) : CARDIGAN VIOLET, JUPE LONGUE GRISE, FOULARD FLEURI rose, cheveux BLANCS en CHIGNON, LUNETTES, CANNE ;
 * - LE BÛCHERON (le chef) : CHEMISE À CARREAUX ROUGES, CASQUE ORANGE à visière grillagée relevée, BARBE NOIRE, la bombe rouge ; ses deux
 *   collègues (veste verte ; gilet jaune), même casque ;
 * - le randonneur (veste bleue, bob beige, gros sac à dos), les villageois, JULIETTE âgée (MANTEAU BLEU, écharpe blanche) ;
 * - les VOIX D'AUTREFOIS : silhouettes dorées translucides (chasseur, enfant, jeune homme à genoux, jeune Juliette).
 * Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { Act } from "./histoire";
import { bx, cy, liste, pq, type Bt, type Fam, type Liste } from "./objets";
import { PI, pt, squelette, tr, type M4 } from "./poses";
import { texVisage } from "./toile";

export const C = {
  imper: "#1E5A3C",
  imperF: "#164530",
  jean: "#2C3C5E",
  botte: "#F2C230",
  bonnet: "#F07A1E",
  bonnetF: "#C85A10",
  chatain: "#6A4026",
  peauM: "#EBC2A0",
  violet: "#6E3E8E",
  violetF: "#55306E",
  jupe: "#7C7C84",
  foulard: "#E87AA0",
  blanc: "#EEEDEA",
  peauG: "#EFCDB2",
  carreau: "#B8262A",
  carreauF: "#5E1012",
  casque: "#F07A12",
  noir: "#1A1412",
  travail: "#3E3E40",
  vert: "#3E6A3A",
  fluo: "#D6E63A",
  cuir: "#5A3A22",
  bleuJ: "#2E4E9A",
};
const FIG = [
  // villageois : l'homme à la casquette (veste brune), la femme au panier (robe bleue, fichu), la femme au manteau brique
  { haut: "#7A5A3A", bas: "#3E3A34", cheveux: "#4A3A2A", peau: "#E2B48E", chapeau: "#4A4640", jupe: false, rides: 0.5 },
  { haut: "#3A5E9A", bas: "#3A5E9A", cheveux: "#9A6A3A", peau: "#F0C8A8", chapeau: "#C8A060", jupe: true, rides: 0.3 },
  { haut: "#A84A2E", bas: "#3A3434", cheveux: "#2A1E18", peau: "#C8946C", chapeau: "", jupe: true, rides: 0.2 },
];

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { cuisse?: string; avant?: string; tibia?: string; k?: Fam; large?: number; jambes?: number } = {}): void {
  const k = o.k ?? "mat";
  const w = o.large ?? 1;
  const wj = o.jambes ?? w;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46 * wj, 0.475, 0.46 * wj], o.cuisse ?? bas, k, undefined, j);
    bx(L, [0, -0.1675, 0], [0.45 * wj, 0.335, 0.45 * wj], o.tibia ?? bas, k, undefined, g);
    bx(L, [0, -0.405, 0.05], [0.47, 0.14, 0.58], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44 * w, 0.5, 0.44 * w], haut, k, undefined, b);
    bx(L, [0, -0.17, 0], [0.43 * w, 0.34, 0.43 * w], o.avant ?? haut, k, undefined, c);
    bx(L, [0, -0.435, 0], [0.38, 0.15, 0.38], peau, "mat", undefined, c);
  }
}
function tronc(L: Liste, sq: Sq, haut: string, bas: string, peau: string, o: { large?: number; k?: Fam } = {}) {
  const l = o.large ?? 0.92;
  bx(L, [0, 0.5, 0], [l, 1.0, 0.46], haut, o.k ?? "mat", undefined, sq.torse);
  bx(L, [0, -0.02, 0], [Math.max(l, 0.9) + 0.01, 0.12, 0.47], bas, "mat", undefined, sq.bassin);
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, sq.tete);
}
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.1, 0.83, 0.38], [0.64, 0.12, 0.1], c, "mat", [0, 0, 0.06], H);
}
function bonnet(L: Liste, H: M4, c: string, f: string, pompon = false): void {
  bx(L, [0, 0.9, -0.02], [0.9, 0.22, 0.9], c, "mat", undefined, H);
  bx(L, [0, 1.06, -0.02], [0.72, 0.14, 0.72], c, "mat", undefined, H);
  bx(L, [0, 0.74, -0.02], [0.94, 0.16, 0.94], f, "mat", undefined, H);
  for (let i = -3; i <= 3; i++) bx(L, [i * 0.12, 0.9, 0.455], [0.035, 0.2, 0.02], f, "mat", undefined, H);
  if (pompon) bx(L, [0, 1.2, -0.02], [0.26, 0.22, 0.26], f, "mat", [0, 0.6, 0], H);
}
/** Le casque de chantier orange, visière grillagée relevée, protège-oreilles. */
function casque(L: Liste, H: M4): void {
  bx(L, [0, 0.94, -0.02], [0.9, 0.26, 0.92], C.casque, "lisse", undefined, H);
  bx(L, [0, 1.1, -0.02], [0.66, 0.12, 0.7], C.casque, "lisse", undefined, H);
  bx(L, [0, 0.81, 0.0], [1.02, 0.06, 1.04], C.casque, "lisse", undefined, H);
  bx(L, [0, 1.12, 0.36], [0.78, 0.06, 0.34], "#2A2A2C", "metal", [-0.5, 0, 0], H);
  for (const s of [-1, 1]) bx(L, [s * 0.46, 0.5, -0.02], [0.1, 0.3, 0.3], "#E85A0A", "lisse", undefined, H);
}

/** Le personnage, dans la liste `L` (ou, pour une voix d'autrefois, dans `F` en silhouette dorée). */
export function figure(L: Liste, a: Act, fantomes?: Bt[]): void {
  if (a.fantome !== undefined) {
    if (!fantomes) return;
    const tmp = liste();
    dessin(tmp, a, false);
    const g = a.fantome;
    // dorée, plus claire en haut ; translucide (additive) ; légère pulsation
    for (const b of [...tmp.b, ...tmp.c]) fantomes.push({ m: b.m, c: lumi(b.c) > 0.45 ? "#FFE2A0" : "#E8A848", lum: 0.36 * g });
    return;
  }
  dessin(L, a, true);
}
function lumi(c: string): number {
  const n = parseInt(c.slice(1), 16);
  return (0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255;
}
function dessin(L: Liste, a: Act, visages: boolean): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  const visage = (o: Parameters<typeof texVisage>[0]) => {
    if (visages) pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, ouv: Math.round((a.ouv ?? 0) * 10) / 10 }), { M: H });
  };
  switch (a.role) {
    case "margot": {
      membres(L, sq, C.imper, C.jean, C.botte, C.peauM, { tibia: C.botte, cuisse: C.jean });
      tronc(L, sq, C.imper, C.imper, C.peauM, { large: 0.94, k: "lisse" });
      // le bas de l'imperméable (jusqu'à mi-cuisse), boutons, poches, capuche rabattue
      bx(L, [0, -0.24, 0], [0.98, 0.5, 0.52], C.imper, "lisse", undefined, sq.bassin);
      bx(L, [0.04, 0.48, 0.236], [0.1, 0.98, 0.02], C.imperF, "mat", undefined, T);
      for (const y of [0.2, 0.44, 0.68, 0.9]) bx(L, [0.04, y, 0.25], [0.08, 0.07, 0.02], "#E8D8A0", "lisse", undefined, T);
      for (const s of [-1, 1]) bx(L, [s * 0.27, 0.14, 0.245], [0.3, 0.07, 0.03], C.imperF, "mat", undefined, T);
      bx(L, [0, 0.95, -0.3], [0.7, 0.26, 0.3], C.imperF, "lisse", undefined, T);
      // cheveux châtains (sous le bonnet) et la queue de cheval qui dépasse derrière
      bx(L, [0, 0.44, -0.42], [0.84, 0.74, 0.08], C.chatain, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.43, 0.52, -0.05], [0.06, 0.4, 0.6], C.chatain, "mat", undefined, H);
      bx(L, [0, 0.74, 0.39], [0.78, 0.1, 0.06], C.chatain, "mat", undefined, H);
      bx(L, [0, 0.62, -0.55], [0.2, 0.2, 0.2], "#F07A1E", "mat", undefined, H);
      bx(L, [0, 0.42, -0.6], [0.24, 0.34, 0.2], C.chatain, "mat", [0.25, 0, 0], H);
      bx(L, [0, 0.14, -0.66], [0.2, 0.3, 0.18], C.chatain, "mat", [0.15, 0, 0], H);
      bonnet(L, H, C.bonnet, C.bonnetF, true);
      visage({ peau: C.peauM, face: a.face, cils: true, enfant: true, sourcil: "#4A2A18", levres: "#C86A6A" });
      break;
    }
    case "mamie": {
      // la jupe longue grise couvre les jambes (cuisses et tibias gris, larges)
      membres(L, sq, C.violet, C.jupe, "#2A2224", C.peauG, { large: 1.0, jambes: 1.14 });
      tronc(L, sq, C.violet, C.jupe, C.peauG, { large: 0.94 });
      bx(L, [0, -0.2, 0], [1.04, 0.42, 0.58], C.jupe, "mat", undefined, sq.bassin);
      // cardigan : bords plus sombres, boutons
      bx(L, [0, 0.5, 0.236], [0.12, 0.98, 0.02], C.violetF, "mat", undefined, T);
      for (const y of [0.25, 0.5, 0.75]) bx(L, [0, y, 0.25], [0.07, 0.07, 0.02], "#E8E0C8", "lisse", undefined, T);
      for (const b of [sq.coudeG, sq.coudeD]) bx(L, [0, -0.33, 0], [0.47, 0.07, 0.47], C.violetF, "mat", undefined, b);
      // le foulard fleuri
      bx(L, [0, 0.96, 0.02], [0.74, 0.18, 0.56], C.foulard, "mat", undefined, T);
      bx(L, [0.12, 0.8, 0.27], [0.2, 0.26, 0.06], C.foulard, "mat", [0, 0, 0.25], T);
      for (const [x, y, c] of [[-0.25, 0.98, "#FFF2A0"], [0.05, 0.99, "#FFFFFF"], [0.27, 0.97, "#FFF2A0"], [0.14, 0.78, "#FFFFFF"], [-0.12, 1.0, "#9AD07A"]] as Array<[number, number, string]>)
        bx(L, [x, y, 0.3], [0.08, 0.08, 0.02], c, "mat", undefined, T);
      // cheveux blancs en chignon
      bx(L, [0, 0.84, -0.03], [0.86, 0.14, 0.86], C.blanc, "mat", undefined, H);
      bx(L, [0, 0.46, -0.43], [0.86, 0.68, 0.08], C.blanc, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.43, 0.62, -0.1], [0.06, 0.34, 0.6], C.blanc, "mat", undefined, H);
      bx(L, [0, 0.96, -0.3], [0.36, 0.3, 0.32], C.blanc, "mat", undefined, H);
      visage({ peau: C.peauG, face: a.face, cils: true, sourcil: "#C8C4BE", rides: 0.85, lunettes: true, levres: "#B87A7A" });
      break;
    }
    case "bucheron": {
      const v = a.v ?? 0;
      const haut = v === 0 ? C.carreau : v === 1 ? C.vert : "#8A8A86";
      const peau = v === 1 ? "#B98058" : v === 2 ? "#E8C0A0" : "#E2AE88";
      membres(L, sq, haut, v === 1 ? "#4A4A3A" : C.travail, "#4A2E1A", peau, { k: "mat" });
      tronc(L, sq, haut, C.travail, peau, { large: 1.0 });
      if (v === 0) {
        // carreaux : bandes sombres horizontales et verticales
        for (let i = 0; i < 4; i++) bx(L, [0, 0.16 + i * 0.24, 0], [1.02, 0.06, 0.48], C.carreauF, "mat", undefined, T);
        for (const x of [-0.3, 0, 0.3]) bx(L, [x, 0.5, 0], [0.06, 1.0, 0.48], C.carreauF, "mat", undefined, T);
        for (const b of [sq.brasG, sq.brasD]) bx(L, [0, -0.15, 0], [0.455, 0.06, 0.455], C.carreauF, "mat", undefined, b);
        // barbe noire
        bx(L, [0, 0.08, 0.25], [0.8, 0.36, 0.36], C.noir, "mat", undefined, H);
        for (const s of [-1, 1]) bx(L, [s * 0.38, 0.26, 0.14], [0.08, 0.36, 0.44], C.noir, "mat", undefined, H);
        // bretelles
        for (const s of [-1, 1]) bx(L, [s * 0.24, 0.5, 0.24], [0.08, 1.0, 0.02], "#2A2A2A", "mat", undefined, T);
      } else if (v === 2) {
        // gilet jaune fluo, bandes réfléchissantes
        bx(L, [0, 0.5, 0], [1.04, 0.9, 0.5], C.fluo, "mat", undefined, T);
        for (const y of [0.3, 0.62]) bx(L, [0, y, 0], [1.06, 0.06, 0.52], "#E8E8E0", "lisse", undefined, T);
      } else {
        bx(L, [0, 0.95, 0.02], [0.66, 0.14, 0.52], "#2E4A2A", "mat", undefined, T);
      }
      cheveuxCourts(L, H, v === 2 ? "#B8862E" : C.noir);
      casque(L, H);
      visage({ peau, face: a.face, sourcil: v === 2 ? "#8A5A1E" : C.noir, moustache: v === 0 ? C.noir : undefined, rides: 0.35 });
      break;
    }
    case "rando": {
      membres(L, sq, "#2E6EB8", "#B8A07A", "#5A3A22", "#E8B890");
      tronc(L, sq, "#2E6EB8", "#B8A07A", "#E8B890", { k: "lisse" });
      // gros sac à dos (rouge) et tapis de sol roulé
      bx(L, [0, 0.55, -0.48], [0.76, 0.9, 0.44], "#B83A2A", "mat", undefined, T);
      cy(L, [0, 1.1, -0.48], [0.3, 0.8, 0.3], "#3A6A4A", "mat", [0, 0, PI / 2], T);
      for (const s of [-1, 1]) bx(L, [s * 0.28, 0.6, 0.0], [0.08, 0.9, 0.5], "#7A241A", "mat", undefined, T);
      // bob beige
      bx(L, [0, 0.9, -0.02], [0.9, 0.22, 0.9], "#C8B080", "mat", undefined, H);
      bx(L, [0, 0.8, 0.0], [1.12, 0.06, 1.12], "#C8B080", "mat", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.84, 0.36, 0.08], "#7A5A3A", "mat", undefined, H);
      visage({ peau: "#E8B890", face: a.face, sourcil: "#6A4A2A", rides: 0.2 });
      break;
    }
    case "juliette": {
      membres(L, sq, C.bleuJ, "#3A3A44", "#2A2224", "#F0D0B8");
      tronc(L, sq, C.bleuJ, C.bleuJ, "#F0D0B8", { large: 0.96 });
      bx(L, [0, -0.34, 0], [1.02, 0.66, 0.56], C.bleuJ, "mat", undefined, sq.bassin);
      for (const y of [0.3, 0.6]) for (const s of [-1, 1]) bx(L, [s * 0.14, y, 0.25], [0.07, 0.07, 0.02], "#D8C890", "lisse", undefined, T);
      bx(L, [0, 0.96, 0.03], [0.72, 0.2, 0.56], "#F2F0EA", "mat", undefined, T);
      cheveuxCourts(L, H, "#F2F2EE");
      bx(L, [0, 0.95, -0.1], [0.7, 0.2, 0.6], "#F2F2EE", "mat", undefined, H);
      visage({ peau: "#F0D0B8", face: a.face, cils: true, sourcil: "#DADAD4", rides: 0.9, levres: "#C08080" });
      break;
    }
    case "villageois": {
      const s = FIG[(a.v ?? 0) % FIG.length];
      membres(L, sq, s.haut, s.bas, "#2A2A2E", s.peau);
      tronc(L, sq, s.haut, s.bas, s.peau);
      if (s.jupe) bx(L, [0, -0.32, 0], [0.98, 0.6, 0.52], s.haut, "mat", undefined, sq.bassin);
      cheveuxCourts(L, H, s.cheveux);
      if ((a.v ?? 0) === 0) {
        bx(L, [0, 0.88, 0.0], [0.9, 0.16, 0.92], s.chapeau, "mat", undefined, H);
        bx(L, [0, 0.84, 0.5], [0.7, 0.05, 0.22], s.chapeau, "mat", [0.15, 0, 0], H);
      } else if ((a.v ?? 0) === 1) {
        // fichu
        bx(L, [0, 0.86, -0.04], [0.94, 0.2, 0.94], s.chapeau, "mat", undefined, H);
        bx(L, [0, 0.5, -0.46], [0.9, 0.6, 0.1], s.chapeau, "mat", undefined, H);
      } else bx(L, [0, 0.82, -0.56], [0.36, 0.3, 0.3], s.cheveux, "mat", undefined, H);
      visage({ peau: s.peau, face: a.face, sourcil: s.cheveux, cils: s.jupe, rides: s.rides });
      break;
    }
    // ---------------------------------------------------------------- voix d'autrefois (silhouettes)
    case "chasseur": {
      membres(L, sq, "#6A5A3A", "#5A4A2A", "#3A2A1A", "#E0B090");
      tronc(L, sq, "#6A5A3A", "#5A4A2A", "#E0B090");
      bx(L, [0, 0.4, -0.3], [0.6, 0.5, 0.2], "#4A3A22", "mat", undefined, T);
      bx(L, [0, 0.9, 0], [0.92, 0.2, 0.92], "#4A4A2A", "mat", undefined, H);
      bx(L, [0, 0.82, 0.04], [1.18, 0.05, 1.18], "#4A4A2A", "mat", undefined, H);
      break;
    }
    case "enfant": {
      membres(L, sq, "#C84A3A", "#3A4A7A", "#2A2A2A", "#F0C8A8");
      tronc(L, sq, "#C84A3A", "#3A4A7A", "#F0C8A8");
      cheveuxCourts(L, H, "#C8A060");
      break;
    }
    case "fiance": {
      membres(L, sq, "#3A3A44", "#3A3A44", "#1A1A1A", "#F0C8A8");
      tronc(L, sq, "#3A3A44", "#3A3A44", "#F0C8A8");
      bx(L, [0, 0.8, 0.24], [0.2, 0.3, 0.02], "#F2F2F2", "mat", undefined, T);
      cheveuxCourts(L, H, "#4A3020");
      break;
    }
    case "jeuneJuliette": {
      membres(L, sq, "#E8D8C8", "#E8D8C8", "#6A3A3A", "#F0D0B8", { jambes: 1.1 });
      tronc(L, sq, "#E8D8C8", "#E8D8C8", "#F0D0B8");
      bx(L, [0, -0.38, 0], [1.08, 0.76, 0.62], "#F2E6D8", "mat", undefined, sq.bassin);
      cheveuxCourts(L, H, "#8A5A2A");
      bx(L, [0, 0.4, -0.5], [0.7, 0.8, 0.14], "#8A5A2A", "mat", undefined, H);
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  const main = (c: M4): [number, number, number] => pt(c, [0, -0.47, 0]);
  for (const o of a.tient ?? []) {
    if (o === "canne") {
      const h = main(sq.coudeD);
      cy(L, [h[0], (h[1] + a.p[1]) / 2, h[2]], [0.08, Math.max(0.2, h[1] - a.p[1]), 0.08], "#5A3A22", "lisse");
      bx(L, [h[0], h[1] + 0.04, h[2]], [0.12, 0.08, 0.26], "#4A2E1A", "lisse", [0, a.ry, 0]);
    }
    if (o === "valise") {
      const h = main(sq.coudeD);
      const bx_ = h[0] - Math.sin(a.ry) * 0.32;
      const bz = h[2] - Math.cos(a.ry) * 0.32;
      bx(L, [bx_, 0.48, bz], [0.62, 0.78, 0.32], "#C8322A", "lisse", [0.18, a.ry + PI / 2, 0]);
      bx(L, [bx_, 0.48, bz], [0.64, 0.08, 0.34], "#8A1E18", "mat", [0.18, a.ry + PI / 2, 0]);
      cy(L, [(h[0] + bx_) / 2, (h[1] + 0.88) / 2, (h[2] + bz) / 2], [0.04, Math.max(0.1, h[1] - 0.8), 0.04], "#2A2A2A", "metal");
    }
    if (o === "torche") {
      const M = tr(sq.coudeD, [0, -0.52, 0.02]);
      cy(L, [0, 0, 0], [0.13, 0.36, 0.13], "#2A2C30", "metal", undefined, M);
      cy(L, [0, -0.2, 0], [0.17, 0.08, 0.17], "#3A3C40", "metal", undefined, M);
      cy(L, [0, -0.245, 0], [0.13, 0.02, 0.13], "#FFF4C8", "lum", undefined, M, a.allumee ? 1.6 : 0.4);
    }
    if (o === "bombe") {
      const M = tr(sq.coudeD, [0, -0.5, 0.04]);
      cy(L, [0, 0, 0], [0.12, 0.3, 0.12], "#D8181C", "lisse", undefined, M);
      cy(L, [0, -0.19, 0], [0.06, 0.08, 0.06], "#F2F2F2", "lisse", undefined, M);
    }
    if (o === "scie") {
      const M = tr(sq.coudeD, [0.06, -0.52, 0.06]);
      bx(L, [0, 0, 0], [0.26, 0.3, 0.5], "#F07A12", "lisse", undefined, M);
      bx(L, [0, 0.1, -0.1], [0.27, 0.08, 0.3], "#2A2A2A", "lisse", undefined, M);
      bx(L, [0, -0.08, 0.6], [0.06, 0.14, 0.76], "#B8BCC0", "metal", undefined, M);
      bx(L, [0, 0.2, 0.08], [0.06, 0.06, 0.36], "#2A2A2A", "lisse", undefined, M);
    }
    if (o === "chiffon") bx(L, [0, -0.52, 0.06], [0.24, 0.14, 0.24], "#E8E0D0", "mat", [0.3, 0, 0.2], sq.coudeD);
    if (o === "ecrin") bx(L, [0, -0.52, 0.1], [0.16, 0.12, 0.16], "#C8303A", "lisse", undefined, sq.coudeD);
    if (o === "panier") {
      const M = tr(sq.coudeG, [0, -0.62, 0.05]);
      bx(L, [0, -0.08, 0], [0.5, 0.3, 0.36], "#9A6A32", "mat", undefined, M);
      bx(L, [0, 0.18, 0], [0.05, 0.3, 0.05], "#7A5228", "mat", undefined, M);
    }
  }
}
