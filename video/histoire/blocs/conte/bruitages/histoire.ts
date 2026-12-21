/**
 * « Dans ma ville, chaque objet exige son bruit humain… » (humour, lot 32 C ; voix : zoe, gondole, gerard, pulpe) — l'histoire, image par
 * image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début du mot k de la scène (minutage) ; les coupes de plan sont au minutage
 * − 0,06 s. Aucun temps absolu écrit en dur (seules les durées internes des gestes sont en secondes).
 *
 * Signature visuelle : chaque bruit humain sort de la bouche de son auteur dans une BULLE d'onomatopée (« VRRR », « GRIIIC », « CLAC ! »,
 * « VROOOM », « BRRRAAANG », « DING », « BZZZ »…) qui éclot, tremble et s'évanouit (voir `bulles`).
 * Gags : la brosse à dents manuelle (S1), la porte neuve ouverte et claquée À LA BOUCHE (S3), le vélo de course à deux à l'heure doublé par
 * une poussette et un escargot, le virage « moto » (S4), le mixeur qui fait trembler les vitres et DÉCOLLER le chat (S5), grille-pain,
 * lampadaire, hochet (S6), le HURLEMENT de Zoé (pigeons, vitres, chignon dressé) (S7), le silence, la ville qui hurle en chœur et les
 * PORTES qui claquent en rythme (S8), Zoé cheffe d'orchestre au FOUET de cuisine, l'ESSORAGE : toute la ville tourne sur elle-même (S9).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { BALCON, BOULANGER, CHAT, COMPTOIR, CONE, FONTAINE, GERARD_BALCON, LAMPE_BZ, MAISONS_N, MAISONS_S, NORD, PISTE, PORTE, PULPE_CUISINE, SUD } from "./monde";
import { G, HANCHE, PI, alea, borne, debout, k01, lisse, marche, mel, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "./poses";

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
export const FOV_MINI = 33.75;
/** Battement du concert (≈ 124 BPM, le tempo de la musique de marque « rapide »). */
export const BAT = 60 / 124;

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
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Cloche 0 → 1 → 0 sur [a, b]. */
export const bosse = (T: number, a: number, b: number) => (T < a || T > b ? 0 : Math.sin((PI * (T - a)) / (b - a)));
/** Tremblement rapide (mixeur, hurlement). */
const vib = (T: number, f: number, g = 0) => Math.sin(T * f + g) * 0.6 + Math.sin(T * f * 1.73 + g * 2.1) * 0.4;

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, fin: number) {
  const T = (s: number, k: number) => t(d, s, k);
  const C = (s: number, k: number) => T(s, k) - AVANCE;
  const e = {
    // S1 — la brosse
    vrrr: T(0, 0),
    finVrrr: tf(d, 0, 0),
    gerard1: T(0, 2),
    cest1: T(0, 3),
    brosse: T(0, 5),
    manuelle: T(0, 8),
    // S2 — sauf moi
    dans: T(1, 0),
    chaque: T(1, 3),
    objet: T(1, 4),
    bruit2: T(1, 7),
    tout: T(1, 9),
    fait2: T(1, 13),
    sauf: T(1, 14),
    moi: T(1, 15),
    // S3 — la porte
    bonjour: T(2, 0),
    zoe3: T(2, 1),
    griiic: T(2, 3),
    clac: T(2, 4),
    madame3: T(2, 6),
    porte3: T(2, 9),
    neuve: T(2, 11),
    grince: T(2, 14),
    justement: T(2, 16),
    elle3: T(2, 19),
    compte: T(2, 20),
    une3: T(2, 23),
    sansBruit: T(2, 25),
    cest3: T(2, 27),
    triste: T(2, 30),
    // S4 — le vélo
    vroom: T(3, 0),
    vraoum: T(3, 2),
    troisieme: T(3, 4),
    krrrk: T(3, 6),
    vroom2: T(3, 8),
    finVroom2: tf(d, 3, 8),
    gerard4: T(3, 10),
    deux: T(3, 14),
    cest4: T(3, 17),
    velo4: T(3, 19),
    un4: T(3, 21),
    course: T(3, 24),
    virage: T(3, 26),
    iiih: T(3, 28),
    finIiih: tf(d, 3, 28),
    // S5 — le mixeur
    un5: T(4, 0),
    smoothie: T(4, 2),
    brrr5: T(4, 5),
    finBrrr5: tf(d, 4, 5),
    vitres: T(4, 8),
    chat: T(4, 11),
    madame5: T(4, 13),
    une5: T(4, 16),
    banane5: T(4, 17),
    une5b: T(4, 19),
    resistante: T(4, 22),
    je5: T(4, 23),
    mixe: T(4, 25),
    mardi: T(4, 27),
    // S6 — toute la ville
    et6: T(5, 0),
    le6: T(5, 3),
    gp: T(5, 4),
    ding: T(5, 8),
    le6b: T(5, 9),
    lampadaire: T(5, 10),
    bzzz: T(5, 12),
    meme6: T(5, 13),
    bebe: T(5, 15),
    hochet: T(5, 18),
    // S7 — le craquage
    stop: T(6, 0),
    arretez: T(6, 2),
    une7: T(6, 6),
    porte7: T(6, 7),
    un7: T(6, 13),
    velo7: T(6, 14),
    une7b: T(6, 20),
    banane7: T(6, 21),
    tait: T(6, 24),
    griiic7: T(6, 26),
    vroom7: T(6, 27),
    brrr7: T(6, 28),
    vous: T(6, 29),
    non: T(6, 34),
    passion: T(6, 36),
    aaah: T(6, 37),
    finAaah: tf(d, 6, 37),
    // S8 — le plus beau bruit
    cetait: T(7, 0),
    objet8: T(7, 3),
    plus8: T(7, 5),
    beau: T(7, 7),
    vie: T(7, 11),
    encore1: T(7, 12),
    encore2: T(7, 14),
    etla: T(7, 16),
    toute: T(7, 18),
    hurle: T(7, 22),
    meme8: T(7, 25),
    portes8: T(7, 27),
    // S9 — la cheffe
    bon: T(8, 0),
    les9: T(8, 1),
    portes9: T(8, 2),
    signal: T(8, 5),
    les9b: T(8, 6),
    velos: T(8, 7),
    avecmoi: T(8, 9),
    et9: T(8, 10),
    maintenant: T(8, 11),
    zoe9: T(8, 13),
    machine: T(8, 19),
    points: T(8, 23),
    essorage: T(8, 24),
    ettoi: T(8, 25),
    que9: T(8, 30),
    mieux: T(8, 34),
  };
  const cuts = { scene: Array.from({ length: 9 }, (_, s) => C(s, 0) - 0.005) };
  // les PORTES qui claquent EN RYTHME (S8 « Même les portes », S9 : un coup « à mon signal », puis le concert)
  const clacs: number[] = [];
  for (let x = e.meme8 - 0.05; x < cuts.scene[8] - 0.1; x += BAT) clacs.push(x);
  clacs.push(e.signal + 0.42);
  for (let x = e.maintenant + 0.05; x < fin - 0.4; x += BAT) clacs.push(x);
  return {
    ...e,
    cuts,
    fin,
    /** S3 : la porte s'ouvre à la bouche (griiic → clac) puis claque */
    ouvre3: e.griiic + 0.05,
    claque3: e.clac + 0.03,
    caresse3: e.compte - 0.1,
    /** S4 : Gérard pédale à deux à l'heure ; la poussette double ; le virage « moto » */
    pousse4: e.vroom2 - 0.55,
    /** S5 : le mixeur (BRRRAAANG) : vitres, pétales, le chat qui décolle puis retombe */
    mixe5: e.brrr5 - 0.04,
    finMixe5: e.finBrrr5 + 0.15,
    petales5: e.brrr5 + 0.45,
    chat5: e.brrr5 + 0.75,
    chatRetombe5: e.je5 + 0.15,
    /** S6 : le toast qui saute (« ding »), le lampadaire qui grésille (« bzzz »), le hochet */
    toast6: e.ding - 0.06,
    bz6: e.bzzz - 0.05,
    hochet6: e.hochet - 0.1,
    /** S7 : le HURLEMENT (cymbale + grosse caisse), les pigeons qui s'envolent, les vitres */
    cri7: e.aaah,
    finCri7: e.finAaah,
    pigeons7: e.aaah + 0.18,
    /** S8 : le SILENCE (disque rayé à son début) puis la ville hurle en chœur */
    silence8: e.finAaah + 0.08,
    choeur8: e.hurle - 0.05,
    clacs,
    /** S9 : Zoé monte sur la fontaine ; ses coups de FOUET ; la ville tourne comme un tambour de machine (ESSORAGE) */
    monte9: e.bon - 0.55,
    sur9: e.bon + 0.35,
    fouet9: [e.signal + 0.3, e.avecmoi, e.maintenant],
    essore9: e.essorage + 0.35,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}
/** Vitesse de rotation de la ville pendant l'ESSORAGE (angle cumulé, rad). */
export function essore(e: Ev, T: number): number {
  const u = T - e.essore9;
  if (u <= 0) return 0;
  return 1.2 * u * u + 0.8 * u;
}
/** Ouverture (0..1) des portes de la rue pendant le concert (claquent en rythme) ; `i` décale un peu chaque porte. */
export function porteRythme(e: Ev, T: number, i: number): number {
  if (T < e.clacs[0] - 0.4) return 0;
  let a = 0;
  for (const c of e.clacs) {
    // chaque battement : la porte s'ouvre (0,22 s avant) et CLAQUE pile sur le temps
    const u = T - (c - 0.24) - (i % 3) * 0.012;
    if (u >= 0 && u < 0.24) a = Math.max(a, Math.sin((PI * u) / 0.48));
  }
  return a;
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
      // bruit humain (lettres répétées) : bouche grande ouverte, tenue
      if (/(.)\1\1/i.test(w.texte)) return (Math.floor((u - w.debut) * 7) % 4 === 0 ? 2 : 3) as 2 | 3;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/!/.test(w.texte) || /^[A-ZÉÈÊÀÏ]{2,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "spirale" | "exorbite" | "coeur" | "fou";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste" | "extase" | "hurle" | "moue";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean; travers?: number };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "zoe" | "gerard" | "gondole" | "pulpe" | "boulanger" | "fig" | "bebe";
export type Tient = "rien" | "brosse" | "fouet" | "mixeur" | "cles" | "parapluie" | "sac" | "hochet" | "poussette" | "main";
/** Apparence d'un figurant. coiffure : 0 courts, 1 longs, 2 chignon, 3 casquette, 4 chauve, 5 bonnet. */
export type Look = { haut: string; bas: string; chauss: string; peau: string; cheveux: string; coiffure: number; acc: string; cils: boolean; jupe?: boolean; lunettes?: boolean; moustache?: boolean };
export const LOOKS: Look[] = [
  { haut: "#FF6A4A", bas: "#2E3A59", chauss: "#3A2A20", peau: "#F1C9A5", cheveux: "#3A2416", coiffure: 1, acc: "#F2D27A", cils: true, jupe: true },
  { haut: "#3FC8E8", bas: "#F2F2F2", chauss: "#F4F4F4", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 3, acc: "#FF3A6A", cils: false },
  { haut: "#7BD67A", bas: "#3B3B46", chauss: "#5A3A22", peau: "#8E5A3A", cheveux: "#121010", coiffure: 0, acc: "#F2C230", cils: false, moustache: true },
  { haut: "#C07AE8", bas: "#2A2A34", chauss: "#E8E8E8", peau: "#F4D2B4", cheveux: "#D8B060", coiffure: 2, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#FFD23A", bas: "#5A6E8A", chauss: "#2A2A2A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 4, acc: "#2D6FD0", cils: false, lunettes: true },
  { haut: "#2FB59A", bas: "#E4D6B0", chauss: "#7A3A2A", peau: "#F0C8A8", cheveux: "#9A9AA2", coiffure: 5, acc: "#E85A8A", cils: true, jupe: true },
  { haut: "#F27AA8", bas: "#3A4A6A", chauss: "#F2F2F2", peau: "#B97A52", cheveux: "#241612", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#5A7AE8", bas: "#C8B28A", chauss: "#3A2A1A", peau: "#EDC2A0", cheveux: "#C26A2A", coiffure: 1, acc: "#FFFFFF", cils: true, jupe: true },
];
export type Act = {
  id: string;
  role: Role;
  look?: Look;
  p: V3;
  ry: number;
  /** bascule avant/arrière autour des pieds ; inclinaison latérale (virage « moto ») */
  rx?: number;
  rz?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  droite?: Tient;
  gauche?: Tient;
  /** sur un vélo de course : pédalier (angle), couleur du vélo */
  velo?: { pedale: number; c: string };
  /** Zoé : chignon dressé (0..1) ; Pulpe : choucroute qui tremble (amplitude) */
  dresse?: number;
  tremble?: number;
  /** parapluie : ouverture 0..1 */
  ouvert?: number;
};

// ------------------------------------------------------------------ Squelette (avec inclinaison latérale)
export type Sq = { racine: M4; bassin: M4; torse: M4; tete: M4; brasG: M4; coudeG: M4; brasD: M4; coudeD: M4; jambeG: M4; genouG: M4; jambeD: M4; genouD: M4 };
/** Comme le squelette « bakoutoubo », avec en plus `rz` (inclinaison latérale de tout le corps, autour des pieds). */
export function squeletteA(a: Act): Sq {
  const pose = a.pose;
  const racine = tr(null, a.p, [a.rx ?? 0, a.ry, a.rz ?? 0], a.ech ?? 1, "YXZ");
  const bassin = tr(racine, [0, HANCHE + (pose.y ?? 0), 0]);
  const torse = tr(bassin, [0, 0, 0], [pose.torse ?? 0, 0, pose.roulis ?? 0]);
  const tt = pose.tete ?? [0, 0, 0];
  const tete = tr(torse, [0, 1.0, 0], [tt[1], tt[0], tt[2] ?? 0], 1, "YXZ");
  const bras = (c: 1 | -1, m: Mb) => {
    const b = tr(torse, [c * 0.68, 0.9, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [b, tr(b, [0, -0.4, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const jambe = (c: 1 | -1, m: Mb) => {
    const j = tr(bassin, [c * 0.23, 0, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [j, tr(j, [0, -0.475, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const [brasG, coudeG] = bras(1, pose.bg);
  const [brasD, coudeD] = bras(-1, pose.bd);
  const [jambeG, genouG] = jambe(1, pose.jg);
  const [jambeD, genouD] = jambe(-1, pose.jd);
  return { racine, bassin, torse, tete, brasG, coudeG, brasD, coudeD, jambeG, genouG, jambeD, genouD };
}
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => pt(squeletteA(a).tete, [0, 0.4, 0]);
/** Bouche (monde) d'un acteur : point de départ des bulles. */
export const boucheDe = (a: Act): V3 => pt(squeletteA(a).tete, [0, 0.2, 0.42]);
/** Main (monde) d'un acteur. */
export function mainDe(a: Act, cote: "g" | "d"): V3 {
  const sq = squeletteA(a);
  return pt(tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]), [0, -0.08, 0.04]);
}

// ------------------------------------------------------------------ Déplacements (étapes calées sur les événements)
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
function bouge(l: Etape[], T: number, amp = 1, g = 0): { p: V3; ry: number; pose: Pose; v: number } {
  const P = suivre(l, T);
  const mp = P.v > 0.3 ? marche(P.dist * 3.3, Math.min(1.8, amp * (0.8 + P.v * 0.1))) : null;
  return { p: [P.p[0], 0, P.p[1]], ry: P.ry, pose: mp ?? debout(T, g), v: P.v };
}

// ------------------------------------------------------------------ Poses utilitaires
const croise = (): { bg: Mb; bd: Mb } => ({ bg: G.croise(), bd: G.croise() });
const agite = (T: number, a = 0.7): { bg: Mb; bd: Mb } => ({ bg: [-1.1 + a * Math.sin(T * 19), 0.7, -0.5], bd: [-1.1 - a * Math.sin(T * 19), 0.7, -0.5] });
const auCiel = (T: number, a = 0.2): { bg: Mb; bd: Mb } => ({ bg: [-2.8 + Math.sin(T * 24) * a, 0.5, -0.25], bd: [-2.8 - Math.sin(T * 24) * a, 0.5, -0.25] });
const coeur = (): { bg: Mb; bd: Mb } => ({ bg: [-0.95, -0.45, -1.75], bd: [-0.95, -0.45, -1.75] });
/** Assis sur la selle d'un vélo de course (pédalier d'angle `ph`), buste penché, mains au guidon. */
export function surVelo(ph: number, penche = 0.55): Pose {
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  return { y: 0.32, torse: penche, tete: [0, -penche * 0.8, 0], jg: [-1.05 - 0.45 * s, 0.06, 1.05 + 0.45 * c], jd: [-1.05 + 0.45 * s, 0.06, 1.05 - 0.45 * c], bg: [-1.25 + penche * 0.3, 0.12, -0.35], bd: [-1.25 + penche * 0.3, 0.12, -0.35] };
}
/** Dans la poussette (bébé : assis, petit). */
const assisBebe = (T: number): Pose => ({ y: -0.6, torse: 0, tete: [0.1 * Math.sin(T * 2), 0, 0], jg: [-1.5, 0.05, 0.3], jd: [-1.5, 0.05, 0.3], bg: [-0.6, 0.2, -0.6], bd: [-0.6, 0.2, -0.6] });

// ------------------------------------------------------------------ Le vélo de Gérard (S4) : position le long de la piste
const ZV = (PISTE.z0 + PISTE.z1) / 2 - 0.5;
const V_VELO = 0.42;
/** x de Gérard sur la piste (S4) : il avance à deux à l'heure. */
export function xVelo(e: Ev, T: number): number {
  const t0 = e.cuts.scene[3] - 0.4;
  return -17.4 + V_VELO * Math.max(0, T - t0);
}
/** Le CÔNE du virage : planté là où Gérard se trouve à « Virage ! » (+1 u). */
export const coneX = (e: Ev) => xVelo(e, e.virage) + 1.0;
/** L'escargot de la piste (S4) : il double Gérard. */
export function escargot(e: Ev, T: number): V3 {
  const t0 = e.cuts.scene[3] - 0.4;
  return [-17.9 + 0.62 * Math.max(0, T - t0), 0, ZV - 0.95];
}
/** La poussette qui double Gérard (S4), garée près de la fontaine ensuite. */
export function poussette(e: Ev, T: number): { p: V3; ry: number; v: number } {
  const s = sceneA(e, T);
  if (s === 3) {
    const u = Math.max(0, T - e.pousse4);
    return { p: [-20.5 + 2.4 * u, 0, ZV + 1.05], ry: PI / 2, v: u > 0 ? 2.4 : 0 };
  }
  if (s >= 6) return { p: [-9.4, 0, 2.6], ry: 0.6, v: 0 };
  return { p: [4.2, 0, 2.2], ry: -0.5, v: 0 };
}

// ------------------------------------------------------------------ ZOÉ
const ZOE_FACE_BLASEE = (ouv: number) => F("mifermes", "plat", ouv ? "dents" : "moue", [0.4, 0.3]);
export function zoe(d: DonneesE, T: number): Act {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "zoe", T);
  let p: V3 = [0, 0, 2.4];
  let ry = 0;
  let pose: Pose = debout(T, 0.4);
  let face = ZOE_FACE_BLASEE(ouv);
  let droite: Tient = "rien";
  let dresse = 0;
  let rz = 0;
  if (s === 0) {
    // ---- S1 : en bas du balcon de Gérard, blasée, la tête levée vers lui
    p = [-14.4, 0, -7.0];
    ry = -0.85;
    pose = { ...debout(T, 0.4), ...croise(), tete: [-0.55, -0.42, 0] };
    face = F("mifermes", "plat", ouv ? "dents" : "moue", [-0.5, -0.8]);
    if (T >= e.gerard1 - 0.1) {
      pose = { ...pose, tete: [-0.3, -0.25, 0.08] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "moue", [-0.4, -0.6]);
    }
    if (T >= e.manuelle - 0.1) pose = { ...pose, bg: G.croise(), bd: G.quoi(0.1 * Math.sin(T * 3)), tete: [0.1, -0.1, 0] };
  } else if (s === 1) {
    // ---- S2 : au milieu de la place, face à nous ; « Sauf moi » : bras croisés
    const M = bouge([E0([-3.4, 3.6], PI / 2), E(e.dans + 0.05, e.chaque + 0.3, [0, 2.6], 0)], T, 1);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? M.pose : { ...debout(T, 0.4), bg: G.quoi(0.05 * Math.sin(T * 4)), bd: [-0.4, 0.4, -0.6] };
    face = F("normal", "plat", ouv ? "dents" : "moue", [0, 0]);
    if (T >= e.objet - 0.1) pose = { ...pose, bg: [-1.3, 0.6, -0.4], bd: [-1.3, 0.6, -0.4], tete: [0.5 * Math.sin((T - e.objet) * 1.6), 0, 0] };
    if (T >= e.tout - 0.1) {
      face = F("mifermes", "plat", ouv ? "dents" : "moue", [0, 0]);
      pose = { ...debout(T, 0.4), bg: G.quoi(), bd: G.quoi() };
    }
    if (T >= e.sauf - 0.05) {
      const k = k01(T, e.sauf - 0.05, e.sauf + 0.2);
      pose = { ...debout(T, 0.4), ...croise(), tete: [0, 0.12 * k, 0.18 * k] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
    }
  } else if (s === 2) {
    // ---- S3 : devant la porte de Madame Gondole (mise en scène « théâtre » : de trois quarts, vers nous)
    const M = bouge([E0([0.2, -8.0], -PI / 2), E(e.bonjour - 0.2, e.zoe3 + 0.5, [-4.4, -10.0], -1.1)], T, 1);
    p = M.p;
    ry = M.ry;
    pose = M.pose;
    face = F("normal", "plat", "moue", [-0.5, 0]);
    if (T >= e.griiic) {
      face = F("rond", "haut", "o", [-0.7, 0]);
      pose = { ...debout(T, 0.4), bg: [-0.4, 0.3, -0.4], bd: [-0.4, 0.3, -0.4] };
    }
    if (T >= e.claque3) pose = { ...pose, y: 0.08 * Math.max(0, sursaut(T, e.claque3, 30, 0.15)), bg: [-1.0, 0.6, -1.4], bd: [-1.0, 0.6, -1.4] };
    if (T >= e.madame3 - 0.1) {
      face = F("rond", "un_haut", ouv ? "dents" : "pince", [-0.6, 0]);
      pose = { ...debout(T, 0.4), bg: G.quoi(), bd: G.pointe(0.1 * Math.sin(T * 5)) };
      ry = melA(-1.1, -0.7, k01(T, e.madame3, e.madame3 + 0.3));
    }
    if (T >= e.justement - 0.1) {
      face = F("mifermes", "inquiet", "moue", [-0.6, 0]);
      pose = { ...debout(T, 0.4), ...croise() };
    }
    if (T >= e.une3 - 0.1) {
      // facepalm
      face = F("ferme", "inquiet", "grimace", [0, 0]);
      pose = { ...debout(T, 0.4), bd: [-2.2, 0.05, -2.3], bg: G.croise(), tete: [0, 0.25, 0] };
    }
  } else if (s === 3) {
    // ---- S4 : sur le trottoir ; puis elle marche À CÔTÉ du vélo, à la même vitesse… sans effort
    const xv = xVelo(e, T);
    if (T < e.gerard4 - 0.5) {
      p = [-7.8, 0, 3.9];
      ry = -0.9;
      face = F("mifermes", "plat", "moue", [-0.6, 0]);
      pose = { ...debout(T, 0.4), ...croise(), tete: [-0.3, 0, 0] };
    } else {
      const k = k01(T, e.gerard4 - 0.5, e.gerard4 + 0.4);
      const x = mel(-7.8, xv + 0.9, k);
      p = [x, 0, mel(3.9, ZV - 2.0, k)];
      ry = melA(-0.9, PI / 2, k);
      pose = marche(T * 3.2, 0.55);
      pose = { ...pose, ...croise() };
      face = F("mifermes", "plat", ouv ? "dents" : "moue", [-0.6, 0]);
      if (T >= e.cest4 - 0.1) {
        ry = melA(PI / 2, -0.3, k01(T, e.cest4 - 0.1, e.cest4 + 0.2));
        pose = { ...debout(T, 0.4), bg: G.croise(), bd: G.pointe(0.08 * Math.sin(T * 6)) };
        face = F("rond", "un_haut", ouv ? "dents" : "pince", [-0.5, 0]);
        p = [xVelo(e, e.cest4) + 0.9, 0, ZV - 2.0];
      }
      if (T >= e.virage - 0.1) {
        face = F("ferme", "inquiet", "moue", [0, 0]);
        pose = { ...debout(T, 0.4), bd: [-2.2, 0.05, -2.3], bg: G.croise(), tete: [0, 0.25, 0] };
      }
    }
  } else if (s === 4) {
    // ---- S5 : devant la cuisine de Madame Pulpe
    const M = bouge([E0([2.4, -7.2], 2.4), E(e.un5 - 0.2, e.smoothie + 0.3, [5.2, -9.4], 1.9)], T, 1);
    p = M.p;
    ry = M.ry;
    pose = M.pose;
    face = F("normal", "plat", "moue", [0.5, 0]);
    if (T >= e.mixe5) {
      // le souffle du mixeur : elle se protège, cheveux au vent
      const k = Math.min(1, (T - e.mixe5) / 0.15) * (1 - k01(T, e.finMixe5, e.finMixe5 + 0.3));
      p = [p[0] - 0.25 * k, 0, p[2] + 0.2 * k];
      pose = { ...debout(T, 0.4), torse: -0.18 * k, bg: [-2.0, 0.3, -1.6], bd: [-2.0, 0.3, -1.6], tete: [0, 0.2 * k, 0] };
      face = F("plisse", "inquiet", "grimace", [0, 0]);
      dresse = 0.4 * k;
    }
    if (T >= e.vitres - 0.1) {
      face = F("exorbite", "haut", ouv ? "beant" : "o", [0.3, -0.6]);
      pose = { ...debout(T, 0.4), bg: G.pointe(), bd: [-0.3, 0.5, -0.5], tete: [0, -0.35, 0] };
    }
    if (T >= e.chat - 0.1) {
      pose = { ...debout(T, 0.4), bg: [-2.6, 0.2, -0.2], bd: [-0.4, 0.5, -0.6], tete: [0.3, -0.7, 0] };
      face = F("exorbite", "haut", ouv ? "beant" : "o", [0.2, -1]);
    }
    if (T >= e.madame5 - 0.1) {
      ry = melA(1.9, 0.9, k01(T, e.madame5 - 0.1, e.madame5 + 0.2));
      pose = { ...debout(T, 0.4), bg: G.quoi(), bd: [-1.6, 0.3, -0.3] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.6, 0], { veine: T >= e.une5 });
    }
    if (T >= e.une5b - 0.1) {
      face = F("mifermes", "plat", "moue", [0.6, 0]);
      pose = { ...debout(T, 0.4), ...croise() };
    }
    if (T >= e.mixe - 0.1) face = F("points", "un_haut", "pince", [0.6, 0]);
  } else if (s === 5) {
    // ---- S6 : elle traverse la place ; grille-pain, lampadaire, puis la poussette du bébé
    const pp = poussette(e, T).p;
    const M = bouge([E0([-7.0, 1.4], PI / 2), E(e.et6, e.gp + 0.6, [-3.0, 2.6], 0.4), E(e.lampadaire, e.meme6 - 0.1, [pp[0] - 1.7, pp[2] + 0.4], 1.2)], T, 1.1);
    p = M.p;
    ry = M.ry;
    pose = M.v > 0.3 ? M.pose : { ...debout(T, 0.4), ...croise() };
    face = F("mifermes", "plat", ouv ? "dents" : "moue", [0.2, 0]);
    if (T >= e.meme6 - 0.1) {
      pose = { ...debout(T, 0.4), torse: 0.45, bg: [-0.8, 0.3, -0.6], bd: [-0.4, 0.4, -0.6], tete: [0, 0.3, 0] };
      face = F("points", "un_haut", ouv ? "dents" : "pince", [0.6, 0.5]);
    }
  } else if (s === 6) {
    // ---- S7 : le CRAQUAGE au milieu de la place
    p = [0, 0, 2.4];
    ry = 0;
    face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
    pose = { ...debout(T, 0.4), ...auCiel(T, 0.35) };
    if (T >= e.une7 - 0.1) {
      ry = melA(0, -1.0, k01(T, e.une7 - 0.1, e.une7 + 0.15));
      pose = { ...debout(T, 0.4), bd: G.pointe(0.1 * Math.sin(T * 9)), bg: agite(T).bg };
    }
    if (T >= e.un7 - 0.1) {
      ry = melA(-1.0, 2.4, k01(T, e.un7 - 0.1, e.un7 + 0.2));
      pose = { ...debout(T, 0.4), bd: G.pointe(0.1 * Math.sin(T * 9)), bg: agite(T).bg };
    }
    if (T >= e.une7b - 0.1) {
      ry = melA(2.4, 1.0, k01(T, e.une7b - 0.1, e.une7b + 0.2));
      pose = { ...debout(T, 0.4), bg: G.pointe(0.1 * Math.sin(T * 9)), bd: agite(T).bd };
    }
    if (T >= e.griiic7 - 0.3) {
      // chaque réponse « en petit » : elle se tourne vers l'auteur, crispée
      const cible = T < e.vroom7 - 0.2 ? -1.0 : T < e.brrr7 - 0.2 ? 2.6 : 1.0;
      ry = melA(ry, cible, 1);
      pose = { ...debout(T, 0.4), bg: [-0.2, 0.3, -0.3], bd: [-0.2, 0.3, -0.3] };
      face = F("furie", "colere", "dents", [0, 0], { veine: true });
    }
    if (T >= e.vous - 0.1) {
      ry = 2.75;
      pose = { ...debout(T, 0.4), bg: G.hanche(), bd: G.quoi(0.05 * Math.sin(T * 8)), torse: 0.12 };
      face = F("furie", "colere", ouv ? "dents" : "grimace", [0, 0], { veine: true });
    }
    if (T >= e.non - 0.1) face = F("furie", "colere", "tremble", [0, 0], { veine: true });
    if (T >= e.aaah - 0.12) {
      // le HURLEMENT : face à nous, poings serrés, tête en arrière, chignon dressé, tout le corps vibre
      const k = k01(T, e.aaah - 0.12, e.aaah + 0.06);
      ry = melA(2.75, 0, k);
      const v = vib(T, 70) * 0.04 * k;
      p = [v, 0, 2.4];
      pose = { ...debout(T, 0.4), torse: -0.12 * k, tete: [0, -0.25 * k, v], bg: [0.15, 0.55, -0.4], bd: [0.15, 0.55, -0.4], jg: [0, 0.12], jd: [0, 0.12] };
      face = F("fou", "colere", "hurle", [0, 0], { veine: true, travers: 0.18 });
      dresse = k;
      if (T > e.finCri7 + 0.05) {
        dresse = 1 - k01(T, e.finCri7 + 0.6, e.finCri7 + 1.6) * 0.5;
        face = F("grand", "haut", "o", [0, 0], { sueur: true, travers: 0.18 });
        pose = { ...debout(T, 0.4), bg: [-0.2, 0.4, -0.3], bd: [-0.2, 0.4, -0.3] };
      }
    }
  } else if (s === 7) {
    // ---- S8 : le silence ; tout le monde la fixe ; puis elle raconte (face à nous) ; la ville hurle avec elle
    p = [0, 0, 2.4];
    ry = 0;
    dresse = 0.5;
    face = F("grand", "haut", "o", [0, 0], { sueur: true, travers: 0.18 });
    pose = { ...debout(T, 0.4), bg: [-0.2, 0.4, -0.3], bd: [-0.2, 0.4, -0.3] };
    if (T >= e.objet8) face = F("points", "inquiet", "pince", [-0.6, 0], { sueur: true, travers: 0.18 });
    if (T >= e.etla - 0.1) {
      face = F("mifermes", "plat", ouv ? "dents" : "moue", [0, 0], { travers: 0.18 });
      pose = { ...debout(T, 0.4), bg: G.quoi(), bd: [-0.3, 0.4, -0.5] };
    }
    if (T >= e.choeur8) {
      face = F("fou", "colere", "hurle", [0, 0], { travers: 0.18 });
      pose = { ...debout(T, 0.4), ...auCiel(T, 0.15) };
      dresse = 1;
      if (T >= e.meme8 - 0.1) face = F("mifermes", "plat", ouv ? "dents" : "moue", [0.6, 0], { travers: 0.18 });
    }
  } else {
    // ---- S9 : sur la fontaine, CHEFFE D'ORCHESTRE au fouet de cuisine
    droite = "fouet";
    const sur = FONTAINE.socle;
    const fc: V3 = [FONTAINE.c[0], 0, FONTAINE.c[1]];
    if (T < e.sur9) {
      const k = k01(T, e.monte9 - 0.4, e.sur9);
      const h = bosse(T, e.monte9 + 0.2, e.sur9 + 0.05) * 0.6;
      p = [0, mel(0, sur, k) + h, mel(2.4, fc[2], k)];
      ry = melA(PI, 0, k01(T, e.sur9 - 0.25, e.sur9));
      pose = k < 1 ? marche(T * 9, 1.2) : debout(T, 0.4);
    } else {
      p = [fc[0], sur, fc[2]];
      ry = 0;
      // battue : le fouet dessine la mesure ; gros coups sur les signaux
      const ph = (T * 2 * PI) / (BAT * 2);
      let leve = 0.35 * Math.sin(ph);
      for (const tf of e.fouet9) leve += -1.0 * Math.exp(-Math.max(0, T - tf) / 0.12) * (T >= tf - 0.18 ? (T < tf ? (T - tf + 0.18) / 0.18 : 1) : 0);
      pose = { ...debout(T, 0.4), bd: [-2.1 + leve, -0.25, -0.35], bg: [-1.5 + 0.25 * Math.sin(ph + 1), 0.55, -0.4], torse: 0.04 };
      face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0, 0], { travers: 0.12 });
    }
    if (T >= e.zoe9 - 0.1) {
      face = F("rond", "haut", "o", [0.6, 0.3], { travers: 0.12 });
      pose = { ...debout(T, 0.4), bd: [-0.9, 0.2, -0.5], bg: [-0.4, 0.4, -0.5] };
    }
    if (T >= e.points - 0.05) {
      // résignée, regard caméra : « … Essorage. »
      face = F("mifermes", "plat", ouv ? "dents" : "moue", [0, 0], { travers: 0.12 });
      pose = { ...debout(T, 0.4), bd: [-1.2, 0.15, -0.6], bg: [-0.3, 0.3, -0.4], tete: [0, 0.05, 0.08] };
    }
    if (T >= e.essore9) {
      // la cheffe lève le fouet et fait tourner : la ville devient tambour de machine
      const a = essore(e, T);
      pose = { ...debout(T, 0.4), bd: [-2.9, 0.1, -0.2], bg: [-0.3, 0.3, -0.4] };
      ry = a * 0.6;
      face = F("mifermes", "plat", ouv ? "dents" : "moue", [0, 0], { travers: 0.12 });
    }
  }
  return { id: "zoe", role: "zoe", p, ry, rz, pose, face, ouv, droite, dresse };
}

// ------------------------------------------------------------------ GÉRARD (marcel blanc, short de cycliste violet, bandeau éponge, moustache)
export function gerard(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "gerard", T);
  const base = { id: "gerard", role: "gerard" as Role, ouv };
  if (s === 0 || s === 1) {
    // ---- S1 : au balcon, brosse à dents MANUELLE, « VRRRRR » à pleine voix
    const p: V3 = [GERARD_BALCON[0], GERARD_BALCON[1], GERARD_BALCON[2]];
    const brosse = T < e.finVrrr + 0.05;
    const v = brosse ? Math.sin(T * 38) : 0;
    let pose: Pose = { ...debout(T, 1.1), bd: [-1.85 + 0.12 * v, 0.55 + 0.1 * v, -1.9], bg: G.hanche(), tete: [0.06 * v, -0.08, 0] };
    let face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
    if (!brosse) {
      // il brandit fièrement sa brosse à dents
      pose = { ...debout(T, 1.1), bd: [-2.6 + 0.08 * Math.sin(T * 5), 0.2, -0.4], bg: G.hanche(), tete: [-0.3, 0, 0] };
      face = F("normal", "haut", "grand_sourire", [-0.5, 0.3]);
    }
    if (s === 1) {
      pose = { ...debout(T, 1.1), bd: [-1.85 + 0.12 * Math.sin(T * 38), 0.55, -1.9], bg: G.hanche() };
      face = F("joie", "haut", "beant", [0, 0]);
    }
    return { ...base, p, ry: 0.32, pose, face, droite: "brosse", ech: 1 };
  }
  if (s === 3) {
    // ---- S4 : le VÉLO DE COURSE, à deux à l'heure ; changement de « vitesse » ; le virage couché comme une moto
    const x = xVelo(e, T);
    const ph = T * 2.2;
    let ry = PI / 2;
    let rz = 0;
    let pose = surVelo(ph, 0.62);
    let face = F("plisse", "fronces", ouv ? "beant" : "dents", [0.6, 0], { sueur: true });
    let gauche: Tient = "rien";
    // le passage de vitesse (« Troisième ! Krrrk ! ») : la main gauche tire un levier imaginaire
    if (T >= e.troisieme - 0.1 && T < e.vroom2 + 0.2) {
      const k = k01(T, e.krrrk - 0.05, e.krrrk + 0.12);
      pose = { ...pose, bg: [mel(-1.6, 0.25, k), 0.35, -1.2] };
      gauche = "main";
    }
    if (T >= e.gerard4 - 0.1) face = F("normal", "fronces", ouv ? "dents" : "pince", [-0.5, 0], { sueur: true });
    if (T >= e.un4 - 0.1 && T < e.virage - 0.1) {
      pose = { ...pose, torse: 0.15, bg: [-2.8, 0.2, -0.2] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.6, 0], { veine: true });
    }
    if (T >= e.virage - 0.1) {
      // VIRAGE : couché à 45°, genou sorti, à 2 km/h, autour du cône
      const k = k01(T, e.virage - 0.1, e.virage + 0.5) * (1 - k01(T, e.finIiih + 0.1, e.finIiih + 0.6));
      rz = -0.62 * k;
      ry = PI / 2 + 0.7 * k01(T, e.virage, e.finIiih + 0.4);
      pose = { ...surVelo(ph, 0.7), jg: [-1.2, 0.75 * k, 1.0] };
      face = F("exorbite", "haut", ouv ? "hurle" : "beant", [0, 0], { sueur: true });
    }
    return { ...base, p: [x, 0, ZV], ry, rz, pose, face, velo: { pedale: ph, c: "#E0202A" }, gauche };
  }
  if (s >= 5) {
    // ---- S6–S9 : avec son vélo sur la place
    let p: V3 = [0.6, 0, -0.6];
    let ry = 0.55;
    let pose: Pose = { ...surVelo(0, 0.2), jd: [0.05, 0.25, 0.1], jg: [-1.05, 0.06, 1.2] };
    let face = F("normal", "haut", "sourire", [0, 0]);
    let velo = { pedale: 0, c: "#E0202A" };
    let rz = 0.08;
    if (s === 5) {
      // il passe au loin, à deux à l'heure
      p = [-14 + 0.42 * (T - e.et6), 0, ZV];
      ry = PI / 2;
      rz = 0;
      pose = surVelo(T * 2.2, 0.62);
      velo = { pedale: T * 2.2, c: "#E0202A" };
      face = F("plisse", "fronces", "dents", [0.6, 0]);
    }
    if (s === 6) {
      if (T >= e.velo7 - 0.1) face = F("grand", "haut", "o", [-0.5, 0]);
      if (T >= e.vroom7 - 0.15) {
        face = F("mifermes", "inquiet", ouv ? "o" : "pince", [-0.3, 0]);
        pose = { ...pose, bd: [-1.3, 0.15, -0.3 + 0.1 * Math.sin(T * 30)] };
      }
      if (T >= e.non - 0.1) {
        pose = { ...pose, ...coeur() };
        face = F("ferme", "doux", ouv ? "dents" : "sourire", [0, 0]);
      }
      if (T >= e.aaah) {
        // soufflé par le cri : en arrière, moustache au vent
        const k = k01(T, e.aaah, e.aaah + 0.2);
        pose = { ...pose, torse: -0.35 * k, bg: [-0.5, 1.2, -0.2], bd: [-0.5, 1.2, -0.2] };
        face = F("exorbite", "haut", "o", [0, 0], { sueur: true });
      }
    }
    if (s === 7) {
      face = F("exorbite", "haut", ouv ? "o" : "o", [0.3, 0]);
      pose = { ...pose, bg: [-0.5, 0.6, -0.3], bd: [-0.5, 0.6, -0.3] };
      if (T >= e.cetait - 0.1 && T < e.plus8) face = F("rond", "haut", ouv ? "dents" : "o", [0.4, 0]);
      if (T >= e.plus8) face = F("coeur", "doux", "sourire", [0, 0]);
      if (T >= e.choeur8) {
        face = F("fou", "haut", "hurle", [0, 0]);
        pose = { ...pose, ...auCiel(T, 0.2), torse: -0.1 };
      }
    }
    if (s === 8) {
      // les vélos, avec Zoé : tour de la fontaine à deux à l'heure (« VROOM »)
      if (T >= e.velos - 0.3) {
        const a = -0.9 + 0.32 * (T - e.velos + 0.3);
        const r = 5.4;
        p = [FONTAINE.c[0] + r * Math.sin(a), 0, FONTAINE.c[1] + r * Math.cos(a)];
        ry = a + PI / 2;
        rz = -0.12;
        pose = surVelo(T * 2.6, 0.55);
        velo = { pedale: T * 2.6, c: "#E0202A" };
        face = F("joie", "haut", "beant", [0, 0]);
      } else face = F("joie", "haut", "grand_sourire", [0, 0]);
      if (T >= e.essore9) ry += essore(e, T);
    }
    return { ...base, p, ry, rz, pose, face, velo };
  }
  return null;
}

// ------------------------------------------------------------------ MADAME GONDOLE (robe à fleurs fuchsia, bigoudis, chaussons)
/** Angle de la porte NEUVE de Madame Gondole (0 fermée, négatif = ouverte vers la place) : à la bouche, par à-coups. */
export function porteGondole(e: Ev, T: number): number {
  const s = sceneA(e, T);
  if (s !== 2) return 0;
  if (T < e.ouvre3) return 0;
  if (T < e.claque3 - 0.14) {
    // par à-coups (chaque « i » du griiic)
    const u = (T - e.ouvre3) / Math.max(0.3, e.claque3 - 0.14 - e.ouvre3);
    const cr = u + 0.035 * Math.sin(u * 2 * PI * 7);
    return -1.45 * borne(cr);
  }
  if (T < e.claque3) return -1.45 * (1 - k01(T, e.claque3 - 0.14, e.claque3));
  return 0.035 * sursaut(T, e.claque3, 40, 0.12);
}
export function gondole(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "gondole", T);
  const base = { id: "gondole", role: "gondole" as Role, ouv };
  const pt0 = MAISONS_N[2].porte;
  if (s === 2) {
    let p: V3 = [pt0 + 1.5, 0, NORD + 2.1];
    let ry = 0.75;
    let pose: Pose = { ...debout(T, 2.0), bd: [-2.6 + 0.4 * Math.sin(T * 12), -0.3, -0.3] };
    let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.5, 0]);
    if (T >= e.ouvre3 - 0.15) {
      // elle tire la porte par à-coups, tout le corps tordu, en faisant « GRIIIIC »
      const a = porteGondole(e, T);
      const k = -a / 1.45;
      const w = Math.sin(T * 44);
      p = [pt0 + 1.3 - 0.9 * k, 0, NORD + 1.3 + 1.0 * k];
      ry = mel(-0.6, 0.6, k);
      pose = { y: -0.22, torse: 0.25 + 0.08 * w, roulis: 0.25 * Math.sin(T * 9), tete: [0.15 * w, -0.2, 0.2 * Math.sin(T * 7)], bg: [-1.4, -0.3, -0.6], bd: [-1.2, -0.5, -0.4], jg: [-0.6, 0.15, 0.9], jd: [0.4, 0.1, 0.4] };
      face = F("plisse", "fronces", ouv ? "beant" : "grimace", [0, 0], { rose: true });
    }
    if (T >= e.claque3 - 0.14) {
      // CLAC ! : coup de hanche et pied qui tape
      const k = k01(T, e.claque3 - 0.14, e.claque3);
      p = [pt0 + 1.3, 0, NORD + 1.3];
      ry = mel(0.6, 0.5, k);
      pose = { ...debout(T, 2.0), roulis: -0.3 * k * (1 - k01(T, e.claque3 + 0.3, e.claque3 + 0.6)), bd: [-1.4, -0.4, -0.3], bg: [0, 0.9 * k, -0.4], jg: [-0.6 * (1 - k01(T, e.claque3, e.claque3 + 0.08)), 0.1, 0.5] };
      face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0.5, 0]);
    }
    if (T >= e.madame3 - 0.1) {
      p = [pt0 + 1.3, 0, NORD + 1.3];
      ry = 0.55;
      pose = { ...debout(T, 2.0), bd: G.hanche(), bg: G.hanche() };
      face = F("normal", "haut", "sourire", [0.6, 0]);
    }
    if (T >= e.justement - 0.1) {
      pose = { ...debout(T, 2.0), bg: G.hanche(), bd: [-1.4, -0.2, -0.5 + 0.2 * Math.sin(T * 6)] };
      face = F("mifermes", "haut", ouv ? "dents" : "smirk", [0.6, 0]);
    }
    if (T >= e.caresse3) {
      // elle caresse sa porte, attendrie
      const k = k01(T, e.caresse3, e.caresse3 + 0.4);
      p = [mel(pt0 + 1.3, pt0 + 0.55, k), 0, mel(NORD + 1.3, NORD + 0.95, k)];
      ry = mel(0.55, -0.9, k);
      pose = { ...debout(T, 2.0), torse: 0.12, bd: [-1.5, -0.1 + 0.25 * Math.sin(T * 5), -0.2], bg: coeur().bg, tete: [0.3, 0.15, 0.2] };
      face = F("ferme", "doux", ouv ? "dents" : "sourire", [0, 0], { rose: true });
    }
    if (T >= e.une3 - 0.1) {
      // tragédienne : main sur le front
      p = [pt0 + 0.55, 0, NORD + 0.95];
      ry = melA(-0.9, 0.5, k01(T, e.une3 - 0.1, e.une3 + 0.25));
      pose = { ...debout(T, 2.0), bg: G.tete(), bd: [-1.2, -0.6, -0.3], torse: -0.1, tete: [0, -0.25, 0] };
      face = F("mifermes", "inquiet", ouv ? "dents" : "triste", [0, -0.5], { larmes: T >= e.triste - 0.2 });
    }
    return { ...base, p, ry, pose, face };
  }
  if (s >= 6) {
    let p: V3 = [-4.0, 0, -0.3];
    let ry = 0.7;
    let pose: Pose = { ...debout(T, 2.0), bg: G.hanche(), bd: G.hanche() };
    let face = F("normal", "haut", "sourire", [0.5, 0]);
    if (s === 6) {
      if (T >= e.porte7 - 0.1) face = F("rond", "haut", "o", [0.6, 0]);
      if (T >= e.griiic7 - 0.15) {
        face = F("mifermes", "inquiet", ouv ? "o" : "pince", [0.4, 0]);
        pose = { ...debout(T, 2.0), bg: [-1.3, -0.4, -0.9], bd: [-1.3, -0.4, -0.9], torse: 0.12 };
      }
      if (T >= e.non - 0.1) {
        pose = { ...debout(T, 2.0), ...coeur() };
        face = F("ferme", "doux", "sourire", [0, 0]);
      }
      if (T >= e.aaah) {
        const k = k01(T, e.aaah, e.aaah + 0.2);
        pose = { ...debout(T, 2.0), torse: -0.3 * k, bg: [-0.3, 1.2, -0.2], bd: [-0.3, 1.2, -0.2] };
        face = F("exorbite", "haut", "o", [0.4, 0], { sueur: true });
      }
    }
    if (s === 7) {
      face = F("exorbite", "haut", "o", [0.5, 0]);
      pose = { ...debout(T, 2.0), bg: [-0.4, 0.5, -0.3], bd: [-0.4, 0.5, -0.3] };
      if (T >= e.plus8 - 0.2) {
        face = F("coeur", "doux", ouv ? "dents" : "extase", [0, 0], { rose: true });
        pose = { ...debout(T, 2.0), ...coeur(), tete: [0, -0.3, 0.2], torse: -0.12 };
      }
      if (T >= e.choeur8) {
        face = F("fou", "haut", "hurle", [0, 0], { rose: true });
        pose = { ...debout(T, 2.0), ...auCiel(T, 0.2) };
      }
    }
    if (s === 8) {
      p = [-4.8, 0, 2.2];
      ry = PI - 0.25;
      face = F("joie", "haut", "beant", [0, 0]);
      pose = { ...debout(T, 2.0), y: 0.06 * Math.abs(Math.sin((T * PI) / BAT)), ...agite(T, 0.4) };
      if (T >= e.essore9) ry += essore(e, T);
    }
    return { ...base, p, ry, pose, face };
  }
  return null;
}

// ------------------------------------------------------------------ MADAME PULPE (tablier vert pomme, choucroute blanche, lunettes, mixeur)
export function pulpe(d: DonneesE, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "pulpe", T);
  const base = { id: "pulpe", role: "pulpe" as Role, ouv };
  if (s === 4) {
    let p: V3 = [PULPE_CUISINE[0], 0, PULPE_CUISINE[2]];
    let ry = 0;
    let pose: Pose = { ...debout(T, 3.0), bg: [-1.1, -0.15, -0.6], bd: [-0.9, 0.3, -0.5] };
    let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.5, 0]);
    let tremble = 0;
    if (T >= e.smoothie - 0.2) pose = { ...pose, bg: [-1.15, -0.05, -0.75], bd: [-1.15, -0.05, -0.75] };
    if (T >= e.mixe5 && T < e.finMixe5) {
      // BRRRRAAAANG : tout le corps vibre avec le mixeur
      const v = vib(T, 80);
      p = [p[0] + 0.07 * v, 0, p[2]];
      pose = { ...debout(T, 3.0), torse: 0.1 + 0.05 * v, roulis: 0.06 * v, tete: [0.05 * v, -0.15, 0.05 * v], bg: [-1.15 + 0.08 * v, -0.05, -0.75], bd: [-1.15 - 0.08 * v, -0.05, -0.75] };
      face = F("fou", "haut", "hurle", [0, 0]);
      tremble = 1;
    }
    if (T >= e.finMixe5) face = F("joie", "haut", "grand_sourire", [-0.5, 0]);
    if (T >= e.une5b - 0.1) {
      face = F("mifermes", "haut", ouv ? "dents" : "smirk", [-0.6, 0]);
      pose = { ...debout(T, 3.0), bg: [-1.15, -0.05, -0.75], bd: G.leve(0.1 * Math.sin(T * 4)) };
    }
    if (T >= e.je5 - 0.1) {
      face = F("ferme", "doux", ouv ? "dents" : "sourire", [0, 0]);
      pose = { ...debout(T, 3.0), bg: [-1.15, -0.05, -0.75], bd: [-1.15, -0.05, -0.75], tete: [0, 0.15 * Math.sin(T * 6), 0] };
    }
    return { ...base, p, ry, pose, face, tremble };
  }
  if (s >= 6) {
    let p: V3 = [4.0, 0, -0.3];
    let ry = -0.7;
    let pose: Pose = { ...debout(T, 3.0), bd: [-0.9, 0.15, -0.7], bg: G.hanche() };
    let face = F("normal", "haut", "sourire", [-0.5, 0]);
    let tremble = 0;
    if (s === 6) {
      if (T >= e.banane7 - 0.1) face = F("rond", "haut", "o", [-0.6, 0]);
      if (T >= e.brrr7 - 0.15) {
        face = F("mifermes", "inquiet", ouv ? "o" : "pince", [-0.4, 0]);
        pose = { ...pose, bd: [-1.0 + 0.04 * vib(T, 60), 0.15, -0.7] };
      }
      if (T >= e.non - 0.1) {
        pose = { ...debout(T, 3.0), bd: [-0.9, 0.15, -0.7], bg: coeur().bg };
        face = F("ferme", "doux", "sourire", [0, 0]);
      }
      if (T >= e.aaah) {
        const k = k01(T, e.aaah, e.aaah + 0.2);
        pose = { ...debout(T, 3.0), torse: -0.3 * k, bg: [-0.3, 1.2, -0.2], bd: [-0.3, 1.2, -0.2] };
        face = F("exorbite", "haut", "o", [-0.4, 0], { sueur: true });
        tremble = 0.5;
      }
    }
    if (s === 7) {
      face = F("exorbite", "haut", "o", [-0.5, 0]);
      pose = { ...debout(T, 3.0), bd: [-0.9, 0.15, -0.7], bg: [-0.4, 0.5, -0.3] };
      if (T >= e.encore1 - 0.1) {
        // « Encore ! Encore ! » : elle saute sur place
        const h = Math.abs(Math.sin(((T - e.encore1) * PI) / 0.42)) * 0.45;
        p = [4.0, h, -0.3];
        pose = { ...debout(T, 3.0), ...auCiel(T, 0.25), jg: [-0.4 * (h > 0.05 ? 1 : 0), 0.1, 0.7 * (h > 0.05 ? 1 : 0)], jd: [-0.4 * (h > 0.05 ? 1 : 0), 0.1, 0.7 * (h > 0.05 ? 1 : 0)] };
        face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
      }
      if (T >= e.etla - 0.1) {
        p = [4.0, 0, -0.3];
        pose = { ...debout(T, 3.0), bd: [-0.9, 0.15, -0.7], bg: G.hanche() };
        face = F("joie", "haut", "grand_sourire", [-0.5, 0]);
      }
      if (T >= e.choeur8) {
        face = F("fou", "haut", "hurle", [0, 0]);
        pose = { ...debout(T, 3.0), bd: [-2.6, 0.2, -0.3], bg: [-2.7, 0.5, -0.2] };
        tremble = 1;
      }
    }
    if (s === 8) {
      p = [4.6, 0, 2.0];
      ry = PI + 0.3;
      pose = { ...debout(T, 3.0), bd: [-2.2 + 0.2 * Math.sin((T * PI) / BAT), 0.2, -0.4], bg: G.hanche() };
      face = F("joie", "haut", "grand_sourire", [0, 0]);
      tremble = 0.4;
      if (T >= e.zoe9 - 0.15) {
        // « Zoé ! Tu nous fais la machine à laver ? » : main en porte-voix
        pose = { ...debout(T, 3.0), bd: [-1.0, 0.15, -0.7], bg: G.bouche() };
        face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, 0.3]);
      }
      if (T >= e.essore9) ry += essore(e, T);
    }
    return { ...base, p, ry, pose, face, droite: "mixeur", tremble };
  }
  return null;
}

// ------------------------------------------------------------------ Figurants (boulanger, homme-lampadaire, passants, parent, bébé, cyclistes)
function fig(id: string, role: Role, look: Look | undefined, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act {
  return { id, role, look, p, ry, pose, face, ouv: 0, ...o };
}
/** Crie en chœur (S8) ou bat la mesure (S9) ; tourne sur lui-même à l'essorage. */
function foule(e: Ev, T: number, g: number, a: Act): Act {
  const s = sceneA(e, T);
  if (s === 6 && T >= e.aaah) {
    const k = k01(T, e.aaah, e.aaah + 0.2);
    return { ...a, pose: { ...debout(T, g), torse: -0.28 * k, bg: [-0.3, 1.1, -0.2], bd: [-0.3, 1.1, -0.2] }, face: F("exorbite", "haut", "o", [0, 0]), droite: a.droite === "poussette" ? "poussette" : "rien" };
  }
  if (s === 7) {
    if (T >= e.choeur8) return { ...a, pose: { ...debout(T, g), ...auCiel(T + g, 0.2) }, face: F("fou", "haut", "hurle", [0, 0]), ouv: 3, droite: a.droite === "poussette" ? "poussette" : "rien" };
    return { ...a, face: F("exorbite", "haut", "o", [0, 0]) };
  }
  if (s === 8) {
    const r = { ...a, pose: { ...debout(T, g), y: 0.05 * Math.abs(Math.sin((T * PI) / BAT + g)), ...agite(T + g, 0.35) }, face: F("joie", "haut", "beant", [0, 0]), ouv: 3 };
    if (T >= e.essore9) r.ry += essore(e, T) * (0.9 + 0.2 * alea(g * 7));
    return r;
  }
  return a;
}
export function figurants(d: DonneesE, T: number): Act[] {
  const e = d.e;
  const s = sceneA(e, T);
  const out: Act[] = [];
  const BOUL: Look = { haut: "#FBFBF8", bas: "#F2F2EE", chauss: "#3A2A20", peau: "#F0C09A", cheveux: "#5A3A1A", coiffure: 0, acc: "#FFFFFF", cils: false, moustache: true };
  const LAMP: Look = { haut: "#FF8A3A", bas: "#6A8A4A", chauss: "#F2F2F2", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 3, acc: "#E83A6A", cils: false };
  // ---- le BOULANGER et son grille-pain (« DING »)
  {
    let p: V3 = [BOULANGER[0], 0, BOULANGER[2]];
    let ry = 0.35;
    let pose: Pose = { ...debout(T, 5.0), bg: G.hanche(), bd: [-0.8, 0.2, -0.6] };
    let face = F("normal", "haut", "sourire", [0, 0]);
    let ouv = 0;
    if (s === 5 && T >= e.toast6 - 0.5) {
      // il penche la tête vers le grille-pain… le toast saute : « DING ! » (à la bouche)
      const k = k01(T, e.toast6 - 0.05, e.toast6 + 0.08);
      pose = { ...debout(T, 5.0), torse: 0.3 * (1 - k), bg: G.hanche(), bd: [-1.2 - 1.0 * k, 0.1, -0.3] };
      face = k > 0.3 ? F("joie", "haut", "beant", [0, 0]) : F("plisse", "fronces", "pince", [0.6, 0.6]);
      ouv = T >= e.toast6 && T < e.toast6 + 0.6 ? 3 : 0;
    }
    if (s >= 6) {
      p = [-6.8, 0, 0.6];
      ry = 0.45;
    }
    out.push(foule(e, T, 5.0, fig("boulanger", "boulanger", BOUL, p, ry, pose, face, { ouv })));
  }
  // ---- l'HOMME-LAMPADAIRE (« BZZZ »)
  {
    let p: V3 = [LAMPE_BZ[0] - 0.9, 0, LAMPE_BZ[1] + 0.7];
    let ry = -0.25;
    let pose: Pose = { ...debout(T, 6.0), bg: [-0.2, 0.2, -0.2], bd: [-0.2, 0.2, -0.2] };
    let face = F("mifermes", "plat", "pince", [0, 0]);
    let ouv = 0;
    if (s === 5 && T >= e.bz6 - 0.2 && T < e.bz6 + 1.6) {
      // raide comme un poteau, il bourdonne, les yeux plissés
      const v = vib(T, 90) * 0.012;
      pose = { ...debout(T, 6.0), bg: [0, 0.05, 0], bd: [0, 0.05, 0], tete: [v, 0, v] };
      face = F("plisse", "fronces", "dents", [0, 0]);
      ouv = 1;
    }
    if (s >= 6) {
      p = [6.9, 0, 0.8];
      ry = -0.5;
    }
    out.push(foule(e, T, 6.0, fig("lampiste", "fig", LAMP, p, ry, pose, face, { ouv })));
  }
  // ---- les passants de S2 (et de la foule) : clés, parapluie, sac
  const passants: Array<{ id: string; look: Look; a: V3; ry: number; tient: Tient; f: V3; fry: number }> = [
    { id: "p-cles", look: LOOKS[0], a: [-4.4, 0, 0.2], ry: 0.55, tient: "cles", f: [-9.0, 0, 0.6], fry: 0.6 },
    { id: "p-parapluie", look: LOOKS[2], a: [4.6, 0, 0.0], ry: -0.55, tient: "parapluie", f: [9.4, 0, 1.0], fry: -0.6 },
    { id: "p-sac", look: LOOKS[1], a: [-2.6, 0, -0.6], ry: 0.2, tient: "sac", f: [-11.2, 0, 2.4], fry: 0.8 },
  ];
  passants.forEach((q, i) => {
    let p: V3 = q.a;
    let ry = q.ry;
    let pose: Pose = debout(T, 7 + i);
    let face = F("joie", "haut", "grand_sourire", [0, 0]);
    let ouv = 0;
    let ouvert = 0;
    if (s === 0) {
      // ils traversent au loin, derrière Zoé
      p = [-24 + 2.0 * i + 1.1 * T, 0, -9 + 1.6 * i];
      ry = PI / 2;
      pose = marche(T * 6 + i, 1);
    } else if (s === 1 || s === 5) {
      // chacun imite son objet, à la bouche
      const ph = (T * 2.4 + i * 0.7) % 2.2;
      ouv = ph < 0.8 ? 3 : 0;
      if (q.tient === "cles") pose = { ...debout(T, 7 + i), bd: [-1.6 + 0.25 * Math.sin(T * 20), 0.2, -0.6] };
      if (q.tient === "parapluie") {
        ouvert = ph < 0.25 ? ph / 0.25 : ph < 1.6 ? 1 : 1 - (ph - 1.6) / 0.6;
        pose = { ...debout(T, 7 + i), bd: [-2.3, 0.2, -0.5] };
      }
      if (q.tient === "sac") pose = { ...debout(T, 7 + i), bd: [-1.0, 0.3, -0.9], bg: [-1.0 + 0.5 * Math.sin(T * 8), 0.3, -0.9] };
      face = ouv ? F("joie", "haut", "beant", [0, 0]) : F("joie", "haut", "grand_sourire", [0, 0]);
    } else if (s >= 6) {
      p = q.f;
      ry = q.fry;
      ouvert = q.tient === "parapluie" ? 1 : 0;
    } else {
      p = [q.a[0] + 30, 0, q.a[2] - 40];
    }
    out.push(foule(e, T, 7 + i, fig(q.id, "fig", q.look, p, ry, pose, face, { ouv, droite: s >= 6 && s !== 8 ? "rien" : q.tient, ouvert })));
  });
  // ---- le PARENT et la POUSSETTE (le bébé imite son hochet)
  {
    const P = poussette(e, T);
    const p: V3 = [P.p[0] - Math.sin(P.ry) * 1.5, 0, P.p[2] - Math.cos(P.ry) * 1.5];
    const pose: Pose = P.v > 0.2 ? { ...marche(T * 9, 1.2), bg: [-1.2, 0.1, -0.2], bd: [-1.2, 0.1, -0.2] } : { ...debout(T, 9), bg: [-1.2, 0.1, -0.2], bd: [-1.2, 0.1, -0.2] };
    const face = s === 3 ? F("normal", "plat", "sourire", [0.6, 0]) : F("joie", "haut", "sourire", [0, 0]);
    out.push(foule(e, T, 9, fig("parent", "fig", LOOKS[3], p, P.ry, pose, face, { droite: "poussette" })));
    // le bébé (assis dans la poussette)
    const bb: V3 = [P.p[0], 0.62, P.p[2]];
    let poseB = assisBebe(T);
    let faceB = F("joie", "haut", "grand_sourire", [0, 0]);
    let ouvB = 0;
    let droiteB: Tient = "hochet";
    if (s === 5 && T >= e.hochet6 - 0.4) {
      const v = Math.sin(T * 30);
      poseB = { ...assisBebe(T), bd: [-2.2 + 0.4 * v, 0.2, -0.4] };
      faceB = F("joie", "haut", "beant", [0, 0]);
      ouvB = Math.floor(T * 12) % 2 ? 3 : 2;
    }
    if (s === 8) {
      poseB = { ...assisBebe(T), bd: [-2.4 + 0.4 * Math.sin((T * 2 * PI) / BAT), 0.2, -0.4] };
      faceB = F("joie", "haut", "beant", [0, 0]);
      ouvB = 3;
    }
    if (s === 6 && T >= e.aaah) faceB = F("exorbite", "haut", "o", [0, 0]);
    if (s === 7 && T >= e.choeur8) {
      faceB = F("fou", "haut", "hurle", [0, 0]);
      droiteB = "rien";
    }
    out.push(fig("bebe", "bebe", undefined, bb, P.ry, poseB, faceB, { ech: 0.42, ouv: ouvB, droite: droiteB }));
  }
  // ---- deux cyclistes (S9 : « Les vélos, avec moi ») qui tournent autour de la fontaine
  if (s === 8 && T >= e.velos - 0.3) {
    for (let i = 0; i < 2; i++) {
      const a = -0.9 + 0.32 * (T - e.velos + 0.3) - 1.4 * (i + 1);
      const r = 5.4;
      const p: V3 = [FONTAINE.c[0] + r * Math.sin(a), 0, FONTAINE.c[1] + r * Math.cos(a)];
      let ry = a + PI / 2;
      if (T >= e.essore9) ry += essore(e, T);
      out.push(fig(`cycliste${i}`, "fig", LOOKS[5 + i], p, ry, surVelo(T * 2.6 + i, 0.5), F("joie", "haut", "beant", [0, 0]), { rz: -0.12, ouv: 3, velo: { pedale: T * 2.6 + i, c: i ? "#2E7AE8" : "#2FB55A" } }));
    }
  }
  return out;
}

const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesE, T: number): Act[] {
  const cle = `${T.toFixed(4)}`;
  let l = memoA.get(cle);
  if (!l) {
    l = [zoe(d, T), gerard(d, T), gondole(d, T), pulpe(d, T), ...figurants(d, T)].filter((a): a is Act => !!a);
    if (memoA.size > 400) memoA.clear();
    memoA.set(cle, l);
  }
  return l;
}
export const acteur = (d: DonneesE, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;

// ------------------------------------------------------------------ Objets animés (pur)
/** Le CHAT orange de Madame Pulpe : posé sur le comptoir, DÉCOLLE au mixeur, plane, retombe à plat. */
export function chat(e: Ev, T: number): { p: V3; ry: number; vol: number; herisse: number } {
  const base: V3 = [CHAT[0], CHAT[1], CHAT[2]];
  if (T < e.chat5) return { p: base, ry: -0.6, vol: 0, herisse: T >= e.mixe5 ? 0.5 : 0 };
  if (T < e.chatRetombe5) {
    // fusée : monte vite, freine, plane en haut en tournoyant lentement
    const u = T - e.chat5;
    const h = 7.2 * (1 - Math.exp(-u / 0.45));
    return { p: [base[0] + 0.6 * Math.sin(u * 0.8), base[1] + h, base[2] + 0.4 * u / (1 + u)], ry: -0.6 + u * 1.3, vol: 1, herisse: 1 };
  }
  const u = T - e.chatRetombe5;
  const hHaut = 7.2 * (1 - Math.exp(-(e.chatRetombe5 - e.chat5) / 0.45));
  const h = Math.max(0, hHaut - 12 * u * u - 1.5 * u);
  return { p: [base[0], base[1] + h, base[2] + 0.4], ry: -0.6, vol: h > 0.02 ? 1 : 0, herisse: h > 0.02 ? 1 : 0.6 };
}
/** Vibration des vitres (amplitude 0..1) : mixeur (S5), hurlement (S7), chœur (S8). */
export function vitres(e: Ev, T: number): number {
  let k = 0;
  if (T >= e.mixe5 - 0.05 && T < e.finMixe5 + 1.4) k = Math.max(k, T < e.finMixe5 ? 1 : 1 - (T - e.finMixe5) / 1.4);
  if (T >= e.cri7 && T < e.finCri7 + 0.8) k = Math.max(k, T < e.finCri7 ? 1 : 1 - (T - e.finCri7) / 0.8);
  if (T >= e.choeur8 && T < e.cuts.scene[8]) k = Math.max(k, 0.7);
  return k;
}
/** Les pétales de la fleur du comptoir (soufflés par le mixeur). */
export function petales(e: Ev, T: number): Array<{ p: V3; r: number; o: number }> {
  const out: Array<{ p: V3; r: number; o: number }> = [];
  const u = T - e.petales5;
  if (u < 0 || u > 3.0) return out;
  for (let i = 0; i < 8; i++) {
    const a = alea(i + 3) * 2 * PI;
    const v = 1.2 + 1.6 * alea(i + 11);
    out.push({ p: [FLEUR_P[0] + Math.cos(a) * v * u + 0.8 * u, FLEUR_P[1] + 0.5 + 1.4 * u - 0.9 * u * u, FLEUR_P[2] + Math.sin(a) * 0.4 * v * u + 0.6 * u], r: u * 4 + i, o: 1 - u / 3 });
  }
  return out;
}
const FLEUR_P: V3 = [6.3, COMPTOIR.h, NORD + 2.1];
/** Combien de pétales restent sur la fleur. */
export const petalesRestants = (e: Ev, T: number) => (T < e.petales5 ? 6 : 0);
/** Les PIGEONS de la place : picorent, puis s'envolent au hurlement (S7) et ne reviennent qu'en S9. */
export function pigeons(e: Ev, T: number): Array<{ p: V3; ry: number; vol: number; aile: number }> {
  const out: Array<{ p: V3; ry: number; vol: number; aile: number }> = [];
  const s = sceneA(e, T);
  for (let i = 0; i < 9; i++) {
    const x0 = -9 + 2.3 * i + 0.8 * alea(i);
    const z0 = 3.6 + 2.2 * alea(i + 5) + (i % 2 ? 0.6 : 0);
    if (s === 6 && T >= e.pigeons7 && T < e.pigeons7 + 4) {
      const u = T - e.pigeons7 - 0.04 * i;
      const k = Math.max(0, u);
      out.push({ p: [x0 + (alea(i + 9) - 0.5) * 6 * k, 0.15 + 5.5 * k + 1.5 * k * k, z0 - 4 * k], ry: alea(i) * 6, vol: 1, aile: Math.sin(T * 40 + i) });
      continue;
    }
    if (s === 7) continue;
    const pic = Math.max(0, Math.sin(T * 3 + i * 1.7));
    out.push({ p: [x0 + 0.15 * Math.sin(T * 0.7 + i), 0.15, z0], ry: alea(i) * 6 + 0.3 * Math.sin(T + i), vol: 0, aile: pic });
  }
  return out;
}
/** Le TOAST du grille-pain (S6) : il saute au « ding ». */
export function toast(e: Ev, T: number): number {
  const u = T - e.toast6;
  if (u < 0) return 0;
  return Math.max(0, 2.2 * u - 4.9 * u * u) + (u > 0.45 ? 0.35 : 0.35 * Math.min(1, u / 0.06));
}
/** Le lampadaire « BZZZ » grésille (intensité de la lampe 0..1). */
export function lampeBz(e: Ev, T: number): number {
  const s = sceneA(e, T);
  if (s !== 5 || T < e.bz6 - 0.2 || T > e.bz6 + 1.6) return 1;
  return Math.floor(T * 24) % 3 === 0 ? 0.25 : 1.15;
}

// ------------------------------------------------------------------ LES BULLES D'ONOMATOPÉES (signature visuelle de la règle)
export type Bulle = { t0: number; t1: number; txt: string; qui?: string; at?: V3; c: string; taille: number; cote: number; dy?: number };
const memoB = new WeakMap<Ev, Bulle[]>();
export function bulles(e: Ev): Bulle[] {
  let l = memoB.get(e);
  if (l) return l;
  const J = "#FFE14A";
  const R_ = "#FF4A5A";
  const B = "#5AD0FF";
  const V = "#7BE05A";
  const Ro = "#FF8AD0";
  const O = "#FF9A2A";
  l = [
    { t0: e.vrrr, t1: e.finVrrr + 0.35, txt: "VRRRR", qui: "gerard", c: J, taille: 2.6, cote: 1 },
    // S2 : chacun fait le bruit de son objet
    { t0: e.dans - 0.1, t1: e.chaque + 0.2, txt: "CLIC CLIC", qui: "p-cles", c: B, taille: 1.9, cote: -1 },
    { t0: e.chaque, t1: e.bruit2 + 0.2, txt: "FLOP !", qui: "p-parapluie", c: V, taille: 1.9, cote: 1 },
    { t0: e.objet + 0.2, t1: e.tout, txt: "ZIIIP", qui: "p-sac", c: Ro, taille: 1.8, cote: -1 },
    { t0: e.bruit2, t1: e.fait2, txt: "VRRR", qui: "gerard", c: J, taille: 2.0, cote: 1 },
    { t0: e.fait2 - 0.2, t1: e.moi + 0.4, txt: "CHIK CHIK", qui: "bebe", c: O, taille: 1.5, cote: 1 },
    // S3 : la porte
    { t0: e.griiic, t1: e.clac - 0.02, txt: "GRIIIC…", qui: "gondole", c: Ro, taille: 2.5, cote: 1 },
    { t0: e.clac, t1: e.clac + 0.7, txt: "CLAC !", qui: "gondole", c: R_, taille: 2.4, cote: 1 },
    // S4 : le vélo
    { t0: e.vroom, t1: e.vraoum - 0.05, txt: "VROOOM", qui: "gerard", c: O, taille: 2.6, cote: -1 },
    { t0: e.vraoum, t1: e.troisieme, txt: "VRAOUM", qui: "gerard", c: J, taille: 2.4, cote: 1 },
    { t0: e.krrrk, t1: e.vroom2 - 0.02, txt: "KRRRK", qui: "gerard", c: B, taille: 2.2, cote: -1 },
    { t0: e.vroom2, t1: e.finVroom2 + 0.3, txt: "VROOOOM", qui: "gerard", c: O, taille: 2.6, cote: 1 },
    { t0: e.iiih, t1: e.finIiih + 0.3, txt: "IIIIIH !", qui: "gerard", c: R_, taille: 2.4, cote: 1 },
    // S5 : le mixeur
    { t0: e.brrr5, t1: e.finBrrr5 + 0.3, txt: "BRRRAAANG !", qui: "pulpe", c: R_, taille: 3.4, cote: -1, dy: 0.6 },
    // S6 : grille-pain, lampadaire, hochet
    { t0: e.toast6, t1: e.toast6 + 0.9, txt: "DING !", qui: "boulanger", c: J, taille: 1.9, cote: 1 },
    { t0: e.bz6, t1: e.bz6 + 1.5, txt: "BZZZ", qui: "lampiste", c: B, taille: 1.9, cote: -1, dy: 0.4 },
    { t0: e.hochet6, t1: e.hochet6 + 1.2, txt: "CHIK CHIK", qui: "bebe", c: O, taille: 1.4, cote: 1 },
    // S7 : les réponses « en petit »… puis le HURLEMENT
    { t0: e.griiic7, t1: e.vroom7 - 0.1, txt: "griiic", qui: "gondole", c: Ro, taille: 1.0, cote: 1 },
    { t0: e.vroom7, t1: e.brrr7 - 0.1, txt: "vroom", qui: "gerard", c: O, taille: 1.0, cote: 1 },
    { t0: e.brrr7, t1: e.vous - 0.1, txt: "brrr", qui: "pulpe", c: R_, taille: 1.0, cote: -1 },
    { t0: e.aaah, t1: e.finAaah + 0.25, txt: "AAAAAAH !", qui: "zoe", c: R_, taille: 3.2, cote: 1, dy: 0.9 },
    // S8 : toute la ville hurle ; les portes
    { t0: e.choeur8, t1: e.cuts.scene[8], txt: "AAAAH !", qui: "gondole", c: R_, taille: 1.9, cote: -1 },
    { t0: e.choeur8 + 0.12, t1: e.cuts.scene[8], txt: "AAAH !", qui: "gerard", c: O, taille: 1.8, cote: 1 },
    { t0: e.choeur8 + 0.2, t1: e.cuts.scene[8], txt: "AAAAH !", qui: "pulpe", c: J, taille: 1.9, cote: 1 },
    { t0: e.choeur8 + 0.3, t1: e.cuts.scene[8], txt: "AAAH !", qui: "boulanger", c: B, taille: 1.6, cote: -1 },
    { t0: e.choeur8 + 0.36, t1: e.cuts.scene[8], txt: "AAAH !", qui: "lampiste", c: V, taille: 1.6, cote: 1 },
    // S9 : le concert
    { t0: e.velos, t1: e.et9, txt: "VROOM", qui: "gerard", c: O, taille: 1.9, cote: 1 },
    { t0: e.velos + 0.2, t1: e.et9, txt: "VROOM", qui: "cycliste0", c: J, taille: 1.6, cote: -1 },
    { t0: e.maintenant, t1: e.zoe9 - 0.1, txt: "BRRR !", qui: "pulpe", c: R_, taille: 1.8, cote: 1 },
    { t0: e.maintenant + 0.1, t1: e.zoe9 - 0.1, txt: "GRIIIC !", qui: "gondole", c: Ro, taille: 1.8, cote: -1 },
    { t0: e.maintenant + 0.15, t1: e.zoe9 - 0.1, txt: "DING !", qui: "boulanger", c: J, taille: 1.5, cote: 1 },
    { t0: e.maintenant + 0.2, t1: e.zoe9 - 0.1, txt: "BZZZ", qui: "lampiste", c: B, taille: 1.5, cote: -1 },
    { t0: e.essore9, t1: e.fin, txt: "VRRROUM", qui: "gondole", c: B, taille: 1.9, cote: 1 },
    { t0: e.essore9 + 0.15, t1: e.fin, txt: "VRRROUM", qui: "pulpe", c: V, taille: 1.9, cote: -1 },
    { t0: e.essore9 + 0.3, t1: e.fin, txt: "VRRROUM", qui: "boulanger", c: O, taille: 1.6, cote: 1 },
  ];
  // les CLAC des portes en rythme (S8 fin, S9)
  for (const c of e.clacs) {
    const s = sceneA(e, c);
    const maisons = s === 7 ? MAISONS_N : [...MAISONS_N, ...MAISONS_S];
    maisons.forEach((m, i) => {
      if ((i + Math.round(c / BAT)) % 3) return;
      const sud = MAISONS_N.indexOf(m) < 0;
      l!.push({ t0: c, t1: c + 0.32, txt: "CLAC !", at: [m.porte, PORTE.h + 0.9, sud ? SUD - 0.9 : NORD + 0.9], c: i % 2 ? R_ : J, taille: 1.7, cote: 0 });
    });
  }
  memoB.set(e, l);
  return l;
}
/** Échelle d'apparition d'une bulle (pop élastique) et opacité de sortie. */
export function popBulle(b: Bulle, T: number): { k: number; o: number } {
  if (T < b.t0 || T > b.t1 + 0.12) return { k: 0, o: 0 };
  const u = T - b.t0;
  const k = u < 0.16 ? 1.18 * Math.sin((PI / 2) * (u / 0.16)) : 1 + 0.18 * Math.exp(-(u - 0.16) / 0.08) * Math.cos((u - 0.16) * 30);
  const o = T > b.t1 ? 1 - (T - b.t1) / 0.12 : 1;
  return { k, o };
}

// ------------------------------------------------------------------ LA MINIATURE (pose forcée : caméra au champ FOV_MINI)
/** Zoé HURLE (bouche énorme, yeux fous, chignon dressé, lunettes de travers) ; en fond flou, Madame Pulpe et son mixeur. */
export const MINI = { zoe: [0, 0, 2.4] as V3, pulpe: [6.0, 0, -8.0] as V3 };
export function acteursMini(T: number): Act[] {
  const z: Act = {
    id: "zoe",
    role: "zoe",
    p: MINI.zoe,
    ry: -0.3,
    pose: { ...debout(T, 0.4), torse: -0.1, tete: [0.08, -0.18, 0.05], bg: [-0.2, 1.25, -0.6], bd: [-0.2, 1.25, -0.6], jg: [0, 0.12], jd: [0, 0.12] },
    face: F("fou", "colere", "hurle", [0, 0], { veine: true, travers: 0.28 }),
    ouv: 3,
    dresse: 1,
  };
  const p: Act = {
    id: "pulpe",
    role: "pulpe",
    p: MINI.pulpe,
    ry: -0.46,
    pose: { ...debout(T, 3.0), bd: [-2.4, 0.2, -0.3], bg: [-2.5, 0.5, -0.2] },
    face: F("fou", "haut", "hurle", [0, 0]),
    ouv: 3,
    droite: "mixeur",
    tremble: 1,
  };
  return [z, p];
}
export { BALCON, CONE };
