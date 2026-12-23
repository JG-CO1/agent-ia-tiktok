/**
 * « J'ai des sous-titres sous la tête, et ils disent la vérité » (humour-soustitres) — le TEMPS : découpage calé sur les mots, événements nommés,
 * places, et ce qui est ÉCRIT sous chaque tête à chaque instant (`barreDe`). PUR (aucun DOM). Indices des mots : `npx tsx scripts/mots.ts humour-soustitres`.
 */
import { f, horloge, t, type Donnees } from "../atelier/temps";
import { borne, k01, type V3 } from "../fleurs/poses";
import { trajet, type Trajet } from "../physique/mouvement";
export { dit, f, N, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3],
  ["s2p1", 1, 0], ["s2p2", 1, 8], ["s2p3", 1, 13],
  ["s3p1", 2, 0], ["s3p2", 2, 7], ["s3p3", 2, 8],
  ["s4p1", 3, 0], ["s4p2", 3, 4], ["s4p3", 3, 5],
  ["s5p1", 4, 0], ["s5p2", 4, 6], ["s5p3", 4, 7],
  ["s6p1", 5, 0], ["s6p2", 5, 3], ["s6p3", 5, 4],
  ["s7p1", 6, 0], ["s7p2", 6, 3],
  ["s8p1", 7, 0], ["s8p2", 7, 5], ["s8p3", 7, 7], ["s8p4", 7, 9],
  ["s9p1", 8, 0], ["s9p2", 8, 6], ["s9p3", 8, 7],
  ["s10p1", 9, 0], ["s10p2", 9, 4], ["s10p3", 9, 7],
  ["s11p1", 10, 0], ["s11p2", 10, 1], ["s11p3", 10, 4],
  ["s12p1", 11, 0], ["s12p2", 11, 3], ["s12p3", 11, 4], ["s12p4", 11, 5],
  ["s13p1", 12, 0], ["s13p2", 12, 4],
] as const;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/** sdb = salle de bains ; seuil = la porte de Sacha ; rue = la place du collège ; arret = l'arrêt de bus */
export type Lieu = "sdb" | "seuil" | "rue" | "salon" | "classe" | "boutique" | "arret" | "chambre";
const LIEU: Record<string, Lieu> = { s1: "sdb", s3: "salon", s4: "classe", s5: "boutique", s6: "arret", s7: "chambre", s9: "rue", s10: "rue", s11: "rue", s12: "rue", s13: "sdb" };
export const scene = (p: Plan): string => p.slice(0, p.indexOf("p"));
export function lieuDe(d: Donnees, T: number): Lieu {
  const p = H.seg(d, T);
  if (p === "s2p1") return "sdb"; if (p === "s2p2") return "seuil"; if (p === "s2p3") return "rue";
  if (p === "s8p1") return "chambre"; if (p.startsWith("s8")) return "rue";
  return LIEU[scene(p)];
}

// ------------------------------------------------------------------ Événements (s)
export type Ev = ReturnType<typeof calcul>;
const memo = new WeakMap<Donnees, Ev>();
export const E = (d: Donnees): Ev => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
function calcul(d: Donnees) {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const eff = c("s10p3");
  return {
    c, fc,
    /** il appuie sur la barre, elle remonte comme un ressort */ pousse: c("s1p2") + 0.35, remonte: c("s1p2") + 0.95,
    ouvre: c("s2p2") + 0.02,
    /** les vérités claquent, dans le silence qui suit la phrase */
    tapis: f(d, 2, 7) - 0.12, si: f(d, 3, 4) + 0.02, celle: f(d, 3, 4) + 0.3, envers: f(d, 4, 6) + 0.02, file: c("s6p2") + 0.12, parti: c("s6p2") + 0.22, chef: f(d, 6, 3) + 0.03,
    /** l'écharpe : cinq tours, bien serrés */ tour0: c("s8p1") + 0.05, tour1: fc("s8p1") - 0.2,
    /** la barre pousse sous le tissu */ bosse: c("s8p3") + 0.12, bosse2: c("s9p2") + 0.05,
    /** l'écharpe glisse, puis se déroule ; la barre jaillit */ glisse: c("s10p1") + 0.25, tombe: c("s10p2") + 0.1, eff,
    /** la barre géante se corrige toute seule */ corrige: f(d, 10, 3) + 0.05, degonfle: c("s11p3") + 0.12,
    /** sous Lise, tout petit */ coiffee: f(d, 11, 3) - 0.1, aussi: f(d, 11, 3) + 1.2,
    lit: c("s12p2") + 0.35, souffle: c("s12p3") + 0.05,
    /** la dernière barre, il la voit, il la cache, image 0 */ com: f(d, 12, 8) + 0.02, voit: f(d, 12, 8) + 0.5, cache: f(d, 12, 8) + 0.8, boucle: d.fin - 0.14,
    fin: d.fin,
  };
}

// ------------------------------------------------------------------ Ce qui est écrit
/** `t0` : l'instant où la barre claque ; `cap` : hauteur des capitales (u) ; `min` : barre fermée (« … ») */
export type Ecrit = { l: string[]; t0: number; cap?: number; vite?: number; tremble?: number };
/** Le sous-titre de vérité d'un habitant à l'instant T : null = rien à dire, la barre fermée porte trois points. */
export function barreDe(d: Donnees, T: number, id: string): Ecrit | null {
  const e = E(d), p = H.seg(d, T);
  switch (id) {
    case "sacha":
      if (p === "s1p1" || p === "s1p2" || p === "s2p1" || p === "s2p2" || p === "s2p3") return { l: ["AU SECOURS"], t0: -9, cap: 0.165, tremble: 1 };
      if (p === "s13p1") return null;
      if (p === "s13p2") return T >= e.boucle ? { l: ["AU SECOURS"], t0: -9, cap: 0.165, tremble: 1 } : T >= e.com ? { l: ["METS UN COM',", "STP"], t0: e.com, cap: 0.165 } : null;
      return null;
    case "tata": return T >= e.tapis ? { l: ["ON DIRAIT", "UN TAPIS"], t0: e.tapis, cap: 0.185, tremble: 0.4 } : null;
    case "prof": return T >= e.celle ? { l: ["SI.", "CELLE-LÀ."], t0: e.celle, cap: 0.19 } : T >= e.si ? { l: ["SI."], t0: e.si, cap: 0.24 } : null;
    case "vendeuse": return T >= e.envers ? { l: ["C'EST", "À L'ENVERS"], t0: e.envers, cap: 0.185, tremble: 0.4 } : null;
    case "chat": return T >= e.chef ? { l: ["C'EST MOI,", "L'CHEF"], t0: e.chef, cap: 0.17, vite: 0.42 } : null;
    case "lise": return p === "s12p2" || p === "s12p3" ? (T >= e.aussi ? { l: ["MOI AUSSI"], t0: e.aussi, cap: 0.185 } : T >= e.coiffee ? { l: ["J'SUIS COIFFÉE", "POUR TOI"], t0: e.coiffee, cap: 0.145 } : null) : null;
    case "affame": return { l: ["J'AI FAIM"], t0: -9, cap: 0.2 };
    case "serre1": case "serre2": return { l: ["J'AI OUBLIÉ", "SON PRÉNOM"], t0: -9, cap: 0.135 };
    case "passager": return { l: ["C'EST MA SŒUR", "QUI CONDUIT"], t0: -9, cap: 0.2, tremble: 1.2 };
  }
  return null;
}
/** ouverture de la barre : 0 = fermée (trois points), 1 = grande ouverte ; elle dépasse un peu puis se cale (elle « claque »). */
export function ouvre(w: Ecrit | null, T: number): number {
  if (!w) return 0; const dur = w.vite ?? 0.13, u = (T - w.t0) / dur; if (u <= 0) return 0; if (w.vite) return k01(u, 0, 1);
  return u < 1 ? 1.13 * k01(u, 0, 1) : 1 + 0.13 * Math.exp(-(u - 1) / 0.5) * Math.cos((u - 1) * 3.4);
}

// ------------------------------------------------------------------ Places
export const ECH = { sacha: 0.84, lise: 0.84, momo: 0.86, tata: 0.98, prof: 1.05, vendeuse: 0.98 } as const;
export const cap = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const S1: V3 = [0, 0, 0];
/** seuil : la porte est percée dans la façade z = −1 */
export const PORTE: V3 = [0, 0, -1.0], S2B: V3 = [0.02, 0, 0.25];
export const jSort = (d: Donnees): Trajet => trajet([[0, -2.3], [S2B[0], S2B[2]]], E(d).ouvre + 0.02, 0, { ry0: 0, ryFin: 0.05, arrivee: E(d).ouvre + 0.98 });
/** la rue : il marche vers nous, la ville autour */
export const jVille = (d: Donnees): Trajet => trajet([[-0.8, -3.4], [-0.72, 1.6]], E(d).c("s2p3") - 1.2, 1.7, { ry0: 0 });
export const SERRE1: V3 = [1.08, 0, -1.72], SERRE2: V3 = [2.42, 0, -1.72];
/** salon */
export const TATA: V3 = [-0.88, 0, -0.14], S3: V3 = [0.86, 0, 0.16];
/** classe */
export const PROF: V3 = [-0.88, 0, 0.0], S4: V3 = [0.84, 0, 0.1];
/** boutique */
export const VEND: V3 = [-0.88, 0, 0.0], S5: V3 = [0.84, 0, 0.12];
/** arrêt de bus */
export const MOMO0: V3 = [-0.82, 0, 0.1], S6: V3 = [0.84, 0, 0.12];
export const jMomo = (d: Donnees): Trajet => trajet([[MOMO0[0], MOMO0[2]], [-1.5, -2.2], [-1.35, -9], [-0.7, -25]], E(d).file, 9.5, { ry0: cap(MOMO0, S6) * 0.6, ryFin: 2.95 });
/** chambre : le trône du chat, Sacha à côté */
export const TRONE: V3 = [-0.85, 0, -0.1], H_TRONE = 1.12, S7: V3 = [0.86, 0, 0.12], S8: V3 = [0.92, 0, 0.2], E_CHAT = 1.12;
/** la place : il arrive d'en face en marchant comme un robot */
export const S9: V3 = [-0.8, 0, 0.14], L9: V3 = [0.82, 0, 0.1];
export const jRobot = (d: Donnees): Trajet => trajet([[-0.86, -7.4], [S9[0], S9[2]]], E(d).c("s8p2") - 0.5, 0, { ry0: 0, ryFin: 0.62, arrivee: E(d).c("s9p1") - 0.02 });
/** Lise arrive de la droite, au ralenti */
export const jLise = (d: Donnees): Trajet => trajet([[4.3, -2.1], [L9[0], L9[2]]], E(d).c("s9p1") - 0.75, 0, { ryFin: -0.55, arrivee: E(d).c("s9p1") + 1.15 });
export const RY_S9 = 0.62, RY_L9 = -0.55;
/** ils repartent côte à côte, vers nous */
export const jDuo = (d: Donnees, s: -1 | 1): Trajet => trajet([[s * 0.8, -4.2], [s * 0.8, 1.5]], E(d).c("s12p4") - 0.6, 1.45, { ry0: 0 });
export const S13 = S1;
/** glissement de l'écharpe 0..1, puis déroulé 0..1 */
export const glisse = (d: Donnees, T: number): number => 0.55 * k01(T, E(d).glisse, E(d).c("s10p2") + 0.05);
export const deroule = (d: Donnees, T: number): number => borne((T - E(d).tombe) / (E(d).eff - E(d).tombe + 0.35));
export { f as finDe, t as debutDe };
