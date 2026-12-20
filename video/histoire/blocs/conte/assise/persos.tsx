/**
 * « Le permis de s'asseoir » (humour) — personnages, objets tenus et MEUBLES (chaises de toutes les formes), en boîtes et plaques (lots
 * instanciés). Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   LUCIEN : grand et maigre, chemise HAWAÏENNE bleue à fleurs, short beige, chaussettes blanches dans des sandales, sac à dos vert,
 *   casquette ROUGE (de plus en plus de travers), longs sourcils, moustache fine ; TAMPON rouge « NON CONFORME » sur le front dès S7 ;
 *   L'INSPECTRICE : grande et raide, uniforme municipal BLEU MARINE à boutons dorés, képi, chignon noir serré, lunettes rectangulaires,
 *   rouge à lèvres, ÉNORME TAMPON (manche en bois, encre rouge) dans un étui à la ceinture comme un pistolet, boîtier à contraventions ;
 *   plaque « 11 ANS DEBOUT » sur la poitrine en S8 seulement (avant : un simple insigne doré) ;
 *   LE CLUB DES MAMIES : survêtements fluo (rose, vert, violet, orange) à bandes blanches, bandeaux, baskets, chignons blancs/violets ;
 *   LE PASSANT : moustachu, peignoir rayé, pantoufles, tasse.
 * Aucune marque, aucun logo, aucun personnage protégé.
 */
import { squeletteA, type Act, type Look, type Sorte, type Tient } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, pt, tr, type M4, type V3 } from "./poses";
import { RATIO_CARTE, RATIO_MARQUE, RATIO_PLAQUE, RATIO_PV, texCarte, texChemise, texMarque, texPV, texPlaque, texRayures, texSurv, texVisage } from "./toile";
import { MAMIES } from "./histoire";

export const C = {
  bleuH: "#1E6AD8",
  beige: "#D8C49A",
  rouge: "#E0202A",
  marine: "#1A2A5A",
  marineF: "#111C40",
  or: "#F2B630",
  blanc: "#FBFBF8",
  noir: "#18181C",
  bois: "#8A5A32",
};
const PEAU: Record<string, string> = {
  lucien: "#F2C6A0",
  inspectrice: "#EBC6A6",
  mamie: "#F4D2B8",
  passant: "#D9A27A",
};
const PEAU_MAMIE = ["#F4D2B8", "#C98B5E", "#F1C9A5", "#8E5A3A"];
export const peauDe = (a: Act) => (a.role === "fig" ? (a.look?.peau ?? "#EDB993") : a.role === "mamie" ? PEAU_MAMIE[a.n ?? 0] : (PEAU[a.role] ?? "#EDB993"));

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; jupe?: boolean; poignet?: string; tibia?: string; chaussette?: string } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], o.jupe ? peau : bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], o.tibia ?? (o.jupe ? peau : bas), "mat", undefined, g);
    if (o.chaussette) bx(L, [0, -0.29, 0], [0.47, 0.14, 0.47], o.chaussette, "mat", undefined, g);
    bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    if (o.poignet) bx(L, [0, -0.32, 0], [0.47, 0.1, 0.47], o.poignet, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], peau, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, n: a.n, peau, face: a.face, ouv: a.ouv, cils: a.look?.cils, moustache: a.look?.moustache, lunettes: a.look?.lunettes }), { M: H });
}
/** Repère de la main (monde). */
export function mainA(a: Act, cote: "g" | "d"): M4 {
  const sq = squeletteA(a);
  return tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]);
}
/** Repère « frontal » à la main : centré sur la main, orienté comme le corps, à l'échelle du personnage. */
export function devant(a: Act, cote: "g" | "d"): M4 {
  const p = pt(mainA(a, cote), [0, -0.1, 0.05]);
  return tr(null, p, [0, a.ry, 0], a.ech ?? 1);
}
/** Le repère du gros TAMPON dans la main (le caoutchouc est à -0,74 sur y local, dans l'axe de l'avant-bras). */
export const reperTampon = (a: Act): M4 => (a.tamponAxe ? tr(mainA(a, "d"), [0, 0.02, 0], [0, 0, 0], a.tamponEch ?? 1.0) : tr(null, pt(mainA(a, "d"), [0, 0.02, 0]), [0, a.ry, 0], a.ech ?? 1));
/** Le point d'impact (monde) du caoutchouc du tampon tenu par `a`. */
export const faceTampon = (a: Act): V3 => pt(reperTampon(a), [0, -0.78, 0]);

// ------------------------------------------------------------------ Les MEUBLES (repère : pieds au sol, assise tournée vers +z)
/** Hauteur du dessus de l'assise des meubles « normaux ». */
export const H_ASSISE = 0.4;
export function meubleB(L: Liste, sorte: Sorte, c: string, M: M4, marque = false): void {
  switch (sorte) {
    case "chaise": {
      for (const [x, z] of [[-0.32, -0.28], [0.32, -0.28], [-0.32, 0.28], [0.32, 0.28]]) bx(L, [x, 0.18, z], [0.08, 0.36, 0.08], c, "lisse", undefined, M);
      bx(L, [0, 0.38, 0], [0.78, 0.08, 0.72], c, "lisse", undefined, M);
      for (const x of [-0.32, 0.32]) bx(L, [x, 0.8, -0.32], [0.08, 0.8, 0.08], c, "lisse", undefined, M);
      bx(L, [0, 1.12, -0.32], [0.78, 0.22, 0.06], c, "lisse", undefined, M);
      bx(L, [0, 0.82, -0.32], [0.62, 0.08, 0.05], c, "lisse", undefined, M);
      break;
    }
    case "tabouret": {
      bx(L, [0, 0.2, 0], [0.1, 0.4, 0.1], "#C8CCD4", "metal", undefined, M);
      bx(L, [0, 0.03, 0], [0.44, 0.06, 0.44], "#C8CCD4", "metal", undefined, M);
      bx(L, [0, 0.4, 0], [0.56, 0.1, 0.56], c, "lisse", undefined, M);
      break;
    }
    case "fauteuil": {
      bx(L, [0, 0.22, 0.02], [1.2, 0.44, 0.95], c, "mat", undefined, M);
      bx(L, [0, 0.48, 0.06], [0.86, 0.12, 0.8], "#B8584A", "mat", undefined, M);
      for (const x of [-0.55, 0.55]) bx(L, [x, 0.58, 0.02], [0.2, 0.32, 0.95], c, "mat", undefined, M);
      bx(L, [0, 0.95, -0.38], [1.2, 1.0, 0.24], c, "mat", undefined, M);
      break;
    }
    case "pouf": {
      bx(L, [0, 0.22, 0], [0.7, 0.44, 0.7], c, "mat", [0, 0.39, 0], M);
      bx(L, [0, 0.22, 0], [0.7, 0.44, 0.7], c, "mat", [0, -0.39, 0], M);
      bx(L, [0, 0.45, 0], [0.4, 0.04, 0.4], "#FFFFFF", "mat", undefined, M);
      break;
    }
    case "canape": {
      bx(L, [0, 0.22, 0], [2.7, 0.44, 1.05], c, "mat", undefined, M);
      bx(L, [0, 0.5, 0.08], [2.3, 0.14, 0.86], "#3FB8A6", "mat", undefined, M);
      for (const x of [-1.25, 1.25]) bx(L, [x, 0.62, 0], [0.24, 0.4, 1.05], c, "mat", undefined, M);
      bx(L, [0, 1.0, -0.42], [2.7, 1.0, 0.26], c, "mat", undefined, M);
      bx(L, [-0.6, 0.72, -0.2], [0.5, 0.4, 0.14], "#FFD23A", "mat", [0.3, 0.2, 0.2], M);
      break;
    }
    case "transat": {
      for (const x of [-0.36, 0.36]) {
        bx(L, [x, 0.25, 0.3], [0.06, 0.06, 1.1], C.bois, "lisse", [0.45, 0, 0], M);
        bx(L, [x, 0.55, -0.35], [0.06, 0.06, 1.2], C.bois, "lisse", [-0.9, 0, 0], M);
      }
      pq(L, [0, 0.5, -0.1], [0.68, 1.4], texRayures(c, 6), { M: tr(M, [0, 0, 0], [-PI / 2 + 0.75, 0, 0]), rug: 0.8 });
      pq(L, [0, 0.5, -0.1], [0.68, 1.4], texRayures(c, 6), { M: tr(M, [0, 0, 0], [PI / 2 + 0.75, PI, 0]), rug: 0.8 });
      break;
    }
  }
  if (marque && (sorte === "chaise" || sorte === "tabouret")) pq(L, [0, 0.46, 0], [0.5, 0.5 / RATIO_MARQUE], texMarque(), { M: tr(M, [0, 0, 0], [-PI / 2, 0, 0.2]), alpha: true, rug: 0.7 });
}

// ------------------------------------------------------------------ Objets tenus
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Tient | undefined, T: number, o: { pv?: number; marquePv?: boolean }): void {
  if (!quoi || quoi === "rien") return;
  const M = mainA(a, cote);
  const D = devant(a, cote);
  switch (quoi) {
    case "carte": {
      const G = tr(D, [0, 0.28, 0.14], [0, 0, 0.08 * Math.sin(T * 5 + (cote === "g" ? 1 : 0))]);
      const w = 0.62;
      pq(L, [0, 0, 0.012], [w, w / RATIO_CARTE], texCarte(), { M: G, rug: 0.45, alpha: true });
      pq(L, [0, 0, -0.012], [w, w / RATIO_CARTE], texCarte(), { M: G, rug: 0.45, alpha: true, r: [0, PI, 0] });
      break;
    }
    case "tampon": {
      // l'ÉNORME tampon : pommeau dans le poing, long manche de bois, semelle noire, caoutchouc rouge
      const G = reperTampon(a);
      bx(L, [0, 0.04, 0], [0.26, 0.22, 0.26], "#6A3E1E", "lisse", undefined, G);
      bx(L, [0, -0.25, 0], [0.16, 0.5, 0.16], "#A8703C", "lisse", undefined, G);
      bx(L, [0, -0.56, 0], [0.62, 0.16, 0.44], "#2A2A30", "lisse", undefined, G);
      bx(L, [0, -0.66, 0], [0.66, 0.06, 0.48], "#F2B630", "metal", undefined, G);
      bx(L, [0, -0.73, 0], [0.6, 0.07, 0.42], "#E0101E", "mat", undefined, G);
      break;
    }
    case "boitier":
    case "pv": {
      if (a.role === "lucien") {
        // Lucien tient la contravention à deux mains devant lui
        const G = tr(D, [-0.25, 0.25, 0.2], [-0.3, 0, 0]);
        pq(L, [0, 0, 0], [0.42, 0.42 / RATIO_PV], texPV(), { M: G, rug: 0.8 });
        pq(L, [0, 0, -0.01], [0.42, 0.42 / RATIO_PV], texPV(), { M: G, rug: 0.8, r: [0, PI, 0] });
        break;
      }
      // le BOÎTIER à contraventions (gris, fente, voyant rouge) ; la bande de papier qui en sort et se déroule
      const G = tr(D, [0, 0.05, 0.16]);
      bx(L, [0, 0, 0], [0.42, 0.56, 0.2], "#5A6270", "lisse", undefined, G);
      bx(L, [0, 0.14, 0.11], [0.3, 0.14, 0.02], "#A8E8FF", "lum", undefined, G, 1.1);
      bx(L, [0.12, -0.12, 0.11], [0.08, 0.08, 0.02], "#FF2A2A", "lum", undefined, G, 1.6);
      const l = Math.max(0.02, (o.pv ?? 0) * (a.role === "inspectrice" && quoi === "pv" ? 0.7 : 1.05));
      if (l > 0.03) {
        const P = tr(G, [0, -0.28 - l / 2, 0.06], [0.08 * Math.sin(T * 9), 0, 0.03 * Math.sin(T * 7)]);
        pq(L, [0, 0, 0.005], [0.36, l], texPV(), { M: P, rug: 0.8 });
        pq(L, [0, 0, -0.005], [0.36, l], texPV(), { M: P, rug: 0.8, r: [0, PI, 0] });
        if (o.marquePv) pq(L, [0, l / 2 - 0.3, 0.02], [0.34, 0.34 / RATIO_MARQUE], texMarque(), { M: P, alpha: true, rug: 0.7, r: [0, 0, 0.15] });
      }
      break;
    }
    case "chaise": {
      // portée au-dessus de la tête, à deux mains
      const sq = squeletteA(a);
      const c = pt(sq.tete, [0, 1.15, 0.1]);
      meubleB(L, "chaise", "#F2C21A", tr(null, [c[0], c[1] - 0.6, c[2]], [0, a.ry + 0.2, 0.1 * Math.sin(T * 6)]));
      break;
    }
    case "journal": {
      const G = tr(D, [0.1, 0.2, 0.2], [-0.5, 0, 0]);
      bx(L, [0, 0, 0], [0.6, 0.44, 0.02], "#F4F0E4", "mat", undefined, G);
      bx(L, [0, 0.12, 0.015], [0.5, 0.08, 0.01], "#3A3A44", "mat", undefined, G);
      break;
    }
    case "tasse": {
      const G = tr(M, [0, -0.15, 0.08]);
      bx(L, [0, 0, 0], [0.18, 0.2, 0.18], "#FFFFFF", "lisse", undefined, G);
      bx(L, [0, 0.09, 0], [0.14, 0.02, 0.14], "#5A3014", "mat", undefined, G);
      break;
    }
    default:
      break;
  }
}

// ------------------------------------------------------------------ Chevelures
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], c, "mat", undefined, H);
  for (const s of [1, -1]) bx(L, [s * 0.415, 0.68, -0.12], [0.04, 0.24, 0.42], c, "mat", undefined, H);
}
function coiffureFig(L: Liste, H: M4, k: Look): void {
  switch (k.coiffure) {
    case 1:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.2, -0.42], [0.86, 0.9, 0.1], k.cheveux, "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.43, 0.3, -0.15], [0.06, 0.7, 0.5], k.cheveux, "mat", undefined, H);
      break;
    case 2:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.95, -0.2], [0.42, 0.32, 0.42], k.cheveux, "mat", undefined, H);
      break;
    case 3:
      // chapeau de paille
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.86, 0], [1.3, 0.05, 1.3], "#F2D27A", "mat", undefined, H);
      bx(L, [0, 1.0, 0], [0.82, 0.26, 0.82], "#F2D27A", "mat", undefined, H);
      bx(L, [0, 0.92, 0], [0.84, 0.07, 0.84], k.acc, "mat", undefined, H);
      break;
    case 4:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.9, 0], [0.86, 0.2, 0.86], k.acc, "mat", undefined, H);
      bx(L, [0, 0.84, 0.55], [0.8, 0.06, 0.4], k.acc, "mat", undefined, H);
      break;
    case 5:
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.6, -0.12], [0.04, 0.2, 0.42], k.cheveux, "mat", undefined, H);
      bx(L, [0, 0.55, -0.42], [0.84, 0.3, 0.06], k.cheveux, "mat", undefined, H);
      break;
    default:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.9, 0.06], [0.7, 0.1, 0.6], k.cheveux, "mat", undefined, H);
  }
}

// ------------------------------------------------------------------ Le personnage
export function figure(L: Liste, a: Act, T = 0, o: { pv?: number; marquePv?: boolean } = {}): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauDe(a);
  switch (a.role) {
    case "lucien": {
      // grand et maigre : chemise hawaïenne (manches courtes), short beige, tibias nus, chaussettes blanches + sandales
      membres(L, sq, C.bleuH, C.beige, "#7A4A22", peau, { avant: peau, tibia: peau, chaussette: "#FFFFFF" });
      bx(L, [0, 0.5, 0], [0.9, 1.0, 0.5], C.bleuH, "mat", undefined, Tq);
      pq(L, [0, 0.5, 0.252], [0.9, 1.0], texChemise(), { M: Tq, rug: 0.85 });
      pq(L, [0, 0.5, -0.252], [0.9, 1.0], texChemise(), { M: Tq, rug: 0.85, r: [0, PI, 0] });
      // col ouvert, boutons
      for (const s of [1, -1]) bx(L, [s * 0.14, 0.92, 0.26], [0.22, 0.18, 0.03], "#FFFFFF", "mat", [0, 0, s * 0.5], Tq);
      bx(L, [0, 0.86, 0.256], [0.18, 0.2, 0.01], peau, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.92, 0.14, 0.52], C.beige, "mat", undefined, sq.bassin);
      // sac à dos vert
      bx(L, [0, 0.5, -0.42], [0.7, 0.8, 0.34], "#3A8A4A", "mat", undefined, Tq);
      bx(L, [0, 0.28, -0.6], [0.5, 0.3, 0.06], "#2E6A3A", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.3, 0.6, 0.0], [0.1, 0.9, 0.54], "#2E6A3A", "mat", undefined, Tq);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#6A4020");
      // casquette ROUGE (de travers au fil du sketch)
      const tv = a.travers ?? 0;
      const K = tr(H, [0.06 * tv, 0, 0], [0, 0.55 * tv, 0.16 * tv]);
      bx(L, [0, 0.92, 0], [0.88, 0.22, 0.88], C.rouge, "mat", undefined, K);
      bx(L, [0, 0.84, 0.58], [0.82, 0.06, 0.46], C.rouge, "mat", undefined, K);
      bx(L, [0, 1.05, 0], [0.12, 0.06, 0.12], "#FFFFFF", "mat", undefined, K);
      if (a.front) pq(L, [0.02, 0.73, 0.41], [0.5, 0.5 / RATIO_MARQUE], texMarque(), { M: H, alpha: true, rug: 0.7, r: [0, 0, -0.1] });
      break;
    }
    case "inspectrice": {
      // uniforme bleu marine, boutons dorés, ceinturon, étui du tampon (droite), boîtier (gauche), képi
      membres(L, sq, C.marine, C.marine, "#0E0E12", peau, { poignet: C.or });
      bx(L, [0, 0.5, 0], [0.92, 1.0, 0.5], C.marine, "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0.12, 0.2 + i * 0.22, 0.26], [0.08, 0.08, 0.03], C.or, "metal", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.38, 0.98, 0.0], [0.26, 0.06, 0.4], C.or, "metal", undefined, Tq);
      bx(L, [0, 0.93, 0.2], [0.4, 0.14, 0.14], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, 0.88, 0.27], [0.08, 0.16, 0.02], "#D8102A", "mat", undefined, Tq);
      if (a.plaque) {
        bx(L, [-0.22, 0.66, 0.26], [0.46, 0.21, 0.03], "#8A5A10", "metal", undefined, Tq);
        pq(L, [-0.22, 0.66, 0.279], [0.42, 0.42 / RATIO_PLAQUE], texPlaque(), { M: Tq, lum: 1.15 });
      } else bx(L, [-0.22, 0.66, 0.265], [0.16, 0.2, 0.03], C.or, "metal", undefined, Tq);
      bx(L, [0, 0.08, 0], [0.96, 0.14, 0.54], "#121216", "lisse", undefined, Tq);
      bx(L, [0, 0.08, 0.275], [0.16, 0.12, 0.03], C.or, "metal", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.92, 0.14, 0.52], C.marine, "mat", undefined, sq.bassin);
      // l'étui (hanche droite = -x) et le tampon rangé dedans, comme un pistolet
      bx(L, [-0.56, -0.08, 0.04], [0.24, 0.42, 0.4], "#3A2414", "lisse", undefined, sq.bassin);
      if (a.etui !== false) {
        bx(L, [-0.56, 0.24, 0.04], [0.18, 0.32, 0.18], "#A8703C", "lisse", undefined, sq.bassin);
        bx(L, [-0.56, 0.42, 0.04], [0.26, 0.16, 0.26], "#6A3E1E", "lisse", undefined, sq.bassin);
        bx(L, [-0.56, -0.32, 0.04], [0.3, 0.1, 0.46], "#E0101E", "mat", undefined, sq.bassin);
      }
      // le boîtier à contraventions (hanche gauche), quand elle ne le tient pas
      if (a.gauche !== "boitier" && a.gauche !== "pv") bx(L, [0.56, -0.05, 0.06], [0.16, 0.42, 0.34], "#5A6270", "lisse", undefined, sq.bassin);
      tete(L, a, H, peau);
      // chignon noir serré
      bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], "#0E0E10", "mat", undefined, H);
      bx(L, [0, 0.5, -0.42], [0.84, 0.6, 0.06], "#0E0E10", "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.66, -0.12], [0.04, 0.26, 0.42], "#0E0E10", "mat", undefined, H);
      bx(L, [0, 0.62, -0.56], [0.34, 0.34, 0.24], "#0E0E10", "mat", undefined, H);
      // képi
      bx(L, [0, 0.98, 0], [0.9, 0.3, 0.9], C.marine, "mat", undefined, H);
      bx(L, [0, 1.15, 0.02], [0.96, 0.06, 0.96], C.marineF, "mat", undefined, H);
      bx(L, [0, 0.9, 0.0], [0.92, 0.1, 0.92], C.or, "metal", undefined, H);
      bx(L, [0, 0.86, 0.56], [0.84, 0.05, 0.36], "#0E0E12", "lisse", [0.18, 0, 0], H);
      bx(L, [0, 1.02, 0.46], [0.16, 0.16, 0.02], C.or, "metal", undefined, H);
      break;
    }
    case "mamie": {
      const coul = MAMIES[a.n ?? 0];
      membres(L, sq, coul, coul, "#FFFFFF", peau, { poignet: "#FFFFFF" });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.54], coul, "mat", undefined, Tq);
      pq(L, [0, 0.5, 0.272], [0.96, 1.0], texSurv(coul), { M: Tq, rug: 0.6 });
      bx(L, [0, 0.82, 0.275], [0.06, 0.34, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.14, 0.55], coul, "mat", undefined, sq.bassin);
      for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0.235, -0.24, 0], [0.02, 0.47, 0.1], "#FFFFFF", "mat", undefined, j);
      tete(L, a, H, peau);
      const ch = ["#B89AF0", "#F2F2F6", "#D8C8F8", "#EDEDF2"][a.n ?? 0];
      cheveuxCourts(L, H, ch);
      bx(L, [0, 1.02, -0.1], [0.5, 0.36, 0.5], ch, "mat", undefined, H);
      // bandeau éponge
      const band = ["#FFE14A", "#FF3FA8", "#3AE84A", "#3FD0FF"][a.n ?? 0];
      bx(L, [0, 0.78, 0], [0.9, 0.14, 0.9], band, "mat", undefined, H);
      break;
    }
    case "passant": {
      // peignoir rayé, pantoufles
      membres(L, sq, "#BFE4F8", "#BFE4F8", "#2A6AD8", peau, { tibia: peau });
      bx(L, [0, 0.5, 0], [1.02, 1.0, 0.6], "#BFE4F8", "mat", undefined, Tq);
      pq(L, [0, 0.45, 0.302], [1.02, 0.9], texRayures("#7AC0EA", 8), { M: Tq, rug: 0.9 });
      bx(L, [0, 0.12, 0.31], [1.04, 0.1, 0.04], "#2A6AD8", "mat", undefined, Tq);
      bx(L, [0, 0.86, 0.31], [0.24, 0.24, 0.02], peau, "mat", undefined, Tq);
      bx(L, [0, -0.2, 0], [1.04, 0.5, 0.62], "#BFE4F8", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.6, -0.12], [0.04, 0.22, 0.42], "#2A1A10", "mat", undefined, H);
      bx(L, [0, 0.55, -0.42], [0.84, 0.3, 0.06], "#2A1A10", "mat", undefined, H);
      break;
    }
    default: {
      const k = a.look!;
      membres(L, sq, k.haut, k.bas, k.chauss, peau, { jupe: k.jupe });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], k.haut, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.12], [0.6, 0.1, 0.34], k.acc, "mat", undefined, Tq);
      if (k.jupe) bx(L, [0, -0.22, 0], [1.08, 0.6, 0.66], k.bas, "mat", undefined, sq.bassin);
      else bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], k.bas, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      coiffureFig(L, H, k);
      break;
    }
  }
  objet(L, a, "d", a.droite, T, o);
  objet(L, a, "g", a.gauche, T, o);
}
export type { V3 };
