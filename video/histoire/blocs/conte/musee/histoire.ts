/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun
 * tsx : chargé par node pour les sons). TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s,
 * `cut(d, s, k)` = instant de la coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Lieux : la GRANDE SALLE de jour (S1, S2 fin, S3 fin : sombre, seulement éclairée par les cœurs), le HALL de jour (S1 fin, S2, S3, S4 début),
 * la GALERIE de nuit (S4 : la porte de service), la SALLE la nuit (S4 → S9), le SOUVENIR sépia (S7 : le parvis, puis le couloir d'hôpital),
 * les ANNÉES (S8 : la gardienne seule devant la 214, trois saisons).
 * Les CŒURS : chaque vitrine a son rythme ; la 214 bat au rythme du narrateur (c'est son cœur) ; en S4 la 214 bat plus fort quand il approche,
 * puis une VAGUE part de la 214 et toutes les vitrines se mettent à battre avec elle (et le restent, la nuit, avec un léger retard qui
 * dessine une onde à chaque battement).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import { BORNE, COEUR214, DEVANT_BORNE, ECH, ECH_ENFANT, GARDE_P, GYRO214, NAR_ARRET, PAS_COL, PAS_RANG, RANG0, SALLE, TOURS, TOUR, BANC_HOP, THEO_HOP, COUVEUSE, PORTE_SERVICE, V214, type V3 } from "./monde";
import { PI, alea, borne, debout, escorte, fen, k01, leveYeux, lisse, mainDevant, mainsBouche, marche, mel, mixP, montre, pt, squelette, sursaut, sursautP, assisTient, tientMainD, tientMainG, torche, torcheHaute, croise, course, type Pose } from "./poses";

export type DonneesM = DonneesConte & {
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesM;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesM {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesM["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, dec, mw };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesM, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesM, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesM, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

// ================================================================== Instants clés (tous des mots)
export function ev(d: DonneesM) {
  return {
    regle1: t(d, 0, 12),
    interdit1: t(d, 0, 17),
    s2: t(d, 1, 0),
    pose2: t(d, 1, 3),
    main2: t(d, 1, 5),
    verre2: t(d, 1, 10),
    coeur2: t(d, 1, 12),
    salle2: t(d, 1, 16),
    avec2: t(d, 1, 17),
    milliers2: t(d, 1, 19),
    s3: t(d, 2, 0),
    pose3: t(d, 2, 6),
    toutes3: t(d, 2, 9),
    hurle3: t(d, 2, 13),
    mon3: t(d, 2, 14),
    deja3: t(d, 2, 17),
    vitrine3: t(d, 2, 19),
    n214: t(d, 2, 20),
    le3: t(d, 2, 27),
    theo3: t(d, 2, 33),
    s4: t(d, 3, 0),
    alors4: t(d, 3, 4),
    revenu4: t(d, 3, 7),
    plus4: t(d, 3, 10),
    vitrine4: t(d, 3, 14),
    fort4: t(d, 3, 18),
    et4: t(d, 3, 19),
    lumieres4: t(d, 3, 22),
    salle4: t(d, 3, 25),
    battre4: t(d, 3, 30),
    s5: t(d, 4, 0),
    gardienne5: t(d, 4, 7),
    elle5: t(d, 4, 10),
    main5: t(d, 4, 16),
    depuis5: t(d, 4, 21),
    s6: t(d, 5, 0),
    retournee6: t(d, 5, 2),
    vu6: t(d, 5, 5),
    cicatrice6: t(d, 5, 7),
    celle6: t(d, 5, 11),
    bebe6: t(d, 5, 18),
    et6: t(d, 5, 19),
    pleurer6: t(d, 5, 24),
    s7: t(d, 6, 0),
    accident7: t(d, 6, 5),
    ce7: t(d, 6, 9),
    oui7: t(d, 6, 14),
    son7: t(d, 6, 16),
    coeur7: t(d, 6, 17),
    sauver7: t(d, 6, 19),
    un7: t(d, 6, 23),
    bebe7: t(d, 6, 24),
    part7: f(d, 6, 26),
    moi7: t(d, 6, 27),
    s8: t(d, 7, 0),
    alors8: t(d, 7, 5),
    battement8: t(d, 7, 10),
    en8: t(d, 7, 12),
    qun8: t(d, 7, 14),
    alarme8: t(d, 7, 16),
    s9: t(d, 8, 0),
    pose9: t(d, 8, 2),
    poitrine9: t(d, 8, 7),
    pour9: t(d, 8, 8),
    elle9: t(d, 8, 15),
    entendu9: t(d, 8, 17),
    fils9: t(d, 8, 19),
    maintenant9: t(d, 8, 20),
    et9: t(d, 8, 25),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesM, Ev>();
export const E = (d: DonneesM): Ev => {
  let e = memoEv.get(d);
  if (!e) {
    e = ev(d);
    memoEv.set(d, e);
  }
  return e;
};

// ================================================================== Lieux
export type Lieu = "salleJour" | "hall" | "galerie" | "salleNuit" | "facade" | "hopital" | "annees";
export function lieu(d: DonneesM, T: number): Lieu {
  if (T < cut(d, 0, 12)) return "salleJour";
  if (T < cut(d, 1, 17)) return "hall";
  if (T < cut(d, 2, 0)) return "salleJour";
  if (T < cut(d, 2, 16)) return "hall";
  if (T < cut(d, 3, 0)) return "salleJour";
  if (T < cut(d, 3, 5)) return "hall";
  if (T < cut(d, 3, 10)) return "galerie";
  if (T < cut(d, 6, 0)) return "salleNuit";
  if (T < cut(d, 6, 4)) return "facade";
  if (T < cut(d, 6, 27)) return "hopital";
  if (T < cut(d, 7, 5)) return "salleNuit";
  if (T < cut(d, 8, 0)) return "annees";
  return "salleNuit";
}
export const souvenir = (l: Lieu) => l === "facade" || l === "hopital";
export const nuit = (l: Lieu) => l === "salleNuit" || l === "galerie" || l === "annees";
/** S8 : 0 = il y a longtemps (hiver, neige), 1 = (pluie), 2 = aujourd'hui. */
export function annee(d: DonneesM, T: number): number {
  if (T < cut(d, 7, 10)) return 0;
  if (T < cut(d, 7, 14)) return 1;
  return 2;
}

// ================================================================== Les battements
/** Battement « lub-dub » : `u` = phase (en tours) ; 0..1. */
export function battement(u: number): number {
  const x = u - Math.floor(u);
  const lub = Math.exp(-x / 0.075) * lisse(x / 0.025);
  const y = x - 0.27;
  const dub = y > 0 ? 0.62 * Math.exp(-y / 0.08) * lisse(y / 0.025) : 0;
  return Math.min(1, lub + dub);
}
/** Rythme de la 214 (= le cœur du narrateur) : 1,22 battement par seconde. Phase continue. */
export const F214 = 1.22;
export const PH214 = 0.15;
export const phase214 = (T: number) => T * F214 + PH214;
/** Instants des battements de la 214 entre t0 et t1 (pour les sons : même phase que l'image). */
export function battements214(t0: number, t1: number): number[] {
  const out: number[] = [];
  for (let n = Math.ceil(phase214(t0)); ; n++) {
    const T = (n - PH214) / F214;
    if (T >= t1) break;
    if (T >= t0) out.push(T);
  }
  return out;
}

/** Une vitrine de la grande salle : centre du cœur, orientation (lacet de la face vitrée), rythme propre, distance à la 214. */
export type Vitrine = { i: number; p: V3; ry: number; f: number; ph: number; d: number; mur: "o" | "e" | "n" | "s" | "t"; s: number };
let VIT: Vitrine[] | null = null;
/** Toutes les vitrines de la salle (calculées une fois). */
export function vitrines(): Vitrine[] {
  if (VIT) return VIT;
  const out: Vitrine[] = [];
  const add = (p: V3, ry: number, mur: Vitrine["mur"], s = 0.48) => {
    const i = out.length;
    out.push({ i, p, ry, f: 0.85 + 0.65 * alea(i * 3 + 1), ph: alea(i * 7 + 2), d: Math.hypot(p[0] - COEUR214[0], p[1] - COEUR214[1], p[2] - COEUR214[2]), mur, s });
  };
  // rangées par niveau (sol, balcon 1, balcon 2) : centres des cœurs
  const rangs: number[] = [];
  for (let k = 0; k < 4; k++) rangs.push(RANG0 + k * PAS_RANG);
  for (let k = 0; k < 4; k++) rangs.push(6.45 + k * PAS_RANG);
  for (let k = 0; k < 3; k++) rangs.push(11.95 + k * PAS_RANG);
  // murs ouest et est
  for (let z = SALLE.z0 + 2.6; z <= SALLE.z1 - 2.4; z += PAS_COL)
    for (const y of rangs) {
      add([SALLE.x0 + 0.62, y, z], PI / 2, "o");
      add([SALLE.x1 - 0.62, y, z], -PI / 2, "e");
    }
  // mur du fond (nord) et mur de l'entrée (sud, autour de la porte)
  const rangsN: number[] = [];
  for (let k = 0; k < 13; k++) rangsN.push(RANG0 + k * PAS_RANG);
  for (let x = SALLE.x0 + 3.2; x <= SALLE.x1 - 3.2 + 1e-6; x += PAS_COL) for (const y of rangsN) add([x, y, SALLE.z0 + 0.62], 0, "n");
  for (let x = SALLE.x0 + 3.2; x <= SALLE.x1 - 3.2 + 1e-6; x += PAS_COL) {
    if (Math.abs(x) < 4.2) continue;
    for (const y of rangsN) add([x, y, SALLE.z1 - 0.62], PI, "s");
  }
  // tours de vitrines (quatre faces, quatre étages)
  for (const c of TOURS)
    for (let k = 0; k < TOUR.etages; k++) {
      const y = 0.75 + k * 1.05;
      const r = TOUR.l / 2 + 0.02;
      add([c[0], y, c[2] + r - 0.3], 0, "t", 0.42);
      add([c[0], y, c[2] - r + 0.3], PI, "t", 0.42);
      add([c[0] + r - 0.3, y, c[2]], PI / 2, "t", 0.42);
      add([c[0] - r + 0.3, y, c[2]], -PI / 2, "t", 0.42);
    }
  VIT = out;
  return out;
}
/** La vitrine qui reçoit le cœur de la visiteuse en S2 (mur ouest, premier balcon, côté entrée). */
export function cibleS2(): Vitrine {
  const v = vitrines();
  let best = v[0];
  let bd = 1e9;
  for (const x of v) {
    if (x.mur !== "o") continue;
    const dd = Math.hypot(x.p[1] - 6.45 - PAS_RANG, x.p[2] + 17.6);
    if (dd < bd) {
      bd = dd;
      best = x;
    }
  }
  return best;
}
/** Instant où la lumière de la visiteuse atteint sa vitrine (S2). */
export const arriveeS2 = (d: DonneesM) => E(d).milliers2 + 0.25;
/** Synchronisation des cœurs avec la 214 (0 = chacun son rythme, 1 = tous ensemble) ; `onde` = retard de propagation (s par unité). */
export function sync(d: DonneesM, T: number): number {
  const e = E(d);
  const l = lieu(d, T);
  if (l !== "salleNuit") return 0;
  if (T < cut(d, 6, 0)) return k01(T, e.et4 - 0.2, e.battre4);
  return 1;
}
/** Intensité générale des cœurs (1 = normal) : un peu plus forte pendant la vague, et la nuit. */
export function intensite(d: DonneesM, T: number): number {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "salleNuit") return 1.05 + 0.5 * fen(T, e.et4, e.lumieres4, e.battre4 + 0.4, e.s5 + 0.6);
  if (l === "annees") return 0.95;
  return 1;
}
/** Force de battement de la 214 (1 = comme les autres ; elle bat plus fort quand le narrateur approche). */
export function force214(d: DonneesM, T: number): number {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "salleJour" || l === "hall") return T < e.deja3 ? 0.9 : 1.2 + 0.6 * fen(T, e.deja3, e.deja3 + 0.3, e.deja3 + 1.2, e.deja3 + 2.2);
  if (l === "salleNuit") {
    if (T < cut(d, 4, 0)) {
      const n = acteur(d, T, "nar");
      const dist = n ? Math.hypot(n.p[0] - V214[0], n.p[2] - V214[2]) : 20;
      return 1.1 + 1.3 * borne((16 - dist) / 10);
    }
    return 2.0;
  }
  return 1.2;
}
/** Le projecteur au-dessus de la 214 (cône de lumière) : 0 éteint → 1 allumé. Le jour, il s'allume tout seul sur « déjà ». */
export function spot214(d: DonneesM, T: number): number {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "salleJour" || l === "hall") return k01(T, e.deja3 - 0.05, e.deja3 + 0.2);
  return 1;
}
/** Valeur 0..1 du battement d'une vitrine à l'instant T. */
export function pouls(d: DonneesM, v: Vitrine, T: number): number {
  const propre = battement(T * v.f + v.ph);
  const s = sync(d, T);
  if (s <= 0.001) return propre;
  const onde = battement(phase214(T - v.d / 26));
  return mel(propre, onde, s);
}
/** Battement de la 214 (0..1). */
export const pouls214 = (T: number) => battement(phase214(T));

// ================================================================== Alarme
/** L'alarme : 0 → 1 de « toutes les alarmes » jusqu'à la nuit. */
export function alarme(d: DonneesM, T: number): number {
  const e = E(d);
  if (T < e.toutes3 - 0.05 || T >= cut(d, 3, 0)) return 0;
  return k01(T, e.toutes3 - 0.05, e.toutes3 + 0.1);
}
/** Clignotement rouge (gyrophares) 0..1. */
export const gyro = (T: number) => 0.5 + 0.5 * Math.cos(T * 2 * PI * 1.6);

// ================================================================== La lumière qui vole (S2) et le cœur de lumière (S7)
/** S2 : la lueur du cœur de la visiteuse (de la borne à sa vitrine), ou null. */
export function lueurS2(d: DonneesM, T: number): V3 | null {
  const e = E(d);
  const t0 = e.coeur2 + 0.02;
  const t1 = arriveeS2(d);
  if (T < t0 || T > t1) return null;
  const c = cibleS2().p;
  const pts: V3[] = [[BORNE[0], 1.35, BORNE[2]], [0, 2.6, 4.0], [0, 3.2, -4.6], [-5.0, 4.2, -11.0], [c[0] + 0.9, c[1] + 0.3, c[2] + 0.4], [c[0] + 0.1, c[1], c[2]]];
  const k = lisse(borne((T - t0) / (t1 - t0)));
  const u = k * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(u));
  const r = u - i;
  const a = pts[i];
  const b = pts[i + 1];
  return [mel(a[0], b[0], r), mel(a[1], b[1], r) + 0.25 * Math.sin(u * PI), mel(a[2], b[2], r)];
}
/** S7 : le cœur de lumière dorée qui va de Théo jusqu'au bébé, ou null. */
export function lueurS7(d: DonneesM, T: number): V3 | null {
  const e = E(d);
  if (lieu(d, T) !== "hopital") return null;
  const t0 = e.coeur7 - 0.1;
  const t1 = e.bebe7 + 0.15;
  if (T < t0) return null;
  const a: V3 = [THEO_HOP[0], 1.35 * (ECH_ENFANT / ECH), THEO_HOP[2] + 0.1];
  const b: V3 = [COUVEUSE[0] - 0.05, 1.05, COUVEUSE[2]];
  if (T > t1) return b;
  const k = lisse(borne((T - t0) / (t1 - t0)));
  return [mel(a[0], b[0], k), mel(a[1], b[1], k) + 0.5 * Math.sin(k * PI), mel(a[2], b[2], k) + 0.25 * Math.sin(k * PI * 2)];
}
/** Théo (silhouette dorée) : opacité 0..1 dans le couloir d'hôpital. */
export function theoOr(d: DonneesM, T: number): number {
  const e = E(d);
  if (lieu(d, T) !== "hopital") return 0;
  if (T < cut(d, 6, 16)) return 0;
  return 1 - 0.55 * k01(T, e.coeur7 + 0.3, e.un7);
}

// ================================================================== Outils de mouvement
const dirRy = (dx: number, dz: number) => Math.atan2(dx, dz);
export const versP = (a: V3, b: V3) => dirRy(b[0] - a[0], b[2] - a[2]);
type Etape = [number, V3];
function trajet(et: Etape[], T: number, ry0: number): { p: V3; ry: number; s: number; marche: boolean } {
  let s = 0;
  if (T <= et[0][0]) return { p: et[0][1], ry: ry0, s: 0, marche: false };
  for (let i = 1; i < et.length; i++) {
    const [ta, a] = et[i - 1];
    const [tb, b] = et[i];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (T <= tb) {
      const k = borne((T - ta) / Math.max(1e-3, tb - ta));
      const ry = L > 0.05 ? dirRy(b[0] - a[0], b[2] - a[2]) : ry0;
      return { p: [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], ry, s: s + L * k, marche: L > 0.05 };
    }
    s += L;
  }
  const n = et.length;
  const ryF = n >= 2 ? dirRy(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) : ry0;
  return { p: et[n - 1][1], ry: Math.hypot(et[n - 1][1][0] - et[n - 2][1][0], et[n - 1][1][2] - et[n - 2][1][2]) > 0.05 ? ryF : ry0, s, marche: false };
}
function uniforme(pts: V3[], t0: number, t1: number): Etape[] {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const tot = L[L.length - 1] || 1;
  return pts.map((p, i) => [t0 + ((t1 - t0) * L[i]) / tot, p]);
}
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
export function melA(a: number, b: number, k: number): number {
  let x = b - a;
  while (x > PI) x -= 2 * PI;
  while (x < -PI) x += 2 * PI;
  return a + x * k;
}
/** Tangage de la tête pour regarder un point en hauteur (> 0 : vers le bas). */
const tangage = (p: V3, cible: V3, hautYeux = 1.55) => Math.max(-0.6, Math.min(0.5, -Math.atan2(cible[1] - (p[1] + hautYeux), Math.hypot(cible[0] - p[0], cible[2] - p[2]))));

// ================================================================== Acteurs
export type Role = "nar" | "garde" | "mere" | "theo" | "theoOr" | "gardien" | "visiteuse" | "guide" | "infirmiere" | "f";
export type Tient = "torche" | "casquette" | "drapeau";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv?: number;
  v?: number;
  tient?: Tient[];
  /** torche allumée */
  allumee?: boolean;
  /** narrateur : sweat ouvert (la nuit) ; gardienne : 0 = cheveux bruns (souvenir), 1 = bruns grisonnants, 2 = poivre et sel, 3 = gris (aujourd'hui) */
  ouvert?: boolean;
  age?: number;
  /** silhouette dorée : opacité */
  or?: number;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ech: ECH, ...o });
const NEUTRE = F("normal", "plat", "droite", [0, 0]);

/** Le narrateur (19 ans : sweat zippé bleu pétrole, jean, baskets blanches, cheveux noirs bouclés). Voix off : sa bouche ne parle pas. */
function narrateur(d: DonneesM, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  // ---------------------------------------------------------------- S2 fin / S3 : il entre dans le hall, va à la borne, pose la main → l'alarme
  if (T >= cut(d, 1, 17) && T < cut(d, 3, 0) && l !== "salleJour") {
    const a: V3 = [-3.4, 0, 15.6];
    const tA = e.pose3 - 0.45;
    const tj = trajet(uniforme([a, [-1.2, 0, 11.6], DEVANT_BORNE], cut(d, 1, 17), tA), T, PI);
    if (tj.marche) {
      const pose = marche(tj.s * 2.4, 0.8);
      pose.tete = [0.2 * Math.sin(T * 0.7), -0.1, 0];
      return ac("nar", "nar", tj.p, tj.ry, pose, F("normal", "doux", "droite", [0, -0.2]));
    }
    let pose = debout(T, 0.3);
    pose = mainDevant(pose, k01(T, e.pose3 - 0.4, e.pose3 + 0.05) * (1 - k01(T, e.toutes3 + 0.15, e.toutes3 + 0.5)), T, 0, -0.1);
    const kS = T >= e.toutes3 ? Math.exp(-(T - e.toutes3) / 0.35) : 0;
    pose = sursautP(pose, kS);
    const regard = fen(T, e.toutes3 + 0.3, e.toutes3 + 0.6, e.mon3, e.mon3 + 0.4);
    pose.tete = [regard * 0.9 * Math.sin((T - e.toutes3) * 2.2), mel(0.25 * k01(T, tA, tA + 0.3), -0.15, k01(T, e.toutes3, e.toutes3 + 0.3)), 0];
    const face = T < e.toutes3 ? F("normal", "doux", "droite", [0, 0.2]) : F("grand", "haut", "o", [0.4 * Math.sin(T * 2), 0]);
    return ac("nar", "nar", DEVANT_BORNE, PI, pose, face);
  }
  // ---------------------------------------------------------------- S4 : on l'escorte vers la sortie
  if (l === "hall" && T >= cut(d, 3, 0)) {
    const a: V3 = [DEVANT_BORNE[0], 0, DEVANT_BORNE[2] + 0.25];
    const b: V3 = [0, 0, 14.2];
    const tj = trajet([[cut(d, 3, 0) + 0.15, a], [cut(d, 3, 5) + 0.6, b]], T, 0);
    const pose = marche(tj.s * 2.3, 0.65);
    pose.tete = [-0.6 + 0.15 * Math.sin(T * 1.3), 0.15, 0];
    return ac("nar", "nar", tj.p, 0, pose, F("mi", "triste", "serre", [-0.7, 0.3]));
  }
  // ---------------------------------------------------------------- S4 nuit : la porte de service, la galerie (torche)
  if (l === "galerie") {
    const a: V3 = [PORTE_SERVICE[0] + 0.2, 0, PORTE_SERVICE[2] + 0.9];
    const b: V3 = [PORTE_SERVICE[0] + 0.5, 0, PORTE_SERVICE[2] - 3.4];
    const tj = trajet([[cut(d, 3, 5) + 0.35, a], [cut(d, 3, 10) + 0.4, b]], T, PI);
    let pose = tj.marche ? marche(tj.s * 2.4, 0.6) : debout(T, 0.3);
    pose = torcheHaute(pose, 1);
    pose.tete = [0.35 * Math.sin(T * 1.4), 0.05, 0];
    return ac("nar", "nar", tj.p, PI, pose, F("normal", "inquiet", "droite", [0.3 * Math.sin(T * 1.4), 0]), { tient: ["torche"], allumee: true, ouvert: true });
  }
  // ---------------------------------------------------------------- S4 → S6, S7 (gros plan), S9 : dans la salle, la nuit
  if (l === "salleNuit") {
    const zA = -24.6;
    const zB = -32.0;
    const t0 = cut(d, 3, 10);
    const tB = e.salle4;
    const tC = e.s5 + 0.05;
    const tD = e.gardienne5 + 0.2;
    const tj = trajet([[t0, [0.5, 0, zA]], [tB, [0.48, 0, zB]], [tC, [0.48, 0, zB]], [tD, NAR_ARRET]], T, PI);
    if (tj.marche) {
      const lent = T > tC ? 0.55 : 0.7;
      let pose = marche(tj.s * 2.4, lent);
      pose = T < tC ? torcheHaute(pose, 1 - k01(T, e.fort4, e.et4)) : pose;
      pose = torche(pose, T < tC ? k01(T, e.fort4, e.et4) : 1);
      pose.tete = [0, mel(0.05, -0.25, fen(T, e.vitrine4, e.vitrine4 + 0.3, e.fort4, e.fort4 + 0.3)), 0];
      return ac("nar", "nar", tj.p, tj.ry, pose, F("normal", "inquiet", "droite", [0, 0]), { tient: ["torche"], allumee: true, ouvert: true });
    }
    let pose = debout(T, 0.3);
    pose = torche(pose, 1);
    let face = F("grand", "haut", "o", [0, -0.3]);
    let ry = PI;
    if (T < tC) {
      // la vague : il lève les yeux vers toute la salle, tourne la tête
      pose = leveYeux(pose, k01(T, e.lumieres4 - 0.2, e.lumieres4 + 0.3), 0.6 * Math.sin((T - e.lumieres4) * 0.9));
      face = F("grand", "haut", "o", [0.3 * Math.sin((T - e.lumieres4) * 0.9), -0.6]);
    } else if (T < cut(d, 6, 0)) {
      // S5–S6 : derrière elle ; elle se retourne ; elle pleure
      const g = acteur(d, T, "garde");
      pose.tete = [g ? vers(NAR_ARRET, PI, g.p, 0.6) * 0.5 : 0, 0.12 + 0.12 * k01(T, e.vu6, e.cicatrice6), 0];
      face = T < e.retournee6 ? F("normal", "inquiet", "droite", [0, 0.2]) : T < e.et6 ? F("normal", "inquiet", "droite", [0, 0]) : F("doux", "triste", "triste", [0, 0], true);
      // il pose la main sur sa cicatrice (« celle que j'ai depuis que je suis bébé »)
      pose = { ...pose, bd: mixP(pose, { ...pose, bd: [-1.0, -0.5, -1.7] }, fen(T, e.celle6 + 0.2, e.celle6 + 0.6, e.bebe6 + 0.3, e.et6 + 0.2)).bd };
    } else if (T < cut(d, 7, 5)) {
      // S7 fin : gros plan, il comprend
      pose.tete = [0.04 * Math.sin(T * 0.7), 0.02, 0];
      face = T < e.moi7 + 0.1 ? F("grand", "triste", "o", [0, 0.05]) : F("doux", "triste", "triste", [0, 0.05], true);
    } else {
      // S9 : elle pose la main sur sa poitrine ; il ferme les yeux, sourit
      pose.tete = [0, mel(0.18, 0.05, k01(T, e.pour9, e.elle9)), 0];
      face = T < e.pour9 ? F("doux", "triste", "doux", [0, 0.3], true) : T < e.maintenant9 ? F("ferme", "doux", "doux", [0, 0], true) : F("doux", "doux", "sourire", [0, 0.1]);
    }
    ry = PI;
    return ac("nar", "nar", tj.p, ry, pose, face, { tient: ["torche"], allumee: T < cut(d, 5, 0), ouvert: true });
  }
  return null;
}

/** La gardienne de nuit (~50 ans : uniforme bleu marine, badge doré, chignon gris, lampe torche). */
function gardienne(d: DonneesM, T: number): Act | null {
  const e = E(d);
  const l = lieu(d, T);
  if (l === "annees") {
    const a = annee(d, T);
    let pose = debout(T, 0.4 + a);
    pose = mainDevant(pose, 1, T, 0.4, -0.05);
    pose = torche(pose, 1);
    const regarde = a === 2 ? k01(T, e.alarme8 - 0.35, e.alarme8 + 0.25) : 0;
    pose.tete = [mel(0.05, vers(GARDE_P, PI, GYRO214, 1.2), regarde), mel(0.1, tangage(GARDE_P, GYRO214), regarde), 0];
    const face = a === 0 ? F("doux", "triste", "droite", [0, 0.2]) : a === 1 ? F("mi", "triste", "triste", [0, 0.3]) : F("doux", "triste", "droite", [0.3 * regarde, -0.6 * regarde]);
    return ac("garde", "garde", GARDE_P, PI, pose, face, { tient: ["torche"], allumee: true, age: a === 0 ? 1 : a === 1 ? 2 : 3 });
  }
  if (l !== "salleNuit") return null;
  const lampe = T >= e.s5 + 0.05;
  // ---------------------------------------------------------------- S4–S5 : devant la vitrine, la main sur le verre (dans le noir, puis la torche s'allume)
  if (T < e.s6) {
    let pose = debout(T, 0.4);
    pose = mainDevant(pose, 1, T, 0.5, -0.05);
    pose = torche(pose, 1);
    pose.tete = [0, 0.1, 0];
    return ac("garde", "garde", GARDE_P, PI, pose, F("doux", "triste", "droite", [0, 0.2]), { tient: ["torche"], allumee: lampe, age: 3 });
  }
  // ---------------------------------------------------------------- S6 : elle se retourne, voit la cicatrice, pleure
  if (T < cut(d, 6, 0) || (T >= cut(d, 6, 27) && T < cut(d, 7, 5))) {
    const kt = k01(T, e.s6 + 0.15, e.retournee6 + 0.45);
    let pose = debout(T, 0.4);
    pose = mainDevant(pose, 1 - k01(T, e.s6, e.s6 + 0.35), T, 0.5, -0.05);
    pose = torche(pose, 1 - k01(T, e.et6 - 0.1, e.et6 + 0.3));
    pose = mainsBouche(pose, k01(T, e.et6, e.et6 + 0.45));
    const regard = k01(T, e.vu6 - 0.2, e.vu6 + 0.2);
    pose.tete = [0, mel(0.05, 0.32, regard) * (1 - 0.6 * k01(T, e.et6, e.et6 + 0.5)), 0];
    const face = T < e.vu6 ? F("normal", "inquiet", "droite", [0, 0]) : T < e.et6 ? F("grand", "inquiet", "o", [0, 0.45]) : F("triste", "triste", "triste", [0, 0.2], true);
    return ac("garde", "garde", GARDE_P, melA(PI, 0, kt), pose, face, { tient: ["torche"], allumee: T < e.s6 + 0.1, age: 3 });
  }
  // ---------------------------------------------------------------- S9 : elle s'approche, pose la main sur sa poitrine ; elle entend son fils
  if (T >= cut(d, 8, 0)) {
    const p: V3 = [GARDE_P[0], 0, mel(GARDE_P[2], -38.15, k01(T, cut(d, 8, 0) + 0.1, e.pose9 + 0.2))];
    let pose = k01(T, cut(d, 8, 0) + 0.1, e.pose9 + 0.2) < 0.98 && T > cut(d, 8, 0) + 0.1 ? marche((T - cut(d, 8, 0)) * 5, 0.3) : debout(T, 0.4);
    pose = mainDevant(pose, k01(T, e.pose9 - 0.1, e.pose9 + 0.35), T, 0.6 * (1 - k01(T, e.entendu9, e.fils9)), -0.32);
    pose.tete = [0, mel(0.3, 0.12, k01(T, e.pour9, e.elle9)), 0];
    const face = T < e.pose9 + 0.3 ? F("triste", "triste", "triste", [0, 0.3], true) : T < e.entendu9 ? F("doux", "triste", "doux", [0, 0.3], true) : F("ferme", "doux", "sourire", [0, 0], true);
    return ac("garde", "garde", p, 0, pose, face, { age: 3 });
  }
  return null;
}

/** La jeune mère (la gardienne 19 ans plus tôt : cheveux bruns, manteau beige) et Théo (8 ans, pull rouge, casquette jaune), l'infirmière. */
function souvenirs(d: DonneesM, T: number): Act[] {
  const e = E(d);
  const l = lieu(d, T);
  const out: Act[] = [];
  if (l === "facade") {
    // ils marchent main dans la main sur le parvis, devant le musée (de gauche à droite)
    const x = mel(-7.2, -1.2, borne((T - cut(d, 6, 0)) / (cut(d, 6, 4) - cut(d, 6, 0) + 0.6)));
    const z = 27.0;
    const ph = (x + 7.2) * 2.6;
    let pm = marche(ph, 0.6);
    pm = tientMainD(pm, 1);
    pm.tete = [-0.5, 0.18, 0];
    out.push(ac("mere", "mere", [x, 0, z], PI / 2, pm, F("doux", "doux", "sourire", [0.6, 0.3]), { age: 0 }));
    let pt_ = marche(ph * 1.3, 0.8);
    pt_ = tientMainG(pt_, 1);
    pt_.y = (pt_.y ?? 0) + 0.06 * Math.abs(Math.sin(ph * 1.3));
    pt_.tete = [0.6, -0.15, 0];
    out.push(ac("theo", "theo", [x, 0, z + 0.95], PI / 2, pt_, F("plisse", "haut", "sourire", [-0.6, -0.2]), { ech: ECH_ENFANT }));
    return out;
  }
  if (l === "hopital") {
    // la mère, assise sur le banc, la casquette jaune dans les mains ; elle dit oui (hoche la tête)
    const pose = assisTient(T, 0.48 / ECH);
    const hoche = fen(T, e.oui7 - 0.2, e.oui7, e.oui7 + 0.5, e.oui7 + 0.8) * Math.sin((T - e.oui7) * 11);
    pose.tete = [0, 0.3 + 0.18 * hoche, 0];
    const face = T < e.ce7 ? F("ferme", "triste", "triste", [0, 0.4], true) : F("triste", "triste", "triste", [0, -0.2], true);
    out.push(ac("mere", "mere", BANC_HOP, 0, pose, face, { age: 0, tient: ["casquette"] }));
    // l'infirmière arrive devant elle (S7 « ce jour-là »)
    const a: V3 = [201.5, 0, 0.6];
    const b: V3 = [195.4, 0, -0.95];
    const tj = trajet([[cut(d, 6, 4) + 0.2, a], [e.ce7 + 0.2, b]], T, -PI / 2);
    const pi = tj.marche ? marche(tj.s * 2.4, 0.55) : debout(T, 0.5);
    const ri = tj.marche ? tj.ry : melA(-PI / 2, PI, k01(T, e.ce7 + 0.2, e.ce7 + 0.6));
    pi.tete = [0, 0.25, 0];
    out.push(ac("inf", "infirmiere", tj.p, ri, pi, F("doux", "triste", "doux", [0, 0.3])));
    // Théo, silhouette dorée, au bout du couloir
    const o = theoOr(d, T);
    if (o > 0.01) {
      const p = debout(T, 0.2);
      p.tete = [0, 0.05, 0];
      p.bg = [-0.15, 0.25, -0.1];
      p.bd = [-0.15, 0.25, -0.1];
      out.push(ac("theoOr", "theoOr", THEO_HOP, PI / 2, p, F("ferme", "doux", "sourire", [0, 0]), { ech: ECH_ENFANT, or: o }));
    }
    return out;
  }
  return out;
}

/** Les gardiens de jour (S3 : ils accourent ; S4 : ils l'escortent). */
function gardiens(d: DonneesM, T: number): Act[] {
  const e = E(d);
  const l = lieu(d, T);
  const out: Act[] = [];
  if (l !== "hall") return out;
  const tA = e.toutes3 + 0.25;
  const posts: Array<{ id: string; a: V3; b: V3; cote: number }> = [
    { id: "g1", a: [-6.4, 0, 1.6], b: [-0.95, 0, 9.75], cote: 1 },
    { id: "g2", a: [6.8, 0, 16.4], b: [0.95, 0, 9.85], cote: -1 },
  ];
  for (const g of posts) {
    // S4 : l'escorte (à côté de lui, main sur son épaule)
    if (T >= cut(d, 3, 0)) {
      const n = acteur(d, T, "nar");
      const np = n?.p ?? [0, 0, 10];
      const p: V3 = [np[0] + g.cote * 0.95, 0, np[2] - 0.1];
      const pose = escorte(marche((T - cut(d, 3, 0)) * 6.0, 0.65), 1);
      if (g.cote < 0) pose.bd = [-0.1, 0.06, -0.05];
      if (g.cote < 0) pose.bg = [-1.35, -0.55, -0.6];
      out.push(ac(g.id, "gardien", p, 0, pose, F("mi", "fronce", "serre", [g.cote * 0.4, 0])));
      continue;
    }
    if (T < tA) {
      const pose = croise(debout(T, g.cote));
      pose.tete = [0.4 * Math.sin(T * 0.4 + g.cote), 0, 0];
      out.push(ac(g.id, "gardien", g.a, versP(g.a, BORNE) + 0.4 * g.cote, pose, F("mi", "plat", "droite", [0, 0])));
      continue;
    }
    // ils accourent
    const tj = trajet([[tA, g.a], [tA + 1.6, g.b]], T, versP(g.a, g.b));
    if (tj.marche) {
      const pose = course(tj.s * 2.2);
      out.push(ac(g.id, "gardien", tj.p, tj.ry, pose, F("grand", "fronce", "o", [0, 0])));
      continue;
    }
    const pose = debout(T, g.cote);
    pose.bd = g.cote > 0 ? [-1.35, -0.55, -0.6] : pose.bd;
    pose.bg = g.cote < 0 ? [-1.35, -0.55, -0.6] : pose.bg;
    out.push(ac(g.id, "gardien", g.b, versP(g.b, DEVANT_BORNE), pose, F("mi", "fronce", "serre", [0, 0])));
  }
  return out;
}

/** Figurants : la visiteuse (S2), le visiteur au premier plan (S1), le guide et son groupe, les visiteurs du hall. */
function figurants(d: DonneesM, T: number): Act[] {
  const e = E(d);
  const l = lieu(d, T);
  const out: Act[] = [];
  const marcheur = (id: string, v: number, pts: V3[], t0: number, t1: number, role: Role = "f", boucle = true) => {
    const L = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[2] - pts[i][2]), 0);
    const per = t1 - t0;
    const u = boucle ? (((T - t0) % per) + per) % per : Math.max(0, Math.min(per, T - t0));
    const tj = trajet(uniforme(pts, 0, per), u, 0);
    const pose = tj.marche ? marche(tj.s * 2.4, 0.6) : debout(T, v);
    pose.tete = [0.3 * Math.sin(T * 0.6 + v), -0.05, 0];
    out.push(ac(id, role, tj.p, tj.ry, pose, F("normal", "plat", "doux", [0, 0]), { v }));
    void L;
  };
  const statue = (id: string, v: number, p: V3, ry: number, o: { haut?: number; role?: Role; montre?: number; face?: Face } = {}) => {
    let pose = debout(T, v);
    pose = leveYeux(pose, o.haut ?? 0, 0.3 * Math.sin(T * 0.3 + v));
    if (o.montre) pose = montre(pose, o.montre, 0.2 * Math.sin(T * 0.8));
    if (!o.haut) pose.tete = [0.35 * Math.sin(T * 0.45 + v * 2), 0.05, 0];
    out.push(ac(id, o.role ?? "f", p, ry, pose, o.face ?? F("normal", "haut", "doux", [0, -0.3]), { v }));
  };
  if (l === "salleJour") {
    // le visiteur au premier plan qui regarde les murs de cœurs (S1)
    statue("vis1", 1, [-1.6, 0, -20.5], -2.3, { haut: 0.8 });
    // le guide et son groupe (près des tours, côté est)
    const kg = T > e.deja3 ? k01(T, e.deja3 + 0.2, e.deja3 + 0.8) : 0;
    const ryG = mel(-PI / 2 - 0.3, versP([3.6, 0, -37.4], V214), kg);
    statue("guide", 2, [3.6, 0, -37.4], ryG, { role: "guide", montre: 0.8 + 0.2 * Math.sin(T * 0.7), face: F("normal", "haut", "ouvert", [0, -0.2]) });
    const grp: Array<[V3, number]> = [[[2.3, 0, -36.2], 3], [[3.1, 0, -35.3], 4], [[1.9, 0, -34.9], 5], [[4.0, 0, -36.0], 6]];
    for (const [p, v] of grp) statue(`gr${v}`, v, p, mel(versP(p, [12.5, 5, -38]), versP(p, V214), kg), { haut: 0.55 * (1 - kg) });
    // d'autres visiteurs qui flânent
    marcheur("vis2", 7, [[-6.0, 0, -12], [-4.6, 0, -24], [-8.6, 0, -34], [-4.4, 0, -46]], 0, 30);
    marcheur("vis3", 8, [[8.4, 0, -44], [4.6, 0, -22], [8.6, 0, -10]], -6, 24);
    statue("vis4", 9, [-12.4, 0, -40.0], -PI / 2 - 0.2, { haut: 0.4 });
    statue("vis5", 10, [12.8, 0, -16.0], PI / 2 + 0.3, { haut: 0.6 });
  }
  if (l === "hall") {
    // la visiteuse (manteau vert sauge) : elle avance vers la borne, pose la main, puis suit son cœur vers la salle
    const a: V3 = [3.4, 0, 15.6];
    const tA = e.main2 - 0.4;
    if (T < cut(d, 1, 17)) {
      const tj = trajet(uniforme([a, [0.9, 0, 11.4], DEVANT_BORNE], cut(d, 0, 12) - 0.2, tA), T, PI);
      if (T < tA) {
        const pose = tj.marche ? marche(tj.s * 2.4, 0.6) : debout(T, 1);
        out.push(ac("visiteuse", "visiteuse", tj.p, tj.ry, pose, F("normal", "doux", "doux", [0, 0.1])));
      } else {
        const tP = e.coeur2 + 0.35;
        const b: V3 = [0.6, 0, 3.0];
        if (T < tP) {
          let pose = debout(T, 1);
          pose = mainDevant(pose, k01(T, tA, e.main2 + 0.05) * (1 - k01(T, e.verre2 + 0.2, e.verre2 + 0.6)), T, 0, -0.1);
          pose.tete = [0, mel(0.3, -0.3, k01(T, e.coeur2 - 0.2, e.coeur2 + 0.3)), 0];
          out.push(ac("visiteuse", "visiteuse", DEVANT_BORNE, PI, pose, T < e.coeur2 ? F("normal", "doux", "doux", [0, 0.3]) : F("grand", "haut", "sourire", [0, -0.4])));
        } else {
          const tj2 = trajet([[tP, DEVANT_BORNE], [tP + 4.2, b]], T, PI);
          const pose = marche(tj2.s * 2.4, 0.6);
          pose.tete = [0, -0.25, 0];
          out.push(ac("visiteuse", "visiteuse", tj2.p, PI, pose, F("grand", "haut", "sourire", [0, -0.4])));
        }
      }
    }
    // visiteurs : devant les tableaux, sur l'escalier, qui traversent
    statue("h1", 11, [-10.0, 0, 7.0], -PI / 2, { haut: 0.1 });
    statue("h2", 12, [10.2, 0, 12.4], PI / 2, { haut: 0.15 });
    marcheur("h3", 13, [[7.0, 0, 18.0], [5.4, 0, 4.0], [1.8, 0, -2.6]], 0, 12, "f", false);
    marcheur("h4", 14, [[-5.0, 0, 1.0], [-6.2, 0, 13.0], [-3.0, 0, 18.5]], 2, 16);
    statue("h5", 15, [-9.6, 0, 14.6], -PI / 2 + 0.2, { haut: 0.15 });
    // la file à la borne (S2–S3) : deux visiteurs qui attendent
    // alarme : ils sursautent, regardent
    if (alarme(d, T) > 0) {
      for (const a2 of out) {
        if (a2.role !== "f") continue;
        const kS = Math.exp(-Math.max(0, T - e.toutes3) / 0.4);
        a2.pose = sursautP(a2.pose, kS);
        a2.ry = melA(a2.ry, versP(a2.p, DEVANT_BORNE), k01(T, e.toutes3 + 0.2, e.toutes3 + 0.8));
        a2.face = F("grand", "haut", "o", [0, 0]);
      }
    }
  }
  return out;
}

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesM, T: number): Act[] {
  const out: Act[] = [];
  for (const a of [narrateur(d, T), gardienne(d, T)]) if (a) out.push(a);
  out.push(...souvenirs(d, T), ...gardiens(d, T), ...figurants(d, T));
  return out;
}
export function acteur(d: DonneesM, T: number, id: string): Act | undefined {
  if (id === "nar") return narrateur(d, T) ?? undefined;
  if (id === "garde") return gardienne(d, T) ?? undefined;
  return acteurs(d, T).find((a) => a.id === id);
}

// ================================================================== Lampes torches
/** Faisceau d'une torche : origine (monde), direction (unitaire). */
export type Faisceau = { o: V3; dir: V3 };
export function faisceaux(d: DonneesM, T: number): Faisceau[] {
  const out: Faisceau[] = [];
  for (const id of ["nar", "garde"]) {
    const a = acteur(d, T, id);
    if (!a || !a.allumee || !a.tient?.includes("torche")) continue;
    const sq = squelette(a.p, a.ry, a.pose, a.ech ?? ECH, 0);
    const o = pt(sq.coudeG, [0, -0.62, 0.05]);
    const b = pt(sq.coudeG, [0, -1.4, 0.05]);
    const dx = b[0] - o[0];
    const dy = b[1] - o[1];
    const dz = b[2] - o[2];
    // le faisceau suit l'axe de l'avant-bras, ramené vers l'avant du personnage
    const fwd: V3 = [Math.sin(a.ry), 0, Math.cos(a.ry)];
    const nb = Math.hypot(dx, dy, dz) || 1;
    const v: V3 = [fwd[0] * 0.7 + (dx / nb) * 0.2, -0.62, fwd[2] * 0.7 + (dz / nb) * 0.2];
    const n = Math.hypot(v[0], v[1], v[2]) || 1;
    out.push({ o, dir: [v[0] / n, v[1] / n, v[2] / n] });
  }
  return out;
}
/** Main droite d'un acteur (monde) : pour la lueur de la poitrine (S9). */
export function mainD(a: Act): V3 {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? ECH, 0);
  return pt(sq.coudeD, [0, -0.48, 0]);
}
/** Poitrine du narrateur (monde). */
export function poitrine(a: Act): V3 {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? ECH, 0);
  return pt(sq.torse, [0, 0.62, 0.26]);
}
/** S9 : la poitrine du narrateur s'allume au rythme de la 214 (0..1 de présence). */
export function lueurPoitrine(d: DonneesM, T: number): number {
  const e = E(d);
  if (lieu(d, T) !== "salleNuit" || T < cut(d, 8, 0)) return 0;
  return k01(T, e.poitrine9 - 0.1, e.pour9 + 0.2);
}

// ================================================================== Décor qui change
/** Porte de service de la galerie (0 fermée → 1 ouverte). */
export function porteService(d: DonneesM, T: number): number {
  if (lieu(d, T) !== "galerie") return 0;
  return k01(T, cut(d, 3, 5) + 0.05, cut(d, 3, 5) + 0.55);
}
/** Ligne de lumière qui balaie la plaque de la borne (0..1 de la course, ou -1). */
export function balayage(d: DonneesM, T: number): number {
  const e = E(d);
  for (const [a, b] of [[e.main2 + 0.05, e.verre2 + 0.45], [e.pose3 + 0.02, e.toutes3 + 0.1]]) if (T >= a && T <= b) return (T - a) / (b - a);
  return -1;
}
/** La borne s'allume (plaque bleutée) quand une main est posée. */
export function borneOn(d: DonneesM, T: number): number {
  const e = E(d);
  return Math.max(fen(T, e.main2 - 0.1, e.main2 + 0.1, e.coeur2 + 0.2, e.coeur2 + 0.6), fen(T, e.pose3 - 0.1, e.pose3 + 0.1, cut(d, 3, 0), cut(d, 3, 0) + 0.2));
}
/** Graine stable pour les variations du décor. */
export const graine = (i: number) => alea(i);
void sursaut;
void mixP;
void TOUR;
