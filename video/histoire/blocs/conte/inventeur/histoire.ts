/**
 * « Dans cette ville, TOUT existait déjà » (humour) — événements calés sur les MOTS du minutage (scène du récit 0-based : la scène 1 est `mot(0, k)`) et déplacements des acteurs.
 * Lieux (une géométrie à la fois, 400 unités de décalage en x) : 0 place et bouton (S1), 1 boutique (S2), 2 parc sous la pluie (S3), 3 table (S4), 4 rue de la maison (S5), 5 parc (S6), 6 mairie (S7 et S8).
 * Acteurs : heros, maire, hab1-hab3 (habitants très sérieux), mere, joueur, p1…p9 (passants). Chaque acteur suit des clés {t, sc, x, z, …} : jusqu'à la clé suivante il garde sa position (« stop »)
 * ou s'y rend (marche, course…). Tout est une fonction du temps T. Repère d'un lieu : x à droite, z vers la caméra ; lacet 0 = regarde vers +z (la caméra), π/2 = vers +x, π = tourne le dos.
 * L'image se fige entre `gel` (fin du cri) et `s6` (début de la scène 7) : `tEff` donne le temps « effectif ».
 */
import type { V3 } from "../../geo";
import type { Minutage } from "../../decoupage";
import type { DonneesConte } from "../lib";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance). */
export const coupe = (t: number) => t - AVANCE - 0.004;

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const e: Record<string, number> = {
    s0: mot(0, 0), s1: mot(1, 0), s2: mot(2, 0), s3: mot(3, 0), s4: mot(4, 0), s5: mot(5, 0), s6: mot(6, 0), s7: mot(7, 0),
    // scène 1 : le bouton
    gars: mot(0, 1), revo: mot(0, 9), ville1: mot(0, 11), bouton: mot(0, 14), fait: mot(0, 16), objets: mot(0, 19), ha1: mot(0, 21), five1: mot(0, 25),
    // scène 2 : la porte
    regardez: mot(1, 2), porte: mot(1, 4), ouvre: mot(1, 7), seule: mot(1, 9), approche: mot(1, 12), ha2: mot(1, 14), five2: mot(1, 18), meme2: mot(1, 19), portes2: mot(1, 21), maint2: mot(1, 22),
    // scène 3 : la pluie
    alors: mot(2, 0), pluie: mot(2, 6), pleuvoir: mot(2, 11), ville3: mot(2, 14), ha3: mot(2, 16), five3: mot(2, 20),
    // scène 4 : le sandwich
    et4: mot(3, 0), sandwich: mot(3, 4), pain: mot(3, 7), fromage: mot(3, 9), jambon: mot(3, 11), ha4: mot(3, 13), avait4: mot(3, 14), five4: mot(3, 17), mais4: mot(3, 18), vu4: mot(3, 23), quoi4: mot(3, 28),
    // scène 5 : la mère
    bon: mot(4, 0), vous5: mot(4, 3), personne: mot(4, 6), importante: mot(4, 9), ma5: mot(4, 11), mere5: mot(4, 14), ha5: mot(4, 16), five5: mot(4, 20), meme5: mot(4, 21), mere5b: mot(4, 23),
    // scène 6 : le craquage
    le6: mot(5, 0), soleil: mot(5, 1), ha6a: mot(5, 3), les6: mot(5, 5), arbres: mot(5, 6), ha6b: mot(5, 8), air: mot(5, 10), respire: mot(5, 12), ha6c: mot(5, 14),
    mais6: mot(5, 16), nes: mot(5, 19), five6: mot(5, 21), ouquoi: mot(5, 22), jai6: mot(5, 25), bonheur: mot(5, 28), et6: mot(5, 29), allez: mot(5, 31), dire: mot(5, 34), fivem6: mot(5, 38), cri: mot(5, 39),
    // scène 7 : le twist
    ecoute: mot(6, 0), debut7: mot(6, 7), quoiencore: mot(6, 9), tu7: mot(6, 12), inv7: mot(6, 16), tu7b: mot(6, 17), nouvelle: mot(6, 20), attraction: mot(6, 21),
    // scène 8 : la chute
    ah8: mot(7, 0), pnj: mot(7, 5), incroyable: mot(7, 9), fait8: mot(7, 11), tu8: mot(7, 15), presentes: mot(7, 17), fou8: mot(7, 22), salut: mot(7, 24), jai8: mot(7, 26), idee: mot(7, 30), on8: mot(7, 32), five8: mot(7, 36),
    excellent: mot(7, 37), meme8: mot(7, 41), replique: mot(7, 44), aah: mot(7, 46),
  };
  // instants calculés
  e.presse = e.objets - 0.02; // la main écrase le bouton au mot « objets »
  e.canape = e.presse + 0.1;
  e.ouvreP = e.approche - 0.12; // la porte automatique s'ouvre
  e.bump = e.ouvreP + 0.17; // elle cogne les fesses de l'habitant
  e.plui = e.pluie + 0.3; // les nuages noircissent puis la pluie tombe
  e.pluieBat = e.plui + 0.7;
  e.parap1 = e.pleuvoir - 0.1;
  e.parap2 = e.pleuvoir + 0.28;
  e.parap3 = e.pleuvoir + 0.62;
  e.eclair = e.s3 - 0.52; // la foudre frappe le héros
  e.mord = e.avait4 + 0.1; // la bouchée
  e.phone = e.vous5 - 0.1;
  e.mereCourt = e.ma5 - 0.15;
  e.bisou = e.mere5 + 0.04;
  e.tourne = e.ha5 + 0.1; // le héros se retourne très lentement vers la caméra
  e.grab = e.jai6 + 0.45;
  e.leve = e.bonheur + 0.2;
  e.lance = e.fivem6 - 0.04;
  e.tremble = e.mais6 - 0.3;
  e.gel = e.cri + 0.52; // l'image se fige (silence brutal) jusqu'à la scène 7
  e.panneau = e.nouvelle - 0.2;
  e.rit = e.five8 + 0.5; // tout le monde éclate de rire
  e.rienRit = e.aah - 0.04;
  // garde-fou : une clé manquante lève une erreur claire au lieu de produire NaN
  return new Proxy(e, {
    get(t, k) {
      if (typeof k === "string" && !(k in t)) throw new Error(`événement inconnu : ev.${k}`);
      return (t as Record<string | symbol, number>)[k as string];
    },
  });
}
/** Intensité (0..1) du flash blanc de la foudre sur le héros. */
export function flashEclair(ev: Record<string, number>, T: number): number {
  const u = T - ev.eclair;
  if (u < 0 || u > 0.6) return 0;
  return u < 0.05 ? 1 : u < 0.1 ? 0.15 : u < 0.17 ? 0.95 : Math.max(0, 0.55 * (1 - (u - 0.17) / 0.43));
}
/** Temps effectif : l'image est figée entre `gel` et le début de la scène 7. */
export const tEff = (ev: Record<string, number>, T: number) => (T > ev.gel && T < ev.s6 - 0.066 ? ev.gel : T);

// ------------------------------------------------------------------ Acteurs
export type Al = "stop" | "walk" | "run" | "panic" | "sprint";
export type Cle = { t: number; sc: number; x: number; z: number; y?: number; ry?: number; al?: Al; abs?: boolean; pop?: boolean };
export type Qui = "heros" | "maire" | "hab1" | "hab2" | "hab3" | "mere" | "joueur" | "pas";
export type Def = { id: string; perso: Qui; cles: Cle[]; idx?: number };
export type Etat = { sc: number; p: V3; ry: number; al: Al; phase: number; v: number; pop: number; cle: Cle; seg: number; u: number };

const C = (t: number, sc: number, x: number, z: number, o: Partial<Cle> = {}): Cle => ({ t, sc, x, z, ...o });
const ABS = (t: number): Cle => ({ t, sc: 0, x: 0, z: 0, abs: true });
const TAMPON = 0.004;

export function acteurs(mot: Mot): Def[] {
  const ev = evenements(mot);
  const D: Def[] = [];
  const add = (id: string, perso: Qui, cles: Cle[], idx?: number) => D.push({ id, perso, idx, cles: cles.sort((a, b) => a.t - b.t) });
  const c = (s: number) => coupe(s);

  // ----------------------------------------------------------------- le héros
  {
    const k: Cle[] = [ABS(0)];
    // S1 : il trépigne devant la foule, puis court vers le bouton
    k.push(C(0.0, 0, -4.8, 4.6, { ry: 0.25, al: "stop" }));
    k.push(C(ev.ville1 - 0.05, 0, -4.8, 4.6, { al: "walk" }));
    k.push(C(ev.bouton + 1.0, 0, 1.15, 3.0, { al: "stop", ry: PI / 2 }));
    // S2 : la boutique
    k.push(C(c(ev.s1) - TAMPON, 1, -2.6, -2.6, { ry: 0.3, al: "stop" }));
    k.push(C(ev.ouvre - 0.1, 1, -2.6, -2.6, { al: "walk" }));
    k.push(C(ev.approche + 0.1, 1, 0.9, -4.4, { al: "stop", ry: 0.45 }));
    // S3 : le parc
    k.push(C(c(ev.s2) - TAMPON, 2, -6.8, 5.4, { ry: 0.25, al: "stop" }));
    // S4 : la table, il est à côté (le plateau est presque à sa hauteur)
    k.push(C(c(ev.s3) - TAMPON, 3, -7.2, -3.2, { ry: 0.5, al: "stop" }));
    // S5 : la rue
    k.push(C(c(ev.s4) - TAMPON, 4, -13.6, 4.4, { ry: 0.12, al: "stop" }));
    // S6 : le parc, derrière le banc
    k.push(C(c(ev.s5) - TAMPON, 5, -0.8, 2.4, { ry: 0.15, al: "stop" }));
    // S7 et S8 : la place de la mairie
    k.push(C(c(ev.s6) - TAMPON, 6, -5.4, 7.0, { ry: 0.3, al: "stop" }));
    add("heros", "heros", k);
  }
  // ----------------------------------------------------------------- le maire (impassible)
  add("maire", "maire", [ABS(0), C(c(ev.s6) - TAMPON, 6, 0.4, 6.4, { ry: 0.0, al: "stop" })]);
  // ----------------------------------------------------------------- les habitants très sérieux
  {
    const k1: Cle[] = [ABS(0)];
    k1.push(C(0, 0, 17.0, 6.0, { ry: -0.8, al: "stop" }));
    k1.push(C(c(ev.s1) - TAMPON, 1, -9.4, -1.6, { ry: 0.45, al: "stop" }));
    k1.push(C(c(ev.s2) - TAMPON, 2, -1.4, 5.6, { ry: -0.35, al: "stop" }));
    k1.push(C(c(ev.s3) - TAMPON, 3, -10.4, 3.8, { ry: 0.6, al: "stop" }));
    k1.push(C(c(ev.s4) - TAMPON, 4, -4.4, 4.8, { ry: -0.35, al: "stop" }));
    k1.push(C(c(ev.s5) - TAMPON, 5, -5.6, 3.6, { ry: 0.45, al: "stop" }));
    k1.push(C(ev.mais6 - 0.3, 5, -5.6, 3.6, { al: "walk" }));
    k1.push(C(ev.mais6 + 0.2, 5, -7.4, 3.2, { al: "stop", ry: 0.5 }));
    k1.push(C(c(ev.s6) - TAMPON, 6, 5.6, 7.6, { ry: -0.3, al: "stop" }));
    add("hab1", "hab1", k1);

    const k2: Cle[] = [ABS(0)];
    k2.push(C(0, 0, -8.8, 5.2, { ry: 0.5, al: "stop" }));
    // S2 : devant la porte, dos à elle : la porte automatique va lui cogner les fesses
    k2.push(C(c(ev.s1) - TAMPON, 1, 3.7, -7.2, { ry: 0.0, al: "stop" }));
    k2.push(C(ev.bump, 1, 3.7, -7.2, { al: "run", ry: 0.0 }));
    k2.push(C(ev.bump + 0.36, 1, 3.4, -4.4, { y: 2.4, al: "run" }));
    k2.push(C(ev.bump + 0.72, 1, 3.2, -2.8, { y: 0, al: "stop", ry: 0.2 }));
    k2.push(C(c(ev.s2) - TAMPON, 2, 2.6, 4.8, { ry: -0.3, al: "stop" }));
    k2.push(C(c(ev.s3) - TAMPON, 3, -12.6, 0.8, { ry: 0.7, al: "stop" }));
    k2.push(C(c(ev.s4) - TAMPON, 4, 0.0, 6.6, { ry: -0.1, al: "stop" }));
    k2.push(C(c(ev.s5) - TAMPON, 5, 13.6, 4.6, { ry: -0.55, al: "stop" }));
    k2.push(C(ev.mais6 - 0.3, 5, 13.6, 4.6, { al: "walk" }));
    k2.push(C(ev.mais6 + 0.2, 5, 15.4, 4.2, { al: "stop", ry: -0.5 }));
    k2.push(C(c(ev.s6) - TAMPON, 6, 10.0, 8.4, { ry: -0.5, al: "stop" }));
    add("hab2", "hab2", k2);

    const k3: Cle[] = [ABS(0)];
    k3.push(C(0, 0, -13.4, 7.4, { ry: 0.7, al: "stop" }));
    k3.push(C(c(ev.s1) - TAMPON, 1, 9.6, -1.4, { ry: -0.5, al: "stop" }));
    k3.push(C(c(ev.s2) - TAMPON, 2, 6.6, 5.8, { ry: -0.3, al: "stop" }));
    // S4 : il se penche sur le sandwich (bouchée)
    k3.push(C(c(ev.s3) - TAMPON, 3, 7.6, -0.6, { ry: -1.15, al: "stop" }));
    k3.push(C(c(ev.s4) - TAMPON, 4, 4.8, 4.2, { ry: -0.4, al: "stop" }));
    k3.push(C(c(ev.s5) - TAMPON, 5, -11.6, 2.4, { ry: 0.6, al: "stop" }));
    k3.push(C(c(ev.s6) - TAMPON, 6, -9.8, 8.0, { ry: 0.45, al: "stop" }));
    add("hab3", "hab3", k3);
  }
  // ----------------------------------------------------------------- la mère : elle accourt, embrasse sa joue, ne dit rien
  add("mere", "mere", [
    ABS(0),
    C(ev.mereCourt, 4, -36, 4.0, { ry: PI / 2, al: "run" }),
    C(ev.mere5 - 0.02, 4, -15.0, 3.9, { ry: PI / 2, al: "stop" }),
    C(ev.mere5 - 0.01, 4, -15.0, 3.9, { ry: 0.0, al: "stop" }),
    ABS(ev.s5 - 0.3),
  ]);
  // ----------------------------------------------------------------- le joueur mystérieux (arrive en fin d'histoire)
  add("joueur", "joueur", [
    ABS(0),
    C(ev.s7 - 0.25, 6, 15.0, 9.2, { ry: -PI / 2, al: "walk" }),
    C(ev.s7 + 2.7, 6, -2.5, 9.8, { ry: -1.2, al: "stop" }),
    C(ev.pnj + 1.2, 6, -2.5, 9.8, { ry: -0.55, al: "stop" }),
  ]);
  // ----------------------------------------------------------------- les passants (curieux, fond de décor)
  add("p1", "pas", [ABS(0), C(0, 0, 16.5, 9.0, { ry: -0.6, al: "stop" }), ABS(ev.s1 - 0.3)], 1);
  add("p2", "pas", [ABS(0), C(0, 0, -18.0, 9.4, { ry: 0.6, al: "stop" }), ABS(ev.s1 - 0.3)], 2);
  add("p3", "pas", [ABS(0), C(0, 0, 3.0, -6.0, { ry: 0.1, al: "stop" }), ABS(ev.s1 - 0.3)], 3);
  add("p4", "pas", [ABS(0), C(c(ev.s1) - TAMPON, 1, 16.0, -3.0, { ry: -0.7, al: "stop" }), ABS(ev.s2 - 0.3)], 4);
  add("p5", "pas", [ABS(0), C(c(ev.s1) - TAMPON, 1, -16.0, -2.4, { ry: 0.6, al: "stop" }), ABS(ev.s2 - 0.3)], 5);
  add("p6", "pas", [ABS(0), C(c(ev.s2) - TAMPON, 2, 13.5, 8.6, { ry: -0.6, al: "stop" }), ABS(ev.s3 - 0.3)], 6);
  add("p7", "pas", [ABS(0), C(c(ev.s2) - TAMPON, 2, -14.5, 9.2, { ry: 0.6, al: "stop" }), ABS(ev.s3 - 0.3)], 7);
  add("p8", "pas", [ABS(0), C(c(ev.s3) - TAMPON, 3, -17.0, 6.4, { ry: 0.6, al: "stop" }), ABS(ev.s4 - 0.3)], 8);
  add("p9", "pas", [ABS(0), C(c(ev.s3) - TAMPON, 3, 12.5, 4.4, { ry: -0.7, al: "stop" }), ABS(ev.s4 - 0.3)], 9);
  add("p10", "pas", [ABS(0), C(c(ev.s4) - TAMPON, 4, 12.2, 6.0, { ry: -0.6, al: "stop" }), ABS(ev.s5 - 0.3)], 10);
  add("p11", "pas", [ABS(0), C(c(ev.s5) - TAMPON, 5, 24.0, 8.6, { ry: -0.5, al: "stop" }), ABS(ev.s6 - 0.3)], 11);
  add("p12", "pas", [ABS(0), C(c(ev.s5) - TAMPON, 5, -20.0, 7.2, { ry: 0.5, al: "stop" }), ABS(ev.s6 - 0.3)], 12);
  return D;
}

// ------------------------------------------------------------------ Évaluation
const MARCHE: Record<Al, number> = { stop: 0, walk: 2.86, run: 2.86 * 0.78, panic: 2.86 * 0.78, sprint: 2.86 * 0.78 };
const cache = new WeakMap<Def, number[]>();
const long = (a: Cle, b: Cle): number => Math.hypot(b.x - a.x, b.z - a.z);
const bouge = (a: Cle, b: Cle | undefined) => !!b && !a.abs && !b.abs && a.sc === b.sc && (a.al ?? "stop") !== "stop" && long(a, b) > 0.05;
function cumul(d: Def): number[] {
  let c = cache.get(d);
  if (!c) {
    c = [0];
    for (let i = 0; i < d.cles.length - 1; i++) {
      const a = d.cles[i];
      const b = d.cles[i + 1];
      c.push(c[i] + (bouge(a, b) ? long(a, b) * MARCHE[a.al ?? "stop"] : 0));
    }
    cache.set(d, c);
  }
  return c;
}
const diff = (a: number, b: number) => {
  let d = b - a;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return d;
};
/** Cap du dernier déplacement (repli : 0). */
function capAvant(d: Def, i: number): number {
  for (let k = i; k >= 0; k--) {
    const a = d.cles[k];
    const b = d.cles[k + 1];
    if (a.ry !== undefined && !bouge(a, b)) return a.ry;
    if (bouge(a, b)) return Math.atan2(b!.x - a.x, b!.z - a.z);
    if (a.ry !== undefined) return a.ry;
  }
  return 0;
}

/** Position locale (dans son lieu), cap, allure et phase de marche de l'acteur à l'instant T (null s'il est absent). */
export function etat(d: Def, T: number): Etat | null {
  const k = d.cles;
  if (!k.length || T < k[0].t) return null;
  let i = k.length - 1;
  for (let j = 0; j < k.length - 1; j++) {
    if (T >= k[j].t && T < k[j + 1].t) {
      i = j;
      break;
    }
  }
  const a = k[i];
  if (a.abs) return null;
  const b = k[i + 1];
  const cum = cumul(d);
  const pop = a.pop ? T - a.t : 99;
  if (bouge(a, b)) {
    const u = Math.min(1, Math.max(0, (T - a.t) / (b!.t - a.t)));
    const al = a.al ?? "walk";
    const x = a.x + (b!.x - a.x) * u;
    const z = a.z + (b!.z - a.z) * u;
    let ry = Math.atan2(b!.x - a.x, b!.z - a.z);
    const reste = b!.t - T;
    if (b!.ry !== undefined && reste < 0.3) ry += diff(ry, b!.ry) * (1 - reste / 0.3);
    const L = long(a, b!);
    const phase = cum[i] + L * u * MARCHE[al];
    const y = (a.y ?? 0) + ((b!.y ?? 0) - (a.y ?? 0)) * u;
    return { sc: a.sc, p: [x, y, z], ry, al, phase, v: L / (b!.t - a.t), pop, cle: a, seg: i, u };
  }
  return { sc: a.sc, p: [a.x, a.y ?? 0, a.z], ry: a.ry ?? capAvant(d, i), al: "stop", phase: cum[i], v: 0, pop, cle: a, seg: i, u: 0 };
}

// ------------------------------------------------------------------ Données du récit (voix, répliques)
export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesI = DonneesConte & { defs: Def[]; rep: Rep[]; mots: Minutage["mots"] };
export const I = (c: { data: unknown }) => c.data as DonneesI;

const QUI: Record<string, string> = { heros: "heros", maire: "maire", hab1: "habitant1", hab2: "habitant2", hab3: "habitant3", joueur: "joueur" };
/** Le chœur de trois : la réplique « habitant1 » des scènes 3 et 5 (indices 2 et 4) est prononcée par les trois habitants. */
const choeur = (id: string, r: Rep) => (id === "hab1" || id === "hab2" || id === "hab3") && r.qui === "habitant1" && (r.scene === 2 || r.scene === 4);
const estRep = (id: string, r: Rep) => r.qui === QUI[id] || choeur(id, r);
const fort = (texte: string) => !/[a-zà-ÿ]/.test(texte) && /[A-ZÀ-Ý]{2}/.test(texte);

/** Ouverture de la bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme (cri) — uniquement pendant les mots du personnage. */
export function parle(d: DonneesI, id: string, T: number): 0 | 1 | 2 | 3 {
  if (!QUI[id]) return 0;
  for (const r of d.rep) {
    if (!estRep(id, r) || T < r.debut - 0.02 || T > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w) continue;
      if (T >= w.debut - 0.02 && T <= w.fin + 0.04) {
        const ph = Math.floor((T - w.debut) * 9.5 + i * 1.7);
        if (fort(w.texte) && id === "heros") return ph % 3 === 0 ? 2 : 3;
        return ph % 3 === 0 ? 1 : 2;
      }
    }
    return 0;
  }
  return 0;
}
/** Le personnage `id` parle-t-il à l'instant T (même entre deux mots d'une réplique) ? */
export function enParole(d: DonneesI, id: string, T: number): boolean {
  return !!QUI[id] && d.rep.some((r) => estRep(id, r) && T >= r.debut - 0.02 && T <= r.fin + 0.06);
}
