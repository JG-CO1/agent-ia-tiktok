/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — les personnages, en boîtes et plaques (lots instanciés du monde
 * « projection »), visage en texture expressive. Apparence FIXE d'un plan à l'autre :
 * - LE NARRATEUR (19 ans) : sweat zippé BLEU PÉTROLE, jean, baskets blanches, cheveux NOIRS BOUCLÉS courts ; la nuit le sweat est ouvert sur un
 *   t-shirt gris à col en V où l'on voit une fine CICATRICE verticale claire au milieu de la poitrine ;
 * - LA GARDIENNE DE NUIT (~50 ans) : uniforme BLEU MARINE, badge DORÉ, cheveux GRIS en CHIGNON, lampe torche (S8 : les mêmes traits, cheveux
 *   bruns grisonnants puis poivre et sel) ;
 * - LA JEUNE MÈRE (la même 19 ans plus tôt) : même chignon, cheveux BRUNS, MANTEAU BEIGE ; THÉO (8 ans) : PULL ROUGE, CASQUETTE JAUNE ;
 * - les GARDIENS de jour (veste gris-bleu, casquette), la VISITEUSE (manteau vert sauge), le GUIDE (veste rouge), l'INFIRMIÈRE (bleu pâle), figurants.
 * Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, type Fam, type Liste } from "./objets";
import { PI, alea, squelette, tr, type M4 } from "./poses";
import { texVisage, visageBebe } from "./toile";

export const C = {
  petrole: "#1E5A68",
  petroleF: "#16444F",
  jean: "#3A5680",
  baskets: "#ECEBE6",
  peauN: "#D9A57E",
  noir: "#18161A",
  tee: "#C9CBCC",
  cicatrice: "#D9777A",
  marine: "#1C2846",
  marineF: "#141D34",
  or: "#E2B23A",
  peauG: "#EBC4A0",
  beige: "#C8B08A",
  beigeF: "#A8926E",
  rouge: "#D22E2A",
  jaune: "#F2C230",
  gardien: "#4A5A72",
  sauge: "#8AA88A",
};
const CHEVEUX_GARDE = ["#5A3A24", "#4E3A2E", "#7A7068", "#ADA9A2"];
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
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, cuisse = bas, k: Fam = "mat", lum?: number): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], cuisse, k, undefined, j, lum);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, k, undefined, g, lum);
    bx(L, [0, -0.405, 0.05], [0.47, 0.14, 0.58], chauss, k === "mat" ? "lisse" : k, undefined, g, lum);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, k, undefined, b, lum);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], haut, k, undefined, c, lum);
    bx(L, [0, -0.435, 0], [0.4, 0.15, 0.4], peau, k, undefined, c, lum);
  }
}
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.1, 0.83, 0.38], [0.64, 0.12, 0.1], c, "mat", [0, 0, 0.06], H);
}
/** Cheveux noirs bouclés courts (le narrateur) : une calotte et des boucles en petits cubes. */
function boucles(L: Liste, H: M4): void {
  bx(L, [0, 0.86, -0.03], [0.86, 0.12, 0.86], C.noir, "mat", undefined, H);
  bx(L, [0, 0.58, -0.43], [0.86, 0.44, 0.08], C.noir, "mat", undefined, H);
  bx(L, [0.43, 0.66, -0.1], [0.06, 0.28, 0.62], C.noir, "mat", undefined, H);
  bx(L, [-0.43, 0.66, -0.1], [0.06, 0.28, 0.62], C.noir, "mat", undefined, H);
  for (let i = 0; i < 16; i++) {
    const x = -0.36 + (i % 4) * 0.24 + (alea(i) - 0.5) * 0.06;
    const z = -0.34 + Math.floor(i / 4) * 0.23;
    bx(L, [x, 0.95 + alea(i * 3) * 0.05, z], [0.2, 0.14, 0.2], i % 3 ? C.noir : "#26222A", "mat", [0, alea(i * 7), 0], H);
  }
  for (const x of [-0.3, -0.1, 0.1, 0.3]) bx(L, [x, 0.84, 0.4], [0.18, 0.14, 0.12], C.noir, "mat", undefined, H);
}
/** Chignon (gardienne, jeune mère, infirmière). */
function chignon(L: Liste, H: M4, c: string, meche?: string): void {
  bx(L, [0, 0.86, -0.03], [0.88, 0.14, 0.88], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.44], [0.88, 0.56, 0.1], c, "mat", undefined, H);
  bx(L, [0.44, 0.6, -0.12], [0.08, 0.36, 0.62], c, "mat", undefined, H);
  bx(L, [-0.44, 0.6, -0.12], [0.08, 0.36, 0.62], c, "mat", undefined, H);
  bx(L, [0, 0.82, 0.4], [0.86, 0.1, 0.1], c, "mat", undefined, H);
  bx(L, [0, 0.78, -0.62], [0.42, 0.36, 0.32], c, "mat", undefined, H);
  if (meche) bx(L, [0.2, 0.9, 0.05], [0.12, 0.06, 0.84], meche, "mat", undefined, H);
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
      corps(C.petrole, C.jean, C.baskets, C.peauN);
      if (a.ouvert) {
        // sweat ouvert : t-shirt gris à col en V, la cicatrice au milieu de la poitrine
        bx(L, [0, 0.5, 0.236], [0.46, 0.98, 0.02], C.tee, "mat", undefined, T);
        bx(L, [0, 0.8, 0.249], [0.2, 0.38, 0.012], C.peauN, "mat", undefined, T);
        for (const s of [-1, 1]) bx(L, [s * 0.15, 0.8, 0.252], [0.11, 0.48, 0.012], C.tee, "mat", [0, 0, s * 0.3], T);
        bx(L, [0, 0.82, 0.258], [0.05, 0.3, 0.01], C.cicatrice, "mat", undefined, T);
        for (const y of [0.72, 0.78, 0.84, 0.9]) bx(L, [0, y, 0.262], [0.12, 0.018, 0.008], "#C86A6E", "mat", undefined, T);
        for (const s of [-1, 1]) {
          bx(L, [s * 0.34, 0.5, 0.245], [0.24, 0.98, 0.03], C.petroleF, "mat", undefined, T);
          bx(L, [s * 0.235, 0.5, 0.252], [0.03, 0.98, 0.02], "#9AA4A8", "metal", undefined, T);
        }
      } else {
        // sweat fermé : fermeture éclair, poche kangourou
        bx(L, [0, 0.5, 0.236], [0.03, 0.98, 0.02], "#9AA4A8", "metal", undefined, T);
        bx(L, [0, 0.2, 0.24], [0.6, 0.28, 0.02], C.petroleF, "mat", undefined, T);
      }
      // capuche sur les épaules, bord-côte
      bx(L, [0, 0.98, -0.12], [0.76, 0.16, 0.42], C.petroleF, "mat", undefined, T);
      bx(L, [0, 0.04, 0], [0.95, 0.1, 0.48], C.petroleF, "mat", undefined, T);
      boucles(L, H);
      visage({ peau: C.peauN, face: a.face, ouv: a.ouv, sourcil: "#141014" });
      break;
    }
    case "garde":
    case "mere": {
      const mere = a.role === "mere";
      const age = a.age ?? 3;
      const cheveux = CHEVEUX_GARDE[Math.max(0, Math.min(3, age))];
      if (mere) {
        // manteau beige jusqu'aux genoux
        corps(C.beige, "#3A3A44", "#3A2A22", C.peauG, { cuisse: C.beige });
        for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.25, 0], [0.5, 0.52, 0.5], C.beige, "mat", undefined, j);
        bx(L, [0, -0.2, 0], [0.98, 0.4, 0.5], C.beige, "mat", undefined, sq.bassin);
        bx(L, [0, 0.5, 0.238], [0.05, 0.98, 0.02], C.beigeF, "mat", undefined, T);
        for (const y of [0.15, 0.45, 0.75]) bx(L, [-0.1, y, 0.245], [0.07, 0.07, 0.03], "#6A5A40", "lisse", undefined, T);
        bx(L, [0, 0.98, 0.02], [0.8, 0.14, 0.5], C.beigeF, "mat", undefined, T);
      } else {
        // uniforme bleu marine, chemise bleu clair, badge doré, plaque
        corps(C.marine, C.marineF, "#121216", C.peauG);
        bx(L, [0, 0.5, 0.238], [0.05, 0.98, 0.02], C.marineF, "mat", undefined, T);
        bx(L, [0, 0.9, 0.236], [0.26, 0.18, 0.02], "#B8C8E0", "mat", undefined, T);
        for (const y of [0.2, 0.45, 0.7]) bx(L, [0.04, y, 0.25], [0.06, 0.06, 0.02], C.or, "metal", undefined, T);
        bx(L, [0.27, 0.72, 0.25], [0.15, 0.17, 0.02], C.or, "metal", undefined, T);
        bx(L, [-0.26, 0.74, 0.25], [0.2, 0.06, 0.02], "#E8E4DA", "mat", undefined, T);
        for (const s of [-1, 1]) bx(L, [s * 0.47, 0.95, 0], [0.04, 0.08, 0.46], C.or, "metal", undefined, T);
        bx(L, [0, 0.02, 0], [0.95, 0.08, 0.48], "#0E0E12", "lisse", undefined, T);
      }
      chignon(L, H, cheveux, age === 1 ? "#8A8278" : undefined);
      visage({ peau: C.peauG, face: a.face, ouv: a.ouv, cils: true, sourcil: age <= 1 ? "#3A2414" : "#8A847C", rides: mere ? 0 : age >= 3 ? 0.75 : age === 2 ? 0.5 : 0.25, levres: "#B06A72" });
      break;
    }
    case "theo":
    case "theoOr": {
      const or = a.role === "theoOr";
      const lum = or ? Math.round((0.35 + 0.4 * (a.or ?? 1)) * 10) / 10 : undefined;
      const k: Fam = or ? "lum" : "mat";
      const c = (x: string) => (or ? "#FFAE3A" : x);
      membres(L, sq, c(C.rouge), c("#3A5A8A"), c("#F4F2EC"), c("#F2CCA8"), c("#3A5A8A"), k, lum);
      bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], c(C.rouge), k, undefined, T, lum);
      bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], c("#3A5A8A"), k, undefined, sq.bassin, lum);
      bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], c("#F2CCA8"), k, undefined, H, lum);
      // la casquette jaune (visière devant)
      bx(L, [0, 0.86, 0], [0.86, 0.18, 0.86], c(C.jaune), k, undefined, H, lum);
      bx(L, [0, 0.79, 0.56], [0.7, 0.05, 0.38], c(C.jaune), k, undefined, H, lum);
      bx(L, [0, 0.62, -0.43], [0.84, 0.3, 0.06], c("#6A4428"), k, undefined, H, lum);
      if (!or) {
        bx(L, [0, 0.82, 0.236], [0.6, 0.1, 0.02], "#F2E6C8", "mat", undefined, T);
        visage({ peau: "#F2CCA8", face: a.face, ouv: a.ouv, enfant: true, sourcil: "#6A4428" });
      } else visage({ peau: "#FFC46A", face: a.face, ouv: a.ouv, enfant: true, sourcil: "#B8681A" });
      break;
    }
    case "gardien": {
      corps(C.gardien, "#2A2E38", "#121216", a.id === "g2" ? "#A8764E" : "#E8C0A0");
      bx(L, [0, 0.5, 0.238], [0.05, 0.98, 0.02], "#3A4A60", "mat", undefined, T);
      bx(L, [0.27, 0.72, 0.25], [0.14, 0.16, 0.02], "#C8CCD2", "metal", undefined, T);
      // casquette à visière
      bx(L, [0, 0.9, -0.02], [0.9, 0.2, 0.9], "#232C3C", "mat", undefined, H);
      bx(L, [0, 0.82, 0.56], [0.76, 0.05, 0.36], "#161C28", "lisse", undefined, H);
      bx(L, [0, 0.92, 0.46], [0.18, 0.12, 0.02], "#C8CCD2", "metal", undefined, H);
      bx(L, [0, 0.55, -0.43], [0.86, 0.36, 0.08], "#1E1814", "mat", undefined, H);
      visage({ peau: a.id === "g2" ? "#A8764E" : "#E8C0A0", face: a.face, ouv: a.ouv, sourcil: "#2A1C14", moustache: a.id === "g1" ? "#3A2A20" : undefined });
      break;
    }
    case "visiteuse": {
      corps(C.sauge, "#3A3A44", "#5A3A2A", "#F0CCAA", { cuisse: C.sauge });
      for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.25, 0], [0.5, 0.52, 0.5], C.sauge, "mat", undefined, j);
      bx(L, [0, -0.2, 0], [0.98, 0.4, 0.5], C.sauge, "mat", undefined, sq.bassin);
      bx(L, [0, 0.98, 0.02], [0.8, 0.16, 0.52], "#E8D8B0", "mat", undefined, T);
      chignon(L, H, "#9A4A2A");
      visage({ peau: "#F0CCAA", face: a.face, ouv: a.ouv, cils: true, sourcil: "#7A3A1E", levres: "#C06A6A" });
      break;
    }
    case "guide": {
      corps("#A8323A", "#2A2A30", "#1A1A1E", "#C99A74");
      bx(L, [0, 0.9, 0.236], [0.26, 0.18, 0.02], "#F2EEE6", "mat", undefined, T);
      cheveuxCourts(L, H, "#2A1C14");
      visage({ peau: "#C99A74", face: a.face, ouv: a.ouv, sourcil: "#2A1C14", lunettes: true });
      break;
    }
    case "infirmiere": {
      corps("#A8CCDA", "#A8CCDA", "#F2F2EE", "#E8C0A0");
      bx(L, [0, 0.95, 0.236], [0.3, 0.12, 0.02], "#8AB4C4", "mat", undefined, T);
      chignon(L, H, "#3A2618");
      visage({ peau: "#E8C0A0", face: a.face, ouv: a.ouv, cils: true, sourcil: "#3A2618", levres: "#B06A72" });
      break;
    }
    default: {
      const s = FIG[(a.v ?? 0) % FIG.length];
      corps(s.haut, s.bas, "#2A2A2E", s.peau);
      if (s.jupe) bx(L, [0, -0.3, 0], [0.98, 0.56, 0.52], s.bas, "mat", undefined, sq.bassin);
      if (s.jupe) chignon(L, H, s.cheveux);
      else cheveuxCourts(L, H, s.cheveux);
      visage({ peau: s.peau, face: a.face, ouv: a.ouv, sourcil: s.cheveux, cils: s.jupe });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  for (const o of a.tient ?? []) {
    if (o === "torche") {
      const M = tr(sq.coudeG, [0, -0.6, 0.04], [0.15, 0, 0]);
      cy(L, [0, 0, 0], [0.13, 0.5, 0.13], "#1E1E22", "lisse", undefined, M);
      cy(L, [0, -0.28, 0], [0.18, 0.1, 0.18], "#3A3A40", "metal", undefined, M);
      cy(L, [0, -0.335, 0], [0.14, 0.02, 0.14], a.allumee ? "#FFF6E0" : "#6A6A70", a.allumee ? "lum" : "lisse", undefined, M, a.allumee ? 3 : undefined);
    }
    if (o === "casquette") {
      const M = tr(T, [0, 0.12, 0.62], [0.3, 0, 0]);
      bx(L, [0, 0, 0], [0.5, 0.14, 0.5], C.jaune, "mat", undefined, M);
      bx(L, [0, -0.04, 0.32], [0.42, 0.04, 0.24], C.jaune, "mat", undefined, M);
    }
  }
}
/** Le bébé (couverture jaune), couché ; repère M (sol du matelas). */
export function bebeObjet(L: Liste, M: M4): void {
  bx(L, [0, 0.1, 0], [0.42, 0.2, 0.62], "#F2E2A0", "mat", undefined, M);
  bx(L, [0, 0.12, 0.28], [0.26, 0.22, 0.24], "#F6D2B4", "mat", undefined, M);
  pq(L, [0, 0.235, 0.28], [0.24, 0.24], visageBebe(), { M, r: [-PI / 2, 0, 0], rug: 0.7 });
  bx(L, [0, 0.24, 0.39], [0.28, 0.06, 0.06], "#FFE8A8", "mat", undefined, M);
}
