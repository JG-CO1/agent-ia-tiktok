/**
 * « La police des poignées de main » (humour) — personnages et objets tenus, en boîtes et plaques (lots instanciés).
 * Silhouettes ORIGINALES, identiques d'un plan à l'autre :
 *   L'INSPECTEUR BERTRAND : uniforme bleu marine à boutons dorés, KÉPI marine à bandeau rouge (sur la tête, de travers, envolé), lunettes
 *   carrées, fine moustache, cheveux en pétard quand il perd le képi ; il se couvre de TICKETS, puis de la CONTRAVENTION au front ;
 *   LOLA (la collègue) : uniforme bleu ciel, queue de cheval rousse, casquette (qui lui tombe sur les yeux), insigne doré COMMANDANTE à la fin ;
 *   LE BOULANGER : toque, tablier, foulard rouge, baguette ; LE SPORTIF : survêtement vert fluo, bandeau rose ; MAMIE : gilet rose, chignon
 *   blanc, gant de cuisine à carreaux, gratin fumant ; LE VOISIN : pull vert, barbe, PINCE EXTENSIBLE ; LE MAIRE : petit et rond, costume
 *   gris, écharpe bleu-blanc-rouge ; LE POISSONNIER : ciré jaune, bottes bleues, grosse moustache, poisson.
 * Aucune marque, aucun logo.
 */
import { squeletteA, type Act, type Look } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, alea, tr, pt, type M4, type V3 } from "./poses";
import { RATIO_CONTRA, peauRouge, texCarreaux, texContravention, texInsigne, texRuban, texTicket, texVisage } from "./toile";

export const C = {
  marine: "#1F3A7A",
  marineF: "#142A5C",
  ciel: "#5AAAE8",
  cielF: "#3A86C8",
  rouge: "#D21F2A",
  or: "#F2B630",
  blanc: "#FBFBF8",
  noir: "#18181C",
  gris: "#6E747E",
  grisF: "#545A64",
  fluo: "#8AE83A",
  fluoF: "#5AB81E",
  rose: "#FF4AA8",
  jaune: "#F4D020",
  appareil: "#FFD21A",
};
const PEAU: Record<string, string> = {
  inspecteur: "#EDBE98",
  collegue: "#F4CFB0",
  boulanger: "#F2C6A0",
  sportif: "#B97A52",
  mamie: "#F4D2B8",
  voisin: "#D9A27A",
  maire: "#F0C0A0",
  poissonnier: "#E3AE88",
};
export const peauDe = (a: Act) => (a.role === "fig" ? (a.look?.peau ?? "#EDB993") : (PEAU[a.role] ?? "#EDB993"));

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; semelle?: string; poignet?: string; mainC?: string; mainCg?: string; jupe?: boolean; botte?: string } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], o.botte ?? (o.jupe ? peau : bas), "mat", undefined, g);
    bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], chauss, "mat", undefined, g);
    if (o.semelle) bx(L, [0, -0.475, 0.06], [0.52, 0.05, 0.66], o.semelle, "mat", undefined, g);
  }
  for (const [b, c, cote] of [[sq.brasG, sq.coudeG, "g"], [sq.brasD, sq.coudeD, "d"]] as Array<[M4, M4, string]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    if (o.poignet) bx(L, [0, -0.32, 0], [0.47, 0.1, 0.47], o.poignet, "mat", undefined, c);
    const mc = cote === "g" ? (o.mainCg ?? o.mainC ?? peau) : (o.mainC ?? peau);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], mc, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, peau, face: a.face, ouv: a.ouv, cils: a.look?.cils }), { M: H });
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

// ------------------------------------------------------------------ Objets tenus
/** Poisson (gros, argenté-bleu). Repère : centre, long de +y local. */
export function poissonB(L: Liste, G: M4, ech = 1): void {
  const M = tr(G, [0, 0, 0], [0, 0, 0], ech);
  bx(L, [0, 0, 0], [0.34, 1.0, 0.18], "#8AB8D8", "lisse", undefined, M);
  bx(L, [0, 0.0, 0.0], [0.24, 0.8, 0.2], "#C8E0EE", "lisse", undefined, M);
  bx(L, [0, 0.58, 0], [0.26, 0.24, 0.16], "#7AA8CA", "lisse", undefined, M);
  for (const s of [1, -1]) bx(L, [s * 0.1, 0.62, 0.08], [0.07, 0.07, 0.04], "#17171C", "lisse", undefined, M);
  bx(L, [0, -0.6, 0], [0.42, 0.24, 0.06], "#5A8AB0", "lisse", [0, 0, 0], M);
  bx(L, [0.15, 0.1, 0], [0.12, 0.3, 0.04], "#5A8AB0", "lisse", [0, 0, 0.5], M);
}
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"], T: number): void {
  if (!quoi || quoi === "rien" || quoi === "deuxdoigts") return;
  const M = mainA(a, cote);
  switch (quoi) {
    case "baguette": {
      const G = tr(M, [0, -0.1, 0.1], [PI / 2 - 0.3, 0, 0]);
      bx(L, [0, 0.55, 0], [0.18, 1.7, 0.18], "#D89A48", "mat", undefined, G);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.05 + i * 0.36, 0.08], [0.12, 0.05, 0.06], "#F2D49A", "mat", [0.5, 0, 0], G);
      break;
    }
    case "carnet": {
      const G = tr(devant(a, cote), [0, 0.12, 0.25], [-0.4, 0, 0]);
      bx(L, [0, 0, 0], [0.34, 0.46, 0.06], "#C8141E", "mat", undefined, G);
      bx(L, [0, 0.0, 0.035], [0.28, 0.4, 0.01], "#FFFDF6", "mat", undefined, G);
      break;
    }
    case "stylo": {
      const G = tr(M, [0, -0.12, 0.08], [PI / 2, 0, 0]);
      bx(L, [0, 0.2, 0], [0.05, 0.4, 0.05], "#2A5FD0", "lisse", undefined, G);
      break;
    }
    case "gratin": {
      // plat à gratin, fumant (la fumée est un accessoire du décor)
      const G = tr(devant(a, cote), [0.05, 0.05, 0.42]);
      bx(L, [0, 0, 0], [0.9, 0.18, 0.62], "#F4F0E6", "lisse", undefined, G);
      bx(L, [0, 0.07, 0], [0.8, 0.08, 0.52], "#E8A83A", "mat", undefined, G);
      for (let i = 0; i < 5; i++) bx(L, [-0.3 + i * 0.15, 0.12, -0.12 + alea(i) * 0.24], [0.1, 0.04, 0.1], "#B8641E", "mat", undefined, G);
      for (const s of [1, -1]) bx(L, [s * 0.5, 0.03, 0], [0.1, 0.06, 0.3], "#F4F0E6", "lisse", undefined, G);
      break;
    }
    case "pince": {
      // la PINCE EXTENSIBLE (manche + tige télescopique + mâchoires)
      const lg = Math.max(0.6, a.pince ?? 0.8);
      const G = tr(M, [0, -0.1, 0.1], [PI / 2, 0, 0]);
      bx(L, [0, 0.05, 0], [0.12, 0.3, 0.16], "#E8392B", "lisse", undefined, G);
      bx(L, [0, 0.2 + lg / 2, 0], [0.06, lg, 0.06], "#C8CCD2", "metal", undefined, G);
      const ouv = 0.15 + 0.1 * Math.sin(T * 6);
      for (const s of [1, -1]) bx(L, [s * ouv, 0.25 + lg, 0], [0.05, 0.26, 0.1], "#E8392B", "lisse", [0, 0, -s * 0.3], G);
      break;
    }
    case "poisson": {
      const G = tr(M, [0, -0.15, 0.12], [PI / 2 - 0.2, 0, 0]);
      poissonB(L, tr(G, [0, 0.55, 0]));
      break;
    }
    default:
      break;
  }
}

// ------------------------------------------------------------------ Tickets, ruban, contravention
function ticketsCorps(L: Liste, sq: Sq, n: number): void {
  const T = texTicket();
  const places: Array<[M4, V3, number]> = [];
  for (let i = 0; i < n; i++) {
    const k = i % 10;
    const r = (alea(i * 3.1) - 0.5) * 0.9;
    if (k < 6) places.push([sq.torse, [-0.3 + (k % 3) * 0.3 + (alea(i) - 0.5) * 0.08, 0.25 + Math.floor(k / 3) * 0.45, 0.27 + 0.005 * i], r]);
    else if (k < 8) places.push([k === 6 ? sq.jambeG : sq.jambeD, [0, -0.25, 0.25], r]);
    else places.push([k === 8 ? sq.brasG : sq.brasD, [0, -0.2, 0.24], r]);
  }
  for (const [M, p, r] of places) pq(L, p, [0.22, 0.42], T, { M, r: [0, 0, r], rug: 0.8 });
}
/** Ruban de tickets enroulé autour du corps (hélice), progression 0..1. */
function rubanCorps(L: Liste, a: Act, k: number): void {
  if (k <= 0.01) return;
  const sq = squeletteA(a);
  const R0 = tr(null, a.p, [0, a.ry, 0], a.ech ?? 1);
  void sq;
  const tours = 3.2;
  const N = Math.round(52 * k);
  const tex = texRuban();
  for (let i = 0; i < N; i++) {
    const u = i / 52;
    const an = u * tours * 2 * PI;
    const y = 0.35 + u * 2.25;
    const r = 0.72;
    const M = tr(R0, [Math.sin(an) * r, y, Math.cos(an) * r], [0, an, -0.12]);
    pq(L, [0, 0, 0], [0.3, 0.2], tex, { M, rug: 0.8 });
    pq(L, [0, 0, -0.01], [0.3, 0.2], tex, { M, rug: 0.8, r: [0, PI, 0] });
  }
}

// ------------------------------------------------------------------ Chevelures
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], c, "mat", undefined, H);
  for (const s of [1, -1]) bx(L, [s * 0.415, 0.68, -0.12], [0.04, 0.24, 0.42], c, "mat", undefined, H);
}
/** Mèches dressées (cheveux en pétard, k 0..1). */
function petard(L: Liste, H: M4, c: string, k: number): void {
  const m: Array<[number, number, number]> = [
    [-0.25, 0.15, -0.5],
    [0.0, 0.22, 0.05],
    [0.26, 0.12, 0.5],
    [-0.05, -0.22, -0.25],
    [0.22, -0.2, 0.35],
    [-0.28, -0.18, -0.6],
  ];
  m.forEach(([x, z, r], i) => {
    const h = 0.18 + 0.36 * k + 0.06 * (i % 2);
    bx(L, [x, 0.86 + h / 2, z], [0.16, h, 0.16], c, "mat", [0.2 * z, 0.4 * i, r * k], H);
  });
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
/** Le KÉPI de l'inspecteur (repère : tête ou repère libre). */
export function kepiB(L: Liste, M: M4): void {
  bx(L, [0, 0.98, -0.02], [0.9, 0.34, 0.9], C.marine, "mat", undefined, M);
  bx(L, [0, 0.86, -0.02], [0.92, 0.12, 0.92], C.rouge, "mat", undefined, M);
  bx(L, [0, 1.16, -0.04], [0.98, 0.06, 0.98], C.marineF, "mat", undefined, M);
  bx(L, [0, 0.8, 0.55], [0.84, 0.06, 0.32], C.noir, "lisse", [0.15, 0, 0], M);
  // écusson doré (main ouverte stylisée : inventé)
  bx(L, [0, 1.0, 0.455], [0.18, 0.18, 0.02], C.or, "metal", [0, 0, PI / 4], M);
}

// ------------------------------------------------------------------ Le personnage
export function figure(L: Liste, a: Act, T = 0): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauRouge(peauDe(a), a.rouge ?? 0);
  switch (a.role) {
    case "inspecteur": {
      membres(L, sq, C.marine, C.marine, C.noir, peau, { poignet: C.marineF, semelle: "#0A0A0E" });
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.52], C.marine, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.1], [0.66, 0.12, 0.4], "#DDE6F4", "mat", undefined, Tq);
      bx(L, [0, 0.72, 0.27], [0.1, 0.4, 0.03], C.rouge, "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) for (const s of [1, -1]) bx(L, [s * 0.2, 0.2 + i * 0.22, 0.27], [0.07, 0.07, 0.02], C.or, "metal", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.4, 1.0, 0], [0.3, 0.06, 0.46], C.or, "lisse", undefined, Tq);
      bx(L, [0, 0.12, 0], [1.0, 0.14, 0.54], C.noir, "lisse", undefined, Tq);
      bx(L, [0, 0.12, 0.275], [0.16, 0.1, 0.02], C.or, "metal", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.99, 0.12, 0.53], C.marine, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#3A2A1A");
      if ((a.cheveux ?? 0) > 0.02 || a.kepi !== "tete") petard(L, H, "#3A2A1A", Math.max(0.3, a.cheveux ?? 0));
      if (a.kepi === "tete" || a.kepi === undefined) kepiB(L, H);
      else if (a.kepi === "travers") kepiB(L, tr(H, [0.22, 0.12, 0.05], [0.15, 0.5, -0.55]));
      if (a.tickets) ticketsCorps(L, sq, a.tickets);
      if (a.front) {
        const w = 0.74;
        pq(L, [0, 0.66, 0.43], [w, w / RATIO_CONTRA], texContravention(), { M: H, r: [0, 0, -0.08], rug: 0.8 });
      }
      break;
    }
    case "collegue": {
      membres(L, sq, C.ciel, "#2A4A7A", C.noir, peau, { poignet: C.cielF, semelle: "#0A0A0E" });
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.5], C.ciel, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.1], [0.62, 0.12, 0.38], "#FFFFFF", "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) bx(L, [0, 0.2 + i * 0.22, 0.26], [0.07, 0.07, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.24, 0.62, 0.26], [0.24, 0.2, 0.02], C.cielF, "mat", undefined, Tq);
      bx(L, [0, 0.12, 0], [0.96, 0.12, 0.52], "#2A4A7A", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.51], "#2A4A7A", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#C8461E");
      // queue de cheval rousse (balance un peu)
      const Mq = tr(H, [0, 0.72, -0.46], [0.5 + 0.12 * Math.sin(T * 5), 0, 0.1 * Math.sin(T * 3.3)]);
      bx(L, [0, 0, 0], [0.2, 0.14, 0.14], "#2A5FD0", "mat", undefined, Mq);
      bx(L, [0, -0.3, -0.02], [0.26, 0.52, 0.24], "#C8461E", "mat", undefined, Mq);
      for (const s of [1, -1]) bx(L, [s * 0.36, 0.48, 0.32], [0.1, 0.3, 0.12], "#C8461E", "mat", undefined, H);
      // casquette (glisse sur les yeux : casquette 0..1)
      const k = a.casquette ?? 0;
      const Mc = tr(H, [0, -0.3 * k, 0.05 * k], [0.35 * k, 0, 0]);
      bx(L, [0, 0.92, -0.02], [0.9, 0.22, 0.9], C.ciel, "mat", undefined, Mc);
      bx(L, [0, 1.04, -0.02], [0.92, 0.04, 0.92], C.cielF, "mat", undefined, Mc);
      bx(L, [0, 0.83, 0.56], [0.8, 0.05, 0.36], "#1A2A4A", "lisse", undefined, Mc);
      bx(L, [0, 0.94, 0.455], [0.14, 0.14, 0.02], C.or, "metal", [0, 0, PI / 4], Mc);
      if (a.insigne) pq(L, [0.26, 0.66, 0.275], [0.34, 0.34], texInsigne(), { M: Tq, alpha: true, lum: 0.2 });
      break;
    }
    case "boulanger": {
      membres(L, sq, C.blanc, "#3A3A46", C.noir, peau, { avant: "#F7EFE4", mainC: "#F7EFE4" });
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.52], C.blanc, "mat", undefined, Tq);
      bx(L, [0, 0.32, 0.275], [0.86, 0.95, 0.03], "#F2F2EE", "mat", undefined, Tq);
      bx(L, [0, -0.25, 0.27], [0.86, 0.55, 0.03], "#F2F2EE", "mat", undefined, sq.bassin);
      bx(L, [0, 0.94, 0.1], [0.7, 0.16, 0.42], C.rouge, "mat", undefined, Tq);
      bx(L, [0.12, 0.8, 0.3], [0.16, 0.24, 0.04], C.rouge, "mat", [0, 0, 0.4], Tq);
      bx(L, [-0.2, 0.45, 0.295], [0.2, 0.12, 0.01], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.99, 0.12, 0.53], "#3A3A46", "mat", undefined, sq.bassin);
      if (a.tickets) ticketsCorps(L, sq, a.tickets);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#5A3418");
      bx(L, [0, 0.92, 0], [0.9, 0.22, 0.9], C.blanc, "mat", undefined, H);
      bx(L, [0, 1.3, 0], [1.02, 0.6, 1.02], C.blanc, "mat", undefined, H);
      for (const [x, z] of [[-0.28, 0.2], [0.26, -0.2], [0, 0.32], [0.3, 0.26], [-0.3, -0.24]]) bx(L, [x, 1.56, z], [0.44, 0.24, 0.44], C.blanc, "mat", undefined, H);
      break;
    }
    case "sportif": {
      const m = a.mouille;
      const v = m ? "#5AB82A" : C.fluo;
      membres(L, sq, v, v, "#FFFFFF", peau, { semelle: C.rose, poignet: C.rose });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], v, "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.49, 0.5, 0], [0.02, 1.0, 0.2], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, 0.55, 0.265], [0.06, 0.9, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      bx(L, [0, 0.94, 0.05], [0.66, 0.14, 0.46], C.fluoF, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.53], v, "mat", undefined, sq.bassin);
      for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0.235, -0.24, 0], [0.02, 0.47, 0.12], "#FFFFFF", "mat", undefined, j);
      if (a.tickets) ticketsCorps(L, sq, a.tickets);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#141010");
      if ((a.cheveux ?? 0) > 0.02) petard(L, H, "#141010", a.cheveux ?? 0);
      // bandeau rose (glisse sur les yeux : bandeau 0..1)
      const kb = a.bandeau ?? 0;
      bx(L, [0, 0.72 - 0.3 * kb, 0], [0.86, 0.14, 0.86], C.rose, "mat", undefined, H);
      if (m) for (let i = 0; i < 5; i++) bx(L, [-0.3 + i * 0.15, 0.1 + alea(i) * 0.6, 0.42], [0.05, 0.09, 0.03], "#9FDCFF", "lisse", undefined, H);
      break;
    }
    case "mamie": {
      membres(L, sq, "#F28CB8", "#6A5A8A", "#5A3A6A", peau, { jupe: true, mainC: "#F04A7A", mainCg: peau });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], "#F7E8EE", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.3, 0.45, 0.02], [0.38, 0.96, 0.54], "#F28CB8", "mat", undefined, Tq);
      bx(L, [0, 0.45, -0.02], [0.98, 0.96, 0.52], "#F28CB8", "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) bx(L, [0.12, 0.25 + i * 0.22, 0.29], [0.06, 0.06, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      bx(L, [0, -0.15, 0], [1.08, 0.4, 0.66], "#6A5A8A", "mat", undefined, sq.bassin);
      // le GANT DE CUISINE à carreaux (main droite)
      pq(L, [0, -0.435, 0.215], [0.44, 0.17], texCarreaux(), { M: sq.coudeD, rug: 0.8 });
      bx(L, [0, -0.33, 0], [0.5, 0.12, 0.5], "#F04A7A", "mat", undefined, sq.coudeD);
      if (a.tickets) ticketsCorps(L, sq, a.tickets);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#E8E8EE");
      bx(L, [0, 1.0, -0.15], [0.44, 0.36, 0.44], "#E8E8EE", "mat", undefined, H);
      break;
    }
    case "voisin": {
      membres(L, sq, "#3A9A4A", "#3B5E9A", "#6A4426", peau);
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.54], "#3A9A4A", "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.12 + i * 0.22, 0.275], [0.9, 0.04, 0.02], "#2A7A3A", "mat", undefined, Tq);
      bx(L, [0, 0.94, 0.1], [0.62, 0.14, 0.42], "#2A7A3A", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.99, 0.12, 0.55], "#3B5E9A", "mat", undefined, sq.bassin);
      if (a.tickets) ticketsCorps(L, sq, a.tickets);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#5A3A22");
      bx(L, [0, 0.12, 0.2], [0.82, 0.24, 0.42], "#5A3A22", "mat", undefined, H);
      break;
    }
    case "maire": {
      membres(L, sq, C.gris, C.gris, C.noir, peau, { poignet: C.blanc });
      bx(L, [0, 0.5, 0], [1.0, 1.0, 0.56], C.gris, "mat", undefined, Tq);
      bx(L, [0, 0.34, 0.22], [0.92, 0.6, 0.38], C.gris, "mat", undefined, Tq);
      bx(L, [0, 0.82, 0.27], [0.3, 0.34, 0.06], C.blanc, "mat", undefined, Tq);
      bx(L, [0, 0.72, 0.3], [0.1, 0.42, 0.04], "#8A1A2A", "mat", undefined, Tq);
      // l'écharpe bleu-blanc-rouge en bandoulière
      const cols = ["#2A4FB0", "#FFFFFF", C.rouge];
      cols.forEach((c, i) => {
        bx(L, [(i - 1) * 0.06, 0.5, 0.22 + 0.005 * i], [0.07, 1.35, 0.5], c, "lisse", [0, 0, 0.72], Tq);
      });
      bx(L, [-0.36, 0.06, 0.34], [0.2, 0.22, 0.06], C.or, "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [1.0, 0.12, 0.56], C.grisF, "mat", undefined, sq.bassin);
      if (a.tickets) ticketsCorps(L, sq, a.tickets);
      tete(L, a, H, peau);
      bx(L, [0, 0.55, -0.42], [0.84, 0.46, 0.06], "#B8B8C0", "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.42, 0.58, -0.1], [0.06, 0.34, 0.5], "#B8B8C0", "mat", undefined, H);
      break;
    }
    case "poissonnier": {
      membres(L, sq, C.jaune, "#2A3A5A", "#1E5A9A", peau, { botte: "#1E5A9A", poignet: "#D8B010" });
      bx(L, [0, 0.5, 0], [1.0, 1.0, 0.56], C.jaune, "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) bx(L, [0, 0.2 + i * 0.25, 0.29], [0.08, 0.08, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      bx(L, [0, 0.94, 0.05], [0.7, 0.16, 0.5], "#D8B010", "mat", undefined, Tq);
      bx(L, [0, -0.15, 0], [1.02, 0.4, 0.6], C.jaune, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#7A4A22");
      // bonnet de laine bleu
      bx(L, [0, 0.92, 0], [0.9, 0.3, 0.9], "#1E5A9A", "mat", undefined, H);
      bx(L, [0, 0.8, 0], [0.92, 0.1, 0.92], "#174A80", "mat", undefined, H);
      break;
    }
    default: {
      const k = a.look!;
      membres(L, sq, k.haut, k.bas, k.chauss, peau);
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], k.haut, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.12], [0.6, 0.1, 0.34], k.acc, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], k.bas, "mat", undefined, sq.bassin);
      if (a.tickets) ticketsCorps(L, sq, a.tickets);
      tete(L, a, H, peau);
      coiffureFig(L, H, k);
      break;
    }
  }
  if (a.ruban) rubanCorps(L, a, a.ruban);
  objet(L, a, "d", a.droite, T);
  objet(L, a, "g", a.gauche, T);
}
export type { V3 };
