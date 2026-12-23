/**
 * « Règle n°20 » (cava) — ce que les personnages portent et tiennent : doigts, gants de cuir (portés, étirés, arrachés, trop grands), main en
 * morceaux, casquette à l'envers, tee-shirt rayé, col montant, manche remontée, loupe, crêpe et poêle, agrafeuse, oreille recollée, veste du père. PUR.
 */
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { bande, morceaux } from "../atelier/fissures";
import { PI, pt, tr, type M4, type Sq, type V3 } from "../fleurs/poses";

export const CUIR = "#1B191E";
const F = false as const;
/** Quatre doigts en deux phalanges (repère du coude ; `s` = +1 main gauche). `pli` 0 = tendus, 1 = poing. `sans` = doigt manquant (0..3). */
export function doigts(L: ListeO, M: M4, s: number, peau: string, pli: number | number[] = 0.35, sans = -1): void {
  for (let i = 0; i < 4; i++) {
    if (i === sans) continue;
    const q = Array.isArray(pli) ? pli[i] : pli, A = tr(M, [0, -0.5, -0.113 + i * 0.08], [0, 0, -s * q * 0.8]);
    bx(L, [0, -0.055, 0], [0.16, 0.13, 0.071], peau, "peau", undefined, A, undefined, F);
    const B = tr(A, [0, -0.112, 0], [0, 0, -s * q * 1.1]);
    bx(L, [0, -0.04, 0], [0.145, 0.1, 0.066], nuance(peau, 0.985), "peau", undefined, B, undefined, F);
  }
}
/** Gant de cuir porté. `t` : taille (1 = juste) ; `etire` : il s'allonge quand on tire dessus (u) ; `pli` : doigts. */
export function gant(L: ListeO, M0: M4, s: number, o: { t?: number; pli?: number; etire?: number; c?: string; mou?: number } = {}): void {
  const t = o.t ?? 1, c = o.c ?? CUIR, c2 = nuance(c, 1.7), e = o.etire ?? 0, M = t === 1 ? M0 : tr(M0, [0, -0.36 * (1 - t), 0], [0, 0, 0], t);
  bx(L, [0, -0.43 - e * 0.4, 0.01], [0.43 - e * 0.1, 0.27 + e * 0.8, 0.44 - e * 0.1], c, "cuir", undefined, M, undefined, F);
  bx(L, [0, -0.255 - e * 0.05, 0], [0.5, 0.17, 0.5], c, "cuir", undefined, M, undefined, F);
  bx(L, [0, -0.17, 0], [0.525, 0.045, 0.525], c2, "cuir", undefined, M, undefined, F);
  bx(L, [0, -0.315 - e * 0.1, 0], [0.47, 0.05, 0.475], nuance(c, 0.6), "cuir", undefined, M, undefined, F);
  bx(L, [s * 0.235, -0.315 - e * 0.1, 0.05], [0.03, 0.085, 0.1], "#B8BEC8", "metal", undefined, M, undefined, F);
  for (let i = 0; i < 3; i++) bx(L, [s * 0.218, -0.45 - e * 0.4, -0.1 + i * 0.11], [0.02, 0.16, 0.022], c2, "cuir", undefined, M, undefined, F); // nervures du dos
  const pli = o.pli ?? 0.35, y0 = -0.55 - e * 0.8;
  for (let i = 0; i < 4; i++) {
    const A = tr(M, [0, y0, -0.15 + i * 0.107], [(o.mou ?? 0) * (i - 1.5) * 0.2, 0, -s * pli * 0.8]);
    bx(L, [0, -0.07 - e * 0.1, 0], [0.22, 0.17 + e * 0.2, 0.098], c, "cuir", undefined, A, undefined, F);
    const B = tr(A, [0, -0.145 - e * 0.2, 0], [0, 0, -s * pli * 1.1]);
    bx(L, [0, -0.05, 0], [0.205, 0.13, 0.093], nuance(c, 1.12), "cuir", undefined, B, undefined, F);
  }
  bx(L, [-s * 0.18, -0.42 - e * 0.4, 0.25], [0.16, 0.2, 0.15], c, "cuir", [0.35, 0, 0], M, undefined, F);
}
/** Main en tessons tenus par du scotch : la lumière passe entre les morceaux. `tombe` 0..1 : le bout d'un doigt lâche. */
export function mainMorceaux(L: ListeO, M0: M4, s: number, peau: string, o: { lum?: number; pli?: number; sansBout?: boolean; T?: number; ouvre?: number; /** torsion du poignet */ tw?: number } = {}): void {
  const lum = (o.lum ?? 2.2) * (0.86 + 0.14 * Math.sin((o.T ?? 0) * 4.6)), pli = o.pli ?? 0.12, por = nuance(peau, 1.03);
  const S2 = "#F4D08A", M = tr(M0, [0, 0, 0], [0, o.tw ?? -0.5, 0]); // ruban beige clair ; le poignet tourne : on voit la main de face, doigts en éventail
  morceaux(L, M, [0, -0.415, 0.005], [0.41, 0.24, 0.43], { c: por, n: [3, 2], jeu: 0.02, lum, g: 3, ouvre: o.ouvre });
  // pouce écarté, deux phalanges
  const P = tr(M, [-s * 0.04, -0.36, 0.225], [-0.95, 0, -s * 0.12]);
  bx(L, [0, -0.1, 0], [0.07, 0.2, 0.06], "#FFB83C", "lum", undefined, P, lum, F);
  morceaux(L, P, [0, -0.045, 0], [0.125, 0.12, 0.115], { c: por, n: [1, 1], jeu: 0.016, lum, g: 9 });
  morceaux(L, tr(P, [0, -0.125, 0], [0.3, 0, 0]), [0, -0.055, 0], [0.115, 0.11, 0.105], { c: por, n: [1, 1], jeu: 0.016, lum, g: 11 });
  // quatre doigts en éventail : un tesson par phalange, la lumière entre les phalanges
  for (let i = 0; i < 4; i++) {
    const A = tr(M, [0, -0.54, -0.16 + i * 0.108], [0.17 * (1.5 - i), 0, -s * pli * (0.8 + 0.15 * i)]), l = [0.92, 1.06, 1.12, 1.0][i];
    bx(L, [0, -0.09, 0], [0.09, 0.2 * l, 0.045], "#FFB83C", "lum", undefined, A, lum, F);
    morceaux(L, A, [0, -0.068 * l, 0], [0.125, 0.118 * l, 0.086], { c: por, n: [1, 1], jeu: 0.016, lum, g: 20 + i * 5, ouvre: o.ouvre });
    if (i === 1 && o.sansBout) continue;
    const B = tr(A, [0, -0.142 * l, 0], [0.05 * (i % 2 ? 1 : -1), 0, -s * pli * 1.1]);
    morceaux(L, B, [0, -0.06 * l, 0], [0.115, 0.112 * l, 0.08], { c: por, n: [1, 1], jeu: 0.016, lum, g: 40 + i * 5, ouvre: o.ouvre });
    if (i === 0 || i === 3) bande(L, A, [0, -0.13 * l, 0], [0.125, 0.1, 0.086], [-0.2, 0.006], [0.2, -0.008], 0.062, { c: S2, mat: true });
  }
  // deux vraies bandes de scotch : une en travers de la paume, une autour du poignet
  bande(L, M, [0, -0.415, 0.005], [0.41, 0.24, 0.43], [-0.64, 0.05], [0.64, 0.05], 0.085, { c: S2, mat: true, haut: 0.004 });
  bande(L, M, [0, -0.415, 0.005], [0.41, 0.24, 0.43], [-0.61, -0.085], [-0.23, 0.045], 0.075, { c: S2, mat: true, haut: 0.014 });
  bande(L, M0, [0, -0.27, 0], [0.41, 0.1, 0.41], [-0.8, -0.01], [0.8, 0.012], 0.08, { c: S2, mat: true, haut: 0.004 });
}
/** Bout de doigt en porcelaine (l'objet qui tombe). */
export function boutDoigt(L: ListeO, p: V3, r: V3, peau: string, e = 1, lum = 2.4): void {
  const M = tr(null, p, r, e);
  bx(L, [0, 0, 0], [0.15, 0.2, 0.078], peau, "lisse", undefined, M, undefined, F);
  bx(L, [0, 0.104, 0], [0.125, 0.012, 0.056], "#FFC050", "lum", undefined, M, lum, F);
  bx(L, [0.02, 0.118, 0.01], [0.05, 0.03, 0.03], peau, "lisse", [0.2, 0, 0.5], M, undefined, F);
}
/** Casquette à l'envers : calotte, visière dans le dos, sangle et épis devant. */
export function casquette(L: ListeO, H: M4, c = "#E8553A", poil = "#5A3418"): void {
  const B = (p: V3, s: V3, k: string, r?: V3, f: "tissu" | "mat" = "tissu") => bx(L, p, s, k, f, r, H, undefined, F);
  B([0, 0.92, -0.02], [0.95, 0.24, 0.95], c);
  B([0, 1.05, -0.02], [0.78, 0.08, 0.78], nuance(c, 1.06));
  B([0, 0.83, -0.66], [0.76, 0.06, 0.46], nuance(c, 0.78), [-0.16, 0, 0]);
  sp(L, [0, 1.1, -0.02], [0.11, 0.05, 0.11], nuance(c, 0.7), "mat", undefined, H);
  B([0, 0.9, 0.462], [0.5, 0.14, 0.035], poil, undefined, "mat");
  B([0, 0.815, 0.475], [0.58, 0.05, 0.03], nuance(c, 0.7));
  for (let i = 0; i < 5; i++) B([-0.2 + i * 0.1, 0.93 - 0.02 * (i % 2), 0.49], [0.1, 0.2, 0.08], i % 2 ? poil : nuance(poil, 1.25), [0.5, 0, (i - 2) * -0.16], "mat");
}
/** Tee-shirt rayé. */
export function rayures(L: ListeO, sq: Sq, c = "#2E66C4"): void {
  for (const y of [0.13, 0.34, 0.55, 0.76]) bx(L, [0, y, 0], [0.952, 0.1, 0.532], c, "tissu", undefined, sq.torse, undefined, F);
  for (const b of [sq.brasG, sq.brasD]) for (const y of [0.02, -0.18]) bx(L, [0, y, 0], [0.432, 0.09, 0.452], c, "tissu", undefined, b, undefined, F);
}
/** Col montant du sweat de Sami. `baisse` 0..1 : il glisse et découvre le cou. */
export function col(L: ListeO, sq: Sq, c: string, baisse = 0): void {
  bx(L, [0, 1.0 - 0.13 * baisse, 0.01], [0.68, 0.2, 0.6], c, "tissu", undefined, sq.torse, undefined, F);
  bx(L, [0, 1.09 - 0.13 * baisse, 0.01], [0.71, 0.05, 0.63], nuance(c, 0.8), "tissu", undefined, sq.torse, undefined, F);
}
/** Manche qui remonte : `k` 0 = au poignet, 1 = au coude (à dessiner sur un avant-bras NU, option `bras`). */
export function manche(L: ListeO, M: M4, c: string, c2: string, k: number): void {
  const h = 0.36 * (1 - k) + 0.09, n = k > 0.2 ? 3 : 1;
  bx(L, [0, 0.03 - h / 2, 0], [0.41, h, 0.42], c, "tissu", undefined, M, undefined, F);
  for (let i = 0; i < n; i++) bx(L, [0, 0.03 - h + 0.03 + i * 0.05, 0], [0.43 + 0.012 * i, 0.055, 0.44 + 0.012 * i], i % 2 ? c : c2, "tissu", undefined, M, undefined, F);
}
/** Loupe tenue : `M` = repère où le manche est en bas (axe y), verre face à ±z. */
export function loupe(L: ListeO, M: M4): void {
  cy(L, [0, 0, 0], [0.09, 0.42, 0.09], "#5A3420", "bois", undefined, M, undefined, F);
  cy(L, [0, 0.24, 0], [0.11, 0.08, 0.11], "#D8B44A", "metal", undefined, M, undefined, F);
  const R = 0.27, n = 16;
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI; tube(L, pt(M, [Math.sin(a) * R, 0.54 + Math.cos(a) * R, 0]), pt(M, [Math.sin(b) * R, 0.54 + Math.cos(b) * R, 0]), 0.055, "#D8B44A", "metal"); }
  cy(L, [0, 0.54, 0], [R * 1.9, 0.02, R * 1.9], "#CFEAF4", "verre", [PI / 2, 0, 0], M, undefined, F);
  bx(L, [-0.09, 0.64, 0.02], [0.12, 0.03, 0.01], "#FFFFFF", "lum", [0, 0, 0.7], M, 1.2, F);
}
export function poele(L: ListeO, M: M4): void {
  cy(L, [0, 0, 0.62], [0.78, 0.09, 0.78], "#2A2C32", "metal", undefined, M, undefined, F);
  cy(L, [0, 0.035, 0.62], [0.68, 0.05, 0.68], "#3A3C44", "lisse", undefined, M, undefined, F);
  bx(L, [0, 0.0, 0.06], [0.1, 0.07, 0.5], "#4A3020", "bois", undefined, M, undefined, F);
}
export function crepe(L: ListeO, p: V3, r: V3): void {
  cy(L, p, [0.62, 0.035, 0.62], "#E8B45A", "papier", r, null, undefined, F);
  const M = tr(null, p, r);
  for (let i = 0; i < 7; i++) cy(L, [0.2 * Math.sin(i * 2.4), 0, 0.2 * Math.cos(i * 2.4)], [0.12, 0.042, 0.1], "#B8742E", "papier", undefined, M, undefined, F);
}
/** Agrafeuse rouge ; `k` 0 = ouverte, 1 = serrée. Mâchoires vers +z. */
export function agrafeuse(L: ListeO, M: M4, k: number): void {
  bx(L, [0, -0.05, 0.12], [0.13, 0.06, 0.6], "#3A3E48", "metal", undefined, M, undefined, F);
  bx(L, [0, 0.05, 0.12], [0.15, 0.12, 0.58], "#D8283A", "lisse", [-0.3 * (1 - k), 0, 0], M, undefined, F);
  bx(L, [0, 0.0, 0.38], [0.11, 0.09, 0.09], "#C8CED8", "metal", [-0.3 * (1 - k), 0, 0], M, undefined, F);
}
/** Oreille de porcelaine recollée au scotch, côté +x. `chute` 0..1 : elle glisse puis pend ; dessous, le creux est plein de lumière. */
export function oreille(L: ListeO, H: M4, peau: string, chute: number, scotche: number, T: number): void {
  bx(L, [0.425, 0.4, -0.02], [0.085, 0.215, 0.185], "#FFC050", "lum", undefined, H, 1.5 + 0.6 * chute + 0.2 * Math.sin(T * 5), F);
  const M = tr(H, [0.47 + 0.05 * chute, 0.42 - 0.24 * chute, -0.02 + 0.03 * chute], [0, 0, -0.18 - 0.7 * chute + 0.05 * Math.sin(T * 9) * chute]);
  bx(L, [0, -0.02, 0], [0.09, 0.26, 0.2], peau, "lisse", undefined, M, undefined, F);
  bx(L, [0.045, -0.02, 0.01], [0.02, 0.15, 0.1], nuance(peau, 0.82), "peau", undefined, M, undefined, F);
  sp(L, [0.02, -0.17, 0.03], [0.07, 0.07, 0.07], "#F0C850", "metal", undefined, M);
  if (scotche > 0.02) { // deux bandes en croix, de la joue à l'arrière du crâne
    bande(L, H, [0.075, 0.4, 0], [0.87, 0.8, 0.8], [0.3, 0.13], [0.3 + 0.62 * scotche, 0.05], 0.1, { haut: 0.05 });
    if (scotche > 0.6) bande(L, H, [0.075, 0.4, 0], [0.87, 0.8, 0.8], [0.34, -0.1], [0.34 + 0.55 * (scotche - 0.6) * 2.5, 0.12], 0.09, { haut: 0.058 });
  }
}
/** Veste du père sur le dossier d'une chaise (repère de la chaise). `v` : la manche bouge à peine. */
export function vesteDuPere(L: ListeO, M: M4, v = 0, c = "#7A6540"): void {
  const B = (p: V3, s: V3, k: string, r?: V3, nom: string | false = false, f: "tissu" | "laine" | "mat" = "tissu") => bx(L, p, s, k, f, r, M, undefined, nom);
  B([0, 1.5, -0.46], [1.2, 0.17, 0.34], c, [-0.03, 0, 0]);
  for (const s of [-1, 1]) {
    B([s * 0.6, 1.44, -0.46], [0.3, 0.2, 0.36], c, [0, 0, -s * 0.38]);
    B([s * 0.31, 1.0, -0.3], [0.46, 0.92, 0.09], nuance(c, 1.04), [-0.05, 0, s * 0.03], "~veste");
    B([s * 0.72, 0.98 - 0.01 * s, -0.44], [0.27, 0.92, 0.29], nuance(c, 0.95), [0.03 + v, 0, s * (0.07 + v)], "~veste");
    B([s * (0.755 + v * 0.45), 0.55, -0.43], [0.285, 0.09, 0.305], nuance(c, 0.7), [0.03 + v, 0, s * (0.07 + v)]);
    B([s * 0.13, 1.3, -0.23], [0.17, 0.42, 0.05], nuance(c, 1.2), [-0.05, 0, s * 0.3]);
    B([s * 0.33, 0.78, -0.235], [0.27, 0.05, 0.05], nuance(c, 0.75), [-0.05, 0, 0]);
  }
  B([0, 1.02, -0.62], [1.08, 1.0, 0.09], nuance(c, 0.94), [0.03, 0, 0], "~veste");
  B([0, 1.61, -0.47], [0.5, 0.17, 0.3], nuance(c, 1.15), [-0.1, 0, 0]);
  B([0, 1.18, -0.33], [0.24, 0.5, 0.05], "#B8C4CE", undefined, false);
  for (let i = 0; i < 3; i++) sp(L, [0.06, 1.12 - i * 0.2, -0.245], [0.055, 0.055, 0.03], "#3A2A1A", "lisse", undefined, M);
  B([-0.33, 1.14, -0.24], [0.17, 0.12, 0.03], "#E8E0C8", [0, 0, 0.12], false, "mat"); // une lettre dans la poche
}
/** Glace qui fond. */
export function glace(L: ListeO, M: M4, fond: number): void {
  for (let i = 0; i < 4; i++) cy(L, [0, -0.02 - i * 0.06, 0], [0.19 - i * 0.04, 0.065, 0.19 - i * 0.04], "#D89A4A", "papier", undefined, M, undefined, F);
  sp(L, [0, 0.1, 0], [0.27, 0.24 - 0.05 * fond, 0.27], "#F8A8C0", "lisse", undefined, M);
  sp(L, [0.02, 0.25 - 0.06 * fond, 0], [0.22, 0.2, 0.22], "#FFF2D0", "lisse", undefined, M);
  for (let i = 0; i < 3; i++) bx(L, [0.09 * Math.sin(i * 2.1), -0.02 - 0.09 * fond - 0.02 * i, 0.1 * Math.cos(i * 2.1)], [0.035, 0.12 + 0.1 * fond, 0.035], "#F8A8C0", "lisse", undefined, M, undefined, F);
}
export { pq };
