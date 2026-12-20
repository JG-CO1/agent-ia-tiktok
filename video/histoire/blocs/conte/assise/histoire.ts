/**
 * « Dans cette ville, tout le monde a le permis de s'asseoir… sauf moi » (humour, lot 31 C ; voix : lucien, inspectrice, mamie, passant)
 * — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début du mot k de la scène (minutage) ; les coupes de plan sont au minutage
 * − 0,06 s. Aucun temps absolu écrit en dur (seules les durées internes des gestes sont en secondes).
 *
 * Gag récurrent : à chaque « ASSISE NON CONFORME ! », l'inspectrice dégaine son ÉNORME TAMPON (à la ceinture comme un pistolet), le lève
 * et l'abat (« KA-CHONK », éclair rouge, étoile d'impact) : sur le banc (S1), sur la feuille du pupitre (S2-3), sur le parquet à côté
 * du nez de Lucien (S4), sur le tabouret revenu tout seul debout (S5), sur le FRONT de Lucien (S7)… et sur sa PROPRE contravention (S8).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { BANC, BENNE, CANAPE, CERCLE, CHAISE_T, CHIEN, ESTRADE, INVISIBLE, L, NB_CHAISES_T, PIGEON, PREF, PUPITRE, SIEGE_BANC, SOL_LUCIEN, TABOURET } from "./monde";
import { G, PI, alea, borne, centreTete, debout, k01, lisse, marche, mel, pt, squelette, sursaut, tr, type Mb, type Pose, type V3 } from "./poses";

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
/** Champ (degrés) réservé à la caméra de la MINIATURE : quand la caméra a exactement ce champ, le monde pose la scène de la miniature. */
export const FOV_MINI = 31.25;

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
export const bosse = (T: number, a: number, b: number) => (T < a || T > b ? 0 : Math.sin((PI * (T - a)) / (b - a)));

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, fin: number) {
  const T = (s: number, k: number) => t(d, s, k);
  const C = (s: number, k: number) => T(s, k) - AVANCE;
  const e = {
    // S1 — le banc
    trois: T(0, 0),
    pieds: T(0, 5),
    fument: T(0, 6),
    enfin: T(0, 8),
    banc: T(0, 10),
    juste: T(0, 12),
    minutes: T(0, 14),
    halte: T(0, 15),
    permis1: T(0, 17),
    leperm: T(0, 21),
    quoi: T(0, 24),
    assise1: T(0, 26),
    conforme1: T(0, 28),
    // S2 — sauf moi
    mais: T(1, 0),
    assis2: T(1, 5),
    monsieur: T(1, 8),
    dame: T(1, 10),
    chien: T(1, 13),
    canape: T(1, 15),
    catcanape: T(1, 17),
    vieux: T(1, 19),
    ils: T(1, 20),
    permis2: T(1, 24),
    pasVous: T(1, 25),
    epreuves: T(1, 27),
    guichet: T(1, 28),
    // S3 — la chaise invisible
    ep1: T(2, 0),
    chaise3: T(2, 5),
    une: T(2, 7),
    minute: T(2, 8),
    mes3: T(2, 9),
    genoux: T(2, 10),
    font: T(2, 11),
    morse: T(2, 13),
    finMorse: tf(d, 2, 13),
    assise3: T(2, 15),
    conforme3: T(2, 17),
    // S4 — les mamies
    ep2: T(3, 0),
    chaises4: T(3, 4),
    club: T(3, 8),
    mamies: T(3, 10),
    pousse: T(3, 11),
    grand: T(3, 13),
    quatre: T(3, 15),
    ceinture: T(3, 17),
    elle: T(3, 20),
    prise: T(3, 24),
    catch: T(3, 26),
    assise4: T(3, 28),
    conforme4: T(3, 30),
    // S5 — le tabouret
    ep3: T(4, 0),
    tabouret: T(4, 5),
    patte: T(4, 8),
    recitant: T(4, 10),
    envers: T(4, 13),
    lz: T(4, 14),
    ly: T(4, 15),
    lx: T(4, 16),
    euh: T(4, 17),
    lw: T(4, 18),
    aie: T(4, 19),
    assise5: T(4, 21),
    conforme5: T(4, 23),
    // S6 — il craque
    suffit: T(5, 0),
    moi6: T(5, 7),
    alors: T(5, 9),
    personne: T(5, 14),
    chaises6: T(5, 16),
    tabourets: T(5, 17),
    fauteuils: T(5, 18),
    poufs: T(5, 19),
    benne: T(5, 23),
    voila: T(5, 25),
    massois: T(5, 27),
    terre: T(5, 29),
    pasde2: T(5, 30),
    permis6: T(5, 35),
    // S7 — l'amende
    station: T(6, 0),
    amende: T(6, 5),
    troisj: T(6, 7),
    debout7: T(6, 9),
    sur: T(6, 11),
    trottoir: T(6, 13),
    assise7: T(6, 15),
    conforme7: T(6, 17),
    // S8 — onze ans
    etvous: T(7, 0),
    quand: T(7, 7),
    finQuand: tf(d, 7, 8),
    jamais: T(7, 9),
    onze: T(7, 10),
    permis8: T(7, 15),
    tenez: T(7, 16),
    derniere: T(7, 18),
    chaise8: T(7, 19),
    ville8: T(7, 22),
    aaah: T(7, 23),
    oh: T(7, 24),
    non8: T(7, 25),
    assise8: T(7, 26),
    conforme8: T(7, 28),
    madame: T(7, 30),
    verbaliser: T(7, 35),
    ettoi: T(7, 37),
    permisF: T(7, 43),
  };
  const cuts = { scene: Array.from({ length: 8 }, (_, s) => C(s, 0) - 0.005) };
  return {
    ...e,
    cuts,
    fin,
    /** S1 : Lucien commence à s'asseoir sur le banc ; l'inspectrice surgit (sifflet) ; il bondit quand le tampon descend */
    approche1: e.enfin + 0.15,
    descend1: e.juste - 0.05,
    surgit1: e.halte - 0.55,
    sifflet1: e.halte - 0.08,
    bondit1: e.conforme1 - 0.45,
    /** les coups de tampon (KA-CHONK) : banc, pupitre, parquet, tabouret, front, sa propre contravention */
    coup1: e.conforme1 + 0.04,
    coup3: e.conforme3 + 0.04,
    coup4: e.conforme4 + 0.04,
    coup5: e.conforme5 + 0.04,
    coup7: e.conforme7 + 0.04,
    coup8: e.conforme8 + 0.04,
    /** S2 : chaque carte rose brandie (petit éclat) */
    carteM: e.monsieur + 0.1,
    carteD: e.dame + 0.1,
    carteC: e.chien + 0.05,
    carteP: e.canape + 0.05,
    /** S3 : le chronomètre démarre ; les genoux tremblent de plus en plus ; il s'écroule */
    chrono3: e.minute + 0.1,
    ecroule3: e.morse + 0.55,
    /** S4 : le manège (musique), l'arrêt net, la ruée, la PRISE (il vole), l'atterrissage (cloche de ring) */
    manege4: e.chaises4 - 0.3,
    stop4: e.pousse - 0.4,
    saisit4: e.pousse + 0.05,
    vole4: e.grand - 0.05,
    atterrit4: e.grand + 0.55,
    /** S5 : il monte sur l'estrade, s'assoit sur le tabouret, vacille, tombe (AÏE) ; le tabouret se relève tout seul */
    monte5: e.tabouret - 0.6,
    assis5: e.patte + 0.15,
    tombe5: e.aie - 0.3,
    sol5: e.aie + 0.05,
    releve5: e.aie + 0.35,
    /** S6 : il sort de la préfecture ; il arrache et jette les meubles ; l'avalanche ; il s'assoit par terre */
    sort6: e.suffit - 0.3,
    jets6: [e.chaises6 - 0.05, e.chaises6 + 0.3, e.tabourets - 0.05, e.tabourets + 0.28, e.fauteuils, e.poufs - 0.05, e.poufs + 0.25],
    avalanche6: e.benne - 0.35,
    pose6: e.voila + 0.2,
    /** S7 : l'inspectrice arrive ; la contravention sort du boîtier et se déroule ; elle la lui colle sur les genoux */
    arrive7: e.station - 0.45,
    deroule7: e.amende + 0.05,
    colle7: e.debout7 + 0.35,
    /** S8 : le roulement de tambour (avant « Jamais ») ; Lucien sort la DERNIÈRE CHAISE de la benne ; elle s'assoit ; le tampon part tout seul */
    roul8: e.finQuand + 0.05,
    fouille8: e.tenez - 0.1,
    sortChaise8: e.derniere,
    poseChaise8: e.ville8 + 0.1,
    assoit8: e.ville8 + 0.55,
    spit8: e.oh + 0.15,
    leve8: e.non8 + 0.2,
    sting8: e.conforme8 + 0.55,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}
/** Lieu de chaque scène : 0 la place, 1 la préfecture (salle des épreuves). */
export const LIEU_S = [0, 0, 1, 1, 1, 0, 0, 0];
export const lieuA = (e: Ev, T: number) => LIEU_S[sceneA(e, T)];
/** Les coups de tampon : instant et cible. */
export type Coup = { t: number; cible: "banc" | "pupitre" | "parquet" | "tabouret" | "front" | "pv" };
export function coups(e: Ev): Coup[] {
  return [
    { t: e.coup1, cible: "banc" },
    { t: e.coup3, cible: "pupitre" },
    { t: e.coup4, cible: "parquet" },
    { t: e.coup5, cible: "tabouret" },
    { t: e.coup7, cible: "front" },
    { t: e.coup8, cible: "pv" },
  ];
}
/** Force de l'impact du dernier coup (1 à l'instant du coup, s'éteint en ≈ 0,3 s). */
export function impact(e: Ev, T: number): { k: number; c: Coup | null } {
  let best = 0;
  let c: Coup | null = null;
  for (const x of coups(e)) {
    const u = T - x.t;
    if (u >= 0 && u < 0.6) {
      const k = Math.exp(-u / 0.12);
      if (k > best) {
        best = k;
        c = x;
      }
    }
  }
  return { k: best, c };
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
      if (/!/.test(w.texte) || /^[A-ZÉÈÊÀÏ]{2,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "spirale" | "exorbite";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste" | "extase";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "lucien" | "inspectrice" | "mamie" | "passant" | "fig";
export type Tient = "rien" | "carte" | "tampon" | "boitier" | "pv" | "chaise" | "tabouret" | "fauteuil" | "pouf" | "journal" | "tasse";
/** Apparence d'un figurant. coiffure : 0 courts, 1 longs, 2 chignon, 3 chapeau de paille, 4 casquette, 5 chauve. */
export type Look = { haut: string; bas: string; chauss: string; peau: string; cheveux: string; coiffure: number; acc: string; cils: boolean; jupe?: boolean; lunettes?: boolean; moustache?: boolean };
export const LOOKS: Look[] = [
  { haut: "#FF6A4A", bas: "#2E3A59", chauss: "#3A2A20", peau: "#F1C9A5", cheveux: "#3A2416", coiffure: 3, acc: "#F2D27A", cils: false, moustache: true },
  { haut: "#3FC8E8", bas: "#F2F2F2", chauss: "#F4F4F4", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 1, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#7BD67A", bas: "#3B3B46", chauss: "#5A3A22", peau: "#8E5A3A", cheveux: "#121010", coiffure: 4, acc: "#F2C230", cils: false },
  { haut: "#C07AE8", bas: "#2A2A34", chauss: "#E8E8E8", peau: "#F4D2B4", cheveux: "#D8B060", coiffure: 2, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#FFD23A", bas: "#5A6E8A", chauss: "#2A2A2A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 5, acc: "#2D6FD0", cils: false, lunettes: true },
  { haut: "#2FB59A", bas: "#E4D6B0", chauss: "#7A3A2A", peau: "#F0C8A8", cheveux: "#9A9AA2", coiffure: 3, acc: "#E85A8A", cils: true, jupe: true },
  { haut: "#F27AA8", bas: "#3A4A6A", chauss: "#F2F2F2", peau: "#B97A52", cheveux: "#241612", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#5A7AE8", bas: "#C8B28A", chauss: "#3A2A1A", peau: "#EDC2A0", cheveux: "#C26A2A", coiffure: 1, acc: "#FFFFFF", cils: true, jupe: true },
];
/** Le monsieur et la dame de la terrasse (S2). */
export const MONSIEUR: Look = LOOKS[0];
export const DAME: Look = LOOKS[3];
/** Les survêtements fluo du CLUB DES MAMIES (0 = la cheffe). */
export const MAMIES = ["#FF3FA8", "#3AE84A", "#9A4AFF", "#FF8A1A"];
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
  /** Lucien : casquette de travers (0..1), TAMPON sur le front, sac sur le dos */
  travers?: number;
  front?: boolean;
  /** l'inspectrice : tampon à la ceinture (étui) ; plaque « 11 ANS DEBOUT » visible ; tampon levé TOUT SEUL (S8) */
  etui?: boolean;
  plaque?: boolean;
  /** le tampon suit l'axe de l'avant-bras (coup au FRONT) ; sinon il pend droit, caoutchouc vers le sol */
  tamponAxe?: boolean;
  /** échelle du tampon tenu (miniature : plus gros) */
  tamponEch?: number;
  /** mamie : n° de survêtement */
  n?: number;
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
const E = (a: number, b: number, q: [number, number] | V3, ry: number): Etape => ({ a, b, x: q[0], z: q.length === 3 ? q[2] : q[1], ry });
const E0 = (q: [number, number] | V3, ry: number): Etape => E(-1e9, -1e9, q, ry);
/** Mouvement d'une étape + pose de marche, dans le lieu `lieu`. */
function bouge(lieu: number, l: Etape[], T: number, amp = 1, g = 0): { p: V3; ry: number; pose: Pose; v: number } {
  const P = suivre(l, T);
  const marcheP = P.v > 0.3 ? marche(P.dist * 3.3, Math.min(1.8, amp * (0.8 + P.v * 0.1))) : null;
  return { p: L(lieu, P.p[0], 0, P.p[1]), ry: P.ry, pose: marcheP ?? debout(T, g), v: P.v };
}

// ------------------------------------------------------------------ Poses utilitaires
const auCiel = (T: number, a = 0.25): { bg: Mb; bd: Mb } => ({ bg: [-2.75 + Math.sin(T * 26) * a, 0.55, -0.3], bd: [-2.75 - Math.sin(T * 26) * a, 0.55, -0.3] });
const agite = (T: number): { bg: Mb; bd: Mb } => ({ bg: [-0.9 + 0.7 * Math.sin(T * 21), 0.7, -0.4], bd: [-0.9 - 0.7 * Math.sin(T * 21), 0.7, -0.4] });
const pointe = (T: number): Mb => [-1.5 + 0.05 * Math.sin(T * 9), -0.05, -0.05];
const croise = (): { bg: Mb; bd: Mb } => ({ bg: G.croise(), bd: G.croise() });
const CARTE_HAUT: Mb = [-2.3, -0.15, -0.6];
/** Assis sur une assise (haut du siège ≈ 0,38 au-dessus des pieds), mains sur les cuisses. */
export const Y_ASSIS = -0.36;
export function assisP(T: number, g = 0, dy = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.015;
  return { y: Y_ASSIS + dy, torse: 0.03, tete: [0, 0, 0], jg: [-1.5, 0.04, 1.45], jd: [-1.5, 0.04, 1.45], bg: [-0.55 + r, 0.06, -0.85], bd: [-0.55 - r, 0.06, -0.85] };
}
/** Assis PAR TERRE : jambes tendues devant (`tailleur` : en tailleur). */
export function parTerre(T: number, tailleur = false, g = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.015;
  if (tailleur) return { y: -0.74, torse: 0.0, tete: [0, 0, 0], jg: [-1.35, 0.62, 2.35], jd: [-1.35, 0.62, 2.35], bg: [-0.6 + r, 0.2, -0.9], bd: [-0.6 - r, 0.2, -0.9] };
  return { y: -0.74, torse: -0.12, tete: [0, 0, 0], jg: [-1.52, 0.12, 0.05], jd: [-1.52, 0.12, 0.05], bg: [0.35 + r, 0.35, -0.2], bd: [0.35 - r, 0.35, -0.2] };
}
/** Couché sur le dos, jambes en l'air (renvoie aussi la bascule et la hauteur à ajouter aux pieds). */
export function couche(T: number, gigote = 1): { pose: Pose; rx: number; dy: number } {
  const g = gigote * Math.sin(T * 17);
  return { rx: -1.5, dy: 0.34, pose: { y: 0, torse: 0, tete: [0, 0.25, 0], jg: [-1.45 + 0.25 * g, 0.2, 0.25], jd: [-1.45 - 0.25 * g, 0.2, 0.25], bg: [-0.2, 1.2 + 0.15 * g, -0.3], bd: [-0.2, 1.2 - 0.15 * g, -0.3] } };
}
/** Le geste du TAMPON (bras droit) : dégainé à `a`, levé, abattu à `tc` (cible basse, moyenne ou au front), puis relevé. */
/** Pose du bras droit et du torse à l'instant du coup, selon la surface frappée (le tampon pend droit sous la main, sauf « front »). */
const FRAPPE = {
  banc: { bras: -0.9, torse: 0.3 },
  pupitre: { bras: -1.5, torse: 0.05 },
  sol: { bras: -1.0, torse: 0.75 },
  front: { bras: -1.38, torse: 0.06 },
  genoux: { bras: -0.95, torse: 0 },
};
type Frappe = keyof typeof FRAPPE;
function geste(T: number, a: number, tc: number, cible: Frappe): { bd: Mb; torse: number; k: number } | null {
  if (T < a - 0.02 || T > tc + 0.75) return null;
  const leve: [number, number, number] = [-2.95, -0.2, -0.35];
  const etui: [number, number, number] = [0.2, 0.45, -1.3];
  const tape: [number, number, number] = cible === "genoux" ? [FRAPPE.genoux.bras, 0.06, -0.85] : [FRAPPE[cible].bras, -0.12, cible === "front" ? -0.08 : -0.15];
  const pench = FRAPPE[cible].torse;
  // dégainer (0,25 s) → lever (0,2 s) → tenir (vibre) → abattre (0,1 s) → rester posé (0,25 s) → relever
  if (T < a + 0.25) {
    const k = k01(T, a, a + 0.25);
    return { bd: [mel(etui[0], -1.2, k), mel(etui[1], 0.1, k), mel(etui[2], -0.6, k)], torse: 0, k: 0 };
  }
  const up = tc - 0.11;
  if (T < up) {
    const k = k01(T, a + 0.25, a + 0.45);
    const v = 0.05 * Math.sin(T * 40) * k;
    return { bd: [mel(-1.2, leve[0], k) + v, mel(0.1, leve[1], k), mel(-0.6, leve[2], k)], torse: -0.06 * k, k: 0 };
  }
  if (T < tc) {
    const k = k01(T, up, tc);
    return { bd: [mel(leve[0], tape[0], k), mel(leve[1], tape[1], k), mel(leve[2], tape[2], k)], torse: mel(-0.06, pench, k), k };
  }
  if (T < tc + 0.28) return { bd: tape, torse: pench, k: 1 };
  const k = k01(T, tc + 0.28, tc + 0.6);
  return { bd: [mel(tape[0], -1.1, k), mel(tape[1], 0.05, k), mel(tape[2], -0.7, k)], torse: mel(pench, 0, k), k: 0 };
}

// ------------------------------------------------------------------ LUCIEN
const QRY0 = 0;
/** Instant où le marchand de chaises… (aucun) — Lucien, image par image. */
export function lucien(d: DonneesE, T: number): Act {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "lucien", T);
  const lieu = LIEU_S[s];
  let p: V3 = L(lieu, 0, 0, 0);
  let ry = QRY0;
  let rx = 0;
  let pose: Pose = debout(T, 0.3);
  let face = F("normal", "plat", "droite");
  let droite: Tient = "rien";
  let travers = s >= 2 ? 0.5 : 0;
  if (s >= 5) travers = 1;
  const front = s >= 7 || (s === 6 && T >= e.coup7);
  const sueur = s >= 2;
  if (s === 0) {
    // ---- S1 : épuisé, pieds qui fument ; il voit le banc, s'y laisse tomber… l'inspectrice le fige à mi-hauteur
    const depart: [number, number] = [-13.5, -0.6];
    const M = bouge(0, [E0(depart, PI / 2), E(0, e.enfin - 0.1, [-4.2, -1.9], PI / 2 - 0.3), E(e.approche1, e.descend1 - 0.05, [SIEGE_BANC[0], SIEGE_BANC[2] + 0.25], 0)], T, 0.8);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, torse: 0.14, tete: [0.15 * Math.sin(T * 3), 0.25, 0], bg: [0.15 + 0.2 * Math.sin(T * 4), 0.1, 0], bd: [0.15 - 0.2 * Math.sin(T * 4), 0.1, 0] } : { ...debout(T), torse: 0.25 };
    face = F("mifermes", "inquiet", ouv ? "dents" : "tremble", [0, -0.3], { sueur: true });
    if (T >= e.enfin - 0.1) {
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { sueur: true });
      if (M.v > 0.3) pose = { ...M.pose, torse: 0.15, bg: [-2.2, 0.3, -0.3], bd: [-2.2, 0.3, -0.3] };
    }
    if (T >= e.descend1 - 0.05) {
      // il descend… lentement, les bras devant, les yeux mi-clos de bonheur
      const k = k01(T, e.descend1, e.halte - 0.1);
      p = L(0, SIEGE_BANC[0], 0, SIEGE_BANC[2] + 0.25 * (1 - k));
      ry = 0;
      pose = { y: mel(0, Y_ASSIS + 0.18, k), torse: mel(0.1, 0.3, k), tete: [0, 0, 0], jg: [-1.3 * k, 0.06, 1.25 * k], jd: [-1.3 * k, 0.06, 1.25 * k], bg: [-1.1 * k, 0.25, -0.3], bd: [-1.1 * k, 0.25, -0.3] };
      face = F("mifermes", "doux", ouv ? "dents" : "sourire", [0, 0], { sueur: true });
    }
    if (T >= e.halte - 0.1) {
      // FIGÉ à 5 cm du banc
      const v = sursaut(T, e.halte - 0.05, 30, 0.12) * 0.05;
      pose = { y: Y_ASSIS + 0.18 + v, torse: 0.18, tete: [0.2, 0, 0], jg: [-1.3, 0.06, 1.25], jd: [-1.3, 0.06, 1.25], bg: [-1.6, 0.4, -0.5], bd: [-1.6, 0.4, -0.5] };
      face = F("grand", "haut", ouv ? "beant" : "o", [0.6, 0], { sueur: true });
      ry = melA(0, 0.25, k01(T, e.halte, e.halte + 0.2));
    }
    if (T >= e.leperm - 0.05) face = F("points", "un_haut", ouv ? "o" : "droite", [0.6, 0], { sueur: true });
    if (T >= e.bondit1) {
      // il bondit hors du banc (le tampon tombe là où étaient ses fesses)
      const k = k01(T, e.bondit1, e.bondit1 + 0.25);
      const h = bosse(T, e.bondit1, e.bondit1 + 0.45) * 0.8;
      p = L(0, mel(SIEGE_BANC[0], -1.6, k), h, mel(SIEGE_BANC[2], -2.6, k));
      ry = melA(0.25, 0.3, k);
      pose = { ...debout(T), y: 0, ...auCiel(T, 0.3), jg: [-0.5 * (h > 0.05 ? 1 : 0), 0, 0.8 * (h > 0.05 ? 1 : 0)], jd: [0.2, 0, 0.5 * (h > 0.05 ? 1 : 0)] };
      face = F("exorbite", "haut", "beant", [0.4, -0.3], { sueur: true });
    }
    if (T >= e.coup1 + 0.3) {
      pose = { ...debout(T), bg: [-0.8, 0.5, -1.3], bd: [-0.8, 0.5, -1.3] };
      face = F("rond", "inquiet", "tremble", [0.5, -0.4], { sueur: true });
    }
  } else if (s === 1) {
    // ---- S2 : tout le monde est assis — sauf lui
    const M = bouge(0, [E0([-1.6, -2.6], 0.3), E(e.mais + 0.1, e.mais + 1.0, [-1.2, -1.6], -0.3), E(e.canape - 0.6, e.canape + 0.2, [-3.6, -1.4], -0.6), E(e.ils - 0.3, e.ils + 0.4, [-1.8, -0.6], 0.2)], T, 1);
    p = M.p;
    ry = M.ry;
    pose = M.pose;
    face = F("furie", "colere", ouv ? "beant" : "dents", [0.6, 0], { veine: true, sueur });
    if (M.v <= 0.3) pose = { ...debout(T), ...agite(T) };
    if (T >= e.monsieur - 0.1 && T < e.chien + 0.5) {
      ry = melA(-0.3, 0.55, k01(T, e.monsieur - 0.1, e.monsieur + 0.2));
      pose = { ...debout(T), bd: pointe(T), bg: G.quoi() };
    }
    if (T >= e.chien - 0.05) face = F("exorbite", "haut", ouv ? "beant" : "o", [0.6, 0], { sueur });
    if (T >= e.canape - 0.1) face = F("points", "un_haut", "pince", [-0.6, 0], { sueur });
    if (T >= e.ils - 0.1) face = F("mifermes", "inquiet", "triste", [0.5, -0.2], { sueur });
    if (T >= e.pasVous - 0.05) face = F("rond", "inquiet", "tremble", [0.5, 0], { sueur });
    if (T >= e.epreuves) {
      ry = melA(0.2, -0.7, k01(T, e.epreuves, e.epreuves + 0.3));
      face = F("grand", "inquiet", "o", [-0.6, 0.3], { sueur });
    }
  } else if (s === 2) {
    // ---- S3 : la chaise invisible ; les genoux font du morse ; il s'écroule
    const M = bouge(1, [E0([INVISIBLE[0] + 2.2, INVISIBLE[2] + 2.6], -PI / 2), E(e.ep1 + 0.2, e.chaise3, [INVISIBLE[0], INVISIBLE[2]], 0)], T, 1);
    p = M.p;
    ry = M.ry;
    pose = M.pose;
    face = F("rond", "inquiet", "tremble", [0.6, 0], { sueur });
    if (T >= e.chaise3) {
      // il prend la pose : assis sur RIEN, bras tendus devant
      const k = k01(T, e.chaise3, e.chaise3 + 0.5);
      const tr0 = k01(T, e.minute, e.morse + 0.3);
      const f = 12 + 16 * tr0;
      const a = 0.04 + 0.2 * tr0 * tr0;
      const g = Math.sin(T * f * 2 * PI * 0.5);
      pose = {
        y: mel(0, Y_ASSIS, k) + a * 0.18 * g,
        torse: 0.12,
        tete: [0.08 * g * tr0, 0, 0],
        jg: [-1.5 * k, 0.04 + a * g, 1.45 * k],
        jd: [-1.5 * k, 0.04 - a * g, 1.45 * k],
        bg: [-1.55, 0.1 + 0.1 * g * tr0, -0.05],
        bd: [-1.55, 0.1 - 0.1 * g * tr0, -0.05],
      };
      face = F("plisse", "inquiet", ouv ? "dents" : "grimace", [0, 0], { sueur, rose: true });
      if (T >= e.genoux) face = F("exorbite", "inquiet", ouv ? "beant" : "tremble", [0, -0.6], { sueur, veine: true });
    }
    if (T >= e.ecroule3) {
      // BOUM : sur les fesses, jambes en avant
      const k = k01(T, e.ecroule3, e.ecroule3 + 0.15);
      const base = parTerre(T);
      pose = { ...base, y: mel(Y_ASSIS, base.y ?? 0, k), torse: mel(0.12, -0.25, k), bg: [0.5, 0.9, -0.2], bd: [0.5, 0.9, -0.2] };
      face = F("spirale", "plat", "tremble", [0, 0], { sueur });
      if (T >= e.coup3 - 0.3) face = F("rond", "haut", "o", [0.6, 0], { sueur });
    }
  } else if (s === 3) {
    // ---- S4 : chaises musicales contre le club des mamies ; la prise de catch ; il vole
    const ang = angleManege(d, T, 4);
    const c = CERCLE.c;
    const rr = 2.55;
    p = L(1, c[0] + rr * Math.sin(ang), 0, c[1] + rr * Math.cos(ang));
    ry = ang + PI / 2;
    pose = T >= e.manege4 && T < e.stop4 ? marche(T * 9, 0.9) : debout(T);
    face = F("normal", "fronces", ouv ? "dents" : "pince", [0.3, 0], { sueur });
    if (T >= e.stop4) {
      // ruée vers la dernière chaise… la cheffe l'attrape
      face = F("grand", "haut", "o", [0, 0], { sueur });
      pose = { ...marche(T * 14, 1.4), torse: 0.3 };
    }
    if (T >= e.saisit4) {
      const ch = mamie(d, T, 0);
      const mp = ch ? ch.p : p;
      const k = k01(T, e.saisit4, e.vole4);
      // soulevé au-dessus de la tête de la mamie
      const haut: V3 = [mp[0] - 0.4, 2.6 * k, mp[2] + 0.1];
      p = mel3([p[0], 0, p[2]], haut, k);
      rx = -1.4 * k;
      ry = melA(ry, PI / 2, k);
      pose = { ...debout(T), ...agite(T), jg: [-0.4 * Math.sin(T * 20), 0.2, 0.6], jd: [0.4 * Math.sin(T * 20), 0.2, 0.6] };
      face = F("exorbite", "haut", "beant", [0, 0.4], { sueur });
    }
    if (T >= e.vole4) {
      const ch = mamie(d, T, 0);
      const mp = ch ? ch.p : p;
      const de: V3 = [mp[0] - 0.4, 2.6, mp[2] + 0.1];
      const a: V3 = L(1, c[0] - 4.6, 0.34, c[1] + 2.2);
      const u = k01(T, e.vole4, e.atterrit4);
      p = [mel(de[0], a[0], u), mel(de[1], a[1], u) + 2.2 * Math.sin(PI * u), mel(de[2], a[2], u)];
      rx = -1.4 - 2 * PI * u - 0.1 * u;
      ry = melA(PI / 2, -0.3, u);
      pose = { ...debout(T), ...auCiel(T, 0.4), jg: [-0.6, 0.3, 0.3], jd: [0.3, 0.3, 0.3] };
      face = F("exorbite", "haut", "beant", [0, 0], { sueur });
    }
    if (T >= e.atterrit4) {
      // à plat dos, jambes en l'air, les yeux en spirale
      const C = couche(T, 1 - k01(T, e.atterrit4, e.atterrit4 + 1.2));
      p = L(1, c[0] - 4.6, C.dy, c[1] + 2.2);
      rx = C.rx;
      ry = -0.3;
      pose = C.pose;
      face = F("spirale", "plat", "tremble", [0, 0], { sueur });
    }
    if (T >= e.elle - 0.2) {
      // il se redresse, assis par terre, sonné
      const k = k01(T, e.elle - 0.2, e.elle + 0.1);
      p = L(1, c[0] - 4.6 + 0.9 * k, 0, c[1] + 2.2 + 0.2 * k);
      rx = 0;
      ry = 0.35;
      pose = { ...parTerre(T), tete: [0.25 * Math.sin(T * 6), 0, 0.2 * Math.sin(T * 5)], bd: G.tete(), bg: [0.4, 0.4, -0.2] };
      face = F(T < e.prise ? "spirale" : "rond", "inquiet", ouv ? "beant" : "tremble", [0, 0], { sueur });
    }
    if (T >= e.coup4 - 0.5) face = F("exorbite", "haut", "o", [0.5, 0.3], { sueur });
    if (T >= e.coup4 + 0.1) face = F("points", "plat", "pince", [0.5, 0.3], { sueur });
  } else if (s === 4) {
    // ---- S5 : le tabouret à une patte ; l'alphabet à l'envers ; AÏE
    const marches: V3 = L(1, ESTRADE.p[0], 0, ESTRADE.p[2] + ESTRADE.s[2] / 2 + 0.6);
    const M = bouge(1, [E0([6.8, -1.6], PI / 2), E(e.ep3 + 0.1, e.monte5, [marches[0] - L(1, 0, 0, 0)[0], marches[2] - L(1, 0, 0, 0)[2]], PI)], T, 1);
    p = M.p;
    ry = M.ry;
    pose = M.pose;
    face = F("rond", "inquiet", ouv ? "dents" : "tremble", [0, 0], { sueur });
    const tb = L(1, TABOURET[0], TABOURET[1], TABOURET[2]);
    if (T >= e.monte5) {
      // il grimpe sur l'estrade, se retourne, s'assoit sur le tabouret
      const k = k01(T, e.monte5, e.monte5 + 0.4);
      const k2 = k01(T, e.monte5 + 0.4, e.assis5);
      p = [mel(marches[0], tb[0], k), mel(0, ESTRADE.s[1], k), mel(marches[2], tb[2] + 0.45, k)];
      ry = melA(PI, 0, k2);
      pose = { ...mel3P(debout(T), assisP(T), k2), ...(k < 1 ? marche(T * 10, 1) : {}) };
    }
    if (T >= e.assis5) {
      const w = vacille(d, T);
      p = [tb[0] + 0.25 * w.x, ESTRADE.s[1], tb[2] + 0.45];
      ry = 0;
      rx = 0;
      pose = { ...assisP(T), roulis: w.a, torse: 0.05, bg: [-0.9, 1.25 + 0.4 * w.a, -0.2], bd: [-0.9, 1.25 - 0.4 * w.a, -0.2], jg: [-1.5, 0.3 + 0.6 * Math.max(0, w.a), 1.2], jd: [-1.5, 0.3 + 0.6 * Math.max(0, -w.a), 1.2] };
      face = F("plisse", "inquiet", ouv ? "dents" : "grimace", [w.a > 0 ? -0.6 : 0.6, 0], { sueur, rose: true });
      if (T >= e.euh - 0.1) face = F("points", "un_haut", ouv ? "o" : "droite", [0, 0.7], { sueur });
      if (T >= e.lw - 0.05) face = F("exorbite", "haut", ouv ? "beant" : "o", [0, 0], { sueur });
    }
    if (T >= e.tombe5) {
      // la chute : en arrière, sur le dos, jambes en l'air
      const k = k01(T, e.tombe5, e.sol5);
      const C = couche(T, 1 - k01(T, e.sol5, e.sol5 + 1.0));
      p = [tb[0] + 0.6 * k, mel(ESTRADE.s[1], ESTRADE.s[1] + C.dy, k), tb[2] + mel(0.45, 0.9, k)];
      rx = mel(0, C.rx, k);
      ry = melA(0, 0.3, k);
      pose = { ...C.pose, y: mel(Y_ASSIS, 0, k) };
      face = F("exorbite", "haut", "beant", [0, 0], { sueur });
      if (T >= e.sol5 + 0.4) face = F("spirale", "plat", "tremble", [0, 0], { sueur });
      if (T >= e.coup5 - 0.4) face = F("rond", "haut", "o", [0.6, 0.6], { sueur });
    }
  } else if (s === 5) {
    // ---- S6 : il craque, sort de la préfecture, arrache et jette TOUTES les chaises ; puis s'assoit par terre
    const porte: [number, number] = [PREF.porte, -11.6];
    const terrasse: [number, number] = [8.2, -6.6];
    const M = bouge(0, [E0(porte, 0), E(e.sort6, e.alors - 0.2, [-1.0, -5.0], 0.6), E(Math.min(e.personne + 0.6, e.chaises6 - 0.16), e.chaises6 - 0.06, terrasse, 0.2), E(e.voila - 0.2, e.pose6, [SOL_LUCIEN[0], SOL_LUCIEN[2]], 0)], T, 1.6);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, torse: 0.2, ...agite(T) } : { ...debout(T), ...auCiel(T, 0.35) };
    face = F("exorbite", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true, sueur });
    if (T >= e.personne - 0.1 && T < e.personne + 0.5) pose = { ...debout(T), y: 0.2 * bosse(T, e.personne - 0.1, e.personne + 0.4), ...auCiel(T, 0.4) };
    // les jets : il pivote vers la terrasse, attrape, pivote vers la benne, lance
    for (const tj of e.jets6) {
      // (la première prise ne commence qu'à l'arrivée à la terrasse : le sprint de « …PERSONNE ! » reste lisible)
      const deb = Math.max(tj - 0.35, e.chaises6 - 0.1);
      if (T < deb || T > tj + 0.2) continue;
      const k = k01(T, deb, tj - 0.05);
      ry = melA(PI - 0.4, 1.4, k);
      pose = { ...debout(T), torse: 0.15, bg: [mel(-1.4, -3.0, k), 0.2, -0.3], bd: [mel(-1.4, -3.0, k), 0.2, -0.3] };
    }
    if (T >= e.avalanche6 && T < e.voila - 0.2) {
      ry = 1.0;
      pose = { ...debout(T), ...auCiel(T, 0.3) };
      face = F("joie", "colere", ouv ? "beant" : "grand_sourire", [0.5, 0], { sueur });
    }
    if (T >= e.pose6 - 0.4) {
      // il s'assoit par terre, en tailleur, bras croisés, triomphant
      const k = k01(T, e.pose6 - 0.4, e.pose6);
      const base = parTerre(T, true);
      pose = { ...base, y: mel(0, base.y ?? 0, k), ...croise() };
      ry = 0;
      face = F("mifermes", "fronces", ouv ? "dents" : "smirk", [0, 0], { sueur });
    }
    if (T >= e.pasde2 - 0.1) {
      pose = { ...parTerre(T, true), bd: [-2.6, -0.2, -0.3], bg: G.croise() };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { sueur });
    }
  } else if (s === 6) {
    // ---- S7 : l'amende ; « Sur le TROTTOIR ?! » ; le tampon sur le front
    p = L(0, SOL_LUCIEN[0], 0, SOL_LUCIEN[2]);
    pose = { ...parTerre(T, true), ...croise() };
    face = F("mifermes", "fronces", "smirk", [-0.5, 0], { sueur });
    ry = 0;
    if (T >= e.arrive7 + 0.3) {
      ry = melA(0, -0.6, k01(T, e.arrive7 + 0.3, e.arrive7 + 0.6));
      face = F("rond", "haut", "o", [-0.5, 0.3], { sueur });
    }
    if (T >= e.colle7 - 0.1) {
      droite = "pv";
      pose = { ...parTerre(T, true), bd: [-1.2, -0.1, -0.5], bg: [-1.2, 0.1, -0.5] };
      face = F("exorbite", "haut", "o", [0, 0.6], { sueur });
    }
    if (T >= e.sur - 0.1) {
      pose = { ...parTerre(T, true), bd: [-1.2, -0.1, -0.5], bg: [-1.4 + 0.3 * Math.sin(T * 14), 0.6, -0.4] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.5, 0.3], { veine: true, sueur });
    }
    if (T >= e.coup7) {
      const v = sursaut(T, e.coup7, 22, 0.25);
      pose = { ...parTerre(T, true), torse: -0.2 * Math.max(0, v), tete: [0, -0.25 * Math.max(0, v), 0], bd: [-1.2, -0.1, -0.5], bg: [-1.2, 0.1, -0.5] };
      face = F("points", "haut", "pince", [0, 0], { sueur });
    }
  } else {
    // ---- S8 : il se relève (tampon sur le front) ; « Et vous, madame ? » ; la DERNIÈRE CHAISE ; « vous venez de vous verbaliser »
    const benne: [number, number] = [BENNE.p[0] - BENNE.s[0] / 2 - 0.55, BENNE.p[2] + 0.6];
    const M = bouge(0, [E0([SOL_LUCIEN[0], SOL_LUCIEN[2]], -0.6), E(e.fouille8, e.fouille8 + 0.55, benne, PI / 2), E(e.sortChaise8 + 0.35, e.poseChaise8, [4.3, -0.7], -PI / 2 + 0.5), E(e.assoit8 - 0.1, e.assoit8 + 0.4, [3.65, 0.4], -2.95)], T, 1.2);
    p = M.p;
    ry = M.ry;
    const leve = k01(T, e.etvous - 0.2, e.etvous + 0.25);
    pose = M.v > 0.3 ? M.pose : { ...debout(T), bg: G.hanche(), bd: [-1.25, -0.1, -0.3] };
    if (leve < 1) pose = { ...parTerre(T, true), y: mel(-0.74, 0, leve), jg: [-1.35 * (1 - leve), 0.6 * (1 - leve), 2.3 * (1 - leve)], jd: [-1.35 * (1 - leve), 0.6 * (1 - leve), 2.3 * (1 - leve)] };
    face = F("normal", "un_haut", ouv ? "dents" : "smirk", [-0.6, 0], { sueur });
    if (T >= e.jamais - 0.1) face = F("rond", "haut", "o", [-0.6, 0], { sueur });
    if (T >= e.onze) face = F("grand", "inquiet", "o", [-0.6, -0.4], { sueur });
    if (T >= e.fouille8 && T < e.sortChaise8 + 0.35) {
      // il plonge dans la benne
      pose = { ...debout(T), torse: 0.9 * bosse(T, e.fouille8 + 0.45, e.sortChaise8 + 0.35), bg: [-2.4, 0.2, -0.3], bd: [-2.4, -0.2, -0.3] };
      face = F("plisse", "fronces", "grimace", [0, 0], { sueur });
    }
    if (T >= e.sortChaise8 && T < e.poseChaise8 + 0.1) {
      droite = "chaise";
      pose = { ...(M.v > 0.3 ? M.pose : debout(T)), bg: [-2.2, 0.15, -0.6], bd: [-2.2, -0.15, -0.6] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { sueur });
    }
    if (T >= e.poseChaise8 + 0.1) {
      pose = M.v > 0.3 ? M.pose : { ...debout(T), bd: [-1.3, -0.4, -0.1], bg: G.hanche() };
      face = F("normal", "doux", "sourire", [-0.6, 0], { sueur });
    }
    if (T >= e.oh) face = F("rond", "haut", "o", [-0.6, -0.2], { sueur });
    if (T >= e.coup8) face = F("points", "un_haut", "pince", [-0.6, -0.3], { sueur });
    if (T >= e.madame - 0.1) {
      // sourire en coin, vers nous
      ry = melA(ry, -0.6, k01(T, e.madame - 0.1, e.madame + 0.3));
      pose = { ...debout(T), bd: [-1.2, -0.45, -0.6], bg: G.hanche() };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [-0.6, -0.2], { sueur });
    }
    if (T >= e.ettoi - 0.15) {
      // face caméra pour la question
      ry = melA(ry, 0, k01(T, e.ettoi - 0.15, e.ettoi + 0.2));
      pose = { ...debout(T), bd: [-1.45, -0.2, -0.3], bg: G.hanche() };
      face = F("normal", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { sueur });
    }
  }
  return { id: "lucien", role: "lucien", p, ry, rx, ech: 1.08, pose, face, ouv, droite, travers, front };
}
const mel3P = (a: Pose, b: Pose, k: number): Pose => (k <= 0 ? a : k >= 1 ? b : { ...b, y: mel(a.y ?? 0, b.y ?? 0, k), jg: [mel(a.jg[0], b.jg[0], k), b.jg[1], mel(a.jg[2] ?? 0, b.jg[2] ?? 0, k)], jd: [mel(a.jd[0], b.jd[0], k), b.jd[1], mel(a.jd[2] ?? 0, b.jd[2] ?? 0, k)] });
/** Le tabouret à une patte : vacillement (angle de roulis a, glissement x) — de plus en plus fort, à chaque lettre. */
export function vacille(d: DonneesE, T: number): { a: number; x: number } {
  const e = d.e;
  if (T < e.assis5) return { a: 0, x: 0 };
  const lettres = [e.lz, e.ly, e.lx, e.euh, e.lw];
  let amp = 0.05 + 0.04 * Math.sin(T * 3);
  lettres.forEach((tl, i) => {
    if (T >= tl - 0.1) amp = 0.08 + 0.055 * (i + 1);
  });
  const a = amp * Math.sin(T * (5 + 0.6 * Math.min(5, (T - e.assis5) * 0.7)));
  return { a, x: 0.5 * a };
}

// ------------------------------------------------------------------ L'INSPECTRICE MUNICIPALE (toujours debout… jusqu'à S8)
export function inspectrice(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "inspectrice", T);
  let p: V3;
  let ry = 0;
  let pose: Pose;
  let face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0, 0]);
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  let etui = true;
  let plaque = false;
  let axe = false;
  // ses jambes tremblent DISCRÈTEMENT (indice du twist), un peu plus en S8
  const tremble = (s === 7 ? 0.05 : 0.018) * Math.sin(T * 37);
  const raide = (g = 4.1): Pose => ({ ...debout(T, g), bg: [0.04, 0.08, -0.04], bd: [0.04, 0.08, -0.04], jg: [0, 0.02 + tremble, 0.02], jd: [0, 0.02 - tremble, 0.02] });
  pose = raide();
  const tampon = (a: number, tc: number, cible: Frappe) => {
    const g = geste(T, a, tc, cible);
    if (!g) return;
    pose = { ...pose, bd: g.bd, torse: g.torse };
    droite = "tampon";
    etui = false;
    axe = cible === "front";
    face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0]);
  };
  if (s === 0) {
    // ---- S1 : elle SURGIT (sifflet), fige Lucien ; carte rose ? ; ASSISE NON CONFORME (tampon sur le banc)
    if (T < e.surgit1) return null;
    // au coup : de côté, au bout du banc ; le caoutchouc tombe pile là où étaient les fesses de Lucien
    const M = bouge(0, [E0([4.8, 3.0], -PI / 2), E(e.surgit1, e.halte + 0.05, [1.9, -3.1], -PI / 2 + 0.35), E(e.quoi + 0.1, e.assise1 - 0.05, [1.14, -4.37], -PI / 2)], T, 1.6);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? { ...M.pose, torse: 0.2 } : raide();
    if (T >= e.halte - 0.15) {
      pose = { ...raide(), bg: [-2.85, 0.15, -0.1] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.6, 0]);
    }
    if (T >= e.permis1 - 0.1) {
      pose = { ...raide(), bg: [-1.5, 0.15, -0.6] };
      face = F("mifermes", "fronces", ouv ? "dents" : "pince", [-0.6, 0]);
    }
    tampon(e.assise1 - 0.05, e.coup1, "banc");
  } else if (s === 1) {
    // ---- S2 : « Ils ont tous leur permis. Pas vous. Épreuves, guichet trois. »
    p = L(0, 0.6, 0, -1.8);
    ry = -0.55;
    pose = { ...raide(), bg: [-0.5, 0.1, -0.9], bd: G.hanche() };
    face = F("mifermes", "plat", "pince", [-0.5, 0]);
    if (T >= e.ils - 0.1) {
      ry = melA(-0.55, 0.4, k01(T, e.ils - 0.1, e.ils + 0.2));
      pose = { ...raide(), bd: [-1.55, -0.95, -0.1], bg: G.hanche() };
      face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0.5, 0]);
    }
    if (T >= e.pasVous - 0.1) {
      ry = melA(0.4, -0.9, k01(T, e.pasVous - 0.1, e.pasVous + 0.15));
      pose = { ...raide(), bd: pointe(T), bg: G.hanche() };
      face = F("furie", "fronces", ouv ? "dents" : "pince", [-0.5, 0]);
    }
    if (T >= e.epreuves - 0.1) {
      ry = melA(-0.9, -2.4, k01(T, e.epreuves - 0.1, e.epreuves + 0.3));
      pose = { ...raide(), bd: [-2.1, -0.1, -0.05], bg: G.hanche() };
      face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0, 0]);
    }
  } else if (s === 2) {
    // ---- S3 : au pupitre ; tampon sur la feuille
    // derrière le pupitre, face à la salle ; elle tamponne la feuille
    p = L(1, PUPITRE[0] + 0.43, 0, PUPITRE[2] - 0.96);
    ry = melA(-0.5, 0, k01(T, e.assise3 - 0.4, e.assise3 - 0.1));
    pose = { ...raide(), bg: [-1.2, 0.1, -0.7], bd: G.hanche() };
    gauche = "rien";
    if (T >= e.une - 0.1 && T < e.mes3) pose = { ...raide(), bg: [-2.4, 0.2, -0.3], bd: G.hanche() };
    tampon(e.assise3 - 0.05, e.coup3, "pupitre");
  } else if (s === 3) {
    // ---- S4 : arbitre du cercle ; tampon sur le parquet, à côté du nez de Lucien
    const c = CERCLE.c;
    const pres: [number, number] = [1.14, -0.97];
    const M = bouge(1, [E0([c[0] + 3.6, c[1] - 1.6], -PI / 2 + 0.6), E(e.prise - 0.2, e.assise4 - 0.15, pres, -PI / 2)], T, 1.2);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? M.pose : { ...raide(), bg: [-1.2, 0.1, -0.7], bd: G.hanche() };
    if (T >= e.stop4 - 0.1 && T < e.pousse + 0.5) pose = { ...raide(), bg: [-2.85, 0.1, -0.1], bd: G.hanche() };
    tampon(e.assise4 - 0.05, e.coup4, "sol");
  } else if (s === 4) {
    // ---- S5 : au pied de l'estrade ; tampon sur le tabouret revenu tout seul debout
    const pied: [number, number] = [ESTRADE.p[0] - ESTRADE.s[0] / 2 - 0.6, -5.63];
    // elle grimpe sur l'estrade (petit saut) et tamponne le tabouret revenu tout seul debout
    const M = bouge(1, [E0([6.2, -3.4], PI / 2 - 0.6), E(e.releve5 - 0.1, e.assise5 - 0.35, pied, PI / 2), E(e.assise5 - 0.35, e.assise5 + 0.05, [10.06, -5.63], PI / 2)], T, 1.2);
    p = M.p;
    const xL = M.p[0] - L(1, 0, 0, 0)[0];
    if (xL > ESTRADE.p[0] - ESTRADE.s[0] / 2 - 0.3) p = [p[0], ESTRADE.s[1] * k01(xL, ESTRADE.p[0] - ESTRADE.s[0] / 2 - 0.3, ESTRADE.p[0] - ESTRADE.s[0] / 2 + 0.2) + 0.35 * bosse(xL, ESTRADE.p[0] - ESTRADE.s[0] / 2 - 0.3, ESTRADE.p[0] - ESTRADE.s[0] / 2 + 0.5), p[2]];
    ry = M.ry;
    pose = M.v > 0.3 ? M.pose : { ...raide(), bg: [-1.2, 0.1, -0.7], bd: G.hanche() };
    if (T >= e.recitant - 0.1 && T < e.lz) pose = { ...raide(), bg: [-2.85, 0.1, -0.1], bd: G.hanche() };
    tampon(e.assise5 - 0.05, e.coup5, "banc");
  } else if (s === 5) {
    return null;
  } else if (s === 6) {
    // ---- S7 : « Stationnement assis non autorisé ! » ; la contravention ; le tampon sur le front
    const M = bouge(0, [E0([-1.0, 1.2], PI / 2), E(e.arrive7, e.station + 0.3, [3.6, -0.7], PI / 2 - 0.35), E(e.trottoir, e.assise7, [4.09, -0.13], 2.54)], T, 1.4);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? M.pose : { ...raide(), bd: pointe(T), bg: G.hanche() };
    face = F("furie", "fronces", ouv ? "beant" : "pince", [0.4, -0.4]);
    if (T >= e.amende - 0.15) {
      gauche = "boitier";
      pose = { ...raide(), bg: [-1.35, 0.15, -0.5], bd: G.hanche() };
      face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0.3, -0.4]);
    }
    if (T >= e.colle7) {
      gauche = "rien";
      pose = { ...raide(), bg: G.croise(), bd: G.hanche() };
    }
    tampon(e.assise7 - 0.05, e.coup7, "front");
  } else {
    // ---- S8 : « Jamais. Onze ans que j'attends mon permis. » ; elle s'assoit… extase ; le tampon part TOUT SEUL : sa propre contravention
    plaque = true;
    p = L(0, 3.6, 0, -0.7);
    ry = PI / 2 - 0.35;
    pose = { ...raide(), bg: G.croise(), bd: G.hanche() };
    face = F("mifermes", "fronces", "pince", [0.4, 0]);
    if (T >= e.jamais - 0.1) {
      face = F("mifermes", "inquiet", ouv ? "dents" : "triste", [0, -0.8]);
      pose = { ...raide(), tete: [0, 0.3, 0], bg: [0.05, 0.1, -0.05], bd: [0.05, 0.1, -0.05] };
    }
    if (T >= e.onze) face = F("mifermes", "inquiet", ouv ? "dents" : "tremble", [0, -0.8], { larmes: true });
    if (T >= e.tenez) {
      ry = melA(PI / 2 - 0.35, PI / 2 + 0.1, k01(T, e.tenez, e.tenez + 0.3));
      face = F("grand", "haut", ouv ? "dents" : "o", [0.5, 0]);
    }
    if (T >= e.poseChaise8 + 0.05) {
      // elle s'assoit, lentement… EXTASE
      const k = k01(T, e.poseChaise8 + 0.1, e.assoit8);
      const ch = derniereChaise(d, T);
      if (ch) p = mel3(p, [ch.p[0] + 0.1 * Math.sin(ch.ry), 0, ch.p[2] + 0.1 * Math.cos(ch.ry)], k);
      ry = melA(PI / 2 + 0.1, ch ? ch.ry : 0, k);
      pose = mel3P(raide(), assisP(T, 4.1), k);
      face = F("grand", "inquiet", "o", [0, 0]);
    }
    if (T >= e.aaah - 0.15) {
      pose = { ...assisP(T, 4.1), torse: -0.15, tete: [0, -0.3, 0], bg: [-0.3, 0.9, -0.3], bd: [-0.3, 0.9, -0.3] };
      face = F("ferme", "doux", "extase", [0, 0], { rose: true });
    }
    if (T >= e.oh - 0.05) {
      pose = { ...assisP(T, 4.1), bg: [-0.55, 0.1, -0.9], bd: [-0.55, 0.06, -0.85] };
      face = F("grand", "inquiet", ouv ? "o" : "tremble", [0.5, -0.6]);
    }
    if (T >= e.spit8) gauche = "pv";
    if (T >= e.leve8 - 0.3) {
      // son bras droit se lève TOUT SEUL (elle le regarde, horrifiée) et tamponne la contravention sur ses genoux
      const g = geste(T, e.leve8 - 0.3, e.coup8, "genoux");
      if (g) {
        pose = { ...assisP(T, 4.1), bd: [g.bd[0], g.bd[1], g.bd[2]], bg: [-0.55, 0.1, -0.9], torse: g.k > 0 ? 0.25 : 0 };
        droite = "tampon";
        etui = false;
      }
      face = F("exorbite", "haut", ouv ? "beant" : "o", [0.6, 0.6]);
    }
    if (T >= e.coup8 + 0.6) {
      droite = "tampon";
      etui = false;
      pose = { ...assisP(T, 4.1), bd: [-0.5, 0.05, -0.8], bg: [-1.2, 0.1, -0.5] };
      face = F("points", "inquiet", "tremble", [0, -0.7]);
    }
    if (T >= e.madame) face = F("mifermes", "inquiet", "triste", [0.3, -0.6]);
    if (T >= e.ettoi) face = F("normal", "doux", "sourire", [0.3, 0], { rose: true });
  }
  return { id: "inspectrice", role: "inspectrice", p, ry, ech: 1.1, pose, face, ouv, droite, gauche, etui, plaque, tamponAxe: axe };
}

// ------------------------------------------------------------------ LE CLUB DES MAMIES (S4)
/** Angle (rad) du participant `i` (0..3 mamies, 4 Lucien) autour du cercle des chaises musicales. */
export function angleManege(d: DonneesE, T: number, i: number): number {
  const e = d.e;
  const a0 = (i / 5) * 2 * PI + 0.4;
  const u = Math.max(0, Math.min(T, e.stop4) - e.manege4);
  return a0 + 0.9 * u;
}
/** Chaise n° j (0..3) du cercle : position (local) et angle (tournée vers l'extérieur). */
export function chaiseCercle(j: number): { x: number; z: number; ry: number } {
  const a = (j / 4) * 2 * PI + PI / 4;
  return { x: CERCLE.c[0] + CERCLE.r * Math.sin(a), z: CERCLE.c[1] + CERCLE.r * Math.cos(a), ry: a };
}
export function mamie(d: DonneesE, T: number, i: number): Act | null {
  const e = d.e;
  if (sceneA(e, T) !== 3) return null;
  const ouv = i === 0 ? parle(d, "mamie", T) : 0;
  const c = CERCLE.c;
  const rr = 2.55;
  const ang = angleManege(d, T, i);
  let p: V3 = L(1, c[0] + rr * Math.sin(ang), 0, c[1] + rr * Math.cos(ang));
  let ry = ang + PI / 2;
  let pose: Pose = T >= e.manege4 && T < e.stop4 ? { ...marche(T * 9 + i, 1.0), bg: [-0.9, 0.3, -1.6], bd: [-0.9, 0.3, -1.6] } : { ...debout(T, i), ...(T < e.manege4 ? { bg: [-2.9, 0.4, 0], bd: [-2.9, 0.4, 0] } : {}) };
  let face = F("normal", "fronces", "smirk", [0, 0]);
  if (T < e.manege4) {
    // échauffement : rotations de bras, petits sauts
    const h = 0.1 * Math.abs(Math.sin(T * 8 + i));
    p = [p[0], h, p[2]];
    ry = ang + PI;
    pose = { ...pose, bg: [-PI + 2 * Math.sin(T * 7 + i), 0.3, 0], bd: [-PI - 2 * Math.sin(T * 7 + i), 0.3, 0] };
    face = F("mifermes", "fronces", "smirk", [0, 0]);
  }
  // à l'arrêt de la musique : chacune fonce sur une chaise et s'y assoit (la cheffe, après la prise)
  const tAss = i === 0 ? e.atterrit4 + 0.1 : e.stop4 + 0.05 + 0.08 * i;
  if (T >= e.stop4) {
    const ch = chaiseCercle(i);
    const dev: V3 = L(1, ch.x + 0.5 * Math.sin(ch.ry), 0, ch.z + 0.5 * Math.cos(ch.ry));
    if (i === 0) {
      // la cheffe : intercepte Lucien (pose de catch), le soulève, le lance… puis s'assoit
      const luc = L(1, c[0] + rr * Math.sin(angleManege(d, e.stop4, 4)), 0, c[1] + rr * Math.cos(angleManege(d, e.stop4, 4)));
      const k = k01(T, e.stop4, e.saisit4);
      const p0 = p;
      p = mel3(p0, [luc[0] + 0.7, 0, luc[2] + 0.4], k);
      ry = viserA(p, luc);
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0]);
      pose = { ...debout(T), y: -0.15, torse: 0.25, bg: [-1.6, 0.6, -0.8], bd: [-1.6, 0.6, -0.8], jg: [-0.5, 0.3, 0.6], jd: [0.3, 0.3, 0.6] };
      if (T >= e.saisit4) pose = { ...debout(T), torse: -0.15, bg: [-3.0, 0.3, -0.2], bd: [-3.0, 0.3, -0.2], jg: [-0.3, 0.25, 0.2], jd: [0.2, 0.25, 0.2] };
      if (T >= e.vole4 + 0.15) pose = { ...debout(T), ...auCiel(T, 0.05) };
      if (T >= tAss - 0.35) {
        const kk = k01(T, tAss - 0.35, tAss);
        p = mel3([luc[0] + 0.7, 0, luc[2] + 0.4], dev, kk);
        ry = melA(ry, ch.ry, kk);
      }
    } else {
      const k = k01(T, e.stop4, tAss);
      p = mel3(p, dev, k);
      ry = melA(ry, ch.ry, k);
      pose = { ...marche(T * 16 + i, 1.5), torse: 0.3 };
      face = F("furie", "colere", "dents", [0, 0]);
    }
    if (T >= tAss) {
      p = L(1, ch.x - 0.05 * Math.sin(ch.ry), 0, ch.z - 0.05 * Math.cos(ch.ry));
      ry = ch.ry;
      pose = assisP(T, i);
      face = F("joie", "haut", "grand_sourire", [0, 0]);
      if (i === 0) {
        pose = { ...assisP(T, i), bg: [-2.7, 0.9, -1.6], bd: [-2.7, 0.9, -1.6] };
        face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
        if (T >= e.ceinture - 0.1) pose = { ...assisP(T, i), bg: [-1.5, 0.5, -2.2], bd: [-1.5, 0.5, -2.2] };
      } else if (T >= e.quatre && T < e.elle + 0.4) pose = { ...assisP(T, i), ...auCiel(T, 0.3) };
    }
  }
  return { id: `mamie${i}`, role: "mamie", n: i, p, ry, ech: 0.86, pose, face, ouv };
}

// ------------------------------------------------------------------ LE PASSANT (affalé dans le canapé, au milieu du trottoir)
export function passant(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (!(s === 0 || s === 1 || s >= 5)) return null;
  const ouv = parle(d, "passant", T);
  const affale: Pose = { y: Y_ASSIS - 0.05, torse: -0.35, tete: [0.1, 0.15, 0], jg: [-1.25, 0.25, 0.8], jd: [-1.4, 0.15, 1.1], bg: [-0.1, 1.05, -0.4], bd: [-0.25, 0.4, -1.2] };
  let p = L(0, CANAPE.p[0] + 0.1, 0.06, CANAPE.p[2] - 0.05);
  let ry = CANAPE.ry;
  let pose = affale;
  let droite: Tient = "tasse";
  let face = F("mifermes", "doux", "smirk", [0.3, 0]);
  if (s === 1 && T >= e.canape - 0.15) {
    droite = "carte";
    pose = { ...affale, bd: CARTE_HAUT };
    face = F("joie", "un_haut", ouv ? "dents" : "smirk", [0.5, 0]);
  }
  if (s >= 5) {
    // son canapé est parti à la benne : il est assis par terre, en peignoir, la tasse à la main
    const k = s === 5 ? k01(T, e.benne + 0.1, e.benne + 0.4) : 1;
    pose = k < 1 ? affale : { ...parTerre(T, false, 2), bd: [-0.9, -0.1, -0.9] };
    p = L(0, CANAPE.p[0] + 0.1, 0.06 * (1 - k), CANAPE.p[2] - 0.05);
    face = k < 1 ? face : F("rond", "haut", "o", [0.5, 0]);
    if (s === 7 && T >= e.coup8) face = F("joie", "haut", "grand_sourire", [0.6, 0]);
  }
  return { id: "passant", role: "passant", p, ry, ech: 1.0, pose, face, ouv, droite };
}

// ------------------------------------------------------------------ Figurants (terrasse, promeneurs)
function fig(id: string, look: Look, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act {
  return { id, role: "fig", look, p, ry, pose, face, ouv: 0, ...o };
}
/** Client n° i de la terrasse (sur la chaise de terrasse `chaise`). */
const CLIENTS: Array<{ chaise: number; look: Look }> = [
  { chaise: 0, look: MONSIEUR },
  { chaise: 1, look: DAME },
  { chaise: 3, look: LOOKS[1] },
  { chaise: 6, look: LOOKS[2] },
  { chaise: 7, look: LOOKS[5] },
  { chaise: 9, look: LOOKS[4] },
];
export function figurants(d: DonneesE, T: number): Act[] {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Act[] = [];
  if (LIEU_S[s] === 0) {
    // les clients de la terrasse : assis, heureux, carte rose à la main ; en S6 leur chaise part à la benne → par terre
    CLIENTS.forEach((cl, i) => {
      const ch = CHAISE_T(cl.chaise);
      const m = meuble(d, T, `t${cl.chaise}`);
      const parti = m ? m.etat !== "place" : false;
      const p = L(0, ch.x - 0.05 * Math.sin(ch.ry), parti ? 0 : 0, ch.z - 0.05 * Math.cos(ch.ry));
      let pose = assisP(T, i);
      let face = F("joie", "doux", "sourire", [0, 0]);
      let droite: Tient = i % 2 ? "tasse" : "journal";
      if (s === 1) {
        if ((i === 0 && T >= e.carteM - 0.1) || (i === 1 && T >= e.carteD - 0.1) || (i > 1 && T >= e.ils)) {
          droite = "carte";
          pose = { ...assisP(T, i), bd: CARTE_HAUT };
          face = F("joie", "haut", "grand_sourire", [0, 0]);
        }
      }
      if (parti) {
        const k = s === 5 && m ? k01(T, m.t0, m.t0 + 0.15) : 1;
        pose = { ...parTerre(T, false, i), y: mel(Y_ASSIS, -0.74, k) };
        face = F("rond", "haut", "o", [0, 0.4]);
        droite = "rien";
        if (s === 7 && T >= e.coup8) face = F("joie", "haut", "grand_sourire", [0, 0]);
      }
      out.push(fig(`client${i}`, cl.look, p, ch.ry, pose, face, { droite }));
    });
    // des promeneurs debout (qui ont l'air bien fatigués…) sur la promenade
    if (s <= 1) {
      for (let i = 0; i < 3; i++) {
        const sens = i % 2 ? 1 : -1;
        const z = [-9.6, -11.2, -12.6][i];
        const x = ((((i * 7 + sens * 1.3 * T) % 22) + 22) % 22) + 17;
        out.push(fig(`prom${i}`, LOOKS[(i * 3 + 6) % LOOKS.length], L(0, x, 0, z), (sens * PI) / 2, marche(T * 7 + i, 1), F("normal", "doux", "sourire")));
      }
    }
  }
  return out;
}

const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesE, T: number): Act[] {
  const cle = `${T.toFixed(4)}`;
  let l = memoA.get(cle);
  if (!l) {
    l = [lucien(d, T), inspectrice(d, T), passant(d, T), ...[0, 1, 2, 3].map((i) => mamie(d, T, i)), ...figurants(d, T)].filter((a): a is Act => !!a);
    if (memoA.size > 400) memoA.clear();
    memoA.set(cle, l);
  }
  return l;
}
export const acteur = (d: DonneesE, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;

// ------------------------------------------------------------------ LA MINIATURE (pose forcée : caméra au champ FOV_MINI)
/** Lucien à moitié accroupi au-dessus d'une chaise interdite, TAMPON sur le front, visage décomposé ; l'énorme tampon arrive dans le cadre. */
export const MINI = { chaise: [-0.26, 0, -1.96] as V3, chaiseRy: 0.7, lucien: [0.0, 0, -1.65] as V3, lucienRy: 0.7, inspectrice: [2.8, 0, -1.6] as V3, inspRy: -0.6, bd: [-2.25, 0.5, -0.1] as V3 };
export function acteursMini(T: number): Act[] {
  const luc: Act = {
    id: "lucien",
    role: "lucien",
    p: MINI.lucien,
    ry: MINI.lucienRy,
    ech: 1.08,
    pose: { y: -0.22, torse: 0.22, tete: [-0.32, -0.06, 0.05], jg: [-1.0, 0.12, 1.05], jd: [-1.0, 0.12, 1.05], bg: [-1.9, 0.55, -0.6], bd: [-1.9, 0.55, -0.6] },
    face: F("exorbite", "colere", "beant", [0.4, -0.3], { sueur: true, veine: true }),
    ouv: 3,
    travers: 1,
    front: true,
  };
  const ins: Act = {
    id: "inspectrice",
    role: "inspectrice",
    p: MINI.inspectrice,
    ry: MINI.inspRy,
    ech: 1.1,
    pose: { ...debout(T, 4.1), bd: MINI.bd, bg: G.hanche(), torse: 0.12 },
    face: F("furie", "colere", "beant", [0, 0]),
    ouv: 3,
    droite: "tampon",
    tamponAxe: true,
    tamponEch: 1.45,
    etui: false,
  };
  return [luc, ins];
}

// ------------------------------------------------------------------ LES MEUBLES QUI VOLENT (S6) ET LA DERNIÈRE CHAISE (S8)
export type Sorte = "chaise" | "tabouret" | "fauteuil" | "pouf" | "canape" | "transat";
export type Meuble = { id: string; sorte: Sorte; c: string; p: V3; ry: number; r: V3; etat: "place" | "vol" | "benne"; t0: number };
/** Les meubles de la place (local) et l'instant où chacun part à la benne. */
type Def = { id: string; sorte: Sorte; c: string; x: number; z: number; ry: number; t: (e: Ev) => number; pile: V3 };
const COUL_T = ["#E8304A", "#2E7AE8", "#F2C21A", "#2FB55A", "#FF7AB8", "#3FD0C8", "#E8304A", "#F28A1A", "#9A4AFF", "#2E7AE8"];
function defs(): Def[] {
  const l: Def[] = [];
  // les chaises de la terrasse (dix) ; les deux premières jetées une à une, toutes les autres dans l'avalanche
  for (let i = 0; i < NB_CHAISES_T; i++) {
    const c = CHAISE_T(i);
    l.push({ id: `t${i}`, sorte: "chaise", c: COUL_T[i], x: c.x, z: c.z, ry: c.ry, t: (e) => (i === 0 ? e.jets6[0] : i === 1 ? e.jets6[1] : e.avalanche6 + 0.09 * i), pile: [-1.6 + 0.4 * (i % 8), 1.3 + 0.25 * Math.floor(i / 4), -0.5 + 0.35 * ((i * 3) % 4)] });
  }
  // les tabourets de bar (contre le café), le fauteuil club, les poufs
  l.push({ id: "tb0", sorte: "tabouret", c: "#F2C21A", x: 3.0, z: -12.9, ry: 0, t: (e) => e.jets6[2], pile: [0.6, 1.9, 0.2] });
  l.push({ id: "tb1", sorte: "tabouret", c: "#E8304A", x: 4.0, z: -12.9, ry: 0, t: (e) => e.jets6[3], pile: [1.4, 1.7, -0.4] });
  l.push({ id: "fa", sorte: "fauteuil", c: "#8A3A2A", x: 14.3, z: -8.6, ry: -0.6, t: (e) => e.jets6[4], pile: [-0.6, 2.0, 0.1] });
  l.push({ id: "po0", sorte: "pouf", c: "#FF7AB8", x: 12.6, z: -6.3, ry: 0, t: (e) => e.jets6[5], pile: [1.8, 2.3, 0.4] });
  l.push({ id: "po1", sorte: "pouf", c: "#3FD0C8", x: 13.6, z: -6.0, ry: 0, t: (e) => e.jets6[6], pile: [-1.4, 2.4, -0.3] });
  // le CANAPÉ du passant (et le transat de la promenade) dans l'avalanche
  l.push({ id: "ca", sorte: "canape", c: "#2E9A8A", x: CANAPE.p[0], z: CANAPE.p[2], ry: CANAPE.ry, t: (e) => e.benne + 0.1, pile: [0.0, 2.7, 0.0] });
  l.push({ id: "tr", sorte: "transat", c: "#E8304A", x: 18.5, z: -9.5, ry: -0.8, t: (e) => e.avalanche6 + 0.5, pile: [1.0, 2.9, 0.5] });
  // le banc ne bouge pas (scellé) ; la mini-chaise du chien et le tabouret du pigeon partent aussi
  l.push({ id: "mc", sorte: "chaise", c: "#FFFFFF", x: CHIEN[0], z: CHIEN[2], ry: 0, t: (e) => e.avalanche6 + 0.3, pile: [-2.0, 2.2, 0.6] });
  return l;
}
const DEFS = defs();
/** Rang de la dernière chaise (celle que Lucien ressort de la benne en S8) : la chaise n° 2 de la terrasse (jaune). */
export const DERNIERE = "t2";
export function meuble(d: DonneesE, T: number, id: string): Meuble | null {
  const df = DEFS.find((x) => x.id === id);
  if (!df) return null;
  return meubleDe(d, T, df);
}
function meubleDe(d: DonneesE, T: number, df: Def): Meuble {
  const e = d.e;
  const s = sceneA(e, T);
  const t0 = df.t(e);
  const dep: V3 = L(0, df.x, 0, df.z);
  const benne: V3 = L(0, BENNE.p[0] + df.pile[0], df.pile[1], BENNE.p[2] + df.pile[2]);
  const base: Meuble = { id: df.id, sorte: df.sorte, c: df.c, p: dep, ry: df.ry, r: [0, 0, 0], etat: "place", t0 };
  if (s < 5) return base;
  const dur = df.sorte === "canape" ? 0.75 : 0.55;
  if (s === 5 && T < t0) return base;
  if (s === 5 && T < t0 + dur) {
    const u = (T - t0) / dur;
    // départ : de la main de Lucien pour les jets, du sol pour l'avalanche
    const luc = lucien(d, T);
    const indiv = e.jets6.some((x) => Math.abs(x - t0) < 1e-6);
    const de: V3 = indiv ? [luc.p[0], 2.6, luc.p[2]] : dep;
    const haut = df.sorte === "canape" ? 5.5 : indiv ? 3.0 : 4.0 + 2.0 * alea(df.id.length + t0);
    return { ...base, etat: "vol", p: [mel(de[0], benne[0], u), mel(de[1], benne[1], u) + haut * Math.sin(PI * u), mel(de[2], benne[2], u)], ry: df.ry + 3 * u, r: [4 * u * (alea(t0) - 0.5) * 2, 0, 5 * u] };
  }
  // dans la benne (un peu de travers)
  const inB: Meuble = { ...base, etat: "benne", p: benne, ry: df.ry + 0.8 * alea(t0 * 3), r: [0.5 * (alea(t0) - 0.5), 0, 0.6 * (alea(t0 + 1) - 0.5)] };
  if (df.id === DERNIERE && s === 7) {
    if (T < e.sortChaise8) return { ...inB, r: [0, 0, 0] };
    if (T < e.poseChaise8) return { ...inB, etat: "vol" };
    return { ...inB, etat: "place" };
  }
  return inB;
}
export function meubles(d: DonneesE, T: number): Meuble[] {
  return DEFS.map((df) => meubleDe(d, T, df));
}
/** La DERNIÈRE CHAISE de la ville une fois posée (S8) : position et orientation (là où l'inspectrice s'assoit). */
export function derniereChaise(d: DonneesE, T: number): { p: V3; ry: number } | null {
  const e = d.e;
  if (sceneA(e, T) !== 7 || T < e.poseChaise8) return null;
  return { p: L(0, 3.25, 0, -1.25), ry: PI / 2 - 0.35 };
}
/** Fumée des pieds de Lucien (S1) : [position, taille, opacité]. */
export function fumees(d: DonneesE, T: number): Array<{ p: V3; r: number; o: number }> {
  const e = d.e;
  if (sceneA(e, T) !== 0 || T > e.halte + 0.5) return [];
  const a = lucien(d, T);
  const sq = squeletteA(a);
  const out: Array<{ p: V3; r: number; o: number }> = [];
  for (const g of [sq.genouG, sq.genouD]) {
    const pied = pt(g, [0, -0.42, 0.08]);
    for (let i = 0; i < 4; i++) {
      const u = (T * 1.3 + i * 0.25 + (g === sq.genouG ? 0.1 : 0.6)) % 1;
      out.push({ p: [pied[0] + 0.15 * Math.sin(u * 7 + i), pied[1] + 0.2 + 1.1 * u, pied[2] + 0.1 * Math.cos(u * 5 + i)], r: 0.14 + 0.3 * u, o: 0.75 * (1 - u) });
    }
  }
  return out;
}
/** Poussière/étoiles des chutes (S3, S4, S5) et de l'avalanche (S6). */
export function poussieres(d: DonneesE, T: number): Array<{ p: V3; r: number; o: number }> {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Array<{ p: V3; r: number; o: number }> = [];
  const nuage = (t0: number, c: V3, n = 6, R = 0.9) => {
    const u = T - t0;
    if (u < 0 || u > 0.9) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI;
      out.push({ p: [c[0] + Math.cos(a) * R * (0.4 + u), c[1] + 0.2 + 0.35 * u, c[2] + Math.sin(a) * R * (0.4 + u) * 0.6], r: 0.3 + 0.5 * u, o: 0.6 * (1 - u / 0.9) });
    }
  };
  if (s === 2) nuage(e.ecroule3 + 0.12, L(1, INVISIBLE[0], 0, INVISIBLE[2]));
  if (s === 3) nuage(e.atterrit4, L(1, CERCLE.c[0] - 4.6, 0, CERCLE.c[1] + 2.2), 8, 1.2);
  if (s === 4) nuage(e.sol5, L(1, TABOURET[0] + 0.6, ESTRADE.s[1], TABOURET[2] + 0.9), 8, 1.1);
  if (s === 5) for (let k = 0; k < 4; k++) nuage(e.benne + 0.3 * k, L(0, BENNE.p[0], BENNE.s[1] + 0.4, BENNE.p[2]), 8, 1.8);
  return out;
}
/** La contravention de Lucien (S7) qui sort du boîtier et se déroule (longueur 0..1 m) ; celle de l'inspectrice (S8). */
export function deroule(d: DonneesE, T: number): number {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 6) return k01(T, e.deroule7, e.deroule7 + 0.9);
  if (s === 7) return k01(T, e.spit8, e.spit8 + 0.5);
  return 0;
}
/** Le chronomètre géant (S3–S5) : secondes affichées. */
export function chrono(d: DonneesE, T: number): number {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 2) return T < e.chrono3 ? 60 : Math.max(0, 60 - (T - e.chrono3) * 7.5);
  if (s === 4) return T < e.lz - 0.2 ? 26 : Math.max(0, 26 - (T - e.lz + 0.2) * 1.2);
  return 0;
}
/** Le tabouret à une patte (S5) : inclinaison (roulis) et chute ; il se RELÈVE tout seul, parfaitement d'aplomb. */
export function tabouretS(d: DonneesE, T: number): { a: number; rx: number } {
  const e = d.e;
  if (sceneA(e, T) !== 4) return { a: 0, rx: 0 };
  const w = vacille(d, T);
  if (T < e.tombe5) return { a: w.a, rx: 0 };
  if (T < e.releve5) return { a: 0, rx: 1.4 * k01(T, e.tombe5, e.sol5) };
  return { a: 0.06 * sursaut(T, e.releve5 + 0.2, 18, 0.3), rx: 1.4 * (1 - k01(T, e.releve5, e.releve5 + 0.2)) };
}
/** Les MARQUES rouges du tampon déjà posées à l'instant T (persistantes dans la scène). */
export function marques(d: DonneesE, T: number): Coup["cible"][] {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Coup["cible"][] = [];
  for (const c of coups(e)) {
    if (T < c.t) continue;
    if (sceneA(e, c.t) !== s && !(c.cible === "banc" && LIEU_S[s] === 0) && !(c.cible === "front")) continue;
    out.push(c.cible);
  }
  return out;
}
void BANC;
void mel2;
