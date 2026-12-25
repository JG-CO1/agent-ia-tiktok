/** « Règle n°34 » (regle-attendre) — les objets : LE bronze (doigts, plaques qui claquent, feuilles d'or), l'horloge, la fontaine, le ballon, la montre à gousset, le gâteau, la lampe, la chaise pliante. PUR. */
import type { ActeurM } from "../atelier/persos";
import { personnage } from "../atelier/persos";
import { tr, pt, type M4 } from "../fleurs/poses";
import { HB, PI, PARTIES, alea, borne, k01, lisse, mel, type Partie, type Temps, type V3 } from "./histoire";
import { bx, cy, liste, pq, sp, type ListeO } from "./outils";
import { texAmis, texCadran, texEtoile, texJournal, texMontre } from "./toile";

type Fam = Parameters<typeof bx>[4];
type Sq = ActeurM["sq"] & { piedG: M4; piedD: M4 };
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const S = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, lum?: number): void => sp(L, p, s, c, k, undefined, M, lum);
export const Y = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);

// ------------------------------------------------------------------ LE BRONZE
/** Bronze neuf (sur Malo) : chaud, doré ; bronze ancien (les statues) : brun, verdi. */
export const NEUF = ["#B07A3E", "#A67238", "#BA864A", "#9E6A34", "#AE763C"], VIEUX = ["#946A3A", "#835B31", "#A27740"], VERT = ["#5FA08A", "#74B49A", "#4E8C7A"];
/** Matière du bronze : satinée (la famille « metal » a un brossé qui ressemble à du bois, trop sombre la nuit). */
const BRONZE: Fam = "tole";
/** Une plaque sur trois est polie : elle accroche la lumière. */
const POLI = "#E0A24E";
type Cel = { c: V3; s: V3; th: number; g: number };
/** Découpe un membre (centre, taille) en plaques irrégulières ; `th` = ordre d'arrivée 0..1 (de bas en haut du membre si `sens` = 1, de haut en bas si −1). */
function plaques(c: V3, s: V3, n: V3, sens: 1 | -1, g: number): Cel[] {
  const R: Cel[] = [], [nx, ny, nz] = n;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const q = g + i * 7 + j * 3 + k * 5, h = (j + 0.5) / ny;
    R.push({ c: [c[0] + ((i + 0.5) / nx - 0.5) * s[0], c[1] + (h - 0.5) * s[1], c[2] + ((k + 0.5) / nz - 0.5) * s[2]], s: [s[0] / nx, s[1] / ny, s[2] / nz], th: borne(0.82 * (sens > 0 ? h : 1 - h) + 0.18 * alea(q * 3)), g: q });
  }
  return R;
}
const CEL: Record<Partie, Cel[]> = {
  mainD: plaques([0, -0.43, 0.01], [0.34, 0.19, 0.35], [2, 1, 2], 1, 3), mainG: plaques([0, -0.43, 0.01], [0.34, 0.19, 0.35], [2, 1, 2], 1, 41),
  avantD: plaques([0, -0.16, 0], [0.42, 0.4, 0.43], [2, 3, 2], 1, 11), avantG: plaques([0, -0.16, 0], [0.42, 0.4, 0.43], [2, 3, 2], 1, 51),
  hautD: plaques([0, -0.13, 0], [0.44, 0.53, 0.46], [2, 3, 2], 1, 17), hautG: plaques([0, -0.13, 0], [0.44, 0.53, 0.46], [2, 3, 2], 1, 57),
  pied: plaques([0, -0.055, 0.06], [0.485, 0.19, 0.72], [2, 1, 3], 1, 23), tibia: plaques([0, -0.16, 0], [0.445, 0.38, 0.45], [2, 3, 2], 1, 29), cuisse: plaques([0, -0.2375, 0], [0.44, 0.5, 0.45], [2, 3, 2], 1, 31),
  torse: plaques([0, 0.45, 0], [0.97, 1.1, 0.6], [3, 4, 2], 1, 37),
  menton: [...plaques([0, 0.045, 0], [0.84, 0.1, 0.86], [4, 1, 2], 1, 43), ...[-1, 1].flatMap((q) => plaques([q * 0.4, 0.17, 0.02], [0.05, 0.16, 0.7], [1, 1, 3], 1, 47 + q)), { c: [0, 1.0 - 1.02, 0], s: [0.33, 0.12, 0.33], th: 0.1, g: 2 }],
};
const os = (sq: Sq, p: Partie): M4[] => ({ mainD: [sq.coudeD], mainG: [sq.coudeG], avantD: [sq.coudeD], avantG: [sq.coudeG], hautD: [sq.brasD], hautG: [sq.brasG], pied: [sq.piedG, sq.piedD], tibia: [sq.genouG, sq.genouD], cuisse: [sq.jambeG, sq.jambeD], torse: [sq.torse], menton: [sq.tete] })[p];
const neuf = (g: number): string => NEUF[Math.floor(alea(g * 1.7 + 0.3) * NEUF.length) % NEUF.length];

/** Quatre doigts et un pouce au bout de la main (`cote`) : `plie` 0 = tendus, 1 = repliés ; `b` = part de bronze de chacun (0 = pouce … 4 = petit doigt) ; `lev` = doigt qui se lève. */
export function doigts(L: ListeO, sq: Sq, cote: "g" | "d", b: number[], plie = 0.25, peau = "#F4C9A0", lev: number[] = [0, 0, 0, 0, 0]): void {
  const M = cote === "g" ? sq.coudeG : sq.coudeD, s = cote === "g" ? 1 : -1;
  for (let i = 1; i <= 4; i++) {
    const x = -s * (0.118 - (i - 1) * 0.079), l = [0.17, 0.195, 0.18, 0.145][i - 1], a = -1.25 * plie - 0.5 * lev[i], F = tr(M, [x, -0.505, 0.02], [a, 0, s * 0.05 * (i - 2.5)]), k = b[i], e = 0.066 + 0.022 * lisse(k) * (1 + 0.5 * Math.max(0, 1 - Math.abs(k - 0.5) * 2));
    const c = k > 0.5 ? (i % 2 ? POLI : neuf(i + (s > 0 ? 9 : 0))) : peau, m: Fam = k > 0.5 ? (i % 2 ? "metal" : BRONZE) : "peau";
    B(L, [0, -l * 0.32, 0], [e, l * 0.78, e + 0.03], c, m, F); B(L, [0, -l * 0.8, -0.012 * plie], [e * 0.94, l * 0.5, e + 0.02], c, m, F, [-0.5 * plie, 0, 0]);
  }
  if (b[0] > 0.5) B(L, [-s * 0.13, -0.4, 0.195], [0.135, 0.155, 0.155], neuf(5 + s), BRONZE, M, [0.3, 0, 0]);
}
/** Le bronze sur un corps : chaque plaque pousse en 0,12 s à son instant, puis s'écaille au sien. Renvoie les instants d'envol pour les feuilles d'or. */
export function bronzer(L: ListeO, sq: Sq, b: Temps, T: number, o: { feuilles?: boolean; parties?: readonly Partie[] } = {}): void {
  for (const p of o.parties ?? PARTIES) {
    const [m0, m1] = b.monte[p], [t0, t1] = b.tombe[p];
    if (T < m0 || T > t1 + 2.6) continue;
    os(sq, p).forEach((M, j) => {
      for (const c of CEL[p]) {
        const a = mel(m0, m1, c.th), f = mel(t0, t1, c.th), k = lisse(borne((T - a) / 0.12));
        if (k <= 0) continue;
        if (T < f) { const gros = 1 + 0.09 * Math.exp(-Math.max(0, T - a) * 9) * k, e = 0.026 + 0.014 * alea(c.g), poli = c.g % 3 === 0 && !(p === "torse" || p === "cuisse" || p === "tibia"); B(L, c.c, [c.s[0] * k * gros + e, c.s[1] * k * gros + e * 0.6, c.s[2] * k * gros + e], poli ? POLI : c.g % 3 === 0 ? "#C08C4A" : neuf(c.g + j * 3), poli ? "metal" : BRONZE, M); }
        else if (o.feuilles !== false) feuille(L, pt(M, c.c), T - f, c.g + j * 61, sq);
      }
    });
  }
}
/** Une plaque devenue feuille d'or : elle se décolle, part sur le côté (jamais devant le visage), puis monte en tournant. */
function feuille(L: ListeO, p: V3, u: number, g: number, sq: Sq): void {
  const vie = 1.7 + 0.8 * alea(g * 3); if (u > vie) return;
  const c = pt(sq.torse, [0, 0.5, 0]), dx = p[0] - c[0], s = Math.abs(dx) < 0.06 ? (alea(g) < 0.5 ? -1 : 1) : Math.sign(dx), av = 1 - Math.exp(-3.2 * u), x = p[0] + s * (0.45 + 0.5 * alea(g * 5)) * av + 0.12 * Math.sin(u * 3 + g), y = p[1] + 0.22 * u + (0.75 + 0.6 * alea(g * 7)) * u * u, z = p[2] - 0.25 * av + 0.1 * Math.cos(u * 2.6 + g), e = 0.14 * (0.7 + 0.6 * alea(g * 11)) * (1 - lisse(borne((u - vie + 0.6) / 0.6)));
  if (e < 0.004) return;
  bx(L, [x, y, z], [e, e * 0.72, 0.016], g % 3 < 1.5 ? "#FFD468" : "#FFBE46", "lum", [u * (3 + 2 * alea(g)), g + u * 4, u * 2.4], null, 1.15, false);
}
/** Deux ou trois coulures vertes sur un vieux bronze (épaules, buste, bras, chaussures : jamais sur les yeux). */
function patine(L: ListeO, sq: Sq, g: number): void {
  const v = (i: number) => VERT[Math.floor(alea(g + i) * 3) % 3];
  for (let i = 0; i < 6; i++) { const x = -0.38 + 0.152 * i + 0.05 * alea(g + i), h = 0.2 + 0.42 * alea(g * 3 + i * 5); B(L, [x, 1.0 - h / 2, 0.292], [0.05 + 0.04 * alea(g + i * 7), h, 0.02], v(i), "mat", sq.torse); }
  for (const [m, q] of [[sq.brasG, 1], [sq.brasD, 2]] as Array<[M4, number]>) { B(L, [0, 0.135, 0], [0.4, 0.03, 0.42], v(q), "mat", m); for (let i = 0; i < 2; i++) { const h = 0.16 + 0.22 * alea(g + i * 3 + q); B(L, [-0.1 + 0.2 * i, 0.13 - h / 2, 0.222], [0.06, h, 0.02], v(i + q), "mat", m); } }
  for (const m of [sq.piedG, sq.piedD]) B(L, [0.05, 0.035, 0.05], [0.24, 0.025, 0.3], v(4), "mat", m);
}
/** Dessine un corps entier en bronze ancien : même corps, matière et couleurs remplacées. */
export function coule(L: ListeO, a: ActeurM, T: number, o: { patine?: boolean; clair?: number } = {}): void {
  const X = liste(), { plus, ...nu } = a; personnage(X, nu as ActeurM, T);
  const g = a.p[0] * 3.1 + a.p[2], sq = a.sq as Sq;
  for (const k of ["b", "c", "s"] as const) X[k].forEach((q, i) => L[k].push({ ...q, c: VIEUX[Math.floor(alea(g + i * 1.3) * 3) % 3], k: BRONZE, nom: false }));
  for (const q of X.p) L.p.push({ ...q, rug: 0.42, metal: 0.35 });
  if (o.patine !== false) patine(L, sq, g);
  plus?.(L, sq, T);
}
/** Pour un acteur dessiné par la scène : remplace la matière des pièces qui viennent d'être posées (appelé depuis `plus`, en dernier). */
export function enBronze(L: ListeO, a: ActeurM, T: number): void {
  const X = liste(), nu = { ...a, plus: undefined } as ActeurM; personnage(X, nu, T);
  const g = 5.3, sq = a.sq as Sq;
  for (const k of ["b", "c", "s"] as const) { const n = X[k].length, d = L[k].length - n; for (let i = 0; i < n; i++) L[k][d + i] = { ...L[k][d + i], c: VIEUX[Math.floor(alea(g + i * 1.3) * 3) % 3], k: BRONZE, nom: false }; }
  const n = X.p.length, d = L.p.length - n; for (let i = 0; i < n; i++) L.p[d + i] = { ...L.p[d + i], rug: 0.42, metal: 0.35 };
  patine(L, sq, g);
}

// ------------------------------------------------------------------ L'horloge de rue à deux faces
const HY = 5.0, RC = 1.5;
export const CADRAN_Y = HY;
export function horloge(L: ListeO, p: V3): void {
  cy(L, [p[0], 0.2, p[2]], [0.95, 0.4, 0.95], "#3E3428", "pierre", undefined, null, undefined, "horloge"); cy(L, [p[0], 0.62, p[2]], [0.5, 0.46, 0.5], "#22464A", "metal", undefined, null, undefined, "horloge");
  cy(L, [p[0], 2.3, p[2]], [0.24, 3.6, 0.24], "#22464A", "metal", undefined, null, undefined, "horloge"); for (const y of [1.0, 3.2, 3.95]) Y(L, [p[0], y, p[2]], [0.4, 0.12, 0.4], "#C8963E", "metal");
  for (const s of [-1, 1]) { B(L, [p[0] + s * 0.36, 3.9, p[2]], [0.1, 0.66, 0.1], "#22464A", "metal", null, [0, 0, -s * 0.75]); }
  Y(L, [p[0], HY, p[2]], [RC + 0.28, 0.42, RC + 0.28], "#22464A", "metal", null, [PI / 2, 0, 0]); Y(L, [p[0], HY, p[2]], [RC + 0.1, 0.46, RC + 0.1], "#C8963E", "metal", null, [PI / 2, 0, 0]);
  B(L, [p[0], HY + 0.94, p[2]], [0.7, 0.16, 0.3], "#22464A", "metal"); S(L, [p[0], HY + 1.12, p[2]], [0.26, 0.26, 0.26], "#C8963E", "metal");
}
/** Cadran et aiguilles (deux faces) ; `on` = éclairé de l'intérieur 0..1. */
export function aiguilles(L: ListeO, p: V3, h: number, on: number, nuit: boolean): void {
  for (const s of [1, -1]) {
    const M = tr(null, [p[0], HY, p[2] + s * 0.235], [0, s > 0 ? 0 : PI, 0]);
    pq(L, [0, 0, 0.002], [RC, RC], texCadran(nuit), { M, alpha: true, rug: 0.5, brut: nuit ? mel(0.62, 1.1, on) : undefined });
    const a = (h / 12) * 2 * PI, b = (h % 1) * 2 * PI;
    B(L, [Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0.03], [0.075, 0.46, 0.022], "#2A1E30", "lisse", M, [0, 0, -a]); B(L, [Math.sin(b) * 0.27, Math.cos(b) * 0.27, 0.055], [0.05, 0.64, 0.022], "#2A1E30", "lisse", M, [0, 0, -b]); Y(L, [0, 0, 0.07], [0.12, 0.04, 0.12], "#C8963E", "metal", M, [PI / 2, 0, 0]);
  }
}
/** Montre à gousset ouverte (cadran vers +z local) ; chaînette ; `s` = position de la trotteuse (rad). */
export function gousset(L: ListeO, M: M4, s: number, vif: number): void {
  Y(L, [0, 0, 0], [0.34, 0.06, 0.34], "#E0AC4A", "metal", M, [PI / 2, 0, 0]); pq(L, [0, 0, 0.033], [0.29, 0.29], texMontre(), { M, alpha: true, brut: vif > 0 ? 0.6 + 0.4 * vif : undefined }); Y(L, [0, 0.2, 0], [0.07, 0.08, 0.05], "#E0AC4A", "metal", M);
  B(L, [0.03, 0.035, 0.045], [0.02, 0.09, 0.01], "#2A1E30", "lisse", M, [0, 0, -0.7]); B(L, [-0.045, 0.02, 0.05], [0.015, 0.12, 0.01], "#2A1E30", "lisse", M, [0, 0, 1.15]); B(L, [Math.sin(s) * 0.05, Math.cos(s) * 0.05, 0.056], [0.01, 0.12, 0.008], "#E0382E", "lisse", M, [0, 0, -s]);
}

// ------------------------------------------------------------------ La fontaine (trois vasques) et son eau
export function fontaine(L: ListeO, p: V3, k = 1): void {
  const Z = (y: number, d: number, h: number, c: string, f: Fam = "pierre", nom: string | false = "fontaine") => cy(L, [p[0], y, p[2]], [d * k, h, d * k], c, f, undefined, null, undefined, nom);
  Z(0.1, 5.0, 0.2, "#CDBFA4"); Z(0.42, 4.3, 0.64, "#DDD0B6"); Z(0.8, 4.55, 0.14, "#EFE6D2");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI + 0.13; B(L, [p[0] + Math.sin(a) * 2.16 * k, 0.45, p[2] + Math.cos(a) * 2.16 * k], [0.34, 0.42, 0.06], "#C2B396", "pierre", null, [0, a, 0]); }
  Z(1.25, 0.72, 1.6, "#DDD0B6"); Z(2.0, 2.3, 0.2, "#EFE6D2"); Z(1.86, 1.5, 0.16, "#CDBFA4"); Z(2.6, 0.44, 1.1, "#DDD0B6"); Z(3.1, 1.2, 0.16, "#EFE6D2"); Z(3.4, 0.24, 0.5, "#CDBFA4"); S(L, [p[0], 3.72, p[2]], [0.34, 0.4, 0.34], "#E0AC4A", "metal");
}
/** L'eau : `f` = force du jet, `or` = part dorée, `lampe` = lumière du bassin. Gouttes en paraboles, jamais un éclair. */
export function jets(L: ListeO, T: number, p: V3, f: number, or: number, lampe: number): void {
  const c = or > 0.5 ? "#FFD468" : "#EAF7FF", m: Fam = or > 0.5 || lampe > 0.55 ? "lum" : "lisse", lu = or > 0.5 ? 1.15 : 0.95;
  const nappe = or > 0.5 ? "#FFB93E" : lampe > 0.3 ? "#8FE0F0" : "#5FA8D0", fl: Fam = lampe > 0.25 ? "lum" : "lisse", lf = or > 0.5 ? 0.95 * mel(0.4, 1, lampe) : 0.75 * lampe + 0.1;
  Y(L, [p[0], 0.845, p[2]], [4.05, 0.03, 4.05], lampe < 0.25 && or < 0.5 ? "#4E92BC" : nappe, fl, null, undefined, lf); Y(L, [p[0], 2.085, p[2]], [2.08, 0.03, 2.08], lampe < 0.25 && or < 0.5 ? "#5FA8D0" : nappe, fl, null, undefined, lf); Y(L, [p[0], 3.165, p[2]], [1.05, 0.03, 1.05], lampe < 0.25 && or < 0.5 ? "#5FA8D0" : nappe, fl, null, undefined, lf);
  if (f < 0.02) return;
  const n = 14, g = 7.5;
  for (let i = 0; i < n; i++) { // couronne de jets
    const a = (i / n) * 2 * PI, vy = 2.5 + 2.6 * f, vh = 0.75 + 0.5 * f, d = vy / g + Math.sqrt((vy / g) ** 2 + (2 * 0.9) / g);
    for (let j = 0; j < 13; j++) { const u = (((T * 1.15 + j / 13 + i * 0.37) % 1) + 1) % 1 * d, y = 3.2 + vy * u - (g * u * u) / 2; const r = 0.42 + vh * u; if (y < 0.86) continue; const e = 0.055 + 0.045 * alea(i * 9 + j); S(L, [p[0] + Math.sin(a) * r, y, p[2] + Math.cos(a) * r], [e, e * 2.4, e], c, m, null, lu); }
  }
  for (let j = 0; j < 16; j++) { const d = 2 * (3.0 + 3.4 * f) / g, u = (((T * 1.3 + j / 16) % 1) + 1) % 1 * d, y = 3.75 + (3.0 + 3.4 * f) * u - (g * u * u) / 2, a = j * 2.4; S(L, [p[0] + Math.sin(a) * 0.16 * u, y, p[2] + Math.cos(a) * 0.16 * u], [0.1, 0.3, 0.1], c, m, null, lu); }
  for (let i = 0; i < 16; i++) { const u = ((T * 1.4 + i * 0.21) % 1 + 1) % 1, a = i * 0.8; Y(L, [p[0] + Math.sin(a) * 1.65, 0.868, p[2] + Math.cos(a) * 1.65], [0.5 * u, 0.012, 0.5 * u], "#FFFFFF", or > 0.5 ? "lum" : "lisse", null, undefined, 1.0 * (1 - u) + 0.2); }
}

// ------------------------------------------------------------------ Le ballon (« MALO + THÉO »), le gâteau, la lampe, la chaise pliante…
export const RB = 0.29;
/** Ballon de rayon RB posé en `p`, tourné de `r` ; la plaque des prénoms est du côté +z local. */
export function ballon(L: ListeO, p: V3, r: V3 = [0, 0, 0], M0: M4 | null = null, noms = true): void {
  const M = tr(M0, p, r); S(L, [0, 0, 0], [RB * 2, RB * 2, RB * 2], "#FFFFFF", "lisse", M);
  const D: V3[] = [[0, 1, 0], [0, -1, 0], [0.9, 0.35, -0.25], [-0.9, 0.35, -0.25], [0.55, -0.45, -0.7], [-0.55, -0.45, -0.7], [0, 0.45, -0.9]];
  for (const q of D) { const l = Math.hypot(...q), n: V3 = [q[0] / l, q[1] / l, q[2] / l]; S(L, [n[0] * RB * 0.86, n[1] * RB * 0.86, n[2] * RB * 0.86], [0.2, 0.2, 0.2], "#C8283C", "lisse", M); }
  if (noms) { S(L, [0, 0, 0.022], [RB * 1.98, RB * 1.98, RB * 1.98], "#FFFFFF", "lisse", M); pq(L, [0, 0, RB + 0.026], [0.36, 0.36], texAmis(), { M, alpha: true, rug: 0.4 }); }
}
/** Le gâteau au chocolat dans sa serviette ; `q` = 0 entier, −1 / +1 = la moitié gauche / droite. */
export function gateau(L: ListeO, M: M4, q: -1 | 0 | 1, serviette = true): void {
  if (serviette) { B(L, [0, 0.012, 0], [0.46, 0.024, 0.4], "#FFFFFF", "tissu", M, [0, 0.2, 0]); B(L, [0, 0.02, 0], [0.36, 0.024, 0.46], "#F2A0B4", "tissu", M, [0, 0.7, 0]); }
  const l = q ? 0.17 : 0.34, x = 0; B(L, [x, 0.1, 0], [l, 0.14, 0.26], "#6A3A1E", "beton", M); B(L, [x, 0.185, 0], [l + 0.02, 0.05, 0.28], "#F6C4D4", "lisse", M); for (let i = 0; i < (q ? 3 : 6); i++) S(L, [x - l / 2 + 0.03 + (i * (l - 0.06)) / (q ? 2 : 5), 0.215, 0.07 * (i % 2 ? 1 : -1)], [0.04, 0.04, 0.04], ["#FFD23A", "#5EC4F0", "#F0506A"][i % 3], "lisse", M);
  if (q) B(L, [-q * (l / 2 + 0.004), 0.095, 0], [0.012, 0.12, 0.24], "#8A5230", "beton", M);
}
export function lampe(L: ListeO, M: M4, on: number): void { Y(L, [0, 0, 0], [0.11, 0.34, 0.11], "#3FA0E8", "lisse", M, [PI / 2, 0, 0]); Y(L, [0, 0, 0.2], [0.18, 0.1, 0.18], "#FFD23A", "lisse", M, [PI / 2, 0, 0]); Y(L, [0, 0, 0.252], [0.15, 0.012, 0.15], "#FFF6D0", on > 0 ? "lum" : "lisse", M, [PI / 2, 0, 0], 1.1 * on + 0.1); }
/** Chaise pliante de camping (assise à HB). */
export function pliante(L: ListeO, M: M4, c: string): void {
  bx(L, [0, HB - 0.03, 0], [0.92, 0.06, 0.8], c, "tissu", undefined, M, undefined, "chaise pliante"); bx(L, [0, HB + 0.42, -0.42], [0.92, 0.52, 0.05], c, "tissu", [-0.14, 0, 0], M, undefined, "dossier");
  for (const s of [-1, 1]) { B(L, [s * 0.47, 0.22, 0], [0.05, 0.62, 0.05], "#C8CCD4", "metal", M, [0.85, 0, 0]); B(L, [s * 0.47, 0.22, 0], [0.05, 0.62, 0.05], "#C8CCD4", "metal", M, [-0.85, 0, 0]); B(L, [s * 0.47, HB + 0.32, -0.41], [0.05, 0.8, 0.05], "#C8CCD4", "metal", M, [-0.14, 0, 0]); }
}
/** Chaise pliante repliée, portée à la main. */
export function pliee(L: ListeO, M: M4, c: string): void { B(L, [0, -0.36, 0], [0.12, 0.8, 0.62], c, "tissu", M); for (const s of [-1, 1]) B(L, [0, -0.36, s * 0.33], [0.06, 0.92, 0.05], "#C8CCD4", "metal", M); }
export function thermos(L: ListeO, M: M4, c = "#2F8F7E"): void { Y(L, [0, 0, 0], [0.17, 0.4, 0.17], c, "lisse", M); Y(L, [0, 0.24, 0], [0.15, 0.1, 0.15], "#E8ECF0", "metal", M); }
export function gobelet(L: ListeO, M: M4): void { Y(L, [0, 0, 0], [0.13, 0.15, 0.13], "#FFFDF4", "lisse", M); Y(L, [0, 0.078, 0], [0.11, 0.008, 0.11], "#7A4A28", "lisse", M); }
export function journal(L: ListeO, M: M4): void { B(L, [0, 0, 0], [0.98, 0.7, 0.014], "#F4EFE2", "papier", M); pq(L, [0, 0, -0.012], [0.96, 0.68], texJournal(), { M, r: [0, PI, 0] }); pq(L, [0, 0, 0.012], [0.96, 0.68], texJournal(), { M }); }
export function lanterne(L: ListeO, M: M4): void { Y(L, [0, -0.02, 0], [0.24, 0.03, 0.24], "#5A3A22", "bois", M); Y(L, [0, -0.17, 0], [0.2, 0.28, 0.2], "#FFD070", "lum", M, undefined, 1.05); Y(L, [0, -0.33, 0], [0.24, 0.04, 0.24], "#5A3A22", "bois", M); }
/** Bouquet : `v` = force des couleurs ; tiges vers −y local, fleurs à l'origine. */
const FL = ["#F0506A", "#FFD23A", "#FF9A4A", "#C86AE0", "#FFFFFF", "#F2A0B4"];
export function bouquet(L: ListeO, M: M4, g = 0, e = 1): void { const K = tr(M, [0, 0, 0], undefined, e); Y(L, [0, -0.28, 0], [0.13, 0.34, 0.13], "#4E9A46", "mat", K); Y(L, [0, -0.2, 0], [0.24, 0.2, 0.24], "#FFF6E2", "papier", K); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i) * 1.25; S(L, [Math.sin(a) * r, 0.06 - 0.6 * r * r * 4 * 0.4 + 0.03 * alea(g + i), Math.cos(a) * r], [0.14, 0.13, 0.14], FL[Math.floor(alea(g + i * 3) * 6) % 6], "mat", K); if (i % 3 === 0) S(L, [Math.sin(a + 0.6) * (r + 0.05), -0.02, Math.cos(a + 0.6) * (r + 0.05)], [0.13, 0.06, 0.13], "#4E9A46", "mat", K); } }
export function socle(L: ListeO, p: V3, ry: number, vide: boolean, g: number): void {
  const M = tr(null, p, [0, ry, 0]); bx(L, [0, 0.05, 0], [1.5, 0.1, 1.3], "#B8AC96", "pierre", undefined, M, undefined, "socle"); bx(L, [0, 0.17, 0], [1.26, 0.15, 1.06], "#D8CDB8", "pierre", undefined, M, undefined, "socle"); B(L, [0, 0.165, 0.536], [0.5, 0.09, 0.02], "#C8963E", "metal", M);
  if (vide) bouquet(L, tr(M, [0.05, 0.5, 0.05], [0.35, g, 0.25]), g, 1.25);
}
export const H_SOCLE = 0.245;
/** Étoiles du pyjama et bottes jaunes de Lucie. */
export function signesLucie(L: ListeO, sq: Sq): void {
  const e = texEtoile(), f = texEtoile("#FFFFFF"), P = (M: M4, p: V3, s: number, k: number, r?: V3) => pq(L, p, [s, s], k ? f : e, { M, r, alpha: true, rug: 0.8 });
  for (const [x, y, k] of [[-0.3, 0.78, 0], [0.3, 0.34, 0], [-0.24, 0.3, 1], [-0.32, 0.54, 1], [0.33, 0.86, 1]] as Array<[number, number, number]>) P(sq.torse, [x, y, 0.287], 0.17, k);
  for (const [x, y, k] of [[-0.25, 0.75, 0], [0.2, 0.62, 1], [0.05, 0.32, 0], [-0.3, 0.28, 1], [0.32, 0.25, 0]] as Array<[number, number, number]>) P(sq.torse, [x, y, -0.27], 0.18, k, [0, PI, 0]);
  for (const [m, s] of [[sq.brasG, 1], [sq.brasD, -1]] as Array<[M4, number]>) { P(m, [0, -0.02, 0.227], 0.15, 0); P(m, [s * 0.217, -0.16, 0.03], 0.16, 1, [0, (s * PI) / 2, 0]); } for (const [m, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) { P(m, [0.05, -0.13, 0.213], 0.14, 1); P(m, [s * 0.207, -0.12, 0], 0.14, 0, [0, (s * PI) / 2, 0]); }
  for (const [m, s] of [[sq.jambeG, 1], [sq.jambeD, -1]] as Array<[M4, number]>) { P(m, [0.07 * s, -0.15, 0.222], 0.15, 0); P(m, [-0.08 * s, -0.36, 0.222], 0.13, 1); P(m, [s * 0.217, -0.2, 0], 0.15, 1, [0, (s * PI) / 2, 0]); }
  for (const m of [sq.genouG, sq.genouD]) { B(L, [0, -0.225, 0.005], [0.48, 0.28, 0.49], "#FFC926", "lisse", m); B(L, [0, -0.085, 0.005], [0.52, 0.06, 0.53], "#FFDD62", "lisse", m); }
  for (const m of [sq.piedG, sq.piedD]) { B(L, [0, -0.03, 0.03], [0.485, 0.15, 0.66], "#FFC926", "lisse", m); B(L, [0, -0.115, 0.05], [0.5, 0.05, 0.72], "#D8901A", "mat", m); }
}
void k01;
