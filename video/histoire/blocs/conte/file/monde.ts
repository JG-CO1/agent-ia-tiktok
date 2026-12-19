/**
 * « Le dernier de la file » (humour, lot 30 C) — constantes du monde TICKETVILLE. Fichier PUR (aucun DOM) : partagé par l'histoire, les
 * plans, le décor et les sons.
 *
 * Quatre LIEUX, très éloignés les uns des autres (aucune caméra d'un lieu ne voit les autres) ; `L(lieu, x, y, z)` = point local → monde :
 *  0. LA GRAND-RUE (dehors, grand soleil) : façades au NORD (z = NORD, tournées vers +z) jaune citron, rose bonbon, vert menthe, orange ;
 *     la BOULANGERIE au centre (x ∈ [-6 ; 6]) avec son comptoir de rue, la file sur le trottoir (vers l'ouest), un distributeur de tickets
 *     dorés ; la rue continue vers l'EST jusqu'à la SORTIE DE TICKETVILLE (arche, distributeur, file immense vers la campagne).
 *  1. LA MAIRIE (intérieur) : colonnes, damier de marbre, drapeau inventé, grande horloge, guichet « ÉTAT CIVIL » à l'est.
 *  2. L'HÔPITAL (intérieur) : salle d'attente, chaises orange en rang, écran « N° APPELÉ », croix verte, porte « CABINET 1 » à l'est.
 *  3. LE CENTRE ADMINISTRATIF (intérieur) : grand hall gris-bleu, guichets numérotés, files à cordons ; le GUICHET HUMAIN au centre.
 * Un personnage tourné de ry = 0 regarde vers +z (vers les caméras habituelles) ; +x est SA gauche.
 * Les files d'attente vont vers l'EST (le comptoir / le guichet / la porte) : le premier est à l'est, le dernier à l'ouest.
 */
export type V3 = [number, number, number];

export const ORIG: V3[] = [
  [0, 0, 0],
  [0, 0, -300],
  [300, 0, -300],
  [600, 0, -300],
];
/** Point local d'un lieu → monde. */
export const L = (lieu: number, x: number, y: number, z: number): V3 => [ORIG[lieu][0] + x, ORIG[lieu][1] + y, ORIG[lieu][2] + z];
/** Lieu d'un point du monde (le plus proche). */
export function lieuDe(p: V3): number {
  let best = 0;
  let dm = Infinity;
  ORIG.forEach((o, i) => {
    const d = Math.hypot(p[0] - o[0], p[2] - o[2]);
    // la rue est très longue vers l'est
    const dd = i === 0 ? Math.hypot(Math.max(0, Math.min(p[0], 150)) - p[0], p[2]) : d;
    if (dd < dm) {
      dm = dd;
      best = i;
    }
  });
  return best;
}

// ------------------------------------------------------------------ 0. LA GRAND-RUE
/** Nu des façades nord, bord du trottoir nord, axe de la chaussée, façades sud. */
export const NORD = -10;
export const TROTTOIR = -5.2;
export const SUD = 12;
/** Boulangerie (façade nord). */
export const BOUL = { x0: -6.5, x1: 6.5, h: 9, c: "#F9E04B", porte: -3.6 };
/** Le comptoir de rue de la boulangerie (centre, taille) ; la boulangère derrière, tournée vers la file (ouest), un peu vers nous. */
export const COMPTOIR = { p: [3.3, 0, -7.6] as V3, s: [1.0, 1.1, 2.2] as V3 };
export const BOULANGERE: V3 = [4.5, 0, -7.7];
/** Angle « triché » des gens qui font la queue vers l'est (tournés un peu vers la caméra). */
export const QRY = Math.PI / 2 - 0.38;
/** Place n° i de la file de la boulangerie (0 = au comptoir). */
export const QB = (i: number): [number, number] => [2.0 - 1.75 * i, -7.2];
/** Maisons de la rangée nord (hors boulangerie) : [x0, x1], hauteur, couleur. */
export const MAISONS_N: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -50, x1: -37, h: 9, c: "#7FD8B8" },
  { x0: -36, x1: -22, h: 11, c: "#F7A6C8" },
  { x0: -21, x1: -7.5, h: 10, c: "#9FD87A" },
  { x0: 7.5, x1: 20, h: 10.5, c: "#F59A4A" },
  { x0: 21, x1: 34, h: 9, c: "#F7A6C8" },
  { x0: 35, x1: 48, h: 11.5, c: "#7FC8F0" },
  { x0: 49, x1: 62, h: 9.5, c: "#F9E04B" },
  { x0: 63, x1: 76, h: 10, c: "#9FD87A" },
  { x0: 77, x1: 86, h: 8.5, c: "#F59A4A" },
];
export const MAISONS_S: Array<{ x0: number; x1: number; h: number; c: string }> = [
  { x0: -50, x1: -36, h: 10, c: "#F59A4A" },
  { x0: -35, x1: -20, h: 9, c: "#7FC8F0" },
  { x0: -19, x1: -5, h: 11, c: "#F9E04B" },
  { x0: -4, x1: 10, h: 9.5, c: "#F7A6C8" },
  { x0: 11, x1: 25, h: 10, c: "#7FD8B8" },
  { x0: 26, x1: 40, h: 9, c: "#C9A6F0" },
  { x0: 41, x1: 55, h: 11, c: "#F59A4A" },
  { x0: 56, x1: 70, h: 9.5, c: "#9FD87A" },
  { x0: 71, x1: 86, h: 10, c: "#F7A6C8" },
];
/** Distributeur de tickets dorés devant la boulangerie. */
export const DISTRIB_B: V3 = [-5.6, 0, -8.6];
/** Grande horloge de rue (le temps qui file : « trois heures ! »). */
export const HORLOGE_R: V3 = [-9.2, 0, -9.4];
/** Arbres en pot et réverbères de la rue (x, z). */
export const ARBRES_R: Array<[number, number]> = [[-27, -6.2], [16, -6.2], [41, -6.2], [-24, 8.2]];
export const LAMPES_R: Array<[number, number]> = [[-22, -5.8], [11, -5.8], [30, -5.8], [57, -5.8], [-8, 7.6]];

/** LA SORTIE DE TICKETVILLE : arche au-dessus de la route, file immense vers l'est. */
export const SORTIE_X = 96;
/** Place n° i de la file de la sortie (0 = sous l'arche). */
export const QS = (i: number): [number, number] => [94.5 - 1.55 * i, 0.4];
export const NB_SORTIE = 19;
/** Le distributeur de la sortie (et l'agente à côté). */
export const DISTRIB_S: V3 = [60.2, 0, -2.5];
export const AGENTE_S: V3 = [61.5, 0, -1.5];

// ------------------------------------------------------------------ 1. LA MAIRIE (local)
export const SALLE_M = { x0: -13, x1: 13, z0: -9, h: 9 };
/** Le guichet ÉTAT CIVIL (comptoir), l'agente derrière. */
export const GUICHET_M = { p: [6.2, 0, -4.4] as V3, s: [1.0, 1.2, 3.0] as V3 };
export const AGENTE_M: V3 = [7.4, 0, -4.6];
export const QM = (i: number): [number, number] => [4.9 - 1.75 * i, -4.1];

// ------------------------------------------------------------------ 2. L'HÔPITAL (local)
export const SALLE_H = { x0: -12, x1: 12, z0: -9, h: 8.5 };
/** Porte du CABINET 1 (mur est, centre z), l'infirmière à côté. */
export const PORTE_H = { x: 12, z: -4.6, l: 2.4, h: 3.8 };
export const INFIRMIERE: V3 = [9.9, 0, -6.4];
export const QH = (i: number): [number, number] => [7.0 - 1.75 * i, -4.3];
/** Chaises de la salle d'attente (x), le long du mur du fond. */
export const CHAISES_H = [-9, -7.6, -6.2, -4.8, -3.4, -2.0, -0.6, 0.8];
export const Z_CHAISES = -7.7;
/** Fenêtre ouest par laquelle entrent les quarante cousins. */
export const FENETRE_H = { x: -12, y: 4.6, z: -6.4 };

// ------------------------------------------------------------------ 3. LE CENTRE ADMINISTRATIF (local)
export const SALLE_C = { x0: -16, x1: 16, z0: -11, h: 10 };
/** Bernard devient le GUICHET HUMAIN ici (pieds), tourné vers +z. */
export const GUICHET_C: V3 = [0, 0, -5.2];
/** La directrice (à côté, à l'est) et son bureau. */
export const DIRECTRICE: V3 = [3.1, 0, -5.6];
export const BUREAU_D: V3 = [4.4, 0, -6.6];
/** Place n° i de la file devant le guichet humain (tournée vers -z). */
export const QC = (i: number): [number, number] => [0.15 * Math.sin(i * 1.7), -3.25 + 1.6 * i];
