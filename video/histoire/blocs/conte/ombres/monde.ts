/**
 * « Règle n°12 de la ville : chacun doit tenir son ombre en laisse » (ombres) — le monde : constantes et géométrie PURES (aucun DOM, aucun tsx ;
 * lues par l'histoire, les plans, le dessin et les sons). Une ville ORIGINALE de canaux, en briques ocre et rouges, toits pointus d'ardoise,
 * volets turquoise, quais pavés, réverbères à globe. Sol des quais et de la place en y = 0 ; eau du canal en y = -1,6. Avatars ≈ 2,8 u.
 *   - le CANAL, est-ouest (x de -150 à 2, |z| < 4,5), bordé de deux QUAIS pavés (4,5 < |z| < 12) et de rangées de maisons étroites
 *     (façades en z = ±12) ; il s'ouvre à l'est sur la PLACE (2 < x < 30, |z| < 12) et son CADRAN SOLAIRE géant ;
 *   - un PONT de briques plat à arche (x = -25) ; la MERCERIE à grande vitrine (quai nord, x = -42) ; la MAISON du narrateur
 *     (quai nord, x = -58 : porte turquoise, lanterne) ; le panneau « RÈGLE N°12 » sur la place, « RÈGLE N°13 / DEMAIN » sur le quai ;
 *   - la CHAMBRE du souvenir (décor à part, loin au sud : origine CH).
 * +x = est, +z = sud, y = haut. Le soleil se couche à l'ouest, au bout du canal : les ombres partent vers l'est.
 */
export type V3 = [number, number, number];
export const PI = Math.PI;

// ------------------------------------------------------------------ Canal, quais, place
export const EAU_Y = -1.6;
export const CANAL = { x0: -150, x1: 2, z: 4.5 };
export const QUAI = 12;
export const PLACE = { x0: 2, x1: 30, z: 12 };
/** Centre de la place : le cadran solaire géant. */
export const CADRAN: V3 = [17, 0, 0];
export const R_CADRAN = 3.3;
/** Pont plat à arche (x), largeur du tablier (selon x). */
export const PONT = { x: -25, l: 3.6 };

// ------------------------------------------------------------------ Les maisons
export type Maison = { cx: number; cz: number; ry: number; w: number; p: number; h: number; mur: number; toit: string; volet: string; detail: boolean; special?: "mercerie" | "famille" };
/** Briques (indices de texture) : rouge, ocre, rouge sombre, orangé, brun, terre cuite. */
export const MURS = ["#A9472E", "#C47A3E", "#8E3A28", "#C9663A", "#9A5236", "#B8603A"];
export const TOITS = ["#3C4450", "#465060", "#333A46", "#4E5866"];
export const VOLETS = ["#2FA8A0", "#3BB8B0", "#25908A", "#48C2B4"];
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Rangée de maisons : façade au point `place(u)` tournée selon `ry`, u de u0 à u1. */
function rangee(out: Maison[], u0: number, u1: number, place: (u: number) => [number, number], ry: number, graine: number, detail: boolean, hmin = 7.4): void {
  let u = u0;
  let n = 0;
  while (u < u1 - 2.5) {
    const w = Math.min(u1 - u, 4.6 + al(graine + n * 3.1) * 1.8);
    const [cx, cz] = place(u + w / 2);
    const g = graine + n;
    const h = hmin + Math.floor(al(g * 5.3 + 1) * 3) * 1.3;
    out.push({ cx, cz, ry, w: w - 0.06, p: 8, h, mur: (g * 5 + 3) % MURS.length, toit: TOITS[g % TOITS.length], volet: VOLETS[(g * 3 + 1) % VOLETS.length], detail });
    u += w;
    n++;
  }
}
export const MAISONS: Maison[] = (() => {
  const out: Maison[] = [];
  // quai nord (façades vers le sud) puis bord nord de la place ; quai sud (façades vers le nord) puis bord sud de la place
  rangee(out, -146, PLACE.x1, (u) => [u, -QUAI], 0, 11, true);
  rangee(out, -146, PLACE.x1, (u) => [-u + PLACE.x1 - 146, QUAI], PI, 53, true);
  // est de la place (façades vers l'ouest)
  rangee(out, -QUAI, QUAI, (u) => [PLACE.x1, u], -PI / 2, 91, true, 8.7);
  // bout du canal (façades vers l'est) : le soleil se couche derrière leurs toits
  rangee(out, -QUAI - 6, QUAI + 6, (u) => [CANAL.x0 - 0.5, -u], PI / 2, 131, false, 9.9);
  // la mercerie et la maison de la famille (quai nord)
  const iM = out.findIndex((m) => m.ry === 0 && Math.abs(m.cx + 42) < 3);
  if (iM >= 0) out[iM] = { ...out[iM], special: "mercerie", h: Math.max(out[iM].h, 8.7), mur: 1, w: Math.max(out[iM].w, 5.6) };
  const iF = out.findIndex((m) => m.ry === 0 && Math.abs(m.cx + 58) < 3);
  if (iF >= 0) out[iF] = { ...out[iF], special: "famille", mur: 0, volet: "#2FB8B0" };
  return out;
})();
export const MERCERIE = MAISONS.find((m) => m.special === "mercerie")!;
export const FAMILLE = MAISONS.find((m) => m.special === "famille")!;
/** Vitrine de la mercerie (centre de la vitre, monde) : 3,4 de large, du sol + 0,45 à 3,95. */
export const VITRINE = { x: MERCERIE.cx - 0.3, z: -QUAI + 0.12, y0: 0.45, y1: 3.95, l: 3.4 };
/** Porte turquoise de la famille (bas de la porte, monde) et lanterne (à sa droite vue du quai). */
export const PORTE: V3 = [FAMILLE.cx + 0.6, 0, -QUAI];
export const LANTERNE: V3 = [FAMILLE.cx + 1.75, 2.75, -QUAI + 0.55];

// ------------------------------------------------------------------ Mobilier
/** Réverbères à globe (x, z) : bord des quais, tour de la place. */
export const REVERBERES: Array<[number, number]> = (() => {
  const l: Array<[number, number]> = [];
  for (let x = -136; x <= -2; x += 12) {
    l.push([x + 3, -5.4]);
    l.push([x + 9, 5.4]);
  }
  for (const p of [[6, -9.4], [28, -9.4], [6, 9.4], [28, 9.4], [12, -9.4], [22, 9.4]] as Array<[number, number]>) l.push(p);
  return l;
})();
export const H_REV = 4.6;
/** Le lampadaire auquel s'accroche le vieux monsieur (scène 2) : quai nord. */
const revProche = (x0: number, nord: boolean): V3 => {
  const r = REVERBERES.filter(([x, z]) => (nord ? z < 0 : z > 0) && x < 2).sort((a, b) => Math.abs(a[0] - x0) - Math.abs(b[0] - x0))[0];
  return [r[0], 0, r[1]];
};
export const LAMPA_VIEUX: V3 = revProche(-13, true);
/** Le second lampadaire du gag (plus loin à l'est, une vieille dame). */
export const LAMPA_VIEILLE: V3 = revProche(-1, true);
/** Piquets à anneaux (pour attacher les ombres) le long des façades de la place et des quais. */
export const PIQUETS: Array<[number, number]> = (() => {
  const l: Array<[number, number]> = [];
  for (let x = -70; x <= 28; x += 4.2) {
    l.push([x, -10.6]);
    if (x > 3) l.push([x, 10.6]);
  }
  return l;
})();
/** Panneau « RÈGLE N°12 » (place, côté nord-ouest, tourné vers le sud-est) ; « RÈGLE N°13 / DEMAIN » (quai nord, tourné vers le canal). */
export const PANNEAU12: V3 = [8.2, 0, -6.2];
export const RY_PANNEAU12 = 0.55;
export const PANNEAU13: V3 = [-46.5, 0, -5.9];
export const RY_PANNEAU13 = 0.3;
/** Charrette de la fleuriste (place). */
export const CHARRETTE: V3 = [12.0, 0, -7.8];

// ------------------------------------------------------------------ La chambre du souvenir (décor à part)
/** Origine de la chambre (sol, centre) : loin au sud, à l'abri de la ville. Fenêtre au nord (mur du fond), le côté +z est ouvert (la caméra). */
export const CH: V3 = [0, 0, 260];
export const BERCEAU: V3 = [CH[0] - 0.6, 0, CH[2] - 1.0];
export const LAMPE_CH: V3 = [CH[0] - 0.6, 3.6, CH[2] - 1.0];

// ------------------------------------------------------------------ Repères de l'action
/** Le quai du soir (scène 3) : la mère et le fils marchent vers l'est. */
export const QUAI_SOIR = { x0: -16, x1: -8, z: -8.2 };
/** Le narrateur seul sur la place (scène 4). */
export const SEUL: V3 = [13.2, 0, 2.6];
