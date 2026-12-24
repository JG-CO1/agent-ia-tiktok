/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — les objets : épi, grain de beauté, cravate à pois, costume trop grand, téléphone, boutons, cadran, battants, lasso. PUR. */
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { squelette } from "../physique/mouvement";
import { PI, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { LENT, TAB, alea } from "./histoire";
import { NUM_L, texCadran, texFlou, texGros, texHaloChaud, texLentille, texNumeros, texPlume } from "./toile";

export const N = false as const;
export type Sq = ReturnType<typeof squelette>;
export const CUIVRE = "#D88A48", LAITON = "#F2C050", BLEU = "#2F55B8", BLEU2 = "#24439A", ROUGE = "#E02A3C", PEAU = "#E8B48C", POIL = "#33211A";
export const op = (x: number) => Math.round(borne(x) * 20) / 20;

/** L'épi de papa, à l'arrière du crâne : `k` 1 = tout droit (il joue), 0 = couché (il travaille). */
export function epi(L: ListeO, H: M4, k: number, T = 0): void {
  const a = mel(-1.45, -0.12, k) + 0.05 * k * Math.sin(T * 9);
  const R = tr(H, [0.06, 0.93, -0.2], [a, 0, 0.1]);
  bx(L, [0, 0.16, 0], [0.24, 0.36, 0.15], POIL, "mat", undefined, R, undefined, N); bx(L, [-0.02, 0.39, 0.02], [0.17, 0.26, 0.12], nuance(POIL, 1.3), "mat", [0.22, 0, 0.12], R, undefined, N);
  bx(L, [0.12, 0.24, 0], [0.11, 0.34, 0.11], nuance(POIL, 1.15), "mat", [0, 0, -0.42], R, undefined, N); bx(L, [-0.13, 0.22, 0], [0.1, 0.28, 0.1], POIL, "mat", [0, 0, 0.45], R, undefined, N);
}
/** Le grain de beauté : même joue, même place, à dix ans et à quarante-deux. `s` = −1 dans le miroir. */
export const grain = (L: ListeO, H: M4, s = 1): void => sp(L, [s * 0.265, 0.235, 0.405], [0.075, 0.075, 0.03], "#4A2418", "mat", undefined, H);
/** Cravate rouge à pois, tombante, du col vers le bas. `l` = longueur, `w` = largeur, `z` = avant du buste, `b` = balancement, `dev` = de travers. */
export function cravate(L: ListeO, T0: M4, l: number, w: number, z: number, b = 0, dev = 0): void {
  const R = tr(T0, [0, 0.93, z], [b, 0, dev]);
  bx(L, [0, 0.0, 0.03], [w * 1.05, w * 0.85, 0.09], nuance(ROUGE, 0.86), "tissu", undefined, R, undefined, N);
  const n = Math.max(2, Math.round(l / 0.32)), pas = l / n;
  for (let i = 0; i < n; i++) {
    const y = -w * 0.35 - pas * (i + 0.5), ww = w * mel(0.8, 1.25, i / (n - 1)), zz = 0.02 * Math.sin(i * 1.3 + b * 6);
    bx(L, [0, y, zz], [ww, pas + 0.03, 0.05], ROUGE, "tissu", undefined, R, undefined, N);
    for (let j = 0; j < 2; j++) sp(L, [(j ? 0.24 : -0.22) * ww, y + (j ? 0.24 : -0.2) * pas, zz + 0.027], [w * 0.26, w * 0.26, 0.018], "#FFFFFF", "mat", undefined, R);
  }
  bx(L, [0, -w * 0.35 - l, 0], [w * 0.88, w * 0.88, 0.048], ROUGE, "tissu", [0, 0, PI / 4], R, undefined, N);
}
/** Manche trop longue : la main disparaît, le tissu pend du poignet et bat (`f` = angle du battement, `l` = longueur qui pend). */
function manche(L: ListeO, C: M4, l: number, w: number, f: number, g: number): void {
  bx(L, [0, -0.2, 0], [w, 0.56, w], BLEU, "tissu", undefined, C, undefined, N);
  const p = pt(C, [0, -0.44, 0.02]), e = Math.hypot(C.elements[0], C.elements[1], C.elements[2]), cap = Math.atan2(C.elements[8], C.elements[10]);
  // le tissu qui pend tombe à la verticale (repère du monde), en trois morceaux qui ondulent
  let R = tr(null, p, [f, cap, 0.5 * f], e, "YXZ"); const n = 3, h = l / n;
  for (let i = 0; i < n; i++) { bx(L, [0, -h / 2, 0], [w * (1.02 + 0.03 * i), h + 0.05, w * (0.9 - 0.16 * i)], i % 2 ? BLEU : BLEU2, "tissu", undefined, R, undefined, N); if (i === n - 1) bx(L, [0, -h - 0.02, 0], [w * 1.1, 0.1, w * 0.62], "#F6F2E6", "tissu", undefined, R, undefined, N); R = tr(R, [0, -h, 0], [0.5 * f + 0.12 * Math.sin(g + i * 1.7), 0, 0.1 * Math.sin(g * 1.3 + i)]); }
}
export type OCostume = { /** 0 = à sa taille, 1 = immense */ g: number; T: number; /** battement des manches gauche, droite */ fg?: number; fd?: number; /** balancement de la cravate */ b?: number; /** sans veste (elle sert de luge) */ nu?: boolean; /** sans cravate (elle sert de lasso) */ sans?: boolean; assis?: boolean; /** gonfle en tombant */ souffle?: number; retrousse?: boolean };
/** Le costume de papa sur un petit : épaules immenses, manches qui traînent, cravate à pois jusqu'aux genoux, pantalon en accordéon, chaussures comme des barques. */
export function costume(L: ListeO, sq: Sq, o: OCostume): void {
  const g = o.g, T = o.T, B = (p: V3, s: V3, c: string, M: M4, r?: V3, k: "tissu" | "cuir" | "mat" = "tissu") => bx(L, p, s, c, k, r, M, undefined, N), sf = 1 + 0.12 * (o.souffle ?? 0);
  if (g < 0.03) { if (!o.sans) cravate(L, sq.torse, 0.62, 0.15, 0.3, o.b ?? 0); return; }
  if (!o.nu) {
    B([0, 0.4, 0], [mel(0.96, 1.2, g) * sf, 1.06, mel(0.54, 0.76, g) * sf], BLEU, sq.torse);
    for (const s of [-1, 1]) { B([s * mel(0.42, 0.6, g), 0.87, 0], [mel(0.3, 0.52, g), 0.24, mel(0.5, 0.68, g)], BLEU2, sq.torse, [0, 0, -s * 0.3 * g]); B([s * 0.21, 0.6, mel(0.29, 0.395, g) * sf], [0.2, 0.66, 0.05], nuance(BLEU, 1.28), sq.torse, [0, 0, -s * 0.24]); }
    B([0, 0.68, mel(0.27, 0.383, g) * sf], [0.36, 0.56, 0.03], "#F8F6EE", sq.torse);
    if (!o.assis) for (let i = 0; i < 2; i++) B([0.04 * Math.sin(T * 5 + i), -0.12 - 0.26 * i * g, 0.01], [mel(0.98, 1.26 + 0.06 * i, g) * sf, 0.3, mel(0.56, 0.8 + 0.05 * i, g) * sf], i ? BLEU2 : BLEU, sq.bassin);
    for (let i = 0; i < 2; i++) sp(L, [0.1, 0.24 - i * 0.24, mel(0.29, 0.4, g) * sf], [0.08, 0.08, 0.03], "#F2C050", "metal", undefined, sq.torse);
    if (!o.retrousse) { manche(L, sq.coudeG, 0.75 * g, mel(0.42, 0.56, g), o.fg ?? 0.06 * Math.sin(T * 4), T * 5); manche(L, sq.coudeD, 0.75 * g, mel(0.42, 0.56, g), o.fd ?? -0.06 * Math.sin(T * 4.3), T * 5 + 2); }
    else for (const c of [sq.coudeG, sq.coudeD]) { B([0, -0.14, 0], [0.52, 0.34, 0.52], BLEU, c); B([0, -0.3, 0], [0.58, 0.14, 0.58], "#F6F2E6", c); }
  }
  // pantalon en accordéon, chaussures d'adulte
  for (const [ge, pi, s] of [[sq.genouG, sq.piedG, 1], [sq.genouD, sq.piedD, -1]] as Array<[M4, M4, number]>) {
    for (let i = 0; i < 3; i++) B([0.015 * (i % 2 ? 1 : -1), 0.02 - i * 0.13, 0.01 * i], [0.46 + 0.05 * g * (1 + (i % 2)) + 0.03 * i, 0.15, 0.47 + 0.06 * g * (1 + (i % 2))], i % 2 ? BLEU2 : BLEU, ge, [0.08 * (i - 1), 0, 0.06 * (i % 2 ? 1 : -1)]);
    B([s * 0.02 * g, -0.125, 0.06 + 0.2 * g], [mel(0.48, 0.52, g), 0.07, mel(0.72, 1.22, g)], "#2A1810", pi, undefined, "mat"); B([s * 0.02 * g, -0.03, 0.02 + 0.12 * g], [mel(0.46, 0.5, g), 0.17, mel(0.6, 0.94, g)], "#8A4A24", pi, undefined, "cuir"); B([s * 0.02 * g, -0.055, 0.33 + 0.34 * g], [mel(0.44, 0.48, g), 0.12, 0.32], "#9C5A2C", pi, [0.12, 0, 0], "cuir");
    for (let i = 0; i < 3; i++) B([s * 0.02 * g, 0.062 - 0.01 * i, 0.12 + i * 0.12], [0.28, 0.03, 0.04], "#F6E8C8", pi, [0.1, 0, 0], "mat");
  }
  if (!o.sans) cravate(L, sq.torse, mel(0.62, 1.42, g), mel(0.15, 0.235, g), mel(0.3, 0.425, g) * sf, o.b ?? 0);
}

/** Téléphone sans marque : dalle sombre, écran flou (rien de lisible). `M` : origine au centre, écran vers +z. */
export function telephone(L: ListeO, M: M4, T: number, on = 1, e = 1): void {
  bx(L, [0, 0, 0], [0.34 * e, 0.62 * e, 0.06 * e], "#20242E", "lisse", undefined, M, undefined, N);
  if (on > 0.1) pq(L, [0, 0, 0.036 * e], [0.3 * e, 0.56 * e], texFlou(Math.floor(T * 5) % 4), { M, brut: 1.15, lum: 1 } as never); else bx(L, [0, 0, 0.026 * e], [0.3 * e, 0.56 * e, 0.02], "#0C1018", "lisse", undefined, M, undefined, N);
}

// ------------------------------------------------------------------ Le tableau de cent boutons
export const TABM = (): M4 => tr(null, TAB.c, [0, TAB.ry, 0]);
/** Centre du bouton `n` (1 à 100), dans le repère du tableau. */
export const bouton = (n: number): V3 => [(((n - 1) % 10) - 4.5) * TAB.px, TAB.y0 - (9 - Math.floor((n - 1) / 10)) * TAB.py, 0.13];
/** Les cent boutons ronds. `lum(n)` 0..1 = allumé ; `presse` = bouton enfoncé. */
export function boutons(L: ListeO, lum: (n: number) => number, presse = 0, k = 0): void {
  const M = TABM();
  for (let n = 1; n <= 100; n++) {
    const p = bouton(n), a = Math.round(borne(lum(n)) * 8) / 8; if (n === presse) p[2] -= 0.045 * k;
    cy(L, p, [0.178, 0.07, 0.178], a > 0.05 ? "#FF9A1C" : "#FFF0CC", a > 0.05 ? "lum" : "lisse", [PI / 2, 0, 0], M, 0.62 + 0.4 * a, N);
  }
  L.p.push({ m: tr(M, [0, TAB.y0 - 4.5 * TAB.py, 0.171], undefined, [NUM_L[0], NUM_L[1], 1]), tex: texNumeros(), alpha: true, brut: 0.9 });
  if (lum(10) > 0.4) { L.p.push({ m: tr(M, [bouton(10)[0], bouton(10)[1], 0.2], undefined, [0.95, 0.95, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: op(0.3 * lum(10)), brut: 1 }); L.p.push({ m: tr(M, [bouton(10)[0], bouton(10)[1], 0.206], undefined, [0.182, 0.182, 1]), tex: texGros(10, true), alpha: true, brut: 1.15 }); }
}
/** Lentille du palier (l'âge en grand) et cadran en demi-lune au-dessus de la porte. `dedans` : le cadran de la cabine, face au fond. */
export function lentille(L: ListeO, n: number, bat = 0): void {
  const e = 0.74 * (1 + 0.14 * bat); cy(L, [LENT[0], LENT[1], 0.06], [0.94, 0.12, 0.94], LAITON, "metal", [PI / 2, 0, 0], null, undefined, N);
  L.p.push({ m: tr(null, [LENT[0], LENT[1], 0.13], undefined, [e, e, 1]), tex: texLentille(n), alpha: true, brut: 1.05 + 0.2 * bat });
}
/** Cadran en demi-lune et son aiguille rouge. Palier : au-dessus de la porte ; cabine : au-dessus du tableau. */
export function aiguille(L: ListeO, k: number, p: V3 = [0, 4.36, 0.06], e = 1): void {
  const M = tr(null, p, undefined, e), a = PI / 2 - PI * borne(k, -0.02, 1.02);
  L.p.push({ m: tr(M, [0, 0.4, 0.02], undefined, [1.66, 0.93, 1]), tex: texCadran(), alpha: true, rug: 0.5 });
  bx(L, [0, 0.29, 0], [0.075, 0.6, 0.05], "#E0202E", "lisse", undefined, tr(M, [0, 0.04, 0.07], [0, 0, a]), undefined, N); cy(L, [0, 0.04, 0.08], [0.18, 0.07, 0.18], LAITON, "metal", [PI / 2, 0, 0], M, undefined, N);
}
/** Un battant de cuivre : cadre, losanges, verre ambré. `s` = −1 gauche, 1 droite ; `o` = ouverture 0..1. */
export function battant(L: ListeO, s: number, o: number): void {
  const w = 1.6, h = 3.62, x = s * (w / 2 + 1.56 * o), M = tr(null, [x, 0, -0.42]);
  bx(L, [0, 0.55, 0], [w - 0.02, 1.06, 0.1], "#8A4A26", "bois", undefined, M, undefined, "battant"); bx(L, [0, 0.55, 0], [w - 0.34, 0.74, 0.13], "#A8602F", "bois", undefined, M, undefined, N);
  for (const y of [1.12, h - 0.06]) bx(L, [0, y, 0], [w - 0.02, 0.13, 0.12], CUIVRE, "metal", undefined, M, undefined, N);
  for (const q of [-1, 1]) bx(L, [q * (w / 2 - 0.07), h / 2, 0], [0.12, h - 0.02, 0.12], CUIVRE, "metal", undefined, M, undefined, q === s ? N : "battant");
  bx(L, [0, 2.34, -0.02], [w - 0.2, 2.34, 0.05], "#FFD890", "lum", undefined, M, 0.62, N);
  for (let i = -2; i <= 2; i++) for (const q of [-1, 1]) { const y0 = 2.34 + i * 0.5; tube(L, pt(M, [-w / 2 + 0.12, borne(y0 - q * 0.62, 1.2, h - 0.12), 0.04]), pt(M, [w / 2 - 0.12, borne(y0 + q * 0.62, 1.2, h - 0.12), 0.04]), 0.05, CUIVRE, "metal"); }
}
/** Plume blanche. */
/** La plume restée dans l'épi de papa : pleine, elle se voit de partout. */
export function plumeTete(L: ListeO, p: V3, r: V3, e = 1): void { const M = tr(null, p, r, e); sp(L, [0, 0.06, 0], [0.17, 0.42, 0.05], "#FFFFFF", "sans", undefined, M); sp(L, [0.03, 0.2, 0], [0.12, 0.22, 0.045], "#F4F4FF", "sans", undefined, M); bx(L, [0, -0.2, 0], [0.03, 0.18, 0.03], "#F0E8D8", "sans", undefined, M, undefined, N); }
export function plume(L: ListeO, p: V3, r: V3, e = 1): void { pq(L, p, [0.2 * e, 0.45 * e], texPlume(), { r, alpha: true, brut: 0.95 }); }
/** Oreiller tenu à deux mains. */
export function oreiller(L: ListeO, M: M4, c: string): void { sp(L, [0, 0, 0], [1.05, 0.78, 0.46], c, "tissu", undefined, M); for (const s of [-1, 1]) for (const q of [-1, 1]) sp(L, [s * 0.44, q * 0.3, 0], [0.24, 0.22, 0.2], nuance(c, 0.95), "tissu", undefined, M); }
/** Boucle de lasso (la cravate) : anneau de `r` autour de `c`, incliné. */
export function anneau(L: ListeO, c: V3, r: number, t: number, incl: V3): void { const M = tr(null, c, incl), n = 12; let a = pt(M, [r, 0, 0]); for (let i = 1; i <= n; i++) { const q = (i / n) * 2 * PI, b = pt(M, [Math.cos(q) * r, 0.05 * Math.sin(q * 2 + t), Math.sin(q) * r]); tube(L, a, b, 0.13, i % 3 ? ROUGE : "#FFFFFF", "tissu"); a = b; } }
/** Main ouverte levée (paume vers +z de `M`, doigts vers +y) ; `s` = côté du pouce. */
export function paumeOuverte(L: ListeO, M: M4, s: number, c: string, e = 1): void {
  const B = (p: V3, t: V3, r?: V3) => bx(L, [p[0] * e, p[1] * e, p[2] * e], [t[0] * e, t[1] * e, t[2] * e], c, "peau", r, M, undefined, N);
  B([0, 0, 0], [0.38, 0.34, 0.15]); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.1, a = -(i - 1.5) * 0.11; B([x * 1.2, 0.27 - 0.03 * Math.abs(i - 1.4), 0], [0.086, 0.24, 0.12], [0, 0, a]); } B([s * 0.24, 0.04, 0], [0.1, 0.22, 0.12], [0, 0, -s * 0.75]);
}
void alea;
