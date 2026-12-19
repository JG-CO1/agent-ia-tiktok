/**
 * « Le dernier de la file » (humour) — personnages et objets tenus, en boîtes et plaques (lots instanciés). Silhouettes ORIGINALES,
 * identiques d'un plan à l'autre :
 *   BERNARD : petit et rond, chemise JAUNE à manches courtes, cravate BLEUE (de travers au fil du sketch), pantalon marron, cheveux
 *   bruns avec une mèche rebelle, gros sourcils ; CASSEROLE coincée sur la tête à partir de l'hôpital ;
 *   L'HOMME AU TICKET DORÉ : grand et mince, costume VIOLET, nœud papillon doré, moustache en guidon, HAUT-DE-FORME, ticket doré
 *   toujours brandi ; déguisé en MARIÉE : robe blanche par-dessus le costume, voile accroché au haut-de-forme, bouquet ;
 *   LA BOULANGÈRE : tablier ROSE, chignon blond ; L'AGENTE : tailleur VERT, carré noir, grosses lunettes, tampon ;
 *   L'INFIRMIÈRE : blouse BLEU CLAIR, coiffe blanche à croix verte, presse-papiers ; LA DIRECTRICE : âgée, chignon blanc, tailleur
 *   BORDEAUX, collier de perles, lunettes dorées.
 * Aucune marque, aucun logo, aucun personnage protégé.
 */
import { squeletteA, type Act, type Look } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, alea, tr, pt, type M4, type V3 } from "./poses";
import { RATIO_T9, RATIO_TD, texEtoile, texTicket9000, texTicketDore, texVisage, texVoile } from "./toile";

export const C = {
  jaune: "#FFD43A",
  jauneF: "#E8B820",
  bleu: "#1E4FC8",
  marron: "#7A4A26",
  violet: "#6A2A9A",
  violetF: "#4A1A70",
  or: "#F2B630",
  blanc: "#FBFBF8",
  noir: "#18181C",
  rose: "#FF7AB0",
  vert: "#2E9A5A",
  vertF: "#1E7A44",
  ciel: "#9AD4F2",
  bordeaux: "#8A1A3A",
};
const PEAU: Record<string, string> = {
  bernard: "#F2C6A0",
  dore: "#EDC2A0",
  boulangere: "#F6D2B4",
  agente: "#C98B5E",
  infirmiere: "#8E5A3A",
  directrice: "#F4D8C4",
};
export const peauDe = (a: Act) => (a.role === "fig" ? (a.look?.peau ?? "#EDB993") : (PEAU[a.role] ?? "#EDB993"));

/** Caméra courante (les étoiles de scintillement lui font face). */
let CAM: V3 = [0, 3, 20];
export const camPersos = (c: V3) => {
  CAM = c;
};

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; jupe?: boolean; poignet?: string; mainC?: string } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], o.jupe ? peau : bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], o.jupe ? peau : bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    if (o.poignet) bx(L, [0, -0.32, 0], [0.47, 0.1, 0.47], o.poignet, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], o.mainC ?? peau, "mat", undefined, c);
  }
}
/** Jupe (sur le bassin). */
function jupe(L: Liste, sq: Sq, c: string, long = 0.55, large = 1.12): void {
  bx(L, [0, -long / 2 + 0.05, 0], [large, long, 0.66], c, "mat", undefined, sq.bassin);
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

// ------------------------------------------------------------------ Le TICKET DORÉ (il BRILLE)
/** Étoiles de scintillement autour d'un point (tournées vers la caméra). `k` = éclat (0..1.6), `base` = scintillement permanent. */
export function etoiles(L: Liste, c: V3, k: number, T: number, graine = 0, base = 0.22): void {
  const ry = Math.atan2(CAM[0] - c[0], CAM[2] - c[2]);
  const tw = base * (0.6 + 0.4 * Math.sin(T * 9 + graine * 2.1));
  if (tw > 0.02) {
    const o: V3 = [c[0] + 0.32 * Math.cos(graine), c[1] + 0.2, c[2] + 0.32 * Math.sin(graine)];
    pq(L, o, [tw, tw], texEtoile(), { r: [0, ry, T * 2], alpha: true, brut: 1.6, dessus: false });
  }
  if (k <= 0.02) return;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI + graine + T * 1.5;
    const r = 0.35 + 0.55 * (1 - Math.min(1, k)) + 0.1 * (k > 1 ? 1 : 0);
    const s = 0.22 + 0.42 * Math.min(1.4, k) * (0.7 + 0.3 * alea(i + graine));
    const p: V3 = [c[0] + Math.cos(a) * r * Math.cos(ry), c[1] + Math.sin(a) * r, c[2] - Math.cos(a) * r * Math.sin(ry)];
    pq(L, p, [s, s], texEtoile(), { r: [0, ry, a], alpha: true, brut: 1.3 });
  }
  pq(L, c, [0.8 * Math.min(1.2, k), 0.8 * Math.min(1.2, k)], texEtoile(), { r: [0, ry, T], alpha: true, brut: 1.1 });
}
/** Ticket doré dans un repère (face vers +z local), largeur w ; recto-verso. */
export function ticketDore(L: Liste, M: M4, w: number, ec: number, T: number, gros = false, graine = 0): void {
  const h = w / RATIO_TD;
  const lum = 1.05 + 0.45 * Math.min(1.5, ec);
  pq(L, [0, 0, 0.012], [w, h], texTicketDore(gros), { M, lum, alpha: true });
  pq(L, [0, 0, -0.012], [w, h], texTicketDore(gros), { M, lum, alpha: true, r: [0, PI, 0] });
  etoiles(L, pt(M, [0, 0, 0.05]), ec, T, graine, gros ? 0.4 : 0.26);
}

// ------------------------------------------------------------------ Objets tenus
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"], T: number, ec: number): void {
  if (!quoi || quoi === "rien") return;
  const M = mainA(a, cote);
  const D = devant(a, cote);
  switch (quoi) {
    case "ticket":
      ticketDore(L, tr(D, [0, 0.3, 0.12], [0, 0, 0.08 * Math.sin(T * 5 + (cote === "g" ? 1 : 0))]), 0.74, ec, T, false, a.id.length);
      break;
    case "grandticket":
      ticketDore(L, tr(D, [0, 0.52, 0.12], [0, 0, 0.1 * Math.sin(T * 4)]), 1.25, ec, T, true, 3);
      break;
    case "ticket9000": {
      const G = tr(D, [0, 0.28, 0.12]);
      const w = 0.42;
      pq(L, [0, 0, 0.01], [w, w / RATIO_T9], texTicket9000(), { M: G, rug: 0.8 });
      pq(L, [0, 0, -0.01], [w, w / RATIO_T9], texTicket9000(), { M: G, rug: 0.8, r: [0, PI, 0] });
      break;
    }
    case "baguette": {
      const G = tr(M, [0, -0.1, 0.1], [PI / 2 - 0.3, 0, 0]);
      bx(L, [0, 0.55, 0], [0.18, 1.7, 0.18], "#D89A48", "mat", undefined, G);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.05 + i * 0.36, 0.08], [0.12, 0.05, 0.06], "#F2D49A", "mat", [0.5, 0, 0], G);
      break;
    }
    case "tampon":
    case "grostampon": {
      const k = quoi === "grostampon" ? 1.8 : 1;
      const G = tr(M, [0, -0.15, 0.05], [0, 0, 0], k);
      bx(L, [0, 0.12, 0], [0.12, 0.3, 0.12], "#8A5A32", "lisse", undefined, G);
      bx(L, [0, 0.3, 0], [0.2, 0.12, 0.2], "#8A5A32", "lisse", undefined, G);
      bx(L, [0, -0.06, 0], [0.34, 0.1, 0.24], "#2A2A30", "lisse", undefined, G);
      bx(L, [0, -0.13, 0], [0.32, 0.05, 0.22], "#D81E28", "mat", undefined, G);
      break;
    }
    case "papiers": {
      const G = tr(D, [0, 0.12, 0.24], [-0.45, 0, 0]);
      bx(L, [0, 0, 0], [0.42, 0.56, 0.05], "#8A5A32", "lisse", undefined, G);
      bx(L, [0, -0.03, 0.03], [0.36, 0.46, 0.01], "#FFFFFF", "mat", undefined, G);
      bx(L, [0, 0.27, 0.04], [0.16, 0.07, 0.04], "#C8CCD2", "metal", undefined, G);
      break;
    }
    case "bouquet": {
      const G = tr(D, [0, 0.15, 0.18]);
      bx(L, [0, -0.12, 0], [0.12, 0.4, 0.12], "#3A8A3A", "mat", undefined, G);
      bx(L, [0, 0.03, 0], [0.18, 0.08, 0.18], "#FFFFFF", "mat", undefined, G);
      const cols = ["#FF4A7A", "#FFFFFF", "#FFB8D0", "#FFD21A", "#FF4A7A"];
      cols.forEach((c, i) => {
        const an = (i / cols.length) * 2 * PI;
        bx(L, [0.14 * Math.cos(an), 0.2 + 0.05 * (i % 2), 0.14 * Math.sin(an)], [0.17, 0.15, 0.17], c, "mat", [0, an, 0], G);
      });
      bx(L, [0, 0.27, 0], [0.18, 0.16, 0.18], "#FFFFFF", "mat", undefined, G);
      break;
    }
    case "sac": {
      const G = tr(M, [0, -0.35, 0]);
      bx(L, [0, -0.1, 0], [0.5, 0.45, 0.22], "#C8461E", "mat", undefined, G);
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
    case 5:
      // bibi à plume (la noce)
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.2, -0.42], [0.86, 0.8, 0.1], k.cheveux, "mat", undefined, H);
      bx(L, [0.2, 0.92, 0.05], [0.5, 0.12, 0.5], k.acc, "mat", [0, 0.4, 0.15], H);
      bx(L, [0.38, 1.18, -0.05], [0.06, 0.55, 0.14], "#FFFFFF", "mat", [0, 0, -0.5], H);
      break;
    default:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.9, 0.06], [0.7, 0.1, 0.6], k.cheveux, "mat", undefined, H);
  }
}
/** La CASSEROLE de Bernard (repère : la tête ; `saut` = hauteur du bond, la casserole tourne en l'air). */
export function casseroleB(L: Liste, H: M4, saut = 0): void {
  const M = tr(H, [0, 0.98 + saut, 0], [0.3 * saut, 0, 0.5 * saut]);
  bx(L, [0, 0, 0], [0.98, 0.5, 0.98], "#C8CCD4", "metal", undefined, M);
  bx(L, [0, -0.24, 0], [1.06, 0.08, 1.06], "#AEB4BE", "metal", undefined, M);
  bx(L, [0, 0.26, 0], [0.9, 0.04, 0.9], "#9AA0AA", "metal", undefined, M);
  bx(L, [0.75, 0.05, 0], [0.55, 0.1, 0.14], "#AEB4BE", "metal", undefined, M);
  bx(L, [1.2, 0.05, 0], [0.45, 0.14, 0.18], "#1A1A1E", "lisse", undefined, M);
}
/** Le HAUT-DE-FORME de l'homme doré. */
function hautDeForme(L: Liste, H: M4): void {
  bx(L, [0, 0.86, 0], [1.1, 0.06, 1.1], "#16161A", "lisse", undefined, H);
  bx(L, [0, 1.28, 0], [0.74, 0.8, 0.74], "#16161A", "lisse", undefined, H);
  bx(L, [0, 0.98, 0], [0.76, 0.14, 0.76], C.or, "metal", undefined, H);
}

// ------------------------------------------------------------------ Le personnage
export function figure(L: Liste, a: Act, T = 0, ec = 0): void {
  const sq = squeletteA(a);
  const Tq = sq.torse;
  const H = sq.tete;
  const peau = peauDe(a);
  switch (a.role) {
    case "bernard": {
      // petit et rond : chemise jaune à manches courtes (avant-bras nus), cravate bleue, pantalon marron
      membres(L, sq, C.jaune, C.marron, "#3A2414", peau, { avant: peau });
      bx(L, [0, 0.5, 0], [1.14, 1.0, 0.72], C.jaune, "mat", undefined, Tq);
      bx(L, [0, 0.24, 0.32], [0.98, 0.52, 0.16], C.jaune, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.12], [0.66, 0.12, 0.46], "#FFFFFF", "mat", undefined, Tq);
      for (let i = 0; i < 3; i++) bx(L, [0.2, 0.25 + i * 0.22, 0.41], [0.06, 0.06, 0.02], "#FFFFFF", "lisse", undefined, Tq);
      const tv = a.travers ?? 0;
      const Mc = tr(Tq, [0.06 * tv, 0.62, 0.42], [0, 0, 0.45 * tv + 0.12 * tv * Math.sin(T * 6)]);
      bx(L, [0, 0.22, 0], [0.18, 0.14, 0.04], C.bleu, "lisse", undefined, Mc);
      bx(L, [0, -0.08, 0], [0.2, 0.52, 0.03], C.bleu, "lisse", undefined, Mc);
      bx(L, [0, 0.08, 0], [0.05, 0.5, 0.035], "#5A8AF0", "lisse", undefined, Mc);
      bx(L, [0, 0.12, 0], [1.16, 0.12, 0.74], "#3A2414", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [1.14, 0.14, 0.72], C.marron, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#5A3418");
      // la mèche rebelle
      bx(L, [0.12, 0.95, 0.22], [0.16, 0.36, 0.14], "#5A3418", "mat", [0.5, 0, -0.5], H);
      bx(L, [-0.05, 0.92, 0.3], [0.12, 0.24, 0.1], "#5A3418", "mat", [0.7, 0, 0.3], H);
      if (a.casserole) casseroleB(L, H, a.cassSaut ?? 0);
      break;
    }
    case "dore": {
      const m = a.mariee;
      membres(L, sq, C.violet, C.violet, "#16161A", peau, { poignet: "#FFFFFF" });
      bx(L, [0, 0.5, 0], [0.86, 1.0, 0.46], C.violet, "mat", undefined, Tq);
      bx(L, [0, 0.72, 0.235], [0.32, 0.52, 0.02], "#FFFFFF", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.18, 0.7, 0.24], [0.16, 0.58, 0.02], C.violetF, "lisse", [0, 0, s * 0.25], Tq);
      bx(L, [0, 0.94, 0.25], [0.3, 0.12, 0.04], C.or, "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.86, 0.12, 0.47], C.violet, "mat", undefined, sq.bassin);
      for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0.235, -0.24, 0], [0.02, 0.47, 0.1], C.or, "mat", undefined, j);
      if (m) {
        // la robe de mariée par-dessus le costume
        bx(L, [0, 0.42, 0.03], [0.92, 0.6, 0.5], "#FBFBFF", "mat", undefined, Tq);
        bx(L, [0, -0.22, 0], [1.2, 0.5, 0.9], "#FBFBFF", "mat", undefined, sq.bassin);
        bx(L, [0, -0.66, 0], [1.5, 0.5, 1.15], "#F4F4FA", "mat", undefined, sq.bassin);
        for (let i = 0; i < 6; i++) bx(L, [-0.6 + i * 0.24, -0.92, 0.58], [0.16, 0.1, 0.04], "#E8E0F0", "mat", undefined, sq.bassin);
      }
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#1A1210");
      hautDeForme(L, H);
      if (m) {
        // voile accroché au haut-de-forme, qui tombe dans le dos
        pq(L, [0, 0.35, -0.5], [1.05, 1.9], texVoile(), { M: H, alpha: true, r: [0.18, PI, 0] });
        pq(L, [0, 0.35, -0.49], [1.05, 1.9], texVoile(), { M: H, alpha: true, r: [0.18, 0, 0] });
        bx(L, [0, 0.9, 0.0], [1.0, 0.1, 0.3], "#FFFFFF", "mat", undefined, H);
      }
      break;
    }
    case "boulangere": {
      membres(L, sq, "#FFFFFF", "#D84A7A", "#F2F2F2", peau, { jupe: true });
      bx(L, [0, 0.5, 0], [0.92, 1.0, 0.5], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [0, 0.34, 0.27], [0.8, 0.7, 0.03], C.rose, "mat", undefined, Tq);
      bx(L, [0, 0.82, 0.27], [0.5, 0.26, 0.03], C.rose, "mat", undefined, Tq);
      bx(L, [0, 0.12, 0], [0.94, 0.08, 0.52], C.rose, "mat", undefined, Tq);
      jupe(L, sq, "#D84A7A", 0.6, 1.08);
      bx(L, [0, -0.25, 0.36], [0.8, 0.58, 0.03], C.rose, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#F2D060");
      bx(L, [0, 1.02, -0.12], [0.5, 0.42, 0.5], "#F2D060", "mat", undefined, H);
      bx(L, [0, 0.92, -0.12], [0.54, 0.08, 0.54], C.rose, "mat", undefined, H);
      break;
    }
    case "agente": {
      membres(L, sq, C.vert, C.vert, "#1A1A1E", peau, { jupe: true, poignet: "#FFFFFF" });
      bx(L, [0, 0.5, 0], [0.92, 1.0, 0.5], C.vert, "mat", undefined, Tq);
      bx(L, [0, 0.86, 0.255], [0.34, 0.3, 0.02], "#FFFFFF", "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.17, 0.72, 0.26], [0.14, 0.5, 0.02], C.vertF, "lisse", [0, 0, s * 0.25], Tq);
      bx(L, [0.26, 0.6, 0.26], [0.16, 0.2, 0.02], "#F2C230", "metal", undefined, Tq);
      jupe(L, sq, C.vertF, 0.6, 1.0);
      tete(L, a, H, peau);
      // carré noir : frange, côtés jusqu'au menton
      bx(L, [0, 0.83, 0.0], [0.88, 0.14, 0.88], "#121214", "mat", undefined, H);
      bx(L, [0, 0.72, 0.42], [0.84, 0.14, 0.06], "#121214", "mat", undefined, H);
      bx(L, [0, 0.42, -0.42], [0.88, 0.82, 0.08], "#121214", "mat", undefined, H);
      for (const s of [1, -1]) bx(L, [s * 0.45, 0.45, -0.02], [0.1, 0.78, 0.82], "#121214", "mat", undefined, H);
      break;
    }
    case "infirmiere": {
      membres(L, sq, C.ciel, C.ciel, "#FFFFFF", peau, { jupe: true });
      bx(L, [0, 0.5, 0], [0.92, 1.0, 0.5], C.ciel, "mat", undefined, Tq);
      bx(L, [0, 0.92, 0.2], [0.5, 0.16, 0.14], "#FFFFFF", "mat", undefined, Tq);
      bx(L, [-0.24, 0.62, 0.26], [0.2, 0.22, 0.02], "#7AB8E0", "mat", undefined, Tq);
      bx(L, [-0.24, 0.72, 0.275], [0.04, 0.14, 0.02], "#2A5FD0", "lisse", undefined, Tq);
      jupe(L, sq, C.ciel, 0.65, 1.06);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#2A1A12");
      bx(L, [0, 0.82, -0.32], [0.44, 0.36, 0.3], "#2A1A12", "mat", undefined, H);
      // la coiffe blanche à croix verte
      bx(L, [0, 0.94, 0.05], [0.84, 0.18, 0.6], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 0.98, 0.36], [0.12, 0.12, 0.02], "#18C850", "lisse", undefined, H);
      bx(L, [0, 0.98, 0.365], [0.04, 0.2, 0.02], "#18C850", "lisse", undefined, H);
      bx(L, [0, 0.98, 0.365], [0.2, 0.04, 0.02], "#18C850", "lisse", undefined, H);
      break;
    }
    case "directrice": {
      membres(L, sq, C.bordeaux, C.bordeaux, "#2A0E16", peau, { jupe: true, poignet: "#FFFFFF" });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.52], C.bordeaux, "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.17, 0.74, 0.27], [0.14, 0.48, 0.02], "#6A0E26", "lisse", [0, 0, s * 0.25], Tq);
      bx(L, [0, 0.86, 0.265], [0.3, 0.26, 0.02], "#F4E8E0", "mat", undefined, Tq);
      // collier de perles
      for (let i = 0; i < 9; i++) {
        const an = -0.9 + (i / 8) * 1.8;
        bx(L, [Math.sin(an) * 0.3, 0.98 - 0.16 * Math.cos(an * 0.9), 0.24 + 0.06 * Math.cos(an)], [0.09, 0.09, 0.09], "#FFFFFF", "lisse", undefined, Tq);
      }
      jupe(L, sq, C.bordeaux, 0.62, 1.1);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#E8E8EE");
      bx(L, [0, 1.04, -0.1], [0.5, 0.4, 0.5], "#E8E8EE", "mat", undefined, H);
      break;
    }
    default: {
      const k = a.look!;
      membres(L, sq, k.haut, k.bas, k.chauss, peau, { jupe: k.jupe });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.5], k.haut, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0.12], [0.6, 0.1, 0.34], k.acc, "mat", undefined, Tq);
      if (k.jupe) jupe(L, sq, k.bas === k.haut ? k.haut : k.bas, 0.6, 1.08);
      else bx(L, [0, -0.02, 0], [0.97, 0.12, 0.51], k.bas, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      coiffureFig(L, H, k);
      break;
    }
  }
  objet(L, a, "d", a.droite, T, ec);
  objet(L, a, "g", a.gauche, T, ec);
}
export type { V3 };
