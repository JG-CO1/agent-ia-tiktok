/**
 * Lieu « cabane » : quatre décors fixes. `chambre` (la veilleuse), `cour` (le hangar vu du dehors), `hangar` (planches, verrière sale, terre battue),
 * `reserve` (le même hangar vidé, pour la montagne de minerai). PUR. Les objets qui bougent sont dans `objets.ts`.
 */
import { banc, cadre, chaise, commode, fenetre, mur, nuance, pileLivres, repere, sol, table, tapis } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { memoLieu } from "../../../atelier/Scene";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { chaudron, pechblende } from "../../commun";
import { balance, coupelle, fiole, lampePetrole, sac } from "./objets";
import { texPologne, texTableau } from "./toile";

// ------------------------------------------------------------------ Chambre
/** Lit : bord droit à x = 0,95. Table de nuit, tube posé dessus (centre du tube). */
export const LIT = { x: 0, z: 0.05, l: 1.9, p: 4.0, h: 0.76 }, NUITEE = { p: [1.55, 0, -0.46] as V3, s: [0.95, 1.06, 0.95] as V3 };
export const TUBE: V3 = [1.36, 1.51, -0.2];
/** Commode sous la fenêtre (les deux médailles). */
export const COMMODE: V3 = [3.2, 0, -2.2], H_COMMODE = 1.2;
function chambre(L: ListeO): void {
  const P = "#3E4A66";
  sol(L, 1.5, 0.8, 6.6, 7.2, "#6A4A34", "parquet");
  mur(L, [-1.75, -2.75], [4.7, -2.75], 4.6, { c: P, ouv: [{ d: 4.05, l: 1.8, h: 2.1, y: 1.75 }], cadre: "#C8BFA8", soubassement: { h: 1.05, c: "#4E4438", k: "bois" } });
  mur(L, [-1.75, 4.4], [-1.75, -2.75], 4.6, { c: P, soubassement: { h: 1.05, c: "#4E4438", k: "bois" } });
  mur(L, [4.7, -2.75], [4.7, 4.4], 4.6, { c: P, soubassement: { h: 1.05, c: "#4E4438", k: "bois" } });
  // papier peint : fines rayures claires
  for (let i = 0; i < 9; i++) bx(L, [-1.59, 2.75, -2.3 + i * 0.74], [0.02, 3.3, 0.05], "#56648A", "papier", undefined, null, undefined, false);
  for (let i = 0; i < 6; i++) bx(L, [-1.4 + i * 0.66, 2.75, -2.59], [0.05, 3.3, 0.02], "#56648A", "papier", undefined, null, undefined, false);
  fenetre(L, [3.2, 2.8, -2.72], 0, 1.7, 2.0, { c: "#D8D0BC", rideau: "#7A86A8" });
  // lit de fer et de bois
  const { x, z, l, p, h } = LIT;
  bx(L, [x, h * 0.42, z], [l, h * 0.46, p], "#5A3A26", "bois", undefined, null, undefined, "lit");
  bx(L, [x, h - 0.13, z], [l - 0.1, 0.27, p - 0.1], "#E6DECC", "tissu", undefined, null, undefined, "~matelas");
  bx(L, [x, 1.05, z - p / 2 - 0.07], [l + 0.12, 2.1, 0.14], "#5A3A26", "bois", undefined, null, undefined, "tete de lit");
  bx(L, [x, 2.12, z - p / 2 - 0.07], [l + 0.24, 0.12, 0.22], "#6E4A30", "bois", undefined, null, undefined, false);
  for (const s of [-1, 1]) sp(L, [s * (l / 2 + 0.04), 2.28, z - p / 2 - 0.07], [0.2, 0.2, 0.2], "#C8A050", "metal");
  for (let i = -1; i <= 1; i++) bx(L, [i * 0.58, 1.55, z - p / 2 + 0.01], [0.46, 0.8, 0.04], "#6E4A30", "bois", undefined, null, undefined, false);
  bx(L, [x, 0.62, z + p / 2 + 0.06], [l + 0.1, 1.24, 0.12], "#5A3A26", "bois", undefined, null, undefined, "pied de lit");
  // oreillers : un traversin, un gros coussin incliné sous les épaules et la tête
  bx(L, [x, 0.85, z - 1.0], [1.66, 0.3, 1.15], "#EFE8D8", "tissu", [0.2, 0, 0], null, undefined, "~oreiller");
  bx(L, [x + 0.03, 0.98, z - 1.0], [1.5, 0.24, 0.95], "#F6F0E2", "tissu", [0.24, 0, 0.02], null, undefined, "~oreiller");
  // table de nuit
  const N = repere(NUITEE.p), n = NUITEE.s;
  bx(L, [0, n[1] / 2 + 0.1, 0], [n[0] - 0.08, n[1] - 0.24, n[2] - 0.08], "#6A452C", "bois", undefined, N, undefined, "table de nuit");
  bx(L, [0, n[1] - 0.04, 0], [n[0], 0.08, n[2]], "#7E5436", "bois", undefined, N, undefined, "table de nuit");
  bx(L, [0, n[1] - 0.26, n[2] / 2 - 0.02], [n[0] - 0.22, 0.24, 0.05], "#7A5034", "bois", undefined, N, undefined, false); sp(L, [0, n[1] - 0.26, n[2] / 2 + 0.03], [0.08, 0.08, 0.08], "#C8A050", "metal", undefined, N);
  bx(L, [0, 0.46, n[2] / 2 - 0.02], [n[0] - 0.22, 0.5, 0.05], "#7A5034", "bois", undefined, N, undefined, false);
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [a * 0.37, 0.07, b * 0.37], [0.09, 0.14, 0.09], "#4A3020", "bois", undefined, N, undefined, false);
  // un livre sous le tube, un verre d'eau, un ruban, une montre de gousset
  bx(L, [TUBE[0] + 0.05, 1.095, TUBE[2] - 0.02], [0.44, 0.07, 0.36], "#7A2E30", "cuir", [0, 0.2, 0], null, undefined, false); bx(L, [TUBE[0] + 0.05, 1.1, TUBE[2] - 0.0], [0.42, 0.05, 0.36], "#EFE6CE", "papier", [0, 0.2, 0], null, undefined, false);
  bx(L, [TUBE[0] + 0.02, 1.17, TUBE[2]], [0.36, 0.08, 0.3], "#3E5A7A", "cuir", [0, -0.25, 0], null, undefined, false); bx(L, [TUBE[0], 1.25, TUBE[2]], [0.24, 0.09, 0.2], "#A8743E", "bois", undefined, null, undefined, false);
  cy(L, [1.8, 1.2, -0.76], [0.17, 0.28, 0.17], "#CFE6F0", "verre", undefined, null, undefined, false);
  // commode, broc, cuvette, miroir
  commode(L, repere(COMMODE), [1.9, H_COMMODE, 0.76], "#5E4028", 3);
  cy(L, [4.25, 1.3, -1.35], [0.5, 0.16, 0.5], "#D8DCE4", "lisse", undefined, null, undefined, false); cy(L, [4.25, 1.45, -1.35], [0.24, 0.4, 0.24], "#E8ECF2", "lisse", undefined, null, undefined, false); sp(L, [4.25, 1.34, -1.35], [0.32, 0.3, 0.32], "#E8ECF2", "lisse");
  bx(L, [4.25, 0.6, -1.35], [0.7, 1.2, 0.7], "#54391F", "bois", undefined, null, undefined, "table de toilette");
  // chaise et robe noire pliée, tapis, pantoufles, armoire, dessin encadré
  chaise(L, repere([3.9, 0, 3.1], -PI / 2 - 0.3), 0.5, "#6E4A30"); bx(L, [3.9, 0.56, 3.1], [0.66, 0.12, 0.6], "#22222A", "tissu", [0, 0.2, 0], null, undefined, "~robe"); bx(L, [4.22, 0.98, 3.2], [0.1, 0.7, 0.62], "#26262E", "tissu", [0, 0.28, 0], null, undefined, false);
  tapis(L, [2.2, 0, 0.9], [2.0, 3.0], "#6A3A44", "#C8A878");
  for (const s of [-1, 1]) { bx(L, [1.75, 0.09, 1.15 + s * 0.17], [0.44, 0.1, 0.22], "#7A5A78", "tissu", [0, 0.08 * s, 0], null, undefined, false); bx(L, [1.86, 0.17, 1.15 + s * 0.17], [0.2, 0.08, 0.22], "#8A6A88", "tissu", [0, 0.08 * s, 0], null, undefined, false); }
  bx(L, [-0.9, 1.7, 3.95], [1.5, 3.4, 0.8], "#54391F", "bois", undefined, null, undefined, "armoire"); for (const s of [-1, 1]) bx(L, [-0.9 + s * 0.36, 1.75, 3.52], [0.62, 2.9, 0.06], "#6A4A2C", "bois", undefined, null, undefined, false);
  cadre(L, [-1.56, 2.9, -0.2], PI / 2, [0.9, 0.9], texPologne(1), "#7A5A34");
  pileLivres(L, [2.35, 0, -2.2], 6, 3);
}

// ------------------------------------------------------------------ Hangar
/** Demi-longueur, profondeur, hauteur des murs, faîtage. */
export const HX = 8, HZ = 5.5, HM = 4.0, HF = 6.7;
/** Chaudrons (centre au sol), établi, petite table, balance, coupelle du jour J, électromètre, caisse, seaux. */
export const C1: V3 = [1.4, 0, -0.4], C2: V3 = [4.3, 0, -2.3], C3: V3 = [-1.0, 0, 0.9];
export const ETABLI = { p: [-3.4, 0, -3.0] as V3, s: [4.7, 1.2, 1.1] as V3 }, PT = { p: [-4.7, 0, 1.6] as V3, s: [2.4, 1.16, 1.2] as V3 };
export const BAL: V3 = [-5.0, 1.2, -2.95], COUPE1: V3 = [-1.9, 1.2, -2.95], ELEC: V3 = [-4.15, 1.2, -2.95], LAMPE: V3 = [-1.4, 1.2, -3.2];
export const CAISSE = { p: [2.9, 0, 1.9] as V3, s: [1.0, 0.48, 0.9] as V3 }, CAISSE2 = { p: [3.95, 0, 1.15] as V3, s: [0.7, 0.66, 0.6] as V3 };
export const SEAUX: V3[] = [[-2.7, 0, 3.3], [0.5, 0, 3.7], [5.9, 0, -0.9]];
export const PORTE = { x: HX, z0: 0.1, z1: 1.9, h: 3.2 };
/** Un mur de planches de `a` à `b` : fond plein, planches inégales, quelques fentes par où passe le jour. */
function planches(L: ListeO, a: [number, number], b: [number, number], h: number, g: number, o: { trous?: Array<[number, number, number]>; fentes?: boolean; dehors?: boolean; pignon?: number } = {}): void {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), M = tr(null, [a[0], 0, a[1]], [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0]), T = o.trous ?? [];
  const n = Math.round(l / 0.44), C = ["#7E6347", "#8A6E50", "#74593E", "#907456", "#6A5038"];
  let d = 0;
  const pan = (d0: number, d1: number, y0: number, y1: number) => { if (d1 - d0 > 0.02 && y1 - y0 > 0.02) bx(L, [(d0 + d1) / 2, (y0 + y1) / 2, -0.06], [d1 - d0, y1 - y0, 0.12], "#4E3B2A", "bois", undefined, M, undefined, "mur"); };
  for (const [d0, d1, y1] of T) { pan(d, d0, 0, h); pan(d0, d1, y1, h); d = d1; }
  pan(d, l, 0, h);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * l) / n, q = g + i, t = T.find(([u, v]) => x > u && x < v), y0 = t ? t[2] : 0.02, haut = o.pignon ? h + (o.pignon - h) * (1 - Math.abs((x / l) * 2 - 1)) : h;
    for (const f of o.dehors ? [-1, 1] : [1]) bx(L, [x, (y0 + haut) / 2, f > 0 ? 0.03 : -0.15], [l / n - 0.035 - 0.02 * alea(q), haut - y0 - 0.06 * alea(q * 3), 0.07 + 0.03 * alea(q * 5)], C[Math.floor(alea(q * 7) * 5)], "bois", [0, 0, (alea(q * 11) - 0.5) * 0.012], M, undefined, false);
    if (o.fentes && alea(q * 13) < 0.2 && !t) bx(L, [((i + 1) * l) / n, 1.2 + 2 * alea(q * 17), 0.045], [0.022, 0.7 + alea(q * 19), 0.02], "#E8F0F4", "lum", undefined, M, 0.9);
  }
  for (const y of [0.5, h * 0.52, h - 0.14]) for (const [u, v] of coupe(T, l, y)) bx(L, [(u + v) / 2, y, 0.1], [v - u, 0.16, 0.09], "#5E4630", "bois", undefined, M, undefined, false);
}
const coupe = (T: Array<[number, number, number]>, l: number, y: number): Array<[number, number]> => { const R: Array<[number, number]> = []; let d = 0; for (const [a, b, h] of T) if (y < h) { R.push([d, a]); d = b; } R.push([d, l]); return R; };
/** Toit à deux pentes : planches en bas, vitres sales en haut, fermes de bois. */
function toit(L: ListeO, z0: number, z1: number, g: number): void {
  const zm = (z0 + z1) / 2, D = (z1 - z0) / 2 + 0.3, pente = Math.atan2(HF - HM, D), long = Math.hypot(HF - HM, D);
  for (const s of [-1, 1]) {
    const M = tr(null, [0, HF, zm], [s > 0 ? pente : PI - pente, 0, 0]); // z local : du faîtage vers le bas
    const n = Math.round((2 * HX) / 0.5), y = s > 0 ? 0.06 : -0.06;
    for (let i = 0; i < n; i++) { const x = -HX + ((i + 0.5) * 2 * HX) / n, q = g + i + s * 40; bx(L, [x, y, long * 0.79], [(2 * HX) / n - 0.03, 0.09, long * 0.44], nuance("#6E563E", 0.8 + 0.35 * alea(q)), "bois", [0, 0, (alea(q * 3) - 0.5) * 0.03], M, undefined, false); }
    for (let i = 0; i < 12; i++) { const x = -HX + ((i + 0.5) * 2 * HX) / 12; bx(L, [x, y * 0.4, long * 0.29], [(2 * HX) / 12 - 0.06, 0.03, long * 0.56], ["#A8B4A8", "#9AA48E", "#B4BCB0", "#8E9A8C"][(i + (s > 0 ? 1 : 0)) % 4], "verre", undefined, M, undefined, false); bx(L, [x - HX / 12, y * 0.6, long * 0.29], [0.09, 0.1, long * 0.58], "#4A3828", "bois", undefined, M, undefined, false); if (alea(g + i * 3 + s) < 0.35) bx(L, [x, y * 1.2, long * (0.2 + 0.25 * alea(i * 5))], [0.9, 0.05, 0.5], "#7A6448", "bois", [0, alea(i) * 0.5, 0], M, undefined, false); }
    for (const w of [0.02, 0.56]) bx(L, [0, y * 0.6, long * w], [2 * HX, 0.13, 0.13], "#4A3828", "bois", undefined, M, undefined, false);
  }
  for (const x of [-6, -2, 2, 6]) {
    bx(L, [x, HM, zm], [0.22, 0.24, z1 - z0], "#4E3A28", "bois", undefined, null, undefined, false); bx(L, [x, (HM + HF) / 2, zm], [0.18, HF - HM, 0.18], "#4E3A28", "bois", undefined, null, undefined, false);
    for (const s of [-1, 1]) tube(L, [x, HM + 0.1, zm + s * D * 0.5], [x, HF - 0.5, zm + s * 0.1], 0.14, "#54402C", "bois");
  }
}
/** Terre battue : plaques de terre, flaques, brins de paille, cailloux. */
function terre(L: ListeO, z0: number, z1: number, g: number): void {
  sol(L, 0, (z0 + z1) / 2, 2 * HX + 0.6, z1 - z0 + 0.6, "#6E573E", "mat");
  for (let i = 0; i < 46; i++) { const x = (alea(g + i) - 0.5) * 15.4, z = z0 + 0.4 + alea(g + i * 3) * (z1 - z0 - 0.8); cy(L, [x, 0.004 + 0.002 * (i % 4), z], [0.7 + 1.5 * alea(i * 5), 0.01, 0.6 + alea(i * 7)], nuance("#6E573E", 0.84 + 0.3 * alea(i * 11)), "mat", [0, i, 0], null, undefined, false); }
  for (let i = 0; i < 50; i++) { const e = 0.04 + 0.07 * alea(g + i * 13); bx(L, [(alea(g + i * 17) - 0.5) * 15, e * 0.3, z0 + 0.4 + alea(g + i * 19) * (z1 - z0 - 0.8)], [e, e * 0.7, e], i % 3 ? "#5A5650" : "#38342E", "pierre", [i, i * 2, 0], null, undefined, false); }
  for (let i = 0; i < 40; i++) bx(L, [(alea(g + i * 23) - 0.5) * 15, 0.014, z0 + 0.4 + alea(g + i * 29) * (z1 - z0 - 0.8)], [0.24, 0.012, 0.018], "#C8A860", "sans", [0, i * 1.7, 0], null, undefined, false);
}
export const flaque = (L: ListeO, p: V3, l: number, k = 1): void => cy(L, [p[0], 0.018, p[2]], [l, 0.012, l * 0.7], nuance("#4E5254", k), "lisse", [0, l * 3, 0], null, undefined, false);
/** Étagères du mur du fond : fioles, coupelles, bocaux. `LUISANTS` = ce qui brillera dans le noir [point, taille]. */
export const RAYONS: Array<{ x: number; l: number }> = [{ x: -5.5, l: 3.0 }, { x: -2.1, l: 3.2 }, { x: 1.4, l: 3.0 }, { x: 4.9, l: 3.2 }];
export const LUISANTS: Array<{ p: V3; e: number; g: number }> = [];
function rayons(L: ListeO): void {
  LUISANTS.length = 0;
  RAYONS.forEach(({ x, l }, r) => {
    const M = repere([x, 0, -5.12]), H = 3.5, n = 4;
    for (const s of [-1, 1]) bx(L, [s * (l / 2 - 0.06), H / 2, 0], [0.12, H, 0.5], "#6A4E34", "bois", undefined, M, undefined, "etagere");
    for (let i = 0; i <= n; i++) {
      const y = 0.12 + (i * (H - 0.2)) / n;
      bx(L, [0, y, 0], [l, 0.09, 0.52], nuance("#7E6042", 0.9 + 0.1 * (i % 2)), "bois", undefined, M, undefined, "etagere");
      if (i === n) { for (let k = 0; k < 3; k++) bx(L, [-l / 2 + 0.6 + k * 0.95, y + 0.2, 0], [0.7, 0.32, 0.4], ["#8A7250", "#6A5A44", "#9A8058"][k % 3], "papier", [0, 0.1 * (k - 1), 0], M, undefined, false); continue; }
      for (let k = 0, X = -l / 2 + 0.3; X < l / 2 - 0.2; k++) {
        const q = r * 101 + i * 17 + k * 5, a = alea(q), Y = y + 0.045;
        const z = 0.06 * (alea(q * 3) - 0.5), m = tr(M, [X, Y, z]);
        if (a < 0.4) fiole(L, m, ["#B8D8C8", "#D8C89A", "#C8B0A0", "#A8C0D0"][k % 4], 0.5, 0.75 + 0.2 * alea(q * 7));
        else if (a < 0.72) coupelle(L, m, 0.8 + 0.3 * alea(q * 7));
        else if (a < 0.9) { cy(L, [0, 0.2, 0], [0.28, 0.4, 0.28], ["#8A5A34", "#5A6A5A", "#7A6A8A"][k % 3], "lisse", undefined, m, undefined, false); cy(L, [0, 0.43, 0], [0.18, 0.08, 0.18], "#C8B088", "bois", undefined, m, undefined, false); bx(L, [0, 0.2, 0.135], [0.2, 0.15, 0.02], "#F0E6CC", "papier", undefined, m, undefined, false); }
        else pechblende(L, [x + X, Y - 0.06, -5.12 + z], 0.26, q);
        if (a < 0.72) LUISANTS.push({ p: [x + X, Y + (a < 0.4 ? 0.14 : 0.07), -5.12 + z], e: a < 0.4 ? 0.13 : 0.11, g: q });
        X += 0.36 + 0.14 * alea(q * 9);
      }
    }
  });
}
function coquille(L: ListeO, z0: number, z1: number, g: number, porteOuverte: boolean): void {
  terre(L, z0, z1, g);
  planches(L, [-HX, z0], [HX, z0], HM, g + 1, { fentes: true });
  planches(L, [HX, z1], [-HX, z1], HM, g + 2, { fentes: true });
  planches(L, [-HX, z1], [-HX, z0], HM, g + 3, { fentes: true, pignon: HF });
  planches(L, [HX, z0], [HX, z1], HM, g + 4, { pignon: HF, trous: porteOuverte ? [[PORTE.z0 - z0, PORTE.z1 - z0, PORTE.h]] : [] });
  toit(L, z0, z1, g + 5);
}
function hangar(L: ListeO): void {
  coquille(L, -HZ, HZ, 7, true);
  // dehors, derrière la porte : la cour
  bx(L, [HX + 3.2, -0.16, 1], [6, 0.3, 9], "#8E8C86", "pave", undefined, null, undefined, "sol"); bx(L, [HX + 6.2, 3.4, 1], [0.4, 6.8, 11], "#B8AE9C", "platre", undefined, null, undefined, "mur");
  for (const z of [-1.6, 1, 3.6]) { bx(L, [HX + 5.95, 3.9, z], [0.12, 1.7, 1.1], "#5A6E7E", "lisse", undefined, null, undefined, false); bx(L, [HX + 5.9, 3.9, z], [0.12, 1.7, 0.08], "#E8E0D0", "bois", undefined, null, undefined, false); }
  for (const z of [PORTE.z0 - 0.07, PORTE.z1 + 0.07]) bx(L, [HX, PORTE.h / 2, z], [0.34, PORTE.h, 0.16], "#4E3A28", "bois", undefined, null, undefined, "cadre"); bx(L, [HX, PORTE.h + 0.07, 1], [0.34, 0.16, 2.1], "#4E3A28", "bois", undefined, null, undefined, "cadre");
  rayons(L);
  // établi et ses instruments
  table(L, repere(ETABLI.p), ETABLI.s, "#8A6844", "bois", "etabli");
  balance(L, tr(null, BAL)); fiole(L, tr(null, [-3.64, 1.2, -3.34]), "#D8B870", 0.6, 1.1); fiole(L, tr(null, [-4.62, 1.2, -3.36]), "#A8C8B8", 0.4, 0.9); fiole(L, tr(null, [-5.6, 1.2, -3.25]), "#C89A8A", 0.5, 1);
  bx(L, [-3.4, 0.5, -3.0], [4.2, 0.08, 0.9], "#6E5236", "bois", undefined, null, undefined, "etabli"); for (let i = 0; i < 5; i++) pechblende(L, [-5.0 + i * 0.8, 0.5, -2.95 + 0.1 * (i % 2)], 0.42, 60 + i);
  // petite table : les cailloux sont dans objets.ts (gag des patates)
  table(L, repere(PT.p), PT.s, "#9A7850", "bois", "table");
  chaudron3(L);
  // poêle, tuyau, bois
  cy(L, [-7.0, 0.75, -3.9], [1.1, 1.3, 1.1], "#2E2C2E", "metal", undefined, null, undefined, "poele"); cy(L, [-7.0, 1.44, -3.9], [1.24, 0.1, 1.24], "#3A383A", "metal", undefined, null, undefined, "poele"); cy(L, [-7.0, 3.5, -3.9], [0.26, 4.2, 0.26], "#3A383A", "metal", undefined, null, undefined, "poele");
  bx(L, [-6.62, 0.72, -3.5], [0.5, 0.42, 0.06], "#FF8A3A", "lum", [0, PI / 4, 0], null, 1.1); for (let i = 0; i < 3; i++) bx(L, [-6.6, 0.72, -3.48 + 0.0], [0.05, 0.44, 0.09], "#2A282A", "metal", [0, PI / 4, 0], tr(null, [(i - 1) * 0.13, 0, -(i - 1) * 0.13]), undefined, false);
  for (let i = 0; i < 6; i++) cy(L, [-7.3 + (i % 3) * 0.3, 0.14 + 0.24 * Math.floor(i / 3), -2.5], [0.26, 1.0, 0.26], i % 2 ? "#8A6844" : "#6E5236", "bois", [PI / 2, 0, 0], null, undefined, i ? false : "buches");
  // sacs de minerai contre le mur de gauche et près de la porte
  for (let i = 0; i < 11; i++) sac(L, [-7.2 + 0.1 * (i % 3), 0.0 + 0.42 * Math.floor(i / 4), -0.9 + (i % 4) * 0.95 + 0.4 * (Math.floor(i / 4) % 2)], PI / 2 + 0.15 * (alea(i) - 0.5), 1, i, i < 8);
  for (let i = 0; i < 6; i++) sac(L, [6.7 - 0.05 * i, 0.42 * Math.floor(i / 3), 3.2 + (i % 3) * 0.78], 0.1 * (alea(i) - 0.5), 1, 30 + i, i < 3);
  // tableau noir, pelle, balai, seaux, caisses, banc
  pq(L, [-7.84, 2.75, 3.3], [2.9, 1.8], texTableau(), { r: [0, PI / 2, 0], rug: 0.9 }); for (const y of [1.83, 3.67]) bx(L, [-7.82, y, 3.3], [0.1, 0.1, 3.06], "#6A4E34", "bois", undefined, null, undefined, false); for (const z of [1.8, 4.8]) bx(L, [-7.82, 2.75, z], [0.1, 1.9, 0.1], "#6A4E34", "bois", undefined, null, undefined, false);
  tube(L, [7.7, 0.1, -2.6], [7.72, 2.9, -2.9], 0.08, "#9A7850", "bois"); bx(L, [7.68, 0.32, -2.58], [0.06, 0.62, 0.5], "#5A5C60", "metal", undefined, null, undefined, false);
  SEAUX.forEach((p, i) => { seau(L, p, i); flaque(L, [p[0] + 0.2, 0, p[2] + 0.12], 1.5); }); flaque(L, [3.4, 0, 3.5], 1.9); flaque(L, [-4.3, 0, 4.4], 1.6); flaque(L, [6.3, 0, 1.4], 1.4);
  for (const q of [CAISSE, CAISSE2]) { bx(L, [q.p[0], q.s[1] / 2, q.p[2]], q.s, "#8E6E48", "bois", undefined, null, undefined, "caisse"); for (const y of [0.08, q.s[1] - 0.08]) bx(L, [q.p[0], y, q.p[2]], [q.s[0] + 0.05, 0.1, q.s[2] + 0.05], "#A88458", "bois", undefined, null, undefined, false); }
  banc(L, repere([5.4, 0, 4.9], PI), 2.4, "#7E6042");
}
const chaudron3 = (L: ListeO) => { for (const p of [C1, C2, C3]) cy(L, [p[0], 0.012, p[2]], [2.0, 0.014, 2.0], "#3A3230", "mat", undefined, null, undefined, false); };
export function seau(L: ListeO, p: V3, g = 0): void {
  cy(L, [p[0], 0.24, p[2]], [0.56, 0.48, 0.56], g % 2 ? "#7E8890" : "#8A9298", "metal", undefined, null, undefined, "seau"); cy(L, [p[0], 0.47, p[2]], [0.62, 0.05, 0.62], "#A8B0B6", "metal", undefined, null, undefined, false); cy(L, [p[0], 0.485, p[2]], [0.52, 0.03, 0.52], "#6E9AAE", "lisse", undefined, null, undefined, false);
  for (const s of [-1, 1]) tube(L, [p[0] + s * 0.3, 0.46, p[2]], [p[0] + s * 0.18, 0.2, p[2] + 0.31], 0.025, "#5A6066", "metal");
}
/** Réserve : la même coquille, plus profonde, presque vide. */
export const RZ0 = -6, RZ1 = 10.5, TABLE3: V3 = [1.1, 0, 5.4];
function reserve(L: ListeO): void {
  coquille(L, RZ0, RZ1, 21, false);
  for (let i = 0; i < 5; i++) flaque(L, [(alea(i * 3) - 0.5) * 10, 0, 3 + i * 1.3], 1.1 + alea(i));
  seau(L, [-3.2, 0, 4.4], 1); bx(L, [-5.0, 0.3, 5.6], [1.2, 0.6, 0.9], "#8E6E48", "bois", undefined, null, undefined, "caisse"); bx(L, [5.2, 0.35, 4.4], [1.0, 0.7, 1.0], "#8E6E48", "bois", [0, 0.3, 0], null, undefined, "caisse");
}

// ------------------------------------------------------------------ La cour : le hangar vu du dehors
export const SEUIL: V3 = [2.0, 0, -2];
function cour(L: ListeO): void {
  sol(L, 0, 4, 30, 26, "#8E8C86", "pave");
  // le hangar : façade percée d'une porte, pignon, toit rapiécé
  planches(L, [-6, -2], [7, -2], 3.3, 50, { trous: [[7.2, 8.8, 2.9]] });
  planches(L, [-6, -8], [-6, -2], 3.3, 70, { pignon: 5.3 }); planches(L, [7, -2], [7, -8], 3.3, 90, { pignon: 5.3 });
  bx(L, [2.0, 1.45, -3.6], [2.4, 2.9, 0.1], "#2A221C", "mat", undefined, null, undefined, false);
  for (const s of [-1, 1]) bx(L, [2 + s * 0.86, 1.48, -1.96], [0.16, 2.96, 0.24], "#4E3A28", "bois", undefined, null, undefined, "cadre"); bx(L, [2, 2.98, -1.96], [1.9, 0.16, 0.24], "#4E3A28", "bois", undefined, null, undefined, "cadre");
  const pente = Math.atan2(2.0, 3.0), long = Math.hypot(2.2, 3.4), M = tr(null, [0.5, 5.35, -5], [pente, 0, 0]), M2 = tr(null, [0.5, 5.35, -5], [PI - pente, 0, 0]);
  for (let i = 0; i < 26; i++) { const x = -6.6 + (i + 0.5) * 0.51; bx(L, [x, 0.05, long * 0.76], [0.48, 0.1, long * 0.52], nuance("#6A5640", 0.8 + 0.4 * alea(i * 3)), "bois", [0, 0, (alea(i) - 0.5) * 0.05], M, undefined, false); bx(L, [x, -0.05, long * 0.5], [0.5, 0.1, long], "#5E4A36", "bois", undefined, M2, undefined, false); }
  for (let i = 0; i < 10; i++) { const x = -6.0 + i * 1.33; bx(L, [x, 0.02, long * 0.26], [1.24, 0.05, long * 0.5], ["#8EA0A4", "#7E8E8E", "#9AA8A4"][i % 3], "lisse", undefined, M, undefined, false); bx(L, [x - 0.66, 0.06, long * 0.26], [0.09, 0.1, long * 0.52], "#4A3828", "bois", undefined, M, undefined, false); }
  for (const [x, w] of [[-3.4, 0.4], [3.6, 0.62]] as const) bx(L, [x, 0.12, long * w], [1.2, 0.05, 0.8], "#A08458", "bois", [0, 0.3, 0], M, undefined, false);
  // fenêtre sale de façade, tuyau de poêle, planche clouée
  for (const x of [-3.2, 5.2]) { bx(L, [x, 1.95, -1.9], [1.5, 1.1, 0.05], "#6E7E7E", "lisse", undefined, null, undefined, false); for (const u of [-0.75, 0, 0.75]) bx(L, [x + u, 1.95, -1.86], [0.09, 1.16, 0.08], "#8A7050", "bois", undefined, null, undefined, false); for (const v of [-0.55, 0, 0.55]) bx(L, [x, 1.95 + v, -1.86], [1.58, 0.08, 0.08], "#8A7050", "bois", undefined, null, undefined, false); }
  bx(L, [-3.0, 1.9, -1.8], [1.9, 0.2, 0.05], "#A08458", "bois", [0, 0, 0.3], null, undefined, false);
  cy(L, [-4.4, 5.3, -4.0], [0.28, 2.6, 0.28], "#3A383A", "metal", undefined, null, undefined, false); cy(L, [-4.4, 6.65, -4.0], [0.48, 0.1, 0.48], "#3A383A", "metal", undefined, null, undefined, false);
  // les immeubles autour de la cour
  for (const [x, z, l, h, ry, c] of [[-10.5, 0, 14, 9, PI / 2, "#B8AE9C"], [12, 0, 14, 8, -PI / 2, "#A89E90"], [0, -13, 26, 10, 0, "#C2B8A4"]] as Array<[number, number, number, number, number, string]>) {
    const B = repere([x, 0, z], ry); bx(L, [0, h / 2, -0.3], [l, h, 0.6], c, "platre", undefined, B, undefined, "mur"); bx(L, [0, h + 0.1, 0], [l + 0.4, 0.3, 1.0], nuance(c, 0.86), "pierre", undefined, B, undefined, false);
    for (let i = 0; i < Math.floor(l / 2.4); i++) for (let j = 0; j < 3; j++) { const X = -l / 2 + 1.5 + i * 2.4, Y = 1.9 + j * 2.7; if (Y > h - 0.9) continue; bx(L, [X, Y, 0.03], [1.0, 1.6, 0.06], "#4E5E6A", "lisse", undefined, B, undefined, false); bx(L, [X, Y, 0.07], [0.07, 1.6, 0.05], "#E0D8C6", "bois", undefined, B, undefined, false); bx(L, [X, Y - 0.86, 0.1], [1.2, 0.12, 0.22], nuance(c, 1.08), "pierre", undefined, B, undefined, false); for (const s of [-1, 1]) bx(L, [X + s * 0.78, Y, 0.07], [0.46, 1.64, 0.07], "#6E7E74", "bois", undefined, B, undefined, false); }
  }
  // tonneau, brouette de sacs, bois, flaques, arbre nu
  cy(L, [-1.4, 0.6, -1.3], [0.9, 1.2, 0.9], "#7A5A38", "bois", undefined, null, undefined, "tonneau"); for (const y of [0.25, 0.95]) cy(L, [-1.4, y, -1.3], [0.95, 0.07, 0.95], "#4A4C50", "metal", undefined, null, undefined, false);
  for (let i = 0; i < 7; i++) sac(L, [4.7 + (i % 3) * 0.95 + 0.4 * Math.floor(i / 3), 0.42 * Math.floor(i / 3), -1.2 + 0.1 * (i % 2)], 0.1 * (alea(i) - 0.5), 1, 50 + i, i < 3);
  flaque(L, [0.4, 0, 1.4], 2.4); flaque(L, [-3.6, 0, 2.6], 1.8); flaque(L, [4.4, 0, 3.4], 2.0); flaque(L, [-1.8, 0, 5.4], 1.4);
  tube(L, [-7.4, 0, 1.6], [-7.2, 3.4, 1.5], 0.36, "#5A4838", "bois"); for (let i = 0; i < 9; i++) { const a = i * 2.4; tube(L, [-7.25, 2.4 + 0.12 * i, 1.52], [-7.25 + Math.cos(a) * (1.7 - 0.08 * i), 3.9 + 0.22 * i, 1.52 + Math.sin(a) * (1.5 - 0.08 * i)], 0.1, "#5A4838", "bois"); }
}

export const M_FACADE: M4 = repere([0, 0, -1.9]);
export const decor = memoLieu((ou) => {
  const L = liste();
  if (ou === "chambre") chambre(L); else if (ou === "cour") cour(L); else if (ou === "reserve") reserve(L); else hangar(L);
  return L;
});
export { lampePetrole };
void chaudron;
