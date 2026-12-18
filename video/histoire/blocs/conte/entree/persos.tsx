/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour) — personnages et objets tenus, en boîtes et plaques (lots instanciés).
 * Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   LE HÉROS : chemise à carreaux orange, jean, baskets rouges, lunettes rondes, cheveux bruns en épi ; à partir de S6 : CAPE VIOLETTE et
 *   lunettes noires ;
 *   LE POLICIER : uniforme bleu marine, casquette à visière, étoile dorée (insigne inventé), grosse moustache, CAPE ROUGE de super-héros ;
 *   LE BOULANGER : toque et tablier blancs, foulard rouge, avant-bras blancs de farine ;
 *   LE MAIRE : costume gris, écharpe dorée en bandoulière, ventre rond, petites lunettes, tempes grises ;
 *   LA VENDEUSE : gilet vert, chignon, crayon sur l'oreille ; LE SERVEUR : gilet noir, nœud papillon, cheveux plaqués, plateau ;
 *   LA CLIENTE : vieille dame en robe lavande, chapeau à fleurs ; L'HABITANT : sweat jaune, casquette rouge à l'envers, téléphone.
 * Aucune marque, aucun logo.
 */
import { squeletteA, type Act, type Look } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, mel, tr, pt, type M4, type V3 } from "./poses";
import { peauRouge, texCarreaux, texFeuille, texTelephone, texVisage } from "./toile";

export const C = {
  orange: "#F08A2A",
  orangeF: "#C8661A",
  jean: "#3B5E9A",
  basket: "#D8262E",
  cheveuxH: "#4A2C18",
  peauH: "#EDB993",
  violet: "#7A3AC8",
  violetF: "#5A2498",
  marine: "#1F3A7A",
  marineF: "#14285A",
  rouge: "#D21F2A",
  rougeF: "#A8141E",
  or: "#F2B630",
  blanc: "#FBFBF8",
  noir: "#18181C",
  gris: "#6E747E",
  grisF: "#545A64",
  peauP: "#E8B08A",
  peauB: "#F2C6A0",
  peauM: "#F0C0A0",
  peauV: "#C98B5E",
  peauS: "#E3AE88",
  peauC: "#F4D2B8",
  peauHab: "#B97A52",
};
const PEAU: Record<string, string> = { heros: C.peauH, policier: C.peauP, boulanger: C.peauB, maire: C.peauM, vendeuse: C.peauV, serveur: C.peauS, cliente: C.peauC, habitant: C.peauHab };
export const peauDe = (a: Act) => (a.role === "fig" ? (a.look?.peau ?? C.peauH) : (PEAU[a.role] ?? C.peauH));

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; semelle?: string; poignet?: string; mainC?: string; jupe?: boolean } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], o.jupe ? peau : bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], chauss, "mat", undefined, g);
    if (o.semelle) bx(L, [0, -0.475, 0.06], [0.52, 0.05, 0.66], o.semelle, "mat", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    if (o.poignet) bx(L, [0, -0.32, 0], [0.47, 0.1, 0.47], o.poignet, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], o.mainC ?? peau, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, peau, face: a.face, ouv: a.ouv, noires: a.noires, cils: a.look?.cils }), { M: H });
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

// ------------------------------------------------------------------ Cape (trois pans qui flottent au vent)
function cape(L: Liste, sq: Sq, couleur: string, doublure: string, vent: number, T: number): void {
  let M = tr(sq.torse, [0, 0.95, -0.3], [0.12 + 0.55 * vent, 0, 0]);
  bx(L, [0, 0.02, 0.02], [1.06, 0.12, 0.2], couleur, "mat", undefined, M);
  for (let i = 0; i < 3; i++) {
    const h = 0.62;
    const flot = vent * (0.22 * Math.sin(T * 11 + i * 1.3) + 0.12 * i);
    const larg = 1.05 + i * 0.16;
    bx(L, [0, -h / 2, 0], [larg, h, 0.07], couleur, "mat", [0, 0, 0.04 * vent * Math.sin(T * 9 + i)], M);
    bx(L, [0, -h / 2, 0.045], [larg - 0.04, h - 0.02, 0.02], doublure, "mat", undefined, M);
    M = tr(M, [0, -h, 0], [0.18 * vent + flot, 0, 0]);
  }
}

// ------------------------------------------------------------------ Objets tenus
const CROISSANT = "#E0A040";
export function croissant(L: Liste, M: M4, led = -1): void {
  bx(L, [0, 0, 0], [0.34, 0.14, 0.16], CROISSANT, "mat", undefined, M);
  bx(L, [0.18, -0.02, 0.05], [0.14, 0.12, 0.14], "#D08A30", "mat", [0, 0.6, 0], M);
  bx(L, [-0.18, -0.02, 0.05], [0.14, 0.12, 0.14], "#D08A30", "mat", [0, -0.6, 0], M);
  if (led >= 0) bx(L, [0, 0.1, 0.02], [0.07, 0.05, 0.07], led > 0 ? "#FF2A2A" : "#5A1010", led > 0 ? "lum" : "mat", undefined, M, 3.2);
}
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"], T: number): void {
  if (!quoi || quoi === "rien") return;
  const M = mainA(a, cote);
  switch (quoi) {
    case "baguette": {
      // la BAGUETTE (guitare du boulanger, arme de la bagarre)
      const G = tr(M, [0, -0.1, 0.1], [PI / 2, 0, 0]);
      bx(L, [0, 0.55, 0], [0.18, 1.7, 0.18], "#D89A48", "mat", undefined, G);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.05 + i * 0.36, 0.08], [0.12, 0.05, 0.06], "#F2D49A", "mat", [0.5, 0, 0], G);
      break;
    }
    case "panier": {
      const G = tr(M, [0, -0.22, 0.25]);
      bx(L, [0, 0, 0], [0.8, 0.32, 0.55], "#A8742A", "mat", undefined, G);
      bx(L, [0, 0.32, 0], [0.06, 0.4, 0.06], "#8A5A22", "mat", undefined, G);
      for (let i = 0; i < 3; i++) croissant(L, tr(G, [-0.22 + i * 0.22, 0.2, 0], [0, 0.4 * i, 0]));
      break;
    }
    case "croissants": {
      // le plateau de croissants… qui font BIP (petites diodes rouges)
      const G = tr(devant(a, cote), [0.1, 0.05, 0.4]);
      bx(L, [0, 0, 0], [1.2, 0.06, 0.8], "#C8CCD2", "metal", undefined, G);
      for (let i = 0; i < 6; i++) croissant(L, tr(G, [-0.36 + (i % 3) * 0.36, 0.1, -0.18 + Math.floor(i / 3) * 0.36], [0, 0.3 * i, 0]), (a.led ?? 0) > 0 ? (i + Math.floor(T * 8)) % 2 : 0);
      break;
    }
    case "plateau": {
      const G = tr(devant(a, cote), [0.1, 0.1, 0.35]);
      bx(L, [0, 0, 0], [1.1, 0.05, 0.8], "#C8CCD2", "metal", undefined, G);
      bx(L, [-0.25, 0.08, 0], [0.4, 0.08, 0.4], "#FFFFFF", "lisse", undefined, G);
      bx(L, [0.28, 0.16, 0.05], [0.16, 0.26, 0.16], "#CFE8F5", "lisse", undefined, G);
      break;
    }
    case "telephone": {
      const G = tr(devant(a, cote), [0.25, 0.25, 0.35], [-0.15, 0, 0]);
      bx(L, [0, 0, 0], [0.34, 0.6, 0.05], "#17171C", "lisse", undefined, G);
      pq(L, [0, 0, -0.03], [0.3, 0.54], texTelephone(), { M: G, r: [0, PI, 0], lum: 1.0 });
      break;
    }
    case "lampe": {
      const G = tr(M, [0, -0.12, 0.12], [-PI / 2 + 0.2, 0, 0]);
      bx(L, [0, 0.2, 0], [0.16, 0.5, 0.16], "#2A2A30", "lisse", undefined, G);
      bx(L, [0, 0.48, 0], [0.24, 0.1, 0.24], "#FFF2C0", "lum", undefined, G, 4);
      break;
    }
    case "levier": {
      // le pied-de-biche
      const G = tr(M, [0, -0.1, 0.1], [PI / 2 + 0.4, 0, 0]);
      bx(L, [0, 0.45, 0], [0.1, 1.2, 0.1], "#C8141E", "lisse", undefined, G);
      bx(L, [0, 1.07, 0.1], [0.1, 0.1, 0.3], "#C8141E", "lisse", undefined, G);
      break;
    }
    case "cartouche": {
      const G = tr(devant(a, cote), [0, 0.05, 0.35]);
      cartoucheB(L, G);
      break;
    }
    case "feuille": {
      const G = tr(devant(a, cote), [0, 0.35, 0.25], [0, 0, 0.1 * Math.sin(T * 20)]);
      pq(L, [0, 0, 0.01], [0.5, 0.7], texFeuille(), { M: G, rug: 0.8 });
      pq(L, [0, 0, -0.01], [0.5, 0.7], texFeuille(), { M: G, rug: 0.8, r: [0, PI, 0] });
      break;
    }
    case "fourchette": {
      const G = tr(M, [0, -0.12, 0.08], [PI / 2, 0, 0]);
      bx(L, [0, 0.3, 0], [0.05, 0.6, 0.03], "#D8DCE2", "metal", undefined, G);
      for (let i = 0; i < 3; i++) bx(L, [-0.05 + i * 0.05, 0.68, 0], [0.02, 0.18, 0.02], "#D8DCE2", "metal", undefined, G);
      break;
    }
    default:
      break;
  }
}
/** Cartouche d'encre (boîte noire, étiquette blanche, buse). Repère : centre. */
export function cartoucheB(L: Liste, G: M4): void {
  bx(L, [0, 0, 0], [0.7, 0.42, 0.4], "#1A1A20", "lisse", undefined, G);
  bx(L, [0, 0.02, 0.205], [0.46, 0.24, 0.01], "#F4F4F0", "mat", undefined, G);
  bx(L, [0, 0.02, 0.212], [0.3, 0.06, 0.01], "#1A1A20", "mat", undefined, G);
  bx(L, [0.28, -0.22, 0], [0.12, 0.06, 0.16], "#3A3A44", "lisse", undefined, G);
}
/** Feuille posée à plat sur la tête (repère tête). */
function feuilleTete(L: Liste, H: M4, y = 0.84): void {
  const G = tr(H, [0.05, y, 0.1], [-PI / 2 + 0.55, 0, 0.25]);
  pq(L, [0, 0, 0], [0.62, 0.86], texFeuille(), { M: G, rug: 0.8 });
  pq(L, [0, 0, -0.012], [0.62, 0.86], texFeuille(), { M: G, rug: 0.8, r: [0, PI, 0] });
}

// ------------------------------------------------------------------ Chevelures et couvre-chefs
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
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.86, 0], [1.2, 0.06, 1.2], k.acc, "mat", undefined, H);
      bx(L, [0, 1.02, 0], [0.8, 0.3, 0.8], k.acc, "mat", undefined, H);
      bx(L, [0, 0.92, 0], [0.82, 0.07, 0.82], "#2A2A30", "mat", undefined, H);
      break;
    case 4:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.9, 0], [0.86, 0.2, 0.86], k.acc, "mat", undefined, H);
      bx(L, [0, 0.84, 0.55], [0.8, 0.06, 0.4], k.acc, "mat", undefined, H);
      break;
    default:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.9, 0.06], [0.7, 0.1, 0.6], k.cheveux, "mat", undefined, H);
  }
}

// ------------------------------------------------------------------ Le personnage
export function figure(L: Liste, a: Act, T = 0): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauRouge(peauDe(a), a.rouge ?? 0);
  switch (a.role) {
    case "heros": {
      if (a.cape !== undefined) cape(L, sq, C.violet, "#B07AE8", a.cape, T);
      membres(L, sq, C.orange, C.jean, C.basket, peau, { semelle: "#FFFFFF", poignet: C.orangeF });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], C.orange, "mat", undefined, Tq);
      pq(L, [0, 0.5, 0.255], [0.96, 1.0], texCarreaux(), { M: Tq, rug: 0.85 });
      pq(L, [0, 0.5, -0.255], [0.96, 1.0], texCarreaux(), { M: Tq, rug: 0.85, r: [0, PI, 0] });
      // col, boutons, poche ; ceinture
      bx(L, [0, 0.96, 0.12], [0.6, 0.1, 0.36], C.orangeF, "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.18 + i * 0.2, 0.262], [0.06, 0.06, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], "#4A2E1E", "mat", undefined, sq.bassin);
      bx(L, [0, -0.02, 0.26], [0.16, 0.1, 0.02], C.or, "metal", undefined, sq.bassin);
      tete(L, a, H, peau);
      // cheveux bruns EN ÉPI (dressés quand il craque)
      const k = a.cheveux ?? 0;
      cheveuxCourts(L, H, C.cheveuxH);
      const meches: Array<[number, number, number]> = [
        [-0.25, 0.15, -0.4],
        [0.0, 0.2, 0.05],
        [0.24, 0.12, 0.45],
        [-0.05, -0.22, -0.2],
        [0.2, -0.2, 0.3],
      ];
      meches.forEach(([x, z, r], i) => {
        const h = 0.26 + 0.08 * (i % 2) + 0.22 * k + (i === 1 ? 0.12 : 0);
        bx(L, [x + Math.sin(r) * (h / 2) * (1 - 0.7 * k), 0.88 + (h / 2) * 0.9, z], [0.18, h, 0.18], C.cheveuxH, "mat", [0.15 * z, 0.4 * i, r * (1 - 0.75 * k)], H);
      });
      if (a.feuille) feuilleTete(L, H, 1.2 + 0.12 * k);
      if (a.cartouche) cartoucheB(L, tr(H, [0.05, 1.12, 0], [0.1, 0.3, 0.2]));
      break;
    }
    case "policier": {
      if (a.cape !== undefined) cape(L, sq, C.rouge, "#FF6A5A", a.cape, T);
      membres(L, sq, C.marine, C.marine, C.noir, peau, { poignet: C.marineF });
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.52], C.marine, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.1], [0.66, 0.12, 0.4], "#DDE6F4", "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.18 + i * 0.2, 0.27], [0.07, 0.07, 0.02], C.or, "metal", undefined, Tq);
      // l'étoile dorée (insigne inventé) et les épaulettes
      const Ms = tr(Tq, [0.26, 0.72, 0.27]);
      bx(L, [0, 0, 0], [0.2, 0.2, 0.03], C.or, "metal", [0, 0, PI / 4], Ms);
      bx(L, [0, 0, 0], [0.2, 0.2, 0.03], C.or, "metal", undefined, Ms);
      for (const s of [1, -1]) bx(L, [s * 0.4, 1.0, 0], [0.3, 0.06, 0.46], C.or, "lisse", undefined, Tq);
      bx(L, [0, 0.12, 0], [1.0, 0.14, 0.54], C.noir, "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.99, 0.12, 0.53], C.marine, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#2A1A10");
      // la casquette à visière
      bx(L, [0, 0.9, -0.02], [0.92, 0.24, 0.92], C.marine, "mat", undefined, H);
      bx(L, [0, 1.04, -0.04], [0.96, 0.08, 0.98], C.marineF, "mat", undefined, H);
      bx(L, [0, 0.8, 0.56], [0.84, 0.06, 0.34], C.noir, "lisse", undefined, H);
      bx(L, [0, 0.9, 0.465], [0.2, 0.16, 0.02], C.or, "metal", undefined, H);
      if (a.feuille) feuilleTete(L, H, 1.1);
      break;
    }
    case "boulanger": {
      membres(L, sq, C.blanc, "#3A3A46", C.noir, peau, { avant: "#F7EFE4", mainC: "#F7EFE4" });
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.52], C.blanc, "mat", undefined, Tq);
      // le tablier, le foulard rouge, des traces de farine
      bx(L, [0, 0.32, 0.275], [0.86, 0.95, 0.03], "#F2F2EE", "mat", undefined, Tq);
      bx(L, [0, -0.25, 0.27], [0.86, 0.55, 0.03], "#F2F2EE", "mat", undefined, sq.bassin);
      bx(L, [0, 0.94, 0.1], [0.7, 0.16, 0.42], C.rouge, "mat", undefined, Tq);
      bx(L, [0.12, 0.8, 0.3], [0.16, 0.24, 0.04], C.rouge, "mat", [0, 0, 0.4], Tq);
      bx(L, [-0.2, 0.45, 0.295], [0.2, 0.12, 0.01], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.99, 0.12, 0.53], "#3A3A46", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#5A3418");
      // la TOQUE (haute, bouffante)
      bx(L, [0, 0.92, 0], [0.9, 0.22, 0.9], C.blanc, "mat", undefined, H);
      bx(L, [0, 1.3, 0], [1.02, 0.6, 1.02], C.blanc, "mat", undefined, H);
      for (const [x, z] of [[-0.28, 0.2], [0.26, -0.2], [0, 0.32], [0.3, 0.26], [-0.3, -0.24]]) bx(L, [x, 1.56, z], [0.44, 0.24, 0.44], C.blanc, "mat", undefined, H);
      break;
    }
    case "maire": {
      membres(L, sq, C.gris, C.gris, C.noir, peau, { poignet: C.blanc });
      bx(L, [0, 0.5, 0], [1.0, 1.0, 0.56], C.gris, "mat", undefined, Tq);
      // le VENTRE rond, la chemise, la cravate, l'écharpe dorée en bandoulière
      bx(L, [0, 0.34, 0.22], [0.92, 0.6, 0.38], C.gris, "mat", undefined, Tq);
      bx(L, [0, 0.82, 0.27], [0.3, 0.34, 0.06], C.blanc, "mat", undefined, Tq);
      bx(L, [0, 0.72, 0.3], [0.1, 0.42, 0.04], "#8A1A2A", "mat", undefined, Tq);
      bx(L, [0, 0.5, 0.2], [0.18, 1.35, 0.5], C.or, "lisse", [0, 0, 0.72], Tq);
      bx(L, [0, 0.5, -0.04], [0.18, 1.35, 0.62], C.or, "lisse", [0, 0, 0.72], Tq);
      bx(L, [-0.36, 0.06, 0.32], [0.16, 0.2, 0.06], C.or, "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [1.0, 0.12, 0.56], C.grisF, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // tempes grises, crâne dégarni
      bx(L, [0, 0.55, -0.42], [0.84, 0.46, 0.06], "#B8B8C0", "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.42, 0.58, -0.1], [0.06, 0.34, 0.5], "#B8B8C0", "mat", undefined, H);
      break;
    }
    case "vendeuse": {
      membres(L, sq, "#F4F0E6", "#3A3A46", "#5A3A22", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.5], "#F4F0E6", "mat", undefined, Tq);
      // le gilet vert ouvert
      for (const s of [1, -1]) bx(L, [s * 0.3, 0.45, 0.02], [0.36, 0.95, 0.52], "#2E9A5A", "mat", undefined, Tq);
      bx(L, [0, 0.45, -0.02], [0.96, 0.95, 0.5], "#2E9A5A", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.51], "#3A3A46", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#3A2416");
      bx(L, [0, 0.98, -0.22], [0.46, 0.36, 0.46], "#3A2416", "mat", undefined, H);
      // le crayon sur l'oreille
      bx(L, [0.48, 0.6, 0.0], [0.07, 0.07, 0.5], "#F2C230", "mat", [0.3, 0, 0], H);
      bx(L, [0.48, 0.66, 0.24], [0.05, 0.05, 0.08], "#E8B88A", "mat", [0.3, 0, 0], H);
      break;
    }
    case "serveur": {
      membres(L, sq, C.blanc, C.noir, C.noir, peau, { semelle: "#2A2A30" });
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.5], C.blanc, "mat", undefined, Tq);
      bx(L, [0, 0.42, 0], [0.98, 0.84, 0.54], "#1A1A20", "mat", undefined, Tq);
      bx(L, [0, 0.72, 0.03], [0.32, 0.46, 0.52], C.blanc, "mat", undefined, Tq);
      // le nœud papillon
      for (const s of [1, -1]) bx(L, [s * 0.11, 0.96, 0.27], [0.18, 0.14, 0.05], C.noir, "lisse", [0, 0, s * 0.3], Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.51], C.noir, "mat", undefined, sq.bassin);
      bx(L, [0, -0.35, 0.27], [0.8, 0.6, 0.03], C.blanc, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#121014");
      bx(L, [0, 0.88, 0.05], [0.86, 0.08, 0.8], "#121014", "lisse", undefined, H);
      break;
    }
    case "cliente": {
      membres(L, sq, "#B89AD8", "#B89AD8", "#5A3A6A", peau, { jupe: true });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], "#B89AD8", "mat", undefined, Tq);
      bx(L, [0, 0.94, 0.12], [0.6, 0.1, 0.34], C.blanc, "mat", undefined, Tq);
      bx(L, [0, -0.15, 0], [1.08, 0.4, 0.66], "#B89AD8", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#D8D8DE");
      // le CHAPEAU À FLEURS
      bx(L, [0, 0.86, 0], [1.4, 0.06, 1.4], "#F2A2C8", "mat", undefined, H);
      bx(L, [0, 1.02, 0], [0.84, 0.3, 0.84], "#F2A2C8", "mat", undefined, H);
      const fl = ["#FF4A6A", "#FFD23A", "#FFFFFF", "#7A4AE0", "#FF8A3A"];
      for (let i = 0; i < 7; i++) {
        const an = (i / 7) * 2 * PI;
        bx(L, [Math.sin(an) * 0.44, 1.02, Math.cos(an) * 0.44], [0.18, 0.18, 0.18], fl[i % 5], "mat", [0, an, PI / 4], H);
      }
      bx(L, [0, 1.2, 0.2], [0.14, 0.24, 0.14], "#3A9A4A", "mat", undefined, H);
      break;
    }
    case "habitant": {
      membres(L, sq, "#F2C230", C.jean, "#F4F4F4", peau, { semelle: "#D8D8D8" });
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.54], "#F2C230", "mat", undefined, Tq);
      bx(L, [0, 0.35, 0.28], [0.6, 0.3, 0.03], "#E0A820", "mat", undefined, Tq);
      bx(L, [0, 0.92, -0.18], [0.8, 0.3, 0.3], "#E0A820", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.99, 0.12, 0.55], C.jean, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#1A1210");
      // la casquette rouge à l'envers
      bx(L, [0, 0.9, 0], [0.88, 0.22, 0.88], C.rouge, "mat", undefined, H);
      bx(L, [0, 0.84, -0.6], [0.7, 0.06, 0.36], C.rouge, "mat", undefined, H);
      break;
    }
    default: {
      const k = a.look!;
      membres(L, sq, k.haut, k.bas, k.chauss, peau);
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], k.haut, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.12], [0.6, 0.1, 0.34], k.acc, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], k.bas, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      coiffureFig(L, H, k);
      break;
    }
  }
  objet(L, a, "d", a.droite, T);
  objet(L, a, "g", a.gauche, T);
}
void mel;
export type { V3 };
