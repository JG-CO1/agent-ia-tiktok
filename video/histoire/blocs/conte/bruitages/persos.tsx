/**
 * « La ville des bruitages humains » (humour) — personnages, objets tenus et VÉLOS, en boîtes et plaques (lots instanciés). Silhouettes
 * ORIGINALES, identiques d'un plan à l'autre :
 *   ZOÉ : salopette JAUNE MOUTARDE sur tee-shirt rayé bleu et blanc, baskets ROUGES, chignon ROUX en ananas (il se DRESSE quand elle hurle),
 *   grandes lunettes rondes (de travers quand elle craque), taches de rousseur ; FOUET de cuisine en S9 ;
 *   GÉRARD : marcel blanc, short de cycliste VIOLET, bandeau éponge turquoise, grosse moustache brune ; brosse à dents MANUELLE, vélo de
 *   course ROUGE ;
 *   MADAME GONDOLE : robe à fleurs FUCHSIA, bigoudis colorés, chaussons roses ;
 *   MADAME PULPE : robe lavande et tablier VERT POMME, choucroute blanche (qui tremble), lunettes dorées ; mixeur ;
 *   le boulanger (tablier, toque), l'homme-lampadaire, les passants, le bébé dans sa poussette.
 * Aucune marque, aucun logo, aucun personnage protégé.
 */
import { squeletteA, type Act, type Tient } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, pt, tr, type M4, type V3 } from "./poses";
import { texFleurs, texMarin, texVisage } from "./toile";

export const C = {
  moutarde: "#E0A81A",
  moutardeF: "#B8860E",
  rouge: "#E0202A",
  roux: "#E2582A",
  violet: "#7A3AC8",
  turquoise: "#2FD0D8",
  fuchsia: "#E8308A",
  rose: "#FF9AC8",
  vertPomme: "#8AD83A",
  lavande: "#B89AF0",
  blanc: "#FBFBF8",
  noir: "#18181C",
};
const PEAU: Record<string, string> = {
  zoe: "#F8D4B8",
  gerard: "#E8B08A",
  gondole: "#F0C4A8",
  pulpe: "#F4D2B8",
  boulanger: "#F0C09A",
  bebe: "#F6CCB0",
};
export const peauDe = (a: Act) => (a.role === "fig" ? (a.look?.peau ?? "#EDB993") : (PEAU[a.role] ?? "#EDB993"));

type Sq = ReturnType<typeof squeletteA>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, o: { avant?: string; jupe?: boolean; tibia?: string; epaule?: string; chaussette?: string } = {}): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], o.jupe ? peau : bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], o.tibia ?? (o.jupe ? peau : bas), "mat", undefined, g);
    if (o.chaussette) bx(L, [0, -0.29, 0], [0.47, 0.14, 0.47], o.chaussette, "mat", undefined, g);
    bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], o.epaule ?? haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], o.avant ?? haut, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], peau, "mat", undefined, c);
  }
}
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.role, peau, face: a.face, ouv: a.ouv, cils: a.look?.cils, moustache: a.look?.moustache, lunettes: a.look?.lunettes }), { M: H });
}
/** Repère de la main (monde). */
export function mainA(a: Act, cote: "g" | "d"): M4 {
  const sq = squeletteA(a);
  return tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]);
}

// ------------------------------------------------------------------ Le VÉLO DE COURSE (repère : racine du cycliste, avant vers +z)
export function veloB(L: Liste, M: M4, c: string, pedale: number): void {
  const roue = (z: number) => {
    const W = tr(M, [0, 0.55, z]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * PI;
      bx(L, [0, Math.cos(a) * 0.52, Math.sin(a) * 0.52], [0.08, 0.1, 0.3], "#1A1A1E", "lisse", [a, 0, 0], W);
    }
    for (let i = 0; i < 4; i++) bx(L, [0, 0, 0], [0.02, 0.98, 0.03], "#C8CCD4", "metal", [(i * PI) / 4 + pedale * 0.5, 0, 0], W);
    bx(L, [0, 0, 0], [0.12, 0.12, 0.12], "#C8CCD4", "metal", undefined, W);
  };
  roue(-0.78);
  roue(0.78);
  // cadre (triangle), fourche, selle, guidon de course
  bx(L, [0, 0.95, 0.05], [0.09, 0.09, 1.05], c, "lisse", [0.08, 0, 0], M);
  bx(L, [0, 0.78, -0.12], [0.09, 0.09, 0.9], c, "lisse", [-0.75, 0, 0], M);
  bx(L, [0, 0.82, 0.5], [0.09, 0.09, 0.75], c, "lisse", [0.85, 0, 0], M);
  bx(L, [0, 0.62, -0.42], [0.08, 0.08, 0.75], c, "lisse", [0.2, 0, 0], M);
  bx(L, [0, 0.85, -0.55], [0.08, 0.08, 0.7], c, "lisse", [-0.9, 0, 0], M);
  bx(L, [0, 0.82, 0.72], [0.08, 0.6, 0.08], "#C8CCD4", "metal", [-0.25, 0, 0], M);
  bx(L, [0, 1.12, -0.2], [0.04, 0.32, 0.04], "#C8CCD4", "metal", undefined, M);
  bx(L, [0, 1.28, -0.22], [0.22, 0.07, 0.42], C.noir, "lisse", undefined, M);
  bx(L, [0, 1.2, 0.66], [0.06, 0.3, 0.06], "#C8CCD4", "metal", undefined, M);
  bx(L, [0, 1.34, 0.72], [0.62, 0.06, 0.06], "#C8CCD4", "metal", undefined, M);
  for (const s of [1, -1]) bx(L, [s * 0.3, 1.24, 0.82], [0.06, 0.06, 0.24], C.noir, "lisse", [0.6, 0, 0], M);
  // pédalier qui tourne
  const P = tr(M, [0, 0.55, 0.0], [pedale, 0, 0]);
  bx(L, [0, 0, 0], [0.06, 0.26, 0.26], "#C8CCD4", "metal", undefined, P);
  for (const s of [1, -1]) {
    bx(L, [s * 0.16, s * 0.11, 0], [0.04, 0.26, 0.06], "#C8CCD4", "metal", undefined, P);
    bx(L, [s * 0.26, s * 0.22, 0], [0.16, 0.05, 0.12], C.noir, "lisse", [-pedale, 0, 0], P);
  }
}

// ------------------------------------------------------------------ Objets tenus
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Tient | undefined, T: number): void {
  if (!quoi || quoi === "rien" || quoi === "main" || quoi === "poussette") return;
  const M = mainA(a, cote);
  switch (quoi) {
    case "brosse": {
      // brosse à dents MANUELLE (manche turquoise, poils blancs)
      const G = tr(M, [0, -0.08, 0.12], [PI / 2, 0, 0]);
      bx(L, [0, 0.1, 0], [0.08, 0.6, 0.06], "#2FD0D8", "lisse", undefined, G);
      bx(L, [0, 0.43, 0.04], [0.09, 0.14, 0.1], "#FFFFFF", "mat", undefined, G);
      break;
    }
    case "fouet": {
      // FOUET de cuisine : manche, boucles de fil (la baguette de la cheffe)
      const G = tr(M, [0, -0.06, 0.1], [PI / 2 - 0.3, 0, 0]);
      bx(L, [0, 0.12, 0], [0.11, 0.42, 0.11], "#E8E0D0", "lisse", undefined, G);
      for (let i = 0; i < 4; i++) {
        const r = (i * PI) / 4;
        const F = tr(G, [0, 0.62, 0], [0, r, 0]);
        bx(L, [0.12, 0, 0], [0.025, 0.5, 0.025], "#D8DCE4", "metal", [0, 0, -0.22], F);
        bx(L, [-0.12, 0, 0], [0.025, 0.5, 0.025], "#D8DCE4", "metal", [0, 0, 0.22], F);
        bx(L, [0, 0.26, 0], [0.18, 0.025, 0.025], "#D8DCE4", "metal", undefined, F);
      }
      break;
    }
    case "mixeur": {
      // mixeur PLONGEANT (tenu par Madame Pulpe hors de sa cuisine)
      const v = (a.tremble ?? 0) * Math.sin(T * 70) * 0.04;
      const G = tr(M, [v, -0.1, 0.1], [0.3, 0, 0]);
      bx(L, [0, 0.0, 0], [0.24, 0.46, 0.24], C.vertPomme, "lisse", undefined, G);
      bx(L, [0, 0.12, 0.13], [0.08, 0.1, 0.04], "#FF3A3A", "lum", undefined, G, 1.2);
      bx(L, [0, -0.42, 0], [0.07, 0.42, 0.07], "#D8DCE4", "metal", undefined, G);
      bx(L, [0, -0.66, 0], [0.22, 0.1, 0.22], "#D8DCE4", "metal", [0, T * 40 * (a.tremble ?? 0), 0], G);
      break;
    }
    case "cles": {
      const G = tr(M, [0, -0.16, 0.08]);
      bx(L, [0, 0, 0], [0.18, 0.04, 0.18], "#D8B048", "metal", [PI / 2, 0, 0.3 * Math.sin(T * 20)], G);
      for (let i = 0; i < 3; i++) bx(L, [-0.08 + i * 0.08, -0.18, 0], [0.05, 0.26, 0.02], i % 2 ? "#C8CCD4" : "#D8B048", "metal", [0, 0, 0.3 * Math.sin(T * 20 + i)], G);
      break;
    }
    case "parapluie": {
      const k = a.ouvert ?? 0;
      const G = tr(M, [0, -0.08, 0.08]);
      bx(L, [0, 0.7, 0], [0.05, 1.5, 0.05], "#3A3A44", "metal", undefined, G);
      bx(L, [0, -0.08, 0.05], [0.06, 0.06, 0.2], "#5A3A20", "lisse", undefined, G);
      for (let i = 0; i < 8; i++) {
        const r = (i / 8) * 2 * PI;
        const ang = mel(0.18, 1.2, k);
        const P = tr(G, [0, 1.42, 0], [0, r, 0]);
        bx(L, [0, -0.55 * Math.cos(ang), 0.55 * Math.sin(ang)], [0.62 * Math.max(0.25, Math.sin(ang)) + 0.05, 0.03, 1.12], i % 2 ? "#2FB55A" : "#FFFFFF", "mat", [ang - PI / 2, 0, 0], P);
      }
      break;
    }
    case "sac": {
      const G = tr(M, [0, -0.35, 0.1]);
      bx(L, [0, 0, 0], [0.5, 0.42, 0.22], "#C85A2A", "mat", undefined, G);
      bx(L, [0, 0.2, 0.12], [0.44, 0.04, 0.03], "#E8C84A", "metal", undefined, G);
      bx(L, [0, 0.38, 0], [0.06, 0.32, 0.06], "#5A3A20", "mat", undefined, G);
      break;
    }
    case "hochet": {
      const G = tr(M, [0, -0.06, 0.08]);
      bx(L, [0, 0.08, 0], [0.06, 0.24, 0.06], "#FFE14A", "lisse", undefined, G);
      bx(L, [0, 0.3, 0], [0.24, 0.24, 0.24], "#FF5A9A", "lisse", [0, 0, 0.6], G);
      break;
    }
    default:
      break;
  }
}
const mel = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------ Chevelures
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], c, "mat", undefined, H);
  for (const s of [1, -1]) bx(L, [s * 0.415, 0.68, -0.12], [0.04, 0.24, 0.42], c, "mat", undefined, H);
}
function coiffureFig(L: Liste, H: M4, k: NonNullable<Act["look"]>): void {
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
      bx(L, [0, 0.9, 0], [0.86, 0.2, 0.86], k.acc, "mat", undefined, H);
      bx(L, [0, 0.84, 0.55], [0.8, 0.06, 0.4], k.acc, "mat", undefined, H);
      break;
    case 4:
      for (const s of [1, -1]) bx(L, [s * 0.415, 0.6, -0.12], [0.04, 0.2, 0.42], k.cheveux, "mat", undefined, H);
      bx(L, [0, 0.55, -0.42], [0.84, 0.3, 0.06], k.cheveux, "mat", undefined, H);
      break;
    case 5:
      cheveuxCourts(L, H, k.cheveux);
      bx(L, [0, 0.96, 0], [0.9, 0.3, 0.9], k.acc, "mat", undefined, H);
      bx(L, [0, 1.2, 0], [0.22, 0.22, 0.22], "#FFFFFF", "mat", undefined, H);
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
  const peau = peauDe(a);
  if (a.velo) veloB(L, sq.racine, a.velo.c, a.velo.pedale);
  switch (a.role) {
    case "zoe": {
      // tee-shirt rayé (manches courtes), salopette moutarde (jambes, bavette, bretelles), baskets rouges
      membres(L, sq, "#2A5AD8", C.moutarde, C.rouge, peau, { avant: peau, chaussette: "#FFFFFF" });
      bx(L, [0, 0.5, 0], [0.9, 1.0, 0.5], "#2A5AD8", "mat", undefined, Tq);
      pq(L, [0, 0.5, 0.252], [0.9, 1.0], texMarin(), { M: Tq, rug: 0.85 });
      pq(L, [0, 0.5, -0.252], [0.9, 1.0], texMarin(), { M: Tq, rug: 0.85, r: [0, PI, 0] });
      for (const b of [sq.brasG, sq.brasD]) pq(L, [0, -0.15, 0.222], [0.44, 0.5], texMarin(), { M: b, rug: 0.85 });
      bx(L, [0, 0.32, 0.03], [0.94, 0.64, 0.52], C.moutarde, "mat", undefined, Tq);
      bx(L, [0, 0.48, 0.27], [0.32, 0.2, 0.03], C.moutardeF, "mat", undefined, Tq);
      for (const s of [1, -1]) {
        bx(L, [s * 0.28, 0.78, 0.26], [0.14, 0.5, 0.04], C.moutarde, "mat", undefined, Tq);
        bx(L, [s * 0.28, 0.6, 0.285], [0.1, 0.1, 0.03], "#F2D27A", "metal", undefined, Tq);
        bx(L, [s * 0.28, 0.85, -0.26], [0.14, 0.4, 0.04], C.moutarde, "mat", undefined, Tq);
      }
      bx(L, [0, -0.02, 0], [0.93, 0.16, 0.53], C.moutarde, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // cheveux roux tirés + CHIGNON EN ANANAS (il se dresse quand elle hurle)
      cheveuxCourts(L, H, C.roux);
      const k = a.dresse ?? 0;
      const Hc = tr(H, [0, 0.95, -0.05], [0.08 * k * Math.sin(T * 50), 0, 0.08 * k * Math.sin(T * 43)], [1, 1 + 0.7 * k, 1]);
      bx(L, [0, 0.18, 0], [0.56, 0.42, 0.56], C.roux, "mat", undefined, Hc);
      bx(L, [0, -0.02, 0], [0.34, 0.08, 0.34], "#2FB55A", "mat", undefined, Hc);
      for (let i = 0; i < 5; i++) {
        const r = (i / 5) * 2 * PI;
        bx(L, [0.12 * Math.sin(r), 0.46 + 0.12 * k, 0.12 * Math.cos(r)], [0.1, 0.3 + 0.3 * k, 0.1], "#F07038", "mat", [0.5 * Math.cos(r) * (0.6 + k), 0, -0.5 * Math.sin(r) * (0.6 + k)], Hc);
      }
      if (k > 0.3) for (const s of [1, -1]) for (let i = 0; i < 3; i++) bx(L, [s * 0.47, 0.5 + 0.12 * i, -0.15], [0.3 * k, 0.05, 0.05], C.roux, "mat", [0, 0, s * (0.3 + 0.25 * i)], H);
      break;
    }
    case "gerard": {
      // marcel BLANC (bras nus), short de cycliste VIOLET, baskets blanches, bandeau éponge turquoise
      membres(L, sq, peau, C.violet, "#F4F4F4", peau, { avant: peau, tibia: peau, epaule: peau, chaussette: "#FFFFFF" });
      bx(L, [0, 0.45, 0], [0.92, 0.9, 0.5], C.blanc, "mat", undefined, Tq);
      bx(L, [0, 0.95, 0], [0.5, 0.1, 0.46], peau, "mat", undefined, Tq);
      for (const s of [1, -1]) bx(L, [s * 0.3, 0.93, 0], [0.16, 0.14, 0.48], C.blanc, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.94, 0.16, 0.52], C.violet, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#4A2A14");
      bx(L, [0, 0.72, 0], [0.88, 0.16, 0.88], C.turquoise, "mat", undefined, H);
      bx(L, [0, 0.72, 0.445], [0.5, 0.04, 0.02], "#FFFFFF", "mat", undefined, H);
      break;
    }
    case "gondole": {
      // robe à fleurs FUCHSIA (jupe), chaussons roses, bigoudis
      membres(L, sq, C.fuchsia, C.fuchsia, C.rose, peau, { jupe: true, avant: peau });
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.54], C.fuchsia, "mat", undefined, Tq);
      pq(L, [0, 0.5, 0.272], [0.96, 1.0], texFleurs(), { M: Tq, rug: 0.8 });
      pq(L, [0, 0.5, -0.272], [0.96, 1.0], texFleurs(), { M: Tq, rug: 0.8, r: [0, PI, 0] });
      bx(L, [0, -0.25, 0], [1.1, 0.66, 0.7], C.fuchsia, "mat", undefined, sq.bassin);
      pq(L, [0, -0.25, 0.352], [1.1, 0.66], texFleurs(), { M: sq.bassin, rug: 0.8 });
      for (const g of [sq.genouG, sq.genouD]) bx(L, [0, -0.38, 0.06], [0.58, 0.16, 0.7], "#FFFFFF", "mat", undefined, g);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, "#B85A2A");
      bx(L, [0, 0.9, -0.05], [0.9, 0.16, 0.9], "#B85A2A", "mat", undefined, H);
      const BIG = ["#3AD0FF", "#FFE14A", "#7BE05A", "#FF5A9A"];
      for (let i = 0; i < 7; i++) {
        const x = -0.33 + (i % 4) * 0.22;
        const z = i < 4 ? 0.18 : -0.18;
        bx(L, [x + (i < 4 ? 0 : 0.11), 1.04, z], [0.18, 0.18, 0.3], BIG[i % 4], "lisse", [PI / 2, 0, 0], H);
      }
      break;
    }
    case "pulpe": {
      // robe lavande, TABLIER VERT POMME, choucroute blanche (tremble), chaussures plates
      membres(L, sq, C.lavande, C.lavande, "#7A4A2A", peau, { jupe: true, avant: peau });
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.56], C.lavande, "mat", undefined, Tq);
      bx(L, [0, 0.42, 0.29], [0.7, 0.76, 0.03], C.vertPomme, "mat", undefined, Tq);
      bx(L, [0, 0.3, 0.31], [0.4, 0.2, 0.02], "#6AB82A", "mat", undefined, Tq);
      bx(L, [0, -0.25, 0], [1.1, 0.66, 0.7], C.lavande, "mat", undefined, sq.bassin);
      bx(L, [0, -0.25, 0.36], [0.8, 0.62, 0.03], C.vertPomme, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      const tb = a.tremble ?? 0;
      const Hc = tr(H, [0, 0.8, -0.05], [0.12 * tb * Math.sin(T * 61), 0, 0.12 * tb * Math.sin(T * 53)]);
      bx(L, [0, 0.0, 0], [0.9, 0.2, 0.9], "#F2F2F6", "mat", undefined, Hc);
      bx(L, [0, 0.5, -0.04], [0.78, 0.9, 0.78], "#F4F4F8", "mat", undefined, Hc);
      bx(L, [0, 1.0, -0.04], [0.6, 0.3, 0.6], "#EDEDF2", "mat", undefined, Hc);
      bx(L, [0, 0.58, -0.42], [0.84, 0.5, 0.06], "#F2F2F6", "mat", undefined, H);
      break;
    }
    case "boulanger": {
      const k = a.look!;
      membres(L, sq, k.haut, "#E8E8E4", k.chauss, peau);
      bx(L, [0, 0.5, 0], [0.98, 1.0, 0.54], k.haut, "mat", undefined, Tq);
      bx(L, [0, 0.3, 0.285], [0.7, 0.66, 0.03], "#F2E8D8", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.12, 0.53], "#E8E8E4", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      cheveuxCourts(L, H, k.cheveux);
      // toque
      bx(L, [0, 0.98, 0], [0.86, 0.26, 0.86], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 1.3, 0], [1.0, 0.42, 1.0], "#FFFFFF", "mat", undefined, H);
      break;
    }
    case "bebe": {
      // grenouillère jaune, bonnet rose à pompon
      membres(L, sq, "#FFE14A", "#FFE14A", "#FFE14A", peau);
      bx(L, [0, 0.5, 0], [0.96, 1.0, 0.56], "#FFE14A", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.97, 0.16, 0.57], "#FFE14A", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      bx(L, [0, 0.86, 0], [0.9, 0.26, 0.9], "#FF8AC0", "mat", undefined, H);
      bx(L, [0, 1.1, 0], [0.26, 0.26, 0.26], "#FFFFFF", "mat", undefined, H);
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
  objet(L, a, "d", a.droite, T);
  objet(L, a, "g", a.gauche, T);
}
/** Point (monde) au bout de la main. */
export const bout = (a: Act, cote: "g" | "d"): V3 => pt(mainA(a, cote), [0, -0.1, 0.05]);
