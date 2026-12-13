/**
 * « Règle n°10 » (prenommere) — les personnages, en boîtes et plaques (cf. objets.tsx), ≈ 2,8 u de haut, visages en texture expressive (toile.ts),
 * et leurs accessoires : écharpe, lunettes rondes, chignon, cardigan, chemise de nuit, robe jaune, châle, tablier et couronne en papier à surnom, louche,
 * tasse, livre, couffin, bébé emmailloté avec son carton brodé « SACHA », bulle « ? », éclat des yeux, halo du fondu âgée → jeune.
 * Aucun logo, aucune marque.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, type Liste } from "./objets";
import { PI, alea, pt, squelette, tr, type M4, type V3 } from "./poses";
import { texCarton, texHalo, texQuestion, texSurnom, texVisage } from "./toile";

export const C = {
  veste: "#1F4F3A",
  vesteF: "#173E2D",
  echarpe: "#D9A21E",
  echarpeF: "#B8861A",
  pantalon: "#2E2F3A",
  chaussS: "#3A2A20",
  noir: "#17141A",
  peauS: "#E2B08A",
  peauR: "#EBC2A2",
  cardigan: "#CDB892",
  cardiganF: "#B4A07A",
  jupe: "#5E5468",
  nuit: "#F1EEE6",
  gris: "#BDB8B2",
  robe: "#E8B828",
  robeF: "#C99A1A",
  chatain: "#6A3E24",
  chale: "#6A3A86",
  chaleF: "#54286E",
  monture: "#3A2E2A",
  verre: "#DCE8F0",
};
const HAUTS = ["#3E6E8E", "#B85A6A", "#5C7B4A", "#7A6A9E", "#C98A3E", "#4A6A9A", "#9E4E4E", "#3E8A7E", "#B89A5A", "#6E5A8E", "#D98A5E", "#5E8EB8"];
const CHEVEUX = ["#3A2A20", "#6E4A2E", "#1E1E22", "#A9824A", "#5A3A2A", "#8A8A8A", "#C98A4A"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, manche = haut, mains = peau): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.04], [0.47, 0.14, 0.56], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], manche, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], mains, "mat", undefined, c);
  }
}
function cheveux(L: Liste, H: M4, c: string, long = 0, frange = true): void {
  bx(L, [0, 0.85, -0.02], [0.9, 0.16, 0.9], c, "mat", undefined, H);
  bx(L, [0, 0.55 - long / 2, -0.43], [0.9, 0.58 + long, 0.1], c, "mat", undefined, H);
  bx(L, [0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  bx(L, [-0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  if (frange) bx(L, [0.06, 0.76, 0.42], [0.82, 0.14, 0.07], c, "mat", [0, 0, -0.06], H);
}
/** Lunettes rondes (cercles en anneau de petites boîtes) ; `y` = hauteur des yeux dans le repère de la tête. */
function lunettes(L: Liste, H: M4, y = 0.47): void {
  for (const s of [-1, 1]) {
    cy(L, [s * 0.19, y, 0.425], [0.25, 0.02, 0.25], C.monture, "lisse", [PI / 2, 0, 0], H);
    cy(L, [s * 0.19, y, 0.437], [0.19, 0.01, 0.19], C.verre, "lisse", [PI / 2, 0, 0], H);
    bx(L, [s * 0.41, y + 0.02, 0.2], [0.025, 0.035, 0.46], C.monture, "lisse", undefined, H);
  }
  bx(L, [0, y + 0.02, 0.43], [0.1, 0.025, 0.025], C.monture, "lisse", undefined, H);
}

// ================================================================== Personnage
export function figure(L: Liste, a: Act, T = 0, cam?: V3): void {
  const ech = a.ech ?? 1;
  const sq = squelette(a.p, a.ry, a.pose, ech, a.rx ?? 0);
  const To = sq.torse;
  const H = sq.tete;
  const v = a.v;
  let peau = PEAUX[v % PEAUX.length];
  let haut = HAUTS[v % HAUTS.length];
  let manche = haut;
  let bas = ["#3A3A44", "#4A3E36", "#2E3A4A", "#5A4A3A"][v % 4];
  let chauss = ["#2A2428", "#6A3A2A", "#3A3A44"][v % 3];
  let jupe: string | undefined;
  let longue = false;
  let poil: string | undefined;
  switch (a.role) {
    case "sacha":
      peau = C.peauS;
      haut = C.veste;
      manche = C.veste;
      bas = C.pantalon;
      chauss = C.chaussS;
      poil = C.noir;
      break;
    case "rose":
      peau = C.peauR;
      haut = C.cardigan;
      manche = C.cardigan;
      bas = a.nuit ? C.nuit : C.jupe;
      chauss = a.nuit ? "#C8B8A8" : "#5A3A2E";
      jupe = a.nuit ? C.nuit : C.jupe;
      longue = !!a.nuit;
      poil = C.gris;
      break;
    case "roseJeune":
      peau = C.peauR;
      haut = C.robe;
      manche = C.peauR;
      bas = C.peauR;
      chauss = "#8A5A2A";
      jupe = C.robe;
      poil = C.chatain;
      break;
    case "biblio":
      peau = "#E6BC9C";
      haut = "#4A4450";
      manche = "#4A4450";
      bas = "#4A4450";
      chauss = "#2A2026";
      jupe = "#4A4450";
      longue = true;
      poil = "#E4E0DA";
      break;
    case "ado":
      peau = "#E8BC98";
      haut = "#C8383A";
      manche = "#C8383A";
      bas = "#34466E";
      chauss = "#EDEAE4";
      poil = "#4A2E1E";
      break;
    case "mere":
      peau = v === 3 ? "#D9A27A" : "#F0C6A0";
      haut = v === 3 ? "#9E4E4E" : "#3E5E8E";
      manche = haut;
      bas = "#3A3A44";
      jupe = v === 3 ? "#5A3A3A" : "#2E3A5A";
      poil = v === 3 ? "#2A1A12" : "#6E4A2E";
      break;
    case "patronne":
      peau = "#E8B992";
      haut = "#7A3A3A";
      manche = "#7A3A3A";
      jupe = "#7A3A3A";
      poil = "#3A2A20";
      break;
    case "reine":
      peau = "#C9966C";
      haut = "#5A4A8A";
      manche = "#5A4A8A";
      jupe = "#3E3466";
      poil = "#1E140E";
      break;
    case "soupe":
      peau = "#F2CDA8";
      haut = "#3E6A5A";
      manche = "#3E6A5A";
      jupe = "#2E4E44";
      poil = "#A9824A";
      break;
    case "enfant":
      peau = PEAUX[(v * 2 + 1) % PEAUX.length];
      haut = ["#E0475A", "#4C8BD6", "#F2B632", "#7FC9A0", "#9A7AE0", "#F08A3C"][v % 6];
      manche = haut;
      bas = ["#3E4E7A", "#5A4A3A", "#3A3A44"][v % 3];
      chauss = ["#E8E4DC", "#3A3A44", "#C94A4A"][v % 3];
      poil = CHEVEUX[(v + 3) % CHEVEUX.length];
      break;
    case "fille":
      peau = "#E6C0A0";
      haut = "#3A2E3E";
      manche = "#3A2E3E";
      bas = "#2A2430";
      jupe = "#3A2E3E";
      longue = true;
      poil = "#2A1A12";
      break;
    default:
      poil = CHEVEUX[v % CHEVEUX.length];
      break;
  }
  membres(L, sq, haut, longue ? jupe ?? bas : bas, chauss, peau, manche);
  // ---------------------------------------------------------------- torse, bassin, jupe
  bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], haut, "mat", undefined, To);
  if (jupe) {
    // jupe ou robe : longue jusqu'aux chevilles (chemise de nuit, châle, cape), sinon aux genoux
    const lg = longue ? 0.86 : 0.56;
    bx(L, [0, -lg / 2 + 0.04, 0], [1.02, lg, 0.56], jupe, "mat", undefined, sq.bassin);
    bx(L, [0, -lg + 0.1, 0], [1.1, 0.14, 0.62], jupe, "mat", undefined, sq.bassin);
  } else bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], bas, "mat", undefined, sq.bassin);
  // ---------------------------------------------------------------- tête, visage
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  const rides = a.role === "rose" || a.role === "biblio";
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits: a.face.traits, poil: a.role === "rose" || a.role === "biblio" ? "#8A8580" : poil, iris: a.role === "rose" || a.role === "roseJeune" ? "#5A7A4A" : a.role === "sacha" ? "#3A2A20" : undefined }), { M: H });
  void rides;
  switch (a.role) {
    case "sacha": {
      cheveux(L, H, C.noir, 0, true);
      bx(L, [0, 0.9, 0.06], [0.9, 0.1, 0.8], C.noir, "mat", [0.12, 0, 0], H);
      // écharpe moutarde : tour de cou + pan qui pend devant
      bx(L, [0, 1.02, 0.0], [0.7, 0.2, 0.56], C.echarpe, "mat", undefined, To);
      bx(L, [0.18, 0.72, 0.27], [0.2, 0.52, 0.07], C.echarpe, "mat", [0.05, 0, 0.06], To);
      bx(L, [0.18, 0.44, 0.29], [0.21, 0.07, 0.08], C.echarpeF, "mat", undefined, To);
      // veste : col, boutonnage, poches
      bx(L, [0, 0.5, 0.236], [0.06, 0.9, 0.02], C.vesteF, "mat", undefined, To);
      for (const s of [-1, 1]) bx(L, [s * 0.26, 0.18, 0.24], [0.26, 0.05, 0.03], C.vesteF, "mat", undefined, To);
      bx(L, [0, -0.08, 0], [0.97, 0.22, 0.5], C.veste, "mat", undefined, sq.bassin);
      break;
    }
    case "rose": {
      // chignon gris, lunettes rondes ; cardigan ouvert (boutons), chemise de nuit visible dessous la nuit
      bx(L, [0, 0.83, -0.03], [0.88, 0.12, 0.86], C.gris, "mat", undefined, H);
      bx(L, [0, 0.52, -0.43], [0.88, 0.62, 0.08], C.gris, "mat", undefined, H);
      bx(L, [0.43, 0.6, -0.1], [0.06, 0.42, 0.62], C.gris, "mat", undefined, H);
      bx(L, [-0.43, 0.6, -0.1], [0.06, 0.42, 0.62], C.gris, "mat", undefined, H);
      bx(L, [0, 0.86, -0.36], [0.42, 0.36, 0.36], C.gris, "mat", undefined, H);
      lunettes(L, H);
      bx(L, [0, 0.5, 0.236], [0.3, 0.98, 0.02], a.nuit ? C.nuit : "#EDE6D6", "mat", undefined, To);
      for (let i = 0; i < 4; i++) bx(L, [-0.2, 0.75 - i * 0.2, 0.25], [0.05, 0.05, 0.02], "#8A6A4A", "lisse", undefined, To);
      bx(L, [0, -0.04, 0], [0.98, 0.2, 0.52], C.cardigan, "mat", undefined, sq.bassin);
      break;
    }
    case "roseJeune": {
      // cheveux châtains longs et détachés ; robe jaune, petit col blanc
      cheveux(L, H, C.chatain, 0.55, true);
      bx(L, [0, 0.32, -0.5], [0.86, 0.9, 0.12], C.chatain, "mat", undefined, H);
      bx(L, [0, 0.96, 0.2], [0.5, 0.08, 0.08], "#F6F1E4", "mat", undefined, To);
      bx(L, [0, 0.02, 0], [0.98, 0.1, 0.5], C.robeF, "mat", undefined, To);
      break;
    }
    case "biblio": {
      // cheveux blancs courts en chignon bas ; lunettes au bout du nez ; châle violet sur les épaules
      bx(L, [0, 0.83, -0.03], [0.88, 0.12, 0.86], "#E4E0DA", "mat", undefined, H);
      bx(L, [0, 0.52, -0.43], [0.88, 0.62, 0.08], "#E4E0DA", "mat", undefined, H);
      bx(L, [0, 0.3, -0.52], [0.34, 0.3, 0.22], "#E4E0DA", "mat", undefined, H);
      lunettes(L, H, 0.36);
      bx(L, [0, 0.78, 0.0], [1.12, 0.42, 0.62], C.chale, "mat", undefined, To);
      bx(L, [0, 0.5, 0.25], [0.7, 0.5, 0.06], C.chaleF, "mat", [0, 0, PI / 4], To);
      for (let i = 0; i < 6; i++) bx(L, [-0.45 + i * 0.18, 0.5, 0.28], [0.03, 0.16, 0.03], C.chaleF, "mat", undefined, To);
      break;
    }
    case "ado": {
      cheveux(L, H, "#4A2E1E", 0, true);
      bx(L, [0, 0.98, -0.32], [0.8, 0.26, 0.3], "#A82A2C", "mat", [-0.35, 0, 0], To);
      bx(L, [0, 0.2, 0.24], [0.56, 0.24, 0.03], "#A82A2C", "mat", undefined, To);
      break;
    }
    case "patronne":
    case "soupe": {
      cheveux(L, H, poil ?? "#3A2A20", a.role === "soupe" ? 0.2 : 0, true);
      // tablier blanc avec le surnom brodé
      bx(L, [0, 0.36, 0.245], [0.76, 0.86, 0.03], "#F2EEE4", "mat", undefined, To);
      bx(L, [0, -0.3, 0.3], [0.86, 0.62, 0.03], "#F2EEE4", "mat", undefined, sq.bassin);
      pq(L, [0, 0.3, 0.262], [0.72, 0.36], texSurnom(a.role === "patronne" ? "LA PATRONNE" : "MADAME SOUPE", a.role === "patronne" ? "#8A1E24" : "#1E4A3A"), { M: To, alpha: true, rug: 0.8 });
      if (a.role === "soupe") bx(L, [0, 0.88, -0.36], [0.36, 0.3, 0.3], poil ?? "#A9824A", "mat", undefined, H);
      break;
    }
    case "reine": {
      cheveux(L, H, poil ?? "#1E140E", 0.3, true);
      // couronne en papier doré : bandeau + pointes ; « MA REINE » écrit au feutre sur le bandeau
      const Cr = tr(H, [0, 0.98, 0], [0.08, 0, 0]);
      for (let i = 0; i < 4; i++) {
        const ang = (i * PI) / 2;
        const M = tr(Cr, [Math.sin(ang) * 0.47, 0, Math.cos(ang) * 0.47], [0, ang, 0]);
        bx(L, [0, 0, 0], [0.96, 0.3, 0.03], "#E8C04A", "lisse", undefined, M);
        for (let k = -1; k <= 1; k++) bx(L, [k * 0.3, 0.2, 0], [0.12, 0.16, 0.03], "#E8C04A", "lisse", [0, 0, PI / 4], M);
      }
      pq(L, [0, 0, 0.492], [0.86, 0.26], texSurnom("MA REINE", "#7A1E5A"), { M: Cr, alpha: true, rug: 0.7 });
      break;
    }
    case "mere": {
      cheveux(L, H, poil ?? "#6E4A2E", 0, false);
      bx(L, [0, 0.86, -0.4], [0.4, 0.34, 0.3], poil ?? "#6E4A2E", "mat", undefined, H);
      bx(L, [0, 0.96, 0.12], [0.7, 0.12, 0.3], v === 3 ? "#F2EEE4" : "#E8E2D4", "mat", undefined, To);
      if (v === 3) bx(L, [0, 0.3, 0.245], [0.7, 0.8, 0.03], "#3E6A4A", "mat", undefined, To);
      break;
    }
    case "enfant": {
      cheveux(L, H, poil ?? "#3A2A20", v % 3 === 1 ? 0.3 : 0, true);
      break;
    }
    case "fille": {
      // capuche sombre rabattue : le visage reste dans l'ombre
      bx(L, [0, 0.62, -0.06], [1.02, 1.0, 0.98], "#2E2432", "mat", undefined, H);
      bx(L, [0, 1.08, -0.1], [0.8, 0.16, 0.8], "#2E2432", "mat", undefined, H);
      bx(L, [0, 0.66, 0.46], [0.96, 0.16, 0.14], "#2E2432", "mat", undefined, H);
      bx(L, [0, 0.4, -0.12], [1.04, 1.0, 0.7], "#3A2E3E", "mat", undefined, To);
      break;
    }
    default: {
      cheveux(L, H, poil ?? "#3A2A20", v % 4 === 1 ? 0.24 : 0, v % 3 !== 2);
      bx(L, [0, 0.98, 0.12], [0.7, 0.1, 0.28], HAUTS[(v + 5) % HAUTS.length], "mat", undefined, To);
    }
  }
  // ---------------------------------------------------------------- objets tenus
  const mainD = tr(sq.coudeD, [0, -0.5, 0.04]);
  switch (a.tient) {
    case "tasse": {
      cy(L, [0, 0.05, 0.2], [0.2, 0.22, 0.2], "#E8E2D6", "lisse", undefined, mainD);
      cy(L, [0, 0.16, 0.2], [0.16, 0.01, 0.16], "#6A3A1E", "lisse", undefined, mainD);
      break;
    }
    case "louche": {
      bx(L, [0, 0.0, 0.3], [0.06, 0.06, 0.6], "#B8BCC2", "metal", undefined, mainD);
      cy(L, [0, -0.08, 0.62], [0.26, 0.12, 0.26], "#B8BCC2", "metal", undefined, mainD);
      break;
    }
    case "couffin": {
      couffin(L, tr(To, [0, -0.32, 0.6], [0, 0, 0]), true);
      break;
    }
    case "bebe": {
      bebe(L, tr(To, [0.05, 0.42, 0.52], [-0.35, 0.25, 0.1]));
      break;
    }
    default:
      break;
  }
  // ---------------------------------------------------------------- bulle « ? », éclat des yeux, halo du fondu
  if ((a.bulle ?? 0) > 0.02 && cam) {
    const c = pt(H, [0, 1.45, 0]);
    const ry = Math.atan2(cam[0] - c[0], cam[2] - c[2]);
    const s = 0.9 * (0.6 + 0.4 * (a.bulle ?? 0)) * ech;
    pq(L, c, [s, s], texQuestion(), { r: [0, ry, 0], brut: 1, alpha: true, opac: Math.round((a.bulle ?? 0) * 10) / 10 });
  }
  if ((a.brille ?? 0) > 0.02) {
    const k = a.brille ?? 0;
    for (const s of [-1, 1]) pq(L, [s * 0.155, 0.43, 0.43], [0.34 * k, 0.34 * k], texHalo(), { M: H, brut: Math.round(1.6 * k * 10) / 10, additif: true });
  }
  if ((a.lueur ?? 0) > 0.02 && cam) {
    const k = a.lueur ?? 0;
    const c = pt(To, [0, 0.4, 0]);
    const ry = Math.atan2(cam[0] - c[0], cam[2] - c[2]);
    pq(L, c, [5.2 * k, 5.2 * k], texHalo(), { r: [0, ry, 0], brut: Math.round(0.9 * k * 10) / 10, additif: true });
    for (let i = 0; i < 14; i++) {
      const u = (T * 0.6 + alea(i * 3.1)) % 1;
      const ang = alea(i * 5.7) * PI * 2;
      const r = 0.6 + 0.5 * alea(i * 7.3);
      const p: V3 = [c[0] + Math.cos(ang) * r, c[1] - 1.2 + 2.8 * u, c[2] + Math.sin(ang) * r];
      pq(L, p, [0.22 * k, 0.22 * k], texHalo(), { r: [0, ry, 0], brut: Math.round(1.4 * k * (1 - u) * 10) / 10, additif: true });
    }
  }
}

/** Couffin en osier (repère M au centre) ; `plein` = le bébé emmailloté dedans (avec son carton brodé). */
export function couffin(L: Liste, M: M4, plein: boolean): void {
  bx(L, [0, 0, 0], [0.92, 0.3, 0.52], "#B88A4A", "mat", undefined, M);
  bx(L, [0, 0.16, 0.25], [0.92, 0.06, 0.04], "#9A6E34", "mat", undefined, M);
  bx(L, [0, 0.16, -0.25], [0.92, 0.06, 0.04], "#9A6E34", "mat", undefined, M);
  for (const s of [-1, 1]) bx(L, [s * 0.44, 0.16, 0], [0.04, 0.06, 0.52], "#9A6E34", "mat", undefined, M);
  // anses
  for (const s of [-1, 1]) bx(L, [s * 0.2, 0.34, 0], [0.05, 0.36, 0.05], "#9A6E34", "mat", [0, 0, s * 0.5], M);
  if (plein) bebe(L, tr(M, [0.02, 0.2, 0], [-0.2, 0, 0]), false);
}
/** Bébé emmailloté (repère M au centre du lange, tête vers -x local) ; carton brodé « SACHA » sur le devant. */
export function bebe(L: Liste, M: M4, carton = true): void {
  bx(L, [0.06, 0, 0], [0.66, 0.3, 0.32], "#BFD6EE", "mat", undefined, M);
  bx(L, [-0.3, 0.03, 0], [0.12, 0.34, 0.36], "#A9C4E2", "mat", undefined, M);
  const Ht = tr(M, [-0.38, 0.08, 0], [0, 0, 0]);
  bx(L, [0, 0, 0], [0.26, 0.26, 0.26], "#F2CDB0", "mat", undefined, Ht);
  pq(L, [0, 0, 0.132], [0.26, 0.26], texVisage({ peau: "#F2CDB0", yeux: "ferme", sourcils: "doux", bouche: "doux", traits: ["joues"] }), { M: Ht });
  bx(L, [0, 0.13, -0.02], [0.28, 0.05, 0.28], "#E6D2C0", "mat", undefined, Ht);
  if (carton) pq(L, [0.12, 0.0, 0.165], [0.34, 0.16], texCarton("SACHA"), { M, rug: 0.9 });
}
/** Tête (monde) d'un acteur. */
export function teteDe(a: Act): V3 {
  return pt(squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).tete, [0, 0.4, 0]);
}
/** Repère du bébé dans les bras (pour l'insert du carton). */
export function repereBebe(a: Act): M4 {
  return tr(squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).torse, [0.05, 0.42, 0.52], [-0.35, 0.25, 0.1]);
}
