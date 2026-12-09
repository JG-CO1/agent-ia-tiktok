/**
 * « Règle n°6 » — événements calés sur les MOTS du minutage (scène 0-based : la scène 1 est `mot(0, k)`), état de la ligne (position, vigueur, battements de cœur), souvenir
 * (incendie d'il y a trente ans puis vague de givre) et personnages.
 * Acteurs nommés : « moi » (le narrateur, blouson moutarde), « mamie » (grand-mère, cardigan bleu), voisins rouges « r1… » et bleus « b1… », la foule de la rue « c1… »,
 * souvenir : « f_mamie » (grand-mère jeune) et « f_k » (habitants qui fuient).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode } from "../../ville/foule";
import { alea, entre, lisse } from "../../maths";
import { BALCON, PORCHE } from "./monde";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
export const LOIN: V3 = [0, 0, -420];
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance) : les téléportations se font exactement là. */
export const coupe = (t: number) => t - AVANCE - 0.004;

// ------------------------------------------------------------------ Tenues
export const T_MOI: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#E0A62C", bas: "#2A3A5A", chaussures: "#2A211B", cheveux: "#3A2A1E" };
export const T_MAMIE: Tenue = { genre: "dame", peau: "#EBC09C", haut: "#5C8CD6", bas: "#E8EEF8", chaussures: "#4A5A7A", cheveux: "#E4E8F0", bas2: "#B8CCE8", echarpe: "#BFE0FF" };
export const T_MAMIE_JEUNE: Tenue = { ...T_MAMIE, cheveux: "#5A3A28", echarpe: "#BFE0FF" };
const PEAUX = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE", "#A87A52"];
const HAUTS_R = ["#E8502C", "#C8381C", "#F08A2C", "#B8482A", "#8A3A2A", "#FFB040", "#D8602C", "#A83A32"];
const HAUTS_B = ["#E8F4FF", "#7FB8E8", "#3C6EC0", "#BFE0F4", "#5A8ECC", "#FFFFFF", "#2E5AA0", "#9CC8EC"];
const BAS = ["#3C3430", "#4A3A2E", "#2E2A3A", "#3A3A46", "#5A4A3A", "#2A323C"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5", "#8A8A92"];
export const tenueRouge = (i: number, o: Partial<Tenue> = {}): Tenue => {
  const f = i % 3 === 1;
  const haut = HAUTS_R[(i * 5) % HAUTS_R.length];
  return { genre: "figurant", peau: PEAUX[(i * 2) % PEAUX.length], haut, bas: BAS[(i + 2) % BAS.length], chaussures: "#2A1E1A", cheveux: CHEV[(i * 5) % CHEV.length], robe: f ? haut : undefined, bas2: f ? PEAUX[(i * 2) % PEAUX.length] : undefined, longs: f && i % 2 ? CHEV[(i * 5) % CHEV.length] : undefined, ...o };
};
export const tenueBleue = (i: number, o: Partial<Tenue> = {}): Tenue => {
  const haut = HAUTS_B[(i * 3) % HAUTS_B.length];
  return { genre: "figurant", peau: PEAUX[(i * 2 + 1) % PEAUX.length], haut, bas: "#2E3E66", chaussures: "#E8EEF8", cheveux: CHEV[(i * 3) % CHEV.length], capuche: i % 2 ? haut : undefined, echarpe: i % 3 === 0 ? "#FFFFFF" : undefined, ...o };
};

// ------------------------------------------------------------------ Événements (instants des mots)
export function evenements(mot: Mot): Record<string, number> {
  return {
    s0: mot(0, 0), s1: mot(1, 0), s2: mot(2, 0), s3: mot(3, 0), s4: mot(4, 0), s5: mot(5, 0), s6: mot(6, 0), s7: mot(7, 0), s8: mot(8, 0), s9: mot(9, 0),
    // scène 1 : la règle
    regle: mot(0, 0), ne: mot(0, 7), jamais: mot(0, 9), ligne0: mot(0, 11), apres: mot(0, 13), dixhuit: mot(0, 14),
    // scène 2 : deux zones
    ville: mot(1, 1), front: mot(1, 8), cote1: mot(1, 10), brule: mot(1, 13), ciel: mot(1, 16), maisons: mot(1, 20), cote2: mot(1, 22), neige: mot(1, 25), glace: mot(1, 26), brouillard: mot(1, 27), chacun: mot(1, 28),
    // scène 3 : grand-mère
    moi: mot(2, 0), mamie: mot(2, 4), chaque: mot(2, 8), je3: mot(2, 10), jumelle: mot(2, 15), tricote: mot(2, 17), elle3: mot(2, 18), signe: mot(2, 21),
    // scène 4 : la ligne recule
    depuis: mot(3, 0), recule: mot(3, 5), nuit: mot(3, 7), bleu: mot(3, 10), voisins: mot(3, 12), accusent: mot(3, 13), volent: mot(3, 18), chaleur: mot(3, 20), autres: mot(3, 24), brulez: mot(3, 28), tout: mot(3, 29),
    // scène 5 : le détail
    moi4: mot(4, 0), regarde: mot(4, 2), pulse: mot(4, 5), lent: mot(4, 6), coeur: mot(4, 9), faible: mot(4, 15), personne: mot(4, 16),
    // scène 6 : dix-huit heures
    h1759: mot(5, 0), feu: mot(5, 4), avance: mot(5, 5), rue: mot(5, 8), cote6: mot(5, 9), lumiere: mot(5, 12), eteint: mot(5, 15), cours: mot(5, 17), h18: mot(5, 18), je6: mot(5, 20), traverse: mot(5, 21),
    // scène 7 : le froid
    froid: mot(6, 1), mord: mot(6, 3), trouve: mot(6, 6), assise: mot(6, 7), neige7: mot(6, 10), mains: mot(6, 12), cheveux: mot(6, 17), givre: mot(6, 20), sourit: mot(6, 22), desobei: mot(6, 27), tantmieux: mot(6, 29),
    // scène 8 : la vérité
    trente: mot(7, 4), incendie: mot(7, 7), devore: mot(7, 9), gele: mot(7, 13), moitie: mot(7, 15), arreter: mot(7, 17), ligne8: mot(7, 19), froid8: mot(7, 22), retient: mot(7, 24), feu8: mot(7, 26), invente: mot(7, 28), regle8: mot(7, 30), personne8: mot(7, 33), coute: mot(7, 40),
    // scène 9 : ensemble
    hurle: mot(8, 1), venez: mot(8, 8), voisin: mot(8, 12), traverse9: mot(8, 13), dix: mot(8, 15), rue9: mot(8, 19), braises: mot(8, 21), chaleur9: mot(8, 26), froid9: mot(8, 29), ligne9: mot(8, 31), embrase: mot(8, 32), aurore: mot(8, 34), neige9: mot(8, 37), fond: mot(8, 38), lumiere9: mot(8, 40),
    // scène 10 : l'appel
    deviens: mot(9, 0), abonne: mot(9, 6), regle9: mot(9, 7), demain: mot(9, 10), et: mot(9, 11), toi: mot(9, 12), traverse10: mot(9, 14), ou: mot(9, 20),
  };
}

// ------------------------------------------------------------------ État de la ligne
/** Abscisse de la ligne : x = 0 d'abord ; elle recule la nuit (scène 4) vers le bleu, puis le feu l'y repousse un peu (scène 6). */
export function xLigne(T: number, ev: Record<string, number>): number {
  return 5 * lisse(entre(T, ev.recule - 0.4, ev.bleu + 1.2)) + 1 * lisse(entre(T, ev.feu, ev.rue + 0.6));
}
export const X_FIN = 6;
/** Souvenir (incendie il y a trente ans) : instants de début et de fin ; `front` = abscisse du front de givre (Infinity hors souvenir). */
export const fbDebut = (ev: Record<string, number>) => coupe(ev.incendie);
export const fbFin = (ev: Record<string, number>) => coupe(ev.ligne8);
export const enSouvenir = (T: number, ev: Record<string, number>) => T >= fbDebut(ev) && T < fbFin(ev);
export function front(T: number, ev: Record<string, number>): number {
  if (!enSouvenir(T, ev)) return Infinity;
  return 260 * lisse(entre(T, ev.gele, ev.arreter + 0.5));
}
/** Naissance de la ligne dans le souvenir (0 → 1) ; hors souvenir : 1. */
export function naissance(T: number, ev: Record<string, number>): number {
  if (!enSouvenir(T, ev)) return 1;
  return lisse(entre(T, ev.gele + 0.1, ev.arreter + 0.5));
}
/** Vigueur de la ligne (luminosité de base) : forte au début, elle faiblit, puis elle s'embrase (aurore). */
export function vigueur(T: number, ev: Record<string, number>): number {
  const decl = 1 - 0.45 * lisse(entre(T, ev.regarde, ev.s5)) - 0.2 * lisse(entre(T, ev.s5, ev.s6));
  const flamb = 1.9 * lisse(entre(T, ev.chaleur9 + 0.2, ev.embrase + 0.9));
  return Math.max(0.25, decl) + flamb;
}
/** Instants des battements de la ligne (battement double, « comme un cœur ») et leur amplitude. */
export function battements(ev: Record<string, number>): Array<{ t: number; a: number }> {
  const out: Array<{ t: number; a: number }> = [];
  // scène 5 : le cœur de la ligne, de plus en plus faible
  let t = ev.pulse - 0.12;
  let k = 0;
  while (t < ev.s5 + 0.05) {
    out.push({ t, a: Math.max(0.35, 1 - 0.14 * k) });
    t += 1.6;
    k++;
  }
  // scène 6 : très faibles
  t = Math.max(t, ev.s5 + 0.9);
  for (let j = 0; j < 4; j++) { out.push({ t, a: 0.32 - 0.03 * j }); t += 1.95; }
  // scène 7 : grand-mère, les mains sur la ligne
  t = ev.mains + 0.5;
  while (t < ev.s7 - 0.2) { out.push({ t, a: 0.38 }); t += 2.1; }
  // scène 8 (présent) : elle parle, la ligne bat doucement avec elle
  for (const x of [ev.froid8 + 0.2, ev.feu8 + 0.5, ev.personne8 + 0.2, ev.coute - 0.1]) out.push({ t: x, a: 0.45 });
  // scène 9 : la chaleur rejoint le froid : battements puissants, puis l'aurore
  out.push({ t: ev.chaleur9 + 0.05, a: 1.0 }, { t: ev.froid9 + 0.25, a: 1.3 }, { t: ev.embrase - 0.05, a: 1.7 });
  return out.sort((a, b) => a.t - b.t);
}
const bat = (tau: number) => (tau < 0 ? 0 : Math.min(1, tau / 0.03) * Math.exp(-tau / 0.11) + (tau > 0.27 ? 0.6 * Math.min(1, (tau - 0.27) / 0.03) * Math.exp(-(tau - 0.27) / 0.13) : 0));
const cacheBat = new WeakMap<object, Array<{ t: number; a: number }>>();
/** Pulsation à l'instant T : somme des battements (0 = repos, ~1 = battement plein). */
export function pulsation(T: number, ev: Record<string, number>): number {
  let l = cacheBat.get(ev);
  if (!l) {
    l = battements(ev);
    cacheBat.set(ev, l);
  }
  let s = 0;
  for (const b of l) {
    const tau = T - b.t;
    if (tau > -0.01 && tau < 1.2) s += b.a * bat(tau);
  }
  return s;
}
/** Aurore finale (0 → 1) : la ligne s'embrase. */
export const aurore = (T: number, ev: Record<string, number>) => lisse(entre(T, ev.embrase - 0.1, ev.aurore + 1.0));
/** Fonte de la neige (0 → 1) : « et la neige fond en lumière ». */
export const fonte = (T: number, ev: Record<string, number>) => lisse(entre(T, ev.neige9, ev.lumiere9 + 0.8));

// ------------------------------------------------------------------ Habitants
const W = (t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}): Etape => ({ t, p, mode, ...o });
const pos = (x: number, z: number, y = 0): V3 => [x, y, z];
const stabilise = (e: Etape[]) => e.forEach((x, i) => { if (i > 0 && x.t <= e[i - 1].t) x.t = e[i - 1].t + 0.01; });
export const SPOT_MAMIE: V3 = [X_FIN + 1.35, 0, -12];
export const SPOT_MOI: V3 = [X_FIN + 1.7, 0, -9.2];
export const PERCH: V3 = [PORCHE.x - 0.4, PORCHE.haut, 0.5];

/** Voisins rouges (côté ouest) : positions près de la ligne ; bleus : à l'est. */
export const ROUGES: Array<{ p: V3; ry: number }> = [
  { p: pos(-9.2, -4.5), ry: PI / 2 }, { p: pos(-10.5, -1.0), ry: PI / 2 + 0.3 }, { p: pos(-8.6, 3.0), ry: PI / 2 - 0.2 }, { p: pos(-11.0, 6.5), ry: PI / 2 },
  { p: pos(-9.6, -9.0), ry: PI / 2 + 0.2 }, { p: pos(-12.0, 11.0), ry: PI / 2 - 0.3 }, { p: pos(-10.0, -14.5), ry: PI / 2 }, { p: pos(-8.8, 9.5), ry: PI / 2 + 0.1 },
];
export const BLEUS: Array<{ p: V3; ry: number }> = [
  { p: pos(10.6, -4.0), ry: -PI / 2 }, { p: pos(14.4, -12.5), ry: -PI / 2 - 0.2 }, { p: pos(10.8, 13.0), ry: -PI / 2 + 0.2 }, { p: pos(12.6, 16.5), ry: -PI / 2 },
  { p: pos(11.4, -16.5), ry: -PI / 2 + 0.3 }, { p: pos(13.4, 20.5), ry: -PI / 2 },
];

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const H: Habitant[] = [];
  const ajoute = (h: Habitant) => {
    stabilise(h.etapes);
    H.push(h);
  };

  // ---- le narrateur : balcon (scènes 3-4), au pied de la ligne (scène 5), dans la rue (scène 6), traversée, côté bleu
  {
    const e: Etape[] = [W(0, LOIN)];
    const c2 = coupe(ev.s2);
    e.push(W(c2 - 0.004, LOIN), W(c2 - 0.002, pos(BALCON.x - 0.3, -0.4, BALCON.y), "debout", { ry: PI / 2 }));
    const c4 = coupe(ev.s4);
    e.push(W(c4 - 0.004, pos(BALCON.x - 0.3, -0.4, BALCON.y), "debout", { ry: PI / 2 }));
    e.push(W(c4 - 0.002, pos(-1.0, 3.2), "debout", { ry: PI / 2 }));
    const c5 = coupe(ev.s5);
    e.push(W(c5 - 0.004, pos(-1.0, 3.2), "debout", { ry: PI / 2 }));
    e.push(W(c5 - 0.002, pos(-9.2, 1.0), "debout", { ry: PI / 2 }));
    // il court vers la ligne et la traverse au mot « traverse »
    e.push(W(ev.cours - 0.1, pos(-9.2, 1.0), "debout", { ry: PI / 2 }));
    e.push(W(ev.traverse + 0.45, pos(X_FIN + 3.6, 0.6), "course", { ry: PI / 2 }));
    // il reste figé de froid quelques instants, puis cherche grand-mère le long de la ligne (vers le nord)
    e.push(W(ev.mord + 0.7, pos(X_FIN + 4.2, 0.4), "debout", { ry: PI / 2 + 0.4 }));
    e.push(W(ev.trouve + 0.1, pos(X_FIN + 4.2, 0.4), "marche"));
    e.push(W(ev.mains + 1.0, pos(SPOT_MOI[0] + 0.2, SPOT_MOI[2] + 0.4), "debout", { ry: PI }));
    e.push(W(ev.s9 + 99, pos(SPOT_MOI[0] + 0.2, SPOT_MOI[2] + 0.4), "debout", { ry: PI }));
    ajoute({ id: "moi", tenue: T_MOI, etapes: e, graine: 1, echelle: 1.0 });
  }
  // ---- grand-mère : sur son porche (scènes 2-5), puis assise dans la neige, les mains sur la ligne
  {
    const e: Etape[] = [W(0, LOIN)];
    const c1 = coupe(ev.s1);
    e.push(W(c1 - 0.004, LOIN), W(c1 - 0.002, PERCH, "debout", { ry: -PI / 2 }));
    e.push(W(coupe(ev.s6) - 0.004, PERCH, "debout", { ry: -PI / 2 }));
    e.push(W(coupe(ev.s6) - 0.002, SPOT_MAMIE, "debout", { ry: -PI / 2 }));
    e.push(W(ev.s9 + 99, SPOT_MAMIE, "debout", { ry: -PI / 2 }));
    ajoute({ id: "mamie", tenue: T_MAMIE, etapes: e, graine: 2, echelle: 0.97 });
  }
  // ---- voisins rouges : ils restent de leur côté (scènes 1-4), fuient le feu (scène 6), reviennent pour l'appel
  ROUGES.forEach((r, i) => {
    const e: Etape[] = [W(0, LOIN)];
    const c0 = coupe(ev.s0);
    e.push(W(c0 - 0.004, LOIN), W(c0 - 0.002, r.p, "debout", { ry: r.ry }));
    const c5 = coupe(ev.s5);
    e.push(W(c5 - 0.004, r.p, "debout", { ry: r.ry }));
    // fuite devant le feu (vers le sud)
    const fuite = pos(r.p[0] - 8, r.p[2] + 40 + i * 4);
    e.push(W(ev.feu + 0.1 + i * 0.08, r.p, "course", { ry: PI }), W(ev.feu + 6, fuite, "debout", { ry: PI }));
    e.push(W(coupe(ev.s8) - 0.004, fuite, "debout", { ry: PI }));
    // pour l'appel : revenus sur la rue, ils traversent avec les autres (vague « toute la rue »)
    const dep = pos(-7.5 - alea(i) * 4, -8 - i * 3.4);
    const tc = ev.rue9 + 0.2 + i * 0.1;
    const dest = pos(X_FIN + 2.6 + alea(i + 5) * 6, dep[2] * 0.6 - 4);
    const t0 = tc - (X_FIN - dep[0]) / 5.0;
    const t1 = t0 + (dest[0] - dep[0]) / 5.0;
    e.push(W(coupe(ev.s8) - 0.002, dep, "debout", { ry: PI / 2, objet: "braise" }), W(t0, dep, "marche", { objet: "braise" }), W(t1, dest, "debout", { ry: -PI / 2, objet: "braise" }));
    e.push(W(ev.s9 + 99, dest, "debout", { ry: -PI / 2, objet: "braise" }));
    ajoute({ id: `r${i + 1}`, tenue: tenueRouge(i + 3), etapes: e, graine: 30 + i, echelle: 0.96 + alea(i) * 0.1 });
  });
  // ---- voisins bleus : de l'autre côté, immobiles et bras croisés, puis accueillants
  BLEUS.forEach((r, i) => {
    const e: Etape[] = [W(0, LOIN)];
    const c0 = coupe(ev.s0);
    e.push(W(c0 - 0.004, LOIN), W(c0 - 0.002, r.p, "debout", { ry: r.ry }));
    e.push(W(ev.s9 + 99, r.p, "debout", { ry: r.ry }));
    ajoute({ id: `b${i + 1}`, tenue: tenueBleue(i + 1), etapes: e, graine: 50 + i, echelle: 0.96 + alea(i + 9) * 0.1 });
  });
  // ---- la foule de la rue (scène 9) : arrive de loin sur la rue rouge, traverse la ligne par vagues
  const N = 26;
  for (let i = 0; i < N; i++) {
    const e: Etape[] = [W(0, LOIN)];
    const dep = pos(-6.5 - alea(i * 3) * 6.5, -34 + (i / N) * 44 + alea(i) * 2);
    const vague = i === 0 ? 0 : i < 11 ? 1 : 2;
    const tc = vague === 0 ? ev.voisin + 0.65 : vague === 1 ? ev.dix + 0.1 + (i - 1) * 0.085 : ev.rue9 + 0.05 + (i - 11) * 0.075;
    const v = vague === 0 ? 3.4 : 4.4;
    const dz0 = dep[2] * 0.75 - 5;
    const dest = pos(X_FIN + 2.2 + alea(i * 7 + 1) * 8 + (Math.abs(dz0 + 11) < 3.2 ? 3.8 : 0), dz0);
    const t0 = tc - (X_FIN - dep[0]) / v;
    const t1 = t0 + (dest[0] - dep[0]) / v;
    const dx = dest[0] - dep[0];
    const dz = dest[2] - dep[2];
    e.push(W(coupe(ev.s8) - 0.004, LOIN), W(coupe(ev.s8) - 0.002, dep, "debout", { ry: PI / 2 + (alea(i) - 0.5) * 0.8, objet: "braise" }));
    e.push(W(t0, dep, "marche", { objet: "braise" }), W(t1, dest, "debout", { ry: -PI / 2 + (alea(i + 3) - 0.5) * 1.2, objet: "braise" }));
    e.push(W(ev.s9 + 99, dest, "debout", { ry: -PI / 2 + (alea(i + 3) - 0.5) * 1.2, objet: "braise" }));
    void dx; void dz;
    ajoute({ id: `c${i + 1}`, tenue: i % 2 ? tenueRouge(i + 7) : tenueRouge(i + 2, { capuche: undefined }), etapes: e, graine: 100 + i, echelle: 0.92 + alea(i * 5) * 0.16 });
  }

  // ---- souvenir : grand-mère jeune, à genoux, les mains au sol ; des habitants qui fuient l'incendie
  {
    const t0 = fbDebut(ev);
    const tF = fbFin(ev);
    ajoute({ id: "f_mamie", tenue: T_MAMIE_JEUNE, graine: 71, echelle: 1.0, etapes: [W(0, LOIN), W(t0 - 0.004, LOIN), W(t0 - 0.002, pos(1.6, -6.0), "debout", { ry: -PI / 2 }), W(tF, pos(1.6, -6.0), "debout", { ry: -PI / 2 })] });
    for (let k = 0; k < 14; k++) {
      const x0 = -32 + alea(k * 3) * 56;
      const z0 = -26 + alea(k * 5) * 20;
      const dest = pos(x0 + (alea(k + 2) - 0.5) * 10, z0 + 38 + alea(k) * 14);
      const tFuite = ev.gele + 0.3 + alea(k) * 0.6;
      ajoute({ id: `f_${k}`, tenue: k % 2 ? tenueRouge(k + 11) : tenueBleue(k + 5), graine: 80 + k, echelle: 0.92 + alea(k) * 0.15, etapes: [W(0, LOIN), W(t0 - 0.004, LOIN), W(t0 - 0.002, pos(x0, z0), "course", { ry: 0 }), W(tFuite, dest, "course"), W(tF, pos(dest[0], dest[2] + 1), "debout", { ry: PI })] });
    }
  }
  return H;
}
