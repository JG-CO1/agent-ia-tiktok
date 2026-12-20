/**
 * « Règle n°16 de la ville : chaque nuit, ta maison fait un pas vers la personne que tu aimes le plus » (maisons) — le monde : constantes et
 * géométrie PURES (aucun DOM, aucun tsx ; lues par l'histoire, les plans, le dessin et les sons).
 * Une petite ville ORIGINALE de collines, en HIVER (givre, neige légère sur les toits, arbres nus, guirlandes) — rien à voir avec le lac
 * d'automne du lot 30 ni l'avenue des arbres du lot 29 :
 *   - la GRAND-RUE (axe est-ouest, -5 < z < 5) bordée de maisons HAUTES et ÉTROITES aux couleurs vives (bleu canard, rouge brique,
 *     jaune moutarde, vert menthe…), pignons pointus sur la rue, cheminées qui fument ; la boulangerie, la poste, la pâtisserie ;
 *   - la PLACE au nord de la rue (la mairie au fond, le panneau « RÈGLE N°16 », la fontaine gelée, l'affiche « RÈGLE N°17 / DEMAIN ») ;
 *   - le petit CIMETIÈRE à l'ouest (mur bas, portail en fer forgé), la maison de monsieur Joseph plantée devant ;
 *   - à l'est, au bout de la ville, la LIGNE BLANCHE peinte en travers de la route et le panneau « FIN DE LA VILLE » ; au-delà, une LANDE
 *     grise et vide, une mare, et la CABANE de l'oncle Jo (fenêtre jaune, cheminée, vieux vélo rouge) ;
 *   - l'intérieur de la cabane (décor à part, loin à l'est).
 * Toutes les maisons ont des JAMBES rentrées dans leurs fondations ; la nuit, quatre grosses pattes de pierre et de bois en sortent.
 * +x = est, +z = sud, y = haut. Une maison est repérée par le CENTRE de sa base (cx, cz) et son lacet ry (ry = 0 : façade vers +z).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;
export const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ La rue
export const RUE = { x0: -70, x1: 104, z0: -5, z1: 5 };
/** Façades nord (vers +z) et sud (vers -z) de la grand-rue. */
export const FAC_N = -7.4;
export const FAC_S = 7.4;
/** Fin de la ville (dernières maisons) et LIGNE BLANCHE. */
export const FIN_VILLE = 46;
export const LIGNE_X = 62;
/** Panneau « FIN DE LA VILLE — AU-DELÀ, ON VOUS OUBLIE » (pied), tourné vers la ville (ouest), un peu vers le sud. */
export const PANNEAU_FIN: V3 = [LIGNE_X - 1.2, 0, 7.0];
export const RY_PANNEAU_FIN = -PI / 2 + 0.5;
export const H_PANNEAU = 2.3;

// ------------------------------------------------------------------ Maisons
export type Boutique = "boulangerie" | "poste" | "patisserie" | "mairie";
export type Maison = {
  id: string;
  cx: number;
  cz: number;
  ry: number;
  w: number;
  p: number;
  /** hauteur des murs (le pignon pointu monte de 0,85·w au-dessus) */
  h: number;
  mur: string;
  toit: string;
  porte: string;
  volet: string;
  /** cheminée : -1 aucune, sinon côté (0 gauche, 1 droite) */
  chem: number;
  boutique?: Boutique;
  /** décor lointain : peu de détails */
  loin?: boolean;
};
export const MURS = ["#1F7A86", "#B5442E", "#D9A42A", "#8FD3B6", "#E59AA4", "#9C8AC8", "#E07A3A", "#7AB4E0", "#EFE2C4", "#5C9A5A", "#C85A7A", "#E8C84A"];
export const TOITS = ["#3A3E4C", "#4A3A36", "#2E3A4A", "#5A4A44", "#34404A"];
export const PORTES = ["#F2C230", "#2E4A6A", "#7A2E2A", "#3A5A3A", "#F2F0EA", "#5A3A6A"];
export const VOLETS = ["#F4F2EC", "#2E4A6A", "#7A2E2A", "#3A5A3A", "#F2C230"];
const fac = (cote: "N" | "S", x: number, w: number, p: number) => ({ cx: x, cz: cote === "N" ? FAC_N - p / 2 : FAC_S + p / 2, ry: cote === "N" ? 0 : PI });
function m(id: string, cote: "N" | "S", x: number, w: number, h: number, g: number, o: Partial<Maison> = {}): Maison {
  const p = o.p ?? 6;
  return { id, ...fac(cote, x, w, p), w, p, h, mur: MURS[g % MURS.length], toit: TOITS[(g * 3) % TOITS.length], porte: PORTES[(g * 5) % PORTES.length], volet: VOLETS[(g * 7) % VOLETS.length], chem: g % 3 === 0 ? -1 : g % 2, ...o };
}

/** Maisons FIXES de la grand-rue (rangées nord et sud), de la place et du cimetière. */
export const MAISONS: Maison[] = (() => {
  const out: Maison[] = [];
  // rangée nord (façades vers le sud) : trouée par la place (-32..-10), la pâtisserie (x = 0) et le terrain vague (18..30)
  const nord: Array<[number, number, number]> = [[-64, 5.4, 9.5], [-58.2, 5.0, 8.5], [-52.6, 5.6, 10.2], [-46.8, 5.2, 9.0], [-41.2, 5.4, 10.6], [-35.6, 5.0, 8.8], [-7.0, 5.0, 9.6], [6.4, 5.2, 9.0], [12.0, 5.4, 10.4], [34.0, 5.2, 9.2], [39.8, 5.6, 10.0]];
  nord.forEach(([x, w, h], i) => out.push(m(`n${i}`, "N", x, w, h, i * 5 + 1)));
  out.push(m("patisserie", "N", 0.0, 6.0, 9.2, 4, { mur: "#F2A6B8", porte: "#F4F2EC", boutique: "patisserie" }));
  // rangée sud (façades vers le nord) ; la boulangerie a quitté sa place (x = -4) ; la maison du narrateur (x = 24) est à part
  const sud: Array<[number, number, number]> = [[-64, 5.2, 9.0], [-58.4, 5.6, 10.4], [-52.6, 5.2, 8.6], [-47.0, 5.4, 9.8], [-41.4, 5.0, 9.2], [-35.8, 5.6, 10.6], [-30.0, 5.2, 9.0], [-25.0, 4.8, 8.8], [3.4, 5.2, 9.4], [9.0, 5.6, 10.2], [14.8, 5.2, 8.8], [30.6, 5.4, 9.6], [36.4, 5.2, 10.4], [42.0, 5.0, 8.8]];
  sud.forEach(([x, w, h], i) => out.push(m(`s${i}`, "S", x, w, h, i * 7 + 2)));
  out.push(m("poste", "S", -19.6, 6.0, 9.6, 7, { mur: "#E8C84A", porte: "#2E4A6A", boutique: "poste", volet: "#2E4A6A" }));
  // la place : la mairie au fond (façade vers le sud), maisons à l'ouest (avec l'affiche) et à l'est
  out.push({ id: "mairie", cx: -21, cz: -31, ry: 0, w: 13, p: 8, h: 10.5, mur: "#EFE2C4", toit: "#3A3E4C", porte: "#5A3A2A", volet: "#2E4A6A", chem: -1, boutique: "mairie" });
  out.push(m("pO1", "N", 0, 5.4, 10.2, 3, { cx: -35.5, cz: -16.5, ry: PI / 2, mur: "#9C8AC8" }));
  out.push(m("pO2", "N", 0, 5.0, 9.0, 6, { cx: -35.5, cz: -22.2, ry: PI / 2, mur: "#5C9A5A" }));
  out.push(m("pE1", "N", 0, 5.2, 9.6, 8, { cx: -6.6, cz: -22.0, ry: -PI / 2, mur: "#E07A3A" }));
  // derrière (lointain) : deuxième rangée de toits qui ferme le décor
  for (let k = 0; k < 16; k++) {
    const x = -66 + k * 7.4 + al(k) * 2;
    if (x > -34 && x < -8) continue;
    // (la maison ln12, juste en face du narrateur de l'autre côté du terrain vague, est la VOISINE qui marche : dessinée à part)
    if (k !== 12) out.push(m(`ln${k}`, "N", x, 5.6, 11 + al(k * 3) * 3, k * 3 + 5, { cz: -22 - al(k * 7) * 3, loin: true }));
    out.push(m(`ls${k}`, "S", x + 2, 5.6, 10 + al(k * 5) * 3, k * 5 + 4, { cz: 22 + al(k * 2) * 3, ry: PI, loin: true }));
  }
  return out;
})();

/** Maisons MOBILES (dessinées à chaque image) : leurs repères fixes. */
export const BOUL0: V3 = [-4.0, 0, FAC_S + 3.0];
export const BOUL1: V3 = [-13.65, 0, FAC_S + 3.0];
export const MAIRE0: V3 = [-14.5, 0, -16.0];
/** La maison du maire plantée devant la vitrine de la pâtisserie (façade vers le nord, à 3 u de la vitrine). */
export const MAIRE1: V3 = [0.0, 0, FAC_N + 3.0 + 2.5];
export const JOSEPH: V3 = [-58.0, 0, -3.6];
/** Maison du narrateur : départ (rangée sud), mardi (terrain vague au nord), puis vers la ligne. */
export const NARR0: V3 = [24.0, 0, FAC_S + 3.0];
export const NARR1: V3 = [24.0, 0, -10.6];
export const NARR2: V3 = [42.0, 0, 0.0];
export const NARR3: V3 = [51.0, 0, 0.0];
export const NARR4: V3 = [82.0, 0, 2.2];
export const CABANE0: V3 = [97.0, 0, 2.2];
export const CABANE1: V3 = [91.5, 0, 2.2];
export const SPEC_NARR: Maison = { id: "narr", cx: 0, cz: 0, ry: PI, w: 5.4, p: 6, h: 8.6, mur: "#1F7A86", toit: "#3A3E4C", porte: "#F2C230", volet: "#F4F2EC", chem: 1 };
export const SPEC_BOUL: Maison = { id: "boul", cx: 0, cz: 0, ry: PI, w: 5.8, p: 6, h: 9.0, mur: "#B5442E", toit: "#3A3E4C", porte: "#F4F2EC", volet: "#F4F2EC", chem: 0, boutique: "boulangerie" };
export const SPEC_MAIRE: Maison = { id: "maire", cx: 0, cz: 0, ry: PI, w: 5.0, p: 5, h: 8.8, mur: "#8FD3B6", toit: "#2E3A4A", porte: "#7A2E2A", volet: "#7A2E2A", chem: 1 };
export const SPEC_JOSEPH: Maison = { id: "joseph", cx: 0, cz: 0, ry: -PI / 2, w: 4.6, p: 4.8, h: 6.6, mur: "#D9A42A", toit: "#4A3A36", porte: "#3A5A3A", volet: "#3A5A3A", chem: 0 };
/** Hauteur des jambes déployées (la base de la maison monte d'autant). */
/** La voisine (ex-ln12) : départ au fond du terrain vague, arrêt plus près de la rue. */
export const VOIS0: V3 = [-66 + 12 * 7.4 + al(12) * 2, 0, -22 - al(84) * 3];
export const VOIS1: V3 = [VOIS0[0], 0, -18.0];
export const H_JAMBE = 3.0;
/** Champ (degrés) réservé à la caméra de la MINIATURE (aucun plan ne l'utilise) : le monde y éteint l'ampoule de la mansarde
 *  et pose une lumière chaude sur le visage du narrateur. */
export const FOV_MINI = 48.5;
/** Hanches (repère de la maison : centre de la base, façade vers +z). */
export const hanches = (w: number, p: number): Array<[number, number]> => [
  [-(w / 2 - 0.8), p / 2 - 0.8],
  [w / 2 - 0.8, p / 2 - 0.8],
  [-(w / 2 - 0.8), -(p / 2 - 0.8)],
  [w / 2 - 0.8, -(p / 2 - 0.8)],
];

// ------------------------------------------------------------------ La place
export const PLACE = { x0: -32, x1: -10, z0: -27, z1: FAC_N };
/** Panneau « RÈGLE N°16 » (pied), face au sud (lisible depuis la rue). */
export const PANNEAU16: V3 = [-21.0, 0, -11.5];
export const FONTAINE: V3 = [-21.0, 0, -20.0];
/** Affiche « RÈGLE N°17 / DEMAIN » (centre) sur le panneau d'affichage en bois de la place, face au sud (vers la rue). */
export const AFFICHE17: V3 = [-16.5, 2.2, -12.0];
export const AFF_L = 2.4;
export const REVERBERES: V3[] = [[-30, 0, 5.8], [-12, 0, -6.0], [-2, 0, 5.8], [8, 0, -6.0], [18, 0, 5.8], [28, 0, -6.0], [38, 0, 5.8], [-44, 0, -6.0], [-56, 0, 5.8], [-27, 0, -13], [-15, 0, -24], [50, 0, -5.8]];
export const H_REV = 4.4;
/** Arbres nus de la place et de la rue. */
export const ARBRES: V3[] = [[-28.5, 0, -10.5], [-13.5, 0, -10.0], [-28.0, 0, -24.0], [-11.0, 0, -26.0], [21.0, 0, -14.0], [28.0, 0, -15.5], [-60.5, 0, 9.5], [48.5, 0, -9.0]];

// ------------------------------------------------------------------ Le cimetière (à l'ouest)
export const CIM = { x0: -86, x1: -67, z0: -14, z1: 8 };
/** Portail (milieu), dans le mur est du cimetière, vers l'est. */
export const PORTAIL: V3 = [-67.0, 0, -3.6];
export const TOMBE: V3 = [-72.0, 0, -6.6];

// ------------------------------------------------------------------ La lande, la mare, la cabane
export const MARE = { cx: 76, cz: 24, r: 8 };
/** Intérieur de la cabane (décor à part, très loin à l'est). */
export const INT = { cx: 300, cz: 0, w: 7.0, p: 6.0, h: 3.3 };
export const TABLE: V3 = [INT.cx - 0.4, 0, INT.cz - 0.2];
export const H_TABLE = 1.15;
export const FOYER: V3 = [INT.cx + 2.0, 0, INT.cz - INT.p / 2];

/** Normalise un vecteur. */
export const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** Lacet ry (vers +z quand 0) qui regarde de a vers b. */
export const vers2 = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
