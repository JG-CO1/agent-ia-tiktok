/**
 * « Il faut un PERMIS POUR PARLER dans cette ville » (humour, voix multiples : `policier`, `passant`, `mamie`, `boulanger`, `enfant`,
 * `collegue`) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène ; `cut(scène, k)` = instant de
 * la coupe d'un plan qui démarre sur ce mot (minutage brut − 0,06 s). Aucun temps absolu écrit en dur (seules les durées internes des
 * gestes sont en secondes).
 * Un seul décor : la RUE DE LA PAROLE (rue commerçante inventée, plein jour). Le trottoir nord (z ∈ [-12, -3,6]) porte toute l'action, devant
 * les façades (d'ouest en est) : POLICE DE LA PAROLE, FLEURISTE, BOULANGERIE, CAFÉ, PRESSING. Le policier progresse d'ouest en est,
 * de victime en victime ; ses CONTRAVENTIONS restent collées sur les gens et les objets et s'accumulent.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { PI, alea, borne, centreTete, k01, lisse, mel, pt, squelette, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesB = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  /** début BRUT (minutage) de chaque mot, par scène */
  mr: number[][];
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesB;
type Mw = { mw: DonneesB["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const AVANCE = 0.06;
const cutR = (mr: number[][], s: number, k: number) => (mr[s]?.[Math.min(k, (mr[s]?.length ?? 1) - 1)] ?? 0) - AVANCE;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesB {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesB["mw"] = m.scenes.map(() => []);
  const mr: number[][] = m.scenes.map(() => []);
  for (const w of m.mots) {
    (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
    (mr[w.scene] ??= []).push(w.debut);
  }
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec, mw, mr, e: evenements({ mw }, mr) };
}

// ------------------------------------------------------------------ Le décor (constantes partagées avec monde.ts et plans.ts)
/** Façades nord (nu de façade à z = FN) et sud (z = FS) ; bordures des trottoirs ; chaussée entre les deux. */
export const RUE = { FN: -12, FS: 12, BN: -3.6, BS: 3.6 };
/** Commerces du côté nord : [x0, x1]. */
export const POSTE: [number, number] = [-31, -22];
export const FLEURISTE: [number, number] = [-21, -14];
export const BOULANGERIE: [number, number] = [-13, -5];
export const CAFE: [number, number] = [-4, 8];
export const PRESSING: [number, number] = [9, 18];
/** Mobilier : panneau « PERMIS DE PARLER OBLIGATOIRE », banc de la mamie, vitrine de la boulangerie, arbre en bac, tables de la terrasse,
 *  panneau municipal (l'affiche de la loi), banc du final, lampadaire et arbre de la tempête, voiture garée, nuage verbalisé. */
export const PANNEAU: V3 = [-23.4, 0, -8.6];
export const BANC_MAMIE: V3 = [-17.2, 0, -9.7];
export const VITRINE = { x0: -12.4, x1: -8.0, y0: 0.9, y1: 3.3, z: -11.84 };
export const ARBRE_BAC: V3 = [-5.0, 0, -9.0];
export const TABLES: V3[] = [[-2.6, 0, -10.1], [7.0, 0, -10.2]];
export const AFFICHE: V3 = [5.4, 0, -9.8];
export const BANC_FIN: V3 = [1.95, 0, -8.8];
export const LAMPADAIRES: number[] = [-30, -7.2, 6.2, 16];
export const ARBRES_RUE: number[] = [-36, 8.6, 22, 30];
export const ARBRE_TEMPETE: V3 = [8.6, 0, -4.7];
export const VOITURE: V3 = [9.0, 0, -1.9];
export const NUAGE: V3 = [-46, 19, 1.5];
/** Plaque de rue « RUE DE LA PAROLE » (sur la façade, entre la boulangerie et le café). */
export const PLAQUE_RUE: V3 = [-4.6, 5.4, -11.9];
/** Hauteur de l'assise des bancs. */
export const ASSISE = 0.62;

// ------------------------------------------------------------------ Maths
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const viserA = (a: V3 | [number, number, number], b: V3 | [number, number, number]) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, mr: number[][]) {
  const T = (s: number, k: number) => t(d, s, k);
  const Fi = (s: number, k: number) => f(d, s, k);
  const C = (s: number, k: number) => cutR(mr, s, k);
  const e = {
    // S1 — l'accroche
    dans: T(0, 0),
    interdit0: T(0, 7),
    et0: T(0, 8),
    moi0: T(0, 10),
    fin0: Fi(0, 12),
    // S2 — bonjour
    bonjour: T(1, 0),
    vous1: T(1, 2),
    permis1: T(1, 5),
    cent: T(1, 10),
    euros1: T(1, 12),
    salut: T(1, 13),
    fin1: Fi(1, 15),
    // S3 — ça va ?
    cava: T(2, 0),
    vous2: T(2, 3),
    trois2: T(2, 11),
    euros2: T(2, 13),
    question: T(2, 14),
    jene: T(2, 17),
    cinq: T(2, 21),
    euros2b: T(2, 23),
    absence: T(2, 24),
    fin2: Fi(2, 27),
    // S4 — la boulangerie
    une: T(3, 0),
    vous3: T(3, 5),
    huit: T(3, 13),
    euros3: T(3, 15),
    adjectif: T(3, 16),
    mais3: T(3, 19),
    pain: T(3, 23),
    pub: T(3, 25),
    neuf: T(3, 28),
    euros3b: T(3, 30),
    fin3: Fi(3, 31),
    // S5 — atchoum
    atchoum: T(4, 0),
    mille: T(4, 2),
    euros4: T(4, 3),
    fin4: Fi(4, 6),
    // S6 — zen, le pigeon, le mime
    bon: T(5, 0),
    calme: T(5, 3),
    respire: T(5, 5),
    vousP: T(5, 6),
    pigeon: T(5, 8),
    vous5: T(5, 10),
    deux: T(5, 17),
    euros5: T(5, 19),
    et5: T(5, 21),
    silence: T(5, 24),
    trois5: T(5, 28),
    euros5b: T(5, 30),
    fin5: Fi(5, 31),
    // S7 — le collègue
    chef: T(6, 0),
    vous6: T(6, 4),
    cafe6: T(6, 12),
    homol6: T(6, 14),
    mais6: T(6, 16),
    moi6: T(6, 19),
    collegue6: T(6, 23),
    quatre: T(6, 27),
    euros6: T(6, 29),
    fin6: Fi(6, 30),
    // S8 — la question, le craquage
    et7: T(7, 0),
    monsieur: T(7, 2),
    permis7: T(7, 6),
    moi7: T(7, 10),
    je7: T(7, 12),
    loi7: T(7, 15),
    tout: T(7, 17),
    monde7: T(7, 19),
    verbal: T(7, 21),
    rue7: T(7, 24),
    arbres: T(7, 27),
    nuages: T(7, 30),
    fin7: Fi(7, 31),
    // S9 — supprimé
    chef8: T(8, 0),
    le8: T(8, 2),
    vient: T(8, 6),
    supp: T(8, 8),
    supp2: T(8, 9),
    mais8: T(8, 11),
    je8: T(8, 14),
    vous8: T(8, 15),
    permis8: T(8, 18),
    cinquante: T(8, 23),
    euros8: T(8, 24),
    fin8: Fi(8, 24),
    // S10 — le carnet
    mais9: T(9, 0),
    carnet: T(9, 5),
    vousmeme: T(9, 7),
    vous9: T(9, 8),
    loi9: T(9, 12),
    hier: T(9, 13),
    et9: T(9, 14),
    premiere: T(9, 17),
    serait: T(9, 19),
    phrase: T(9, 23),
    fin9: Fi(9, 24),
  };
  const cuts = {
    scene: Array.from({ length: 10 }, (_, s) => C(s, 0) - 0.005),
    /** début du plan large du « ka-boom » (S8) */
    tout: C(7, 17) - 0.005,
  };
  return {
    ...e,
    cuts,
    /** la chute du policier sur le banc (S10) */
    chute: e.hier + 0.2,
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}

// ------------------------------------------------------------------ Les contraventions
/** Où une contravention est collée (résolu dans monde.ts à partir des acteurs). */
export type Hote =
  | { k: "os"; act: string; os: "torse" | "tete"; p: V3; r?: V3 }
  | { k: "main"; act: string; cote: "g" | "d"; p: V3; r?: V3 }
  | { k: "pigeon" }
  | { k: "monde"; p: V3; r?: V3 };
export type Contra = { id: string; montant: string; motif: string; de: "policier" | "collegue"; ecrit: number; dechire: number; colle: number; sur: Hote; l: number; jusqua?: number };
const memoC = new WeakMap<Ev, Contra[]>();
/** Toutes les contraventions (dans l'ordre) : montant, motif, instants (écrite, déchirée, collée), support, largeur (u). */
export function contraventions(e: Ev): Contra[] {
  let l = memoC.get(e);
  if (l) return l;
  const c = (id: string, montant: string, motif: string, dechire: number, colle: number, sur: Hote, l0 = 0.64, de: "policier" | "collegue" = "policier", ecrit = dechire - 0.9): Contra => ({ id, montant, motif, de, ecrit, dechire, colle: Math.max(colle, dechire + 0.22), sur, l: l0 });
  l = [
    c("c150", "150 €", "SALUTATION NON DÉCLARÉE", e.euros1, e.salut - 0.04, { k: "os", act: "passant", os: "torse", p: [0, 0.56, 0.275], r: [0, 0, 0.08] }, 0.66, "policier", e.cent - 0.2),
    c("c300", "300 €", "QUESTION NON HOMOLOGUÉE", e.euros2, e.question - 0.04, { k: "os", act: "mamie", os: "torse", p: [0.08, 0.56, 0.275], r: [0, 0, -0.1] }, 0.62, "policier", e.trois2 - 0.25),
    c("c500", "500 €", "ABSENCE DE RÉPONSE CERTIFIÉE", e.cinq + 0.2, e.euros2b, { k: "os", act: "mamie", os: "tete", p: [0.02, 0.66, 0.44], r: [-0.06, 0, 0.1] }, 0.5, "policier", e.cinq - 0.15),
    c("c800", "800 €", "ADJECTIF NON AUTORISÉ", e.euros3, e.adjectif - 0.04, { k: "main", act: "boulanger", cote: "d", p: [0, -0.02, 0.62] }, 0.6, "policier", e.huit - 0.2),
    c("c900", "900 €", "PUBLICITÉ ORALE", e.neuf, e.euros3b, { k: "monde", p: [(VITRINE.x0 + VITRINE.x1) / 2, 2.15, VITRINE.z + 0.1] }, 1.15, "policier", e.pub - 0.1),
    c("c1000", "1 000 €", "ÉTERNUEMENT SANS SOUS-TITRES", e.mille, e.euros4 + 0.12, { k: "os", act: "enfant", os: "torse", p: [0, 0.56, 0.275] }, 0.62, "policier", e.atchoum + 0.3),
    c("c2000", "2 000 €", "ROUCOULEMENT SANS PERMIS", e.deux, e.euros5, { k: "pigeon" }, 0.62, "policier", e.vous5),
    c("c3000", "3 000 €", "SILENCE NON DÉCLARÉ", e.trois5, e.euros5b, { k: "os", act: "mime", os: "torse", p: [0, 0.56, 0.275], r: [0, 0, 0.06] }, 0.66, "policier", e.silence),
    { ...c("ccafe", "INTERDIT", "CAFÉ NON HOMOLOGUÉ", e.cafe6, e.homol6, { k: "main", act: "collegue", cote: "d", p: [0, -0.2, 0.3], r: [0, 0, 0] }, 0.52, "policier", e.vous6 + 0.4), jusqua: e.cuts.scene[7] },
    c("c4000", "4 000 €", "COLLÈGUE NON DÉCLARÉ", e.quatre, e.euros6, { k: "os", act: "collegue", os: "tete", p: [0, 0.46, 0.45], r: [0, 0, -0.08] }, 0.7, "policier", e.collegue6),
    // la tempête (S8) : il verbalise tout ce qui l'entoure
    c("cvoit", "VERBALISÉ", "VOITURE BAVARDE", e.monde7, e.monde7 + 0.55, { k: "monde", p: [VOITURE[0] - 0.2, 0.95, VOITURE[2] + 1.03], r: [0, 0, 0.1] }, 1.15),
    c("clamp", "VERBALISÉ", "LUMIÈRE NON DÉCLARÉE", e.verbal, e.verbal + 0.45, { k: "monde", p: [LAMPADAIRES[2], 2.6, RUE.BN - 0.6 + 0.12], r: [0, 0, -0.08] }, 0.9),
    c("crue", "VERBALISÉ", "LA RUE", e.rue7 - 0.3, e.rue7 + 0.05, { k: "monde", p: [PLAQUE_RUE[0], PLAQUE_RUE[1], RUE.FN + 0.42], r: [0, 0, 0.12] }, 1.3),
    c("carbre", "VERBALISÉ", "LES ARBRES", e.arbres - 0.25, e.arbres + 0.2, { k: "monde", p: [ARBRE_TEMPETE[0], 3.95, ARBRE_TEMPETE[2] + 1.27], r: [0, 0, -0.12] }, 1.1),
    c("cnuage", "VERBALISÉ", "LES NUAGES", e.nuages - 0.3, e.nuages + 0.7, { k: "monde", p: [NUAGE[0] + 2.85, NUAGE[1] - 1.0, NUAGE[2] + 1.6], r: [0, PI / 2, 0.08] }, 7.0),
    // le twist : c'est le collègue qui verbalise le chef
    c("c50", "50 €", "PAROLE SANS PERMIS", e.cinquante, e.euros8 + 0.05, { k: "os", act: "policier", os: "tete", p: [0.03, 0.64, 0.45], r: [-0.05, 0, 0.12] }, 0.5, "collegue", e.vous8 + 0.4),
  ];
  memoC.set(e, l);
  return l;
}

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme. Ne s'anime QUE sur les répliques du personnage. */
export function parle(d: DonneesB, qui: string, T: number): 0 | 1 | 2 | 3 {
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

export type Role = "policier" | "collegue" | "passant" | "mamie" | "boulanger" | "enfant" | "mime" | "figurant";
export type Tient = "rien" | "carnet" | "stylo" | "sifflet" | "gobelet" | "baguette" | "sac" | "document" | "tasse";
export type Act = {
  id: string;
  role: Role;
  /** figurant : indice du costume */
  v?: number;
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
  /** document du collègue : 0 sans tampon, 1 tamponné « SUPPRIMÉ » */
  doc?: number;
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
    // après l'arrivée : il se tourne vers ry (0,3 s)
    const k = k01(T, s.b, s.b + 0.3);
    ry = D > 0.05 ? melA(cap, s.ry, k) : s.ry;
    x = s.x;
    z = s.z;
  }
  return { p: [x, 0, z], ry, v: 0, dist, saut: 0 };
}
const E = (a: number, b: number, x: number, z: number, ry: number, saut?: number): Etape => ({ a, b, x, z, ry, saut });

/** Positions clés (pieds) des personnages. */
export const POS = {
  policier0: [-20.6, -6.9] as [number, number],
  passant: [-24.4, -6.5] as [number, number],
  mamie: [BANC_MAMIE[0] - 0.55, BANC_MAMIE[2] + 0.05] as [number, number],
  boulanger: [-10.4, -9.4] as [number, number],
  enfant: [-3.4, -6.7] as [number, number],
  pigeon: [1.5, -5.1] as [number, number],
  mime: [3.9, -6.7] as [number, number],
};

const memoP = new WeakMap<Ev, Etape[]>();
function etapesPolicier(e: Ev): Etape[] {
  let l = memoP.get(e);
  if (l) return l;
  const S = e.cuts.scene;
  l = [
    E(-1e9, -1e9, POS.policier0[0], POS.policier0[1], 0),
    // S2 : il SURGIT d'un bond devant le passant
    E(e.vous1 - 0.42, e.vous1 + 0.02, POS.passant[0] + 1.85, -6.5, -1.15, 0.9),
    // S3 : vers la mamie (banc)
    E(S[2] + 0.15, mel(S[2] + 0.15, e.vous2 - 0.1, 0.6), -17.0, -7.4, -1.25),
    E(mel(S[2] + 0.15, e.vous2 - 0.1, 0.6), e.vous2 - 0.1, POS.mamie[0] + 2.3, -9.3, -1.25),
    // S4 : vers le boulanger, puis face à la vitrine pour « Publicité orale ! »
    E(S[3] + 0.05, mel(S[3] + 0.05, e.vous3 - 0.1, 0.65), -11.4, -7.5, -1.2),
    E(mel(S[3] + 0.05, e.vous3 - 0.1, 0.65), e.vous3 - 0.1, POS.boulanger[0] + 2.0, -8.9, -1.2),
    E(e.pub - 0.25, e.pub + 0.15, POS.boulanger[0] + 1.6, -9.0, -2.55),
    // S5 : vers l'enfant
    E(e.fin3 + 0.1, mel(e.fin3 + 0.1, e.mille - 0.15, 0.45), -5.0, -7.7, -1.15),
    E(mel(e.fin3 + 0.1, e.mille - 0.15, 0.45), mel(e.fin3 + 0.1, e.mille - 0.15, 0.75), -2.6, -7.7, -1.15),
    E(mel(e.fin3 + 0.1, e.mille - 0.15, 0.75), e.mille - 0.15, POS.enfant[0] + 1.9, -6.6, -1.15),
    // S6 : zen, face à nous ; bond vers le pigeon ; puis vers le mime
    E(S[5] - 0.2, e.bon + 0.1, 0.0, -6.1, 0.15),
    E(e.vousP - 0.15, e.vousP + 0.28, 0.55, -5.75, 0.9, 0.7),
    E(e.et5 - 0.15, e.et5 + 0.45, POS.mime[0] - 1.95, -6.5, 1.2),
    // S7 : il se tourne vers le collègue
    E(e.chef - 0.1, e.chef + 0.3, POS.mime[0] - 1.95, -6.5, -1.15),
    // S10 : il recule vers le banc (la chute est une bascule à part)
    E(e.cuts.scene[9] - 0.1, e.mais9 + 0.15, POS.mime[0] - 1.95, -6.5, -0.35),
    E(e.vousmeme, e.vousmeme + 0.35, POS.mime[0] - 1.95, -6.5, 1.2),
    E(e.loi9 - 0.1, e.hier + 0.1, POS.mime[0] - 1.95, -6.5, 0.0),
  ];
  memoP.set(e, l);
  return l;
}
/** Position du policier (pieds, cap, vitesse, bond). */
export const posPolicier = (e: Ev, T: number) => suivre(etapesPolicier(e), T);

// ------------------------------------------------------------------ Poses utilitaires
export const marche = (ph: number, amp = 1): Pose => {
  const s = Math.sin(ph);
  const a = 0.6 * amp;
  return { y: Math.abs(Math.cos(ph)) * 0.06 * amp - 0.02, torse: 0.05 * amp * amp, tete: [0, 0, 0], jg: [-s * a, 0, Math.max(0, -Math.cos(ph)) * 0.6 * amp], jd: [s * a, 0, Math.max(0, Math.cos(ph)) * 0.6 * amp], bg: [s * a * 0.9, 0.05, -0.25 * amp], bd: [-s * a * 0.9, 0.05, -0.25 * amp] };
};
export const debout = (T: number, g = 0): Pose => {
  const r = Math.sin(T * 1.7 + g) * 0.03;
  return { bg: [r, 0.06, -0.05], bd: [-r, 0.06, -0.05], jg: [0], jd: [0], tete: [0, 0, 0] };
};
export const assis = (T: number, h = ASSISE, g = 0): Pose => {
  const r = Math.sin(T * 1.3 + g) * 0.015;
  return { y: h + 0.23 - 0.95, torse: 0.03, tete: [0, 0, 0], jg: [-1.5, 0.02, 1.45], jd: [-1.5, 0.02, 1.45], bg: [-0.55 + r, 0.06, -0.85], bd: [-0.55 - r, 0.06, -0.85] };
};
const mixM = (a: Pose["bg"], b: Pose["bg"], k: number): Pose["bg"] => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
const tete = (p: Pose, lacet: number, tangage = 0, roulis = 0): Pose => ({ ...p, tete: [lacet, tangage, roulis] });
/** Bras croisés. */
const croise = (p: Pose): Pose => ({ ...p, bg: [-0.95, -0.55, -1.75], bd: [-0.85, -0.55, -1.7] });
/** Écrit dans le carnet : carnet à gauche devant la poitrine, stylo qui gratte à droite. */
const ecrit = (p: Pose, T: number): Pose => ({ ...p, bg: [-0.95, -0.42, -1.2], bd: [-0.9 + Math.sin(T * 23) * 0.05, -0.25, -1.3 + Math.sin(T * 17) * 0.06], tete: [0, 0.38, 0] });
/** Fenêtre lissée : monte de a à b, tient, redescend de c à d. */
const fen = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
/** Rebond amorti. */
export const sursaut = (T: number, t0: number, fq = 14, tau = 0.14) => (T < t0 ? 0 : Math.exp(-(T - t0) / tau) * Math.cos((T - t0) * fq));

// ------------------------------------------------------------------ Le policier
/** Phase de verbalisation à l'instant T : écrire, déchirer, tendre/coller. */
function verbalise(d: DonneesB, de: string, T: number): { c: Contra; ph: "ecrit" | "dechire" | "colle"; k: number } | null {
  for (const c of contraventions(d.e)) {
    if (c.de !== de || c.id === "cvoit" || c.id === "clamp" || c.id === "crue" || c.id === "carbre" || c.id === "cnuage") continue;
    if (T >= c.ecrit && T < c.dechire) return { c, ph: "ecrit", k: (T - c.ecrit) / Math.max(0.1, c.dechire - c.ecrit) };
    if (T >= c.dechire && T < c.dechire + 0.14) return { c, ph: "dechire", k: (T - c.dechire) / 0.14 };
    if (T >= c.dechire + 0.14 && T < c.colle + 0.35) return { c, ph: "colle", k: (T - c.dechire - 0.14) / Math.max(0.05, c.colle - c.dechire - 0.14) };
  }
  return null;
}
/** Bras droit qui arrache la souche (geste sec vers l'extérieur), puis bras tendu qui colle. */
const dechireB: Pose["bd"] = [-1.0, 1.25, -0.25];
const colleB: Pose["bd"] = [-1.5, 0.12, -0.08];

export function policier(d: DonneesB, T: number): Act {
  const e = d.e;
  const s = sceneA(e, T);
  const ouv = parle(d, "policier", T);
  const P = posPolicier(e, T);
  let pose: Pose = P.v > 0.3 ? marche(P.dist * 3.2, Math.min(1.5, 0.8 + P.v * 0.12)) : croise(debout(T, 1));
  let face = F("plisse", "colere", ouv ? "dents" : "pince");
  let rouge = 0;
  let droite: Tient = "rien";
  let gauche: Tient = "carnet";
  let lacet = 0;
  let tangage = -0.14; // menton levé
  let ry = P.ry;
  let rx = 0;
  let y = P.saut;
  const parlant = ouv > 0;
  // ---- S1 : bras croisés, menton levé ; « Et c'est MOI qui contrôle » : il pointe la caméra
  if (s === 0) {
    face = F("plisse", "un_haut", ouv ? "dents" : "smirk");
    const k = fen(T, e.et0 - 0.1, e.et0 + 0.15, e.fin0 + 0.6, e.fin0 + 1.0);
    if (k > 0) pose = { ...pose, bd: mixM(pose.bd, [-1.55, 0.05, -0.05], k), torse: -0.06 * k };
    if (T >= e.moi0 - 0.1) face = F("plisse", "colere", ouv ? "dents" : "pince");
  }
  // ---- les bonds (il surgit, il saute sur le pigeon)
  if (P.saut > 0.01) {
    pose = { ...marche(T * 18, 1.4), bg: [-2.6, 0.5, -0.3], bd: [-2.4, 0.5, -0.4] };
    face = F("grand", "haut", "o");
  }
  if (s === 1 && T >= e.vous1 - 0.42) {
    face = F("rond", "colere", ouv ? "dents" : "pince", [0.6, 0]);
    if (T >= e.vous1 + 0.02 && T < e.cent - 0.2) pose = { ...debout(T, 1), bd: [-1.55, 0.1, -0.05], bg: [-0.45, 0.3, -1.15] };
  }
  if (s === 2) {
    face = F("plisse", "colere", ouv ? "dents" : "pince", [-0.6, 0.2]);
    tangage = 0.05;
  }
  if (s === 3) {
    face = F("plisse", "colere", ouv ? "dents" : "pince", [-0.6, 0]);
    if (T >= e.mais3) face = F("furie", "colere", ouv ? "dents" : "pince", [-0.6, 0]);
    if (T >= e.pub - 0.25) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      rouge = 1;
    }
  }
  if (s === 4) face = F("plisse", "colere", ouv ? "dents" : "pince", [-0.6, 0.3]);
  // ---- S6 : ZEN (yeux fermés, mains jointes, il respire)… puis il bondit
  if (s === 5) {
    if (T < e.vousP - 0.15) {
      const resp = Math.sin((T - e.bon) * 2.6);
      pose = { ...debout(T, 1), bg: [-1.15, -0.5, -1.55], bd: [-1.15, -0.5, -1.55], torse: -0.03 * resp, y: 0.02 * resp, tete: [0, -0.1, 0] };
      face = F("ferme", "doux", ouv ? "o" : "sourire");
      tangage = -0.05;
      gauche = "rien";
    } else {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.5, 0.6], { veine: true });
      rouge = 1;
      tangage = 0.2;
      if (T >= e.et5 - 0.15) {
        face = F("furie", "colere", ouv ? "beant" : "dents", [0.6, 0], { veine: true });
        tangage = -0.05;
      }
      if (P.saut <= 0.01 && T < e.deux - 0.9) pose = { ...debout(T, 1), bd: [-1.2, 0.1, -0.05], bg: [-0.45, 0.3, -1.15], torse: 0.18 };
      if (T >= e.et5 - 0.15 && T < e.trois5 - 0.9 && P.v < 0.3) pose = { ...debout(T, 1), bd: [-1.55, 0.05, -0.05], bg: [-0.45, 0.3, -1.15] };
    }
  }
  if (s === 6) {
    face = F("plisse", "colere", ouv ? "dents" : "pince", [-0.6, 0]);
    rouge = 1;
    if (T >= e.collegue6 - 0.1) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.6, 0], { veine: true });
      rouge = 2;
    }
  }
  // ---- S8 : la question… puis il EXPLOSE : il saute, tourne sur lui-même et verbalise TOUT
  if (s === 7) {
    face = F("plisse", "colere", "pince", [-0.6, 0.4]);
    tangage = 0.25;
    if (T >= e.moi7 - 0.15) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      rouge = 3;
      tangage = -0.1;
      const sauts = Math.abs(Math.sin((T - e.moi7) * 7.5));
      y = 0.55 * sauts;
      pose = { ...pose, y: 0, bg: [-2.6 + Math.sin(T * 30) * 0.2, 0.5, -0.6], bd: [-2.6 - Math.sin(T * 30) * 0.2, 0.5, -0.6], jg: [-0.4 * sauts, 0.1, 0.8 * sauts], jd: [-0.4 * sauts, 0.1, 0.8 * sauts] };
    }
    if (T >= e.tout - 0.1) {
      // toupie : il tourne sur lui-même en lançant des contraventions (bras droit qui fouette)
      const tour = (T - e.tout) * 7.0;
      ry = P.ry + tour;
      y = 0.25 * Math.abs(Math.sin((T - e.tout) * 9));
      const fouet = Math.sin((T - e.tout) * 16);
      pose = { ...debout(T, 1), bg: [-0.95, -0.42, -1.2], bd: [-1.6 + 0.5 * fouet, 1.0 + 0.3 * fouet, -0.2], torse: -0.05 };
      gauche = "carnet";
    }
    const n0 = e.nuages - 0.25; // le lancer coïncide avec l'envol de la contravention (déchirée à nuages − 0,3)
    if (T >= n0 - 0.1) {
      // les nuages : il lance vers le ciel
      const k = k01(T, n0 - 0.1, n0 + 0.1);
      ry = melA(P.ry + (n0 - 0.1 - e.tout) * 7.0, viserA(P.p, NUAGE), k01(T, n0 - 0.12, n0 + 0.02));
      pose = { ...debout(T, 1), bg: [-0.95, -0.42, -1.2], bd: mixM([-1.6, 1.0, -0.2], [-3.0, 0.2, -0.1], k), torse: -0.18 * k };
      tangage = -0.7 * k;
      y = 0.3 * k * (1 - k01(T, n0 + 0.3, n0 + 0.7));
    }
  }
  // ---- S9 : « Supprimé ?! » : il proteste… puis la contravention sur le front : il se fige et louche
  if (s === 8) {
    face = F("rond", "haut", ouv ? "beant" : "o", [-0.6, 0]);
    if (T < e.supp2 - 0.1) face = F("normal", "fronces", "pince", [-0.6, 0.1]);
    if (T >= e.supp2 - 0.1 && T < e.vous8) {
      pose = { ...debout(T, 1), bg: [-0.75, 0.5, -1.1], bd: [-0.75 + Math.sin(T * 14) * 0.15, 0.5, -1.1] };
      face = F("rond", "inquiet", ouv ? "beant" : "o", [-0.6, 0], { sueur: true });
      rouge = 1;
    }
    if (T >= e.vous8) face = F("rond", "inquiet", "o", [-0.6, 0], { sueur: true });
    if (T >= e.euros8 + 0.05) {
      // figé, raide, il louche sur le papier
      pose = { ...debout(T, 1), bg: [0.05, 0.08, 0], bd: [0.05, 0.08, 0] };
      face = F("louche", "haut", "o", [0, 0]);
      tangage = 0;
      rouge = 0;
    }
  }
  // ---- S10 : il hurle face caméra… puis s'évanouit en arrière sur le banc
  if (s === 9) {
    face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
    rouge = 3;
    tangage = -0.1;
    lacet = 0;
    pose = { ...debout(T, 1), bg: [-2.3 + Math.sin(T * 25) * 0.15, 0.6, -1.4], bd: [-2.3 - Math.sin(T * 25) * 0.15, 0.6, -1.4] };
    if (T >= e.vousmeme - 0.1) {
      face = F("grand", "inquiet", "o", [0.7, 0], { sueur: true });
      rouge = 0;
      lacet = 0.15;
      pose = { ...debout(T, 1), bg: [0.05, 0.1, 0], bd: [0.05, 0.1, 0] };
    }
    if (T >= e.loi9) face = F("points", "inquiet", "o", [0.7, 0.2], { sueur: true });
    if (T >= e.chute - 0.05) {
      // raide comme une planche, il bascule en arrière sur le banc
      const k = k01(T, e.chute, e.chute + 0.55);
      rx = -1.22 * k * k + 0.05 * sursaut(T, e.chute + 0.55, 16, 0.12);
      face = F("spirale", "plat", "o");
      lacet = 0;
      pose = { ...debout(T, 1), bg: [-0.5 * k, 0.4 * k, 0], bd: [-0.5 * k, 0.4 * k, 0], jg: [0.25 * k, 0.04, 0], jd: [0.25 * k, 0.04, 0] };
      tangage = -0.2 * k;
    }
  }
  // ---- verbalisation (écrire, déchirer, coller) : prioritaire sur le reste
  const v = verbalise(d, "policier", T);
  if (v && s !== 7) {
    droite = "stylo";
    if (v.ph === "ecrit") pose = ecrit(P.v > 0.3 ? marche(P.dist * 3.2, 0.9) : debout(T, 1), T);
    else if (v.ph === "dechire") pose = { ...ecrit(debout(T, 1), T), bd: mixM([-0.9, -0.25, -1.3], dechireB, lisse(v.k)) };
    else pose = { ...debout(T, 1), bg: [-0.95, -0.42, -1.2], bd: mixM(dechireB, colleB, lisse(Math.min(1, v.k))), torse: 0.1 * Math.min(1, v.k) };
    if (v.ph !== "ecrit") droite = "rien";
    if (v.c.id === "c900") pose = { ...pose, bd: v.ph === "colle" ? mixM(dechireB, [-1.7, 0.1, -0.05], lisse(Math.min(1, v.k))) : pose.bd };
    if (v.c.id === "c2000" && v.ph === "colle") pose = { ...pose, torse: 0.55 * Math.min(1, v.k), bd: mixM(dechireB, [-0.9, 0.05, -0.05], lisse(Math.min(1, v.k))) };
    tangage = v.ph === "ecrit" ? 0.35 : tangage;
  }
  if (s === 3 && T >= e.pub && T < e.fin3 + 0.1) {
    // « Publicité orale ! » : il bombarde la vitrine de contraventions
    const f2 = Math.sin((T - e.pub) * 18);
    pose = { ...debout(T, 1), bg: [-0.95, -0.42, -1.2], bd: [-1.55 + 0.35 * f2, 0.35 + 0.2 * f2, -0.1] };
    droite = "rien";
  }
  if (s >= 7 && T >= e.chef8 - 0.1) gauche = "rien";
  // pas d'objet pendant le zen ni pendant la chute
  if (s === 9) gauche = "rien";
  if (!v && gauche === "carnet" && (pose.bg[1] ?? 0) <= -0.54 && pose.bg[0] < -0.9) gauche = "rien";
  pose = { ...pose, y: (pose.y ?? 0) + y, tete: [lacet, tangage, 0] };
  void parlant;
  return { id: "policier", role: "policier", p: P.p, ry, rx, pose, face, ouv, rouge, droite, gauche };
}

// ------------------------------------------------------------------ Le collègue
export function collegue(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 6) return null;
  const ouv = parle(d, "collegue", T);
  const pol = posPolicier(e, T).p;
  let pose: Pose = debout(T, 3);
  let face = F("mifermes", "plat", ouv ? "dents" : "droite", [0.5, 0]);
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  let lacet = 0;
  let p: V3;
  let ry: number;
  if (s === 6) {
    // il sort du café avec deux cafés
    const l: Etape[] = [E(-1e9, -1e9, CAFE[0] + 5.0, RUE.FN + 0.5, PI), E(e.cuts.scene[6] - 1.6, e.chef - 0.05, pol[0] - 2.1, -6.0, 1.15)];
    const P = suivre(l, T);
    p = P.p;
    ry = P.ry;
    if (P.v > 0.3) pose = marche(P.dist * 3.4, 0.9);
    droite = "gobelet";
    gauche = "gobelet";
    pose = { ...pose, bg: [-1.15, -0.1, -0.85], bd: [-1.15, 0.1, -0.85] };
    if (T >= e.mais6 - 0.1) {
      // « Mais chef, c'est moi, votre collègue ! » : il se désigne lui-même
      pose = { ...pose, bg: mixM(pose.bg, [-0.9, -0.55, -1.9], k01(T, e.moi6 - 0.2, e.moi6 + 0.05) * (1 - k01(T, e.collegue6 + 0.2, e.collegue6 + 0.5))) };
      face = F("normal", "haut", ouv ? "dents" : "droite", [0.5, 0]);
    }
    if (T >= e.euros6) face = F("normal", "plat", "droite", [0, 0]);
  } else if (s === 7) {
    // parti chercher le document (hors champ)
    return null;
  } else if (s === 8) {
    // il arrive en COURANT avec le document officiel
    const l: Etape[] = [E(-1e9, -1e9, -15.0, -6.0, PI / 2), E(e.cuts.scene[8] - 0.4, e.vient - 0.3, pol[0] - 2.0, -6.2, 1.2)];
    const P = suivre(l, T);
    p = P.p;
    ry = P.ry;
    pose = P.v > 0.3 ? marche(P.dist * 2.6, 1.6) : debout(T, 3);
    droite = "document";
    face = F("normal", "haut", ouv ? "dents" : "droite", [0.5, 0]);
    if (P.v <= 0.3) pose = { ...pose, bd: [-1.9, 0.15, -0.6] };
    if (T >= e.mais8) {
      pose = { ...debout(T, 3), bd: [-0.3, 0.2, -0.3] };
      droite = "document";
      face = F("mifermes", "plat", "droite", [0.5, 0]);
    }
    if (T >= e.vous8 - 0.1) {
      droite = "rien";
      gauche = "carnet";
      face = F("mifermes", "plat", ouv ? "dents" : "droite", [0.5, 0]);
    }
  } else {
    // S10 : impassible, il montre l'affiche de la loi sur le panneau municipal
    // pendant que le chef hurle, il va tranquillement se poster à côté de l'affiche (en passant derrière lui)
    const l: Etape[] = [
      E(-1e9, -1e9, pol[0] - 2.0, -6.2, 1.2),
      E(e.cuts.scene[9] + 0.3, e.mais9 + 1.4, 0.9, -7.75, 1.4),
      E(e.mais9 + 1.4, e.vousmeme - 0.1, AFFICHE[0] + 1.9, AFFICHE[2] + 1.45, -0.35),
    ];
    const P = suivre(l, T);
    p = P.p;
    ry = P.ry;
    pose = P.v > 0.3 ? marche(P.dist * 3.4, 0.9) : debout(T, 3);
    gauche = "carnet";
    const k = k01(T, e.vousmeme - 0.05, e.vousmeme + 0.25);
    // bras droit tendu sur le côté (vers l'affiche)
    if (k > 0) pose = { ...pose, bd: mixM(pose.bd, [-1.0, 1.25, -0.08], k) };
    lacet = -0.3 * k;
    face = F("mifermes", "plat", ouv ? "dents" : "droite", [0.3, 0]);
    if (T >= e.chute + 0.3) face = F("mifermes", "un_haut", "smirk", [0.6, 0.3]);
  }
  const v = verbalise(d, "collegue", T);
  if (v) {
    gauche = "carnet";
    if (v.ph === "ecrit") pose = ecrit(debout(T, 3), T);
    else if (v.ph === "dechire") pose = { ...ecrit(debout(T, 3), T), bd: mixM([-0.9, -0.25, -1.3], dechireB, lisse(v.k)) };
    else pose = { ...debout(T, 3), bg: [-0.95, -0.42, -1.2], bd: mixM(dechireB, [-2.0, 0.05, -0.2], lisse(Math.min(1, v.k))) };
    droite = v.ph === "ecrit" ? "stylo" : "rien";
  }
  pose = { ...pose, tete: [lacet, v && v.ph === "ecrit" ? 0.35 : -0.02, 0] };
  return { id: "collegue", role: "collegue", p, ry, ech: 1.06, pose, face, ouv, droite, gauche, doc: k01(T, e.supp - 0.05, e.supp + 0.12) };
}
/** La contravention du collègue (S9) : il tient son propre carnet. */
void 0;

// ------------------------------------------------------------------ Les victimes
export function passant(d: DonneesB, T: number): Act {
  const e = d.e;
  const ouv = parle(d, "passant", T);
  const l: Etape[] = [
    E(-1e9, -1e9, -44, -6.3, PI / 2),
    E(e.cuts.scene[0], e.bonjour - 0.1, POS.passant[0], POS.passant[1], 0.6),
    E(e.salut + 0.2, e.salut + 0.5, POS.passant[0], POS.passant[1], 1.0),
    // S3 : il s'éloigne un peu, sonné, et reste planté à fixer sa contravention
    E(e.cuts.scene[2] + 0.4, e.cuts.scene[2] + 3.2, -22.6, -4.9, 0.5),
  ];
  const P = suivre(l, T);
  let pose: Pose = P.v > 0.3 ? marche(P.dist * 3.4, 1.0) : debout(T, 2);
  let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
  let tangage = 0;
  const salue = fen(T, e.bonjour - 0.25, e.bonjour, e.vous1 - 0.1, e.vous1 + 0.15);
  if (salue > 0) pose = { ...pose, bd: mixM(pose.bd, [-2.7 + Math.sin(T * 16) * 0.3, -0.35, -0.3], salue) };
  if (T >= e.vous1 - 0.25) {
    face = F("rond", "haut", "o", [0.6, 0]);
    pose = { ...pose, bg: mixM(pose.bg, [0.3, 0.5, -0.2], k01(T, e.vous1 - 0.2, e.vous1)) };
  }
  if (T >= e.salut - 0.04) {
    face = F("points", "inquiet", "o", [0, 1]);
    tangage = 0.5;
  }
  if (T >= e.cuts.scene[2] + 0.4) {
    face = F("points", "inquiet", "tremble", [0, 1], { sueur: true });
    tangage = 0.45;
  }
  if (T >= e.moi7 && T < e.fin7 + 1) {
    face = F("rond", "haut", "o", [0.6, 0]);
    tangage = -0.1;
  }
  pose = { ...pose, tete: [0, tangage, 0] };
  return { id: "passant", role: "passant", p: P.p, ry: P.ry, pose, face, ouv, droite: "rien", gauche: "rien" };
}
export function mamie(d: DonneesB, T: number): Act {
  const e = d.e;
  const ouv = parle(d, "mamie", T);
  let pose = assis(T, ASSISE, 4);
  let face = F("joie", "doux", ouv ? "dents" : "sourire", [0.6, 0], { rose: true });
  let lacet = 0.25;
  let tangage = 0;
  // « Ça va ? » : elle tend la joue (penchée vers lui)
  if (T >= e.cava - 0.3 && T < e.vous2) {
    pose = { ...pose, roulis: -0.12, torse: 0.08 };
    lacet = 0.6;
    face = F("joie", "doux", ouv ? "dents" : "sourire", [0.8, 0], { rose: true });
  }
  if (T >= e.vous2) face = F("rond", "haut", "o", [0.8, 0]);
  if (T >= e.question - 0.04) {
    face = F("points", "inquiet", "o", [0, 1]);
    tangage = 0.4;
    lacet = 0;
  }
  if (T >= e.jene - 0.15) {
    // « Je ne sais pas… » : haussement d'épaules, mains ouvertes
    face = F("grand", "inquiet", ouv ? "dents" : "tremble", [0.7, 0]);
    pose = { ...pose, bg: [-0.8, 0.55, -1.2], bd: [-0.8, 0.55, -1.2] };
    tangage = 0;
    lacet = 0.4;
  }
  if (T >= e.euros2b) {
    // la contravention sur le front : elle LOUCHE dessus, bouche bée (et le restera)
    face = F("louche", "haut", "o");
    tangage = -0.12;
    lacet = 0;
    pose = assis(T, ASSISE, 4);
  }
  pose = { ...pose, tete: [lacet, tangage, 0] };
  return { id: "mamie", role: "mamie", p: [POS.mamie[0], 0, POS.mamie[1]], ry: 0.55, pose, face, ouv, droite: "sac" };
}
export function boulanger(d: DonneesB, T: number): Act {
  const e = d.e;
  const ouv = parle(d, "boulanger", T);
  let pose = debout(T, 5);
  let face = F("joie", "haut", ouv ? "dents" : "grand_sourire", [0.6, 0], { rose: true });
  let droite: Tient = "baguette";
  let tangage = 0;
  let lacet = 0.2;
  // il tend la baguette (bras droit en avant)
  pose = { ...pose, bd: [-1.25, 0.1, -0.35], torse: 0.06 };
  if (T >= e.vous3) face = F("rond", "haut", "o", [0.6, 0]);
  if (T >= e.adjectif - 0.04) {
    face = F("points", "inquiet", "o", [0.2, 0.4]);
    tangage = 0.3;
    lacet = 0;
  }
  if (T >= e.mais3 - 0.15) {
    // « Mais je vends du pain ! » : la baguette brandie, l'autre bras ouvert
    face = F("furie", "inquiet", ouv ? "beant" : "dents", [0.6, 0], { sueur: true });
    pose = { ...pose, bd: [-2.6 + Math.sin(T * 15) * 0.2, 0.25, -0.2], bg: [-0.8, 0.6, -0.9] };
    tangage = -0.1;
    lacet = 0.25;
  }
  if (T >= e.pub) {
    face = F("grand", "inquiet", "o", [-0.9, 0]);
    lacet = -0.9;
    pose = { ...pose, bd: [-0.4, 0.15, -0.2], bg: [-0.2, 0.3, -0.4] };
  }
  if (T >= e.fin3 + 0.3) {
    face = F("points", "inquiet", "tremble", [-0.9, 0], { sueur: true });
    lacet = -0.6;
  }
  pose = { ...pose, tete: [lacet, tangage, 0] };
  return { id: "boulanger", role: "boulanger", p: [POS.boulanger[0], 0, POS.boulanger[1]], ry: 0.75, pose, face, ouv, droite };
}
export function enfant(d: DonneesB, T: number): Act {
  const e = d.e;
  const ouv = parle(d, "enfant", T);
  const l: Etape[] = [
    E(-1e9, -1e9, POS.enfant[0], POS.enfant[1], 0.9),
    // S8 : il s'avance vers le policier pour sa question
    E(e.cuts.scene[7] - 0.2, e.monsieur + 0.1, 0.0, -5.6, 0.95),
    // le craquage : il file se cacher derrière une table de la terrasse
    E(e.tout + 0.1, e.tout + 0.9, TABLES[0][0] + 0.9, TABLES[0][2] + 1.5, 0.4),
    // S10 : il revient vers nous pour la question finale
    E(e.hier - 0.2, e.et9 + 0.1, -1.6, -5.3, 0.05),
  ];
  const P = suivre(l, T);
  let pose: Pose = P.v > 0.3 ? marche(P.dist * 4.0, P.v > 3 ? 1.5 : 1.0) : debout(T, 6);
  let face = F("normal", "doux", ouv ? "dents" : "sourire", [0.6, 0]);
  let lacet = 0;
  let tangage = 0;
  let rx = 0;
  // l'éternuement : il se cambre (inspiration), puis ATCHOUM, tout le corps part en avant
  if (T >= e.atchoum - 0.5 && T < e.atchoum + 0.6) {
    const ins = k01(T, e.atchoum - 0.5, e.atchoum - 0.05);
    const ex = k01(T, e.atchoum - 0.05, e.atchoum + 0.08) * (1 - k01(T, e.atchoum + 0.3, e.atchoum + 0.6));
    pose = { ...pose, torse: -0.25 * ins * (1 - ex) + 0.45 * ex, bg: [-0.6 * ex, 0.5, -0.6], bd: [-0.6 * ex, 0.5, -0.6] };
    tangage = -0.4 * ins * (1 - ex) + 0.25 * ex;
    face = ex > 0.2 ? F("ferme", "fronces", "beant") : F("mifermes", "haut", "o", [0, -0.8]);
  }
  if (T >= e.mille - 0.1 && T < e.cuts.scene[6]) face = F("rond", "haut", "o", [0.6, 0]);
  if (T >= e.euros4 + 0.12 && T < e.cuts.scene[6]) {
    face = F("points", "inquiet", "o", [0, 1]);
    tangage = 0.4;
  }
  if (T >= e.cuts.scene[6] && T < e.cuts.scene[7]) face = F("normal", "haut", "o", [0.7, 0]);
  if (T >= e.cuts.scene[7] - 0.2) {
    // la question, innocente : il lève les yeux vers le policier
    face = F("normal", "doux", ouv ? "dents" : "sourire", [0.6, -0.5]);
    tangage = -0.3;
    if (ouv === 0 && T > e.et7 + 0.3) face = F("grand", "haut", "sourire", [0.6, -0.5]);
  }
  if (T >= e.moi7 - 0.1) {
    face = F("rond", "haut", "o", [0.6, -0.4]);
    pose = { ...pose, bg: [-2.4, 0.4, -1.9], bd: [-2.4, 0.4, -1.9] };
  }
  if (T >= e.tout + 0.9) {
    // caché derrière la table : accroupi, il regarde
    pose = { ...debout(T, 6), y: -0.35, torse: 0.25, jg: [-1.0, 0.1, 1.6], jd: [-1.0, 0.1, 1.6], bg: [-1.2, 0.2, -0.8], bd: [-1.2, 0.2, -0.8] };
    face = F("grand", "inquiet", "o", [0.5, 0]);
    tangage = -0.1;
    lacet = 0.4;
  }
  if (T >= e.hier - 0.2) {
    pose = P.v > 0.3 ? marche(P.dist * 4.0, 1.0) : debout(T, 6);
    face = F("normal", "doux", ouv ? "dents" : "sourire", [0, 0]);
    lacet = 0;
    tangage = 0;
  }
  if (T >= e.et9 + 0.1 && ouv === 0) face = F("plisse", "un_haut", "smirk", [0, 0]);
  pose = { ...pose, tete: [lacet, tangage, 0] };
  return { id: "enfant", role: "enfant", p: P.p, ry: P.ry, rx, ech: 0.74, pose, face, ouv };
}
export function mime(d: DonneesB, T: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 4) return null;
  const l: Etape[] = [
    E(-1e9, -1e9, POS.mime[0], POS.mime[1], -0.6),
    // pendant la tempête il s'éclipse, à pas de loup, vers l'est
    E(e.verbal, e.verbal + 3.2, 16, -6.2, PI / 2),
  ];
  const P = suivre(l, T);
  // le « mur invisible » : paumes à plat devant lui
  let pose: Pose = { ...debout(T, 8), bg: [-1.45, 0.1, -0.9], bd: [-1.45, 0.1, -0.9] };
  let face = F("normal", "haut", "triste", [0.3, 0]);
  let tangage = 0;
  if (T >= e.et5) face = F("rond", "haut", "o", [-0.6, 0]);
  if (T >= e.euros5b) {
    // il pleure en silence (larmes dessinées, mains sur les yeux)
    face = F("ferme", "inquiet", "triste", [0, 0], { larmes: true });
    pose = { ...debout(T, 8), bg: [-2.2, -0.35, -2.1], bd: [-2.2, -0.35, -2.1], torse: 0.12 + 0.04 * Math.sin(T * 9) };
    tangage = 0.2;
  }
  if (P.v > 0.3) {
    // à pas de loup, sur la pointe des pieds
    pose = { ...marche(P.dist * 3.0, 0.7), bg: [-1.2, 0.5, -1.2], bd: [-1.2, 0.5, -1.2], y: 0.06 };
    face = F("grand", "haut", "o", [0.8, 0]);
  }
  pose = { ...pose, tete: [0, tangage, 0] };
  return { id: "mime", role: "mime", p: P.p, ry: P.ry, pose, face, ouv: 0 };
}

// ------------------------------------------------------------------ Le pigeon
export type Pigeon = { p: V3; ry: number; vol: number; aile: number; becq: number };
export function pigeon(d: DonneesB, T: number): Pigeon | null {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 4) return null;
  const o: V3 = [POS.pigeon[0], 0, POS.pigeon[1]];
  const t0 = e.euros5 + 0.2;
  if (T < t0) {
    // il picore, tourne en rond à petits pas
    const a = Math.sin(T * 0.9) * 0.6;
    const bec = Math.max(0, Math.sin(T * 7)) ** 6;
    const sursautP = T >= e.vousP - 0.05 && T < e.vousP + 0.6 ? 1 : 0;
    return { p: [o[0] + 0.25 * Math.sin(T * 0.7), 0.2 * sursautP * Math.abs(Math.sin((T - e.vousP) * 9)), o[2] + 0.15 * Math.cos(T * 0.5)], ry: -1.2 + a, vol: 0, aile: sursautP * Math.sin(T * 40), becq: sursautP ? 0 : bec };
  }
  // l'envol, la contravention dans les pattes
  const u = T - t0;
  if (u > 4.5) return null;
  const k = 1 - Math.exp(-u / 1.4);
  return { p: [o[0] + 9 * k + 1.5 * u, 0.3 + 2.2 * u + 0.9 * u * u, o[2] + 2.5 * k], ry: 1.1, vol: 1, aile: Math.sin(u * 32), becq: 0 };
}

// ------------------------------------------------------------------ Figurants (rue vivante)
type Trajet = { a: [number, number]; b: [number, number]; v: number; ph: number };
const FIGURANTS: Trajet[] = [
  { a: [-40, 8.0], b: [30, 8.0], v: 1.2, ph: 0.15 },
  { a: [28, 9.0], b: [-36, 9.0], v: 1.1, ph: 0.55 },
  { a: [-34, 6.4], b: [24, 6.4], v: 1.0, ph: 0.75 },
  { a: [24, -10.6], b: [40, -10.6], v: 1.0, ph: 0.3 },
];
export function figurants(d: DonneesB, T: number): Act[] {
  const e = d.e;
  const l: Act[] = FIGURANTS.map((tj, i) => {
    const long = Math.hypot(tj.b[0] - tj.a[0], tj.b[1] - tj.a[1]);
    const dist = (tj.ph * long + tj.v * T) % (2 * long);
    const k = dist < long ? dist / long : 2 - dist / long;
    const aller = dist < long;
    const p: V3 = [mel(tj.a[0], tj.b[0], k), 0, mel(tj.a[1], tj.b[1], k)];
    let ry = Math.atan2(tj.b[0] - tj.a[0], tj.b[1] - tj.a[1]) + (aller ? 0 : PI);
    let pose = marche(dist * 3.4, 0.85);
    let face = F("normal", "doux", "sourire");
    // pendant le craquage, ils s'arrêtent et regardent
    if (T > e.moi7 && T < e.fin7 + 1.5) {
      face = F("rond", "haut", "o");
      pose = { ...debout(T, i), bg: [-2.4, 0.3, -1.9], bd: [-2.4, 0.3, -1.9] };
      ry = viserA(p, [2, 0, -6]);
    }
    return { id: `fig-${i}`, role: "figurant" as Role, v: i, p, ry, pose, face, ouv: 0, droite: (i % 2 ? "sac" : "rien") as Tient };
  });
  // un client assis en terrasse (tasse)
  const cl = TABLES[1];
  const bu = Math.max(0, Math.sin(T * 0.8)) ** 8;
  let poseC: Pose = { ...assis(T, 0.62, 9), bd: mixM([-0.9, -0.1, -0.9], [-1.5, -0.42, -2.05], bu) };
  let faceC = F("mifermes", "doux", "sourire", [-0.5, 0]);
  if (T > e.moi7 && T < e.fin7 + 1.5) {
    faceC = F("rond", "haut", "o", [-0.6, 0]);
    poseC = { ...poseC, bd: [-0.9, -0.1, -0.9] };
  }
  l.push({ id: "client", role: "figurant", v: 5, p: [cl[0] + 0.3, 0, cl[2] + 1.05], ry: PI - 0.5, pose: poseC, face: faceC, ouv: 0, droite: "tasse" });
  return l;
}

// ------------------------------------------------------------------ Tous les acteurs
const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesB, T: number): Act[] {
  const cle = `${T.toFixed(4)}|${d.e.cuts.scene[1].toFixed(4)}`;
  const m = memoA.get(cle);
  if (m) return m;
  const l: Array<Act | null> = [policier(d, T), collegue(d, T), passant(d, T), mamie(d, T), boulanger(d, T), enfant(d, T), mime(d, T)];
  for (const a of figurants(d, T)) l.push(a);
  const r = l.filter((a): a is Act => !!a);
  if (memoA.size > 200) memoA.clear();
  memoA.set(cle, r);
  return r;
}
export const acteur = (d: DonneesB, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;
/** Point d'un os d'un acteur (monde). */
export const surOs = (a: Act, os: "torse" | "tete", v: V3): V3 => pt(squeletteA(a)[os], v);
void alea;
