/**
 * « Dans cette ville, tout le monde a un ticket coupe-file… sauf moi » (humour, lot 30 C ; voix : bernard, dore, boulangere, agente,
 * infirmiere, directrice) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début du mot k de la scène (minutage) ; les coupes de plan sont au minutage
 * − 0,06 s. Aucun temps absolu écrit en dur (seules les durées internes des gestes sont en secondes).
 *
 * Gag récurrent : « Pardon ! Ticket doré ! » — un TICKET DORÉ brille (DING + étoiles, `dings`) et quelqu'un (ou quelque chose) passe devant
 * Bernard, chaque fois plus absurde : l'homme au ticket doré (S1) → le chien et la mouette (S2) → le bébé en poussette et sa tétine (S3) →
 * Monsieur Pigeon et ses quarante cousins (S4) → l'escargot qui s'endort, l'homme au ticket doré en MARIÉE et toute la noce (S5) → la
 * file entière (S6) → toute la ville fait la queue devant le GUICHET HUMAIN (S7) → même la ville qui le poursuit le double à la SORTIE (S8).
 * Bernard est TOUJOURS le dernier de la file.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import {
  AGENTE_M,
  AGENTE_S,
  BOULANGERE,
  CHAISES_H,
  DIRECTRICE,
  DISTRIB_S,
  FENETRE_H,
  GUICHET_C,
  GUICHET_M,
  INFIRMIERE,
  L,
  NB_SORTIE,
  PORTE_H,
  QB,
  QC,
  QH,
  QM,
  QRY,
  QS,
  Z_CHAISES,
} from "./monde";
import { G, PI, alea, borne, centreTete, debout, k01, lisse, marche, mel, mixM, pt, squelette, sursaut, tr, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesE = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard des bouches sur le minutage (s) */
  dec: number;
  /** [début, fin] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesE;
type Mw = { mw: DonneesE["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
const tf = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const AVANCE = 0.06;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesE {
  const mw: DonneesE["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut, w.fin]);
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec: 0.03, mw, e: evenements({ mw }, fin) };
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
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mel2 = (a: [number, number], b: [number, number], k: number): [number, number] => [mel(a[0], b[0], k), mel(a[1], b[1], k)];
/** Cloche 0 → 1 → 0 sur [a, b]. */
const bosse = (T: number, a: number, b: number) => (T < a || T > b ? 0 : Math.sin((PI * (T - a)) / (b - a)));

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, fin: number) {
  const T = (s: number, k: number) => t(d, s, k);
  const C = (s: number, k: number) => T(s, k) - AVANCE;
  const e = {
    // S1 — la boulangerie
    bonjour: T(0, 0),
    baguette1: T(0, 3),
    pardon: T(0, 7),
    ticket1: T(0, 9),
    prio1: T(0, 12),
    absolue1: T(0, 15),
    monsieur1: T(0, 17),
    attendez: T(0, 20),
    // S2 — le chien
    bon: T(1, 0),
    amoi: T(1, 1),
    non2: T(1, 4),
    chien: T(1, 6),
    ticket2: T(1, 9),
    mouette: T(1, 13),
    aussi2: T(1, 15),
    lire: T(1, 19),
    // S3 — la mairie
    bonjour3: T(2, 0),
    carte: T(2, 5),
    ticket3: T(2, 7),
    non3: T(2, 9),
    bebe: T(2, 13),
    vous3: T(2, 16),
    tetine: T(2, 19),
    prenom: T(2, 21),
    dents: T(2, 30),
    finDents: tf(d, 2, 30),
    // S4 — l'hôpital
    secours: T(3, 0),
    casserole: T(3, 5),
    tete4: T(3, 9),
    urgent: T(3, 11),
    monsieur4: T(3, 14),
    pigeon: T(3, 15),
    ticket4: T(3, 17),
    cabinet: T(3, 20),
    cousins: T(3, 24),
    unpigeon: T(3, 29),
    // S5 — l'escargot, la mariée, la noce
    allez: T(4, 0),
    patience: T(4, 3),
    escargot: T(4, 5),
    prioritaire: T(4, 7),
    finPrio: tf(d, 4, 7),
    repardon: T(4, 8),
    ticket5: T(4, 10),
    encore: T(4, 15),
    mariee: T(4, 18),
    noce: T(4, 22),
    noceMot: T(4, 27),
    // S6 — il craque
    trois: T(5, 0),
    jattends: T(5, 3),
    baguette6: T(5, 9),
    mais: T(5, 11),
    dernier: T(5, 15),
    ville6: T(5, 18),
    // S7 — la plainte, le guichet humain
    plainte0: T(6, 0),
    plainte: T(6, 3),
    tout7: T(6, 5),
    ah: T(6, 12),
    attendait: T(6, 18),
    felic: T(6, 19),
    vous7: T(6, 21),
    guichet: T(6, 25),
    officiel: T(6, 26),
    priorite7: T(6, 27),
    absolue7: T(6, 28),
    lequoi: T(6, 30),
    bonjourG: T(6, 33),
    baguette7: T(6, 37),
    // S8 — la fuite, la sortie
    non8: T(7, 0),
    vais: T(7, 6),
    adieu: T(7, 8),
    sortie: T(7, 11),
    prenez: T(7, 16),
    ticket8: T(7, 18),
    numero: T(7, 23),
    mille: T(7, 25),
    meme: T(7, 27),
    attendre: T(7, 32),
    et8: T(7, 34),
    file8: T(7, 42),
  };
  const cuts = { scene: Array.from({ length: 8 }, (_, s) => C(s, 0) - 0.005) };
  return {
    ...e,
    cuts,
    fin,
    /** S1 : l'homme au ticket doré se glisse devant Bernard (whoosh) */
    double1: e.pardon + 0.25,
    /** S1 : la boulangère tend la baguette à l'homme doré */
    donne1: e.absolue1 + 0.1,
    /** S2 : le chien se glisse devant Bernard, l'aboiement (entre deux mots) */
    double2: e.chien + 0.2,
    ouaf: e.mouette - 0.45,
    /** S2 : la mouette se pose sur la tête du chien, son cri */
    pose2: e.mouette + 0.25,
    cri2: e.aussi2 - 0.42,
    /** S3 : la poussette se glisse devant, le tampon de l'agente, la tétine qui saute sur le comptoir */
    double3: e.bebe + 0.15,
    tampon3: e.vous3 + 0.2,
    tetineSaut: e.tetine,
    tetinePose: e.tetine + 0.45,
    rire3: e.finDents + 0.05,
    /** S4 : Bernard déboule (porte), se cogne la casserole (BONG), l'écran appelle (bip-bop) */
    porte4: e.secours - 0.3,
    bong4: e.tete4 + 0.06,
    appel4: e.monsieur4 - 0.18,
    /** S4 : Monsieur Pigeon descend de sa chaise et passe devant Bernard ; les quarante cousins entrent par la fenêtre */
    hop4: e.cabinet + 0.05,
    double4: e.cabinet + 0.55,
    nuee: e.cousins + 0.1,
    /** S5 : l'escargot s'endort (ronflement), la mariée se glisse devant, la noce passe */
    dort0: e.patience + 0.45,
    dort1: e.repardon - 0.15,
    double5: e.repardon + 0.55,
    noce0: e.noce + 0.3,
    /** S6 : le cri (la casserole saute), toute la file se retourne et le montre du doigt */
    saut6: e.mais + 0.02,
    retombe6: e.mais + 0.58,
    montre6: e.dernier - 0.05,
    /** S7 : le roulement, le guichet qui se referme, le panneau qui s'allume, le tampon, la ville qui entre */
    roul7: e.felic + 0.15,
    ferme7: e.guichet,
    allume7: e.officiel + 0.05,
    tampon7: e.absolue7 + 0.05,
    entree7: e.lequoi - 0.1,
    /** S8 : la fuite (sirène), l'arrivée à la sortie, le ticket N° 9000, l'écran qui passe au numéro suivant, les genoux */
    fuite8: e.non8 - 0.05,
    arrivee8: e.sortie - 0.25,
    imprime8: e.ticket8 - 0.1,
    tend8: e.ticket8 + 0.35,
    suivant8: e.mille + 0.45,
    genoux8: e.meme - 0.2,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}
/** Lieu de chaque scène : 0 rue, 1 mairie, 2 hôpital, 3 centre administratif. */
export const LIEU_S = [0, 0, 1, 2, 2, 0, 3, 0];
export const lieuA = (e: Ev, T: number) => LIEU_S[sceneA(e, T)];

/** Les DING dorés : instant, ticket qui brille (id du porteur), « gros » (édition limitée). */
export type Ding = { t: number; id: string; gros?: boolean };
export function dings(e: Ev): Ding[] {
  return [
    { t: e.ticket1, id: "dore" },
    { t: e.ticket2, id: "chien" },
    { t: e.mouette + 0.05, id: "mouette" },
    { t: e.bebe + 0.02, id: "bebe" },
    { t: e.tetine + 0.05, id: "tetine" },
    { t: e.ticket4, id: "pigeon" },
    { t: e.escargot + 0.05, id: "escargot" },
    { t: e.ticket5, id: "dore", gros: true },
    { t: e.bonjourG, id: "dore" },
  ];
}
/** Éclat (0..1) du ticket doré de `id` à l'instant T (étoiles autour). */
export function eclat(d: DonneesE, T: number, id: string): number {
  let k = 0;
  for (const g of dings(d.e)) {
    if (g.id !== id) continue;
    const u = T - g.t;
    if (u >= -0.04 && u < 0.9) k = Math.max(k, (g.gros ? 1.6 : 1) * (u < 0.06 ? (u + 0.04) / 0.1 : Math.exp(-(u - 0.06) / 0.28)));
  }
  return k;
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
      if (/^[!?.…:]+$/.test(w.texte)) return 0;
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
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste" | "gencives";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "bernard" | "dore" | "boulangere" | "agente" | "infirmiere" | "directrice" | "fig";
export type Tient = "rien" | "ticket" | "grandticket" | "ticket9000" | "baguette" | "tampon" | "grostampon" | "papiers" | "bouquet" | "sac";
/** Apparence d'un figurant. coiffure : 0 courts, 1 longs, 2 chignon, 3 chapeau, 4 casquette, 5 bibi à plume (noce). */
export type Look = { haut: string; bas: string; chauss: string; peau: string; cheveux: string; coiffure: number; acc: string; cils: boolean; jupe?: boolean };
export const LOOKS: Look[] = [
  { haut: "#E8505B", bas: "#2E3A59", chauss: "#3A2A20", peau: "#F1C9A5", cheveux: "#3A2416", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#4FB3E8", bas: "#E9E2D0", chauss: "#F4F4F4", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 1, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#7BC67A", bas: "#3B3B46", chauss: "#5A3A22", peau: "#8E5A3A", cheveux: "#121010", coiffure: 4, acc: "#F2C230", cils: false },
  { haut: "#B07AE0", bas: "#2A2A34", chauss: "#E8E8E8", peau: "#F4D2B4", cheveux: "#D8B060", coiffure: 2, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#F08A3A", bas: "#5A6E8A", chauss: "#2A2A2A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 3, acc: "#2D6FD0", cils: false },
  { haut: "#2FB59A", bas: "#E4D6B0", chauss: "#7A3A2A", peau: "#F0C8A8", cheveux: "#9A9AA2", coiffure: 3, acc: "#2E3A59", cils: false },
  { haut: "#F27AA8", bas: "#3A4A6A", chauss: "#F2F2F2", peau: "#B97A52", cheveux: "#241612", coiffure: 1, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#5A7AE8", bas: "#C8B28A", chauss: "#3A2A1A", peau: "#EDC2A0", cheveux: "#C26A2A", coiffure: 0, acc: "#FFFFFF", cils: false },
];
/** La noce : invités endimanchés (pastels, bibis à plume, nœuds papillon). */
export const NOCE: Look[] = [
  { haut: "#F7B8D8", bas: "#F7B8D8", chauss: "#F2F2F2", peau: "#F1C9A5", cheveux: "#6A3A1A", coiffure: 5, acc: "#E8508A", cils: true, jupe: true },
  { haut: "#3A4A8A", bas: "#3A4A8A", chauss: "#1A1A1A", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 0, acc: "#F2C230", cils: false },
  { haut: "#B8E8F7", bas: "#B8E8F7", chauss: "#F2F2F2", peau: "#8E5A3A", cheveux: "#121010", coiffure: 5, acc: "#3AA8D8", cils: true, jupe: true },
  { haut: "#5A5A66", bas: "#5A5A66", chauss: "#1A1A1A", peau: "#F4D2B4", cheveux: "#9A9AA2", coiffure: 3, acc: "#1A1A1A", cils: false },
  { haut: "#F7E8A8", bas: "#F7E8A8", chauss: "#F2F2F2", peau: "#EDC2A0", cheveux: "#D8B060", coiffure: 5, acc: "#F2A23A", cils: true, jupe: true },
  { haut: "#2E7A5A", bas: "#2E7A5A", chauss: "#1A1A1A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 0, acc: "#E8505B", cils: false },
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
  droite?: Tient;
  gauche?: Tient;
  /** Bernard : casserole sur la tête (0 non, 1 oui) et son saut (hauteur au-dessus de la tête, rotation) */
  casserole?: number;
  cassSaut?: number;
  /** Bernard : cravate de travers (0..1) */
  travers?: number;
  /** l'homme doré : déguisé en mariée */
  mariee?: boolean;
  /** clé de l'éclat des tickets qu'il tient */
  eclatId?: string;
};
/** Squelette d'un acteur (monde). */
export const squeletteA = (a: Act) => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
/** Main (monde) d'un acteur. */
export function mainDe(a: Act, cote: "g" | "d"): V3 {
  const sq = squeletteA(a);
  return pt(tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]), [0, -0.08, 0.04]);
}

// ------------------------------------------------------------------ Déplacements (étapes calées sur les événements, coordonnées LOCALES du lieu)
type Etape = { a: number; b: number; x: number; z: number; ry: number };
type Pos = { p: [number, number]; ry: number; v: number; dist: number };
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
      return { p: [mel(x, s.x, k), mel(z, s.z, k)], ry: ryM, v: D > 0.05 ? v * 1.4 * Math.sin(PI * u) + 0.4 : 0, dist: dist + D * k };
    }
    dist += D;
    const k = k01(T, s.b, s.b + 0.3);
    ry = D > 0.05 ? melA(cap, s.ry, k) : s.ry;
    x = s.x;
    z = s.z;
  }
  return { p: [x, z], ry, v: 0, dist };
}
const E = (a: number, b: number, q: [number, number], ry: number): Etape => ({ a, b, x: q[0], z: q[1], ry });
const E0 = (q: [number, number], ry: number): Etape => E(-1e9, -1e9, q, ry);
/** Mouvement d'une étape + pose de marche (course si amp > 1.3), dans le lieu `lieu`. */
function bouge(lieu: number, l: Etape[], T: number, amp = 1, g = 0): { p: V3; ry: number; pose: Pose; v: number } {
  const P = suivre(l, T);
  const marcheP = P.v > 0.3 ? marche(P.dist * 3.3, Math.min(1.8, amp * (0.8 + P.v * 0.1))) : null;
  return { p: L(lieu, P.p[0], 0, P.p[1]), ry: P.ry, pose: marcheP ?? debout(T, g), v: P.v };
}
/** Bousculé : glisse de A à B (k01), petit vacillement. */
function glisse(lieu: number, T: number, a: number, b: number, A: [number, number], B: [number, number]): { p: V3; k: number; vac: number } {
  const k = k01(T, a, b);
  const q = mel2(A, B, k);
  return { p: L(lieu, q[0], 0, q[1]), k, vac: T >= a && T < b + 0.5 ? sursaut(T, a, 15, 0.22) : 0 };
}

// ------------------------------------------------------------------ Poses utilitaires
const TICKET_HAUT: Mb = [-2.85, -0.12, -0.15];
const auCiel = (T: number, a = 0.25): { bg: Mb; bd: Mb } => ({ bg: [-2.75 + Math.sin(T * 26) * a, 0.55, -0.3], bd: [-2.75 - Math.sin(T * 26) * a, 0.55, -0.3] });
const large = (T: number, a = 0.08): { bg: Mb; bd: Mb } => ({ bg: [-1.25 + Math.sin(T * 9) * a, 0.95, -0.35], bd: [-1.25 - Math.sin(T * 9) * a, 0.95, -0.35] });
const applaudit = (T: number, g = 0): Pose => {
  const k = 0.5 + 0.5 * Math.sin(T * 22 + g);
  return { ...debout(T, g), bg: G.clap(k), bd: G.clap(k) };
};
const pointe = (T: number): Mb => [-1.5 + 0.05 * Math.sin(T * 9), -0.05, -0.05];
const croise = (): { bg: Mb; bd: Mb } => ({ bg: G.croise(), bd: G.croise() });
const agite = (T: number): { bg: Mb; bd: Mb } => ({ bg: [-0.9 + 0.7 * Math.sin(T * 21), 0.7, -0.4], bd: [-0.9 - 0.7 * Math.sin(T * 21), 0.7, -0.4] });
/** À genoux (k 0..1), bras au ciel. */
function genoux(T: number, k: number): Pose {
  const b = debout(T);
  return { ...b, y: -0.5 * k, torse: 0.08 * k, jg: [-0.25 * k, 0.06, 1.55 * k], jd: [-0.25 * k, -0.06, 1.55 * k] };
}
/** Trépigne : petits sauts, poings qui battent. */
function trepigne(T: number): Pose {
  const s = Math.abs(Math.sin(T * 11));
  return { ...debout(T), y: 0.22 * s, jg: [-0.5 * s, 0, 0.9 * s], jd: [-0.5 * (1 - s), 0, 0.9 * (1 - s)], bg: [-0.5 - 0.6 * s, 0.3, -1.6], bd: [-0.5 - 0.6 * (1 - s), 0.3, -1.6] };
}
/** Course (cartoon), cap +x. */
function course(T: number, amp = 1.8): Pose {
  return { ...marche(T * 16, amp), torse: 0.28 };
}

// ------------------------------------------------------------------ BERNARD (le héros, toujours DERNIER)
export function bernard(d: DonneesE, T: number): Act {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "bernard", T);
  const lieu = LIEU_S[s];
  let p: V3 = L(lieu, 0, 0, 0);
  let ry = QRY;
  let rx = 0;
  let pose: Pose = debout(T, 0.3);
  let face = F("normal", "plat", "droite");
  let droite: Tient = "rien";
  const casserole = s >= 3 ? 1 : 0;
  let cassSaut = 0;
  const travers = s >= 4 ? 1 : s === 3 ? 0.5 : 0;
  const sueur = s >= 3;
  if (s === 0) {
    // ---- S1 : premier au comptoir… doublé par l'homme au ticket doré
    const g = glisse(0, T, e.pardon + 0.1, e.pardon + 0.5, QB(0), QB(1));
    p = g.p;
    rx = -0.1 * g.vac;
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.5, 0]);
    if (T >= e.baguette1 - 0.1 && T < e.pardon) pose = { ...pose, bd: [-2.4, -0.15, -0.7] };
    if (T >= e.pardon + 0.05) {
      face = F("rond", "haut", "o", [0.6, 0]);
      if (T < e.pardon + 0.8) pose = { ...pose, ...agite(T) };
    }
    if (T >= e.ticket1 - 0.1) face = F("grand", "haut", "o", [0.7, 0.2]);
    if (T >= e.prio1) face = F("mifermes", "inquiet", "pince", [0.7, 0]);
    if (T >= e.monsieur1 + 0.2) {
      face = F("mifermes", "inquiet", "triste", [0.4, -0.3]);
      pose = { ...debout(T, 0.3), torse: 0.16, tete: [0, 0.25, 0] };
    }
  } else if (s === 1) {
    // ---- S2 : « À moi ? » — non : le chien, puis la mouette
    const M = bouge(0, [E0(QB(1), QRY), E(e.amoi - 0.3, e.amoi + 0.25, QB(0), QRY)], T, 1);
    p = M.p;
    pose = M.pose;
    face = F("mifermes", "plat", ouv ? "dents" : "pince", [0.4, 0]);
    if (T >= e.amoi - 0.3) face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0]);
    if (T >= e.non2) {
      face = F("rond", "haut", "o", [0.7, 0]);
      pose = { ...debout(T), bd: [-1.0, -0.2, -0.9] };
    }
    if (T >= e.double2 - 0.1) {
      const g = glisse(0, T, e.double2, e.double2 + 0.35, QB(0), QB(1));
      p = g.p;
      rx = -0.12 * g.vac;
      face = F("grand", "haut", "o", [0.3, -0.6]);
      pose = T < e.double2 + 0.7 ? { ...debout(T), ...agite(T) } : debout(T);
    }
    if (T >= e.mouette - 0.2) face = F("grand", "inquiet", "tremble", [0.4, 0.7]);
    if (T >= e.aussi2 - 0.1) {
      ry = melA(QRY, 0.25, k01(T, e.aussi2 - 0.1, e.aussi2 + 0.15));
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      pose = { ...debout(T), ...large(T) };
    }
    if (T >= e.lire - 0.15) {
      ry = melA(0.25, QRY, k01(T, e.lire - 0.15, e.lire + 0.1));
      pose = { ...debout(T), bd: pointe(T), bg: [-1.3 + 0.1 * Math.sin(T * 12), -0.05, -0.1] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.6, -0.5], { veine: true });
    }
  } else if (s === 2) {
    // ---- S3 : la mairie — le bébé en poussette (et sa tétine)
    const g = glisse(1, T, e.double3, e.double3 + 0.35, QM(0), QM(1));
    p = g.p;
    rx = -0.12 * g.vac;
    face = F("joie", "doux", ouv ? "dents" : "sourire", [0.6, 0]);
    if (T >= e.ticket3) face = F("rond", "haut", ouv ? "o" : "droite", [0.6, 0]);
    if (T >= e.non3 - 0.05 && T < e.bebe - 0.3) pose = { ...debout(T), tete: [0.35 * Math.sin(T * 17), 0, 0], bg: G.quoi(), bd: G.quoi() };
    if (T >= e.double3 - 0.05) {
      face = F("grand", "haut", "o", [0.3, -0.6]);
      pose = T < e.double3 + 0.7 ? { ...debout(T), ...agite(T) } : debout(T);
    }
    if (T >= e.tetine) face = F("points", "plat", "pince", [0.6, -0.2]);
    if (T >= e.prenom - 0.1) {
      ry = melA(QRY, 0.35, k01(T, e.prenom - 0.1, e.prenom + 0.15));
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.5, -0.4], { veine: true });
      pose = { ...debout(T), bd: pointe(T), bg: G.hanche() };
    }
    if (T >= e.dents - 0.3) pose = { ...debout(T), ...auCiel(T) };
  } else if (s === 3) {
    // ---- S4 : l'hôpital — il déboule, casserole sur la tête ; Monsieur Pigeon et ses quarante cousins
    const M = bouge(2, [E0([-10.8, -2.6], PI / 2), E(e.secours - 0.25, e.secours + 1.3, QH(0), QRY)], T, 1.8);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, torse: 0.3, bg: G.tete(), bd: G.tete() } : debout(T);
    face = F("grand", "inquiet", ouv ? "beant" : "o", [0.5, 0], { sueur });
    if (T >= e.tete4 - 0.35 && T < e.tete4 + 0.5) {
      // il tape sur la casserole : BONG
      const k = k01(T, e.tete4 - 0.35, e.bong4);
      pose = { ...debout(T), bd: mixM([-1.0, -0.3, -1.2], [-2.7, -0.45, -1.7], k), bg: G.quoi() };
    }
    if (T >= e.bong4 && T < e.bong4 + 0.45) face = F("spirale", "plat", "tremble");
    if (T >= e.urgent - 0.05 && T < e.monsieur4) pose = { ...debout(T), y: 0.15 * Math.abs(Math.sin(T * 13)), bg: G.quoi(), bd: G.quoi() };
    if (T >= e.monsieur4 - 0.1) {
      face = F("joie", "haut", "grand_sourire", [-0.4, 0], { sueur });
      pose = { ...debout(T), bd: [-2.6, -0.1, -0.3] };
    }
    if (T >= e.pigeon + 0.15) {
      face = F("rond", "haut", "o", [-0.6, -0.3], { sueur });
      pose = debout(T);
    }
    if (T >= e.cabinet) face = F("points", "plat", "pince", [0.2, -0.6], { sueur });
    if (T >= e.cousins) {
      // il se baisse sous la nuée de pigeons
      face = F("ferme", "inquiet", "tremble", [0, 0], { sueur });
      pose = { ...debout(T), y: -0.12, torse: 0.35, bg: G.tete(), bd: G.tete() };
    }
    if (T >= e.unpigeon - 0.15) {
      ry = melA(QRY, 0.3, k01(T, e.unpigeon - 0.15, e.unpigeon + 0.1));
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true, sueur });
      pose = { ...debout(T), ...auCiel(T) };
    }
  } else if (s === 4) {
    // ---- S5 : l'escargot, la mariée, la noce (il recule jusqu'au bout de la file)
    let q = QH(0);
    if (T >= e.double5 - 0.1) q = mel2(QH(0), QH(1), k01(T, e.double5 - 0.1, e.double5 + 0.25));
    if (T >= e.noce0) q = mel2(QH(1), QH(7), k01(T, e.noce0 + 0.2, e.noce0 + 1.9));
    p = L(2, q[0], 0, q[1]);
    face = F("furie", "colere", ouv ? "dents" : "pince", [-0.3, -0.7], { sueur });
    pose = trepigne(T);
    if (T >= e.patience - 0.1) {
      pose = { ...debout(T), tete: [0, 0.35, 0], jd: [-0.25 * Math.max(0, Math.sin(T * 14)), 0, 0.3], bg: G.hanche(), bd: G.hanche() };
      face = F("mifermes", "fronces", "grimace", [-0.3, -0.9], { sueur });
    }
    if (T >= e.double5 - 0.15) {
      face = F("grand", "haut", "o", [0.6, 0], { sueur });
      pose = T < e.double5 + 0.6 ? { ...debout(T), ...agite(T) } : debout(T);
    }
    if (T >= e.encore - 0.1) {
      ry = melA(QRY, 0.4, k01(T, e.encore - 0.1, e.encore + 0.15));
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.6, 0], { veine: true, sueur });
      pose = { ...debout(T), bd: pointe(T), bg: G.hanche() };
    }
    if (T >= e.mariee - 0.2) pose = { ...debout(T), bg: G.bouche(), bd: G.bouche() };
    if (T >= e.noce0) {
      ry = melA(0.4, QRY, k01(T, e.noce0, e.noce0 + 0.3));
      face = F("points", "inquiet", "tremble", [0.6, 0], { sueur });
      pose = T < e.noce0 + 2.0 ? { ...debout(T), ...agite(T) } : debout(T);
    }
  } else if (s === 5) {
    // ---- S6 : trois heures ! — tout au bout de la file ; il craque : la casserole saute, tout le monde le montre du doigt
    const q = QB(10);
    p = L(0, q[0], 0, q[1]);
    face = F("mifermes", "inquiet", ouv ? "dents" : "triste", [0.6, -0.2], { sueur });
    pose = { ...debout(T), torse: 0.12, bd: T < e.jattends ? [-2.3, -0.2, -0.6] : G.quoi(), bg: T < e.jattends ? [0.05, 0.1, 0] : G.quoi() };
    if (T >= e.mais - 0.05) {
      const u = T - e.saut6;
      const h = u > 0 && u < 0.5 ? 0.7 * Math.sin((PI * u) / 0.5) : 0;
      pose = { ...debout(T), y: h, ...auCiel(T, 0.35), jg: [-0.6 * (h > 0 ? 1 : 0), 0, 1.0 * (h > 0 ? 1 : 0)], jd: [-0.6 * (h > 0 ? 1 : 0), 0, 1.0 * (h > 0 ? 1 : 0)] };
      ry = melA(QRY, 0.15, k01(T, e.mais - 0.05, e.mais + 0.2));
      face = F("furie", "colere", "beant", [0, 0], { veine: true, sueur });
      cassSaut = u > 0 && u < 0.56 ? 1.8 * Math.sin((PI * u) / 0.56) : 0;
    }
    if (T >= e.montre6 + 0.25) {
      face = F("points", "haut", ouv ? "beant" : "o", [0.5, 0], { sueur });
      pose = { ...debout(T), ...auCiel(T, 0.1) };
    }
  } else if (s === 6) {
    // ---- S7 : la plainte ; il devient le GUICHET HUMAIN (tourné vers nous)
    const M = bouge(3, [E0([1.6, 11.5], PI), E(e.plainte0 - 0.35, e.tout7 + 0.3, [0.4, -5.0], PI / 2 - 0.5), E(e.guichet - 0.45, e.guichet - 0.05, [GUICHET_C[0], GUICHET_C[2]], 0)], T, 1.2);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, bd: [-1.2 + 0.3 * Math.sin(T * 14), -0.1, -1.4] } : { ...debout(T), bd: [-1.2 + 0.3 * Math.sin(T * 14), -0.1, -1.4], bg: G.hanche() };
    face = F("furie", "colere", ouv ? "beant" : "dents", [0.5, 0], { veine: true, sueur });
    if (T >= e.ah - 0.1) {
      face = F("rond", "haut", "o", [0.6, 0], { sueur });
      pose = debout(T);
    }
    if (T >= e.felic) face = F("joie", "haut", "grand_sourire", [0.6, 0], { sueur });
    if (T >= e.guichet - 0.45) {
      face = F("grand", "haut", "o", [0, 0], { sueur });
      pose = { ...debout(T), bg: G.quoi(), bd: G.quoi() };
    }
    if (T >= e.lequoi - 0.1) face = F("points", "un_haut", ouv ? "o" : "droite", [0, 0], { sueur });
    if (T >= e.bonjourG - 0.05) {
      face = F("mifermes", "inquiet", "tremble", [0, -0.3], { sueur });
      pose = { ...debout(T), torse: 0.1 };
    }
  } else {
    // ---- S8 : la fuite, la sortie, le ticket N° 9000, à genoux
    const x0 = 16;
    const x1 = 62.8;
    const k = borne((T - e.fuite8) / Math.max(0.5, e.arrivee8 - e.fuite8));
    const x = mel(x0, x1, k);
    p = L(0, x, 0, 0.55);
    ry = PI / 2;
    pose = k < 1 ? course(T) : debout(T);
    face = F("grand", "inquiet", ouv ? "beant" : "dents", [0.5, 0], { sueur });
    if (k < 1) pose = { ...pose, bg: [-2.0 + 0.6 * Math.sin(T * 16), 0.3, -0.4], bd: [-2.0 - 0.6 * Math.sin(T * 16), 0.3, -0.4] };
    if (T >= e.arrivee8) {
      ry = melA(PI / 2, -0.55, k01(T, e.arrivee8, e.arrivee8 + 0.3));
      face = F("rond", "haut", "o", [0.3, 0], { sueur });
    }
    if (T >= e.tend8) {
      droite = "ticket9000";
      ry = melA(-0.55, -0.35, k01(T, e.tend8, e.tend8 + 0.3));
      pose = { ...debout(T), bd: [-1.75, -0.35, -1.0] };
      face = F("rond", "haut", "o", [0.4, -0.5], { sueur });
    }
    if (T >= e.mille) face = F("points", "plat", "tremble", [0.4, -0.5], { sueur });
    if (T >= e.genoux8) {
      const kg = k01(T, e.genoux8, e.genoux8 + 0.3);
      pose = { ...genoux(T, kg), ...auCiel(T, 0.15) };
      ry = -0.35;
      face = F("furie", "inquiet", ouv ? "beant" : "triste", [0, 0], { larmes: true, sueur });
      droite = "ticket9000";
    }
    if (T >= e.et8 - 0.15) {
      pose = { ...genoux(T, 1), bd: [-1.75, -0.35, -1.0], bg: [-1.0, 0.4, -0.9] };
      ry = melA(-0.35, -0.12, k01(T, e.et8 - 0.15, e.et8 + 0.2));
      face = F("mifermes", "inquiet", ouv ? "dents" : "triste", [0, 0], { sueur });
    }
  }
  return { id: "bernard", role: "bernard", p, ry, rx, ech: 0.92, pose, face, ouv, droite, casserole, cassSaut, travers };
}

// ------------------------------------------------------------------ L'HOMME AU TICKET DORÉ
export function dore(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "dore", T);
  let droite: Tient = "ticket";
  let gauche: Tient = "rien";
  let mariee = false;
  let face = F("joie", "un_haut", ouv ? "dents" : "smirk", [-0.4, 0]);
  let p: V3;
  let ry = QRY;
  let pose: Pose;
  if (s === 0 || s === 1) {
    const M = bouge(0, [E0([-17, -5.9], PI / 2), E(e.pardon - 1.1, e.pardon + 0.12, [QB(0)[0] - 0.3, -5.9], PI / 2), E(e.pardon + 0.12, e.double1 + 0.15, QB(0), QRY), E(e.bon - 0.1, e.bon + 2.0, [17, -5.4], PI / 2)], T, 1.7);
    if (T > e.bon + 2.1) return null;
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, bd: TICKET_HAUT, torse: 0.15 } : { ...debout(T, 0.7), bd: [-1.0, -0.1, -0.6] };
    if (T >= e.ticket1 - 0.1 && T < e.bon) pose = { ...debout(T, 0.7), bd: TICKET_HAUT, bg: G.hanche() };
    // il se tourne vers nous pour brandir son ticket, puis revient vers la boulangère
    if (T >= e.ticket1 - 0.15 && T < e.bon) ry = melA(QRY, 0.3, k01(T, e.ticket1 - 0.15, e.ticket1 + 0.1) * (1 - k01(T, e.absolue1 - 0.4, e.absolue1 - 0.1)));
    if (T >= e.donne1) gauche = "baguette";
    if (T >= e.donne1 - 0.2 && T < e.donne1 + 0.3) pose = { ...pose, bg: [-1.3, 0.1, -0.2] };
    if (T >= e.monsieur1) face = F("mifermes", "un_haut", "smirk", [-0.7, 0]);
  } else if (s === 4) {
    // déguisé en MARIÉE (robe, voile, bouquet), ticket « édition limitée »
    mariee = true;
    droite = "grandticket";
    gauche = "bouquet";
    const M = bouge(2, [E0([-11.0, -2.8], PI / 2), E(e.repardon - 0.55, e.repardon + 0.3, [QH(0)[0] - 0.4, -2.9], PI / 2), E(e.repardon + 0.3, e.double5 + 0.15, QH(0), QRY)], T, 1.6);
    p = M.p;
    ry = M.ry;
    if (T < e.repardon - 0.55) return null;
    pose = M.v > 0.3 ? { ...M.pose, bd: TICKET_HAUT, bg: [-1.6, 0.3, -0.6] } : { ...debout(T, 0.7), bd: TICKET_HAUT, bg: [-1.2, 0.2, -1.2] };
    if (T >= e.encore - 0.1) {
      pose = { ...debout(T, 0.7), bd: [-1.1, -0.1, -0.8], bg: [-1.4, 0.2, -1.3], torse: -0.08 };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.5, 0]);
    }
    if (T >= e.noce - 0.1) {
      ry = melA(QRY, 0.6, k01(T, e.noce - 0.1, e.noce + 0.2));
      pose = { ...debout(T, 0.7), bg: [-2.7, 0.4, -0.2], bd: TICKET_HAUT };
    }
  } else if (s === 5) {
    mariee = true;
    gauche = "bouquet";
    const q = QB(0);
    p = L(0, q[0], 0, q[1]);
    pose = { ...debout(T, 0.7), bd: [-1.0, -0.1, -0.6] };
    face = F("mifermes", "un_haut", "smirk", [0, 0]);
    if (T >= e.montre6) {
      ry = melA(QRY, -PI / 2 + 0.5, k01(T, e.montre6, e.montre6 + 0.25));
      pose = { ...debout(T, 0.7), bd: pointe(T), bg: [-1.2, 0.2, -1.2] };
      face = F("rond", "haut", "o", [0, 0]);
    }
  } else if (s === 6) {
    mariee = true;
    gauche = "bouquet";
    const f = foule7(d, T, 0);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
    pose = f.v > 0.3 ? { ...f.pose, bd: TICKET_HAUT } : { ...debout(T, 0.7), bd: [-1.3, -0.1, -0.5], bg: [-1.2, 0.2, -1.2] };
    if (T >= e.bonjourG - 0.45) {
      // un pas de côté au guichet (pour qu'on voie Bernard derrière le comptoir)
      const kc = k01(T, e.bonjourG - 0.45, e.bonjourG - 0.1);
      p = [p[0] - 0.7 * kc, p[1], p[2]];
      ry = melA(ry, 2.8, kc);
    }
    if (T >= e.bonjourG - 0.15) {
      pose = { ...debout(T, 0.7), bd: [-2.0, -0.1, -0.4], bg: [-1.2, 0.2, -1.2] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
    }
  } else if (s === 7) {
    mariee = true;
    gauche = "bouquet";
    const f = suiveur(d, T, 0);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
    pose = { ...f.pose, bd: TICKET_HAUT };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0]);
  } else return null;
  return { id: "dore", role: "dore", p, ry, ech: 1.0, pose, face, ouv, droite, gauche, mariee, eclatId: "dore" };
}

// ------------------------------------------------------------------ LES QUATRE FEMMES QUI PARLENT
export function boulangere(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "boulangere", T);
  let droite: Tient = "rien";
  let face = F("mifermes", "fronces", ouv ? "dents" : "pince", [-0.4, 0]);
  let p: V3 = [BOULANGERE[0], 0, BOULANGERE[2]];
  let ry = -PI / 2 + 0.5;
  let pose: Pose = { ...debout(T, 1.1), ...croise() };
  if (s === 0) {
    if (T >= e.prio1 - 0.1) {
      pose = { ...debout(T, 1.1), bd: [-2.5, -0.1, -0.7], bg: G.hanche() };
      face = F("normal", "haut", ouv ? "dents" : "sourire", [-0.5, 0]);
    }
    if (T < e.donne1 + 0.1) droite = T >= e.prio1 - 0.1 ? "rien" : "rien";
    if (T >= e.absolue1 - 0.35 && T < e.donne1 + 0.05) {
      droite = "baguette";
      pose = { ...debout(T, 1.1), bd: [-1.35, -0.1, -0.2], bg: G.hanche() };
    }
    if (T >= e.monsieur1 - 0.1) {
      pose = { ...debout(T, 1.1), bd: pointe(T), bg: G.hanche() };
      face = F("mifermes", "fronces", ouv ? "dents" : "pince", [-0.6, 0]);
      ry = -PI / 2 + 0.3;
    }
    if (T >= e.attendez + 0.6) pose = { ...debout(T, 1.1), ...croise() };
  } else if (s === 1) {
    if (T >= e.non2 - 0.1) pose = { ...debout(T, 1.1), bd: [-1.65, -0.1, -0.95], bg: G.hanche() };
    if (T >= e.chien - 0.1) {
      pose = { ...debout(T, 1.1), bd: [-1.1, 0.5, -0.2], bg: G.hanche() };
      face = F("joie", "doux", ouv ? "dents" : "sourire", [-0.3, -0.6]);
    }
    if (T >= e.mouette - 0.1) face = F("joie", "haut", ouv ? "dents" : "sourire", [-0.3, 0.6]);
    if (T >= e.aussi2) {
      pose = { ...debout(T, 1.1), ...croise() };
      face = F("mifermes", "fronces", "pince", [-0.6, 0]);
    }
  } else if (s === 5) {
    if (T >= e.montre6) {
      pose = { ...debout(T, 1.1), bd: pointe(T), bg: G.hanche() };
      face = F("rond", "haut", "o", [-0.6, 0]);
      ry = -PI / 2 + 0.3;
    }
  } else if (s === 6) {
    const f = foule7(d, T, 1);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
    droite = "ticket";
    pose = f.v > 0.3 ? f.pose : { ...debout(T, 1.1), bd: [-1.2, -0.1, -0.6] };
    face = F("normal", "doux", "sourire");
  } else if (s === 7) {
    const f = suiveur(d, T, 1);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
    droite = "ticket";
    pose = { ...f.pose, bd: TICKET_HAUT };
    face = F("joie", "haut", "grand_sourire");
  } else return null;
  return { id: "boulangere", role: "boulangere", p, ry, pose, face, ouv, droite, eclatId: "boulangere" };
}

export function agente(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "agente", T);
  let droite: Tient = "tampon";
  let face = F("mifermes", "plat", ouv ? "dents" : "pince", [-0.5, 0]);
  let p: V3;
  let ry = -PI / 2 + 0.5;
  let pose: Pose = { ...debout(T, 2.1), bd: [-1.1, -0.1, -0.9], bg: [-0.9, 0.1, -1.0] };
  if (s === 2) {
    p = L(1, AGENTE_M[0], 0, AGENTE_M[2]);
    if (T >= e.ticket3 - 0.1) pose = { ...debout(T, 2.1), bg: [-1.45, -0.2, -0.3], bd: [-1.1, -0.1, -0.9] };
    if (T >= e.bebe - 0.1) {
      pose = { ...debout(T, 2.1), bg: [-1.2, 0.6, -0.2], bd: [-1.1, -0.1, -0.9] };
      face = F("joie", "doux", ouv ? "dents" : "sourire", [-0.4, -0.6]);
    }
    if (T >= e.tampon3 - 0.35 && T < e.tampon3 + 0.3) {
      // le tampon : levé… BAM
      const k = T < e.tampon3 ? k01(T, e.tampon3 - 0.35, e.tampon3 - 0.1) : 1 - k01(T, e.tampon3, e.tampon3 + 0.02);
      pose = { ...debout(T, 2.1), bd: [-1.2 - 1.4 * k, -0.1, -0.6 + 0.3 * k], bg: [-1.0, 0.1, -1.0] };
    }
    if (T >= e.prenom) face = F("mifermes", "plat", "pince", [-0.5, 0]);
  } else if (s === 6) {
    const f = foule7(d, T, 5);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
    droite = "ticket";
    pose = f.v > 0.3 ? f.pose : { ...debout(T, 2.1), bd: [-1.2, -0.1, -0.6] };
    face = F("normal", "plat", "droite");
  } else if (s === 7) {
    p = [AGENTE_S[0], 0, AGENTE_S[2]];
    ry = 0.6;
    droite = "rien";
    pose = { ...debout(T, 2.1), bg: [-0.2, 0.3, -0.4], bd: [-0.3, -0.1, -0.5] };
    if (T >= e.sortie - 0.1) {
      pose = { ...debout(T, 2.1), bd: [-1.4, -0.3, -0.3], bg: [-0.2, 0.3, -0.4] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [0.5, 0]);
    }
    if (T >= e.imprime8 - 0.2 && T < e.tend8) {
      droite = T >= e.imprime8 + 0.45 ? "ticket9000" : "rien";
      pose = { ...debout(T, 2.1), bd: [-1.3, 0.35, -0.6], bg: [-0.2, 0.3, -0.4] };
    }
    if (T >= e.tend8 - 0.1 && T < e.tend8 + 0.05) {
      droite = "ticket9000";
      pose = { ...debout(T, 2.1), bd: [-1.5, -0.1, -0.1] };
    }
    if (T >= e.numero) pose = { ...debout(T, 2.1), bd: [-2.2, -0.2, -0.6], bg: G.hanche() };
    if (T >= e.meme) {
      pose = { ...debout(T, 2.1), ...croise() };
      face = F("mifermes", "plat", "pince", [0.6, -0.3]);
    }
  } else return null;
  return { id: "agente", role: "agente", p, ry, pose, face, ouv, droite, eclatId: "agente" };
}

export function infirmiere(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "infirmiere", T);
  let droite: Tient = "rien";
  const gauche: Tient = "papiers";
  let face = F("normal", "doux", ouv ? "dents" : "sourire", [-0.4, 0]);
  let p: V3;
  let ry = -PI / 2 + 0.5;
  let pose: Pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0] };
  if (s === 3 || s === 4) {
    p = L(2, INFIRMIERE[0], 0, INFIRMIERE[2]);
    if (s === 3) {
      if (T >= e.monsieur4 - 0.1) pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0], bd: [-2.3, -0.4, -1.9] };
      if (T >= e.cabinet - 0.1) {
        ry = melA(-PI / 2 + 0.5, 0.9, k01(T, e.cabinet - 0.1, e.cabinet + 0.2));
        pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0], bd: [-1.5, -0.6, -0.05] };
        face = F("joie", "haut", ouv ? "dents" : "sourire", [0.4, 0]);
      }
      if (T >= e.cousins - 0.05) {
        ry = melA(0.9, -PI / 2 + 0.5, k01(T, e.cousins - 0.05, e.cousins + 0.2));
        pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0], bd: [-2.0, 0.7, -0.2] };
        face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.5, 0.4]);
      }
      if (T >= e.unpigeon) pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0] };
    } else {
      if (T >= e.patience - 0.1) {
        pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0], bd: [-2.6, -0.15, -0.6] };
        face = F("mifermes", "doux", ouv ? "dents" : "sourire", [-0.6, 0]);
      }
      if (T >= e.escargot - 0.1) pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0], bd: [-1.2, -0.4, -0.1] };
      if (T >= e.finPrio + 0.3) pose = { ...debout(T, 2.7), bg: [-1.05, 0.1, -1.0] };
      if (T >= e.noce0) face = F("joie", "haut", "grand_sourire", [-0.6, 0]);
    }
  } else if (s === 6) {
    const f = foule7(d, T, 4);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
    droite = "ticket";
    pose = f.v > 0.3 ? f.pose : { ...debout(T, 2.7), bd: [-1.2, -0.1, -0.6], bg: [-1.05, 0.1, -1.0] };
  } else if (s === 7) {
    const f = suiveur(d, T, 4);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
    droite = "ticket";
    pose = { ...f.pose, bd: TICKET_HAUT };
    face = F("joie", "haut", "grand_sourire");
  } else return null;
  return { id: "infirmiere", role: "infirmiere", p, ry, pose, face, ouv, droite, gauche, eclatId: "infirmiere" };
}

export function directrice(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s !== 6) return null;
  const ouv = parle(d, "directrice", T);
  let droite: Tient = "rien";
  let face = F("normal", "doux", ouv ? "dents" : "sourire", [-0.5, 0]);
  const p = L(3, DIRECTRICE[0], 0, DIRECTRICE[2]);
  let ry = -PI / 2 + 0.6;
  let pose: Pose = { ...debout(T, 3.3), bg: [-0.9, 0.1, -1.1], bd: [-0.9, -0.1, -1.1] };
  if (T >= e.ah - 0.15) {
    pose = { ...debout(T, 3.3), bg: [-1.45, 0.95, -0.2], bd: [-1.45, 0.95, -0.2] };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.5, 0]);
  }
  if (T >= e.felic - 0.05) pose = applaudit(T, 3.3);
  if (T >= e.guichet - 0.3) {
    ry = melA(-PI / 2 + 0.6, -0.9, k01(T, e.guichet - 0.3, e.guichet));
    pose = { ...debout(T, 3.3), bd: [-1.5, -0.5, -0.1], bg: G.hanche() };
  }
  if (T >= e.priorite7 - 0.1) {
    // le GROS tampon officiel : levé… BAM sur le comptoir du guichet
    droite = "grostampon";
    const k = T < e.tampon7 ? k01(T, e.priorite7 - 0.1, e.tampon7 - 0.25) : 1 - k01(T, e.tampon7 - 0.05, e.tampon7);
    pose = { ...debout(T, 3.3), torse: 0.1 * (1 - k), bd: [-1.25 - 1.45 * k, -0.35, -0.3 + 0.2 * k], bg: G.hanche() };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.6, -0.2]);
  }
  if (T >= e.tampon7 + 0.5) {
    droite = "grostampon";
    pose = { ...debout(T, 3.3), bd: [-1.1, -0.2, -0.9], bg: G.hanche() };
  }
  if (T >= e.lequoi) {
    ry = melA(-0.9, 0.2, k01(T, e.lequoi, e.lequoi + 0.3));
    face = F("joie", "doux", "grand_sourire", [0, 0]);
  }
  return { id: "directrice", role: "directrice", p, ry, pose, face, ouv, droite, eclatId: "directrice" };
}

// ------------------------------------------------------------------ La foule (S7) et la ville qui le poursuit (S8)
/** Rang dans la file du guichet humain (S7) : 0 l'homme doré, 1 la boulangère, 2 le chien, 3 la poussette, 4 l'infirmière, 5 l'agente,
 *  6 les pigeons, 7 l'escargot, 8..13 la noce, 14..19 des habitants. Ils entrent en courant par l'avant du hall. */
export const NB_FOULE7 = 20;
export function foule7(d: DonneesE, T: number, i: number): { p: V3; ry: number; pose: Pose; v: number } | null {
  const e = d.e;
  if (sceneA(e, T) !== 6 || T < e.entree7 - 0.4) return null;
  const q = QC(i);
  const a = e.entree7 + 0.05 * i;
  const M = bouge(3, [E0([q[0] + (i % 2 ? 2.4 : -2.4), 15.5], PI), E(a, a + 0.75 + 0.03 * i, q, PI)], T, 1.6, i);
  return M;
}
/** Rang des poursuivants (S8) : 0 l'homme doré, 1 la boulangère, 2 le chien, 3 la poussette, 4 l'infirmière, 5..9 la noce et des habitants.
 *  Ils courent derrière Bernard… puis le DOUBLENT à la sortie et passent l'arche sans attendre (tickets dorés). */
export const NB_SUIVEURS = 10;
export function suiveur(d: DonneesE, T: number, i: number): { p: V3; ry: number; pose: Pose; v: number } | null {
  const e = d.e;
  if (sceneA(e, T) !== 7) return null;
  const v = (62.8 - 16) / Math.max(0.5, e.arrivee8 - e.fuite8);
  const retard = 0.5 + 0.38 * i;
  const x = 16 - 2.5 + v * (T - e.fuite8 - retard);
  if (x > 130) return null;
  const z = x < 55 ? 0.55 : mel(0.55, 2.7, k01(x, 55, 61));
  return { p: L(0, x, 0, z + (i === 2 || i === 3 ? 0.4 : 0)), ry: PI / 2, pose: course(T + i * 0.37, 1.6), v };
}

// ------------------------------------------------------------------ Figurants
function fig(id: string, look: Look, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act {
  return { id, role: "fig", look, p, ry, pose, face, ouv: 0, ...o };
}
export function figurants(d: DonneesE, T: number): Act[] {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Act[] = [];
  const content = F("normal", "doux", "sourire");
  if (s === 0 || s === 1) {
    // des passants (tickets dorés à la main) sur le trottoir d'en face et dans la rue
    for (let i = 0; i < 4; i++) {
      const sens = i % 2 ? 1 : -1;
      const z = i % 2 ? 7.4 : 5.6;
      const x = ((((i * 15 + sens * 1.4 * T) % 60) + 60) % 60) - 30;
      out.push(fig(`passant${i}`, LOOKS[(i * 3) % LOOKS.length], L(0, x, 0, z), (sens * PI) / 2, marche(T * 7 + i, 1), content, { droite: "ticket", eclatId: "x" }));
    }
    // un couple qui attend sur un banc en lisant le journal
  } else if (s === 2) {
    out.push(fig("banc1", LOOKS[3], L(1, -6.5, 0, -7.6), 0, { ...debout(T, 1), y: -0.42, jg: [-1.5, 0.02, 1.45], jd: [-1.5, 0.02, 1.45], bg: [-0.55, 0.06, -0.85], bd: [-1.2, 0.1, -0.5] }, content, { droite: "ticket", eclatId: "x" }));
    out.push(fig("banc2", LOOKS[4], L(1, -4.9, 0, -7.6), 0, { ...debout(T, 2), y: -0.42, jg: [-1.5, 0.02, 1.45], jd: [-1.5, 0.02, 1.45], bg: [-0.55, 0.06, -0.85], bd: [-0.55, 0.06, -0.85] }, F("mifermes", "plat", "droite")));
  } else if (s === 3 || s === 4) {
    // patients assis sur les chaises de la salle d'attente
    const sieges: Array<[number, number]> = [[0, 0], [2, 6], [4, 1], [7, 7]];
    for (const [k, l] of sieges) {
      const x = CHAISES_H[k];
      const pose: Pose = { ...debout(T, k), y: -0.36, jg: [-1.5, 0.02, 1.45], jd: [-1.5, 0.02, 1.45], bg: [-0.55, 0.06, -0.85], bd: [-0.55, 0.06, -0.85] };
      let face = F("mifermes", "plat", "droite");
      if (s === 3 && T >= e.cousins) face = F("rond", "haut", "o", [0.4, 0.6]);
      if (s === 4 && T >= e.noce0) face = F("joie", "haut", "grand_sourire");
      out.push(fig(`patient${k}`, LOOKS[l], L(2, x, 0, Z_CHAISES + 0.1), 0, pose, face, { droite: k === 4 ? "ticket" : "rien", eclatId: "x" }));
    }
    // la noce (S5) : six invités en file indienne entrent par la porte ouest et passent devant Bernard
    if (s === 4) {
      for (let i = 0; i < NOCE.length; i++) {
        const a = e.noce0 + 0.26 * i;
        if (T < a - 0.05) continue;
        const M = bouge(2, [E0([-11.6, -2.7], PI / 2), E(a, a + 1.25, [QH(i + 1)[0] + 0.6, -2.9], PI / 2), E(a + 1.25, a + 1.6, QH(i + 1), QRY)], T, 1.3, i);
        out.push(fig(`noce${i}`, NOCE[i], M.p, M.ry, M.v > 0.3 ? { ...M.pose, bd: TICKET_HAUT } : { ...debout(T, i), bd: [-2.4, -0.1, -0.4] }, F("joie", "haut", "grand_sourire"), { droite: "ticket", eclatId: "noce" }));
      }
    }
  } else if (s === 5) {
    // S6 : la file devant Bernard à la boulangerie (rangs 5 à 9 : la noce et un habitant)
    for (let i = 0; i < 5; i++) {
      const q = QB(5 + i);
      const lk = i < 4 ? NOCE[i] : LOOKS[0];
      let ry = QRY;
      let pose: Pose = { ...debout(T, i), bd: [-1.2, -0.1, -0.6] };
      let face = F("normal", "doux", "sourire");
      if (T >= e.montre6 + 0.04 * i) {
        ry = melA(QRY, -PI / 2 + 0.35, k01(T, e.montre6 + 0.04 * i, e.montre6 + 0.25 + 0.04 * i));
        pose = { ...debout(T, i), bd: pointe(T + i), bg: [-1.2, -0.1, -0.6] };
        face = F("rond", "haut", "o");
      }
      out.push(fig(`file${i}`, lk, L(0, q[0], 0, q[1]), ry, pose, face, { droite: "ticket", eclatId: "x" }));
    }
  } else if (s === 6) {
    for (let i = 8; i < NB_FOULE7; i++) {
      const f = foule7(d, T, i);
      if (!f) continue;
      const lk = i < 14 ? NOCE[i - 8] : LOOKS[(i - 14) % LOOKS.length];
      out.push(fig(`foule${i}`, lk, f.p, f.ry, f.v > 0.3 ? { ...f.pose, bd: TICKET_HAUT } : { ...debout(T, i), bd: [-1.2, -0.1, -0.6] }, F("joie", "doux", "sourire"), { droite: "ticket", eclatId: "x" }));
    }
  } else if (s === 7) {
    for (let i = 5; i < NB_SUIVEURS; i++) {
      const f = suiveur(d, T, i);
      if (!f) continue;
      const lk = i < 8 ? NOCE[i - 5] : LOOKS[i - 8];
      out.push(fig(`suiveur${i}`, lk, f.p, f.ry, { ...f.pose, bd: TICKET_HAUT }, F("joie", "haut", "grand_sourire"), { droite: "ticket", eclatId: "x" }));
    }
    // la file immense de la sortie (tournée vers l'arche)
    for (let i = 0; i < NB_SORTIE; i++) {
      const q = QS(i);
      const lk = LOOKS[(i * 5 + 2) % LOOKS.length];
      const reg = T >= e.arrivee8 + 0.2 * (i % 4) && i >= NB_SORTIE - 4;
      out.push(fig(`sortie${i}`, lk, L(0, q[0], 0, q[1] + 0.25 * Math.sin(i * 2.1)), PI / 2 + (reg ? -1.9 : 0.1 * Math.sin(i)), { ...debout(T, i * 0.7), tete: [0.2 * Math.sin(T * 0.8 + i), 0, 0], bd: i % 3 === 0 ? [-0.9, 0.1, -1.0] : [0.02, 0.06, -0.05] }, F(i % 2 ? "mifermes" : "normal", "plat", "droite"), { droite: i % 3 === 0 ? "papiers" : "rien" }));
    }
  }
  return out;
}

const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesE, T: number): Act[] {
  const cle = `${T.toFixed(4)}`;
  let l = memoA.get(cle);
  if (!l) {
    l = [bernard(d, T), dore(d, T), boulangere(d, T), agente(d, T), infirmiere(d, T), directrice(d, T), ...figurants(d, T)].filter((a): a is Act => !!a);
    if (memoA.size > 400) memoA.clear();
    memoA.set(cle, l);
  }
  return l;
}
export const acteur = (d: DonneesE, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;

// ------------------------------------------------------------------ LES BÊTES ET LES CHOSES (figurants-gags)
export type Bete = { p: V3; ry: number; ech?: number };
/** LE CHIEN au ticket (dans la gueule) : S2 il double Bernard ; S6 dans la file ; S7 dans la foule ; S8 il court. */
export function chien(d: DonneesE, T: number): (Bete & { assis: number; court: number; aboie: number; mouette: boolean; escargot: boolean }) | null {
  const e = d.e;
  const s = sceneA(e, T);
  const aboie = bosse(T, e.ouaf, e.ouaf + 0.18) + bosse(T, e.ouaf + 0.24, e.ouaf + 0.4);
  if (s === 1) {
    if (T < e.chien - 1.25) return null;
    const P = suivre([E0([-14, -6.0], PI / 2), E(e.chien - 1.2, e.double2 - 0.05, [QB(0)[0] - 0.4, -6.2], PI / 2), E(e.double2 - 0.05, e.double2 + 0.3, QB(0), QRY - 0.2)], T);
    return { p: L(0, P.p[0], 0, P.p[1]), ry: P.ry, assis: P.v > 0.3 ? 0 : k01(T, e.double2 + 0.3, e.double2 + 0.6), court: P.v > 0.3 ? 1 : 0, aboie, mouette: T >= e.pose2, escargot: false };
  }
  if (s === 5) {
    const q = QB(1);
    const ry = T >= e.montre6 ? melA(QRY, -PI / 2 + 0.4, k01(T, e.montre6, e.montre6 + 0.25)) : QRY;
    return { p: L(0, q[0], 0, q[1]), ry, assis: 1, court: 0, aboie: 0, mouette: true, escargot: false };
  }
  if (s === 6) {
    const f = foule7(d, T, 2);
    if (!f) return null;
    return { p: f.p, ry: f.ry, assis: f.v > 0.3 ? 0 : 1, court: f.v > 0.3 ? 1 : 0, aboie: 0, mouette: true, escargot: true };
  }
  if (s === 7) {
    const f = suiveur(d, T, 2);
    if (!f) return null;
    return { p: f.p, ry: f.ry, assis: 0, court: 1, aboie: 0, mouette: true, escargot: true };
  }
  return null;
}
/** LA MOUETTE au ticket (dans le bec) : arrive du ciel et se pose sur la tête du chien. */
export function mouette(d: DonneesE, T: number): (Bete & { vol: number; crie: number }) | null {
  const e = d.e;
  if (sceneA(e, T) !== 1 || T < e.mouette - 0.75) return null;
  const c = chien(d, T);
  if (!c) return null;
  const crie = bosse(T, e.cri2, e.cri2 + 0.3);
  if (T < e.pose2) {
    const u = k01(T, e.mouette - 0.75, e.pose2);
    const cible: V3 = [c.p[0], 1.25, c.p[2]];
    const de: V3 = L(0, -1.5, 10.5, -9.5);
    return { p: [mel(de[0], cible[0], u), mel(de[1], cible[1], u) + 1.2 * Math.sin(PI * u), mel(de[2], cible[2], u)], ry: viserA(de, cible), vol: 1, crie };
  }
  return { p: [c.p[0], 1.22, c.p[2]], ry: c.ry, vol: 0, crie };
}
/** LE BÉBÉ en poussette (qui roule toute seule), ticket doré accroché à la poignée ; la tétine qui saute. */
export function poussette(d: DonneesE, T: number): (Bete & { rit: number; babille: number; tetine: V3 | null; tetineVol: number }) | null {
  const e = d.e;
  const s = sceneA(e, T);
  let p: V3 | null = null;
  let ry = QRY;
  let tetine: V3 | null = null;
  let tetineVol = 0;
  const rit = s === 2 ? k01(T, e.rire3 - 0.1, e.rire3 + 0.1) : 0;
  const babille = s === 2 ? bosse(T, e.double3 + 0.3, e.double3 + 0.9) : 0;
  if (s === 2) {
    if (T < e.bebe - 1.0) return null;
    const P = suivre([E0([-13, -2.9], PI / 2), E(e.bebe - 0.95, e.double3 - 0.05, [QM(0)[0] - 0.5, -3.0], PI / 2), E(e.double3 - 0.05, e.double3 + 0.3, QM(0), PI / 2 - 0.2)], T);
    p = L(1, P.p[0], 0, P.p[1]);
    ry = P.ry;
    // la tétine saute de la bouche du bébé et se pose SUR LE COMPTOIR, devant lui (avec son propre petit ticket doré)
    if (T >= e.tetineSaut) {
      const tb = tetineBouche(p, ry);
      const dest = L(1, GUICHET_M.p[0] - 0.1, GUICHET_M.s[1] + 0.08, GUICHET_M.p[2] + 0.5);
      const u = k01(T, e.tetineSaut, e.tetinePose);
      tetine = [mel(tb[0], dest[0], u), mel(tb[1], dest[1], u) + 0.9 * Math.sin(PI * u), mel(tb[2], dest[2], u)];
      tetineVol = 1 - u;
    }
  } else if (s === 5) {
    const q = QB(2);
    p = L(0, q[0], 0, q[1]);
    if (T >= e.montre6) ry = melA(QRY, -PI / 2 + 0.3, k01(T, e.montre6, e.montre6 + 0.25));
  } else if (s === 6) {
    const f = foule7(d, T, 3);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
  } else if (s === 7) {
    const f = suiveur(d, T, 3);
    if (!f) return null;
    p = f.p;
    ry = f.ry;
  }
  if (!p) return null;
  return { p, ry, rit, babille, tetine, tetineVol };
}
/** Bouche du bébé (monde) dans sa poussette. */
export function tetineBouche(p: V3, ry: number): V3 {
  const M = tr(null, p, [0, ry, 0]);
  return pt(M, [0, 1.42, 0.62]);
}
/** LES PIGEONS : Monsieur Pigeon (ticket au bec) et ses quarante cousins. */
export type Pigeon = { p: V3; ry: number; vol: number; ticket: boolean; ech: number };
export function pigeons(d: DonneesE, T: number): Pigeon[] {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Pigeon[] = [];
  if (s === 3) {
    // Monsieur Pigeon : sur sa chaise, se lève, montre son ticket, descend et traverse devant Bernard jusqu'au CABINET 1
    const chaise: [number, number] = [CHAISES_H[6], Z_CHAISES + 0.1];
    const sol: [number, number] = [CHAISES_H[6] + 0.4, -2.9];
    let p: V3 = L(2, chaise[0], 0.53, chaise[1]);
    let ry = 0;
    let vol = 0;
    let vu = true;
    if (T >= e.hop4) {
      const P = suivre([E0(sol, PI / 2), E(e.hop4 + 0.3, e.hop4 + 1.6, [PORTE_H.x - 1.2, -3.6], PI / 2), E(e.hop4 + 1.6, e.hop4 + 2.0, [PORTE_H.x + 0.6, PORTE_H.z], PI / 2)], T);
      const u = k01(T, e.hop4, e.hop4 + 0.3);
      const q = mel2(chaise, P.p, u);
      p = L(2, q[0], (1 - u) * 0.53 + 0.5 * Math.sin(PI * u) + 0.08 * Math.abs(Math.sin(T * 14)), q[1]);
      ry = P.ry;
      vol = u > 0 && u < 1 ? 1 : 0;
      if (T > e.hop4 + 2.0) vu = false;
    } else if (T >= e.pigeon) {
      p = L(2, chaise[0], 0.53 + 0.06 * Math.abs(Math.sin(T * 9)), chaise[1]);
      ry = melA(0, 0.6, k01(T, e.pigeon, e.pigeon + 0.3));
    }
    if (vu) out.push({ p, ry, vol, ticket: true, ech: 1.6 });
    // les quarante cousins : par la fenêtre ouest, au-dessus de Bernard, jusqu'au cabinet
    if (T >= e.nuee) {
      const de = L(2, FENETRE_H.x + 0.3, FENETRE_H.y, FENETRE_H.z);
      const a = L(2, PORTE_H.x - 0.3, 2.0, PORTE_H.z);
      for (let i = 0; i < 40; i++) {
        const t0 = e.nuee + 0.035 * i;
        const u = (T - t0) / 1.25;
        if (u < 0 || u > 1) continue;
        const r1 = alea(i * 3.1) - 0.5;
        const r2 = alea(i * 7.3) - 0.5;
        const pp: V3 = [mel(de[0], a[0], u) + r1 * 1.2, mel(de[1], a[1], u) + 1.4 * Math.sin(PI * u) + r2 * 1.6, mel(de[2], a[2], u) + r1 * 3.2 * Math.sin(PI * u) + r2 * 1.2];
        out.push({ p: pp, ry: viserA(de, a), vol: 1, ticket: i % 4 === 0, ech: 1.0 });
      }
    }
  } else if (s === 5) {
    // dans la file de la boulangerie (rang 3) : Monsieur Pigeon et six cousins
    const q = QB(3);
    for (let i = 0; i < 7; i++) {
      const dx = i === 0 ? 0 : (alea(i) - 0.5) * 1.2;
      const dz = i === 0 ? 0.2 : (alea(i + 5) - 0.5) * 1.0;
      let ry = QRY + (alea(i * 2) - 0.5) * 0.8;
      if (T >= e.montre6) ry = melA(ry, -PI / 2, k01(T, e.montre6, e.montre6 + 0.2));
      out.push({ p: L(0, q[0] + dx, 0.03 * Math.abs(Math.sin(T * 8 + i)), q[1] + dz), ry, vol: 0, ticket: i === 0, ech: i === 0 ? 1.6 : 1.1 });
    }
  } else if (s === 6) {
    const f = foule7(d, T, 6);
    if (f) for (let i = 0; i < 6; i++) out.push({ p: [f.p[0] + (alea(i) - 0.5) * 1.1, 0, f.p[2] + (alea(i + 3) - 0.5) * 0.9], ry: f.ry, vol: 0, ticket: i === 0, ech: i === 0 ? 1.6 : 1.1 });
  } else if (s === 7) {
    // la nuée suit Bernard dans les airs
    const b = bernard(d, T);
    for (let i = 0; i < 14; i++) {
      const dx = -4 - 2.2 * (i % 5) - 0.6 * alea(i);
      out.push({ p: [b.p[0] + dx + Math.min(30, Math.max(0, (T - e.arrivee8) * 9)), 5.0 + 1.4 * Math.floor(i / 5) + 0.4 * Math.sin(T * 6 + i), b.p[2] + (alea(i + 9) - 0.5) * 3], ry: PI / 2, vol: 1, ticket: i % 5 === 0, ech: 1.1 });
    }
  }
  return out;
}
/** Plumes qui retombent sur Bernard après la nuée (S4). */
export function plumes(d: DonneesE, T: number): Array<{ p: V3; r: number }> {
  const e = d.e;
  if (sceneA(e, T) !== 3 || T < e.nuee + 0.6) return [];
  const b = bernard(d, T);
  const out: Array<{ p: V3; r: number }> = [];
  for (let i = 0; i < 16; i++) {
    const u = T - e.nuee - 0.6 - alea(i) * 0.5;
    if (u < 0) continue;
    const y = 5.2 - 0.9 * u;
    if (y < 0.1) continue;
    out.push({ p: [b.p[0] + (alea(i + 2) - 0.5) * 3 + 0.3 * Math.sin(u * 3 + i), y, b.p[2] + (alea(i + 7) - 0.5) * 2.4], r: u * 2 + i });
  }
  return out;
}
/** L'ESCARGOT prioritaire (ticket doré planté sur sa coquille comme un drapeau) ; il s'endort en plein milieu (Zzz). */
export function escargot(d: DonneesE, T: number): (Bete & { dort: number; antennes: number }) | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 4) {
    const u = borne((T - e.allez) / (e.fin - e.allez));
    const x = mel(9.1, 9.5, u);
    const dort = k01(T, e.dort0, e.dort0 + 0.3) * (1 - k01(T, e.dort1, e.dort1 + 0.2));
    return { p: L(2, x, 0, -4.2), ry: PI / 2 - 0.15, ech: 1.9, dort, antennes: 1 - dort };
  }
  if (s === 5) {
    const q = QB(4);
    return { p: L(0, q[0] + 0.1 * borne((T - e.trois) / 6), 0, q[1] + 0.3), ry: QRY, ech: 1.6, dort: 0, antennes: 1 };
  }
  if (s === 6) {
    const f = foule7(d, T, 7);
    if (!f) return null;
    return { p: f.p, ry: f.ry, ech: 1.6, dort: 0, antennes: 1 };
  }
  return null;
}
/** Le GUICHET HUMAIN (S7) : fermeture 0..1 (comptoir qui monte, cloisons qui glissent, toit qui descend), panneau allumé 0..1. */
export function guichetH(d: DonneesE, T: number): { k: number; lum: number } {
  const e = d.e;
  const s = sceneA(e, T);
  if (s !== 6 || T < e.ferme7 - 0.02) return { k: 0, lum: 0 };
  const k = k01(T, e.ferme7, e.ferme7 + 0.55);
  const u = T - e.allume7;
  const lum = u < 0 ? 0 : u < 0.35 ? (Math.floor(u * 20) % 2 ? 1 : 0.25) : 1;
  return { k, lum };
}
/** Aiguilles des horloges : [heures, minutes] (rad) ; elles s'emballent quand le temps « file » (S5 hôpital, S6 rue). */
export function horloge(d: DonneesE, T: number, lieu: number): [number, number] {
  const e = d.e;
  let m = T * 0.02;
  if (lieu === 2) m += Math.max(0, Math.min(T, e.cuts.scene[5]) - e.allez) * 9;
  if (lieu === 0) m += Math.max(0, Math.min(T, e.jattends + 0.4) - e.trois) * 18;
  return [m / 12, m];
}
/** Écran « N° APPELÉ » : numéro affiché. Hôpital : « 41 » puis « PIGEON » ; sortie : 12 puis 13. */
export function ecranNum(d: DonneesE, T: number, lieu: number): string {
  const e = d.e;
  if (lieu === 2) return T >= e.appel4 ? "PIGEON" : "41";
  return T >= e.suivant8 ? "13" : "12";
}
/** Confettis (la noce S5, « Félicitations » S7) : [position, couleur, rotation]. */
export function confettis(d: DonneesE, T: number): Array<{ p: V3; c: string; r: number }> {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Array<{ p: V3; c: string; r: number }> = [];
  const cols = ["#FF4A8A", "#FFD21A", "#3AC8FF", "#7AE84A", "#FFFFFF", "#B07AE0"];
  const pluie = (t0: number, c: V3, n: number, R: number) => {
    const u = T - t0;
    if (u < 0 || u > 3.2) return;
    for (let i = 0; i < n; i++) {
      const a = alea(i * 1.7) * 2 * PI;
      const r = R * Math.sqrt(alea(i * 4.3));
      const y = c[1] + 2.2 * Math.min(1, u * 3) * (0.6 + alea(i) * 0.6) - 1.1 * u * u * (0.3 + 0.4 * alea(i + 3));
      if (y < 0.05) continue;
      out.push({ p: [c[0] + Math.cos(a) * r * Math.min(1, u * 2.5), y, c[2] + Math.sin(a) * r * Math.min(1, u * 2.5)], c: cols[i % cols.length], r: u * 7 + i });
    }
  };
  if (s === 4) pluie(e.noce0 + 0.2, L(2, QH(3)[0], 3.0, -3.6), 70, 3.5);
  if (s === 6) pluie(e.felic + 0.05, L(3, 1.0, 3.6, -4.6), 90, 3.2);
  return out;
}
/** Le ticket N° 9000 qui sort du distributeur de la sortie (0..1). */
export function ticket9000(d: DonneesE, T: number): number {
  const e = d.e;
  if (sceneA(e, T) !== 7) return 0;
  return T < e.imprime8 || T >= e.imprime8 + 0.45 ? 0 : k01(T, e.imprime8, e.imprime8 + 0.4);
}
/** Le tampon officiel (S7) : marque sur le comptoir. */
export const tamponPose = (d: DonneesE, T: number) => sceneA(d.e, T) === 6 && T >= d.e.tampon7;
/** Petit nuage de poussière à chaque glissade (doublé) : [position, taille, opacité]. */
export function poussieres(d: DonneesE, T: number): Array<{ p: V3; r: number; o: number }> {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Array<{ p: V3; r: number; o: number }> = [];
  const nuage = (t0: number, c: V3) => {
    const u = T - t0;
    if (u < 0 || u > 0.8) return;
    for (let i = 0; i < 5; i++) out.push({ p: [c[0] - 0.4 - u * (0.8 + i * 0.3), 0.25 + 0.3 * u + 0.1 * i, c[2] + (i - 2) * 0.25], r: 0.25 + 0.5 * u, o: 0.55 * (1 - u / 0.8) });
  };
  if (s === 0) nuage(e.double1 - 0.1, L(0, QB(0)[0], 0, -6.6));
  if (s === 1) nuage(e.double2 - 0.1, L(0, QB(0)[0], 0, -6.6));
  if (s === 2) nuage(e.double3 - 0.1, L(1, QM(0)[0], 0, -3.6));
  if (s === 4) nuage(e.double5 - 0.1, L(2, QH(0)[0], 0, -3.6));
  return out;
}
/** Instants des « doublés » (whoosh) : pour le son. */
export const instantsDoubles = (e: Ev) => [e.double1, e.double2, e.double3, e.double4, e.double5];
void G;
void DISTRIB_S;
void GUICHET_C;
