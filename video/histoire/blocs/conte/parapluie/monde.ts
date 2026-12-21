/**
 * « Règle n°17 de la ville : personne n'a le droit de tenir son propre parapluie » (parapluie) — le monde : constantes et géométrie PURES
 * (aucun DOM, aucun tsx ; lues par l'histoire, les plans, le dessin et les sons).
 * Une petite VILLE PLUVIEUSE originale, très différente des maisons d'hiver du lot 31 et de la ville des mèches du lot 30 :
 *   - la RUE DES GOUTTIÈRES (axe est-ouest, chaussée pavée -4,2 < z < 4,2, trottoirs surélevés jusqu'aux façades à z = ±7,4) : façades
 *     ÉTROITES à toits plats et corniches (bleu canard, ocre, rouge brique, crème, sauge, ardoise), auvents RAYÉS, gouttières qui débordent,
 *     flaques qui reflètent les lumières, lampadaires ; la BOULANGERIE et la FLEURISTE (seaux de fleurs) au nord ; la maison du NUMÉRO 8 au
 *     sud ; l'ARRÊT DE BUS ; le panneau « RÈGLE N°17 : ON NE TIENT JAMAIS SON PROPRE PARAPLUIE » ; le panneau d'affichage « RÈGLE N°18 » ;
 *   - à l'est, au bout de la rue, la COUR DE L'ÉCOLE (bâtiment au fond, PRÉAU au nord, murets).
 * +x = est, +z = sud, y = haut. Une façade est repérée par le CENTRE de sa base (cx, cz) et son lacet ry (0 : façade vers +z).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ La rue
export const RUE = { x0: -60, x1: 30, z0: -4.2, z1: 4.2 };
export const FAC_N = -7.4;
export const FAC_S = 7.4;
/** Hauteur des trottoirs. */
export const H_TROT = 0.18;

export type Boutique = "boulangerie" | "fleuriste" | "huit" | "ecole";
export type Facade = { id: string; cx: number; cz: number; ry: number; w: number; p: number; h: number; mur: string; corniche: string; volet: string; porte: string; auvent?: [string, string]; boutique?: Boutique; loin?: boolean };
export const MURS = ["#1F6E7A", "#D49A3A", "#A8432E", "#E8DCC0", "#7FA58A", "#4E6A8E", "#C8A23A", "#B86A5A", "#2E5A6A", "#E2B07A"];
const VOLETS = ["#F2EEE4", "#2E3A4A", "#6A2E2A", "#2E5A4A", "#E8C04A"];
const PORTES = ["#2E3A4A", "#6A2E2A", "#E8C04A", "#2E5A4A", "#F2EEE4", "#4A2E5A"];
const AUVENTS: Array<[string, string]> = [["#C8303A", "#F4F0E6"], ["#2E6A8A", "#F4F0E6"], ["#E8A030", "#F4F0E6"], ["#3A7A4A", "#F4F0E6"]];
function f(id: string, cote: "N" | "S", x: number, w: number, h: number, g: number, o: Partial<Facade> = {}): Facade {
  const p = o.p ?? 6;
  return { id, cx: x, cz: cote === "N" ? FAC_N - p / 2 : FAC_S + p / 2, ry: cote === "N" ? 0 : PI, w, p, h, mur: MURS[g % MURS.length], corniche: "#F2EEE4", volet: VOLETS[(g * 3) % VOLETS.length], porte: PORTES[(g * 5) % PORTES.length], auvent: al(g * 2.3 + 0.4) > 0.55 ? AUVENTS[g % AUVENTS.length] : undefined, ...o };
}
/** Façades fixes : rangées nord et sud de la rue, deuxième rang lointain, école. */
export const FACADES: Facade[] = (() => {
  const out: Facade[] = [];
  // rangée nord (façades vers le sud) : de l'ouest vers l'est, boulangerie (x ≈ -13,2) et fleuriste (x ≈ -7,3) ; le numéro 8 au sud (x ≈ 3,3)
  const nord: Array<[number, number]> = [[5.2, 8.6], [4.8, 9.8], [5.6, 8.2], [5.0, 10.4], [5.4, 9.0], [4.8, 8.4], [5.6, 10.0], [5.0, 9.2], [6.0, 9.4], [5.8, 8.8], [5.2, 10.2], [5.4, 8.6], [5.0, 9.6], [5.6, 8.8], [5.2, 10.0], [5.4, 9.2]];
  let x = -58;
  nord.forEach(([w, h], i) => {
    const cx = x + w / 2;
    x += w + 0.05;
    const id = `n${i}`;
    if (i === 8) out.push(f(id, "N", cx, w, h, i, { mur: "#E8C890", boutique: "boulangerie", auvent: ["#B5442E", "#F4F0E6"], porte: "#6A2E2A" }));
    else if (i === 9) out.push(f(id, "N", cx, w, h, i, { mur: "#7FA58A", boutique: "fleuriste", auvent: ["#3A7A4A", "#F4F0E6"], porte: "#F2EEE4" }));
    else out.push(f(id, "N", cx, w, h, i * 3 + 1));
  });
  const sud: Array<[number, number]> = [[5.4, 9.4], [5.0, 8.4], [5.6, 10.2], [5.2, 9.0], [5.4, 8.6], [4.8, 9.8], [5.6, 8.8], [5.2, 10.4], [5.0, 9.0], [5.6, 9.6], [5.4, 8.8], [5.0, 10.0], [5.8, 9.2], [5.2, 8.6], [5.4, 9.8], [5.0, 9.0]];
  x = -58;
  sud.forEach(([w, h], i) => {
    const cx = x + w / 2;
    x += w + 0.05;
    const id = `s${i}`;
    if (i === 11) out.push(f(id, "S", cx, w, h, i, { mur: "#1F6E7A", boutique: "huit", porte: "#E8C04A", auvent: undefined }));
    else out.push(f(id, "S", cx, w, h, i * 5 + 2));
  });
  // deuxième rang (lointain) : des toits qui ferment le décor
  for (let k = 0; k < 15; k++) {
    const xx = -58 + k * 6.0 + al(k) * 1.5;
    out.push(f(`ln${k}`, "N", xx, 5.8, 12 + al(k * 3) * 4, k * 7 + 3, { cz: -19 - al(k * 5) * 2, loin: true }));
    out.push(f(`ls${k}`, "S", xx + 2.5, 5.8, 11 + al(k * 9) * 4, k * 3 + 5, { cz: 19 + al(k * 2) * 2, ry: PI, loin: true }));
  }
  // la façade qui ferme la rue à l'ouest
  out.push(f("ouest", "N", 0, 9, 11, 6, { cx: -61.5, cz: 0, ry: PI / 2, p: 5 }));
  return out;
})();
const trouve = (id: string) => FACADES.find((q) => q.id === id)!;
export const BOULANGERIE = trouve("n8");
export const FLEURISTE = trouve("n9");
export const HUIT = trouve("s11");

// ------------------------------------------------------------------ Mobilier de la rue
export const H_LAMP = 4.3;
/** Lampadaires (pied), sur les trottoirs, alternés nord / sud. */
export const LAMPADAIRES: V3[] = [-52, -42, -32, -22, -12, -2, 8, 18].map((x, i) => [x, 0, i % 2 ? -5.2 : 5.2] as V3);
/** Panneau « RÈGLE N°17 » (pied central), sur le trottoir nord, face au sud (lisible depuis la rue). */
export const PANNEAU17: V3 = [-27.0, 0, -5.6];
export const H_P17 = 2.0;
export const L_P17 = 2.6;
/** Panneau d'affichage « RÈGLE N°18 / DEMAIN » (pied), trottoir nord, face au sud. */
export const AFFICHE18: V3 = [12.6, 0, -5.7];
export const L_A18 = 1.9;
/** Arrêt de bus (abri), trottoir sud, face au nord. */
export const ARRET: V3 = [-27.5, 0, 6.3];

// ------------------------------------------------------------------ L'école (au bout de la rue, à l'est)
export const COUR = { x0: 30, x1: 54, z0: -12, z1: 12 };
export const ECOLE: Facade = { id: "ecole", cx: 58, cz: 0, ry: -PI / 2, w: 20, p: 8, h: 9.5, mur: "#E2B07A", corniche: "#F2EEE4", volet: "#2E5A6A", porte: "#2E5A6A", boutique: "ecole" };
export const PREAU = { x0: 33, x1: 51, z0: -12, z1: -6.6, h: 3.5 };
/** Porte de l'école (dans la façade ouest du bâtiment). */
export const PORTE_ECOLE: V3 = [ECOLE.cx - ECOLE.p / 2, 0, 0];

// ------------------------------------------------------------------ Repères de l'histoire
/** S3 : Lila marche vers l'ouest devant la boulangerie et la fleuriste. */
export const LILA3_A: V3 = [3.5, 0, 1.6];
export const LILA3_B: V3 = [-9.0, 0, 1.6];
/** S5–S7 : le soir de tempête, Lila marche vers l'est et s'arrête ici (entre deux lampadaires). */
export const LILA5_A: V3 = [-31.0, 0, 0.9];
export const STOP: V3 = [-16.6, 0, 0.9];
/** Distance (en x) entre Lila et Noé qui marche derrière elle. */
export const RECUL_NOE = 1.25;

/** Champ (degrés) réservé à la caméra de la MINIATURE (aucun plan ne l'utilise). */
export const FOV_MINI = 47.5;

export const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
export const vers2 = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
