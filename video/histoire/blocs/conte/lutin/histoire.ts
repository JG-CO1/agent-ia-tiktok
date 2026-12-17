/**
 * « Le lutin a pété un câble » (humour, Noël ; voix multiples : `heros`, `lutin`, `pere_noel`) — l'histoire, image par image.
 * Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène ; les coupes de plan
 * sont au minutage brut − 0,06 s. Aucun temps absolu écrit en dur (seules les durées internes des gestes sont en secondes).
 *
 * Gag récurrent : la CLOCHE dorée du lutin (DING) + son apparition (POP, étincelles dorées) + « SURPRISE ! ». En S6 le héros lui
 * ARRACHE la cloche ; en S8 c'est le héros (bonnet vert de lutin) qui crie « SURPRISE ! » en la secouant.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { CHAISE, FAUTEUIL, FAUTEUIL_RY, FRIGO, MAISON, PARCOURS, PORTE, SUSPENDU, TABLE, TABLE_H, TRAINEAU, TRAINEAU_T, Y_NEIGE } from "./monde";
import { G, HANCHE, PI, assisY, borne, centreTete, debout, k01, lisse, marche, mel, mixM, pt, squelette, sursaut, tr, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesL = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesL;
type Mw = { mw: DonneesL["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const AVANCE = 0.06;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesL {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesL["mw"] = m.scenes.map(() => []);
  const mr: number[][] = m.scenes.map(() => []);
  for (const w of m.mots) {
    (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
    (mr[w.scene] ??= []).push(w.debut);
  }
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec, mw, e: evenements({ mw }, mr) };
}

// ------------------------------------------------------------------ Maths
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const viserA = (a: V3 | [number, number, number], b: V3 | [number, number, number]) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const fen = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, mr: number[][]) {
  const T = (s: number, k: number) => t(d, s, k);
  const Fi = (s: number, k: number) => f(d, s, k);
  const C = (s: number, k: number) => (mr[s]?.[Math.min(k, (mr[s]?.length ?? 1) - 1)] ?? 0) - AVANCE;
  const e = {
    // S1 — le lutin perfectionniste (cuisine)
    jai: T(0, 0),
    lutin0: T(0, 3),
    surp1: T(0, 5),
    pourquoi: T(0, 7),
    couverts: T(0, 9),
    rangement: T(0, 13),
    vertical: T(0, 14),
    ca: T(0, 15),
    tiroirs: T(0, 18),
    fin0: Fi(0, 19),
    // S2 — l'armoire (chambre / dressing)
    bon: T(1, 0),
    sors: T(1, 5),
    dressing: T(1, 8),
    offrir: T(1, 11),
    jeveux: T(1, 13),
    deballer: T(1, 18),
    meme: T(1, 20),
    chaussettes: T(1, 22),
    elle: T(1, 26),
    quoi: T(1, 28),
    joyeux: T(1, 30),
    fin1: Fi(1, 32),
    // S3 — la chaise (salon)
    au: T(2, 0),
    asseoir: T(2, 4),
    surp2: T(2, 5),
    ma2: T(2, 7),
    anniv: T(2, 11),
    elle2: T(2, 13),
    on: T(2, 17),
    minuit: T(2, 23),
    fin2: Fi(2, 23),
    // S4 — les guirlandes (salon, parcours)
    laisse: T(3, 0),
    urgent: T(3, 3),
    parcours: T(3, 5),
    homol: T(3, 6),
    je4: T(3, 8),
    toilettes: T(3, 12),
    le4: T(3, 14),
    emballe4: T(3, 18),
    ne4: T(3, 20),
    il4: T(3, 24),
    numerote: T(3, 26),
    fin3: Fi(3, 26),
    // S5 — la cuisine
    je5: T(4, 0),
    bol: T(4, 4),
    sil: T(4, 7),
    triees: T(4, 11),
    couleur: T(4, 13),
    taille: T(4, 15),
    humeur: T(4, 18),
    et5: T(4, 19),
    frigo: T(4, 23),
    le5: T(4, 28),
    organise: T(4, 31),
    cest: T(4, 32),
    toi: T(4, 33),
    desordre2: T(4, 35),
    fin4: Fi(4, 36),
    // S6 — la cloche
    surpri: T(5, 0),
    fini: T(5, 1),
    surprises: T(5, 3),
    je6: T(5, 5),
    demission: T(5, 6),
    votre: T(5, 7),
    standards: T(5, 13),
    ma6: T(5, 14),
    tu6: T(5, 17),
    chat: T(5, 21),
    et6: T(5, 22),
    grandmere: T(5, 24),
    avec: T(5, 26),
    noeud6: T(5, 29),
    ils: T(5, 30),
    adore: T(5, 32),
    fin5: Fi(5, 32),
    // S7 — le Père Noël (entrée)
    ho: T(6, 0),
    il7: T(6, 4),
    tu7: T(6, 7),
    remplaces: T(6, 9),
    moi: T(6, 11),
    tu7b: T(6, 13),
    formation: T(6, 18),
    et7: T(6, 19),
    cloche: T(6, 24),
    chez: T(6, 25),
    contrat: T(6, 29),
    fin6: Fi(6, 29),
    // S8 — le nouveau lutin (jardin)
    surp4: T(7, 0),
    mon: T(7, 2),
    il8: T(7, 5),
    emballe8: T(7, 7),
    pret: T(7, 9),
    le8: T(7, 13),
    noeud: T(7, 14),
    travers: T(7, 17),
    vous: T(7, 19),
    lutin8: T(7, 23),
    fin7: Fi(7, 24),
  };
  const cuts = {
    scene: Array.from({ length: 8 }, (_, s) => C(s, 0) - 0.005),
    /** S6 : on passe de la cuisine au salon (« Ma maison ? ») */
    salon6: C(5, 14) - 0.005,
  };
  return {
    ...e,
    cuts,
    /** la cuillère qui tombe sur la tête du héros */
    bonk: e.tiroirs - 0.05,
    /** la chaise tirée : le héros tombe sur les fesses */
    chute: e.surp2 + 0.12,
    /** le héros arrache la cloche */
    arrache: e.fini - 0.28,
    /** le lutin claque la porte d'entrée en partant */
    claque: Math.min(Math.max(e.adore + 0.25, Fi(5, 32) + 0.05), cuts.scene[6] - 0.1),
    /** le bonnet vert passe sur la tête du héros */
    bonnet: e.chez + 0.55,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}

// ------------------------------------------------------------------ Apparitions (pop + étincelles) et coups de cloche
export type Pop = { t: number; p: V3; qui: "lutin" | "heros" | "tiroirs" };
const memoPop = new WeakMap<Ev, Pop[]>();
export function pops(e: Ev): Pop[] {
  let l = memoPop.get(e);
  if (l) return l;
  l = [
    { t: e.surp1 - 0.06, p: [POS.lutin1[0], 1.0, POS.lutin1[1]], qui: "lutin" },
    { t: e.ca + 0.15, p: [-11.4, 1.0, MAISON.FOND + 1.4], qui: "tiroirs" },
    { t: e.dressing - 0.12, p: [POS.lutin2[0], 1.0, POS.lutin2[1]], qui: "lutin" },
    { t: e.surp2 - 0.06, p: [POS.lutin3[0], 1.0, POS.lutin3[1]], qui: "lutin" },
    { t: e.le4 - 0.25, p: [POS.lutin4b[0], 1.0, POS.lutin4b[1]], qui: "lutin" },
    { t: e.surp4 - 0.06, p: [POS.heros8[0], 1.6, POS.heros8[1]], qui: "heros" },
    { t: e.le8 - 0.15, p: [POS.lutin8[0], TRAINEAU[1] + TRAINEAU_T.h + 2.0, POS.lutin8[1]], qui: "lutin" },
  ];
  memoPop.set(e, l);
  return l;
}
/** Les DING de cloche : instant, qui sonne. */
export function dings(e: Ev): Array<{ t: number; qui: "lutin" | "heros"; fort: boolean }> {
  return [
    { t: e.surp1 - 0.04, qui: "lutin", fort: true },
    { t: e.surp1 + 0.36, qui: "lutin", fort: false },
    { t: e.surp2 - 0.04, qui: "lutin", fort: true },
    { t: e.surp2 + 0.36, qui: "lutin", fort: false },
    { t: e.surpri - 0.04, qui: "lutin", fort: true },
    { t: e.surp4 - 0.04, qui: "heros", fort: true },
    { t: e.surp4 + 0.34, qui: "heros", fort: false },
    { t: e.surp4 + 0.7, qui: "heros", fort: false },
  ];
}
/** Agitation de la cloche (0..1) de `qui` à l'instant T. */
export function sonne(e: Ev, qui: "lutin" | "heros", T: number): number {
  let k = 0;
  for (const d of dings(e)) if (d.qui === qui && d.fort) k = Math.max(k, fen(T, d.t - 0.12, d.t, d.t + 0.9, d.t + 1.2));
  if (qui === "lutin") k = Math.max(k, fen(T, e.surpri - 0.15, e.surpri, e.arrache - 0.05, e.arrache));
  return k;
}
/** Échelle d'apparition (0 → 1,25 → 1) d'un pop à t0. */
export const echPop = (T: number, t0: number) => (T < t0 ? 0 : Math.min(1, (T - t0) / 0.08) * (1 + 0.28 * Math.max(-0.4, sursaut(T, t0 + 0.08, 18, 0.12))));

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme. Ne s'anime QUE sur les répliques du personnage. */
export function parle(d: DonneesL, qui: string, T: number): 0 | 1 | 2 | 3 {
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
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "spirale" | "louche";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "heros" | "lutin" | "pere_noel" | "mamie";
export type Tient = "rien" | "tasse" | "cloche" | "paquet" | "chaussettes" | "bol" | "pince" | "rouleau" | "lettre" | "chrono" | "metre" | "bonnet" | "bloc";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  /** bascule autour des pieds (< 0 : en arrière) */
  rx?: number;
  /** roulis autour des pieds (suspendu dans les guirlandes) */
  rz?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  rouge?: number;
  droite?: Tient;
  gauche?: Tient;
  /** cheveux en pétard : 0 normaux, 1 dressés sur la tête */
  cheveux?: number;
  /** bonnet vert de lutin (le héros en S8) */
  bonnet?: boolean;
  /** guirlande : 0 aucune, 1 autour du cou, 2 emmêlé dedans */
  guirlande?: number;
  /** agitation de la cloche tenue (0..1) */
  sonne?: number;
  /** lettre de démission : 0 roulée, 1 déroulée jusqu'au sol */
  lettre?: number;
};
/** Squelette d'un acteur (monde). */
export function squeletteA(a: Act): ReturnType<typeof squelette> {
  if (!a.rz) return squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  // roulis autour des pieds (suspendu la tête en bas) : squelette à l'origine, puis repère monde
  const sq = squelette([0, 0, 0], 0, a.pose, a.ech ?? 1, 0);
  const M = tr(null, a.p, [a.rx ?? 0, a.ry, a.rz], 1, "YXZ");
  const o = {} as ReturnType<typeof squelette>;
  for (const k of Object.keys(sq) as Array<keyof typeof sq>) o[k] = sq[k].clone().premultiply(M);
  return o;
}
/** Centre (monde) de la tête d'un acteur. */
export const teteDe = (a: Act): V3 => (a.rz ? pt(squeletteA(a).tete, [0, 0.4, 0]) : centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0));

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

/** Positions clés (pieds, [x, z]). */
export const POS = {
  // S1 cuisine
  heros1: [-7.4, -4.0] as [number, number],
  cache1: [-9.7, -8.1] as [number, number],
  lutin1: [-5.6, -5.9] as [number, number],
  // S2 dressing
  heros2a: [-18.2, -2.4] as [number, number],
  heros2: [-23.6, -6.6] as [number, number],
  lutin2: [-21.0, -7.0] as [number, number],
  // S3 salon : la chaise
  heros3a: [1.0, -1.4] as [number, number],
  heros3: [CHAISE[0], CHAISE[2] + 1.15] as [number, number],
  lutin3: [CHAISE[0] + 1.55, CHAISE[2] - 0.6] as [number, number],
  // S4 parcours
  heros4: [7.4, -2.6] as [number, number],
  heros4b: [10.9, -3.4] as [number, number],
  lutin4: [12.0, -2.9] as [number, number],
  lutin4a: [10.2, -3.9] as [number, number],
  lutin4b: [12.9, -5.6] as [number, number],
  // S5 cuisine
  heros5a: [-1.4, -2.0] as [number, number],
  heros5: [-7.9, -4.2] as [number, number],
  lutin5: [TABLE[0] - 0.2, TABLE[2] + 0.35] as [number, number],
  frigo: [FRIGO[0] - 0.2, FRIGO[2] + 1.9] as [number, number],
  heros5c: [-7.2, -4.6] as [number, number],
  // S6 cuisine puis salon
  heros6: [-8.6, -4.9] as [number, number],
  lutin6sol: [-9.0, -3.7] as [number, number],
  heros6s: [6.6, -3.4] as [number, number],
  lutin6s: [9.6, -3.9] as [number, number],
  // S7 entrée
  heros7: [22.0, -6.0] as [number, number],
  pn7a: [PORTE.x, MAISON.FOND - 0.9] as [number, number],
  pn7: [23.5, -9.4] as [number, number],
  pn7b: [23.4, -7.6] as [number, number],
  // S8 jardin
  heros8: [TRAINEAU[0] + 3.4, TRAINEAU[2] - 2.0] as [number, number],
  heros8b: [TRAINEAU[0] + 1.0, TRAINEAU[2] - 3.2] as [number, number],
  pn8: [TRAINEAU[0] - 3.9, TRAINEAU[2] - 2.5] as [number, number],
  lutin8: [TRAINEAU[0] + 2.2, TRAINEAU[2] - 0.3] as [number, number],
};

// ------------------------------------------------------------------ Poses utilitaires
const tete = (p: Pose, lacet: number, tangage = 0, roulis = 0): Pose => ({ ...p, tete: [lacet, tangage, roulis] });
void tete;
/** Bras au ciel qui s'agitent. */
const auCiel = (T: number, a = 0.25): { bg: Mb; bd: Mb } => ({ bg: [-2.75 + Math.sin(T * 26) * a, 0.55, -0.3], bd: [-2.75 - Math.sin(T * 26) * a, 0.55, -0.3] });
/** Jambes croisées, mains sur le ventre, petits sautillements (pressé). */
const presse = (T: number): Pose => ({ y: 0.06 * Math.abs(Math.sin(T * 13)), torse: 0.16, tete: [0, 0, 0], jg: [0.06, -0.14, 0.12], jd: [-0.1, -0.14, 0.18], bg: [-0.55, -0.35, -1.55], bd: [-0.55, -0.35, -1.55] });
/** Assis par terre, jambes devant. */
const parTerre = (T: number, g = 0): Pose => ({ y: 0.24 - HANCHE, torse: -0.08 + 0.02 * Math.sin(T * 2 + g), tete: [0, 0, 0], jg: [-1.45, 0.16, 0.1], jd: [-1.45, 0.16, 0.25], bg: [0.15, 0.35, -0.2], bd: [0.15, 0.35, -0.2] });

// ------------------------------------------------------------------ Le héros
export function heros(d: DonneesL, T: number): Act {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "heros", T);
  const S = e.cuts.scene;
  let p: V3 = [POS.heros1[0], 0, POS.heros1[1]];
  let ry = 0.15;
  let pose: Pose = debout(T, 0.3);
  let face = F("mifermes", "doux", ouv ? "dents" : "droite");
  let lacet = 0;
  let tangage = 0;
  let rx = 0;
  let rz = 0;
  let rouge = 0;
  let cheveux = 0;
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  let guirlande = 0;
  let bonnet = false;
  let son = 0;
  let y = 0;
  const parlant = ouv > 0;
  const marcheP = (P: Pos, amp = 1) => (P.v > 0.3 ? marche(P.dist * 3.3, Math.min(1.5, amp * (0.8 + P.v * 0.1))) : null);

  if (s === 0) {
    // ---- S1 : en pyjama, mal réveillé, tasse en main… le lutin POP derrière lui
    droite = "tasse";
    pose = { ...debout(T, 0.3), bd: [-1.15, 0.12, -1.3] };
    // il s'étire en bâillant (bras gauche au ciel)
    const k = fen(T, -1, 0, e.lutin0 - 0.3, e.lutin0 + 0.2);
    pose = { ...pose, bg: mixM(pose.bg, [-2.9, -0.25, -0.2], k), torse: -0.06 * k };
    face = F("mifermes", "doux", ouv ? "dents" : "beant");
    if (T >= e.lutin0) face = F("mifermes", "plat", ouv ? "dents" : "droite", [0.4, 0]);
    if (T >= e.surp1 - 0.08) {
      // SURPRISE : il bondit, bras au ciel, yeux énormes, cheveux dressés ; la tasse lui échappe
      const u = T - (e.surp1 - 0.08);
      y = Math.max(0, 1.05 * Math.sin(Math.min(PI, u * 6.5))) * (u < 0.5 ? 1 : 0);
      pose = { ...debout(T, 0.3), ...auCiel(T, 0.3) };
      face = F("points", "haut", "beant", [0.5, 0]);
      cheveux = 1 - k01(T, e.surp1 + 1.0, e.surp1 + 1.4);
      droite = "rien";
      ry = melA(0.15, 1.0, k01(T, e.surp1 + 0.1, e.surp1 + 0.4));
    }
    if (T >= e.pourquoi - 0.15) {
      // « Pourquoi mes couverts ont déménagé ? » : il lève les yeux vers le plafond, bras gauche pointé
      pose = { ...debout(T, 0.3), bg: [-2.6, -0.05, -0.1], bd: [-0.6, 0.45, -1.0] };
      face = F("rond", "haut", ouv ? "dents" : "o", [0, -1]);
      tangage = -0.5;
      ry = 0.55;
    }
    if (T >= e.rangement - 0.1) {
      face = F("rond", "inquiet", ouv ? "dents" : "o", [0.7, 0]);
      tangage = 0;
      lacet = 0.35;
      pose = { ...debout(T, 0.3), bg: G.quoi(), bd: G.quoi() };
    }
    if (T >= e.bonk - 0.02) {
      // la cuillère tombe sur sa tête : BONK, yeux en spirale
      const k2 = 1 - k01(T, e.bonk + 0.9, e.bonk + 1.3);
      face = k2 > 0.5 ? F("spirale", "plat", "tremble") : F("mifermes", "plat", "pince");
      tangage = 0.15 * k2;
      y = -0.12 * k2;
      cheveux = 0.6 * k2;
      pose = { ...debout(T, 0.3), bg: [-0.3, 0.6, -0.4], bd: [-0.3, 0.6, -0.4], jg: [-0.2, 0.06, 0.4 * k2], jd: [-0.2, 0.06, 0.4 * k2] };
    }
  } else if (s === 1) {
    // ---- S2 : il va à l'armoire, l'ouvre… le lutin jaillit ; le pull emballé ; la carte des chaussettes
    const P = suivre([E(-1e9, -1e9, POS.heros2a[0], POS.heros2a[1], -0.6), E(e.bon - 0.1, e.sors + 0.25, POS.heros2[0] + 0.2, POS.heros2[1] - 0.9, PI)], T);
    p = P.p;
    ry = P.ry;
    pose = marcheP(P) ?? debout(T, 0.3);
    face = F("mifermes", "plat", ouv ? "dents" : "droite");
    if (T >= e.sors + 0.25 && T < e.dressing - 0.15) {
      // il ouvre les deux battants
      const k = k01(T, e.sors + 0.25, e.sors + 0.7);
      pose = { ...debout(T, 0.3), bg: mixM([-1.3, 0.1, -0.3], [-1.2, 1.1, -0.1], k), bd: mixM([-1.3, 0.1, -0.3], [-1.2, 1.1, -0.1], k) };
    }
    if (T >= e.dressing - 0.15) {
      // il recule d'un bond, se tourne vers le lutin
      const P2 = suivre([E(-1e9, -1e9, POS.heros2[0] + 0.2, POS.heros2[1] - 0.9, PI), E(e.dressing - 0.15, e.dressing + 0.3, POS.heros2[0], POS.heros2[1], 1.0, 0.5)], T);
      p = P2.p;
      ry = P2.ry;
      y = P2.saut;
      pose = { ...debout(T, 0.3), ...auCiel(T, 0.2) };
      face = F("points", "haut", "beant", [0.6, 0]);
      cheveux = 1 - k01(T, e.dressing + 0.9, e.dressing + 1.3);
      if (T > e.dressing + 0.5) {
        pose = { ...debout(T, 0.3), bg: [-0.8, 0.55, -1.2], bd: [-0.8, 0.55, -1.2] };
        face = F("rond", "inquiet", "o", [0.8, 0]);
      }
    }
    if (T >= e.jeveux - 0.2) {
      // « Je veux m'habiller, pas me déballer ! » : il brandit un vêtement emballé, furieux
      droite = "paquet";
      pose = { ...debout(T, 0.3), bd: [-2.85 + Math.sin(T * 14) * 0.25, 0.3, -0.25], bg: [-0.9, 0.5, -1.1] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.6, 0], { veine: true });
      rouge = 1;
      ry = 0.85;
    }
    if (T >= e.meme - 0.1) {
      droite = "rien";
      pose = { ...debout(T, 0.3), bg: [-0.95, -0.55, -1.75], bd: [-0.85, -0.55, -1.7] };
      face = F("mifermes", "fronces", ouv ? "dents" : "pince", [0.7, 0.2]);
      rouge = 0;
    }
    if (T >= e.elle - 0.1) {
      // il se penche vers la carte en plissant les yeux
      pose = { ...debout(T, 0.3), torse: 0.28, bg: [0.1, 0.3, -0.3], bd: [-1.0, 0.2, -2.0] };
      face = F("plisse", "fronces", ouv ? "dents" : "pince", [0.8, 0.4]);
      tangage = 0.1;
    }
    if (T >= e.joyeux) {
      face = F("mifermes", "plat", "droite", [0.6, 0.2]);
      pose = { ...debout(T, 0.3), torse: 0.12 };
    }
  } else if (s === 2) {
    // ---- S3 : il veut s'asseoir… la chaise est tirée : il tombe sur les fesses
    const P = suivre([E(-1e9, -1e9, POS.heros3a[0], POS.heros3a[1], 1.2), E(S[2] - 0.1, e.asseoir - 0.15, POS.heros3[0], POS.heros3[1], 0)], T);
    p = P.p;
    ry = P.ry;
    pose = marcheP(P) ?? debout(T, 0.3);
    face = F("mifermes", "doux", ouv ? "dents" : "sourire");
    if (T >= e.asseoir - 0.15) {
      // il s'assoit (au ralenti, soulagé)
      const k = k01(T, e.asseoir - 0.05, e.chute - 0.05);
      const as: Pose = { y: assisY(1.05) * 1.0, torse: 0.05, tete: [0, 0, 0], jg: [-1.5, 0.05, 1.45], jd: [-1.5, 0.05, 1.45], bg: [-0.45, 0.25, -0.6], bd: [-0.45, 0.25, -0.6] };
      pose = { ...debout(T, 0.3), y: mel(0, as.y ?? 0, k * 0.8), jg: mixM([0], as.jg, k * 0.8), jd: mixM([0], as.jd, k * 0.8), bg: mixM([0, 0.06], as.bg, k), bd: mixM([0, 0.06], as.bd, k) };
      face = F("joie", "doux", ouv ? "dents" : "sourire");
    }
    if (T >= e.chute) {
      // la chaise n'est plus là : BOUM, sur les fesses, jambes en l'air
      const u = T - e.chute;
      const k = k01(T, e.chute, e.chute + 0.22);
      const air = 1 - k01(T, e.chute + 0.3, e.chute + 0.9);
      pose = { ...parTerre(T), y: mel(assisY(1.05) * 0.8, 0.24 - HANCHE, k) + 0.06 * Math.max(0, sursaut(T, e.chute + 0.22, 20, 0.1)), jg: [mel(-1.45, -2.2, air), 0.25, 0.1], jd: [mel(-1.45, -2.05, air), 0.25, 0.3], ...auCiel(T, 0.35 * air) };
      if (air < 0.5) pose = { ...pose, bg: [0.2, 0.5, -0.2], bd: [0.2, 0.5, -0.2] };
      rx = -0.25 * air;
      face = F("points", "haut", "beant");
      cheveux = 1 - k01(T, e.chute + 1.2, e.chute + 1.6);
      void u;
    }
    if (T >= e.ma2 - 0.1) {
      // « Ma chaise a un anniversaire ? » : par terre, il pointe la chaise
      pose = { ...parTerre(T), bd: [-1.7, -0.35, -0.1], bg: [0.25, 0.4, -0.2] };
      face = F("grand", "haut", ouv ? "dents" : "o", [-0.3, -0.4]);
      lacet = -0.4;
      tangage = -0.25;
      rx = 0;
    }
    if (T >= e.elle2) {
      pose = parTerre(T);
      face = F("mifermes", "plat", "droite", [0.5, -0.2]);
      lacet = 0.3;
      tangage = -0.1;
    }
  } else if (s === 3) {
    // ---- S4 : pressé, jambes croisées… il plonge dans le parcours et reste SUSPENDU dans les guirlandes
    const P = suivre([E(-1e9, -1e9, POS.heros4[0], POS.heros4[1], 0.9), E(e.laisse + 0.1, e.parcours - 0.2, POS.heros4b[0], POS.heros4b[1], 0.6)], T);
    p = P.p;
    ry = P.ry;
    pose = presse(T);
    if (P.v > 0.3) pose = { ...presse(T), jg: [Math.sin(T * 16) * 0.3, -0.05, 0.4], jd: [-Math.sin(T * 16) * 0.3, -0.05, 0.4] };
    face = F("grand", "inquiet", ouv ? "beant" : "tremble", [0.6, 0], { sueur: true });
    rouge = 1;
    const plonge = e.homol + 0.45;
    if (T >= plonge) {
      // le plongeon, puis suspendu (tête en bas à moitié), qui se balance
      // il plonge, se retourne en l'air et reste pendu LA TÊTE EN BAS, les pieds pris dans les guirlandes du haut
      const k = k01(T, plonge, plonge + 0.45);
      const a: V3 = [POS.heros4b[0], 0, POS.heros4b[1]];
      const bal = Math.sin((T - plonge) * 2.4) * (0.1 + 0.12 * Math.exp(-(T - plonge) / 1.5));
      p = [mel(a[0], SUSPENDU[0], k), mel(0, SUSPENDU[1], k) + 1.0 * k * (1 - k), mel(a[2], SUSPENDU[2], k)];
      rz = mel(0, 2.35, k) + bal * k;
      rx = 0.08 * Math.sin((T - plonge) * 1.9) * k;
      ry = melA(0.6, 0.25, k);
      const pend = Math.sin(T * 3.1) * 0.18;
      pose = { ...debout(T, 0.3), bg: [-2.85 + pend, 0.5, -0.1], bd: [-2.85 - pend, 0.5, -0.1], jg: [-0.5, 0.3, 0.9], jd: [0.35, 0.15, 0.2] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.5, 0], { veine: true });
      guirlande = 2;
      if (T >= e.le4 - 0.1) face = F("rond", "inquiet", ouv ? "dents" : "o", [-0.5, 0]);
      if (T >= e.il4 - 0.2) {
        face = F("ferme", "inquiet", "triste", [0, 0], { larmes: true });
        rouge = 0;
      }
    }
  } else if (s === 4) {
    // ---- S5 : un bol de céréales… le frigo noué… il EXPLOSE
    guirlande = 1;
    const P = suivre(
      [
        E(-1e9, -1e9, POS.heros5a[0], POS.heros5a[1], -1.2),
        E(S[4] - 0.1, e.bol - 0.1, POS.heros5[0], POS.heros5[1], -0.75),
        E(e.taille, e.et5 - 0.2, POS.frigo[0], POS.frigo[1], PI),
        E(e.le5 + 0.1, e.cest - 0.15, POS.heros5c[0], POS.heros5c[1], -0.7),
      ],
      T,
    );
    p = P.p;
    ry = P.ry;
    pose = marcheP(P) ?? debout(T, 0.3);
    droite = T < e.taille ? "bol" : "rien";
    if (droite === "bol") pose = { ...pose, bd: [-1.3, 0.15, -0.5] };
    face = F("normal", "inquiet", ouv ? "dents" : "droite", [-0.6, 0]);
    if (T >= e.je5 && T < e.sil + 0.5) pose = { ...pose, bg: [-1.8 + Math.sin(T * 10) * 0.15, 0.4, -0.6] };
    if (T >= e.triees && T < e.taille) face = F("rond", "haut", "o", [-0.6, 0.3]);
    if (T >= e.et5 - 0.2 && T < e.le5 + 0.1) {
      // il tire sur la porte du frigo : le ruban tient bon
      const tire = 0.5 + 0.5 * Math.sin(T * 9);
      pose = { ...debout(T, 0.3), torse: -0.25 - 0.1 * tire, bg: [-1.45, 0.05, -0.1], bd: [-1.45, -0.05, -0.1], jg: [-0.45, 0.1, 0.25], jd: [0.25, 0.1, 0.1] };
      face = F("furie", "colere", "dents", [0, 0], { sueur: true });
      rouge = 1;
      rx = -0.1 - 0.05 * tire;
    }
    if (T >= e.le5 + 0.1 && T < e.cest - 0.15) face = F("rond", "inquiet", "o", [-0.6, 0]);
    if (T >= e.cest - 0.15) {
      // « C'EST TOI, LE DÉSORDRE ! » : il explose (veine, bras au ciel, cheveux dressés, il saute sur place)
      const u = T - e.cest;
      y = 0.45 * Math.abs(Math.sin(u * 7.5));
      pose = { ...debout(T, 0.3), ...auCiel(T, 0.35), jg: [-0.3, 0.12, 0.5], jd: [-0.3, 0.12, 0.5] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.4, 0], { veine: true });
      rouge = 3;
      cheveux = 1;
    }
  } else if (s === 5) {
    if (T < e.cuts.salon6) {
      // ---- S6 (cuisine) : il ARRACHE la cloche, « FINI, LES SURPRISES ! » ; la lettre de démission
      guirlande = 1;
      const P = suivre([E(-1e9, -1e9, POS.heros5c[0], POS.heros5c[1], -0.7), E(e.surpri + 0.15, e.arrache - 0.02, POS.heros6[0], POS.heros6[1], -0.75)], T);
      p = P.p;
      ry = P.ry;
      face = F("plisse", "colere", "pince", [-0.6, -0.4], { veine: true });
      rouge = 2;
      cheveux = 1 - k01(T, e.surpri, e.surpri + 0.5);
      pose = debout(T, 0.3);
      if (T >= e.arrache - 0.25 && T < e.arrache + 0.05) pose = { ...debout(T, 0.3), bd: mixM([0, 0.06], [-2.75, -0.35, -0.05], k01(T, e.arrache - 0.25, e.arrache)) };
      if (T >= e.arrache) {
        droite = "cloche";
        const k = k01(T, e.arrache, e.arrache + 0.2);
        pose = { ...debout(T, 0.3), bd: mixM([-2.75, -0.35, -0.05], [-2.95, 0.15, -0.1], k), bg: [-0.5, 0.5, -1.4] };
        face = F("furie", "colere", ouv ? "beant" : "dents", [0.3, 0], { veine: true });
        rouge = 3;
        cheveux = 1;
        ry = melA(-0.75, -0.15, k);
      }
      if (T >= e.je6 - 0.1) {
        pose = { ...debout(T, 0.3), bd: [-1.2, 0.15, -0.7] };
        face = F("rond", "haut", "o", [-0.6, 0.2]);
        rouge = 0;
        cheveux = 0;
        ry = -0.55;
      }
    } else {
      // ---- S6 (salon) : « Ma maison ? Tu as emballé mon chat, et ma grand-mère ! »
      guirlande = 1;
      droite = "cloche";
      p = [POS.heros6s[0], 0, POS.heros6s[1]];
      ry = 0.35;
      pose = { ...debout(T, 0.3), bd: [-1.2, 0.15, -0.7], bg: [-0.8, 0.55, -1.2] };
      face = F("grand", "inquiet", ouv ? "dents" : "o", [0.6, 0]);
      if (T >= e.tu6 - 0.1) {
        // il montre le chat (au fond, à droite)
        pose = { ...pose, bg: [-1.7, -0.55, -0.1] };
        face = F("furie", "colere", ouv ? "beant" : "dents", [0.8, -0.2]);
        lacet = 0.5;
        rouge = 1;
      }
      if (T >= e.et6 - 0.1) {
        // … et la grand-mère (au fond, à gauche)
        ry = -0.25;
        pose = { ...pose, bg: [-0.9, 0.5, -1.0], bd: [-1.6, -0.5, -0.1] };
        lacet = -0.55;
        face = F("furie", "colere", ouv ? "beant" : "dents", [-0.8, -0.2], { veine: true });
        rouge = 2;
      }
      if (T >= e.avec) {
        // il regarde le lutin partir, bouche bée
        ry = 0.6;
        lacet = 0.4;
        pose = { ...debout(T, 0.3), bd: [-0.4, 0.25, -0.5], bg: [0.05, 0.1, 0] };
        face = F("points", "haut", "o", [0.8, 0]);
        rouge = 0;
      }
    }
  } else if (s === 6) {
    // ---- S7 : le Père Noël ; « Moi ? » ; le bonnet vert
    guirlande = 1;
    droite = "cloche";
    p = [POS.heros7[0], 0, POS.heros7[1]];
    ry = PI - 0.35;
    pose = { ...debout(T, 0.3), bd: [-0.9, 0.15, -0.8] };
    face = F("normal", "inquiet", "o", [0, -0.2]);
    if (T >= e.ho - 0.4) face = F("points", "haut", "beant", [0, -0.3]);
    if (T >= e.il7 - 0.2) {
      ry = melA(PI - 0.35, 0.9, k01(T, e.il7 - 0.2, e.il7 + 0.3));
      face = F("rond", "haut", "o", [0.6, -0.4]);
    }
    if (T >= e.moi - 0.15) {
      // « Moi ? » : il se désigne, yeux énormes
      pose = { ...debout(T, 0.3), bg: [-0.9, -0.55, -1.9], bd: [-0.9, 0.15, -0.8] };
      face = F("points", "haut", ouv ? "o" : "o", [0.3, -0.3]);
      tangage = -0.1;
      lacet = -0.5;
    }
    if (T >= e.tu7b - 0.1) {
      pose = { ...debout(T, 0.3), bd: [-0.9, 0.15, -0.8] };
      face = F("rond", "inquiet", "o", [0.6, -0.4]);
      lacet = 0;
      tangage = 0;
    }
    if (T >= e.et7) {
      // il regarde la cloche dans sa main
      pose = { ...debout(T, 0.3), bd: [-1.55, 0.05, -1.0] };
      face = F("rond", "haut", "o", [-0.3, 0.6]);
      tangage = 0.3;
      lacet = -0.2;
    }
    if (T >= e.bonnet) {
      bonnet = true;
      face = F("grand", "un_haut", "smirk", [0.5, -0.5]);
      tangage = 0;
      lacet = 0.2;
    }
  } else {
    // ---- S8 : dans le jardin, bonnet vert : « SURPRISE ! » devant le traîneau EMBALLÉ
    bonnet = true;
    droite = "cloche";
    const P = suivre([E(-1e9, -1e9, POS.heros8[0], POS.heros8[1], PI - 0.4), E(e.lutin8 - 1.3, e.lutin8 - 0.4, POS.heros8b[0], POS.heros8b[1], PI)], T);
    p = P.p;
    ry = P.ry;
    pose = marcheP(P) ?? debout(T, 0.3);
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
    const u = T - (e.surp4 - 0.06);
    if (u >= 0 && u < 1.3) {
      // il surgit de derrière le traîneau en sautant, la cloche secouée au-dessus de la tête
      y = Math.max(0, 0.9 * Math.sin(Math.min(PI, u * 5.5))) * (u < 0.6 ? 1 : 0);
      pose = { ...debout(T, 0.3), bd: [-2.9 + Math.sin(T * 30) * 0.25, 0.2, -0.2], bg: [-2.4, -0.6, -0.4] };
    }
    if (T >= e.mon - 0.1) {
      pose = { ...debout(T, 0.3), bd: [-1.1, 0.2, -0.6] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.7, 0]);
      lacet = -0.4;
    }
    if (T >= e.pret - 0.15) {
      // « Prêt à offrir ! » : bras grands ouverts vers le traîneau
      pose = { ...debout(T, 0.3), bd: [-1.6, 1.25, -0.1], bg: [-1.6, 1.25, -0.1] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
      lacet = 0;
    }
    if (T >= e.le8 - 0.1) {
      // le lutin revient sur le traîneau : il lève les yeux vers lui
      pose = { ...debout(T, 0.3), bd: [-1.1, 0.2, -0.6] };
      face = F("rond", "inquiet", "o", [0.5, -0.9]);
      tangage = -0.35;
      lacet = 0.35;
    }
    if (T >= e.vous - 0.1) {
      // la question finale, face caméra
      pose = { ...debout(T, 0.3), bd: [-1.1, 0.2, -0.6], bg: [-0.75, 0.5, -1.1] };
      face = F("normal", "un_haut", ouv ? "dents" : "smirk", [0, 0]);
      tangage = 0;
      lacet = 0;
    }
    son = sonne(e, "heros", T);
  }
  pose = { ...pose, y: (pose.y ?? 0) + y, tete: [lacet, tangage, 0] };
  void parlant;
  if (s === 7) p = [p[0], Y_NEIGE, p[2]];
  return { id: "heros", role: "heros", p, ry, rx, rz, pose, face, ouv, rouge, droite, gauche, cheveux, bonnet, guirlande, sonne: son };
}

// ------------------------------------------------------------------ Le lutin
/** Lutin à l'échelle 0,65 : environ 1,8 u de haut. */
export const ECH_LUTIN = 0.65;
export function lutin(d: DonneesL, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "lutin", T);
  let p: V3 = [POS.lutin1[0], 0, POS.lutin1[1]];
  let ry = -0.5;
  let pose: Pose = debout(T, 2.1);
  let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
  let lacet = 0;
  let tangage = -0.12;
  let droite: Tient = "bloc";
  let gauche: Tient = "cloche";
  let ech = 1;
  let y = 0;
  let lettre = 0;
  const fier = (): Pose => ({ ...debout(T, 2.1), bg: G.hanche(), bd: G.hanche() });
  // la cloche levée et secouée (bras gauche)
  const cloche = (k: number): Pose => ({ ...debout(T, 2.1), bg: mixM([0, 0.06, -0.05], [-2.95 + Math.sin(T * 34) * 0.28, -0.25, -0.15], k), bd: [-0.4, 0.6, -0.6] });
  if (s === 0) {
    if (T < e.surp1 - 0.06) {
      // caché derrière la table : accroupi, seuls le bonnet et les yeux dépassent
      p = [POS.cache1[0], 0, POS.cache1[1]];
      ry = 0.35;
      pose = { ...debout(T, 2.1), y: -0.42, torse: 0.1, jg: [-1.0, 0.12, 1.7], jd: [-1.0, 0.12, 1.7], bg: [-1.6, 0.1, -0.5], bd: [-1.6, 0.1, -0.5] };
      face = F("plisse", "un_haut", "smirk", [0.8, 0]);
      tangage = 0;
      lacet = 0.3;
    } else {
      p = [POS.lutin1[0], 0, POS.lutin1[1]];
      ech = echPop(T, e.surp1 - 0.06);
      pose = cloche(sonne(e, "lutin", T));
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.4, 0], { rose: true });
      if (T >= e.rangement - 0.1) {
        pose = fier();
        tangage = -0.3;
        face = F("mifermes", "haut", ouv ? "dents" : "smirk", [-0.4, 0]);
      }
      if (T >= e.ca - 0.1) {
        // il claque des doigts vers les tiroirs (qui s'ouvrent tout seuls)
        pose = { ...debout(T, 2.1), bd: G.hanche(), bg: mixM([0.25, 0.55, -1.5], [-1.75, -0.65, -0.05], k01(T, e.ca - 0.1, e.ca + 0.1)) };
        face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.8, 0]);
        lacet = -0.4;
        tangage = -0.2;
      }
    }
  } else if (s === 1) {
    // dans l'armoire jusqu'à « Dressing » : il jaillit d'entre les paquets
    if (T < e.dressing - 0.12) return null;
    p = [POS.lutin2[0], 0, POS.lutin2[1]];
    ry = -0.95;
    ech = echPop(T, e.dressing - 0.12);
    pose = { ...debout(T, 2.1), bg: [-2.4, -0.9, -0.2], bd: [-2.4, -0.9, -0.2] };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.5, 0], { rose: true });
    if (T >= e.offrir + 0.5) {
      pose = fier();
      tangage = -0.25;
    }
    if (T >= e.meme - 0.15) {
      // il présente les chaussettes et leur carte
      droite = "chaussettes";
      pose = { ...debout(T, 2.1), bd: [-1.65, 0.25, -0.35], bg: [0, 0.08, 0] };
      face = F("joie", "haut", ouv ? "dents" : "sourire", [-0.6, 0], { rose: true });
      tangage = -0.1;
    }
    if (T >= e.joyeux - 0.2) {
      droite = "chaussettes";
      pose = { ...debout(T, 2.1), bd: [-1.95, -0.1, -0.35], bg: [0, 0.08, 0] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.3, 0], { rose: true });
      ry = -0.6;
    }
  } else if (s === 2) {
    // caché derrière la chaise ; POP à « SURPRISE » : il tire la chaise par son ruban
    if (T < e.surp2 - 0.06) return null;
    p = [POS.lutin3[0], 0, POS.lutin3[1]];
    ry = -0.65;
    ech = echPop(T, e.surp2 - 0.06);
    pose = cloche(sonne(e, "lutin", T));
    pose = { ...pose, bd: mixM([-1.3, 0.3, -0.2], [-0.6, 0.3, -0.4], k01(T, e.chute - 0.1, e.chute + 0.1)) };
    face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [-0.4, 0.3], { rose: true });
    if (T >= e.elle2 - 0.15) {
      // il désigne fièrement l'étiquette (main posée sur le dossier)
      pose = { ...debout(T, 2.1), bd: [-1.55, -0.45, -0.25], bg: G.hanche() };
      face = F("mifermes", "haut", ouv ? "dents" : "smirk", [-0.6, 0]);
      tangage = -0.3;
      lacet = -0.2;
    }
  } else if (s === 3) {
    // devant le parcours, chronomètre à la main ; puis POP à côté du héros suspendu, le rouleau numéroté
    droite = "chrono";
    const P = suivre([E(-1e9, -1e9, POS.lutin4[0], POS.lutin4[1], -0.4), E(e.parcours - 0.1, e.parcours + 0.25, POS.lutin4a[0], POS.lutin4a[1], 0.35)], T);
    p = P.p;
    ry = P.ry;
    pose = { ...debout(T, 2.1), bd: [-1.55, 1.2, -0.1], bg: [-1.5, -0.15, -0.1] };
    face = F("plisse", "haut", ouv ? "dents" : "smirk", [-0.6, 0]);
    if (T >= e.parcours - 0.1) {
      // « Parcours homologué ! » : il montre le parcours d'un grand geste, clic du chrono
      pose = { ...debout(T, 2.1), bd: [-2.6, -0.1, -0.2], bg: [-1.6, -1.25, -0.1] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0], { rose: true });
      tangage = -0.25;
    }
    if (T >= e.je4) {
      pose = { ...debout(T, 2.1), bd: [-1.9, 0.2, -0.6], bg: G.hanche() };
      face = F("mifermes", "haut", ouv ? "dents" : "smirk", [0.7, -0.3]);
      ry = 0.6;
    }
    if (T >= e.le4 - 0.25) {
      p = [POS.lutin4b[0], 0, POS.lutin4b[1]];
      ry = 0.15;
      ech = echPop(T, e.le4 - 0.25);
      droite = "rouleau";
      pose = { ...debout(T, 2.1), bd: [-2.0, 0.2, -0.75], bg: G.hanche() };
      face = F("joie", "haut", ouv ? "dents" : "sourire", [0.6, -0.4], { rose: true });
      tangage = -0.15;
      if (T >= e.ne4 - 0.1) {
        // « Ne le déchirez pas ! » : doigt levé, sourcils sévères
        pose = { ...debout(T, 2.1), bd: [-2.0, 0.2, -0.75], bg: [-2.45, -0.4, -0.5] };
        face = F("plisse", "colere", ouv ? "dents" : "pince", [0.6, -0.5]);
      }
    }
  } else if (s === 4) {
    // debout SUR la table de la cuisine, pince à épiler : il trie les céréales
    p = [POS.lutin5[0], 0, POS.lutin5[1]];
    y = TABLE_H;
    ry = 0.25;
    droite = "pince";
    const trie = Math.sin(T * 5.5);
    pose = { ...debout(T, 2.1), torse: 0.35, bd: [-1.1 + 0.15 * trie, 0.15, -0.7 - 0.2 * trie] };
    face = F("plisse", "fronces", ouv ? "dents" : "pince", [0, 0.9]);
    tangage = 0.45;
    if (T >= e.triees - 0.1) {
      // il lève une céréale à la pince, fier
      pose = { ...debout(T, 2.1), bd: [-1.9, 0.25, -0.4], bg: G.hanche() };
      face = F("joie", "haut", ouv ? "dents" : "sourire", [0.3, -0.3], { rose: true });
      tangage = -0.15;
    }
    if (T >= e.et5 - 0.1) {
      // il montre le frigo
      pose = { ...debout(T, 2.1), bd: [-1.6, -1.3, -0.05], bg: G.hanche() };
      face = F("mifermes", "haut", ouv ? "dents" : "smirk", [-0.9, 0]);
      lacet = -0.6;
      tangage = -0.2;
    }
    if (T >= e.le5 - 0.1) {
      pose = { ...debout(T, 2.1), bg: G.hanche(), bd: G.hanche() };
      face = F("mifermes", "haut", ouv ? "dents" : "smirk", [0, 0]);
      tangage = -0.35;
      lacet = 0;
      droite = "bloc";
    }
    if (T >= e.cest - 0.1) {
      // le héros explose : il recule, yeux ronds
      pose = { ...debout(T, 2.1), torse: -0.2, bg: [-0.9, 0.6, -1.0], bd: [-0.9, 0.6, -1.0] };
      face = F("rond", "haut", "o", [0.7, 0]);
      tangage = 0.1;
      ry = 0.7;
    }
  } else if (s === 5) {
    if (T < e.cuts.salon6) {
      // « SURPRI… » : la cloche levée… ARRACHÉE ; puis il descend de la table, sort sa lettre de démission
      p = [POS.lutin5[0], 0, POS.lutin5[1]];
      y = TABLE_H;
      ry = 0.55;
      droite = "bloc";
      pose = cloche(sonne(e, "lutin", T));
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0], { rose: true });
      if (T >= e.arrache) {
        gauche = "rien";
        pose = { ...debout(T, 2.1), bg: [-2.6, -0.25, -0.1], bd: [-0.9, 0.6, -1.0] };
        face = F("points", "haut", "beant", [0.6, -0.3]);
      }
      if (T >= e.surprises + 0.2) {
        face = F("furie", "colere", "pince", [0.7, 0]);
        pose = { ...debout(T, 2.1), bg: G.hanche(), bd: G.hanche() };
      }
      if (T >= e.je6 - 0.35) {
        // il saute de la table
        const P = suivre([E(-1e9, -1e9, POS.lutin5[0], POS.lutin5[1], 0.55), E(e.je6 - 0.35, e.je6 + 0.05, POS.lutin6sol[0], POS.lutin6sol[1], 0.35, 0.6)], T);
        p = P.p;
        ry = P.ry;
        y = mel(TABLE_H, 0, k01(T, e.je6 - 0.35, e.je6 + 0.05)) + P.saut;
        gauche = "rien";
        droite = "lettre";
        lettre = k01(T, e.je6 + 0.1, e.demission + 0.7);
        pose = { ...debout(T, 2.1), bd: [-1.75, 0.3, -0.2], bg: [-2.0, -0.2, -0.2] };
        face = F("mifermes", "haut", ouv ? "dents" : "pince", [0.3, 0]);
        tangage = -0.4;
      }
    } else {
      // salon : la lettre roulée sous le bras ; puis il part, la tête haute, vers la porte d'entrée
      gauche = "rien";
      droite = "lettre";
      lettre = 1 - k01(T, e.cuts.salon6, e.cuts.salon6 + 0.3);
      const P = suivre([E(-1e9, -1e9, POS.lutin6s[0], POS.lutin6s[1], -0.6), E(e.avec + 0.2, e.claque - 0.3, 19.6, 1.2, 1.4)], T);
      p = P.p;
      ry = P.ry;
      pose = P.v > 0.3 ? { ...marche(P.dist * 4.2, 1.0), bd: [-0.2, 0.2, -1.2] } : { ...debout(T, 2.1), bd: [-0.2, 0.2, -1.2], bg: G.hanche() };
      face = F("mifermes", "haut", ouv ? "dents" : "pince", [-0.4, 0]);
      tangage = -0.4;
      if (T >= e.tu6 && T < e.avec) face = F("mifermes", "haut", ouv ? "dents" : "smirk", [-0.6, 0]);
      if (T >= e.claque - 0.3) return null;
    }
  } else if (s === 6) {
    return null;
  } else {
    // S8 : il revient (POP) debout sur le traîneau emballé, mètre ruban à la main
    if (T < e.le8 - 0.15) return null;
    p = [POS.lutin8[0], 0, POS.lutin8[1]];
    y = TRAINEAU[1] + 0.55 + TRAINEAU_T.h + 0.52;
    ry = PI - 0.25;
    ech = echPop(T, e.le8 - 0.15);
    droite = "metre";
    gauche = "rien";
    pose = { ...debout(T, 2.1), bd: [-1.55, 0.95, -0.1], bg: [-1.55, -0.95, -0.1] };
    face = F("plisse", "colere", ouv ? "dents" : "pince", [0.6, 0.5]);
    tangage = 0.2;
    if (T >= e.vous - 0.1) {
      pose = { ...debout(T, 2.1), bg: G.hanche(), bd: [-1.55, 0.95, -0.1] };
      face = F("mifermes", "un_haut", "pince", [0, 0]);
      tangage = -0.2;
    }
  }
  pose = { ...pose, tete: [lacet, tangage, 0] };
  return { id: "lutin", role: "lutin", p: [p[0], y, p[2]], ry, ech: ECH_LUTIN * ech, pose, face, ouv, droite, gauche, sonne: gauche === "cloche" ? sonne(e, "lutin", T) : 0, lettre };
}

// ------------------------------------------------------------------ Le Père Noël
export const ECH_PN = 1.12;
export function pereNoel(d: DonneesL, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 6) return null;
  const ouv = parle(d, "pere_noel", T);
  let p: V3;
  let ry: number;
  let pose: Pose = debout(T, 4.2);
  let face = F("joie", "doux", ouv ? "dents" : "sourire", [0, 0], { rose: true });
  let lacet = 0;
  let tangage = 0;
  let droite: Tient = "rien";
  if (s === 6) {
    if (T < e.ho - 0.75) return null;
    const P = suivre([E(-1e9, -1e9, POS.pn7a[0], POS.pn7a[1], 0), E(e.ho - 0.1, e.ho + 0.9, POS.pn7[0], POS.pn7[1], -0.3), E(e.il7 + 0.2, e.tu7 - 0.05, POS.pn7b[0], POS.pn7b[1], -1.25)], T);
    p = P.p;
    ry = P.ry;
    pose = P.v > 0.3 ? marche(P.dist * 2.8, 0.9) : debout(T, 4.2);
    // « Ho ho ho ! » : mains sur le ventre qui rebondit
    const ho = 1 - k01(T, e.il7 - 0.3, e.il7);
    if (ho > 0 && P.v <= 0.3) pose = { ...debout(T, 4.2), y: 0.04 * Math.abs(Math.sin(T * 13)), bg: [-0.55, -0.45, -1.35], bd: [-0.55, -0.45, -1.35], torse: -0.08 };
    if (T >= e.ho - 0.1 && ho > 0) face = F("joie", "haut", ouv ? "beant" : "grand_sourire", [0, 0], { rose: true });
    if (T >= e.tu7 - 0.1) {
      // la main sur l'épaule du héros
      pose = { ...debout(T, 4.2), bd: [-1.5, -0.55, -0.1] };
      face = F("joie", "doux", ouv ? "dents" : "sourire", [0.3, 0.2], { rose: true });
    }
    if (T >= e.tu7b - 0.1) pose = { ...debout(T, 4.2), bd: [-1.5, -0.55, -0.1], bg: [-1.2, 0.8, -0.3] };
    if (T >= e.et7 - 0.1) {
      // il montre la cloche
      pose = { ...debout(T, 4.2), bg: [-1.45, -0.75, -0.2], bd: [-0.3, 0.2, -0.3] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "smirk", [0.3, 0.4], { rose: true });
    }
    if (T >= e.chez - 0.2) {
      // il sort le bonnet vert et le pose sur la tête du héros
      droite = T < e.bonnet ? "bonnet" : "rien";
      const k = k01(T, e.chez, e.bonnet);
      pose = { ...debout(T, 4.2), bd: mixM([-1.2, 0.2, -0.8], [-2.45, -0.75, -0.5], k), bg: [-0.3, 0.2, -0.3] };
      if (T >= e.bonnet) pose = { ...debout(T, 4.2), bd: mixM([-2.45, -0.75, -0.5], [-1.5, -0.55, -0.1], k01(T, e.bonnet, e.bonnet + 0.3)) };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.3, 0.2], { rose: true });
    }
  } else {
    // S8 : bouche bée devant son traîneau emballé
    p = [POS.pn8[0], 0, POS.pn8[1]];
    ry = PI - 0.85;
    pose = { ...debout(T, 4.2), bg: [-0.8, 0.5, -1.2], bd: [-0.8, 0.5, -1.2] };
    face = F("rond", "haut", "o", [0.6, 0]);
    if (T >= e.mon - 0.15) {
      pose = { ...debout(T, 4.2), bg: G.tete(), bd: G.tete() };
      face = F("points", "haut", ouv ? "beant" : "o", [0.6, 0]);
    }
    if (T >= e.pret) {
      pose = { ...debout(T, 4.2), bg: [-0.5, 0.5, -1.6], bd: [-0.5, 0.5, -1.6] };
      face = F("rond", "inquiet", "o", [0.7, 0]);
    }
    if (T >= e.le8) {
      face = F("joie", "haut", "sourire", [0.5, -0.6], { rose: true });
      pose = { ...debout(T, 4.2), y: 0.03 * Math.abs(Math.sin(T * 12)), bg: [-0.55, -0.45, -1.35], bd: [-0.55, -0.45, -1.35] };
      tangage = -0.2;
    }
  }
  pose = { ...pose, tete: [lacet, tangage, 0] };
  return { id: "pere_noel", role: "pere_noel", p: [p[0], s === 7 ? Y_NEIGE : 0, p[2]], ry, ech: ECH_PN, pose, face, ouv, droite };
}

// ------------------------------------------------------------------ La grand-mère emballée (fauteuil) — elle fait coucou
export type Mamie = { p: V3; ry: number; face: Face; coucou: number; tete: [number, number] };
export function mamie(d: DonneesL, T: number): Mamie {
  const e = d.e;
  let face = F("joie", "doux", "sourire", [0.3, 0], { rose: true });
  let coucou = 0.15 + 0.15 * Math.sin(T * 0.7);
  if (T >= e.et6 - 0.15 && T < e.cuts.scene[6]) {
    coucou = 1;
    face = F("joie", "haut", "grand_sourire", [0.4, 0], { rose: true });
  }
  return { p: [FAUTEUIL[0], 0, FAUTEUIL[2]], ry: FAUTEUIL_RY, face, coucou, tete: [0.25 + 0.1 * Math.sin(T * 0.9), 0.05 * Math.sin(T * 1.3)] };
}
/** Le chat emballé : tête qui penche, yeux plissés de bonheur ; il ronronne. */
export function chat(_d: DonneesL, T: number): { tete: number; ronron: number } {
  return { tete: 0.22 * Math.sin(T * 1.1), ronron: 0.5 + 0.5 * Math.sin(T * 14) };
}

// ------------------------------------------------------------------ Accessoires animés (instants)
/** Ouverture des tiroirs (0..1). */
export const tiroirs = (e: Ev, T: number) => (T < e.cuts.scene[1] ? k01(T, e.ca + 0.15, e.ca + 0.5) : 1);
/** Ouverture des battants de l'armoire (0..1). */
export const armoire = (e: Ev, T: number) => (T < e.cuts.scene[1] ? 0 : k01(T, e.sors + 0.3, e.sors + 0.75));
/** Position de la chaise (elle est tirée en arrière à « SURPRISE », puis reste là). */
export function chaise(e: Ev, T: number): { p: V3; rz: number } {
  const k = k01(T, e.chute - 0.12, e.chute + 0.12);
  const s = sceneA(e, T);
  const recul = s >= 2 && T >= e.chute - 0.12 ? k : s > 2 ? 1 : 0;
  return { p: [CHAISE[0] + 0.5 * recul, 0, CHAISE[2] - 1.5 * recul], rz: 0.08 * Math.max(0, sursaut(T, e.chute + 0.12, 16, 0.14)) * (s === 2 ? 1 : 0) };
}
/** Le frigo qui grince (tremble) quand le héros tire dessus (0..1). */
export const frigoTire = (e: Ev, T: number) => (T >= e.et5 - 0.2 && T < e.le5 + 0.1 ? 0.5 + 0.5 * Math.sin(T * 9) : 0);
/** Ouverture de la porte d'entrée (0..1). */
export const porte = (e: Ev, T: number) => {
  if (T < e.cuts.scene[5]) return 0;
  if (T < e.cuts.scene[6]) return fen(T, e.claque - 0.55, e.claque - 0.35, e.claque - 0.12, e.claque);
  return k01(T, e.cuts.scene[6] - 0.02, e.cuts.scene[6] + 0.35) * (1 - k01(T, e.tu7b, e.tu7b + 0.5));
};
/** Le traîneau est-il emballé ? (oui à partir de S8) */
export const emballe = (e: Ev, T: number) => sceneA(e, T) >= 7;
/** La cuillère qui tombe sur la tête du héros (S1) : hauteur, ou null. */
export function cuillere(d: DonneesL, T: number): { p: V3; r: number } | null {
  const e = d.e;
  if (sceneA(e, T) !== 0 || T < e.bonk - 0.42) return null;
  const h = heros(d, Math.min(T, e.bonk));
  const tt = teteDe(h);
  const y0 = 4.9;
  const yT = tt[1] + 0.5;
  if (T < e.bonk) {
    const u = (T - (e.bonk - 0.42)) / 0.42;
    return { p: [tt[0], mel(y0, yT, u * u), tt[2]], r: u * 2 };
  }
  // rebond puis chute au sol
  const u = T - e.bonk;
  const x = tt[0] + 0.9 * Math.min(1, u / 0.6);
  const yy = Math.max(0.05, yT + 1.6 * u - 6 * u * u);
  return { p: [x, yy, tt[2] + 0.3 * Math.min(1, u / 0.6)], r: 2 + u * 9 * (yy > 0.06 ? 1 : 0) };
}
/** La tasse du héros (S1) : en main, puis elle lui échappe et tombe au sol. */
export function tasse(d: DonneesL, T: number): { p: V3; r: number } | null {
  const e = d.e;
  if (sceneA(e, T) !== 0 || T < e.surp1 - 0.08) return null;
  const u = T - (e.surp1 - 0.08);
  const x = POS.heros1[0] + 0.5 + 0.6 * Math.min(1, u / 0.6);
  const yy = Math.max(0.12, 1.85 + 3.2 * u - 7.5 * u * u);
  return { p: [x, yy, POS.heros1[1] + 0.6 + 0.4 * Math.min(1, u / 0.6)], r: yy > 0.13 ? u * 10 : 1.4 };
}

// ------------------------------------------------------------------ Tous les acteurs
const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesL, T: number): Act[] {
  const cle = `${T.toFixed(4)}|${d.e.cuts.scene[1].toFixed(4)}`;
  const m = memoA.get(cle);
  if (m) return m;
  const l: Array<Act | null> = [heros(d, T), lutin(d, T), pereNoel(d, T)];
  const r = l.filter((a): a is Act => !!a && (a.ech ?? 1) > 0.02);
  if (memoA.size > 200) memoA.clear();
  memoA.set(cle, r);
  return r;
}
export const acteur = (d: DonneesL, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;
/** Point d'un os d'un acteur (monde). */
export const surOs = (a: Act, os: "torse" | "tete", v: V3): V3 => pt(squeletteA(a)[os], v);
void PARCOURS;
