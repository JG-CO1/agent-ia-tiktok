/** Décors « maison » du lieu « munich » : le salon des parents (et ses versions violon et repas), la chambre du berceau, le cabinet du docteur, la chambre à la boussole, la chambre vide de Munich. PUR. */
import { cadre, canape, chaise, commode, etagere, fenetre, lit, pileLivres, plante as pot, porte, repere, table, tapis } from "../../../atelier/decors";
import { RAYON, RAYON2 } from "../../commun";
import { B, C, PI, alea, bx, cy, lampePetrole, mel, nuance, piece, pq, pt, sp, tabouret, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { texAaa, texDate, texEnseigne, texPartition } from "./toile";

/** Pendule de mur : caisse, cadran, balancier vivant (`T`). `arret` = instant où le balancier semble retenir son souffle. */
export function pendule(L: ListeO, p: V3, T: number, h = 4.1): void {
  const M = tr(null, p); B(L, [0, 0, 0], [0.7, 1.7, 0.24], "#5A3420", "bois", undefined, M); B(L, [0, 0.94, 0.02], [0.86, 0.18, 0.32], "#6E4228", "bois", undefined, M); B(L, [0, -0.9, 0.02], [0.8, 0.12, 0.3], "#6E4228", "bois", undefined, M);
  C(L, [0, 0.46, 0.13], [0.56, 0.04, 0.56], "#FBF4E0", "lisse", [PI / 2, 0, 0], M); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; B(L, [Math.sin(a) * 0.22, 0.46 + Math.cos(a) * 0.22, 0.155], [0.025, 0.05, 0.012], "#2A2220", "mat", [0, 0, -a], M); }
  for (const [a, l] of [[h * (PI / 6), 0.13], [T * 0.1, 0.2]] as const) B(L, [Math.sin(a) * l * 0.5, 0.46 + Math.cos(a) * l * 0.5, 0.17], [0.026, l, 0.014], "#2A2220", "mat", [0, 0, -a], M);
  B(L, [0, -0.34, 0.1], [0.5, 0.86, 0.08], "#3A2016", "bois", undefined, M); const N = tr(M, [0, 0.06, 0.17], [0, 0, 0.3 * Math.sin(T * PI * 1.25)]); B(L, [0, -0.3, 0], [0.03, 0.6, 0.02], "#D8B44A", "metal", undefined, N); C(L, [0, -0.62, 0], [0.24, 0.04, 0.24], "#F2CC6A", "metal", [PI / 2, 0, 0], N);
}
/** Poêle de faïence, porte rougeoyante. */
export function poele(L: ListeO, p: V3, c = "#C8B48E"): void {
  bx(L, [p[0], p[1] + 0.2, p[2]], [1.4, 0.4, 1.0], nuance(c, 0.8), "carrelage", undefined, null, undefined, "poêle"); bx(L, [p[0], p[1] + 1.65, p[2]], [1.2, 2.5, 0.86], c, "carrelage", undefined, null, undefined, "poêle"); B(L, [p[0], p[1] + 2.98, p[2]], [1.44, 0.18, 1.06], nuance(c, 1.1), "carrelage"); B(L, [p[0], p[1] + 0.86, p[2] + 0.44], [0.62, 0.56, 0.06], "#2A2624", "metal");
  for (let i = 0; i < 4; i++) B(L, [p[0] - 0.18 + i * 0.12, p[1] + 0.86, p[2] + 0.475], [0.06, 0.36, 0.03], "#FF8A3A", "lum", undefined, null, 1.1); C(L, [p[0], p[1] + 3.9, p[2] - 0.16], [0.28, 1.7, 0.28], "#3A3634", "metal");
}
/** Une toupie qui tourne (et se dandine) : `M0` = pointe au sol. */
export function toupie(L: ListeO, p: V3, T: number, e = 1): void {
  const M = tr(null, p, [0.1 * Math.sin(T * 5), T * 16, 0.1 * Math.cos(T * 5)], e); C(L, [0, 0.05, 0], [0.05, 0.1, 0.05], "#4A3222", "bois", undefined, M); for (let i = 0; i < 4; i++) C(L, [0, 0.12 + i * 0.055, 0], [0.16 + 0.1 * i, 0.06, 0.16 + 0.1 * i], ["#E8B84A", "#D8483E", "#3F7AC0", "#F4E6C4"][i], "lisse", undefined, M); C(L, [0, 0.42, 0], [0.07, 0.22, 0.07], "#8A5A34", "bois", undefined, M);
  for (let i = 0; i < 4; i++) B(L, [0.17 * Math.cos((i * PI) / 2), 0.31, 0.17 * Math.sin((i * PI) / 2)], [0.09, 0.05, 0.09], i % 2 ? "#D8483E" : "#3F7AC0", "lisse", undefined, M);
}

// ------------------------------------------------------------------ 1. Le salon des parents
const MUR_SALON = "#7E9A80";
function coque(L: ListeO): void {
  piece(L, { w: 5.4, d: 3.2, h: 4.8, c: MUR_SALON, sol: "#94623A", soub: { h: 1.3, c: "#6E4630", k: "bois" }, gauche: [{ d: 4.6, l: 1.9, h: 2.3, y: 1.5 }], cadre: "#5A3A26", avant: 7 });
  fenetre(L, [-5.4, 2.65, 1.45], PI / 2, 1.75, 2.25, { c: "#EDE2CC", dehors: "#BFD6F0", lum: 0.9, rideau: "#C8784A" });
  for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) sp(L, [-4.8 + i * 0.96, 1.85 + j * 0.72, -3.04], [0.13, 0.2, 0.03], "#A4BC9C", "platre"); // semis de feuilles sur le papier peint
}
export const CLOCHE_PENDULE: V3 = [1.55, 2.95, -2.95];
export function salon(L: ListeO): void {
  coque(L); canape(L, repere([-3.0, 0, -2.2]), 2.9, "#A8563E", 0.5, ["#E8C070", "#6E8AA8"]); poele(L, [4.3, 0, -2.45]);
  commode(L, repere([2.55, 0, -2.75]), [1.5, 1.2, 0.7], "#6E4429"); cadre(L, [-3.0, 3.05, -3.0], 0, [1.5, 0.45], texEnseigne("ULM", "#3E5A4A"), "#8A6A34"); cadre(L, [-0.4, 2.85, -3.0], 0, [0.8, 1.0], texPartition(), "#6A4A2A");
  tapis(L, [0, 0, 0.55], [4.8, 3.6], "#9A3E38", "#E0B878"); pot(L, [-5.0, 0, -0.6], 1.7, 0, "#B8704A", 3);
  // jouets de bois : une tour de cubes, une boule
  ["#D8483E", "#E8B84A", "#3F7AC0"].forEach((c, i) => bx(L, [3.0, 0.17 + i * 0.32, 0.2], [0.32, 0.32, 0.32], c, "bois", [0, 0.3 * i, 0], null, undefined, "~cube")); sp(L, [3.55, 0.17, 0.75], [0.34, 0.34, 0.34], "#4C9558", "bois");
}
/** Coussin plat où s'assoit le petit. */
export const COUSSIN = 0.12;
export const coussin = (L: ListeO, p: V3, c = "#E0A84A"): void => { bx(L, [p[0], COUSSIN / 2, p[2]], [0.95, COUSSIN, 0.9], c, "laine", undefined, null, undefined, "coussin"); for (const x of [-1, 1]) for (const z of [-1, 1]) sp(L, [p[0] + x * 0.45, COUSSIN / 2, p[2] + z * 0.42], [0.1, 0.1, 0.1], nuance(c, 0.8), "laine"); };

// ------------------------------------------------------------------ 2. Ulm : la chambre du berceau
export const BERCEAU = { p: [0.55, 0, 0.35] as V3, matelas: 0.62 };
export function berceau(L: ListeO): void {
  piece(L, { w: 4.8, d: 3.0, h: 4.6, c: "#B4785E", sol: "#8A5A38", soub: { h: 1.2, c: "#6E4430", k: "bois" }, fond: [{ d: 6.2, l: 1.7, h: 2.1, y: 1.6 }], avant: 6.6 });
  fenetre(L, [2.25, 2.65, -3.0], 0, 1.6, 2.1, { c: "#E6DCC4", dehors: "#FFD9A0", lum: 0.85, rideau: "#6E8AA8" }); lit(L, repere([3.5, 0, -1.4]), [2.0, 2.9], "#6A4228", "#DCD2BE", "#5E7A5E");
  B(L, [-1.9, 2.72, -2.82], [1.24, 1.62, 0.06], "#5A3A24", "bois"); pq(L, [-1.9, 2.72, -2.785], [1.12, 1.4875], texDate(), { rug: 0.9 }); C(L, [-1.9, 3.6, -2.8], [0.1, 0.1, 0.1], "#D8B44A", "metal", [PI / 2, 0, 0]);
  commode(L, repere([-3.7, 0, -2.5]), [1.7, 1.25, 0.8], "#6E4429"); tapis(L, [0.2, 0, 0.6], [4.6, 3.2], "#4E6A8A", "#D8C08A"); C(L, [-3.9, 1.33, -2.5], [0.7, 0.14, 0.7], "#C9D2DE", "lisse"); C(L, [-3.9, 1.53, -2.5], [0.32, 0.42, 0.32], "#C9D2DE", "lisse");
}
/** Le berceau (traversable : des mains se posent dessus). Il se balance de `a`. Renvoie son repère. */
export function berceauBois(L: ListeO, a: number): M4 {
  const [x, , z] = BERCEAU.p, M = tr(null, [x, 0.1, z], [0, 0, a]), b = "#A8713E"; B(L, [0, 0.36, 0], [1.24, 0.08, 1.2], b, "bois", undefined, M);
  for (const s of [-1, 1]) { B(L, [s * 0.64, 0.8, 0], [0.09, 0.09, 1.24], nuance(b, 1.12), "bois", undefined, M); for (let i = 0; i < 5; i++) C(L, [s * 0.64, 0.58, -0.48 + i * 0.24], [0.055, 0.42, 0.055], b, "bois", undefined, M); B(L, [0, s < 0 ? 0.78 : 0.56, s * 0.6], [1.34, s < 0 ? 0.86 : 0.4, 0.08], nuance(b, 1.05), "bois", undefined, M); for (const q of [-1, 1]) sp(L, [q * 0.64, s < 0 ? 1.27 : 0.9, s * 0.6], [0.13, 0.13, 0.13], b, "bois", undefined, M); for (let i = -4; i <= 4; i++) B(L, [i * 0.17, -0.06 + 0.016 * i * i, s * 0.5], [0.19, 0.09, 0.1], nuance(b, 0.8), "bois", [0, 0, i * 0.12], M); for (const q of [-0.46, 0.46]) B(L, [q, 0.17, s * 0.5], [0.09, 0.32, 0.09], b, "bois", undefined, M); }
  B(L, [0, 0.47, 0], [1.14, 0.18, 1.1], "#E2D8C6", "tissu", undefined, M); B(L, [0, 0.66, 0.24], [1.12, 0.26, 0.62], "#5E8AC0", "laine", undefined, M); B(L, [0, 0.8, 0.2], [0.96, 0.06, 0.5], "#7AA2D0", "laine", undefined, M); return M;
}

// ------------------------------------------------------------------ 3. Le cabinet du docteur
export const CABINET = { h: 1.0, table: [0, 0, -0.35] as V3 };
export function cabinet(L: ListeO): void {
  piece(L, { w: 4.9, d: 3.0, h: 4.7, c: "#8CA6A8", sol: "#7E5636", soub: { h: 1.35, c: "#D6D2C2", k: "carrelage" }, fond: [{ d: 0.9, l: 1.8, h: 2.2, y: 1.6 }], avant: 6.6 });
  fenetre(L, [-3.1, 2.7, -3.0], 0, 1.7, 2.2, { c: "#EEE8DA", dehors: "#D2E2F2", lum: 0.9, rideau: "#DAD2BE" }); cadre(L, [-0.85, 2.95, -2.8], 0, [0.96, 1.2], texAaa(), "#5A3A22"); cadre(L, [2.9, 3.75, -2.8], 0, [1.7, 0.5], texEnseigne("DOCTEUR", "#2E3E5A"), "#8A6A34");
  // vitrine aux flacons
  const V: V3 = [2.9, 0, -2.6]; bx(L, [V[0], 1.6, V[2]], [1.9, 3.2, 0.5], "#6A4630", "bois", undefined, null, undefined, "vitrine"); B(L, [V[0], 1.9, V[2] + 0.23], [1.64, 2.3, 0.06], "#D8E4E2", "lisse"); for (let i = 0; i < 4; i++) { const y = 0.9 + i * 0.58; B(L, [V[0], y, V[2] + 0.3], [1.7, 0.06, 0.22], "#7E5638", "bois"); for (let k = 0; k < 6; k++) { const h = 0.2 + 0.16 * alea(i * 7 + k), x = V[0] - 0.66 + k * 0.265; C(L, [x, y + 0.03 + h / 2, V[2] + 0.33], [0.15, h, 0.15], ["#7A4A2E", "#4E8A6A", "#C8A24A", "#5E86B0", "#A84A3E"][(i + k * 2) % 5], "lisse"); C(L, [x, y + h + 0.07, V[2] + 0.33], [0.08, 0.08, 0.08], "#D8C8A8", "bois"); } }
  // la haute table d'examen, une balance de pesée, un tapis
  const [x, , z] = CABINET.table; bx(L, [x, CABINET.h - 0.07, z], [1.7, 0.14, 0.9], "#E6E0D0", "cuir", undefined, null, undefined, "table d'examen"); for (const a of [-1, 1]) for (const b of [-1, 1]) cy(L, [x + a * 0.7, (CABINET.h - 0.14) / 2, z + b * 0.32], [0.11, CABINET.h - 0.14, 0.11], "#5A3A26", "bois", undefined, null, undefined, "table d'examen"); B(L, [x, 0.34, z], [1.42, 0.05, 0.06], "#5A3A26", "bois");
  table(L, repere([-3.7, 0, -1.7]), [1.5, 1.18, 0.9], "#7A5030"); pileLivres(L, [-3.9, 1.18, -1.7], 4, 3); tapis(L, [0, 0, 0.7], [5.0, 3.4], "#5E7A72", "#D0C49A");
  C(L, [4.2, 1.0, -1.1], [0.1, 2.0, 0.1], "#8A8A92", "metal"); C(L, [4.2, 0.05, -1.1], [0.6, 0.1, 0.6], "#5A5A62", "metal"); sp(L, [4.2, 2.1, -1.1], [0.46, 0.52, 0.46], "#EFE6D2", "lisse"); // une tête de plâtre sur un pied, côté bureau
}

// ------------------------------------------------------------------ 4. La chambre à la boussole
export const CHAMBRE = { tabouret: [0, 0, 0.16] as V3, h: 0.74, fenetre: [2.55, 2.7, -3.2] as V3, /** direction du nord dans le plan (x, z) : vers la fenêtre */ nord: Math.atan2(2.55, -(-3.2 - 0.16)), boussole: 0.7 };
/** Centre du boîtier posé sur le tabouret. */
export const surTabouret = (): V3 => [CHAMBRE.tabouret[0], CHAMBRE.h + 0.075 * CHAMBRE.boussole / 0.7, CHAMBRE.tabouret[2]];
export function chambre(L: ListeO): void {
  piece(L, { w: 4.9, d: 3.2, h: 4.7, c: "#56749A", sol: "#8A5A38", soub: { h: 1.1, c: "#6A4632", k: "bois" }, fond: [{ d: 6.55, l: 1.8, h: 2.3, y: 1.55 }], avant: 7, plafond: "#4A5E7E" });
  fenetre(L, CHAMBRE.fenetre, 0, 1.7, 2.3, { c: "#EDE2CC", dehors: "#F2B878", lum: 0.8, rideau: "#B8503E" }); lit(L, repere([-3.3, 0, -1.55]), [2.1, 3.0], "#7A4C2C", "#E2D8C4", "#B85A44"); commode(L, repere([0.3, 0, -2.78]), [1.7, 1.15, 0.7], "#7A5030"); tapis(L, [0, 0, 0.5], [4.8, 3.6], "#3E5A7E", "#E0B060");
  cadre(L, [0.3, 2.9, -3.0], 0, [1.35, 0.42], texEnseigne("ALBERT", "#8A3A34"), "#C09040"); etagere(L, repere([4.25, 0, 0.2], -PI / 2), [1.8, 2.2, 0.5], 17, "#6E4429", 3, 0.7);
  // cheval à bascule, cubes
  const M = repere([-1.75, 0, -2.3], 0.7, 0.8), b = "#C88A4A"; B(L, [0, 0.72, 0], [0.4, 0.42, 1.0], b, "bois", undefined, M); B(L, [0, 1.12, 0.52], [0.28, 0.7, 0.3], b, "bois", [0.4, 0, 0], M); B(L, [0, 1.42, 0.74], [0.26, 0.26, 0.5], b, "bois", undefined, M); B(L, [0, 1.2, 0.34], [0.12, 0.6, 0.14], "#7A3A2A", "laine", [0.4, 0, 0], M); for (const s of [-1, 1]) { for (const z of [-0.36, 0.36]) B(L, [s * 0.16, 0.34, z], [0.11, 0.5, 0.11], nuance(b, 0.85), "bois", undefined, M); for (let i = -3; i <= 3; i++) B(L, [s * 0.2, 0.06 + 0.014 * i * i, i * 0.22], [0.08, 0.08, 0.24], "#A8483A", "bois", [-i * 0.12, 0, 0], M); }
  tabouret(L, CHAMBRE.tabouret, CHAMBRE.h, 0.4, "#9A6A3E");
}
/** Les lignes du champ : or très pâle, toutes vers la fenêtre, à travers les murs, le lit, la main. `k` 0..1 = part déjà apparue. `calme` = zone sans lignes autour d'un visage. */
export function lignesChamp(L: ListeO, T: number, k: number, visage: V3, force = 1): void {
  if (k <= 0.01) return; const F = CHAMBRE.fenetre, S = surTabouret(), n = 30, seg = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI * 5.17, r = 0.55 + 3.1 * Math.sqrt((i + 0.5) / n), ax = Math.cos(a) * r * 1.25, ay = Math.sin(a) * r * 0.72, ph = alea(i * 7) * 6;
    const en = (u: number): V3 => { // u : 0 = devant nous à gauche, 0,5 = près de la boussole, 1 = dehors par la fenêtre
      const v = u * 2 - 1, serre = u < 0.5 ? 1 : 1 - 0.8 * ((u - 0.5) / 0.32 > 1 ? 1 : ((u - 0.5) / 0.32) ** 1.4), x = S[0] + (F[0] - S[0]) * (v < 0 ? v * 1.6 : v * 1.55), y = (v < 0 ? mel(S[1] + 0.75, 1.5, -v) : mel(S[1] + 0.75, F[1], Math.min(1, v * 1.55))), z = S[2] + (F[2] - S[2]) * (v < 0 ? v * 1.35 : v * 1.55), w = 0.09 * Math.sin(u * 13 - T * 3.4 + ph);
      const q: V3 = [x + ax * serre * 0.8, Math.max(0.12, y + ay * serre + w), z + ax * serre * 0.62]; const dx = q[0] - visage[0], dy = q[1] - visage[1], dz = q[2] - visage[2], D = Math.hypot(dx, dy, dz), m = 0.85; if (D < m && D > 0.01) { const e = (m - D) / D; q[0] += dx * e; q[1] += dy * e; q[2] += dz * e; } return q; };
    const f = Math.min(1, Math.max(0, k * 1.5 - 0.5 * alea(i * 3))); if (f <= 0.02) continue; let A = en(0);
    for (let j = 1; j <= seg; j++) { const u = (j / seg) * f, P = en(u), puls = 0.75 + 0.45 * Math.max(0, Math.sin(u * 16 - T * 7 + ph)); tube(L, A, P, 0.022 * force * (0.8 + 0.4 * alea(i)), i % 3 ? RAYON : RAYON2, "lum", puls); A = P; }
    for (let j = 0; j < 3; j++) { const u = ((T * 0.42 + alea(i * 5 + j * 3) + j / 3) % 1) * f, P = en(u), e = 0.075 * force; sp(L, P, [e, e, e], "#FFF6D8", "lum", undefined, null, 1.7); }
  }
}
/** Paquet-cadeau de papa. `k` = 0 fermé, 1 = le nœud est défait. */
export function paquet(L: ListeO, p: V3, ry: number, e = 1): void { const M = tr(null, p, [0, ry, 0], e); B(L, [0, 0.16, 0], [0.5, 0.32, 0.5], "#C8463C", "papier", undefined, M); B(L, [0, 0.162, 0], [0.51, 0.33, 0.1], "#F2D060", "tissu", undefined, M); B(L, [0, 0.162, 0], [0.1, 0.33, 0.51], "#F2D060", "tissu", undefined, M); for (const s of [-1, 1]) B(L, [s * 0.1, 0.38, 0], [0.2, 0.1, 0.09], "#F2D060", "tissu", [0, 0, s * 0.5], M); sp(L, [0, 0.36, 0], [0.09, 0.09, 0.09], "#E0B840", "tissu", undefined, M); }

// ------------------------------------------------------------------ 5. Le violon (le même salon, le soir) et le repas
export const PUPITRE: V3 = [1.05, 0, 0.55];
export function musique(L: ListeO): void {
  coque(L); poele(L, [4.3, 0, -2.45]); commode(L, repere([-3.6, 0, -2.75]), [1.9, 1.25, 0.72], "#6E4429"); cadre(L, [-1.2, 3.0, -3.0], 0, [1.6, 0.48], texEnseigne("MUSIQUE", "#6A2E3A"), "#C09040"); tapis(L, [0, 0, 0.5], [4.8, 3.6], "#9A3E38", "#E0B878"); pot(L, [-5.0, 0, -0.6], 1.7, 0, "#B8704A", 3); canape(L, repere([1.35, 0, -2.25]), 2.7, "#A8563E", 0.5, ["#E8C070", "#6E8AA8"]);
  // le pupitre et sa partition, tournée vers lui
  const M = repere(PUPITRE, -2.2); C(L, [0, 0.55, 0], [0.06, 1.1, 0.06], "#4A3222", "bois", undefined, M); for (let i = 0; i < 3; i++) B(L, [Math.sin((i * 2 * PI) / 3) * 0.2, 0.05, Math.cos((i * 2 * PI) / 3) * 0.2], [0.06, 0.08, 0.44], "#4A3222", "bois", [0.12, (i * 2 * PI) / 3, 0], M); const N = tr(M, [0, 1.22, 0], [-0.35, 0, 0]); B(L, [0, 0, -0.03], [0.92, 0.7, 0.05], "#5A3A26", "bois", undefined, N); B(L, [0, -0.33, 0.05], [0.92, 0.06, 0.14], "#5A3A26", "bois", undefined, N); pq(L, [0, 0.02, 0.0], [0.84, 0.63], texPartition(), { M: N, rug: 0.9 });
}
export const REPAS = { h: 1.16, z: -0.55, table: [3.7, 1.16, 1.25] as V3, assise: 0.5 };
export function repas(L: ListeO): void {
  coque(L); poele(L, [4.3, 0, -2.45]); etagere(L, repere([-3.7, 0, -2.75]), [2.2, 3.5, 0.6], 23, "#6A4228", 5); cadre(L, [1.3, 3.1, -3.0], 0, [1.5, 0.45], texEnseigne("MUNICH", "#2E4A6E"), "#8A6A34"); cadre(L, [-0.9, 3.0, -3.0], 0, [0.8, 1.0], texPartition(), "#6A4A2A");
  table(L, repere([0, 0, REPAS.z]), REPAS.table, "#8A5A34"); const y = REPAS.h; B(L, [0, y + 0.012, REPAS.z], [2.5, 0.02, 1.29], "#E8DEC8", "tissu"); for (const s of [-1, 1]) B(L, [0, y - 0.16, REPAS.z + s * 0.645], [2.5, 0.34, 0.02], "#E0D4BA", "tissu");
}
/** Couverts : assiettes creuses, cuillères, pain, soupière. */
export function couverts(L: ListeO, places: V3[], soupiere: V3): void {
  for (const [x, , z] of places) { C(L, [x, REPAS.h + 0.045, z], [0.5, 0.06, 0.5], "#D8DCE4", "lisse"); C(L, [x, REPAS.h + 0.07, z], [0.4, 0.03, 0.4], "#C87A34", "lisse"); }
  const [x, y, z] = soupiere; C(L, [x, y + 0.06, z], [0.44, 0.1, 0.44], "#D8DCE4", "lisse"); C(L, [x, y + 0.24, z], [0.66, 0.3, 0.66], "#D8DCE4", "lisse"); C(L, [x, y + 0.4, z], [0.7, 0.05, 0.7], "#7A98C0", "lisse"); C(L, [x, y + 0.41, z], [0.58, 0.05, 0.58], "#C87A34", "lisse"); for (const s of [-1, 1]) B(L, [x + s * 0.4, y + 0.28, z], [0.14, 0.1, 0.2], "#7A98C0", "lisse");
  const P: V3 = [x + 0.95, y + 0.11, z - 0.05]; sp(L, P, [0.62, 0.3, 0.36], "#C88A48", "papier"); for (let i = 0; i < 3; i++) B(L, [P[0] - 0.14 + i * 0.14, P[1] + 0.13, P[2]], [0.04, 0.03, 0.22], "#E8C080", "papier", [0, 0.4, 0]);
}

// ------------------------------------------------------------------ 6. La chambre vide de Munich
export const VIDE = { table: [-0.35, 0, -0.75] as V3, h: 1.12, porte: [2.35, 0, -2.8] as V3, couloir: 1.5 };
export function vide(L: ListeO): void {
  piece(L, { w: 4.6, d: 2.8, h: 4.6, c: "#8E8878", sol: "#7A5A42", soub: { h: 1.1, c: "#6A5648", k: "bois" }, fond: [{ d: 0.8, l: 1.7, h: 2.1, y: 1.6 }, { d: 6.2, l: 1.6, h: 3.3 }], avant: 6.6 });
  fenetre(L, [-2.95, 2.65, -2.8], 0, 1.6, 2.1, { c: "#D8D0BE", dehors: "#A8BEDA", lum: 0.85 }); lit(L, repere([-3.45, 0, -0.9]), [1.7, 2.9], "#5E4634", "#CFC6B4", "#6E7E8E", 0.66); table(L, repere(VIDE.table), [1.7, VIDE.h, 0.85], "#7A5236");
  // le couloir derrière la porte, une patère, des clous où il n'y a plus de cadres
  bx(L, [2.4, -0.15, -4.4], [3.2, 0.3, 3.2], "#6A4E3A", "parquet", undefined, null, undefined, "sol"); B(L, [2.4, 2.3, -6.0], [3.4, 4.6, 0.1], "#C8A878", "platre"); for (const s of [-1, 1]) B(L, [2.4 + s * 1.65, 2.3, -4.4], [0.1, 4.6, 3.1], "#B89868", "platre");
  for (const [x, y, l, h] of [[-0.6, 3.1, 1.0, 0.8], [0.75, 2.9, 0.7, 0.95]] as const) { B(L, [x, y, -2.64], [l, h, 0.012], "#9C9684", "platre"); C(L, [x, y + h / 2 + 0.06, -2.62], [0.05, 0.07, 0.05], "#4A4440", "metal", [PI / 2, 0, 0]); }
  cadre(L, [-1.35, 0.42, -2.5], 0, [0.9, 0.3], texEnseigne("MUNICH", "#2E4A6E"), "#8A6A34", -0.12); // décroché, posé par terre
  void pt; void sp;
}
export const porteVide = (L: ListeO, k: number): void => { porte(L, [VIDE.porte[0] - 0.68, 0, VIDE.porte[2] + 0.02], 0, 1.75 * k, { l: 1.4, h: 3.22, c: "#6A4A34" }); };
export { chaise, lampePetrole, repere };
