/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — géographie du monde. Fichier PUR (aucun DOM) : constantes, relief, hauteur de la mer.
 *
 * Repère : la MER est vers −z (le soleil se couche au-dessus, un peu vers −x) ; le rivage suit l'axe x en z ≈ 0 ; la PLAGE monte doucement jusqu'au mur
 * de la PROMENADE (z = 21) ; la promenade (planches, réverbères, kiosque à glaces, panneau) court de z = 21 à 28,5 à y = 2,4 ; la rangée de MAISONS
 * commence à z = 30 ; une rue s'ouvre en x ∈ [−3, 3] et monte vers la DUNE, derrière la ville, avec la vieille CABANE à son sommet (z ≈ 64).
 * Les ROCHERS noirs ferment la plage à l'ouest (x ≈ −44) ; les CABANES rayées sont alignées sur le sable (z = 15, x de 3 à 41).
 * Habitants « face à la mer » = ry = π (leur +z local regarde vers −z).
 */
export type V3 = [number, number, number];

export const PENTE = 0.05;
export const Z_MUR = 21;
export const Y_PROM = 2.4;
export const Z_PROM1 = 28.5;
export const Z_FACADE = 30;
export const Z_FOND = 38;
export const RUE = { x0: -3.2, x1: 3.2, z1: 40 };
export const ESCALIER = { x0: 29.6, x1: 32.8, z0: 16.4, z1: 21, n: 7 };
export const KIOSQUE: V3 = [22, Y_PROM, 25.5];
export const PANNEAU: V3 = [-6.5, Y_PROM, 22.2];
export const CABANES = { z: 15, x0: 3.5, pas: 3.4, n: 12 };
/** Place du narrateur au bord de l'eau (S1–S4) et sur la promenade (S5–S8). */
export const BORD: V3 = [17, PENTE * 3.2, 3.2];
export const PROM: V3 = [0, Y_PROM, 24.2];
/** La mère sur les rochers noirs (pieds), l'assise est 0,55 plus haut. */
export const ROCHER_MERE: V3 = [-44, 1.75, -3.2];
export const ASSISE_MERE = 0.55;

const lisse = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};
const ss = (a: number, b: number, x: number) => lisse((x - a) / (b - a));
export const ySable = (z: number) => PENTE * z;

/** Relief de la dune (derrière la ville), en tout point. */
export function yDune(x: number, z: number): number {
  const monte = ss(39, 66, z);
  const lat = 1 - 0.45 * ss(22, 85, Math.abs(x));
  const ond = 0.7 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.07) * monte;
  const redescend = -0.08 * Math.max(0, z - 70);
  return Y_PROM + 15.5 * monte * lat + ond + redescend;
}
/** La cabane au sommet de la dune (centre du plancher), tournée vers la mer. */
export const CABANE: V3 = [0, yDune(0, 64) + 0.25, 64];
export const CAB = { l: 4.2, p: 3.4, h: 2.9, fen: { x: -0.85, y: 1.35, l: 1.5, h: 1.25 }, porte: { x: 1.15, l: 1.0, h: 2.2 } };
/** Front de la cabane (côté mer). */
export const Z_CAB_AV = CABANE[2] - CAB.p / 2;

/** Hauteur du sol (sable, marches, promenade, rue, dune) en (x, z). */
export function sol(x: number, z: number): number {
  if (z < ESCALIER.z0 || (z < Z_MUR && (x < ESCALIER.x0 || x > ESCALIER.x1))) return ySable(z);
  if (z < Z_MUR) {
    const pasZ = (ESCALIER.z1 - ESCALIER.z0) / ESCALIER.n;
    const i = Math.min(ESCALIER.n, Math.floor((z - ESCALIER.z0) / pasZ) + 1);
    return ySable(ESCALIER.z0) + ((Y_PROM - ySable(ESCALIER.z0)) * i) / ESCALIER.n;
  }
  if (z < Z_PROM1 + 1.5) return Y_PROM;
  if (z < RUE.z1 && x > RUE.x0 && x < RUE.x1) return Math.max(Y_PROM, yDune(x, z));
  return Math.max(Y_PROM, yDune(x, z));
}

// ================================================================== La mer
/** État de la mer à un instant : temps propre (figé quand les vagues s'arrêtent), houle, tempête, vagues géantes suspendues. */
export type EtatMer = {
  /** temps de la mer (s) : arrêté pendant que les vagues sont suspendues */
  tm: number;
  /** amplitude de la houle et des rouleaux (1 = fin d'après-midi) */
  amp: number;
  /** 0 calme → 1 tempête */
  tempete: number;
  /** hauteur relative des vagues suspendues (0..1) et avancée de leur crête (0 au large → 1 au bord) */
  geant: number;
  zg: number;
};
export const MER_CALME: EtatMer = { tm: 0, amp: 1, tempete: 0, geant: 0, zg: 0 };
/** Vagues géantes : crête au large → crête au bord, hauteur max, phase latérale. */
export const GEANTES: Array<{ z0: number; z1: number; h: number; ph: number }> = [
  { z0: -34, z1: -7, h: 7.2, ph: 0 },
  { z0: -54, z1: -22, h: 4.6, ph: 2.1 },
  { z0: -74, z1: -38, h: 3.2, ph: 4.0 },
];
const P_ROULEAU = 4.6;
export type Hm = { h: number; ecume: number };
/** Hauteur de l'eau en (x, z) et quantité d'écume (0..1). */
export function hMer(x: number, z: number, s: EtatMer): Hm {
  const t = s.tm;
  const large = ss(-1, -32, z);
  let h = 0;
  // houle (vers la côte, +z)
  const a = s.amp * (0.35 + 0.65 * large);
  h += a * (0.1 * Math.sin(0.33 * (z + 0.18 * x) - 1.75 * t) + 0.06 * Math.sin(0.58 * (z - 0.32 * x) - 2.35 * t + 1.1) + 0.03 * Math.sin(1.15 * (z + 0.55 * x) - 3.3 * t + 2.3) + 0.014 * Math.sin(2.1 * (x * 0.9 + z * 0.4) - 4.4 * t));
  // rouleaux qui déferlent près du bord (deux trains décalés)
  let ecume = 0;
  if (s.tempete < 0.99) {
    for (let j = 0; j < 2; j++) {
      const u = (((t + j * P_ROULEAU * 0.5) / P_ROULEAU) % 1 + 1) % 1;
      const zc = -26 + 27.5 * u + 1.1 * Math.sin(0.055 * x + j * 2.4) + 0.6 * Math.sin(0.13 * x + j);
      const hb = 0.4 * s.amp * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.8) * (1 - s.tempete);
      const dz = z - zc;
      const w = dz > 0 ? 0.8 : 2.4;
      const pr = hb * Math.exp(-(dz / w) * (dz / w));
      h += pr;
      if (u > 0.5) ecume = Math.max(ecume, Math.min(1, (pr / Math.max(0.05, hb)) * (u - 0.5) * 3.2));
    }
  }
  // tempête : longues lames creuses
  if (s.tempete > 0.01) {
    const k = s.tempete;
    const l = 1.3 * Math.sin(0.12 * (z + 0.3 * x) - 1.05 * t) + 0.7 * Math.sin(0.21 * (z - 0.5 * x) - 1.4 * t + 1) + 0.35 * Math.sin(0.47 * (z + 0.8 * x) - 2.1 * t + 2.4);
    const crete = Math.max(0, l - 1.2);
    h += k * (l + 0.6 * crete * crete) * (0.3 + 0.7 * large);
    ecume = Math.max(ecume, k * Math.min(1, crete * 0.9));
  }
  // vagues géantes suspendues
  if (s.geant > 0.001) {
    for (const g of GEANTES) {
      const zc = g.z0 + (g.z1 - g.z0) * s.zg + 0.9 * Math.sin(0.045 * x + g.ph);
      const H = hGeante(g, x, s);
      const dz = z - zc;
      const w = dz > 0 ? 1.1 : 3.4;
      const pr = H * Math.exp(-(dz / w) * (dz / w));
      h += pr;
      if (pr > 0.62 * H && H > 0.4) ecume = Math.max(ecume, Math.min(1, ((pr / H - 0.62) / 0.3) * s.geant));
      // traînées d'écume verticales sur la face (l'eau suspendue)
      if (H > 0.8 && pr > 0.1 * H && dz > -0.8) {
        const tr = 0.5 + 0.5 * Math.sin(x * 1.9 + g.ph * 3 + 2 * Math.sin(x * 0.41));
        ecume = Math.max(ecume, tr * tr * 0.75 * Math.min(1, (pr / H - 0.1) / 0.45) * s.geant);
      }
    }
  }
  // bord : la nappe d'eau qui lèche le sable
  const prof = h - ySable(z);
  if (prof > -0.02 && prof < 0.1 && z > -6) ecume = Math.max(ecume, 0.85 * (1 - Math.abs(prof - 0.04) / 0.06));
  return { h, ecume: Math.max(0, Math.min(1, ecume)) };
}
/** Crête d'une vague géante (pour l'écume suspendue et les gouttes). */
export function hGeante(g: (typeof GEANTES)[number], x: number, s: EtatMer): number {
  return g.h * s.geant * (1 + 0.14 * Math.sin(0.08 * x + g.ph * 1.7) + 0.08 * Math.sin(0.33 * x + g.ph));
}
export function creteGeante(g: (typeof GEANTES)[number], x: number, s: EtatMer): V3 {
  const zc = g.z0 + (g.z1 - g.z0) * s.zg + 0.9 * Math.sin(0.045 * x + g.ph);
  const H = hGeante(g, x, s);
  return [x, H + hMer(x, zc - 6, { ...s, geant: 0 }).h * 0.5, zc];
}
