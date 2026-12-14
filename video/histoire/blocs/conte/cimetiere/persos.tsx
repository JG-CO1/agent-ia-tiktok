/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — les personnages, en boîtes et plaques (lots instanciés du monde
 * « projection »), visage en texture expressive. Apparence FIXE d'un plan à l'autre :
 * - LE NARRATEUR (~25 ans) : long MANTEAU NOIR jusqu'aux genoux, ÉCHARPE GRIS CLAIR, cheveux châtains en bataille ; la nuit, une lampe torche ;
 * - LE VIEUX FOSSOYEUR (~70 ans) : SALOPETTE BRUNE, chemise à carreaux VERTE, casquette de laine, grosse moustache blanche, pelle ; voûté ;
 * - la VEUVE (robe et châle noirs, chignon gris), le VIEUX MONSIEUR qui arrose (gilet beige, casquette grise), le CHAT NOIR ;
 * - l'ASSEMBLÉE en noir (parapluies fermés).
 * Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, type Liste } from "./objets";
import { pt, squelette, tr, type M4, type V3 } from "./poses";
import { texVisage } from "./toile";

export const C = {
  noir: "#1C1C22",
  noirF: "#121216",
  echarpe: "#C9CACE",
  chatain: "#6A4428",
  pantalon: "#2A2A30",
  chauss: "#17151A",
  peau: "#E9BE98",
  vert: "#3E6B3E",
  vertF: "#284A2A",
  brun: "#6B4A2E",
  brunF: "#553A22",
  laine: "#5A5048",
  moustache: "#F2F0EA",
  peauV: "#E2B48E",
  bottes: "#3A2A1E",
  bois: "#8A6440",
  metal: "#8E949A",
};
const DEUIL = [
  { haut: "#1E1E24", bas: "#22222A", cheveux: "#2A1C14", peau: "#EBC29E", jupe: false, chapeau: "#141418" },
  { haut: "#2A2630", bas: "#24222A", cheveux: "#5A3A22", peau: "#F2D0B0", jupe: true, chapeau: "" },
  { haut: "#24242A", bas: "#1C1C22", cheveux: "#B8B2A8", peau: "#E0B48E", jupe: false, chapeau: "" },
  { haut: "#18181C", bas: "#202026", cheveux: "#151215", peau: "#A8764E", jupe: true, chapeau: "" },
  { haut: "#2E2A26", bas: "#26221E", cheveux: "#3A2618", peau: "#C99A74", jupe: false, chapeau: "#1E1A18" },
  { haut: "#20242E", bas: "#1E2028", cheveux: "#9A7A52", peau: "#F2D0B0", jupe: true, chapeau: "" },
  { haut: "#2A2A2E", bas: "#222226", cheveux: "#6A4A30", peau: "#8A5A3A", jupe: false, chapeau: "" },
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
function cheveuxBataille(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.86, -0.03], [0.88, 0.14, 0.88], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.43], [0.88, 0.56, 0.09], c, "mat", undefined, H);
  bx(L, [0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [-0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [0.12, 0.8, 0.41], [0.5, 0.16, 0.07], c, "mat", [0, 0, 0.18], H);
  bx(L, [-0.22, 0.79, 0.4], [0.34, 0.14, 0.07], c, "mat", [0, 0, -0.25], H);
  bx(L, [0.1, 0.95, 0.05], [0.34, 0.2, 0.4], c, "mat", [0.25, 0.3, 0.3], H);
  bx(L, [-0.18, 0.94, -0.18], [0.3, 0.18, 0.34], c, "mat", [-0.3, 0.2, -0.35], H);
}
function chignon(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.04], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.56, -0.43], [0.86, 0.52, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.62, -0.1], [0.06, 0.4, 0.64], c, "mat", undefined, H);
  bx(L, [-0.43, 0.62, -0.1], [0.06, 0.4, 0.64], c, "mat", undefined, H);
  bx(L, [0, 0.62, -0.6], [0.42, 0.42, 0.3], c, "mat", undefined, H);
}
/** Casquette de laine du fossoyeur (sur la tête, ou dans un repère de main). */
function casquette(L: Liste, M: M4, surTete: boolean): void {
  if (surTete) {
    bx(L, [0, 0.9, -0.02], [0.92, 0.2, 0.92], C.laine, "mat", undefined, M);
    bx(L, [0, 0.83, 0.5], [0.78, 0.06, 0.32], "#4A423C", "mat", [-0.1, 0, 0], M);
  } else {
    bx(L, [0, 0, 0], [0.5, 0.16, 0.5], C.laine, "mat", [1.2, 0, 0], M);
    bx(L, [0, -0.1, 0.22], [0.42, 0.04, 0.2], "#4A423C", "mat", [1.2, 0, 0], M);
  }
}
/** Une fleur (tige + corolle), dans le repère M (tige le long de +y). */
export function fleur(L: Liste, M: M4, c = "#F6F2EA", s = 1): void {
  bx(L, [0, 0.22 * s, 0], [0.03 * s, 0.46 * s, 0.03 * s], "#3A6A2A", "mat", undefined, M);
  bx(L, [0.06 * s, 0.18 * s, 0], [0.1 * s, 0.03 * s, 0.05 * s], "#4A7A34", "mat", [0, 0, 0.5], M);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    bx(L, [Math.cos(a) * 0.06 * s, 0.47 * s, Math.sin(a) * 0.06 * s], [0.1 * s, 0.04 * s, 0.06 * s], c, "mat", [0, -a, 0.35], M);
  }
  bx(L, [0, 0.49 * s, 0], [0.05 * s, 0.05 * s, 0.05 * s], "#E8B830", "mat", undefined, M);
}
/** Pelle : manche de bois, fer gris. */
function pelle(L: Liste, a: Act, sq: Sq): void {
  if (a.pelle === "appui") {
    const h = pt(sq.coudeD, [0, -0.5, 0]);
    const M = tr(null, [h[0], 0, h[2]], [0, a.ry, 0]);
    const y1 = h[1] + 0.3;
    bx(L, [0, (y1 + 0.45) / 2, 0], [0.07, y1 - 0.45, 0.07], C.bois, "lisse", undefined, M);
    bx(L, [0, y1 + 0.02, 0], [0.24, 0.06, 0.07], C.bois, "lisse", undefined, M);
    bx(L, [0, 0.25, 0.02], [0.36, 0.42, 0.04], C.metal, "metal", [0.12, 0, 0], M);
    return;
  }
  if (a.pelle === "epaule") {
    const M = tr(sq.torse, [-0.52, 1.02, 0.05], [-1.0, 0, 0]);
    bx(L, [0, 0.2, 0], [0.07, 1.9, 0.07], C.bois, "lisse", undefined, M);
    bx(L, [0, 1.3, 0], [0.36, 0.42, 0.04], C.metal, "metal", undefined, M);
    return;
  }
  const M = tr(sq.coudeD, [0, -0.5, 0]);
  bx(L, [0, -0.35, 0], [0.07, 1.9, 0.07], C.bois, "lisse", undefined, M);
  bx(L, [0, 0.62, 0], [0.24, 0.06, 0.07], C.bois, "lisse", undefined, M);
  bx(L, [0, -1.45, 0.03], [0.36, 0.42, 0.04], C.metal, "metal", [0.25, 0, 0], M);
}

/** Le chat noir (petit, pattes qui alternent). */
function chat(L: Liste, a: Act): void {
  const M = tr(null, a.p, [0, a.ry, 0]);
  const ph = a.phase ?? 0;
  const N = "#141416";
  bx(L, [0, 0.4, 0], [0.3, 0.26, 0.72], N, "mat", undefined, M);
  bx(L, [0, 0.58, 0.44], [0.3, 0.26, 0.26], N, "mat", undefined, M);
  for (const s of [-1, 1]) {
    bx(L, [s * 0.09, 0.76, 0.42], [0.07, 0.1, 0.05], N, "mat", [0, 0, s * 0.2], M);
    bx(L, [s * 0.075, 0.6, 0.575], [0.05, 0.04, 0.02], "#C8E040", "lum", undefined, M, 1.2);
  }
  for (const [x, z, k] of [[-0.1, 0.26, 0], [0.1, 0.26, 1], [-0.1, -0.26, 1], [0.1, -0.26, 0]] as Array<[number, number, number]>) {
    const sw = Math.sin(ph + k * Math.PI) * 0.35;
    bx(L, [x, 0.14, z], [0.07, 0.3, 0.07], N, "mat", [sw, 0, 0], tr(M, [0, 0.13, 0]));
  }
  bx(L, [0, 0.62, -0.5], [0.05, 0.05, 0.5], N, "mat", [-0.9 + 0.15 * Math.sin(ph * 0.5), 0, 0], M);
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act): void {
  if (a.role === "chat") return chat(L, a);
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
      // long manteau noir : buste, bras, bassin, pans jusqu'aux genoux
      corps(C.noir, C.pantalon, C.chauss, C.peau, { cuisse: C.noir });
      for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.25, 0], [0.5, 0.52, 0.5], C.noir, "mat", undefined, j);
      bx(L, [0, -0.2, 0], [0.98, 0.38, 0.5], C.noir, "mat", undefined, sq.bassin);
      bx(L, [0.14, 0.58, 0.236], [0.16, 0.7, 0.02], C.noirF, "mat", [0, 0, -0.12], T);
      bx(L, [-0.14, 0.58, 0.236], [0.16, 0.7, 0.02], C.noirF, "mat", [0, 0, 0.12], T);
      for (const y of [0.2, 0.44]) bx(L, [-0.12, y, 0.245], [0.07, 0.07, 0.03], "#3A3A40", "lisse", undefined, T);
      // écharpe gris clair : tour du cou et un pan qui tombe devant
      bx(L, [0, 1.0, 0.02], [0.84, 0.2, 0.58], C.echarpe, "mat", undefined, T);
      bx(L, [0.18, 0.66, 0.27], [0.2, 0.62, 0.06], C.echarpe, "mat", [0, 0, 0.06], T);
      bx(L, [0.18, 0.33, 0.28], [0.2, 0.06, 0.06], "#A8A9AE", "mat", undefined, T);
      cheveuxBataille(L, H, C.chatain);
      visage({ peau: C.peau, face: a.face, ouv: a.ouv, sourcil: "#4A2E1A" });
      break;
    }
    case "fos": {
      // chemise à carreaux verte (bras, haut du buste), salopette brune (jambes, bavette, bretelles)
      corps(C.vert, C.brun, C.bottes, C.peauV, { cuisse: C.brun });
      bx(L, [0, 0.3, 0.245], [0.72, 0.62, 0.04], C.brun, "mat", undefined, T);
      bx(L, [0, 0.42, 0.27], [0.3, 0.2, 0.02], C.brunF, "mat", undefined, T);
      for (const x of [-0.26, 0.26]) {
        bx(L, [x, 0.8, 0.245], [0.1, 0.4, 0.04], C.brun, "mat", undefined, T);
        bx(L, [x, 0.62, 0.27], [0.08, 0.08, 0.02], "#C8B070", "metal", undefined, T);
        bx(L, [x, 0.75, -0.245], [0.1, 0.5, 0.04], C.brun, "mat", undefined, T);
      }
      bx(L, [0, 0.35, 0], [0.95, 0.6, 0.48], C.brun, "mat", undefined, T);
      // carreaux : bandes plus sombres sur les bras et le haut du buste
      for (const b of [sq.brasG, sq.brasD, sq.coudeG, sq.coudeD]) {
        bx(L, [0, -0.12, 0], [0.46, 0.06, 0.46], C.vertF, "mat", undefined, b);
        bx(L, [0, -0.3, 0], [0.46, 0.06, 0.46], C.vertF, "mat", undefined, b);
      }
      for (const y of [0.78, 0.94]) bx(L, [0, y, 0], [0.94, 0.05, 0.48], C.vertF, "mat", undefined, T);
      for (const x of [-0.12, 0.12]) bx(L, [x, 0.85, 0.235], [0.05, 0.3, 0.02], C.vertF, "mat", undefined, T);
      cheveuxCourts(L, H, "#D8D4CC");
      if (a.casquette) casquette(L, H, true);
      visage({ peau: C.peauV, face: a.face, ouv: a.ouv, sourcil: "#ECEAE4", moustache: C.moustache, rides: 1 });
      break;
    }
    case "veuve": {
      corps("#18181C", "#18181C", C.chauss, "#EEC8A6", { cuisse: "#18181C" });
      bx(L, [0, -0.3, 0], [0.98, 0.6, 0.52], "#18181C", "mat", undefined, sq.bassin);
      bx(L, [0, 0.82, 0], [1.02, 0.4, 0.56], "#26262C", "mat", undefined, T);
      chignon(L, H, "#B8B4AE");
      visage({ peau: "#EEC8A6", face: a.face, ouv: a.ouv, cils: true, sourcil: "#9A968E", rides: 0.9, levres: "#A06070" });
      break;
    }
    case "vieux": {
      corps("#B8A47E", "#5A5A62", C.chauss, "#E8C0A0");
      for (const y of [0.25, 0.5, 0.75]) bx(L, [-0.1, y, 0.245], [0.06, 0.06, 0.03], "#6A5A40", "lisse", undefined, T);
      cheveuxCourts(L, H, "#C8C4BC");
      bx(L, [0, 0.9, -0.02], [0.9, 0.16, 0.9], "#5A5A5E", "mat", undefined, H);
      bx(L, [0, 0.85, 0.5], [0.72, 0.05, 0.3], "#4A4A4E", "mat", undefined, H);
      visage({ peau: "#E8C0A0", face: a.face, ouv: a.ouv, sourcil: "#C8C4BC", moustache: "#BDB8B0", rides: 0.8 });
      break;
    }
    default: {
      const s = DEUIL[(a.v ?? 0) % DEUIL.length];
      corps(s.haut, s.bas, C.chauss, s.peau);
      bx(L, [0, -0.2, 0], [0.95, 0.34, 0.48], s.haut, "mat", undefined, sq.bassin);
      if (s.jupe) bx(L, [0, -0.38, 0], [0.98, 0.62, 0.52], s.bas, "mat", undefined, sq.bassin);
      bx(L, [0, 0.98, 0.02], [0.78, 0.14, 0.5], "#0E0E12", "mat", undefined, T);
      if (s.jupe) chignon(L, H, s.cheveux);
      else cheveuxCourts(L, H, s.cheveux);
      if (s.chapeau) {
        bx(L, [0, 0.92, 0], [1.1, 0.05, 1.1], s.chapeau, "mat", undefined, H);
        bx(L, [0, 1.06, 0], [0.78, 0.28, 0.78], s.chapeau, "mat", undefined, H);
      }
      visage({ peau: s.peau, face: a.face, ouv: a.ouv, sourcil: s.cheveux, cils: s.jupe, rides: (a.v ?? 0) === 2 ? 0.8 : 0 });
      break;
    }
  }
  // ---------------------------------------------------------------- objets tenus
  for (const o of a.tient ?? []) {
    switch (o) {
      case "pelle":
        pelle(L, a, sq);
        break;
      case "torche": {
        const M = tr(sq.coudeD, [0, -0.55, 0.02]);
        cy(L, [0, -0.08, 0], [0.11, 0.38, 0.11], "#1A1A1E", "lisse", undefined, M);
        cy(L, [0, -0.3, 0], [0.15, 0.1, 0.15], "#2A2A30", "metal", undefined, M);
        cy(L, [0, -0.36, 0], [0.12, 0.02, 0.12], "#FFF6DA", "lum", undefined, M, 3);
        break;
      }
      case "lanterne": {
        const h = pt(sq.coudeG, [0, -0.5, 0]);
        lanterneObjet(L, [h[0], h[1] - 0.45, h[2]], a.ry);
        break;
      }
      case "arrosoir": {
        const M = tr(sq.coudeD, [0, -0.62, 0.05], [0.9, 0, 0]);
        bx(L, [0, -0.1, 0], [0.32, 0.36, 0.24], "#3A6A4A", "lisse", undefined, M);
        bx(L, [0, -0.02, 0.3], [0.06, 0.06, 0.42], "#3A6A4A", "lisse", [0.5, 0, 0], M);
        bx(L, [0, 0.14, -0.02], [0.05, 0.16, 0.2], "#2E5A3C", "lisse", undefined, M);
        break;
      }
      case "fleur":
        fleur(L, tr(sq.coudeD, [0, -0.5, 0.05], [Math.PI, 0, 0]), "#F6F2EA", 1.1);
        break;
      case "parapluie": {
        const h = pt(sq.coudeG, [0, -0.5, 0]);
        const M = tr(null, [h[0], 0, h[2]], [0, a.ry, 0.06]);
        bx(L, [0, h[1] * 0.5, 0], [0.04, h[1], 0.04], "#2A2A2E", "metal", undefined, M);
        cy(L, [0, h[1] * 0.42, 0], [0.16, h[1] * 0.62, 0.16], "#121216", "mat", undefined, M);
        bx(L, [0, h[1] + 0.06, 0.06], [0.05, 0.12, 0.16], "#3A2A1E", "lisse", undefined, M);
        break;
      }
      case "mouchoir":
        bx(L, [0, -0.52, 0.06], [0.16, 0.03, 0.2], "#F4F2EC", "mat", [0.4, 0, 0.2], sq.coudeD);
        break;
      case "casquette": {
        const h = pt(sq.coudeD, [0, -0.5, 0]);
        const g = pt(sq.coudeG, [0, -0.5, 0]);
        casquette(L, tr(null, [(h[0] + g[0]) / 2, (h[1] + g[1]) / 2, (h[2] + g[2]) / 2], [0, a.ry, 0]), false);
        break;
      }
      default:
        break;
    }
  }
  if (a.lanterneSol) lanterneObjet(L, [a.lanterneSol[0], 0.45, a.lanterneSol[2]], a.ry);
}
/** Lanterne d'extérieur (centre de la flamme en `p`) : cadre noir, verre ambré, anse. */
export function lanterneObjet(L: Liste, p: V3, ry: number): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, -0.3, 0], [0.34, 0.06, 0.34], "#1E1E22", "metal", undefined, M);
  bx(L, [0, 0.3, 0], [0.36, 0.08, 0.36], "#1E1E22", "metal", undefined, M);
  bx(L, [0, 0.4, 0], [0.2, 0.1, 0.2], "#1E1E22", "metal", undefined, M);
  for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) bx(L, [x, 0, z], [0.04, 0.56, 0.04], "#1E1E22", "metal", undefined, M);
  bx(L, [0, 0, 0], [0.26, 0.5, 0.26], "#FFC870", "lum", undefined, M, 2.4);
  bx(L, [0, 0.52, 0], [0.03, 0.16, 0.24], "#2A2A2E", "metal", undefined, M);
}
