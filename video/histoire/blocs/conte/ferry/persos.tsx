/**
 * « Dans ce ferry de nuit, le chien noir » (ferry) — les personnages, en boîtes et plaques (lots instanciés), visage en texture expressive.
 * Apparence FIXE d'un plan à l'autre :
 * - LINA (12 ans) : CIRÉ JAUNE MOUTARDE (capuche rabattue dans le dos, boutons sombres), BONNET BLEU CANARD à pompon, cheveux NOIRS en
 *   DEUX TRESSES (élastiques rouges), SAC À DOS ROUGE, pantalon bleu nuit, bottes vert sombre ;
 * - la PETITE LINA (6 ans, flash-back) : le même ciré jaune, CAPUCHE RELEVÉE, les deux tresses qui dépassent ;
 * - PILOTE, le CHIEN NOIR : grand chien en blocs, noir, MUSEAU et SOURCILS GRIS (vieux), oreilles tombantes, queue en deux segments,
 *   COLLIER DE CUIR ROUGE usé et MÉDAILLE DORÉE ronde (étiquette blanche) ; jeune : museau noir, collier rouge vif ;
 * - LA MATELOTE (~40 ans) : VAREUSE RAYÉE bleu et blanc, GILET ORANGE, BONNET ROUGE, cheveux ROUX courts, talkie-walkie noir ;
 * - LE CAPITAINE (~60 ans) : BARBE BLANCHE, CASQUETTE de capitaine (calot blanc, visière noire, galon doré), CABAN BLEU MARINE à boutons
 *   dorés ;
 * - les marins (pull marine, bonnet), le couple âgé (manteau beige et casquette ; manteau bordeaux et chignon blanc), l'ouvrier (bleu de
 *   travail), l'étudiant (sweat vert, casque audio). Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { Act, Chien } from "./histoire";
import { bx, cy, pq, type Fam, type Liste } from "./objets";
import { PI, squelette, squeletteChien, tr, type M4 } from "./poses";
import { texMedaille, texVisage } from "./toile";

export const C = {
  cire: "#D8A11C",
  cireF: "#B5800F",
  canard: "#0E6F7C",
  canardF: "#0A5560",
  noir: "#141016",
  sac: "#B3262B",
  sacF: "#7E1A1E",
  pantalon: "#1E2A44",
  botte: "#22352C",
  peauL: "#D9A47C",
  marine: "#16234A",
  marineF: "#0F1834",
  rayeB: "#F2F2EE",
  rayeM: "#1E3A7A",
  gilet: "#F06A12",
  giletF: "#C45008",
  rouge: "#B8232A",
  roux: "#B4501C",
  peauM: "#EBC2A0",
  peauC: "#E0B090",
  blanc: "#F2F0EA",
  or: "#E2B23A",
  chien: "#17171D",
  chienT: "#1C1C23",
  gris: "#8C8C92",
  grisF: "#6E6E74",
  collier: "#94262A",
  collierJ: "#C8262E",
};
const FIG = [
  // couple âgé : lui (manteau beige, casquette), elle (manteau bordeaux, chignon blanc)
  { haut: "#B8A684", bas: "#4A4A50", cheveux: "#C8C8C4", peau: "#EAC4A4", chapeau: "#5A5046", jupe: false, rides: 0.8 },
  { haut: "#7A1E2E", bas: "#2E2A30", cheveux: "#EDEDEA", peau: "#F0CDB0", chapeau: "", jupe: true, rides: 0.75 },
  // l'ouvrier en bleu de travail
  { haut: "#2E4C8E", bas: "#2A4482", cheveux: "#3A2A1E", peau: "#B98058", chapeau: "#5A5E66", jupe: false, rides: 0.2 },
  // l'étudiant au casque audio
  { haut: "#3A7A4A", bas: "#2E3E5E", cheveux: "#1E1612", peau: "#8A5A3A", chapeau: "", jupe: false, rides: 0 },
];

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { cuisse?: string; avant?: string; tibia?: string; k?: Fam; large?: number } = {}): void {
  const k = o.k ?? "mat";
  const w = o.large ?? 1;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46 * w, 0.475, 0.46 * w], o.cuisse ?? bas, k, undefined, j);
    bx(L, [0, -0.1675, 0], [0.45 * w, 0.335, 0.45 * w], o.tibia ?? bas, k, undefined, g);
    bx(L, [0, -0.405, 0.05], [0.47, 0.14, 0.58], chauss, k === "mat" ? "lisse" : k, undefined, g);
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
/** Bonnet tricoté (calotte + revers) ; `pompon` en option. */
function bonnet(L: Liste, H: M4, c: string, f: string, pompon = false): void {
  bx(L, [0, 0.9, -0.02], [0.9, 0.22, 0.9], c, "mat", undefined, H);
  bx(L, [0, 1.06, -0.02], [0.72, 0.14, 0.72], c, "mat", undefined, H);
  bx(L, [0, 0.74, -0.02], [0.94, 0.16, 0.94], f, "mat", undefined, H);
  for (let i = -3; i <= 3; i++) bx(L, [i * 0.12, 0.9, 0.455], [0.035, 0.2, 0.02], f, "mat", undefined, H);
  if (pompon) bx(L, [0, 1.2, -0.02], [0.24, 0.2, 0.24], f, "mat", [0, 0.6, 0], H);
}
/** Deux tresses noires (élastiques rouges) qui tombent derrière les oreilles, sur les épaules. */
function tresses(L: Liste, H: M4, ech = 1): void {
  for (const s of [-1, 1]) {
    bx(L, [s * 0.42, 0.45, -0.18], [0.1, 0.5, 0.5], C.noir, "mat", undefined, H);
    bx(L, [s * 0.44, 0.08, -0.12], [0.2, 0.36, 0.2], C.noir, "mat", [0.15, 0, s * 0.08], H);
    bx(L, [s * 0.45, -0.22, -0.08], [0.17, 0.3, 0.17], C.noir, "mat", [0.15, 0, s * 0.08], H);
    bx(L, [s * 0.46, -0.4, -0.06], [0.19, 0.07, 0.19], C.sac, "mat", undefined, H);
    bx(L, [s * 0.46, -0.5, -0.05], [0.13, 0.14, 0.13], C.noir, "mat", undefined, H);
  }
  // frange sous le bonnet
  bx(L, [0, 0.74, 0.39], [0.78, 0.1, 0.06], C.noir, "mat", undefined, H);
  bx(L, [0, 0.6, -0.42], [0.82, 0.36, 0.08], C.noir, "mat", undefined, H);
  void ech;
}
/** Le ciré jaune (Lina, grande et petite). */
function cire(L: Liste, sq: Sq, capuche: boolean): void {
  const T = sq.torse;
  membres(L, sq, C.cire, C.pantalon, C.botte, C.peauL, { tibia: C.botte });
  tronc(L, sq, C.cire, C.cire, C.peauL, { large: 0.94, k: "lisse" });
  // bas du ciré qui descend sur les hanches
  bx(L, [0, -0.2, 0], [0.98, 0.42, 0.52], C.cire, "lisse", undefined, sq.bassin);
  // patte de boutonnage, boutons, poches, col
  bx(L, [0.04, 0.48, 0.236], [0.1, 0.98, 0.02], C.cireF, "mat", undefined, T);
  for (const y of [0.18, 0.42, 0.66, 0.88]) bx(L, [0.04, y, 0.25], [0.08, 0.06, 0.02], "#3A2A10", "lisse", undefined, T);
  for (const s of [-1, 1]) bx(L, [s * 0.27, 0.12, 0.24], [0.28, 0.06, 0.03], C.cireF, "mat", undefined, T);
  if (!capuche) {
    // capuche rabattue dans le dos
    bx(L, [0, 0.95, -0.3], [0.7, 0.26, 0.3], C.cireF, "lisse", undefined, T);
    bx(L, [0, 1.0, 0.05], [0.84, 0.12, 0.5], C.cire, "lisse", undefined, T);
  }
}
function sacADos(L: Liste, sq: Sq): void {
  const T = sq.torse;
  bx(L, [0, 0.52, -0.42], [0.66, 0.72, 0.36], C.sac, "mat", undefined, T);
  bx(L, [0, 0.34, -0.62], [0.5, 0.3, 0.06], C.sacF, "mat", undefined, T);
  bx(L, [0, 0.9, -0.42], [0.5, 0.08, 0.38], C.sacF, "mat", undefined, T);
  for (const s of [-1, 1]) bx(L, [s * 0.27, 0.62, 0.0], [0.08, 0.86, 0.5], C.sacF, "mat", undefined, T);
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  const visage = (o: Parameters<typeof texVisage>[0]) => pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, ouv: Math.round((a.ouv ?? 0) * 10) / 10 }), { M: H });
  switch (a.role) {
    case "lina":
    case "petite": {
      const petite = a.role === "petite";
      cire(L, sq, petite);
      if (!petite) sacADos(L, sq);
      tresses(L, H);
      if (petite) {
        // capuche jaune relevée autour du visage
        bx(L, [0, 0.92, -0.06], [0.96, 0.22, 0.98], C.cire, "lisse", undefined, H);
        bx(L, [0.47, 0.5, -0.06], [0.08, 0.72, 0.96], C.cire, "lisse", undefined, H);
        bx(L, [-0.47, 0.5, -0.06], [0.08, 0.72, 0.96], C.cire, "lisse", undefined, H);
        bx(L, [0, 0.5, -0.5], [0.96, 0.8, 0.1], C.cire, "lisse", undefined, H);
        bx(L, [0, 0.83, 0.43], [0.9, 0.1, 0.08], C.cireF, "lisse", undefined, H);
      } else bonnet(L, H, C.canard, C.canardF, true);
      visage({ peau: C.peauL, face: a.face, cils: true, enfant: true, sourcil: "#1A1214", levres: "#C06A6A" });
      break;
    }
    case "matelote": {
      membres(L, sq, C.rayeB, C.marine, "#16161A", C.peauM, { tibia: C.marine });
      tronc(L, sq, C.rayeB, C.marine, C.peauM);
      // rayures de la vareuse (torse et bras)
      for (let i = 0; i < 5; i++) {
        const y = 0.12 + i * 0.19;
        bx(L, [0, y, 0], [0.94, 0.07, 0.48], C.rayeM, "mat", undefined, T);
      }
      for (const b of [sq.brasG, sq.brasD]) for (const y of [-0.05, -0.25]) bx(L, [0, y, 0], [0.455, 0.07, 0.455], C.rayeM, "mat", undefined, b);
      // gilet orange (sans manches, ouvert devant), bandes réfléchissantes
      bx(L, [0, 0.5, -0.02], [1.0, 0.9, 0.5], C.gilet, "mat", undefined, T);
      for (const s of [-1, 1]) bx(L, [s * 0.3, 0.5, 0.25], [0.36, 0.9, 0.04], C.gilet, "mat", undefined, T);
      bx(L, [0, 0.5, 0.0], [0.36, 0.9, 0.53], C.rayeB, "mat", undefined, T);
      for (const y of [0.25, 0.6]) bx(L, [0, y, 0.0], [1.02, 0.06, 0.52], "#E8E8E0", "lisse", undefined, T);
      // bonnet rouge, cheveux roux courts qui dépassent
      cheveuxCourts(L, H, C.roux);
      bonnet(L, H, C.rouge, "#8E1A1E");
      visage({ peau: C.peauM, face: a.face, cils: true, sourcil: "#9A4018", rides: 0.25, levres: "#B86A66" });
      break;
    }
    case "capitaine": {
      membres(L, sq, C.marine, C.marine, "#121216", C.peauC);
      tronc(L, sq, C.marine, C.marine, C.peauC, { large: 0.98 });
      bx(L, [0, -0.24, 0], [1.0, 0.46, 0.54], C.marine, "mat", undefined, sq.bassin);
      // revers du caban, deux rangées de boutons dorés
      for (const s of [-1, 1]) bx(L, [s * 0.16, 0.8, 0.24], [0.16, 0.4, 0.03], C.marineF, "mat", [0, 0, s * 0.35], T);
      for (const s of [-1, 1]) for (const y of [0.2, 0.42, 0.64]) bx(L, [s * 0.17, y, 0.25], [0.07, 0.07, 0.03], C.or, "metal", undefined, T);
      // barbe blanche (menton, joues), cheveux blancs sur les tempes
      bx(L, [0, 0.06, 0.25], [0.78, 0.34, 0.36], C.blanc, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.38, 0.24, 0.16], [0.08, 0.36, 0.42], C.blanc, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.43, 0.55, -0.1], [0.05, 0.3, 0.5], C.blanc, "mat", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.84, 0.4, 0.08], C.blanc, "mat", undefined, H);
      // casquette : calot blanc, bandeau marine, visière noire, galon doré
      bx(L, [0, 0.86, -0.02], [0.88, 0.18, 0.88], C.marine, "mat", undefined, H);
      bx(L, [0, 1.0, -0.06], [0.98, 0.14, 0.98], C.blanc, "lisse", undefined, H);
      bx(L, [0, 0.8, 0.54], [0.74, 0.05, 0.34], "#0A0A0E", "lisse", [0.12, 0, 0], H);
      bx(L, [0, 0.88, 0.45], [0.6, 0.05, 0.02], C.or, "metal", undefined, H);
      visage({ peau: C.peauC, face: a.face, sourcil: "#ECECE6", moustache: "#F2F2EC", rides: 0.8 });
      break;
    }
    case "marin": {
      const v = a.v ?? 0;
      const peau = v ? "#A8764E" : "#E8C0A0";
      membres(L, sq, C.marine, "#1E1E24", "#121216", peau);
      tronc(L, sq, C.marine, "#1E1E24", peau);
      bx(L, [0, 0.96, 0.02], [0.6, 0.12, 0.5], C.marineF, "mat", undefined, T);
      bx(L, [0, 0.55, 0.0], [0.96, 0.06, 0.5], "#E8E8E0", "lisse", undefined, T);
      cheveuxCourts(L, H, v ? "#1A1410" : "#5A3A22");
      bonnet(L, H, v ? "#1A2234" : "#2A2E36", v ? "#12182A" : "#1E2228");
      if (!v) bx(L, [0, 0.08, 0.25], [0.74, 0.26, 0.3], "#5A3A22", "mat", undefined, H);
      visage({ peau, face: a.face, sourcil: v ? "#1A1410" : "#5A3A22", rides: 0.2 });
      break;
    }
    case "passager":
    default: {
      const s = FIG[(a.v ?? 0) % FIG.length];
      membres(L, sq, s.haut, s.bas, "#2A2A2E", s.peau);
      tronc(L, sq, s.haut, s.bas, s.peau);
      if (s.jupe) bx(L, [0, -0.32, 0], [0.98, 0.6, 0.52], s.haut, "mat", undefined, sq.bassin);
      else if ((a.v ?? 0) <= 1) bx(L, [0, -0.25, 0], [0.98, 0.46, 0.52], s.haut, "mat", undefined, sq.bassin);
      cheveuxCourts(L, H, s.cheveux);
      if (s.jupe) bx(L, [0, 0.82, -0.56], [0.36, 0.3, 0.3], s.cheveux, "mat", undefined, H);
      if (s.chapeau && (a.v ?? 0) === 0) {
        bx(L, [0, 0.88, 0.0], [0.9, 0.16, 0.92], s.chapeau, "mat", undefined, H);
        bx(L, [0, 0.84, 0.5], [0.7, 0.05, 0.22], s.chapeau, "mat", [0.15, 0, 0], H);
      } else if (s.chapeau) bonnet(L, H, s.chapeau, "#44484E");
      if ((a.v ?? 0) === 1) bx(L, [0, 0.95, 0.04], [0.7, 0.16, 0.54], "#C8A040", "mat", undefined, T);
      if ((a.v ?? 0) === 2) for (const y of [0.3, 0.7]) bx(L, [0.22, y, 0.24], [0.26, 0.2, 0.03], "#24407A", "mat", undefined, T);
      visage({ peau: s.peau, face: a.face, sourcil: s.cheveux, cils: s.jupe, rides: s.rides });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  for (const o of a.tient ?? []) {
    if (o === "talkie") {
      const M = tr(sq.coudeD, [0, -0.5, 0.08]);
      bx(L, [0, 0, 0], [0.14, 0.32, 0.08], "#121214", "lisse", undefined, M);
      bx(L, [0.04, 0.22, 0], [0.03, 0.16, 0.03], "#121214", "lisse", undefined, M);
      bx(L, [0, 0.06, 0.045], [0.08, 0.06, 0.01], "#5AFF7A", "lum", undefined, M, 1.4);
    }
    if (o === "micro") {
      const M = tr(sq.coudeG, [0, -0.48, 0.06]);
      bx(L, [0, 0, 0], [0.12, 0.2, 0.1], "#1A1A1E", "lisse", undefined, M);
    }
    if (o === "casque") {
      bx(L, [0, 0.94, 0], [0.92, 0.07, 0.14], "#141418", "lisse", undefined, H);
      for (const s of [-1, 1]) cy(L, [s * 0.44, 0.45, 0], [0.32, 0.1, 0.32], "#141418", "lisse", [0, 0, PI / 2], H);
    }
  }
}

// ================================================================== Le chien
/** Dessine Pilote. `lisible` : l'étiquette de la médaille porte le texte (gros plan) ; sinon un gribouillis. */
export function chien(L: Liste, c: Chien, lisible: boolean): void {
  const q = c.pose;
  const s = squeletteChien(c.p, c.ry, q, c.ech ?? 1, c.rx ?? 0);
  const N = C.chien;
  const NT = C.chienT;
  const museau = c.jeune ? NT : C.gris;
  const sourcil = c.jeune ? NT : C.grisF;
  const k: Fam = "lisse";
  // corps
  bx(L, [0, 0.07, 0.62], [0.7, 0.56, 1.72], N, k, undefined, s.corps);
  bx(L, [0, -0.02, 1.08], [0.66, 0.72, 0.56], N, k, undefined, s.corps);
  bx(L, [0, 0.1, -0.08], [0.64, 0.5, 0.4], N, k, undefined, s.corps);
  bx(L, [0, -0.2, 0.55], [0.54, 0.16, 0.9], NT, "mat", undefined, s.corps);
  // dos arrondi, poitrail profond (silhouette lisible en contre-jour)
  bx(L, [0, 0.38, 0.62], [0.52, 0.1, 1.46], N, k, undefined, s.corps);
  bx(L, [0, -0.3, 1.1], [0.5, 0.2, 0.42], N, k, undefined, s.corps);
  // pattes
  s.pattes.forEach(([h, b], i) => {
    const arr = i >= 2;
    bx(L, [0, -0.2, arr ? -0.04 : 0], arr ? [0.3, 0.58, 0.5] : [0.22, 0.5, 0.26], N, k, undefined, h);
    bx(L, [0, -0.22, 0], [0.17, 0.46, 0.18], N, k, undefined, b);
    bx(L, [0, -0.46, 0.06], [0.22, 0.1, 0.3], NT, "mat", undefined, b);
  });
  // cou, collier, médaille
  bx(L, [0, 0.25, 0.02], [0.42, 0.6, 0.44], N, k, undefined, s.cou);
  bx(L, [0, 0.14, 0.02], [0.47, 0.11, 0.49], c.jeune ? C.collierJ : C.collier, "mat", undefined, s.cou);
  bx(L, [0, 0.14, 0.255], [0.08, 0.1, 0.03], "#B8A070", "mat", undefined, s.cou);
  {
    const inclin = q.cou - q.tangage;
    const M = tr(s.cou, [0, 0.05, 0.29], [-inclin, 0, 0]);
    cy(L, [0, 0, 0], [0.25, 0.035, 0.25], C.or, "lisse", [PI / 2, 0, 0], M);
    pq(L, [0, 0, 0.019], [0.215, 0.215], texMedaille(lisible && !c.jeune), lisible ? { M, brut: 0.6, alpha: true } : { M, rug: 0.55, alpha: true });
  }
  // tête
  const H = s.tete;
  bx(L, [0, 0.04, 0.06], [0.5, 0.46, 0.52], NT, "mat", undefined, H);
  bx(L, [0, -0.07, 0.44], [0.3, 0.22, 0.42], museau, "mat", undefined, H);
  bx(L, [0, 0.03, 0.3], [0.34, 0.1, 0.12], museau, "mat", undefined, H);
  bx(L, [0, -0.0, 0.66], [0.17, 0.12, 0.08], "#08080A", "lisse", undefined, H);
  // l'intérieur de la gueule (visible quand elle s'ouvre)
  bx(L, [0, -0.15, 0.38], [0.22, 0.05, 0.36], "#4A141C", "mat", undefined, H);
  // mâchoire, langue, crocs
  bx(L, [0, -0.04, 0.17], [0.26, 0.09, 0.36], museau, "mat", undefined, s.machoire);
  bx(L, [0, 0.015, 0.13], [0.16, 0.03, 0.26], "#C85A66", "mat", undefined, s.machoire);
  if (q.gueule > 0.15) for (const x of [-0.09, 0.09]) bx(L, [x, -0.2, 0.58], [0.04, 0.06, 0.04], "#EEEAE0", "lisse", undefined, H);
  // yeux (brun profond, éclat), paupières, sourcils gris
  for (const sx of [-1, 1]) {
    bx(L, [sx * 0.13, 0.11, 0.325], [0.1, 0.085, 0.03], "#3A2412", "lisse", undefined, H);
    bx(L, [sx * 0.115, 0.13, 0.342], [0.026, 0.026, 0.01], "#AEB8CC", "lum", undefined, H, 0.75);
    if (c.yeux !== "ouvert") bx(L, [sx * 0.13, c.yeux === "mi" ? 0.135 : 0.11, 0.344], [0.11, c.yeux === "mi" ? 0.045 : 0.095, 0.02], NT, "mat", undefined, H);
    bx(L, [sx * 0.13, 0.185, 0.33], [0.12, 0.035, 0.03], sourcil, "mat", [0, 0, sx * 0.15], H);
  }
  // oreilles tombantes
  bx(L, [0.05, -0.17, 0], [0.08, 0.38, 0.25], "#111115", "mat", undefined, s.oreilleG);
  bx(L, [-0.05, -0.17, 0], [0.08, 0.38, 0.25], "#111115", "mat", undefined, s.oreilleD);
  // queue
  bx(L, [0, 0, -0.25], [0.13, 0.13, 0.52], N, k, undefined, s.queue);
  bx(L, [0, 0, -0.21], [0.11, 0.11, 0.44], N, k, undefined, s.queue2);
}
