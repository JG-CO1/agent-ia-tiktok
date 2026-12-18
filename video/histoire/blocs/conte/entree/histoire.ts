/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour, voix multiples : heros, policier, boulanger, maire, vendeuse, serveur,
 * cliente, habitant) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène ; les coupes de plan sont au
 * minutage brut − 0,06 s ; les TROUS entre répliques (où tombent les musiques d'entrée et l'imprimante) sont mesurés sur les mots qui les
 * bordent. Aucun temps absolu écrit en dur (seules les durées internes des gestes sont en secondes).
 *
 * Gag récurrent : à chaque entrée du héros, l'enceinte au-dessus de la porte joue le BRUIT D'IMPRIMANTE EN PANNE (même motif :
 * moteur qui force, « tac-tac-tac », bip d'erreur), la banderole affiche « IMPRIMANTE EN PANNE » et l'enceinte CRACHE du papier, de plus
 * en plus : une feuille sur la tête (épicerie) → des feuilles dans les assiettes et un bourrage (restaurant) → « PLUS D'ENCRE » et une
 * cartouche sur la tête (mairie) → une AVALANCHE de papier (la place). En S8, ce motif devient le RYTHME de toute la ville.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { ARCHE, BAN, BAN_ARCHE, BOUL, CONSOLE, ENC, ENC_ARCHE, EPI, HAUT_MAIRIE, MAIRIE, NORD, OUEST, PIED_MAIRIE, PORTE_CONS, PORTE_EPI, PORTE_HALL, PORTE_RES, RANGS_X, RANGS_Z, TABLES, TABLE_H, TONTON, XC, XE, XH, XR, Y_BAN, Y_ENC, yMarche, type Lieu } from "./monde";
import { G, PI, alea, assis, borne, centreTete, debout, k01, lisse, marche, mel, mixM, pt, squelette, sursaut, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesE = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesE;
type Mw = { mw: DonneesE["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const AVANCE = 0.06;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesE {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesE["mw"] = m.scenes.map(() => []);
  const brut: Array<Array<[number, number]>> = m.scenes.map(() => []);
  for (const w of m.mots) {
    (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
    (brut[w.scene] ??= []).push([w.debut, w.fin]);
  }
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec, mw, e: evenements({ mw }, brut, fin) };
}

// ------------------------------------------------------------------ Maths
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const viserA = (a: V3 | [number, number], b: V3 | [number, number]) => {
  const az = a.length === 3 ? a[2] : a[1];
  const bz = b.length === 3 ? b[2] : b[1];
  return Math.atan2(b[0] - a[0], bz - az);
};
const fen = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
/** Créneau carré clignotant (0/1) de fréquence `hz`. */
export const clign = (T: number, hz: number) => (Math.floor(T * hz * 2) % 2 === 0 ? 1 : 0);

// ------------------------------------------------------------------ Événements
/** Motif de l'IMPRIMANTE (identique dans le synthé src/audio/synth-entree.ts) : moteur, trois « tac », bip. */
export const MOTIF = { krr: 0.34, tacs: [0.4, 0.55, 0.7], bip0: 0.86, bip1: 1.22 };
/** Boucle de la danse (S8) : le motif répété, période en secondes (45 images). */
export const PERIODE = 1.5;

export type Trou = { a: number; b: number };
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, brut: Array<Array<[number, number]>>, fin: number) {
  const T = (s: number, k: number) => t(d, s, k);
  const C = (s: number, k: number) => (brut[s]?.[Math.min(k, (brut[s]?.length ?? 1) - 1)]?.[0] ?? 0) - AVANCE;
  /** Trou entre la fin du mot k et le début du mot k+1 de la scène s (instants réels de la piste). */
  const trou = (s: number, k: number): Trou => ({ a: (brut[s]?.[k]?.[1] ?? 0) - 0.06, b: (brut[s]?.[k + 1]?.[0] ?? 0) + 0.15 });
  const e = {
    // S1 — la place : le policier
    dans: T(0, 0),
    entres: T(0, 6),
    musique1: T(0, 10),
    declenche: T(0, 13),
    police: T(0, 14),
    bonjour: T(0, 16),
    le1: T(0, 20),
    sh: T(0, 25),
    // S2 — le boulanger (place) puis le maire (hall)
    boul: T(1, 1),
    rockstar: T(1, 5),
    qui: T(1, 6),
    croissants: T(1, 9),
    le2: T(1, 11),
    orchestre: T(1, 15),
    merci: T(1, 17),
    merci2: T(1, 18),
    restez: T(1, 19),
    assis: T(1, 20),
    // S3 — l'épicerie
    etmoi: T(2, 0),
    jentre3: T(2, 3),
    euh: T(2, 7),
    ticket: T(2, 11),
    cest: T(2, 13),
    ticket2: T(2, 16),
    cest2: T(2, 18),
    ma: T(2, 19),
    // S4 — le restaurant
    au: T(3, 0),
    jentre4: T(3, 2),
    doucement: T(3, 4),
    bourrage: T(3, 5),
    table: T(3, 7),
    eteignez: T(3, 10),
    et4: T(3, 11),
    rallumez: T(3, 12),
    // S5 — la mairie
    ala: T(4, 0),
    prends: T(4, 4),
    elan: T(4, 6),
    monsieur: T(4, 7),
    vous5: T(4, 8),
    encre: T(4, 12),
    je5: T(4, 14),
    imprimante5: T(4, 19),
    // S6 — l'entrée du siècle
    alors: T(5, 0),
    siecle: T(5, 5),
    fumee: T(5, 6),
    lunettes: T(5, 7),
    noires: T(5, 8),
    cape: T(5, 9),
    il6: T(5, 10),
    mais: T(5, 15),
    pourquoi: T(5, 16),
    star: T(5, 24),
    sauf: T(5, 25),
    // S7 — la console (la nuit)
    cette: T(6, 0),
    force: T(6, 3),
    console: T(6, 5),
    un: T(6, 8),
    bouton: T(6, 10),
    heros7: T(6, 12),
    clic: T(6, 13),
    enfin: T(6, 14),
    // S8 — toute la ville
    lendemain: T(7, 1),
    jentre8: T(7, 2),
    place8: T(7, 5),
    epique: T(7, 8),
    he: T(7, 10),
    bruit: T(7, 15),
    mes: T(7, 17),
    bip: T(7, 20),
    qui8: T(7, 22),
    console8: T(7, 27),
    toute: T(7, 29),
    danse: T(7, 32),
    meme: T(7, 35),
    bagarre: T(7, 37),
    bon: T(7, 41),
    tout: T(7, 45),
    moi8: T(7, 50),
    etvous: T(7, 51),
    fin7: T(7, 59),
  };
  const trous = {
    fanfare: trou(0, 13),
    riff: trou(1, 5),
    orchestre: trou(1, 16),
    imp1: trou(2, 6),
    imp2: trou(3, 4),
    imp3: trou(4, 6),
    imp4: trou(5, 9),
    epique: trou(6, 13),
    imp8: trou(7, 9),
  };
  const cuts = {
    scene: Array.from({ length: 8 }, (_, s) => C(s, 0) - 0.005),
    /** S2 : de la place au hall de la mairie (« Le maire ») */
    hall2: C(1, 11) - 0.005,
    /** S3 : de la place à l'intérieur de l'épicerie (« J'entre ») */
    epi3: C(2, 3) - 0.005,
    /** S5 : du perron de la mairie au hall (« l'élan… ») */
    hall5: C(4, 6) - 0.005,
  };
  /** Début de la boucle de danse (calé sur une image) : un peu avant « Toute la ville danse ». */
  const boucle = Math.round((e.toute - 0.15) * 30) / 30;
  return {
    ...e,
    trous,
    cuts,
    boucle,
    fin,
    /** la feuille se pose sur la tête du héros (épicerie) */
    feuille1: trous.imp1.a + 1.28,
    /** la cartouche tombe sur la tête du héros (mairie) */
    bonk: trous.imp3.a + 1.32,
    /** le serveur « éteint » puis « rallume » le héros (appui sur le nez) */
    off: e.et4 - 0.08,
    on: e.rallumez + 0.42,
    /** les grilles de l'arche s'ouvrent (S6) */
    grilles6: e.cape + 0.2,
    /** le héros sort du tas de papier (S6) */
    jaillit: e.mais - 0.12,
    /** clic sur le bouton HÉROS (S7) */
    clicT: e.clic + 0.04,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}
/** Lieu montré à l'instant T. */
export function lieuA(e: Ev, T: number): Lieu {
  const s = sceneA(e, T);
  if (s === 1) return T >= e.cuts.hall2 ? "hall" : "place";
  if (s === 2) return T >= e.cuts.epi3 ? "epicerie" : "place";
  if (s === 3) return "resto";
  if (s === 4) return T >= e.cuts.hall5 ? "hall" : "place";
  if (s === 6) return "console";
  return "place";
}

// ------------------------------------------------------------------ Les enceintes municipales et leurs banderoles
export type Ban = "superheros" | "rockstar" | "orchestre" | "imprimante" | "bourrage" | "encre" | "epique";
export type Enceinte = { id: string; lieu: Lieu; p: V3; ry: number; ban: { p: V3; l: number; h: number }; ech: number };
/** Une enceinte au-dessus d'une porte dont la face est tournée de `ry` (0 = vers +z) ; `p` = centre de la porte au sol (sur le nu du mur). */
function surPorte(id: string, lieu: Lieu, p: V3, ry: number, ech = 1, yEnc = Y_ENC, yBan = Y_BAN): Enceinte {
  const s = Math.sin(ry);
  const c = Math.cos(ry);
  const av = (k: number): V3 => [p[0] + s * k, 0, p[2] + c * k];
  const a = av(ENC.p / 2 + 0.25);
  const b = av(0.32);
  return { id, lieu, p: [a[0], yEnc, a[2]], ry, ban: { p: [b[0], yBan, b[2]], l: BAN.l * ech, h: BAN.h * ech }, ech };
}
export const ENCEINTES: Enceinte[] = [
  { id: "arche", lieu: "place", p: ENC_ARCHE, ry: 0, ban: BAN_ARCHE, ech: 1.55 },
  surPorte("boul", "place", [BOUL.porte, 0, NORD], 0),
  surPorte("epi", "place", [EPI.porte, 0, NORD], 0),
  surPorte("tonton", "place", [TONTON.porte, 0, NORD], 0),
  surPorte("mairie", "place", [OUEST, 0, MAIRIE.porte], PI / 2, 1.25, 6.3, 7.75),
  surPorte("int-epi", "epicerie", [PORTE_EPI.x, 0, -8], 0),
  surPorte("int-res", "resto", [PORTE_RES.x, 0, -8], 0),
  surPorte("int-hall", "hall", [PORTE_HALL.x, 0, -10], 0, 1.15, 6.0, 7.25),
];
export const enceinte = (id: string) => ENCEINTES.find((x) => x.id === id) ?? ENCEINTES[0];
/** Point de sortie du papier (bouche de l'enceinte), monde. */
export function bouche(id: string): V3 {
  const x = enceinte(id);
  const k = (ENC.p / 2 + 0.1) * x.ech;
  return [x.p[0] + Math.sin(x.ry) * k, x.p[1] - 0.2 * x.ech, x.p[2] + Math.cos(x.ry) * k];
}

/** Rythme de la danse (S8) : phase dans le motif, numéro de la boucle ; null avant la danse. */
export function rythme(e: Ev, T: number): { ph: number; n: number } | null {
  if (T < e.boucle) return null;
  const u = T - e.boucle;
  return { ph: u % PERIODE, n: Math.floor(u / PERIODE) };
}
/** Indice du dernier « tac » (0..2) du motif, -1 pendant le moteur, 3 pendant le bip. */
export function tacDe(ph: number): number {
  if (ph < MOTIF.tacs[0]) return -1;
  if (ph < MOTIF.tacs[1]) return 0;
  if (ph < MOTIF.tacs[2]) return 1;
  if (ph < MOTIF.bip0) return 2;
  if (ph < MOTIF.bip1) return 3;
  return 4;
}

export type EtatEnc = { ban: Ban | null; voyant: string; secousse: number; lum: number; papier: number };
/** État d'une enceinte : banderole affichée, couleur du voyant, secousse (quand elle imprime). */
export function etatEnceinte(d: DonneesE, id: string, T: number): EtatEnc {
  const e = d.e;
  const tr = e.trous;
  const s = sceneA(e, T);
  const idle: EtatEnc = { ban: null, voyant: "#3AE06A", secousse: 0, lum: 0, papier: 0 };
  const star = (ban: Ban, t0: number, t1 = 1e9): EtatEnc | null => (T >= t0 && T < t1 ? { ban, voyant: "#FFD23A", secousse: 0.4 * Math.exp(-(T - t0) / 0.6), lum: k01(T, t0, t0 + 0.08), papier: 0 } : null);
  const imp = (t0: number, duree = 1.3, ban: Ban = "imprimante"): EtatEnc | null => {
    if (T < t0) return null;
    const u = T - t0;
    const actif = u < duree;
    return { ban, voyant: clign(T, 3) ? "#FF2A2A" : "#5A0A0A", secousse: actif ? 0.6 : 0, lum: k01(T, t0, t0 + 0.06), papier: actif ? 1 : 0 };
  };
  let r: EtatEnc | null = null;
  const danse = rythme(e, T);
  if (id === "arche") {
    if (s === 0) r = star("superheros", tr.fanfare.a);
    else if (s === 5) r = imp(tr.imp4.a, 1.6);
    else if (s === 7) r = imp(tr.imp8.a, 1.1) ?? star("epique", e.place8 - 0.05);
  } else if (id === "boul") {
    if (s === 1) r = star("rockstar", tr.riff.a);
    else if (s === 7 && T >= e.mes - 0.35) r = imp(e.mes - 0.35, 0.8);
  } else if (id === "int-hall") {
    if (s === 1) r = star("orchestre", tr.orchestre.a);
    else if (s === 4) r = imp(tr.imp3.a, 1.7, T >= tr.imp3.a + 0.55 ? "encre" : "imprimante");
  } else if (id === "int-epi") {
    if (s === 2) r = imp(tr.imp1.a, 1.3);
  } else if (id === "int-res") {
    if (s === 3) r = imp(tr.imp2.a, 1.3, T >= tr.imp2.a + 0.7 ? "bourrage" : "imprimante");
  } else if (id === "mairie") {
    if (s === 7 && T >= e.qui8 - 0.4) r = imp(e.qui8 - 0.4, 0.8);
  }
  if (s === 7 && danse) {
    // toute la ville : chaque enceinte imprime en rythme
    const tac = tacDe(danse.ph);
    r = { ban: "imprimante", voyant: tac === 3 || clign(T, 3) ? "#FF2A2A" : "#5A0A0A", secousse: tac >= 0 && tac <= 2 ? 0.8 : danse.ph < MOTIF.krr ? 0.4 : 0, lum: 1, papier: 1 };
  }
  return r ?? idle;
}

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme. Ne s'anime QUE sur les répliques du personnage. */
export function parle(d: DonneesE, qui: string, T: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/!/.test(w.texte) || /^[A-ZÉÈÊÀ]{2,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "spirale";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "heros" | "policier" | "boulanger" | "maire" | "vendeuse" | "serveur" | "cliente" | "habitant" | "fig";
export type Tient = "rien" | "baguette" | "panier" | "plateau" | "telephone" | "lampe" | "levier" | "cartouche" | "feuille" | "fourchette" | "croissants";
/** Apparence d'un figurant. coiffure : 0 courts, 1 longs, 2 chignon, 3 chapeau, 4 casquette. */
export type Look = { haut: string; bas: string; chauss: string; peau: string; cheveux: string; coiffure: number; acc: string; cils: boolean };
export const LOOKS: Look[] = [
  { haut: "#E8505B", bas: "#2E3A59", chauss: "#3A2A20", peau: "#F1C9A5", cheveux: "#3A2416", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#4FB3E8", bas: "#E9E2D0", chauss: "#F4F4F4", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 1, acc: "#FFFFFF", cils: true },
  { haut: "#F2C230", bas: "#4A4F5A", chauss: "#202020", peau: "#E8B48A", cheveux: "#8A4A1E", coiffure: 3, acc: "#D84A8A", cils: true },
  { haut: "#7BC67A", bas: "#3B3B46", chauss: "#5A3A22", peau: "#8E5A3A", cheveux: "#121010", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#B07AE0", bas: "#2A2A34", chauss: "#E8E8E8", peau: "#F4D2B4", cheveux: "#D8B060", coiffure: 2, acc: "#FFFFFF", cils: true },
  { haut: "#F08A3A", bas: "#5A6E8A", chauss: "#2A2A2A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 4, acc: "#2D6FD0", cils: false },
  { haut: "#2FB59A", bas: "#E4D6B0", chauss: "#7A3A2A", peau: "#F0C8A8", cheveux: "#9A9AA2", coiffure: 3, acc: "#2E3A59", cils: false },
  { haut: "#F27AA8", bas: "#3A4A6A", chauss: "#F2F2F2", peau: "#B97A52", cheveux: "#241612", coiffure: 1, acc: "#FFFFFF", cils: true },
  { haut: "#5A7AE8", bas: "#C8B28A", chauss: "#3A2A1A", peau: "#EDC2A0", cheveux: "#C26A2A", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#E6E6EE", bas: "#3A6A3A", chauss: "#2A2A2A", peau: "#7A4A32", cheveux: "#0E0C0C", coiffure: 2, acc: "#FFFFFF", cils: true },
  { haut: "#C84A3A", bas: "#E8D8B8", chauss: "#4A3020", peau: "#F2CFB0", cheveux: "#5A3A22", coiffure: 4, acc: "#F2C230", cils: false },
  { haut: "#3AB0B8", bas: "#5A3A6A", chauss: "#F0F0F0", peau: "#D8A07A", cheveux: "#E0C080", coiffure: 1, acc: "#FFFFFF", cils: true },
];
export type Act = {
  id: string;
  role: Role;
  look?: Look;
  p: V3;
  ry: number;
  /** bascule autour des pieds (< 0 : en arrière) */
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  rouge?: number;
  droite?: Tient;
  gauche?: Tient;
  /** cheveux en pétard : 0 normaux, 1 dressés */
  cheveux?: number;
  /** cape : undefined = aucune ; sinon force du vent (0..1) */
  cape?: number;
  /** lunettes noires (le héros, à partir de S6) */
  noires?: boolean;
  /** feuille posée sur la tête ; cartouche posée sur la tête */
  feuille?: boolean;
  cartouche?: boolean;
  /** les croissants qui clignotent (S8) */
  led?: number;
};
/** Squelette d'un acteur (monde). */
export const squeletteA = (a: Act) => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);

// ------------------------------------------------------------------ Déplacements (étapes calées sur les événements)
/** Une étape : partir à `a`, arriver à `b` en (x, z), puis se tourner vers `ry` ; `saut` = hauteur d'un bond pendant le trajet. */
type Etape = { a: number; b: number; x: number; z: number; ry: number; saut?: number };
type Pos = { p: V3; ry: number; v: number; dist: number; saut: number };
function suivre(l: Etape[], T: number): Pos {
  let x = l[0].x;
  let z = l[0].z;
  let ry = l[0].ry;
  let dist = 0;
  for (let i = 1; i < l.length; i++) {
    const s = l[i];
    if (T < s.a) break;
    const D = Math.hypot(s.x - x, s.z - z);
    const cap = D > 0.05 ? Math.atan2(s.x - x, s.z - z) : s.ry;
    if (T < s.b) {
      const u = borne((T - s.a) / Math.max(1e-3, s.b - s.a));
      const k = lisse(u);
      const v = D / Math.max(1e-3, s.b - s.a);
      const ryM = D > 0.05 ? melA(ry, cap, k01(u, 0, 0.18)) : melA(ry, s.ry, k);
      return { p: [mel(x, s.x, k), 0, mel(z, s.z, k)], ry: ryM, v: D > 0.05 ? v * 1.4 * Math.sin(PI * u) + 0.4 : 0, dist: dist + D * k, saut: (s.saut ?? 0) * 4 * u * (1 - u) };
    }
    dist += D;
    const k = k01(T, s.b, s.b + 0.3);
    ry = D > 0.05 ? melA(cap, s.ry, k) : s.ry;
    x = s.x;
    z = s.z;
  }
  return { p: [x, 0, z], ry, v: 0, dist, saut: 0 };
}
const E = (a: number, b: number, x: number, z: number, ry: number, saut?: number): Etape => ({ a, b, x, z, ry, saut });
const marcheP = (P: Pos, amp = 1) => (P.v > 0.3 ? marche(P.dist * 3.3, Math.min(1.6, amp * (0.8 + P.v * 0.1))) : null);

/** Positions clés (pieds, [x, z]). */
export const POS = {
  // S1 la place
  heros1: [-8.6, 2.4] as [number, number],
  pol0: [0.4, -31] as [number, number],
  pol1a: [0.2, -21.9] as [number, number],
  pol1: [0, -16.6] as [number, number],
  pol1b: [-0.6, -13.4] as [number, number],
  // S2 la boulangerie, le hall
  boul0: [BOUL.porte, NORD - 0.6] as [number, number],
  boul2: [BOUL.porte, NORD + 3.7] as [number, number],
  maire0: [XH, -11.2] as [number, number],
  maire2: [XH, -8.2] as [number, number],
  maire2b: [XH, -2.4] as [number, number],
  // S3
  heros3p: [EPI.porte - 0.4, NORD + 6.4] as [number, number],
  heros3a: [PORTE_EPI.x, -9.6] as [number, number],
  heros3: [XE - 1.8, -4.2] as [number, number],
  vendeuse: [XE + 1.8, -4.3] as [number, number],
  // S4
  heros4a: [PORTE_RES.x, -9.6] as [number, number],
  heros4: [XR - 3.4, -4.0] as [number, number],
  serveur: [XR + 3.6, -0.6] as [number, number],
  serveur4: [XR - 1.9, -3.4] as [number, number],
  cliente: [XR + 0.8, -4.35] as [number, number],
  // S5
  heros5p: [OUEST + 15.5, MAIRIE.porte + 0.2] as [number, number],
  heros5a: [XH, -11.0] as [number, number],
  heros5: [XH, -3.2] as [number, number],
  maire5: [XH + 4.2, 2.0] as [number, number],
  maire5b: [XH + 1.9, -1.9] as [number, number],
  // S6
  heros6: [0, NORD - 4.2] as [number, number],
  heros6b: [0, NORD + 1.4] as [number, number],
  habitant: [8.4, -15.0] as [number, number],
  // S7
  heros7a: [PORTE_CONS.x - 0.6, PORTE_CONS.z] as [number, number],
  heros7: [XC - 0.2, -1.75] as [number, number],
  // S8
  heros8a: [0.3, -33] as [number, number],
  heros8: [0, -11.6] as [number, number],
  heros8b: [0, -4.4] as [number, number],
  pol8a: [-0.4, -30] as [number, number],
  pol8: [-2.8, -17.6] as [number, number],
  boul8: [BOUL.porte, NORD + 3.4] as [number, number],
  maire8: [HAUT_MAIRIE.x + 1.2, MAIRIE.porte + 0.4] as [number, number],
  fight1: [BOUL.porte - 2.4, NORD + 6.2] as [number, number],
  fight2: [BOUL.porte + 1.3, NORD + 6.2] as [number, number],
};

// ------------------------------------------------------------------ Poses utilitaires
const auCiel = (T: number, a = 0.25): { bg: Mb; bd: Mb } => ({ bg: [-2.75 + Math.sin(T * 26) * a, 0.55, -0.3], bd: [-2.75 - Math.sin(T * 26) * a, 0.55, -0.3] });
const applaudit = (T: number, g = 0): Pose => {
  const k = 0.5 + 0.5 * Math.sin(T * 22 + g);
  return { ...debout(T, g), bg: G.clap(k), bd: G.clap(k) };
};
const rit = (T: number, g = 0): Pose => ({ ...debout(T, g), y: 0.03 * Math.abs(Math.sin(T * 14 + g)), torse: 0.12 + 0.05 * Math.sin(T * 14 + g), bg: [-0.5, 0.3, -1.6], bd: [-0.5, 0.3, -1.6] });
/** Hauteur d'assise des chaises. */
export const SIEGE_H = 1.05;
/** Pose « robot » de la DANSE DE L'IMPRIMANTE, en rythme (variante miroir `m` = ±1). */
export function danse(T: number, ph: number, m = 1, g = 0): Pose {
  const tac = tacDe(ph);
  const base = debout(T, g);
  const side = (b: Pose): Pose => (m > 0 ? b : { ...b, bg: b.bd, bd: b.bg, tete: [-(b.tete?.[0] ?? 0), b.tete?.[1] ?? 0, -(b.tete?.[2] ?? 0)] });
  if (tac === -1) {
    // le moteur qui force : genoux pliés, bras en avant, tout le corps vibre
    const v = 0.035 * Math.sin(T * 70 + g);
    return { ...base, y: -0.2 + v, torse: 0.1, jg: [-0.35, 0.12, 0.7], jd: [-0.35, 0.12, 0.7], bg: [-1.3, 0.2, -1.4], bd: [-1.3, 0.2, -1.4], tete: [0, 0, v * 3] };
  }
  if (tac === 0) return side({ ...base, y: -0.05, bg: [-1.57, 0.0, -1.57], bd: [0.0, 0.9, -0.2], jg: [0], jd: [0.0, 0.25, 0], tete: [0.3, 0, 0.25] });
  if (tac === 1) return side({ ...base, y: -0.05, bg: [0.0, 0.9, -0.2], bd: [-1.57, 0.0, -1.57], jg: [0.0, 0.25, 0], jd: [0], tete: [-0.3, 0, -0.25] });
  if (tac === 2) return side({ ...base, y: -0.25, torse: 0.08, bg: [-1.57, 0.12, 0], bd: [-1.57, 0.12, 0], jg: [-0.4, 0.1, 0.8], jd: [-0.4, 0.1, 0.8], tete: [0, 0.15, 0] });
  if (tac === 3) return { ...base, y: 0.12, bg: [-3.05, 0.12, 0], bd: [-3.05, 0.12, 0], jg: [0, 0.05, 0], jd: [0, 0.05, 0], tete: [0, -0.2, 0] };
  return { ...base, y: -0.05, bg: [-0.6, 0.2, -1.5], bd: [-0.6, 0.2, -1.5], tete: [0, 0, 0] };
}
/** Visage de la danse : yeux ronds au bip. */
const faceDanse = (ph: number, rose = true) => (tacDe(ph) === 3 ? F("rond", "haut", "o", [0, -0.3]) : F("joie", "haut", "grand_sourire", [0, 0], { rose }));

// ------------------------------------------------------------------ Le héros
export function heros(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const tr = e.trous;
  const s = sceneA(e, T);
  const L = lieuA(e, T);
  const ouv = parle(d, "heros", T);
  let p: V3 = [POS.heros1[0], 0, POS.heros1[1]];
  let ry = 0.25;
  let pose: Pose = debout(T, 0.3);
  let face = F("normal", "doux", ouv ? "dents" : "sourire");
  let lacet = 0;
  let tangage = 0;
  let rx = 0;
  let rouge = 0;
  let cheveux = 0;
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  let cape: number | undefined;
  let noires = false;
  let feuille = false;
  let cartouche = false;
  let y = 0;
  if (s === 0) {
    // ---- S1 : il présente sa ville ; puis il regarde le policier, bras croisés, jaloux
    pose = { ...debout(T, 0.3), bg: [-1.1, 0.75, -0.6], bd: [-1.1, 0.75, -0.6] };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
    if (T >= e.entres - 0.2) {
      ry = melA(0.25, -0.35, k01(T, e.entres - 0.2, e.entres + 0.2));
      pose = { ...debout(T, 0.3), bg: [-2.0, -0.15, -0.1], bd: G.hanche() };
      face = F("normal", "haut", ouv ? "dents" : "sourire", [-0.6, -0.3]);
    }
    if (T >= tr.fanfare.a - 0.1) {
      ry = melA(-0.35, -0.7, k01(T, tr.fanfare.a - 0.1, tr.fanfare.a + 0.3));
      pose = { ...debout(T, 0.3), bg: [-0.2, 0.3, -0.2], bd: [-0.2, 0.3, -0.2] };
      face = F("rond", "haut", "o", [-0.8, -0.3]);
      lacet = -0.3;
    }
    if (T >= e.bonjour) {
      ry = -0.2;
      pose = { ...debout(T, 0.3), bg: G.croise(), bd: G.croise(), jg: [Math.max(0, Math.sin(T * 12)) * -0.25, 0.1, 0.3] };
      face = F("mifermes", "fronces", "pince", [-0.7, 0]);
      lacet = -0.45;
    }
    if (T >= e.le1 - 0.1) {
      lacet = 0;
      pose = { ...debout(T, 0.3), bg: G.croise(), bd: [-1.2, -0.3, -1.5 + 0.3 * Math.sin(T * 6)] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
    }
  } else if (s === 1) {
    return null;
  } else if (s === 2) {
    if (L === "place") {
      // ---- S3 « Et moi ? » : devant l'épicerie, il se désigne, plein d'espoir
      p = [POS.heros3p[0], 0, POS.heros3p[1]];
      ry = 0.1;
      pose = { ...debout(T, 0.3), bg: [-0.9, -0.55, -1.9], bd: [-0.5, 0.4, -0.6] };
      face = F("grand", "haut", ouv ? "dents" : "sourire", [0, 0], { rose: true });
      tangage = -0.1;
    } else {
      // ---- S3 l'épicerie : il entre, fier… IMPRIMANTE n°1 : une feuille sur la tête
      const P = suivre([E(-1e9, -1e9, POS.heros3a[0], POS.heros3a[1], 0), E(e.cuts.epi3 + 0.25, tr.imp1.a - 0.1, POS.heros3[0], POS.heros3[1], 0.25)], T);
      p = P.p;
      ry = P.ry;
      pose = marcheP(P, 1.15) ?? debout(T, 0.3);
      if (P.v > 0.3) pose = { ...pose, torse: -0.1 };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
      if (T >= tr.imp1.a - 0.25) {
        // « ta-daa » : bras grands ouverts vers le ciel… puis il se fige, déconfit
        const k = k01(T, tr.imp1.a - 0.25, tr.imp1.a);
        pose = { ...debout(T, 0.3), bg: mixM([0, 0.06, 0], [-2.4, 0.85, -0.1], k), bd: mixM([0, 0.06, 0], [-2.4, 0.85, -0.1], k) };
        face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
        if (T >= tr.imp1.a + 0.3) {
          face = F("rond", "haut", "o", [0, -0.6]);
          tangage = -0.35;
        }
        if (T >= e.feuille1 - 0.1) {
          pose = { ...debout(T, 0.3), bg: mixM([-2.4, 0.85, -0.1], [0, 0.12, 0], k01(T, e.feuille1, e.feuille1 + 0.25)), bd: mixM([-2.4, 0.85, -0.1], [0, 0.12, 0], k01(T, e.feuille1, e.feuille1 + 0.25)) };
          face = F("mifermes", "plat", "droite", [0, 0]);
          tangage = 0;
        }
      }
      feuille = T >= e.feuille1 && T < e.cest - 0.1;
      if (T >= e.euh) {
        ry = melA(0.25, 0.7, k01(T, e.euh, e.euh + 0.3));
        face = F("mifermes", "plat", "droite", [0.6, 0]);
      }
      if (T >= e.cest - 0.15) {
        // il arrache la feuille et la secoue, furieux
        droite = "feuille";
        pose = { ...debout(T, 0.3), bd: [-2.5 + Math.sin(T * 24) * 0.3, 0.25, -0.3], bg: [-0.8, 0.5, -1.2] };
        face = F("furie", "colere", ouv ? "beant" : "dents", [0.5, 0], { veine: true });
        rouge = 1;
      }
      if (T >= e.cest2 - 0.1) {
        // « C'est MA musique ! » : poings serrés, il hurle au plafond
        ry = 0.2;
        pose = { ...debout(T, 0.3), bd: [-0.2 + Math.sin(T * 20) * 0.15, 0.35, -1.9], bg: [-0.2 - Math.sin(T * 20) * 0.15, 0.35, -1.9], torse: -0.1 };
        face = F("furie", "colere", ouv ? "beant" : "dents", [0, -0.3], { veine: true });
        rouge = 2;
        cheveux = 1;
        tangage = -0.15;
        y = 0.12 * Math.abs(Math.sin(T * 12));
      }
    }
  } else if (s === 3) {
    // ---- S4 le restaurant : sur la pointe des pieds… IMPRIMANTE n°2 : bourrage ; le serveur l'« éteint » et le « rallume »
    const P = suivre([E(-1e9, -1e9, POS.heros4a[0], POS.heros4a[1], 0), E(e.jentre4 - 0.05, tr.imp2.a - 0.05, POS.heros4[0], POS.heros4[1], 0.35)], T);
    p = P.p;
    ry = P.ry;
    if (P.v > 0.3) {
      // grands pas de pointe des pieds, doigt sur la bouche
      const ph = P.dist * 1.6;
      const a = Math.sin(ph);
      pose = { y: 0.18 + 0.12 * Math.abs(a), torse: 0.18, tete: [0, 0, 0], jg: [-0.9 * Math.max(0, a), 0.05, 1.3 * Math.max(0, a)], jd: [-0.9 * Math.max(0, -a), 0.05, 1.3 * Math.max(0, -a)], bg: [-1.3, -0.3, -2.3], bd: [0.3, 0.5, -0.8] };
    } else pose = { ...debout(T, 0.3), y: 0.1, bg: [-1.3, -0.3, -2.3], bd: [0.3, 0.5, -0.8] };
    face = F("mifermes", "haut", "o", [0.5, 0]);
    if (T >= tr.imp2.a) {
      const u = T - tr.imp2.a;
      // il se recroqueville à chaque feuille qui part
      pose = { ...debout(T, 0.3), y: -0.15, torse: 0.2, bg: G.tete(), bd: G.tete(), jg: [-0.3, 0.1, 0.5], jd: [-0.3, 0.1, 0.5] };
      face = F("points", "inquiet", "tremble", [0.4, -0.4], { sueur: true });
      rouge = u > 0.6 ? 1 : 0;
      tangage = 0.12;
    }
    if (T >= e.bourrage) {
      pose = { ...debout(T, 0.3), bg: [-0.6, 0.4, -1.3], bd: [-0.6, 0.4, -1.3] };
      face = F("grand", "inquiet", "tremble", [0.8, 0], { sueur: true });
      ry = 0.9;
      tangage = 0;
    }
    if (T >= e.eteignez - 0.1) {
      ry = melA(0.9, 0.5, k01(T, e.eteignez, e.eteignez + 0.3));
      face = F("rond", "inquiet", "o", [0.7, 0]);
    }
    if (T >= e.off) {
      // ÉTEINT : il s'affaisse d'un coup, yeux fermés
      pose = { ...debout(T, 0.3), y: -0.1, torse: 0.4, bg: [0.15, 0.1, 0], bd: [0.15, 0.1, 0], tete: [0, 0.5, 0] };
      face = F("ferme", "plat", "droite");
      tangage = 0.55;
    }
    if (T >= e.on) {
      // RALLUMÉ : il se redresse d'un coup, raide, yeux ronds
      const k = Math.max(0, sursaut(T, e.on, 18, 0.12));
      pose = { ...debout(T, 0.3), y: 0.08 * k, bg: [0.05, 0.05, 0], bd: [0.05, 0.05, 0] };
      face = F("rond", "haut", "droite", [0, 0]);
      tangage = -0.05;
    }
  } else if (s === 4) {
    if (L === "place") {
      // ---- S5 devant la mairie : position de départ du sprinteur… il s'élance
      p = [POS.heros5p[0], 0, POS.heros5p[1]];
      ry = -PI / 2;
      const crouch: Pose = { y: -0.55, torse: 0.85, tete: [0, -0.7, 0], jg: [-1.2, 0.08, 2.0], jd: [0.35, 0.08, 1.4], bg: [-0.9 + Math.sin(T * 9) * 0.1, 0.12, -0.1], bd: [-0.9 - Math.sin(T * 9) * 0.1, 0.12, -0.1] };
      pose = { ...crouch, y: crouch.y! + 0.04 * Math.sin(T * 9) };
      face = F("plisse", "colere", ouv ? "dents" : "pince", [-0.4, -0.4]);
      if (T >= e.prends + 0.15) {
        const P = suivre([E(-1e9, -1e9, POS.heros5p[0], POS.heros5p[1], -PI / 2), E(e.prends + 0.15, e.prends + 1.6, PIED_MAIRIE - 0.8, MAIRIE.porte, -PI / 2)], T);
        p = P.p;
        ry = P.ry;
        pose = { ...marche(P.dist * 2.6, 1.7), torse: 0.3 };
        face = F("furie", "colere", "dents", [0, 0]);
      }
    } else {
      // ---- S5 le hall : il déboule en courant… IMPRIMANTE n°3 : « PLUS D'ENCRE », cartouche sur la tête
      const P = suivre([E(-1e9, -1e9, POS.heros5a[0], POS.heros5a[1], 0), E(e.cuts.hall5 + 0.1, tr.imp3.a + 0.25, POS.heros5[0], POS.heros5[1], 0)], T);
      p = P.p;
      ry = P.ry;
      pose = P.v > 0.3 ? { ...marche(P.dist * 2.4, 1.7), torse: 0.3 } : debout(T, 0.3);
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
      if (T >= tr.imp3.a) {
        // il dérape, se cabre, bras en moulinet
        const k = 1 - k01(T, tr.imp3.a + 0.25, tr.imp3.a + 0.6);
        rx = -0.25 * k;
        if (T < e.bonk) pose = { ...debout(T, 0.3), ...auCiel(T, 0.4) };
        face = F("grand", "inquiet", "o", [0, -0.5]);
        tangage = -0.4;
      }
      if (T >= e.bonk) {
        // BONK : assis par terre, la cartouche sur la tête, yeux en spirale
        const k = k01(T, e.bonk, e.bonk + 0.25);
        pose = { y: mel(0, 0.24 - 0.95, k), torse: -0.08, tete: [0, 0, 0], jg: [-1.45 * k, 0.16, 0.1], jd: [-1.45 * k, 0.16, 0.25], bg: [0.15, 0.4, -0.2], bd: [0.15, 0.4, -0.2] };
        face = F("spirale", "plat", "tremble");
        cartouche = true;
        tangage = 0.1 * Math.sin(T * 5);
        lacet = 0.15 * Math.sin(T * 4);
      }
      if (T >= e.je5 - 0.15) {
        // « Je ne suis pas une imprimante ! » : il bondit sur ses pieds, rouge de colère
        const u = T - (e.je5 - 0.15);
        y = Math.max(0, 0.7 * Math.sin(Math.min(PI, u * 6)));
        pose = { ...debout(T, 0.3), bg: [-0.2 + Math.sin(T * 22) * 0.15, 0.35, -1.9], bd: [-2.6 + Math.sin(T * 22) * 0.3, 0.3, -0.3] };
        face = F("furie", "colere", ouv ? "beant" : "dents", [0.3, 0], { veine: true });
        rouge = 3;
        cheveux = 1;
        cartouche = false;
        lacet = 0.3;
        tangage = 0;
        ry = 0.4;
      }
    }
  } else if (s === 5) {
    // ---- S6 l'entrée du siècle (place) : derrière les grilles, fumée, lunettes noires, cape… AVALANCHE de papier
    p = [POS.heros6[0], 0, POS.heros6[1]];
    ry = 0;
    pose = { ...debout(T, 0.3), bg: G.hanche(), bd: G.hanche() };
    face = F("mifermes", "un_haut", ouv ? "dents" : "smirk");
    if (T >= e.lunettes - 0.1) {
      // il chausse ses lunettes noires, très lentement
      const k = fen(T, e.lunettes - 0.1, e.lunettes + 0.2, e.noires + 0.2, e.noires + 0.45);
      pose = { ...debout(T, 0.3), bg: G.hanche(), bd: mixM(G.hanche(), [-2.2, -0.35, -2.2], k) };
    }
    noires = T >= e.noires - 0.05;
    if (noires) face = F("normal", "un_haut", ouv ? "dents" : "smirk");
    if (T >= e.cape - 0.15) {
      cape = 0.4 + 0.6 * k01(T, e.cape - 0.15, e.cape + 0.2);
      // la cape : il tourne sur lui-même d'un grand geste
      const k = k01(T, e.cape - 0.2, e.cape + 0.15);
      ry = 2 * PI * k;
      pose = { ...debout(T, 0.3), bg: [-1.8, 1.2, -0.2], bd: G.hanche() };
    }
    if (T >= e.grilles6 - 0.1) {
      // il pousse les deux grilles et avance sous l'arche
      const P = suivre([E(-1e9, -1e9, POS.heros6[0], POS.heros6[1], 0), E(e.grilles6 + 0.05, tr.imp4.a + 0.45, POS.heros6b[0], POS.heros6b[1], 0)], T);
      p = P.p;
      ry = P.ry;
      pose = { ...(marcheP(P, 1.2) ?? debout(T, 0.3)), bg: [-1.5, 0.6, -0.2], bd: [-1.5, 0.6, -0.2] };
      if (T >= tr.imp4.a + 0.4) pose = { ...debout(T, 0.3), bg: [-2.6, 0.9, -0.1], bd: [-2.6, 0.9, -0.1] };
      face = F("normal", "haut", "grand_sourire");
    }
    if (T >= tr.imp4.a + 0.75) {
      face = F("normal", "plat", "droite", [0, -0.3]);
      pose = { ...debout(T, 0.3), bg: [-0.2, 0.3, -0.2], bd: [-0.2, 0.3, -0.2] };
    }
    if (T >= tr.imp4.a + 1.3) face = F("normal", "plat", "droite", [0, 0]);
    if (T >= e.jaillit) {
      // il JAILLIT du tas : bras au ciel, cheveux dressés, il hurle
      const u = T - e.jaillit;
      y = Math.max(0, 1.3 * Math.sin(Math.min(PI, u * 4.2))) * (u < 0.75 ? 1 : 0);
      pose = { ...debout(T, 0.3), ...auCiel(T, 0.35), jg: [-0.2, 0.15, 0.3], jd: [-0.2, 0.15, 0.3] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, -0.6], { veine: true });
      rouge = 3;
      cheveux = 1;
      tangage = -0.35;
    }
    cape = cape ?? undefined;
    if (cape !== undefined && T >= e.grilles6) cape = 0.5 + 0.5 * k01(T, tr.imp4.a, tr.imp4.a + 0.3);
  } else if (s === 6) {
    // ---- S7 la console (nuit) : il se faufile, force le panneau, soulève le capot… CLIC
    noires = true;
    cape = 0.15;
    const P = suivre([E(-1e9, -1e9, POS.heros7a[0], POS.heros7a[1], PI / 2), E(e.cuts.scene[6] + 0.1, e.force - 0.15, POS.heros7[0], POS.heros7[1], PI)], T);
    p = P.p;
    ry = P.ry;
    droite = "lampe";
    if (P.v > 0.3) {
      const ph = P.dist * 1.8;
      const a = Math.sin(ph);
      pose = { y: -0.15 + 0.08 * Math.abs(a), torse: 0.3, tete: [0, 0, 0], jg: [-0.8 * Math.max(0, a), 0.06, 1.2 * Math.max(0, a)], jd: [-0.8 * Math.max(0, -a), 0.06, 1.2 * Math.max(0, -a)], bg: [-0.9, 0.4, -1.2], bd: [-1.3, -0.1, -0.2] };
    } else pose = { ...debout(T, 0.3), bd: [-1.3, -0.1, -0.2], bg: [-0.9, 0.4, -1.2] };
    face = F("plisse", "un_haut", "smirk", [0.3, 0]);
    if (T >= e.force - 0.15) {
      // le levier : il force le panneau de la console
      droite = "levier";
      const k = 0.5 + 0.5 * Math.sin(T * 14);
      pose = { ...debout(T, 0.3), torse: 0.25, bd: [-1.0 - 0.3 * k, -0.2, -0.6], bg: [-1.1 - 0.3 * k, 0.2, -0.6], jg: [-0.3, 0.12, 0.4], jd: [0.2, 0.12, 0.1] };
      face = F("furie", "colere", ouv ? "dents" : "dents", [0, 0.5], { sueur: true });
      tangage = 0.3;
    }
    if (T >= e.console + 0.35) {
      droite = "rien";
      pose = { ...debout(T, 0.3), bd: [-0.5, 0.3, -0.5], bg: [-0.5, 0.3, -0.5] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0.3]);
      tangage = 0.15;
    }
    if (T >= e.un - 0.1) {
      // il soulève le capot de verre (main gauche), l'index droit au-dessus du bouton
      const k = k01(T, e.bouton - 0.2, e.bouton + 0.25);
      pose = { ...debout(T, 0.3), torse: 0.2, bg: mixM([-0.5, 0.3, -0.5], [-1.9, 0.3, -0.4], k), bd: [-1.15, -0.15, -0.5] };
      face = F("grand", "haut", ouv ? "dents" : "o", [0, 0.7]);
      tangage = 0.35;
    }
    if (T >= e.heros7 - 0.1) {
      // l'index s'approche… et APPUIE
      const k = k01(T, e.heros7, e.clicT);
      pose = { ...debout(T, 0.3), torse: mel(0.2, 0.38, k), bg: [-1.9, 0.3, -0.4], bd: [mel(-1.15, -0.9, k), -0.12, mel(-0.5, -0.25, k)] };
      face = F(k > 0.95 ? "plisse" : "grand", "haut", ouv ? "dents" : "o", [0, 0.8]);
      tangage = 0.4;
    }
    if (T >= e.trous.epique.a - 0.05) {
      // la musique épique : lumière dorée, cape au vent, bras levés
      const k = k01(T, e.trous.epique.a - 0.05, e.trous.epique.a + 0.4);
      ry = melA(PI, 0.15, k);
      pose = { ...debout(T, 0.3), bg: mixM([-1.9, 0.3, -0.4], [-2.7, 0.6, -0.1], k), bd: mixM([-0.9, -0.12, -0.25], [-2.7, 0.6, -0.1], k) };
      face = F("joie", "haut", "grand_sourire", [0, -0.3], { rose: true });
      tangage = -0.25;
      cape = 0.25 + 0.75 * k;
    }
    if (T >= e.enfin - 0.08) {
      // « ENFIN ! » : poing levé, il saute
      const u = T - (e.enfin - 0.08);
      y = Math.max(0, 0.9 * Math.sin(Math.min(PI, u * 5))) * (u < 0.65 ? 1 : 0);
      pose = { ...debout(T, 0.3), bd: [-2.95, 0.25, -0.2], bg: [-0.3, 0.4, -1.9], jg: [-0.6, 0.1, 1.0], jd: [0, 0.1, 0.3] };
      face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, -0.3], { rose: true });
      tangage = -0.2;
    }
  } else {
    // ---- S8 la place : entrée épique… puis toute la ville danse ; il les rejoint
    noires = true;
    cape = 0.35;
    const P = suivre(
      [E(-1e9, -1e9, POS.heros8a[0], POS.heros8a[1], 0), E(e.cuts.scene[7] + 0.05, e.epique - 0.25, POS.heros8[0], POS.heros8[1], 0), E(e.toute + 0.3, e.bon - 0.3, POS.heros8b[0], POS.heros8b[1], 0)],
      T,
    );
    p = P.p;
    ry = P.ry;
    pose = P.v > 0.3 ? { ...marche(P.dist * 2.9, 1.15), torse: -0.12, bg: G.hanche() } : { ...debout(T, 0.3), bg: G.hanche(), bd: G.hanche() };
    face = F("normal", "un_haut", ouv ? "dents" : "smirk");
    if (T >= e.place8 - 0.05 && T < e.trous.imp8.a + 0.1) cape = 0.4 + 0.6 * k01(T, e.place8 - 0.05, e.place8 + 0.3);
    if (T >= e.epique - 0.25 && P.v <= 0.3) {
      // pose de star, la musique épique
      pose = { ...debout(T, 0.3), bg: G.hanche(), bd: [-2.85, 0.3, -0.15], torse: -0.06 };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
    }
    if (T >= e.trous.imp8.a + 0.1) {
      // l'imprimante… pour le policier ! il se retourne, ravi
      ry = melA(0, PI - 0.4, k01(T, e.trous.imp8.a + 0.1, e.trous.imp8.a + 0.5));
      pose = { ...debout(T, 0.3), bg: [-1.55, -0.5, -2.1], bd: G.hanche() };
      face = F("joie", "haut", "grand_sourire", [0, 0]);
    }
    if (T >= e.mes - 0.3) {
      ry = 0.3;
      pose = { ...debout(T, 0.3), bg: G.croise(), bd: G.croise() };
      face = F("mifermes", "un_haut", "smirk", [-0.5, 0]);
    }
    if (T >= e.qui8 - 0.1) {
      // il siffle, l'air innocent
      ry = -0.6;
      pose = { ...debout(T, 0.3), bg: [0.4, 0.3, -1.4], bd: [0.4, 0.3, -1.4] };
      face = F("mifermes", "haut", "o", [0.6, -0.6]);
      tangage = -0.3;
    }
    if (T >= e.toute + 0.3) {
      pose = P.v > 0.3 ? { ...marche(P.dist * 2.9, 1.0), torse: -0.12, bg: G.croise(), bd: G.croise() } : { ...debout(T, 0.3), bg: G.croise(), bd: G.croise() };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk");
      tangage = 0;
      ry = P.v > 0.3 ? P.ry : 0;
    }
    if (T >= e.bon - 0.1) {
      ry = 0;
      pose = { ...debout(T, 0.3), bg: G.croise(), bd: G.croise(), tete: [0, 0, 0] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk");
      tangage = 0.1 * Math.sin(T * 4);
    }
    const r = rythme(e, T);
    if (T >= e.tout - 0.1 && r) {
      // « tout le monde est comme moi » : il danse avec eux
      pose = danse(T, r.ph, 1, 0.3);
      face = tacDe(r.ph) === 3 ? F("rond", "haut", ouv ? "dents" : "o") : F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
    }
    if (T >= e.etvous - 0.1 && r) {
      // la question : face à nous, il hoche la tête en rythme, la main tendue vers nous
      pose = { ...debout(T, 0.3), y: tacDe(r.ph) === 3 ? 0.08 : 0, bd: [-1.35, -0.2, -0.35], bg: G.hanche(), tete: [0, 0, 0] };
      tangage = tacDe(r.ph) >= 0 && tacDe(r.ph) <= 2 ? 0.12 : 0;
      face = F("joie", "un_haut", ouv ? "dents" : "grand_sourire", [0, 0]);
    }
  }
  pose = { ...pose, y: (pose.y ?? 0) + y, tete: [lacet + (pose.tete?.[0] ?? 0), tangage + (pose.tete?.[1] ?? 0), pose.tete?.[2] ?? 0] };
  // marches de la mairie (perron)
  if (L === "place") p = [p[0], p[1] + yMarche(p[0], p[2]), p[2]];
  return { id: "heros", role: "heros", p, ry, rx, pose, face, ouv, rouge, droite, gauche, cheveux, cape, noires, feuille, cartouche };
}

// ------------------------------------------------------------------ Le policier
export function policier(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const tr = e.trous;
  const s = sceneA(e, T);
  if (s !== 0 && s !== 7) return null;
  const ouv = parle(d, "policier", T);
  let p: V3;
  let ry = 0;
  let pose: Pose = debout(T, 1.1);
  let face = F("mifermes", "fronces", ouv ? "dents" : "smirk");
  let lacet = 0;
  let tangage = 0;
  let cape = 0.25;
  let y = 0;
  let feuille = false;
  if (s === 0) {
    // ---- S1 : marche héroïque vers l'arche, bond, atterrissage de super-héros, salut
    const P = suivre([E(-1e9, -1e9, POS.pol0[0], POS.pol0[1], 0), E(0, tr.fanfare.a - 0.05, POS.pol1a[0], POS.pol1a[1], 0), E(tr.fanfare.a + 0.05, tr.fanfare.a + 0.55, POS.pol1[0], POS.pol1[1], 0, 1.1), E(e.bonjour + 0.3, e.sh, POS.pol1b[0], POS.pol1b[1], 0.15)], T);
    p = P.p;
    ry = P.ry;
    y = P.saut;
    pose = P.v > 0.3 && T < tr.fanfare.a ? { ...marche(P.dist * 2.4, 1.05), torse: -0.1, bg: G.hanche() } : debout(T, 1.1);
    if (T >= tr.fanfare.a + 0.05 && T < tr.fanfare.a + 0.55) pose = { ...debout(T, 1.1), bg: [-2.9, -0.2, -0.1], bd: [0.4, 0.5, -0.4], jg: [-0.6, 0.1, 0.9], jd: [0.4, 0.1, 0.4] };
    if (T >= tr.fanfare.a + 0.55) {
      // atterrissage : un genou plié, poing au sol… puis il se redresse, poings sur les hanches
      const k = k01(T, tr.fanfare.a + 0.75, tr.fanfare.a + 1.05);
      const bas: Pose = { y: -0.75, torse: 0.4, tete: [0, -0.4, 0], jg: [-1.5, 0.1, 1.5], jd: [0.4, 0.1, 1.9], bg: [-0.6, 0.15, -0.1], bd: [0.3, 0.5, -0.6] };
      const haut: Pose = { ...debout(T, 1.1), torse: -0.12, bg: G.hanche(), bd: G.hanche(), tete: [0, -0.15, 0] };
      pose = k < 0.01 ? bas : k > 0.99 ? haut : { ...haut, y: mel(-0.75, 0, k), torse: mel(0.4, -0.12, k) };
      face = F("mifermes", "haut", "smirk");
      cape = 1;
    }
    if (T >= e.police - 0.1) {
      // salut militaire
      pose = { ...debout(T, 1.1), torse: -0.1, bd: [-2.35, -0.75, -2.0], bg: G.hanche() };
      face = F("mifermes", "haut", ouv ? "dents" : "smirk");
      cape = 0.9;
    }
    if (T >= e.bonjour - 0.1) {
      pose = { ...(P.v > 0.3 ? marche(P.dist * 2.4, 0.9) : debout(T, 1.1)), bd: [-2.85 + Math.sin(T * 9) * 0.3, 0.45, -0.2], bg: G.hanche() };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire");
    }
    if (T >= e.le1 + 0.2) {
      // il gonfle les biceps
      pose = { ...debout(T, 1.1), bg: [-0.3, 1.45, -2.2 + 0.2 * Math.sin(T * 6)], bd: [-0.3, 1.45, -2.2 - 0.2 * Math.sin(T * 6)], torse: -0.1 };
      face = F("mifermes", "haut", "smirk");
      cape = 0.8;
    }
  } else {
    // ---- S8 : il entre derrière le héros… l'IMPRIMANTE, une feuille sur la casquette ; puis il danse
    const P = suivre([E(-1e9, -1e9, POS.pol8a[0], POS.pol8a[1], 0), E(e.epique - 0.6, tr.imp8.a - 0.05, POS.pol8[0], POS.pol8[1], 0.4)], T);
    p = P.p;
    ry = P.ry;
    pose = marcheP(P) ?? { ...debout(T, 1.1), bg: G.hanche(), bd: G.hanche() };
    face = F("mifermes", "haut", "smirk");
    if (P.v > 0.3) pose = { ...pose, torse: -0.12, bg: G.hanche() };
    cape = 0.2;
    if (T >= tr.imp8.a) {
      face = F("points", "haut", "o", [0, -0.6]);
      tangage = -0.35;
      pose = { ...debout(T, 1.1), bg: [-0.3, 0.35, -0.3], bd: [-0.3, 0.35, -0.3] };
    }
    feuille = T >= tr.imp8.a + 1.0;
    if (T >= e.he - 0.1) {
      pose = { ...debout(T, 1.1), bd: [-1.65, -0.3, -0.1], bg: [-2.5 + Math.sin(T * 18) * 0.25, 0.4, -0.3] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.5, 0], { veine: true });
      ry = 0.9;
      tangage = 0;
    }
    if (T >= e.mes) {
      face = F("furie", "colere", "pince", [0, 0]);
      pose = { ...debout(T, 1.1), bg: G.hanche(), bd: G.hanche() };
      ry = 0.2;
    }
    const r = rythme(e, T);
    if (r) {
      pose = danse(T, r.ph, -1, 1.1);
      face = tacDe(r.ph) === 3 ? F("rond", "haut", "o") : F("furie", "colere", "dents", [0, 0]);
      ry = 0.2;
      feuille = true;
    }
  }
  pose = { ...pose, y: (pose.y ?? 0) + y, tete: [lacet + (pose.tete?.[0] ?? 0), tangage + (pose.tete?.[1] ?? 0), pose.tete?.[2] ?? 0] };
  return { id: "policier", role: "policier", p, ry, pose, face, ouv, cape, feuille };
}

// ------------------------------------------------------------------ Le boulanger
export function boulanger(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const tr = e.trous;
  const s = sceneA(e, T);
  const L = lieuA(e, T);
  const ouv = parle(d, "boulanger", T);
  if (!((s === 1 && L === "place") || s === 7)) return null;
  let p: V3;
  let ry = 0;
  let pose: Pose = debout(T, 2.2);
  let face = F("joie", "haut", ouv ? "dents" : "grand_sourire");
  let lacet = 0;
  let tangage = 0;
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  let y = 0;
  let led = 0;
  if (s === 1) {
    // ---- S2 : il jaillit de sa boutique, baguette en guitare, pose de rockstar ; il lance des croissants
    if (T < tr.riff.a - 0.05) return null;
    const P = suivre([E(-1e9, -1e9, POS.boul0[0], POS.boul0[1], 0), E(tr.riff.a - 0.05, tr.riff.a + 0.35, POS.boul2[0], POS.boul2[1], 0, 1.0)], T);
    p = P.p;
    ry = P.ry;
    y = P.saut;
    droite = "baguette";
    const gratte = Math.sin(T * 26);
    // jambes écartées, baguette en travers, il gratte et secoue la tête
    pose = { ...debout(T, 2.2), y: -0.12, torse: -0.12, jg: [0.0, 0.4, 0.3], jd: [0.0, 0.4, 0.3], bg: [-1.2, -0.5, -0.6], bd: [-0.5 + 0.25 * gratte, 0.2, -1.3], tete: [0, 0.25 * Math.sin(T * 13), 0] };
    face = F("plisse", "haut", ouv ? "dents" : "beant");
    if (T >= e.qui - 0.15) {
      // « Qui veut des croissants ?! » : panier à gauche, il lance des croissants à la foule
      droite = "rien";
      gauche = "panier";
      const k = (T * 3) % 1;
      pose = { ...debout(T, 2.2), y: 0, bg: [-1.1, 0.2, -0.9], bd: [mel(-0.4, -2.8, k01(k, 0, 0.35)), 0.3, -0.4] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
    }
  } else {
    // ---- S8 : sur le pas de sa porte, ses croissants font BIP… puis la bagarre de baguettes EN RYTHME
    p = [POS.boul8[0], 0, POS.boul8[1]];
    ry = 0.3;
    gauche = "croissants";
    led = T >= e.mes - 0.3 ? clign(T, 4) : 0;
    pose = { ...debout(T, 2.2), bg: [-1.2, 0.1, -1.0] };
    face = F("normal", "doux", "sourire");
    if (T >= e.mes - 0.3) {
      face = F("points", "inquiet", ouv ? "beant" : "o", [0, 0.6]);
      tangage = 0.3;
      pose = { ...debout(T, 2.2), bg: [-1.2, 0.1, -1.0], bd: G.tete() };
    }
    if (T >= e.qui8 + 0.4) {
      face = F("rond", "inquiet", "o", [0.4, 0]);
      tangage = 0;
    }
    const r = rythme(e, T);
    if (r) {
      // la bagarre de baguettes devant la boulangerie, coup par coup sur les « tac »
      p = [POS.fight1[0], 0, POS.fight1[1]];
      ry = PI / 2 - 0.25;
      gauche = "rien";
      droite = "baguette";
      const tac = tacDe(r.ph);
      const frappe = tac === 0 || tac === 2;
      pose = { ...debout(T, 2.2), y: -0.12, jg: [-0.4, 0.15, 0.6], jd: [0.4, 0.15, 0.3], bg: [-0.8, 0.4, -1.2], bd: frappe ? [-1.3, -0.1, -0.2] : tac === 3 ? [-3.0, -0.2, -0.1] : [-2.7, 0.2, -0.6] };
      face = tac === 3 ? F("rond", "haut", "o") : F("furie", "colere", "dents", [0, 0]);
      led = 0;
    }
  }
  pose = { ...pose, y: (pose.y ?? 0) + y, tete: [lacet + (pose.tete?.[0] ?? 0), tangage + (pose.tete?.[1] ?? 0), pose.tete?.[2] ?? 0] };
  return { id: "boulanger", role: "boulanger", p, ry, pose, face, ouv, droite, gauche, led };
}

// ------------------------------------------------------------------ Le maire
export function maire(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const tr = e.trous;
  const s = sceneA(e, T);
  const L = lieuA(e, T);
  const ouv = parle(d, "maire", T);
  let p: V3;
  let ry = 0;
  let pose: Pose = debout(T, 3.3);
  let face = F("joie", "doux", ouv ? "dents" : "sourire", [0, 0], { rose: true });
  let lacet = 0;
  let tangage = 0;
  let droite: Tient = "rien";
  let y = 0;
  if (s === 1 && L === "hall") {
    // ---- S2 : il entre sous l'orchestre (porte grande ouverte, confettis), salue sur le tapis rouge
    if (T < tr.orchestre.a - 0.05) return null;
    const P = suivre([E(-1e9, -1e9, POS.maire0[0], POS.maire0[1], 0), E(tr.orchestre.a, tr.orchestre.a + 0.7, POS.maire2[0], POS.maire2[1], 0), E(e.merci - 0.1, e.restez - 0.1, POS.maire2b[0], POS.maire2b[1], 0)], T);
    p = P.p;
    ry = P.ry;
    pose = P.v > 0.3 ? { ...marche(P.dist * 2.6, 0.8), bg: [-2.6, 0.7, -0.2], bd: [-2.6, 0.7, -0.2] } : { ...debout(T, 3.3), bg: [-2.6, 0.7, -0.2], bd: [-2.6, 0.7, -0.2] };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
    if (T >= e.merci - 0.1) pose = { ...(P.v > 0.3 ? marche(P.dist * 2.6, 0.8) : debout(T, 3.3)), bd: [-2.75 + Math.sin(T * 10) * 0.3, 0.5, -0.2], bg: [-1.6 - Math.sin(T * 10) * 0.25, -0.5, -0.3] };
    if (T >= e.restez - 0.1) {
      // « restez assis » : les deux mains à plat, il fait signe de s'asseoir
      const k = 0.5 + 0.5 * Math.sin(T * 12);
      pose = { ...debout(T, 3.3), bg: [-1.2 + 0.2 * k, 0.75, -0.4], bd: [-1.2 + 0.2 * k, 0.75, -0.4] };
      face = F("joie", "doux", ouv ? "dents" : "sourire", [0, 0], { rose: true });
    }
  } else if (s === 4 && L === "hall") {
    // ---- S5 : il s'approche du héros assommé, lui tend une cartouche neuve
    const P = suivre([E(-1e9, -1e9, POS.maire5[0], POS.maire5[1], -0.6), E(e.monsieur - 0.3, e.vous5 + 0.2, POS.maire5b[0], POS.maire5b[1], -0.75)], T);
    p = P.p;
    ry = P.ry;
    pose = marcheP(P, 0.8) ?? debout(T, 3.3);
    face = F("rond", "haut", "o", [-0.6, 0.3]);
    if (T < e.trous.imp3.a) face = F("joie", "doux", "sourire");
    if (T >= e.vous5 - 0.1) {
      droite = "cartouche";
      pose = { ...debout(T, 3.3), torse: 0.3, bd: [-1.35, -0.1, -0.3], bg: [-0.4, 0.3, -1.4] };
      face = F("normal", "inquiet", ouv ? "dents" : "o", [0, 0.6]);
      tangage = 0.35;
    }
    if (T >= e.je5) {
      // le héros explose : il recule
      pose = { ...debout(T, 3.3), torse: -0.15, bd: [-1.2, -0.1, -0.3], bg: [-0.9, 0.6, -1.0] };
      face = F("points", "haut", "o", [-0.3, 0]);
      tangage = -0.1;
    }
  } else if (s === 7) {
    // ---- S8 : en haut des marches de la mairie, furieux… puis il danse
    p = [POS.maire8[0], 0, POS.maire8[1]];
    ry = PI / 2 + 0.25;
    pose = { ...debout(T, 3.3), bg: G.hanche(), bd: G.hanche() };
    face = F("mifermes", "plat", "droite");
    if (T >= e.qui8 - 0.4) {
      pose = { ...debout(T, 3.3), bd: [-2.75 + Math.sin(T * 16) * 0.3, 0.4, -0.3], bg: G.hanche() };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      y = 0.1 * Math.abs(Math.sin(T * 8));
    }
    const r = rythme(e, T);
    if (r) {
      pose = danse(T, r.ph, 1, 3.3);
      face = tacDe(r.ph) === 3 ? F("rond", "haut", "o") : F("furie", "colere", "pince");
    }
  } else return null;
  pose = { ...pose, y: (pose.y ?? 0) + y, tete: [lacet + (pose.tete?.[0] ?? 0), tangage + (pose.tete?.[1] ?? 0), pose.tete?.[2] ?? 0] };
  if (s === 7) p = [p[0], p[1] + yMarche(p[0], p[2]), p[2]];
  return { id: "maire", role: "maire", p, ry, ech: 1.04, pose, face, ouv, droite };
}

// ------------------------------------------------------------------ La vendeuse, le serveur, la cliente, l'habitant
export function vendeuse(d: DonneesE, T: number): Act | null {
  const e = d.e;
  if (lieuA(e, T) !== "epicerie") return null;
  const ouv = parle(d, "vendeuse", T);
  let pose: Pose = { ...debout(T, 4.1), bg: [-0.7, 0.2, -1.2], bd: [-0.7, 0.2, -1.2] };
  let face = F("normal", "doux", "sourire", [-0.5, 0]);
  let tangage = 0;
  let ry = -0.45;
  if (T >= e.trous.imp1.a + 0.2) face = F("rond", "haut", "o", [-0.6, -0.4]);
  if (T >= e.euh - 0.1) {
    // elle se penche par-dessus le comptoir et tend la main : « vous voulez votre ticket ? »
    pose = { ...debout(T, 4.1), torse: 0.3, bd: [-1.4, -0.15, -0.2], bg: [-0.7, 0.2, -1.2] };
    face = F("mifermes", "haut", ouv ? "dents" : "smirk", [-0.6, -0.2]);
    tangage = -0.1;
    ry = -0.65;
  }
  if (T >= e.cest - 0.1) {
    pose = { ...debout(T, 4.1), torse: -0.15, bg: [-0.9, 0.6, -1.1], bd: [-0.9, 0.6, -1.1] };
    face = F("points", "haut", "o", [-0.6, 0]);
    tangage = 0;
  }
  pose = { ...pose, tete: [0, tangage, 0] };
  return { id: "vendeuse", role: "vendeuse", p: [POS.vendeuse[0], 0, POS.vendeuse[1]], ry, pose, face, ouv };
}
export function serveur(d: DonneesE, T: number): Act | null {
  const e = d.e;
  if (lieuA(e, T) !== "resto") return null;
  const ouv = parle(d, "serveur", T);
  const P = suivre([E(-1e9, -1e9, POS.serveur[0], POS.serveur[1], -0.5), E(e.eteignez + 0.05, e.off - 0.1, POS.serveur4[0], POS.serveur4[1], -1.35)], T);
  let pose: Pose = marcheP(P, 0.9) ?? debout(T, 5.2);
  pose = { ...pose, bg: [-1.35, 0.25, -1.4] };
  let face = F("normal", "doux", "sourire", [-0.6, 0]);
  let tangage = 0;
  let ry = P.ry;
  let droite: Tient = "rien";
  if (T >= e.trous.imp2.a + 0.2) face = F("rond", "haut", "o", [-0.6, -0.3]);
  if (T >= e.bourrage - 0.1 && T < e.eteignez + 0.05) {
    // « Bourrage papier, table quatre ! » : il brandit une feuille comme un bon de commande
    droite = "feuille";
    pose = { ...debout(T, 5.2), bg: [-1.35, 0.25, -1.4], bd: [-2.85, -0.2, -0.1] };
    face = F("mifermes", "haut", ouv ? "dents" : "smirk", [-0.4, 0]);
    tangage = -0.2;
    ry = -0.25;
  }
  if (T >= e.off - 0.15) {
    // il appuie sur le nez du héros (« éteint »)… puis encore (« rallumé »)
    const appui = fen(T, e.off - 0.15, e.off, e.off + 0.15, e.off + 0.3) + fen(T, e.on - 0.15, e.on, e.on + 0.15, e.on + 0.3);
    pose = { ...debout(T, 5.2), bg: [-1.35, 0.25, -1.4], bd: [mel(-1.2, -1.45, appui), -0.15, mel(-0.6, -0.15, appui)] };
    face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0, 0]);
  }
  pose = { ...pose, tete: [0, tangage, 0] };
  return { id: "serveur", role: "serveur", p: P.p, ry, pose, face, ouv, droite, gauche: T >= e.bourrage - 0.1 ? "rien" : "plateau" };
}
export function cliente(d: DonneesE, T: number): Act | null {
  const e = d.e;
  if (lieuA(e, T) !== "resto") return null;
  const ouv = parle(d, "cliente", T);
  let pose: Pose = { ...assis(T, SIEGE_H, 6.1), bd: [-1.1, 0.1, -0.9], bg: [-0.9, 0.1, -1.0] };
  let face = F("joie", "doux", "sourire", [0, 0.4], { rose: true });
  let droite: Tient = "fourchette";
  let tangage = 0.25;
  if (T >= e.trous.imp2.a + 0.85) {
    face = F("points", "haut", "o", [0, 0.5]);
    tangage = 0.3;
  }
  if (T >= e.eteignez - 0.15) {
    // « Éteignez-le et rallumez-le ! » : elle agite sa fourchette, outrée
    pose = { ...assis(T, SIEGE_H, 6.1), bd: [-2.6 + Math.sin(T * 16) * 0.3, -0.2, -0.4], bg: [-0.9, 0.1, -1.0] };
    face = F("plisse", "colere", ouv ? "dents" : "pince", [-0.6, -0.3], { rose: true });
    tangage = -0.05;
    droite = "fourchette";
  }
  pose = { ...pose, tete: [T >= e.eteignez - 0.15 ? -0.35 : 0, tangage, 0] };
  return { id: "cliente", role: "cliente", p: [POS.cliente[0], 0, POS.cliente[1]], ry: 0, pose, face, ouv, droite };
}
export function habitant(d: DonneesE, T: number): Act | null {
  const e = d.e;
  if (sceneA(e, T) !== 5) return null;
  const ouv = parle(d, "habitant", T);
  const ry = viserA(POS.habitant, [0, NORD + 1.2]);
  let pose: Pose = { ...debout(T, 7.3), bd: [-1.7, -0.45, -0.9], bg: [-1.7, 0.45, -0.9] };
  let face = F("mifermes", "plat", "droite", [-0.5, 0]);
  let tangage = 0;
  let lacet = 0;
  if (T >= e.trous.imp4.a + 0.4) face = F("rond", "haut", "o", [-0.6, 0]);
  if (T >= e.il6 - 0.1) {
    // il baisse un peu le téléphone et nous regarde, pince-sans-rire
    pose = { ...debout(T, 7.3), bd: [-1.45, -0.35, -0.9], bg: [-0.2, 0.3, -0.3] };
    face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [0.7, 0]);
    lacet = 0.55;
    tangage = 0.05;
  }
  if (T >= e.mais) {
    pose = { ...debout(T, 7.3), bd: [-1.7, -0.45, -0.9], bg: [-1.7, 0.45, -0.9] };
    face = F("points", "haut", "o", [-0.5, 0]);
    lacet = 0;
  }
  pose = { ...pose, tete: [lacet, tangage, 0] };
  return { id: "habitant", role: "habitant", p: [POS.habitant[0], 0, POS.habitant[1]], ry, pose, face, ouv, droite: "telephone" };
}

// ------------------------------------------------------------------ Les figurants
type Place = { x: number; z: number; ry?: number; vise?: [number, number] };
const CROWD1: Place[] = [
  { x: -4.8, z: -14.4 },
  { x: -7.6, z: -11.6 },
  { x: -5.2, z: -8.4 },
  { x: -10.0, z: -7.0 },
  { x: -4.4, z: -4.8 },
  { x: 4.9, z: -14.0 },
  { x: 7.8, z: -11.2 },
  { x: 5.3, z: -8.0 },
  { x: 10.2, z: -6.6 },
  { x: 4.6, z: -4.6 },
];
const CROWD2: Place[] = [
  { x: -29.6, z: -12.6 },
  { x: -26.8, z: -10.2 },
  { x: -19.2, z: -10.4 },
  { x: -16.4, z: -12.8 },
  { x: -23.2, z: -8.6 },
  { x: -32.2, z: -9.6 },
  { x: -13.4, z: -9.8 },
];
const CROWD6: Place[] = [
  { x: -4.2, z: -12.6 },
  { x: -7.0, z: -11.0 },
  { x: -9.8, z: -13.4 },
  { x: -5.2, z: -8.2 },
  { x: -1.6, z: -9.4 },
  { x: 2.6, z: -11.8 },
  { x: 5.0, z: -9.2 },
  { x: 1.8, z: -7.0 },
  { x: -8.8, z: -8.4 },
  { x: -3.4, z: -14.2 },
];
const CROWD8: Place[] = [
  { x: -8.2, z: -14.2 },
  { x: -4.6, z: -13.6 },
  { x: 4.8, z: -13.8 },
  { x: 8.4, z: -14.4 },
  { x: -10.4, z: -10.4 },
  { x: -6.4, z: -9.8 },
  { x: 6.2, z: -10.0 },
  { x: 10.2, z: -10.6 },
  { x: -8.0, z: -6.4 },
  { x: -3.6, z: -7.2 },
  { x: 3.6, z: -7.0 },
  { x: 8.0, z: -6.2 },
  { x: -14.2, z: -12.4 },
  { x: 13.8, z: -12.0 },
  { x: -16.6, z: -16.6 },
  { x: 15.6, z: -16.2 },
];
/** Le partenaire de bagarre du boulanger (S8). */
const FIGHT2: Place = { x: POS.fight2[0], z: POS.fight2[1], ry: -PI / 2 + 0.25 };

export function figurants(d: DonneesE, T: number, L: Lieu): Act[] {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Act[] = [];
  const fig = (i: number, p: V3, ry: number, pose: Pose, face: Face, droite: Tient = "rien"): void => {
    out.push({ id: `fig${i}`, role: "fig", look: LOOKS[i % LOOKS.length], p, ry, pose, face, ouv: 0, droite });
  };
  const debouts = (l: Place[], cible: [number, number] | null, f: (i: number, g: number) => { pose: Pose; face: Face }, o = 0) =>
    l.forEach((q, i) => {
      const g = alea(i + 3 * o) * 6;
      const ry = q.ry ?? (cible ? viserA([q.x, q.z], cible) : 0);
      const r = f(i, g);
      fig(i + o, [q.x, 0, q.z], ry, r.pose, r.face);
    });
  if (L === "place") {
    if (s === 0) {
      const tr = e.trous;
      debouts(CROWD1, null, (i, g) => {
        if (T >= tr.fanfare.a + 0.35) return { pose: applaudit(T, g), face: F("joie", "haut", "grand_sourire", [0, 0], { rose: i % 2 === 0 }) };
        return { pose: debout(T, g), face: F("normal", "doux", "sourire", [0, 0]) };
      });
      // ils regardent le chemin du policier (x = 0), un peu vers nous
      for (const a of out) a.ry = viserA([a.p[0], a.p[2]], [0, a.p[2] + 3.5]);
    } else if (s === 1) {
      const tr = e.trous;
      debouts(CROWD2, [POS.boul2[0], POS.boul2[1]], (i, g) => {
        if (T >= tr.riff.a + 0.2) return { pose: T >= e.qui ? { ...debout(T, g), bg: [-2.6, 0.4, -0.6], bd: [-2.6, 0.4, -0.6] } : applaudit(T, g), face: F("joie", "haut", "grand_sourire", [0, -0.3]) };
        return { pose: debout(T, g), face: F("normal", "doux", "sourire") };
      }, 2);
    } else if (s === 2) {
      // deux passants traversent devant l'épicerie
      for (let i = 0; i < 2; i++) {
        const x = mel(i ? 30 : 11, i ? 12 : 29, borne((T - e.cuts.scene[2] + 0.5) / 4.5));
        const z = NORD + (i ? 10.5 : 9.0);
        fig(5 + i, [x, 0, z], i ? -PI / 2 : PI / 2, marche(T * 7 + i, 0.9), F("normal", "doux", "sourire"));
      }
    } else if (s === 4) {
      const l: Place[] = [
        { x: OUEST + 11, z: MAIRIE.porte - 7.5 },
        { x: OUEST + 13.5, z: MAIRIE.porte + 7.0 },
        { x: OUEST + 19.5, z: MAIRIE.porte - 6.0 },
      ];
      debouts(l, [POS.heros5p[0], POS.heros5p[1]], (_i, g) => ({ pose: { ...debout(T, g), bg: G.croise(), bd: G.croise() }, face: F("mifermes", "un_haut", "smirk") }), 7);
    } else if (s === 5) {
      const tr = e.trous;
      debouts(CROWD6, [0, NORD + 1.2], (i, g) => {
        if (T >= tr.imp4.a + 0.5 && T < e.mais) return { pose: rit(T, g), face: F("joie", "haut", "grand_sourire", [0, 0], { rose: true }) };
        if (T >= e.mais) return { pose: { ...debout(T, g), bg: [-0.6, 0.5, -1.4], bd: [-0.6, 0.5, -1.4] }, face: F("points", "haut", "o") };
        if (T >= e.fumee) return { pose: { ...debout(T, g), bg: G.bouche(), bd: i % 3 === 0 ? G.bouche() : [0, 0.06, -0.05] }, face: F("rond", "haut", "o") };
        return { pose: debout(T, g), face: F("normal", "doux", "sourire") };
      });
    } else if (s === 7) {
      const r = rythme(e, T);
      const tr = e.trous;
      debouts(CROWD8, [0, -12], (i, g) => {
        if (r) return { pose: danse(T, r.ph, i % 2 ? 1 : -1, g), face: faceDanse(r.ph, i % 2 === 0) };
        if (T >= e.place8 + 0.2 && T < tr.imp8.a + 0.3) return { pose: applaudit(T, g), face: F("joie", "haut", "grand_sourire", [0, 0], { rose: true }) };
        if (T >= tr.imp8.a + 0.3) return { pose: { ...debout(T, g), bg: [-0.6, 0.5, -1.3], bd: [-0.6, 0.5, -1.3] }, face: F("rond", "haut", "o") };
        return { pose: debout(T, g), face: F("normal", "doux", "sourire") };
      }, 1);
      // le partenaire de bagarre du boulanger (baguette)
      if (r) {
        const tac = tacDe(r.ph);
        const frappe = tac === 1 || tac === 2;
        fig(20, [FIGHT2.x, 0, FIGHT2.z], FIGHT2.ry!, { ...debout(T, 2), y: -0.12, jg: [-0.4, 0.15, 0.6], jd: [0.4, 0.15, 0.3], bg: [-0.8, 0.4, -1.2], bd: frappe ? [-1.3, 0.1, -0.2] : tac === 3 ? [-3.0, 0.2, -0.1] : [-2.7, -0.2, -0.6] }, tac === 3 ? F("rond", "haut", "o") : F("furie", "colere", "dents"), "baguette");
      }
    }
  } else if (L === "epicerie") {
    fig(9, [XE - 8.0, 0, -3.6], -PI / 2 + 0.3, { ...debout(T, 1), bd: [-1.2, -0.2, -0.6] }, T >= e.trous.imp1.a + 0.3 ? F("rond", "haut", "o", [0.8, 0]) : F("normal", "doux", "droite", [-0.6, 0]));
  } else if (L === "resto") {
    const tr = e.trous;
    const assisF = (i: number, p: V3, ry: number) => {
      const g = alea(i) * 6;
      const choc = T >= tr.imp2.a + 0.6;
      fig(i, p, ry, { ...assis(T, SIEGE_H, g), bd: choc ? G.bouche() : [-1.0, 0.1, -0.9], bg: [-0.9, 0.1, -1.0] }, choc ? F("points", "haut", "o", [0, 0.2]) : F("joie", "doux", "sourire", [0, 0.3]));
    };
    assisF(1, [TABLES[0].p[0], 0, TABLES[0].p[2] - 1.75], 0);
    assisF(4, [TABLES[1].p[0] - 0.7, 0, TABLES[1].p[2] - 1.75], 0);
    assisF(7, [TABLES[1].p[0] + 0.8, 0, TABLES[1].p[2] - 1.75], 0);
    assisF(10, [TABLES[2].p[0], 0, TABLES[2].p[2] - 1.75], 0);
  } else if (L === "hall") {
    // les habitants assis de part et d'autre du tapis rouge
    const tr = e.trous;
    let k = 0;
    for (const sg of [-1, 1])
      RANGS_Z.forEach((z, j) =>
        RANGS_X.slice(0, 2).forEach((dx, n) => {
          const i = k++;
          const g = alea(i + 11) * 6;
          const p: V3 = [XH + sg * dx, 0, z];
          const ry = sg < 0 ? PI / 2 - 0.45 : -PI / 2 + 0.45;
          let pose = assis(T, SIEGE_H, g);
          let face = F("normal", "doux", "sourire", [sg * 0.5, 0]);
          if (s === 1) {
            // debout pour applaudir… « restez assis »… ils se rassoient… et se relèvent (gag)
            const debout2 = (T >= tr.orchestre.a + 0.3 + 0.05 * i && T < e.restez + 0.15 + 0.04 * i) || T >= e.assis + 0.15 + 0.03 * i;
            if (debout2) {
              pose = applaudit(T, g);
              face = F("joie", "haut", "grand_sourire", [sg * 0.4, 0], { rose: true });
            }
          } else if (s === 4) {
            if (T >= tr.imp3.a + 0.3) face = F("rond", "haut", "o", [sg * 0.6, 0]);
            if (T >= e.bonk + 0.2) {
              pose = { ...assis(T, SIEGE_H, g), y: (pose.y ?? 0) + 0.04 * Math.abs(Math.sin(T * 14 + g)), bg: G.bouche(), bd: [-0.55, 0.06, -0.85] };
              face = F("joie", "haut", "grand_sourire", [sg * 0.6, 0], { rose: true });
            }
          }
          void j;
          void n;
          fig(i, p, ry, pose, face);
        }),
      );
  }
  return out;
}

// ------------------------------------------------------------------ Tous les acteurs
const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesE, T: number): Act[] {
  const cle = `${T.toFixed(4)}|${d.e.cuts.scene[1].toFixed(4)}`;
  const m = memoA.get(cle);
  if (m) return m;
  const L = lieuA(d.e, T);
  const l: Array<Act | null> = [heros(d, T), policier(d, T), boulanger(d, T), maire(d, T), vendeuse(d, T), serveur(d, T), cliente(d, T), habitant(d, T)];
  const r = [...l.filter((a): a is Act => !!a), ...figurants(d, T, L)];
  if (memoA.size > 200) memoA.clear();
  memoA.set(cle, r);
  return r;
}
export const acteur = (d: DonneesE, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;
/** Point d'un os d'un acteur (monde). */
export const surOs = (a: Act, os: "torse" | "tete", v: V3): V3 => pt(squeletteA(a)[os], v);

// ------------------------------------------------------------------ Accessoires animés (pur)
/** Ouverture (0..1) des portes : boutique de la place, intérieurs, grilles de l'arche. */
export function porte(d: DonneesE, quoi: "boul" | "epi" | "res" | "hall" | "cons" | "grilles", T: number): number {
  const e = d.e;
  const tr = e.trous;
  const s = sceneA(e, T);
  switch (quoi) {
    case "boul":
      return s === 1 ? k01(T, tr.riff.a - 0.12, tr.riff.a + 0.05) : s === 7 ? 1 : 0;
    case "epi":
      return s === 2 ? k01(T, e.cuts.epi3 + 0.05, e.cuts.epi3 + 0.35) * (1 - k01(T, tr.imp1.a + 0.2, tr.imp1.a + 0.6)) : 0;
    case "res":
      return s === 3 ? k01(T, e.jentre4 - 0.15, e.jentre4 + 0.2) * (1 - k01(T, tr.imp2.a - 0.2, tr.imp2.a + 0.3)) : 0;
    case "hall":
      return s === 1 ? k01(T, tr.orchestre.a - 0.1, tr.orchestre.a + 0.06) * (1 - k01(T, e.restez, e.restez + 0.5)) : s === 4 ? k01(T, e.cuts.hall5 + 0.02, e.cuts.hall5 + 0.15) * (1 - k01(T, tr.imp3.a + 0.6, tr.imp3.a + 1.0)) : 0;
    case "cons":
      return s === 6 ? k01(T, e.cuts.scene[6] - 0.1, e.cuts.scene[6] + 0.2) * (1 - k01(T, e.force - 0.6, e.force - 0.2)) : 0;
    case "grilles":
      if (s === 5) return k01(T, e.grilles6, e.grilles6 + 0.3);
      return 1;
  }
  return 0;
}

export type Feuille = { p: V3; r: V3; s?: number };
/** Trajectoire d'une feuille lâchée en `a` (vitesse `v`) à t0, qui se pose en `b` à t1 : vol plané avec battement. */
function vol(a: V3, b: V3, t0: number, t1: number, T: number, g: number, haut = 1.2): Feuille {
  const u = borne((T - t0) / Math.max(0.05, t1 - t0));
  const k = 1 - (1 - u) * (1 - u);
  const y = mel(a[1], b[1], u * u) + haut * 4 * u * (1 - u);
  const flot = Math.sin(T * 9 + g) * 0.35 * (1 - u);
  return { p: [mel(a[0], b[0], k) + flot * 0.4, y, mel(a[2], b[2], k)], r: [-PI / 2 + flot, g + T * 2 * (1 - u), flot * 0.8] };
}
/** Les feuilles crachées par les enceintes (lieu donné), en vol ou posées. */
export function feuilles(d: DonneesE, T: number, L: Lieu): Feuille[] {
  const e = d.e;
  const tr = e.trous;
  const s = sceneA(e, T);
  const out: Feuille[] = [];
  if (L === "epicerie" && s === 2) {
    // n°1 : UNE feuille, qui plane jusqu'à la tête du héros
    const t0 = tr.imp1.a + 0.45;
    if (T >= t0 && T < e.feuille1) {
      const h = heros(d, e.feuille1);
      const b: V3 = h ? [teteDe(h)[0], teteDe(h)[1] + 0.48, teteDe(h)[2]] : [XE - 2.6, 3.3, -4.2];
      out.push(vol(bouche("int-epi"), b, t0, e.feuille1, T, 1.3, 0.6));
    }
  } else if (L === "resto" && s === 3) {
    // n°2 : une rafale de feuilles qui atterrissent dans les assiettes, sur le plateau, par terre
    const cibles: V3[] = [
      [TABLES[3].p[0], TABLE_H + 0.12, TABLES[3].p[2] - 0.35],
      [TABLES[2].p[0] - 0.4, TABLE_H + 0.12, TABLES[2].p[2]],
      [TABLES[0].p[0] + 0.3, TABLE_H + 0.12, TABLES[0].p[2]],
      [POS.serveur[0] - 0.2, 2.05, POS.serveur[1] + 0.55],
      [TABLES[3].p[0] + 0.8, TABLE_H + 0.12, TABLES[3].p[2] + 0.3],
      [XR - 1.2, 0.04, -5.6],
      [XR + 2.2, 0.04, -1.5],
      [TABLES[1].p[0], TABLE_H + 0.12, TABLES[1].p[2] - 0.2],
    ];
    cibles.forEach((b, i) => {
      const t0 = tr.imp2.a + 0.32 + i * 0.09;
      const t1 = t0 + 0.55 + 0.08 * (i % 3);
      if (T < t0) return;
      if (T < t1) out.push(vol(bouche("int-res"), b, t0, t1, T, i * 1.7, 1.4));
      else out.push({ p: b, r: [-PI / 2, i * 1.3, 0] });
    });
  } else if (L === "place" && s === 5) {
    // n°4 : l'AVALANCHE
    const t0 = tr.imp4.a + 0.25;
    for (let i = 0; i < 46; i++) {
      const ti = t0 + i * 0.03;
      const tf = ti + 0.7 + 0.25 * alea(i * 3.1);
      if (T < ti || T > tf + (T < e.jaillit ? 0 : 0)) continue;
      const a = alea(i * 7.3) * 2 * PI;
      const rr = 0.4 + 1.6 * alea(i * 5.1);
      out.push(vol(bouche("arche"), [Math.sin(a) * rr, 0.6 + 1.6 * alea(i * 2.2), NORD + 1.4 + Math.cos(a) * rr], ti, tf, T, i, 0.8));
    }
    if (T >= e.jaillit) {
      // le tas explose : les feuilles retombent tout autour
      for (let i = 0; i < 40; i++) {
        const u = T - e.jaillit;
        if (u > 2.6) break;
        const a = alea(i * 4.7) * 2 * PI;
        const v = 2.5 + 3 * alea(i * 1.9);
        const vy = 5 + 4 * alea(i * 8.1);
        const yy = 1.2 + vy * u - 4.5 * u * u;
        if (yy < 0.02) continue;
        out.push({ p: [Math.sin(a) * (0.5 + v * u * 0.6), yy, NORD + 1.4 + Math.cos(a) * (0.5 + v * u * 0.6)], r: [u * 6 + i, i, u * 4] });
      }
    }
  } else if (L === "place" && s === 7) {
    // S8 : la feuille du policier, puis la PLUIE de papier de toutes les enceintes
    const t0 = tr.imp8.a + 0.4;
    if (T >= t0 && T < tr.imp8.a + 1.0) {
      const a = policier(d, tr.imp8.a + 1.0);
      const b: V3 = a ? [teteDe(a)[0], teteDe(a)[1] + 0.62, teteDe(a)[2]] : [POS.pol8[0], 3.4, POS.pol8[1]];
      out.push(vol(bouche("arche"), b, t0, tr.imp8.a + 1.0, T, 2.1, 0.5));
    }
    if (T >= e.boucle) {
      const ids = ["arche", "boul", "epi", "tonton", "mairie"];
      const n = Math.floor((T - e.boucle) / 0.07);
      for (let i = Math.max(0, n - 70); i <= n; i++) {
        const ti = e.boucle + i * 0.07;
        const u = T - ti;
        if (u < 0 || u > 4.6) continue;
        const b = bouche(ids[i % ids.length]);
        const a = alea(i * 3.7) * 2 * PI;
        const v = 0.8 + 1.6 * alea(i * 1.3);
        const yy = b[1] + 1.2 * u - 0.9 * u * u;
        if (yy < 0.03) continue;
        const enc = enceinte(ids[i % ids.length]);
        const dx = Math.sin(enc.ry) * 1.8 * u + Math.sin(a) * v * u;
        const dz = Math.cos(enc.ry) * 1.8 * u + Math.cos(a) * v * u;
        const fl = Math.sin(T * 7 + i);
        out.push({ p: [b[0] + dx + fl * 0.3, yy, b[2] + dz], r: [-PI / 2 + fl * 0.5, i, fl * 0.6] });
      }
    }
  }
  return out;
}
/** Hauteur (0..2,3) du tas de papier de l'avalanche (S6). */
export function tas(d: DonneesE, T: number): number {
  const e = d.e;
  if (sceneA(e, T) !== 5) return 0;
  const t0 = e.trous.imp4.a + 0.5;
  if (T < t0) return 0;
  const h = 2.25 * k01(T, t0, t0 + 1.0);
  return T < e.jaillit ? h : h * (1 - 0.65 * k01(T, e.jaillit, e.jaillit + 0.25));
}
/** La cartouche d'encre (S5) : en vol, sur la tête (via l'acteur), puis qui saute quand il bondit. */
export function cartoucheVol(d: DonneesE, T: number): { p: V3; r: V3 } | null {
  const e = d.e;
  if (sceneA(e, T) !== 4 || lieuA(e, T) !== "hall") return null;
  const t0 = e.trous.imp3.a + 0.85;
  if (T >= t0 && T < e.bonk) {
    const h = heros(d, e.bonk);
    const b: V3 = h ? [teteDe(h)[0], teteDe(h)[1] + 0.62, teteDe(h)[2]] : [XH, 3.4, -3.2];
    const a = bouche("int-hall");
    const u = (T - t0) / (e.bonk - t0);
    return { p: [mel(a[0], b[0], u), mel(a[1], b[1], u) + 1.4 * u * (1 - u), mel(a[2], b[2], u)], r: [u * 5, 0.4, u * 3] };
  }
  if (T >= e.je5 - 0.15) {
    const u = T - (e.je5 - 0.15);
    if (u > 1.4) return { p: [XH - 2.2, 0.32, -2.2], r: [0, 0.6, PI / 2] };
    const yy = Math.max(0.32, 3.0 + 4.5 * u - 6 * u * u);
    return { p: [XH - 1.6 * Math.min(1, u / 1.0), yy, -3.2 + 1.0 * Math.min(1, u / 1.0)], r: [u * 8, 0.6, u * 6] };
  }
  return null;
}
/** Les croissants lancés par le boulanger (S2). */
export function croissantsVol(d: DonneesE, T: number): Array<{ p: V3; r: V3 }> {
  const e = d.e;
  if (sceneA(e, T) !== 1 || lieuA(e, T) !== "place" || T < e.qui) return [];
  const out: Array<{ p: V3; r: V3 }> = [];
  for (let i = 0; i < 6; i++) {
    const t0 = e.qui + i * 0.33;
    const u = T - t0;
    if (u < 0 || u > 1.4) continue;
    const c = CROWD2[i % CROWD2.length];
    const a: V3 = [POS.boul2[0] - 0.6, 3.1, POS.boul2[1] + 0.2];
    const b: V3 = [c.x, 2.4, c.z];
    const k = Math.min(1, u / 1.1);
    out.push({ p: [mel(a[0], b[0], k), mel(a[1], b[1], k) + 3.2 * k * (1 - k), mel(a[2], b[2], k)], r: [u * 7, i, u * 5] });
  }
  return out;
}
/** Confettis du maire (hall, S2) : particules [position, couleur, rotation]. */
export function confettis(d: DonneesE, T: number): Array<{ p: V3; c: number; r: number }> {
  const e = d.e;
  if (sceneA(e, T) !== 1 || lieuA(e, T) !== "hall") return [];
  const t0 = e.trous.orchestre.a + 0.05;
  if (T < t0) return [];
  const out: Array<{ p: V3; c: number; r: number }> = [];
  for (let i = 0; i < 150; i++) {
    const u = T - t0 - (i % 3) * 0.05;
    if (u < 0) continue;
    const sg = i % 2 ? 1 : -1;
    const a = alea(i * 1.7);
    const b = alea(i * 2.9);
    const vx = -sg * (1.5 + 3.5 * a);
    const vy = 6 + 4 * b;
    const vz = 1.5 + 3.5 * alea(i * 4.3);
    const tt = Math.min(u, 0.6);
    const x = XH + sg * 3.2 + vx * tt + Math.sin(T * 3 + i) * 0.4 * Math.max(0, u - 0.6);
    const y = Math.max(0.03, 2.2 + vy * tt - 9 * tt * tt - 0.9 * Math.max(0, u - 0.6));
    const z = -9.2 + vz * tt + 0.3 * Math.max(0, u - 0.6);
    out.push({ p: [x, y, z], c: i % 6, r: T * 5 + i });
  }
  return out;
}
/** Bouffées de fumée : [centre, rayon, opacité]. S2 (pieds du boulanger) et S6 (machine à fumée devant les grilles). */
export function fumees(d: DonneesE, T: number, L: Lieu): Array<{ p: V3; r: number; o: number }> {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Array<{ p: V3; r: number; o: number }> = [];
  const nuage = (c: V3, t0: number, n: number, larg: number, fin = 1e9, force = 1) => {
    for (let i = 0; i < n; i++) {
      const ti = t0 + i * 0.12;
      const u = T - ti;
      if (u < 0) continue;
      const vie = 3.2;
      const uu = u % vie;
      const a = alea(i * 3.3) * 2 * PI;
      const o = 0.55 * force * Math.min(1, uu / 0.3) * (1 - uu / vie) * (1 - k01(T, fin, fin + 0.6));
      if (o < 0.02) continue;
      out.push({ p: [c[0] + Math.sin(a) * larg * (0.3 + uu * 0.5), 0.5 + uu * 0.7, c[2] + Math.cos(a) * larg * 0.5 * (0.3 + uu * 0.4)], r: 0.9 + uu * 0.9, o });
    }
  };
  if (L === "place" && s === 1) nuage([POS.boul2[0], 0, POS.boul2[1]], e.trous.riff.a, 14, 2.4, 1e9, 0.6);
  if (L === "place" && s === 5) nuage([0, 0, NORD - 1.6], e.fumee - 0.05, 22, 4.2, e.trous.imp4.a + 0.4);
  return out;
}
/** Capot de verre (0 fermé, 1 levé) et enfoncement du bouton HÉROS (0..1) ; lumière dorée (0..1). */
export function bouton(d: DonneesE, T: number): { capot: number; appui: number } {
  const e = d.e;
  if (sceneA(e, T) !== 6) return { capot: 0, appui: 0 };
  return { capot: k01(T, e.bouton - 0.2, e.bouton + 0.25), appui: k01(T, e.clicT - 0.03, e.clicT) * (1 - k01(T, e.clicT + 0.18, e.clicT + 0.3)) };
}
export function dore(d: DonneesE, T: number): number {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 6) return k01(T, e.trous.epique.a - 0.05, e.trous.epique.a + 0.35);
  if (s === 7) return fen(T, e.place8 - 0.1, e.place8 + 0.25, e.trous.imp8.a, e.trous.imp8.a + 0.3);
  return 0;
}
/** Panneau de la console arraché (0..1). */
export const panneau = (d: DonneesE, T: number) => (sceneA(d.e, T) === 6 ? k01(T, d.e.console - 0.05, d.e.console + 0.3) : 0);
/** Les écrans de la console ont basculé (tout le monde : IMPRIMANTE ; MOI : ÉPIQUE). */
export const bascule = (d: DonneesE, T: number) => sceneA(d.e, T) === 6 && T >= d.e.clicT;
/** Projecteurs de concert (S2, boulanger) : force 0..1. */
export const projecteurs = (d: DonneesE, T: number) => (sceneA(d.e, T) === 1 && lieuA(d.e, T) === "place" ? k01(T, d.e.trous.riff.a - 0.02, d.e.trous.riff.a + 0.12) : 0);
/** Vent de super-héros (cape) autour du policier (S1). */
export const ventPolicier = (d: DonneesE, T: number) => (sceneA(d.e, T) === 0 ? k01(T, d.e.trous.fanfare.a, d.e.trous.fanfare.a + 0.2) : 0);
void ARCHE;
void CONSOLE;
void TABLE_H;
