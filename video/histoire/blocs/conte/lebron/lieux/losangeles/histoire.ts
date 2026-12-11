/**
 * Lieu « losangeles » (vidéo LeBron, scène 6 : mots 0 à 48 puis 111 à 174) — repères, personnages et instants clés calés sur les MOTS
 * (`npx tsx scripts/mots.ts sportif-lebron`). Trois décors éloignés de 1 000 m sur l'axe x (un seul est dessiné : celui de la caméra) :
 *  - V  (x = 0)    : ville inspirée de Los Angeles au couchant (collines, palmiers, boulevard, arène moderne violet/or vue de l'extérieur) ;
 *  - AR (x = 1000) : intérieur de l'arène violet/or ; en 2020 gradins plongés dans l'ombre (finale jouée sans public), en 2023 foule ;
 *  - R  (x = 2000) : le vide bleu nuit du record : ligne de progression dorée, marques « 38 387 » et « 40 000 ».
 * Repère local : x le long du terrain (panier droit à x = +20,6), z vers la caméra, y vers le haut.
 */
import type { V3 } from "../../../../geo";
import type { Etape, Habitant } from "../../../../ville/foule";
import type { Tenue } from "../../../../avatar";
import { E_LBJ_ADULTE, T_LBJ_LA } from "../../cast";

type Mot = (s: number, k: number) => number;
export const SC = 6;
export const PI = Math.PI;
export const V: V3 = [0, 0, 0];
export const AR: V3 = [1000, 0, 0];
export const R: V3 = [2000, 0, 0];
export type Decor = "V" | "AR" | "R";
export const decorDe = (x: number): Decor => (x < 500 ? "V" : x < 1500 ? "AR" : "R");
export const off = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];

export const H_PANIER = 5.0;
export const HOOP_D: V3 = [20.6, H_PANIER, 0];
/** quatre trophées de meilleur joueur des finales (centre du terrain, côté nord) et trois maillots génériques */
export const TROPHEES_LA: V3[] = [-6, -2, 2, 6].map((x) => [x, 0, -3.5] as V3);
export const MAILLOTS: Array<{ p: V3; c: string; liseré: string }> = [
  { p: [-4.6, 0, -3.2], c: "#6E1F2E", liseré: "#E8D9B0" },
  { p: [0, 0, -3.2], c: "#1A1A1E", liseré: "#C8242B" },
  { p: [4.6, 0, -3.2], c: "#E2B33C", liseré: "#55307E" },
];

// ------------------------------------------------------------------ Ligne du record (décor R, plan z = 0)
export const Y_3838 = 18;
/** progression cumulée : jamais décroissante, petits paliers */
export const yRec = (x: number) => Y_3838 + 0.27 * x + 0.15 * Math.sin(x * 1.6);
export const X_4000 = 22;
export const Y_4000 = yRec(X_4000);
export const X_DEBUT = -46;

export function evenements(mot: Mot): Record<string, number> {
  const a = (k: number) => mot(SC, k);
  return {
    la_debut: a(0),
    la_2018: a(1),
    la_2020: a(8),
    la_remporte: a(16),
    la_miami: a(21),
    la_mvp: a(24),
    la_t4: a(33),
    la_trois: a(35),
    la_m0: a(46),
    la_m1: a(47),
    la_m2: a(48),
    la_terrain: a(111),
    la_date: a(120),
    la_depasse: a(124),
    la_ses: a(128),
    la_3838: a(130),
    la_franchit: a(130) + 0.75,
    la_record: a(136),
    la_lebron: a(145),
    la_puis: a(155),
    la_mars: a(157),
    la_il: a(160),
    la_4000: a(172),
    la_fin: a(175),
  };
}
/** abscisse de la tête de la ligne (images clés lissées) */
export function teteRec(T: number, ev: Record<string, number>): number {
  const cles: Array<[number, number]> = [
    [ev.la_ses - 0.6, -9],
    [ev.la_franchit, 0],
    [ev.la_record, 4.5],
    [ev.la_lebron, 7],
    [ev.la_puis, 7],
    [ev.la_4000, X_4000],
    [ev.la_fin + 0.6, X_4000 + 1.6],
  ];
  if (T <= cles[0][0]) return cles[0][1];
  for (let i = 0; i < cles.length - 1; i++) {
    const [ta, xa] = cles[i];
    const [tb, xb] = cles[i + 1];
    if (T <= tb) {
      const u = (T - ta) / Math.max(0.01, tb - ta);
      const k = i === 0 ? Math.pow(u, 1.15) : u * u * (3 - 2 * u);
      return xa + (xb - xa) * k;
    }
  }
  return cles[cles.length - 1][1];
}

// ------------------------------------------------------------------ Tenues des figurants (génériques, sans numéro)
const PEAUX = ["#8A5A3C", "#C98F66", "#6B4430", "#E6B98F", "#A87048"];
const tenue = (haut: string, bas: string, i: number, bandeau?: string): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures: "#F2F2F2", cheveux: "#120E0C", bandeau });
export const T_COEQ = (i: number) => tenue("#E2B33C", "#E2B33C", i + 1, i % 2 ? undefined : "#55307E");
export const T_ADV20 = (i: number) => tenue("#18181C", "#18181C", i + 2, "#C8242B");
export const T_ADV23 = (i: number) => tenue("#2E3E5C", "#2E3E5C", i + 3, "#E8E8E8");

const ec = (t: number, p: V3, ry: number, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...extra });
const ar = (x: number, z: number): V3 => [AR[0] + x, 0, z];

export function habitants(_mot: Mot): Habitant[] {
  const out: Habitant[] = [
    // LeBron James (tenue de Los Angeles) : sa position et sa pose sont calculées dans le Decor (retouches) à partir du temps
    { id: "losangeles.lbj", tenue: T_LBJ_LA, echelle: E_LBJ_ADULTE, graine: 0.7, etapes: [ec(0, ar(0, 0), PI / 2)] },
  ];
  // 2020 : deux coéquipiers (or), trois adversaires (noir/rouge génériques)
  [[-9, 5.5], [-12, -4]].forEach(([x, z], i) => out.push({ id: `losangeles.coeq${i}`, tenue: T_COEQ(i), echelle: 1.0, graine: 2 + i, etapes: [ec(0, ar(x, z), PI / 2)] }));
  [[3.5, 2.6], [6, -3.2], [8.5, 4.2]].forEach(([x, z], i) => out.push({ id: `losangeles.adv${i}`, tenue: T_ADV20(i), echelle: 1.0, graine: 5 + i, etapes: [ec(0, ar(x, z), -PI / 2)] }));
  // 2023 : deux défenseurs génériques (bleu ardoise)
  [[15.5, -2.2], [8.5, -6.8]].forEach(([x, z], i) => out.push({ id: `losangeles.def${i}`, tenue: T_ADV23(i), echelle: 1.0, graine: 9 + i, etapes: [ec(0, ar(x, z), -PI / 2)] }));
  return out;
}

// ------------------------------------------------------------------ Trajectoire de LeBron (repère local de l'arène), fonction pure du temps
export const SPOT_COUDE: V3 = [12.5, 0, -3.5];
export const RY_PANIER = Math.atan2(HOOP_D[0] - SPOT_COUDE[0], HOOP_D[2] - SPOT_COUDE[2]);
/** Le tir en se retournant, au ralenti : début du pivot, durée du pivot, durée du tir (pose 0 → 1), durée du vol. */
export const TIR = { pivot: 0.75, tir: 1.9, vol: 1.7 };
/** pivot juste après « 7 février 2023 » : le panier (filet) tombe sur « trente-huit mille » (mot 130) */
export const tPivot = (ev: Record<string, number>) => ev.la_date + 0.35;
export const tLache = (ev: Record<string, number>) => tPivot(ev) + TIR.pivot + 0.62 * TIR.tir;
export type Phase = "cache" | "dribble20" | "joie20" | "maillots" | "dribble23" | "dos" | "pivot" | "tir" | "joie23";
export function etatLbj(T: number, ev: Record<string, number>): { phase: Phase; p: V3; ry: number; k: number } {
  const m = (a: number, b: number, k: number) => a + (b - a) * k;
  const cl = (x: number) => Math.min(1, Math.max(0, x));
  if (T < ev.la_2020 - 0.4) return { phase: "cache", p: [0, 0, 0], ry: 0, k: 0 };
  if (T < ev.la_remporte) {
    const k = cl((T - (ev.la_2020 - 0.4)) / (ev.la_remporte - ev.la_2020 + 0.4));
    return { phase: "dribble20", p: [m(-8, -2, k), 0, 1], ry: PI / 2, k };
  }
  if (T < ev.la_mvp - 0.1) return { phase: "joie20", p: [-2, 0, 1], ry: m(PI / 2, 0.15, cl((T - ev.la_remporte) / 0.5)), k: cl((T - ev.la_remporte) / 0.4) };
  if (T < ev.la_trois - 0.1) return { phase: "cache", p: [0, 0, 0], ry: 0, k: 0 };
  if (T < 430) return { phase: "maillots", p: [0, 0, 2.8], ry: PI, k: 0 };
  if (T < ev.la_terrain - 0.6) return { phase: "cache", p: [0, 0, 0], ry: 0, k: 0 };
  if (T < ev.la_date) {
    const k = cl((T - (ev.la_terrain - 0.6)) / (ev.la_date - ev.la_terrain + 0.6));
    return { phase: "dribble23", p: [m(-6, SPOT_COUDE[0], k), 0, m(1.5, SPOT_COUDE[2], k)], ry: PI / 2 - 0.2, k };
  }
  const t0 = tPivot(ev);
  if (T < t0) return { phase: "dos", p: SPOT_COUDE, ry: -PI / 2, k: 0 };
  if (T < t0 + TIR.pivot) {
    const k = cl((T - t0) / TIR.pivot);
    return { phase: "pivot", p: SPOT_COUDE, ry: m(-PI / 2, RY_PANIER - 2 * PI * 0 + 0, k * k * (3 - 2 * k)), k };
  }
  if (T < ev.la_lebron - 0.3) {
    const k = cl((T - t0 - TIR.pivot) / TIR.tir);
    // le tir « fadeaway » : léger recul en s'éloignant du panier pendant le saut
    const rec = Math.sin(Math.PI * cl((k - 0.45) / 0.55)) * 0.9 + (k > 0.72 ? 0.9 * 0 : 0);
    return { phase: "tir", p: [SPOT_COUDE[0] - Math.sin(RY_PANIER) * rec, 0, SPOT_COUDE[2] - Math.cos(RY_PANIER) * rec], ry: RY_PANIER, k };
  }
  if (T < ev.la_puis + 0.2) return { phase: "joie23", p: [12, 0, -3], ry: 0.35, k: cl((T - ev.la_lebron + 0.3) / 0.5) };
  return { phase: "cache", p: [0, 0, 0], ry: 0, k: 0 };
}
/** Position de la balle pendant le vol du tir (repère local), null hors du vol. */
export function balleTir(T: number, ev: Record<string, number>, depart: V3): V3 | null {
  const tl = tLache(ev);
  const u = (T - tl) / TIR.vol;
  if (u < 0 || u > 1.35) return null;
  const fin: V3 = [HOOP_D[0], HOOP_D[1] + 0.35, HOOP_D[2]];
  if (u <= 1) {
    const h = 4.2;
    return [depart[0] + (fin[0] - depart[0]) * u, depart[1] + (fin[1] - depart[1]) * u + h * 4 * u * (1 - u), depart[2] + (fin[2] - depart[2]) * u];
  }
  const d = (u - 1) * TIR.vol;
  return [fin[0], fin[1] - 4 * d - 6 * d * d, fin[2]];
}
