/**
 * « Règle n°7 » (routes) — événements calés sur les MOTS du minutage (scène 0-based : la scène 1 est `mot(0, k)`), état des flèches (pivots), des trois panneaux « HIER / AVANT / TROP TARD »,
 * de la boutique qui s'efface à la craie, des cartes de craie de la rue d'enfance, des souvenirs, et personnages. PUR : aucun accès au DOM (chargé par node pour la bande son).
 * Acteurs nommés : « moi » (le narrateur, blouson brique, écharpe), « vieux » (canne), « dame » (parapluie), « boulanger » (toits), « voisine » (barque), « retour » (le passant qui revient sur ses pas),
 * « hN » (habitants : chacun son chemin, jamais deux fois la même rue), « nN » (passants du final), souvenirs : « m_mere », « m_enfant », « m_eN » (écoliers) ; « lueur » : la silhouette lumineuse de la mère.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import type { Etape, Habitant, Mode } from "../../ville/foule";
import { alea, entre, lisse } from "../../maths";
import { C1, C2, CANAL, POTEAUX, type Poteau } from "./monde";

type Mot = (s: number, k: number) => number;
export type Ev = Record<string, number>;
export const PI = Math.PI;
export const LOIN: V3 = [0, -60, 420];
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance) : les téléportations se font exactement là. */
export const coupe = (t: number) => t - AVANCE - 0.004;

// ------------------------------------------------------------------ Tenues
export const T_MOI: Tenue = { genre: "figurant", peau: "#F0C4A0", haut: "#B5452F", bas: "#2E3550", chaussures: "#3A2A26", cheveux: "#4A2E20" };
export const T_ENFANT: Tenue = { genre: "figurant", peau: "#F4CCAA", haut: "#C8553A", bas: "#3A4468", chaussures: "#5A3A2E", cheveux: "#4A2E20" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#EDC2A0", haut: "#3F6DB5", bas: "#35324E", chaussures: "#4A3A3A", cheveux: "#6A4428", longs: "#6A4428", manteau: "#3F6DB5" };
export const T_BOULANGER: Tenue = { genre: "figurant", peau: "#E8B48C", haut: "#F4EEE2", bas: "#5A5A6E", chaussures: "#3A2E2A", cheveux: "#3A2A20", tablier: "#FFFFFF" };
export const T_VOISINE: Tenue = { genre: "figurant", peau: "#D9A680", haut: "#8A5AA0", bas: "#4A3A5A", chaussures: "#3A2A30", cheveux: "#2A1D14", longs: "#2A1D14", robe: "#8A5AA0" };
export const T_VIEUX: Tenue = { genre: "figurant", peau: "#E4B894", haut: "#6A5A4A", bas: "#3E3A40", chaussures: "#2A2220", cheveux: "#D9D4CC", feutre: "#4A3E3A", manteau: "#6A5A4A" };
export const T_DAME: Tenue = { genre: "dame", peau: "#EBC09C", haut: "#8A4A6A", bas: "#4A3A50", chaussures: "#3A2A30", cheveux: "#C9C4C0", bas2: "#B8A8A8", robe: "#8A4A6A" };
const PEAUX = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE", "#A87A52"];
const HAUTS = ["#E8824A", "#5B5FA8", "#F2E6D0", "#C9566A", "#3F8A8A", "#E0A83A", "#8A6AB0", "#F0B890", "#6A7AB8", "#D8785A"];
const BAS = ["#3C3450", "#4A3A4E", "#2E2A4A", "#5A4A5A", "#3A3A56", "#6A5A52"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5", "#8A8A92"];
export const tenueHabitant = (i: number): Tenue => {
  const f = i % 3 === 1;
  const haut = HAUTS[(i * 3) % HAUTS.length];
  const ch = CHEV[(i * 5) % CHEV.length];
  return {
    genre: "figurant",
    peau: PEAUX[(i * 2) % PEAUX.length],
    haut,
    bas: BAS[(i + 2) % BAS.length],
    chaussures: "#2E2428",
    cheveux: ch,
    robe: f ? haut : undefined,
    longs: f ? ch : undefined,
    echarpe: i % 4 === 0 ? "#F2E6D0" : undefined,
    feutre: i % 5 === 3 ? "#4A3A4E" : undefined,
    sac: i % 6 === 2 ? "#8A5A3A" : undefined,
    manteau: i % 4 === 2 ? haut : undefined,
  };
};

// ------------------------------------------------------------------ Événements (instants des mots)
export function evenements(mot: Mot): Ev {
  return {
    s0: mot(0, 0), s1: mot(1, 0), s2: mot(2, 0), s3: mot(3, 0), s4: mot(4, 0), s5: mot(5, 0), s6: mot(6, 0), s7: mot(7, 0), s8: mot(8, 0),
    // scène 1 : la règle
    personne: mot(0, 3), deux: mot(0, 9), route: mot(0, 14), cest: mot(0, 15), sept: mot(0, 19),
    // scène 2 : la ville
    habitants: mot(1, 5), chaque: mot(1, 10), boulanger: mot(1, 12), toits: mot(1, 17), voisine: mot(1, 18), canal: mot(1, 22), etsi: mot(1, 23), reviens: mot(1, 26), panneaux: mot(1, 30), tournent: mot(1, 32),
    // scène 3 : désobéir, le souvenir de l'école
    moi: mot(2, 0), desobeir: mot(2, 3), jeveux: mot(2, 4), route3: mot(2, 8), chaquesoir: mot(2, 12), maman: mot(2, 15), apres: mot(2, 16), dans: mot(2, 18), cest3: mot(2, 21), toujours: mot(2, 22), meme: mot(2, 24),
    // scène 4 : le vieil homme, la dame
    vieil: mot(3, 0), attrape: mot(3, 3), bras: mot(3, 5), guil1: mot(3, 7), ne: mot(3, 8), petit: mot(3, 12), finVieux: mot(3, 13), une: mot(3, 14), dame: mot(3, 15), guil2: mot(3, 17), les4: mot(3, 18), aiment: mot(3, 20), finDame: mot(3, 23), je4: mot(3, 24), continue: mot(3, 25),
    // scène 5 : la ville se défait
    carrefour: mot(4, 1), fleches: mot(4, 5), pivotent: mot(4, 7), deuxieme: mot(4, 8), boutique: mot(4, 10), efface: mot(4, 12), comme: mot(4, 13), dessin: mot(4, 15), craie: mot(4, 18), lesp: mot(4, 19), indiquent: mot(4, 21), hier: mot(4, 23), avant: mot(4, 26), trop: mot(4, 29), tard: mot(4, 31), je5: mot(4, 33), cours: mot(4, 34),
    // scène 6 : la rue d'enfance
    soudain: mot(5, 1), elle: mot(5, 2), la6: mot(5, 5), enfance: mot(5, 9), notre: mot(5, 10), maison: mot(5, 11), mais: mot(5, 12), murs: mot(5, 15), des6: mot(5, 16), traits: mot(5, 17), craie6: mot(5, 19), dizaines: mot(5, 20), chemins: mot(5, 23), tous: mot(5, 24), differents: mot(5, 25), traces: mot(5, 26), maman6: mot(5, 28),
    // scène 7 : les détours de maman
    regle7: mot(6, 6), non: mot(6, 7), chaque7: mot(6, 8), elle7: mot(6, 10), detour: mot(6, 13), pour: mot(6, 14), trajet: mot(6, 17), dure: mot(6, 18), longtemps: mot(6, 22), savait: mot(6, 23), que7: mot(6, 25), grandissais: mot(6, 27),
    // scène 8 : lâcher
    rentrer: mot(7, 5), elle8: mot(7, 8), enfermer: mot(7, 11), hier8: mot(7, 13), moi8: mot(7, 14), refusais: mot(7, 16), grandir: mot(7, 18), besoin: mot(7, 19), cette: mot(7, 24), rue8: mot(7, 25), retrouver: mot(7, 28), marche: mot(7, 29), chacun: mot(7, 32), detours: mot(7, 35),
    // scène 9 : l'appel
    huit: mot(8, 6), abonne: mot(8, 8), rendez: mot(8, 9), demain: mot(8, 10), et: mot(8, 11), toi: mot(8, 12), quel: mot(8, 13), fois: mot(8, 18),
  };
}

// ------------------------------------------------------------------ Souvenirs
/** 1 : la sortie de l'école (scène 3) ; 2 : les détours (scène 7) ; 0 : le présent. */
export function souvenir(T: number, ev: Ev): 0 | 1 | 2 {
  if (T >= coupe(ev.jeveux) && T < coupe(ev.dans)) return 1;
  if (T >= coupe(ev.non) && T < coupe(ev.s7)) return 2;
  return 0;
}
export const bornesSouvenirs = (ev: Ev): Array<[number, number]> => [[coupe(ev.jeveux), coupe(ev.dans)], [coupe(ev.non), coupe(ev.s7)]];

// ------------------------------------------------------------------ Flèches
/** Ressort : 0 → 1 avec un dépassement qui s'amortit (le bois qui claque puis se cale). */
export const ressort = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.cos(k * 2.5 * PI) * Math.exp(-4 * k));
/** Le poteau près duquel le passant revient sur ses pas (scène 2). */
export const POTEAU_RETOUR = POTEAUX.find((p) => p.p[0] === 2.9 && p.p[2] === -24)?.id ?? -1;
/** Le grand poteau du carrefour 1. */
export const POTEAU_C1 = POTEAUX.find((p) => p.zone === "c1" && p.fleches.length === 4)?.id ?? -1;
type Pivot = { t: number; q: number; d: number };
/** Pivots d'une flèche : instants, nombre de quarts de tour (signé), durée. Tout vient des mots. */
export function pivots(p: Poteau, k: number, ev: Ev): Pivot[] {
  const a = (n: number) => alea(p.id * 7.3 + k * 3.1 + n * 11.7);
  const sens = a(1) > 0.5 ? 1 : -1;
  const out: Pivot[] = [];
  if (p.zone === "place") {
    // accroche : des dizaines de flèches pivotent d'un coup, par vagues
    out.push({ t: 0.22 + a(2) * 1.35, q: sens * (1 + Math.floor(a(3) * 3)), d: 0.5 });
    out.push({ t: ev.deux + 0.1 + a(4) * 0.9, q: -sens * (1 + Math.floor(a(5) * 2)), d: 0.5 });
    if (a(6) > 0.4) out.push({ t: ev.cest + 0.25 + a(7) * 0.7, q: sens, d: 0.45 });
    // il fait demi-tour vers la Grand-rue : les flèches se détournent sur son passage
    out.push({ t: ev.toujours + 0.25 + Math.max(0, (6 - p.p[2]) / 14) * 0.9 + a(8) * 0.2, q: sens * 2, d: 0.55 });
  } else if (p.zone === "rue") {
    if (p.id === POTEAU_RETOUR) {
      out.push({ t: ev.reviens + 0.5 + k * 0.12, q: sens, d: 0.45 });
      out.push({ t: ev.panneaux + 0.12 + k * 0.38, q: sens * 3, d: 0.7 });
    } else {
      out.push({ t: ev.tournent + a(2) * 0.6, q: sens, d: 0.5 });
      out.push({ t: ev.aiment + a(3) * 0.5, q: -sens, d: 0.5 });
    }
  } else if (p.zone === "c1") {
    out.push({ t: ev.fleches + 0.02 + k * 0.13 + (p.id % 3) * 0.1, q: sens * 5, d: 0.95 });
    out.push({ t: ev.pivotent + 0.42 + k * 0.08, q: -sens * 2, d: 0.5 });
  } else if (p.zone === "c2") {
    out.push({ t: ev.deuxieme + 0.15 + a(2) * 0.5, q: sens * 2, d: 0.55 });
    out.push({ t: ev.efface + 0.1 + a(3) * 0.9, q: -sens * 3, d: 0.7 });
  }
  return out;
}
/** Angle d'une flèche (lacet autour du poteau) et affaissement (roulis de la planche). */
export function angleFleche(p: Poteau, k: number, T: number, ev: Ev): { a: number; roulis: number } {
  const f = p.fleches[k];
  if (p.zone === "neuf") {
    // de travers, elles se redressent et montrent le chemin neuf (vers l'est) quand il lâche le mur
    const t0 = ev.cette - 0.1 + alea(p.id * 3.3 + k) * 0.9 + Math.max(0, p.p[0] - 6) * 0.045;
    const r = ressort((T - t0) / 0.6);
    const tordu = f.a0 + 0.12 * Math.sin(T * 1.3 + p.id + k);
    let d = 0 - f.a0;
    while (d > PI) d -= 2 * PI;
    while (d < -PI) d += 2 * PI;
    return { a: tordu + (d - 0.12 * Math.sin(T * 1.3 + p.id + k)) * r, roulis: (0.5 - alea(p.id + k * 5)) * 0.9 * (1 - r) };
  }
  let a = f.a0;
  for (const pv of pivots(p, k, ev)) a += pv.q * (PI / 2) * ressort((T - pv.t) / pv.d);
  // frémissement avant un pivot proche (le bois qui grince)
  return { a, roulis: 0 };
}
/** Bascule des trois grands panneaux (0 → π) : « HIER », « AVANT », « TROP TARD ». */
export const instantsBascule = (ev: Ev): number[] => [ev.hier - 0.1, ev.avant - 0.1, ev.trop - 0.12];
export function bascule(i: number, T: number, ev: Ev): number {
  return PI * ressort((T - instantsBascule(ev)[i]) / 0.5);
}
/** Instants des claquements de flèches (pour la bande son) : [instant, force]. */
export function clacs(ev: Ev): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const t of [0.24, 0.5, 0.74, 1.0, 1.28, 1.55]) out.push([t, 0.8]);
  for (const dt of [0.12, 0.4, 0.72, 1.0]) out.push([ev.deux + dt, 0.7]);
  out.push([ev.cest + 0.3, 0.4], [ev.cest + 0.7, 0.35]);
  out.push([ev.reviens + 0.5, 0.5]);
  for (let k = 0; k < 3; k++) out.push([ev.panneaux + 0.12 + k * 0.38, 0.8]);
  for (const dt of [0.3, 0.6, 0.9, 1.15]) out.push([ev.toujours + dt, 0.5]);
  out.push([ev.aiment + 0.1, 0.4], [ev.aiment + 0.4, 0.35]);
  for (let k = 0; k < 5; k++) out.push([ev.fleches + 0.02 + k * 0.13, 0.9]);
  out.push([ev.pivotent + 0.42, 0.7], [ev.pivotent + 0.6, 0.6]);
  out.push([ev.deuxieme + 0.2, 0.6], [ev.deuxieme + 0.5, 0.5], [ev.efface + 0.2, 0.5], [ev.efface + 0.7, 0.5]);
  return out;
}

// ------------------------------------------------------------------ La boutique qui s'efface
/** `solide` : opacité des murs ; `trait` : opacité du dessin à la craie ; `chute` : secondes écoulées depuis que le dessin tombe en poussière (< 0 : pas encore). */
export function boutique(T: number, ev: Ev): { solide: number; trait: number; chute: number } {
  const tChute = ev.comme + 0.3;
  return { solide: 1 - lisse(entre(T, ev.efface - 0.08, ev.efface + 0.6)), trait: lisse(entre(T, ev.efface - 0.12, ev.efface + 0.3)), chute: T - tChute };
}
export const tChuteBoutique = (ev: Ev) => ev.comme + 0.3;

// ------------------------------------------------------------------ La craie de la rue d'enfance
/** Révélation (0 → 1) d'une carte murale : `rang` = ordre d'apparition (les plus proches de lui d'abord). Pendant le souvenir des détours, tout est tracé. */
export function craieMur(rang: number, T: number, ev: Ev): number {
  if (T < ev.des6 - 0.4) return 0;
  return entre(T, ev.des6 - 0.3 + rang * 0.2, ev.des6 + 0.4 + rang * 0.2);
}
export function craieSol(rang: number, T: number, ev: Ev): number {
  if (T < ev.des6 - 0.4) return 0;
  return entre(T, ev.dizaines - 0.25 + rang * 0.16, ev.dizaines + 0.5 + rang * 0.16);
}
/** Le trait que la mère trace au sol dans le souvenir (0 → 1). */
export const traitSouvenir = (T: number, ev: Ev) => 0.35 + 0.65 * entre(T, coupe(ev.non), coupe(ev.elle7) + 0.1);

// ------------------------------------------------------------------ La silhouette lumineuse
/** Présence (0 → 1) de la silhouette de la mère ; elle se fond ensuite dans les traces de pas. */
export function lueurMere(T: number, ev: Ev): number {
  return lisse(entre(T, ev.marche - 0.3, ev.marche + 0.45)) * (1 - lisse(entre(T, ev.detours - 0.05, ev.detours + 0.7)));
}
/** Les traces de pas deviennent lumineuses (0 → 1) quand elle s'y fond. */
export const tracesLumineuses = (T: number, ev: Ev) => lisse(entre(T, ev.detours - 0.05, ev.detours + 0.8));
/** Lumière dorée qui jaillit quand la rue d'enfance apparaît (0 → 1). */
export const revelation = (T: number, ev: Ev) => lisse(entre(T, ev.soudain - 0.2, ev.elle + 0.3));

// ------------------------------------------------------------------ La barque de la voisine
export const zBarque = (T: number) => -34.3 + 0.55 * Math.min(Math.max(T, 0), 50);
export const Y_BARQUE = CANAL.eau + 0.3;

// ------------------------------------------------------------------ Trajets
type Opt = { ry?: number; mode?: Mode; objet?: string };
function trajet() {
  const e: Etape[] = [];
  let p: V3 = LOIN;
  let ry: number | undefined;
  const api = {
    /** Apparaît (ou se téléporte) en `np` à l'instant `t`. */
    en(t: number, np: V3, o: Opt = {}) {
      if (e.length) e.push({ t: t - 0.002, p, mode: "debout", ry });
      p = np;
      ry = o.ry;
      e.push({ t, p, mode: o.mode ?? "debout", ry: o.ry, objet: o.objet });
      return api;
    },
    /** Marche (ou court) de `t0` à `t1` jusqu'à `np`. */
    va(t0: number, t1: number, np: V3, o: Opt = {}) {
      const der = e[e.length - 1];
      if (der && der.t >= t0 - 1e-6) der.mode = o.mode ?? "marche";
      else e.push({ t: t0, p, mode: o.mode ?? "marche" });
      p = np;
      ry = o.ry;
      e.push({ t: t1, p, mode: "debout", ry: o.ry });
      return api;
    },
    fin: () => e,
  };
  return api;
}

// ------------------------------------------------------------------ Le réseau des rues (les habitants : chacun son chemin)
type Noeud = { x: number; z: number; quai?: boolean };
const N: Record<string, Noeud> = {
  A: { x: -34, z: 0 }, B: { x: 0, z: 0 }, C: { x: 27, z: 0, quai: true }, Cq: { x: 41, z: 0, quai: true },
  D: { x: -34, z: C1 }, E: { x: 0, z: C1 }, F: { x: 27, z: C1, quai: true }, Fq: { x: 41, z: C1, quai: true },
  G: { x: -34, z: C2 }, H: { x: 0, z: C2 }, I: { x: 27, z: C2, quai: true }, Iq: { x: 41, z: C2, quai: true },
};
const ARETES: Array<[string, string]> = [
  ["A", "B"], ["B", "C"], ["C", "Cq"], ["D", "E"], ["E", "F"], ["F", "Fq"], ["G", "H"], ["H", "I"], ["I", "Iq"],
  ["A", "D"], ["D", "G"], ["B", "E"], ["E", "H"], ["C", "F"], ["F", "I"], ["Cq", "Fq"], ["Fq", "Iq"],
];
const voisins = (n: string) => ARETES.filter(([a, b]) => a === n || b === n).map(([a, b]) => (a === n ? b : a));
const cleArete = (a: string, b: string) => (a < b ? `${a}-${b}` : `${b}-${a}`);
/** Réservations : pendant ces intervalles, les habitants n'entrent pas dans ces rues ni sur ces carrefours (les scènes du narrateur s'y jouent). */
function reserve(ev: Ev) {
  const noeuds: Record<string, Array<[number, number]>> = { B: [[-3, 4.8]], E: [[ev.s4 - 1.5, ev.deuxieme + 0.5]], H: [[ev.deuxieme - 1.2, ev.hier + 0.5]] };
  const aretes: Record<string, Array<[number, number]>> = { "B-E": [[-99, 999]], "E-H": [[ev.s4, ev.lesp + 0.5]] };
  const touche = (l: Array<[number, number]> | undefined, t0: number, t1: number) => !!l && l.some(([a, b]) => t1 > a && t0 < b);
  return { noeud: (n: string, t: number) => touche(noeuds[n], t - 0.5, t + 0.5), arete: (a: string, b: string, t0: number, t1: number) => touche(aretes[cleArete(a, b)], t0, t1) };
}
/** Un habitant suit une suite de carrefours (imposés d'abord, puis au hasard), sans jamais reprendre deux fois la même rue. */
function parcours(i: number, depart: string[], t0: number, vitesse: number, ox: number, oz: number, ev: Ev, libre = false): Etape[] {
  const R = reserve(ev);
  const pos = (n: string): V3 => [N[n].x + (N[n].quai ? ox * 0.38 : ox), 0, N[n].z + oz];
  const e: Etape[] = [];
  const prises = new Set<string>();
  let t = t0;
  let ici = depart[0];
  e.push({ t, p: pos(ici), mode: "marche" });
  let k = 1;
  let garde = 0;
  while (t < 80 && garde++ < 60) {
    let suiv: string | undefined;
    if (k < depart.length) suiv = depart[k++];
    else {
      const cand = voisins(ici).filter((n) => {
        const d = Math.hypot(N[n].x - N[ici].x, N[n].z - N[ici].z) / vitesse;
        return !R.arete(ici, n, t, t + d) && !R.noeud(n, t + d) && (libre || cleArete(ici, n) !== "B-E");
      });
      const neuves = cand.filter((n) => !prises.has(cleArete(ici, n)));
      const choix = neuves.length ? neuves : cand;
      if (!choix.length) {
        // rien de libre : il attend un peu (regarde les panneaux)
        e[e.length - 1].mode = "debout";
        t += 2.5;
        e.push({ t, p: pos(ici), mode: "marche" });
        continue;
      }
      suiv = choix[Math.floor(alea(i * 17.3 + e.length * 5.1) * choix.length) % choix.length];
    }
    prises.add(cleArete(ici, suiv));
    t += Math.hypot(N[suiv].x - N[ici].x, N[suiv].z - N[ici].z) / vitesse;
    e.push({ t, p: pos(suiv), mode: "marche" });
    ici = suiv;
  }
  e[e.length - 1].mode = "debout";
  return e;
}

// ------------------------------------------------------------------ Personnages
export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const c = (k: string) => coupe(ev[k]);

  // ---- le narrateur
  const m = trajet();
  m.en(0, [-4.6, 0, 2.6], { ry: PI }); // scène 1 : devant le panneau de la règle
  m.en(c("s2"), [0.4, 0, 4.5], { ry: 0 }); // scène 3 : face à l'école
  m.va(ev.toujours + 0.15, c("s3") - 0.01, [0.3, 0, 0.7]); // demi-tour, vers la Grand-rue
  m.en(c("s3"), [0.3, 0, -18.8]);
  m.va(c("s3"), ev.attrape + 0.12, [0.3, 0, -21.8], { ry: PI }); // le vieil homme l'arrête
  m.va(ev.je4 + 0.12, c("s4") - 0.01, [0.3, 0, -24.3]); // « Je continue. »
  m.en(c("s4"), [0.3, 0, -34.5]);
  m.va(c("s4"), ev.fleches - 0.15, [0.3, 0, -38.2], { ry: PI }); // carrefour 1
  m.en(c("deuxieme"), [-0.6, 0, -72.6]);
  m.va(c("deuxieme"), ev.boutique + 0.1, [-0.6, 0, -75.6], { ry: PI }); // carrefour 2
  m.en(c("lesp"), [0, 0, -87]);
  m.va(c("lesp"), ev.je5 - 0.1, [0, 0, -97.2]); // sous les panneaux « HIER », « AVANT », « TROP TARD »
  m.en(c("je5"), [0, 0, -100.5]);
  m.va(c("je5"), c("s5") - 0.01, [0, 0, -107.6], { mode: "course" }); // « Je cours. »
  m.en(c("s5"), [0, 0, -112.8]);
  m.va(c("s5"), ev.elle - 0.08, [0, 0, -121.8], { mode: "course", ry: PI }); // il débouche sous l'arche
  m.va(ev.la6 + 0.25, c("mais") - 0.01, [0, 0, -125.2]); // quelques pas, lentement
  m.en(c("mais"), [-0.6, 0, -134.2]);
  m.va(c("mais"), ev.des6 - 0.12, [-3.15, 0, -136], { ry: PI + 0.5 }); // vers le mur
  m.va(ev.besoin + 0.2, c("rue8") - 0.01, [-1.3, 0, -138.5]); // il lâche le mur et s'éloigne
  m.en(c("rue8"), [3.0, 0, -157.0]);
  m.va(c("rue8"), c("marche") - 0.01, [6.0, 0, -158.2]); // il entre dans la ruelle
  m.en(c("marche"), [8.0, 0, -158.4]);
  m.va(c("marche"), c("s8") - 0.01, [14.0, 0, -158.4]); // le chemin neuf
  m.en(c("s8"), [20.5, 0, -158.2]);
  m.va(c("s8"), c("s8") + 9, [20.5 + 2.55 * 9, 0, -158.2]);
  out.push({ id: "moi", tenue: T_MOI, etapes: m.fin(), graine: 1 });

  // ---- la silhouette lumineuse de la mère (à sa gauche, côté nord de la ruelle)
  const l = trajet();
  l.en(0, LOIN);
  l.en(c("marche"), [7.4, 0, -160.2]);
  l.va(c("marche"), c("s8") - 0.01, [13.4, 0, -160.2]);
  l.en(c("s8"), LOIN);
  out.push({ id: "lueur", tenue: T_MERE, etapes: l.fin(), graine: 3, fantome: true });

  // ---- le vieil homme et la dame (scène 4)
  const v = trajet();
  v.en(0, LOIN);
  v.en(c("dans"), [2.5, 0, -24.8], { ry: PI * 0.1 });
  v.va(c("s3") - 1.7, ev.vieil + 0.35, [1.75, 0, -21.5], { ry: -PI / 2 - 0.85 });
  v.en(c("deuxieme"), LOIN);
  out.push({ id: "vieux", tenue: T_VIEUX, etapes: v.fin(), graine: 5 });
  const d = trajet();
  d.en(0, LOIN);
  d.en(c("dans"), [2.8, 0, -26.5], { ry: -0.49 });
  d.en(c("deuxieme"), LOIN);
  out.push({ id: "dame", tenue: T_DAME, etapes: d.fin(), graine: 7 });

  // ---- le passant qui revient sur ses pas (scène 2)
  const r = trajet();
  r.en(0, LOIN);
  r.en(c("boulanger"), [2.2, 0, -17.6]);
  r.va(c("boulanger"), ev.reviens - 0.05, [2.2, 0, -25.6], { ry: PI });
  r.va(ev.reviens + 0.45, ev.panneaux - 0.1, [2.2, 0, -24.2], { ry: 0.5 });
  r.va(ev.s2 + 0.3, c("jeveux") - 0.2, [2.4, 0, -19.5]);
  r.en(c("jeveux"), LOIN);
  out.push({ id: "retour", tenue: { ...tenueHabitant(4), haut: "#3F8A8A", feutre: undefined, echarpe: "#F2E6D0" }, etapes: r.fin(), graine: 9 });

  // ---- le boulanger, sur les toits (allers et retours)
  const b = trajet();
  const TY = 9.42;
  b.en(0, [-9, TY, -16], { objet: "pains" });
  b.va(0, 6.9, [-9, TY, -34.4]);
  b.va(7.0, 14.2, [-9, TY, -15.6]);
  b.va(14.6, 21.6, [-9, TY, -34.4]);
  b.va(22.0, 29.0, [-9, TY, -15.6]);
  b.va(29.4, 36.4, [-9, TY, -34.4]);
  out.push({ id: "boulanger", tenue: T_BOULANGER, etapes: b.fin(), graine: 11 });

  // ---- la voisine, debout à l'arrière de sa barque
  out.push({ id: "voisine", tenue: T_VOISINE, graine: 13, etapes: [{ t: 0, p: [CANAL.xc, Y_BARQUE, zBarque(0) - 1.3], mode: "marche" }, { t: 50, p: [CANAL.xc, Y_BARQUE, zBarque(50) - 1.3], mode: "debout", ry: 0 }] });

  // ---- les habitants : six chemins imposés qui se croisent au carrefour 1 (scène 2), puis chacun son chemin
  const imposes: Array<[string[], number, number, number, number]> = [
    // carrefours, instant de passage au carrefour 1, vitesse, décalages
    [["B", "E", "D", "A"], 7.5, 2.9, -1.7, 1.6],
    [["B", "E", "F", "C"], 9.3, 2.8, 1.8, -1.5],
    [["B", "E", "H", "G"], 5.6, 3.0, -2.0, -1.9],
    [["D", "E", "F", "Fq"], 8.0, 2.7, 1.5, -1.7],
    [["H", "E", "D", "G"], 8.6, 2.9, 2.0, 1.8],
    [["F", "E", "H", "I"], 7.0, 3.1, -1.5, 1.4],
  ];
  imposes.forEach(([noeuds, tE, vit, ox, oz], i) => {
    const d0 = Math.hypot(N[noeuds[1]].x - N[noeuds[0]].x, N[noeuds[1]].z - N[noeuds[0]].z) / vit;
    out.push({ id: `h${i}`, tenue: tenueHabitant(i), etapes: parcours(i, noeuds, tE - d0, vit, ox, oz, ev), graine: 20 + i * 3 });
  });
  const DEPARTS = ["A", "C", "D", "F", "G", "I", "Cq", "Fq", "Iq", "H", "A", "G", "C", "I"];
  for (let i = 0; i < 14; i++) {
    const s = alea(i * 3.7) > 0.5 ? 1 : -1;
    const ox = s * (1.3 + alea(i * 5.1) * 0.7);
    const oz = (alea(i * 9.3) > 0.5 ? 1 : -1) * (1.3 + alea(i * 2.9) * 0.6);
    out.push({ id: `h${i + 6}`, tenue: tenueHabitant(i + 6), etapes: parcours(i + 6, [DEPARTS[i]], -4 - alea(i * 7.7) * 10, 2.5 + alea(i * 4.3) * 0.7, ox, oz, ev), graine: 40 + i * 3 });
  }

  // ---- les passants du final (quais et rue neuve)
  const finaux: Array<[V3, V3, number, number]> = [
    [[27.2, 0, -118], [27.2, 0, -151], 52, 74],
    [[41.0, 0, -190], [41.0, 0, -164.5], 55, 74],
    [[100, 0, -156.4], [58, 0, -156.4], 58, 75],
    [[55, 0, -159.8], [96, 0, -159.8], 57, 75],
    [[41.2, 0, -151], [41.2, 0, -124], 60, 75],
    [[66, 0, -157.6], [92, 0, -157.2], 60, 75],
  ];
  finaux.forEach(([a, bb, t0, t1], i) => {
    out.push({ id: `n${i}`, tenue: tenueHabitant(i + 23), graine: 70 + i * 3, etapes: [{ t: 0, p: LOIN, mode: "debout" }, { t: t0 - 0.002, p: LOIN, mode: "debout" }, { t: t0, p: a, mode: "marche" }, { t: t1, p: bb, mode: "debout" }] });
  });

  // ---- souvenir 1 : la sortie de l'école, main dans la main
  const c0 = c("jeveux");
  const fin1 = c("dans");
  const me = trajet();
  const en = trajet();
  me.en(0, LOIN);
  en.en(0, LOIN);
  me.en(c0, [0.95, 0, 10.4]);
  me.va(c0, fin1, [0.95, 0, 1.6]);
  en.en(c0, [-0.95, 0, 10.4]);
  en.va(c0, fin1, [-0.95, 0, 1.6]);
  // ---- souvenir 2 : les détours
  const c1 = c("non");
  const c2 = c("elle7");
  const c3 = c("pour");
  const c4 = c("dure");
  const c5 = c("longtemps");
  const fin2 = c("s7");
  // elle trace un nouveau chemin à la craie, au sol
  me.en(c1, [-2.5, 0, -130.4], { ry: PI / 2 - 0.25 });
  en.en(c1, [-2.75, 0, -132.1], { ry: PI / 2 - 0.05 });
  // au carrefour : elle tourne exprès ailleurs, il rit et file devant
  me.en(c2, [-0.9, 0, -35.5]);
  me.va(c2, c2 + 0.42, [-0.9, 0, -36.9], { ry: PI });
  me.va(ev.detour + 0.05, c3 - 0.01, [0.1, 0, -37.6]);
  en.en(c2, [1.0, 0, -35.5]);
  en.va(c2, c2 + 0.42, [1.0, 0, -36.9], { ry: PI });
  en.va(ev.detour - 0.12, c3 - 0.01, [2.3, 0, -38.6], { mode: "course" });
  // le long du canal : lui en équilibre sur la margelle
  me.en(c3, [26.95, 0, -35.6]);
  me.va(c3, c4 - 0.01, [26.95, 0, -33.3]);
  en.en(c3, [28.55, 0.28, -35.6]);
  en.va(c3, c4 - 0.01, [28.55, 0.28, -33.3]);
  // par les toits
  me.en(c4, [-8.1, TY, -21.4]);
  me.va(c4, c5 - 0.01, [-8.1, TY, -23.5]);
  en.en(c4, [-10.0, TY, -21.4]);
  en.va(c4, c5 - 0.01, [-10.0, TY, -23.5]);
  // la passerelle (la hauteur suit le dos d'âne : voir persos)
  me.en(c5, [30.4, 0, -21.4]);
  me.va(c5, ev.que7 + 0.2, [34.0, 0, -21.4], { ry: PI / 2 });
  en.en(c5, [30.4, 0, -23.2]);
  en.va(c5, ev.que7 + 0.2, [34.0, 0, -23.2], { ry: PI / 2 });
  me.en(fin2, LOIN);
  en.en(fin2, LOIN);
  out.push({ id: "m_mere", tenue: T_MERE, etapes: me.fin(), graine: 15 });
  out.push({ id: "m_enfant", tenue: T_ENFANT, etapes: en.fin(), graine: 17, echelle: 0.62 });
  // les écoliers qui s'égaillent
  const ecoliers: Array<[V3, V3, Mode]> = [
    [[-1.6, 0, 11.3], [-11.5, 0, 10.9], "course"],
    [[1.8, 0, 11.4], [10.5, 0, 11.0], "marche"],
    [[-0.4, 0, 11.9], [-5.4, 0, 7.4], "marche"],
  ];
  ecoliers.forEach(([a, bb, mode], i) => {
    out.push({ id: `m_e${i}`, tenue: { ...tenueHabitant(i + 31), sac: undefined, feutre: undefined, manteau: undefined }, graine: 90 + i * 3, echelle: 0.6 + 0.04 * i, etapes: [{ t: 0, p: LOIN, mode: "debout" }, { t: c0 - 0.002, p: LOIN, mode: "debout" }, { t: c0, p: a, mode }, { t: fin1 + 0.4, p: bb, mode: "debout" }, { t: fin1 + 0.5, p: LOIN, mode: "debout" }] });
  });
  void [C2];
  return out;
}
