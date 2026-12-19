/**
 * « Règle n°15 » (meches) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : lu par les plans, le dessin et les sons.
 * Tout est calé sur les MOTS de la voix (repères [scène, mot] de `npx tsx scripts/mots.ts regle-meches`) : `t(d, s, k)` = début réel du
 * mot k de la scène s (minutage + 0,13 s, cf. `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan qui démarre sur ce mot.
 * Aucun temps absolu : seules les durées internes d'une action (un saut, une chute, un coup de peigne) sont en secondes.
 *
 * LA RÈGLE VISIBLE : chaque habitant porte, dans des cheveux de couleur vive, des MÈCHES BLANCHES nettes (les adultes plusieurs, les enfants
 * presque aucune) ; une mèche qui blanchit le fait d'un coup, avec une petite étincelle et un « tchiing ». Le narrateur (12 ans, cheveux
 * noirs en bataille) n'en a AUCUNE jusqu'au matin du miroir (scène 7). Sacha (12 ans) a la tête presque toute blanche : deux mèches brunes
 * au début, une qui blanchit quand il crie « Descends de là ! » (scène 4) ; au bus (scène 8), une mèche REDEVIENT brune (on en voit deux).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { ABRI, APPENTIS, ARRET, BUREAU, BUS_L, BUS_W, CHAMBRE_N, COUR, ETAGE_Y, FEN_CHAMBRE, H_BUREAU, MIROIR, NARR, PANNEAU15, PORTE_S, SACHA, SDB, TAS, TRAVERSEE, VELO_A, VELO_B, nrm, penteRue, solY, toitAppentis, type V3 } from "./monde";
import { H, PI, alea, auBureau, bras, court, debout, equilibre, glisse, k01, lisse, marche, mel, mixM, mixP, pt, sautille, saut, squelette, tete, velo, vers, type Mb, type Pose } from "./poses";

export type DonneesM = DonneesConte & { mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>> };
export const N = (c: { data: unknown }) => c.data as DonneesM;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesM {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesM["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesM, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesM, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesM, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
/** Bouche qui parle (0 fermée, 1 entrouverte, 2 ouverte) entre a et b. */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}
export const lin = (pts: Array<[number, number]>, x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / Math.max(1e-4, pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesM) {
  return {
    // 1 la règle
    blanchit1: t(d, 0, 0) + 0.32,
    chaqueP: cut(d, 0, 6),
    peur1: t(d, 0, 11),
    uneP: cut(d, 0, 14),
    blanche1: t(d, 0, 20),
    // 2 la colline : les adultes, le vieux monsieur, le bus blanc
    s2: cut(d, 1, 0),
    quandP: cut(d, 1, 6),
    busP: cut(d, 1, 12),
    portes2: t(d, 1, 14) + 0.05,
    busPart: t(d, 1, 15) + 0.1,
    // 3 rien ne me fait peur
    s3: cut(d, 2, 0),
    seule: t(d, 2, 6),
    rienP: cut(d, 2, 9),
    sautP: cut(d, 2, 14),
    saut: t(d, 2, 15) + 0.05,
    lacP: cut(d, 2, 18),
    craque: t(d, 2, 22),
    veloP: cut(d, 2, 23),
    velo: t(d, 2, 23),
    veloF: t(d, 2, 28) + 0.25,
    // 4 le vieux
    s4: cut(d, 3, 0),
    blancsP: cut(d, 3, 7),
    ecoleP: cut(d, 3, 12),
    vieux: t(d, 3, 18),
    arreteP: cut(d, 3, 20),
    arrete: t(d, 3, 20),
    descendsP: cut(d, 3, 24),
    meche4: t(d, 3, 24) + 0.12,
    peurToutP: cut(d, 3, 28),
    descend: t(d, 3, 28) + 0.2,
    // 5 la mesureuse
    s5: cut(d, 4, 0),
    peigneP: cut(d, 4, 6),
    peigne: t(d, 4, 7),
    n99P: cut(d, 4, 9),
    mesure99: t(d, 4, 9),
    encoreP: cut(d, 4, 12),
    encoreF: f(d, 4, 22),
    // 6 le carnet
    s6: cut(d, 5, 0),
    trouve: t(d, 5, 3),
    dateP: cut(d, 5, 6),
    toitP: cut(d, 5, 11),
    pToit: t(d, 5, 11),
    pLac: t(d, 5, 13),
    pVelo: t(d, 5, 15),
    toutesP: cut(d, 5, 17),
    sesP: cut(d, 5, 20),
    ilsP: cut(d, 5, 28),
    sting: t(d, 5, 31),
    chaqueP6: cut(d, 5, 35),
    porte: t(d, 5, 42) - 0.2,
    siP: cut(d, 5, 49),
    siF: f(d, 5, 56),
    // 7 ma mèche
    s7: cut(d, 6, 0),
    peurP7: cut(d, 6, 6),
    matinP: cut(d, 6, 11),
    miroirP: cut(d, 6, 16),
    mecheN: t(d, 6, 19),
    // 8 le bus
    s8: cut(d, 7, 0),
    repasseP: cut(d, 7, 5),
    peigne8: t(d, 7, 8),
    n98P: cut(d, 7, 12),
    mesure98: t(d, 7, 12),
    bruneP: cut(d, 7, 15),
    brune: t(d, 7, 18),
    toitP8: cut(d, 7, 20),
    promisP: cut(d, 7, 23),
    promis: t(d, 7, 24),
    busPart8: t(d, 7, 29) + 0.15,
    appelP: cut(d, 7, 30),
    r16P: cut(d, 7, 36),
    etToiP: cut(d, 7, 39),
    peurP8: cut(d, 7, 45),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesM, Ev>();
export const E = (d: DonneesM): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Périodes et lieux
export type Periode = "jour" | "soir" | "nuit" | "matin";
export function periode(d: DonneesM, T: number): Periode {
  const e = E(d);
  if (T < e.s6 - 0.02) return "jour";
  if (T < e.s7 - 0.02) return "soir";
  if (T < e.matinP - 0.02) return "nuit";
  return "matin";
}
/** Lieu courant : la place, la cour, le lac, la colline (vélo), la chambre de Sacha, la maison du narrateur. */
export type Lieu = "ville" | "cour" | "chambreS" | "maisonN";
export function lieu(d: DonneesM, T: number): Lieu {
  const e = E(d);
  if (T >= e.rienP - 0.02 && T < e.lacP - 0.02) return "cour";
  if (T >= e.s4 - 0.02 && T < e.s6 - 0.02) return "cour";
  if (T >= e.s6 - 0.02 && T < e.s7 - 0.02) return "chambreS";
  if (T >= e.s7 - 0.02 && T < e.s8 - 0.02) return "maisonN";
  return "ville";
}

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "narr" | "sacha" | "mes" | "adulte" | "adulteF" | "enfant" | "vieux" | "chauffeur";
/** Coiffures. */
export type Coupe = "bataille" | "sage" | "chignon" | "court" | "long" | "queue" | "vieux";
/** Cheveux : couleur de base et mèches (emplacement 0..6 de gauche à droite du personnage, couleur, éclat 0..1 de l'étincelle). */
export type Meche = { i: number; c: string; eclat?: number };
export type Cheveux = { base: string; coupe: Coupe; m: Meche[] };
export type Tient = { peigne?: boolean; cadran?: number; pince?: boolean; carnet?: "ferme" | "ouvert"; valise?: boolean; canne?: boolean; panier?: boolean; velo?: boolean; livre?: boolean };
export type Act = { id: string; role: Role; v: number; p: V3; ry: number; rx?: number; ech?: number; pose: Pose; face: Face; ouv: number; tient?: Tient; ch: Cheveux; /** buste seulement (derrière un pare-brise) */ buste?: boolean };
export type Point = { p: V3; k: number; c?: string };
export type Scene = { acts: Act[]; eclats: Point[]; feuilles: Point[] };

type Sq = ReturnType<typeof squelette>;
const sqDe = (a: { p: V3; ry: number; pose: Pose; ech?: number; rx?: number }): Sq => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
export const mainD = (a: Act): V3 => pt(sqDe(a).coudeD, [0, -0.5, 0.04]);
export const mainG = (a: Act): V3 => pt(sqDe(a).coudeG, [0, -0.5, 0.04]);
/** Position (monde) d'une mèche (emplacement i) sur le dessus de la tête, un peu en avant. */
export const MECHE_X = [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3];
export const pointMeche = (a: Act, i: number): V3 => pt(sqDe(a).tete, [MECHE_X[i] ?? 0, 0.98, 0.2]);

// ------------------------------------------------------------------ Couleurs de cheveux
export const NOIR = "#17171C";
export const BLANC = "#F2F2EC";
export const BRUN = "#6E4428";
const VIFS = ["#1E1C22", "#6A3A22", "#C4562A", "#D8A642", "#8A2E22", "#3A2A20", "#B8743A", "#2A1E1A"];
/** Cheveux d'un habitant : couleur vive, `n` mèches blanches nettes à des emplacements semés. */
export function cheveuxHabitant(v: number, n: number, coupe: Coupe): Cheveux {
  const base = VIFS[v % VIFS.length];
  const ordre = [1, 5, 3, 0, 6, 2, 4];
  const dec = v % 7;
  const m: Meche[] = [];
  for (let k = 0; k < n; k++) m.push({ i: ordre[(k + dec) % 7], c: BLANC });
  return { base, coupe, m };
}

// ------------------------------------------------------------------ Trajets
type Chemin = { p: V3; ry: number; vit: number; phase: number };
export function trajet(pts: Array<[number, number, number]>, T: number, pas = 2.2): Chemin {
  const sol = (x: number, z: number): V3 => [x, solY(x, z), z];
  if (T <= pts[0][2]) return { p: sol(pts[0][0], pts[0][1]), ry: Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), vit: 0, phase: 0 };
  let dist = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0, t0] = pts[i - 1];
    const [x1, z1, t1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-3, t1 - t0);
      const k = lisse(u) * 0.3 + u * 0.7;
      return { p: sol(mel(x0, x1, k), mel(z0, z1, k)), ry: l > 0.01 ? Math.atan2(x1 - x0, z1 - z0) : i > 1 ? Math.atan2(x0 - pts[i - 2][0], z0 - pts[i - 2][1]) : 0, vit: l > 0.01 ? l / Math.max(1e-3, t1 - t0) : 0, phase: (dist + l * k) * pas };
    }
    dist += l;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { p: sol(b[0], b[1]), ry: Math.atan2(b[0] - a[0], b[1] - a[1]), vit: 0, phase: dist * pas };
}
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : c.vit > 2.8 ? court(c.phase, 1.5) : marche(c.phase, Math.min(1.0, 0.55 + 0.35 * c.vit)));
/** Va-et-vient d'un passant sur un segment (période `per` s), décalé par `g`. */
function passant(a: [number, number], b: [number, number], T: number, per: number, g: number): Chemin {
  const u = ((T / per + g) % 1 + 1) % 1;
  const aller = u < 0.5;
  const k = aller ? u * 2 : (1 - u) * 2;
  const x = mel(a[0], b[0], k);
  const z = mel(a[1], b[1], k);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ry = aller ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.atan2(a[0] - b[0], a[1] - b[1]);
  return { p: [x, solY(x, z), z], ry, vit: (2 * l) / per, phase: (u * 2 * l) * 2.2 };
}

// ------------------------------------------------------------------ Le narrateur et Sacha
/** Le narrateur : aucune mèche blanche jusqu'au miroir ; ensuite UNE, nette, sur le devant (emplacement 4). */
export function cheveuxNarr(d: DonneesM, T: number): Cheveux {
  const e = E(d);
  const m: Meche[] = [];
  if (T >= e.mecheN) m.push({ i: 4, c: BLANC, eclat: Math.max(0, 1 - (T - e.mecheN) / 0.7) });
  return { base: NOIR, coupe: "bataille", m };
}
/** Sacha : tête presque blanche ; deux mèches brunes (2 et 5) ; la 5 blanchit sur « Descends » ; la 2 reste ; au bus, la 5 redevient brune. */
export function cheveuxSacha(d: DonneesM, T: number): Cheveux {
  const e = E(d);
  const m: Meche[] = [{ i: 2, c: BRUN }];
  if (T < e.meche4) m.push({ i: 5, c: BRUN });
  else if (T < e.brune) m.push({ i: 5, c: BLANC, eclat: Math.max(0, 1 - (T - e.meche4) / 0.7) });
  else m.push({ i: 5, c: BRUN, eclat: Math.max(0, 1 - (T - e.brune) / 0.8) });
  return { base: BLANC, coupe: "sage", m };
}
const narr = (d: DonneesM, T: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "narr", role: "narr", v: 0, p, ry, ech: 0.8, pose, face, ouv: 0, ch: cheveuxNarr(d, T), ...o });
const sacha = (d: DonneesM, T: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "sacha", role: "sacha", v: 0, p, ry, ech: 0.8, pose, face, ouv: 0, ch: cheveuxSacha(d, T), ...o });
const mesureuse = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "mes", role: "mes", v: 0, p, ry, ech: 1.1, pose, face, ouv: 0, ch: { base: "#BCC0C8", coupe: "chignon", m: [{ i: 1, c: BLANC }, { i: 4, c: BLANC }] }, tient: { peigne: true, pince: true }, ...o });
const fMes = (parle = false): Face => (parle ? F("plisse", "plat", "ferme", [0, 0.15], ["rides"]) : F("normal", "plat", "pince", [0, 0.15], ["rides"]));

// ------------------------------------------------------------------ Le bus blanc
/** Bus : position de l'arrière-centre au sol, lacet, tangage, portes (0 fermées, 1 ouvertes), présent ? Garé à l'arrêt, avant au nord. */
export type EtatBus = { la: boolean; p: V3; ry: number; rx: number; portes: number; roule: number };
export function etatBus(d: DonneesM, T: number): EtatBus {
  const e = E(d);
  const garé: V3 = [ARRET[0], 0, ARRET[2]];
  const depart = (t0: number): EtatBus => {
    const u = Math.max(0, T - t0);
    const dz = 1.1 * u * u + 0.4 * u;
    const z = garé[2] - dz;
    const y = solY(0, z - BUS_L / 2) * 0.5 + solY(0, z + BUS_L / 2) * 0.5;
    return { la: true, p: [garé[0], y, z], ry: PI, rx: penteRue(z), portes: Math.max(0, 1 - (T - (t0 - 0.6)) / 0.4), roule: u };
  };
  if (T < e.s3 - 0.02) {
    if (T < e.busPart) return { la: true, p: garé, ry: PI, rx: 0, portes: T < e.portes2 ? 1 : Math.max(0, 1 - (T - e.portes2) / 0.4), roule: 0 };
    return depart(e.busPart);
  }
  if (T >= e.s8 - 0.02) {
    if (T < e.busPart8) return { la: true, p: garé, ry: PI, rx: 0, portes: T < e.busPart8 - 0.6 ? 1 : Math.max(0, 1 - (T - (e.busPart8 - 0.6)) / 0.4), roule: 0 };
    return depart(e.busPart8);
  }
  return { la: false, p: garé, ry: PI, rx: 0, portes: 0, roule: 0 };
}
/** Point du bus (repère local : x vers la droite du bus, y haut, z vers l'AVANT) → monde. */
export function surBus(b: EtatBus, l: V3): V3 {
  const c = Math.cos(b.rx);
  const s = Math.sin(b.rx);
  // tangage : l'avant monte (rx > 0)
  const y = l[1] * c + l[2] * s;
  const z = -l[1] * s + l[2] * c;
  const cy = Math.cos(b.ry);
  const sy = Math.sin(b.ry);
  return [b.p[0] + l[0] * cy + z * sy, b.p[1] + y, b.p[2] - l[0] * sy + z * cy];
}
/** Porte avant du bus (monde, au sol, côté droit). */
export const PORTE_BUS = (b: EtatBus): V3 => surBus(b, [-(BUS_W / 2 + 0.7), 0, BUS_L / 2 - 1.3]);

// ------------------------------------------------------------------ Scène 1-2 : la place (femme, enfant qui glisse, adultes, vieux monsieur)
const FEMME: V3 = [-6.2, 0, 8.8];
const GAMIN: V3 = [-3.7, 0, 7.6];
function place(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  // la femme : rousse, deux mèches blanches ; la troisième blanchit quand l'enfant glisse (image 0 + 0,3 s)
  {
    const m: Meche[] = [{ i: 1, c: BLANC }, { i: 5, c: BLANC }];
    if (T >= e.blanchit1) m.push({ i: 3, c: BLANC, eclat: Math.max(0, 1 - (T - e.blanchit1) / 0.7) + (T > e.blanche1 - 0.1 && T < e.blanche1 + 0.5 ? 0.6 * (1 - Math.abs(T - e.blanche1 - 0.15) / 0.35) : 0) });
    const peur = k01(T, 0.0, 0.25);
    const panneau = T >= e.uneP - 0.05;
    let pose: Pose;
    let ry = vers(FEMME, GAMIN);
    if (!panneau) {
      pose = tete(bras(debout(T, 1), mixM([-0.4, 0.1, -0.5], H.bouche(), peur), [-0.2, 0.15, -0.2]), 0, 0.15);
      pose.torse = 0.12 * peur;
    } else {
      // au panneau : elle touche sa mèche neuve, inquiète
      ry = vers(FEMME, [-2.4, 0, 17]);
      pose = tete(bras(debout(T, 1), H.meche(), [-0.2, 0.15, -0.2]), 0.25, 0.05);
    }
    sc.acts.push({ id: "femme", role: "adulteF", v: 2, p: FEMME, ry, pose, face: T < e.uneP - 0.05 ? F("grand", "inquiet", "o", [0.3, -0.05]) : F("normal", "inquiet", "pince", [0.3, -0.1]), ouv: 0, tient: { panier: true }, ch: { base: "#C4562A", coupe: "long", m } });
  }
  // l'enfant qui glisse sur les pavés (déjà en train de glisser à l'image 0), se relève, repart en courant
  {
    const kG = k01(T, 0, 0.3);
    const debout2 = T > e.chaqueP + 0.4;
    if (!debout2) {
      const pose = mixP(court(T * 9, 1.6), glisse(T, 2), kG);
      sc.acts.push({ id: "gamin", role: "enfant", v: 4, p: [GAMIN[0] + 0.5 * (1 - kG), 0, GAMIN[2] - 0.2 * (1 - kG)], ry: -PI / 2 - 0.5, rx: -0.25 * (1 - kG), ech: 0.6, pose, face: F("grand", "haut", "o", [0, -0.2]), ouv: 0, ch: cheveuxHabitant(4, 0, "court") });
    } else {
      const c = trajet([[GAMIN[0], GAMIN[2], e.chaqueP + 0.4], [GAMIN[0] - 2, GAMIN[2] + 3, e.chaqueP + 2.0], [GAMIN[0] - 10, GAMIN[2] + 3.5, e.chaqueP + 5.5]], T, 2.6);
      sc.acts.push({ id: "gamin", role: "enfant", v: 4, p: c.p, ry: c.ry, ech: 0.6, pose: allure(c, T, 3), face: F("normal", "doux", "sourire"), ouv: 0, ch: cheveuxHabitant(4, 0, "court") });
    }
  }
  // passants de la place (mèches blanches), qui vont et viennent
  const PASS: Array<[[number, number], [number, number], number, number, Role, Coupe, number]> = [
    [[-15, -10.0], [8, -10.6], 26, 0.1, "adulte", "court", 3],
    [[9, -11], [-2, -10.4], 20, 0.55, "adulteF", "queue", 2],
    [[13.5, 12], [13.5, -9], 24, 0.3, "adulte", "court", 4],
    [[-12, 6.5], [-12, -9], 22, 0.8, "adulteF", "chignon", 3],
    [[-12.5, -2.5], [-3.5, -11], 19, 0.15, "adulteF", "long", 2],
  ];
  PASS.forEach(([a, b, per, g, role, coupe, n], i) => {
    const c = passant(a, b, T, per, g);
    sc.acts.push({ id: `pa${i}`, role, v: 10 + i, p: c.p, ry: c.ry, pose: allure(c, T, i), face: F("normal", "doux", "ferme", [0.2, 0]), ouv: 0, ch: cheveuxHabitant(10 + i, n, coupe) });
  });
  // scène 2 : trois adultes près de la fontaine (beaucoup de mèches), qui bavardent
  if (T >= e.s2 - 1.5) {
    const G3: Array<[V3, number, Role, Coupe, number, number]> = [
      [[-6.6, 0, -2.2], 0.5, "adulte", "court", 4, 20],
      [[-5.0, 0, -3.4], -0.6, "adulteF", "chignon", 3, 21],
      [[-7.4, 0, -3.8], 1.9, "adulteF", "long", 5, 22],
    ];
    G3.forEach(([p, ry, role, coupe, n, v], i) => {
      const parle = bavarde(T, e.s2 - 1.5, e.busP + 1, i);
      sc.acts.push({ id: `fo${i}`, role, v, p, ry, pose: tete(bras(debout(T, i + 3), i === 0 ? [-0.7 + 0.1 * Math.sin(T * 3), 0.2, -1.2] : undefined, i === 2 ? H.epaule() : undefined), 0.2 * Math.sin(T * 0.7 + i), 0.05), face: F(i === 1 ? "joie" : "normal", "doux", parle ? "sourire" : "ferme", [0, 0]), ouv: parle, ch: cheveuxHabitant(v, n, coupe) });
    });
  }
  // le vieux monsieur à la tête toute blanche : attend à l'abri, marche jusqu'à la porte du bus, monte
  if (T < e.busPart + 0.2) {
    const b = etatBus(d, T);
    const porte = PORTE_BUS(b);
    const c = trajet([[ABRI[0] - 0.4, ABRI[2] - 0.3, e.quandP + 0.1], [porte[0] + 0.3, porte[2] + 0.4, e.busP + 0.15]], T, 2.0);
    let p = c.p;
    let ry = c.vit > 0.05 ? c.ry : T < e.quandP ? 2.6 : vers(c.p, [0, 0, porte[2] - 1]);
    let pose = mixP(allure(c, T, 5), debout(T, 5), 0);
    pose = { ...pose, torse: (pose.torse ?? 0) + 0.22 };
    if (T > e.busP + 0.15) {
      const k = k01(T, e.busP + 0.15, e.portes2 - 0.05);
      p = [mel(porte[0] + 0.3, porte[0] - 0.9, k), 0.45 * k, mel(porte[2] + 0.4, porte[2] - 0.2, k)];
      ry = -PI / 2;
      pose = { ...marche(T * 6, 0.6), torse: 0.25 };
    }
    if (T < e.portes2 + 0.1) sc.acts.push({ id: "vieux", role: "vieux", v: 30, p, ry, pose: bras(pose, undefined, [-0.6, 0.1, -0.4]), face: F("bas", "doux", "doux", [0, 0.2], ["rides"]), ouv: 0, tient: { canne: true }, ch: { base: BLANC, coupe: "vieux", m: [] } });
  }
  // le chauffeur du bus (derrière le pare-brise)
  const b = etatBus(d, T);
  if (b.la) {
    const p = surBus(b, [0.75, 0.55, BUS_L / 2 - 1.2]);
    sc.acts.push({ id: "chauffeur", role: "chauffeur", v: 31, p, ry: b.ry, pose: tete(debout(T, 7), 0.15 * Math.sin(T * 0.5), 0), face: F("normal", "plat", "ferme"), ouv: 0, buste: true, ch: { base: BLANC, coupe: "court", m: [] } });
  }
}

// ------------------------------------------------------------------ Scène 3 : le narrateur casse-cou
export const NARR_PLACE: V3 = [-1.6, 0, 11.0];
const TOIT_BORD: V3 = [TAS[0], toitAppentis(APPENTIS.z0 + 0.35), APPENTIS.z0 + 0.35];
function cassecou(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.rienP - 0.02) {
    // sur la place, à côté de son BMX vert : il se passe la main dans ses cheveux NOIRS (« une seule mèche blanche »)
    const kM = k01(T, e.seule - 0.3, e.seule + 0.2) * (1 - k01(T, e.rienP - 0.9, e.rienP - 0.4));
    const pose = tete(bras(debout(T, 2), mixM(H.poche(), H.cheveux(), kM), [-0.5, 0.35, -0.7]), -0.15, -0.05);
    sc.acts.push(narr(d, T, NARR_PLACE, 0.25, pose, F("normal", "doux", "sourire", [0, 0], ["joues"])));
    return;
  }
  if (T < e.lacP - 0.02) {
    // sur le toit de l'appentis, bras croisés puis… le saut dans le tas de feuilles
    const u = Math.max(0, (T - e.saut) / 0.62);
    if (T < e.saut) {
      const fier = T < e.sautP;
      const pose = fier ? tete(bras(debout(T, 2), [0.3, 0.55, -1.5], [0.3, 0.55, -1.5]), 0, -0.1) : saut(Math.min(0.19, (T - e.sautP) / 1.4));
      sc.acts.push(narr(d, T, TOIT_BORD, PI, pose, F("normal", "colere", "sourire", [0, 0.1])));
    } else {
      const k = Math.min(1, u);
      const z = mel(TOIT_BORD[2], TAS[2], lisse(Math.min(1, k * 1.15)));
      const y0 = TOIT_BORD[1];
      const yF = 0.55;
      const y = Math.max(yF - 0.3 * Math.min(1, Math.max(0, (u - 1) * 3)), mel(y0, yF, k) + 2.2 * Math.sin(PI * Math.min(1, k)) * 0.6);
      sc.acts.push(narr(d, T, [TAS[0], y, z], PI, saut(Math.min(1, 0.2 + k * 0.8)), F(k < 0.9 ? "joie" : "plisse", "haut", "rire", [0, 0])));
      if (u > 0.85 && u < 3.5) {
        const v = u - 0.85;
        for (let i = 0; i < 26; i++) {
          const a = alea(i * 3.1) * PI * 2;
          const r = (0.6 + 1.6 * alea(i * 1.7)) * Math.min(1, v * 1.8);
          const h = Math.max(0, (2.6 * alea(i * 2.3) + 0.8) * v * 1.4 - 1.6 * v * v);
          sc.feuilles.push({ p: [TAS[0] + Math.cos(a) * r, 0.6 + h, TAS[2] + Math.sin(a) * r], k: i, c: ["#D8641E", "#E8902E", "#B8401E", "#F0B03A"][i % 4] });
        }
      }
    }
    return;
  }
  if (T < e.veloP - 0.02) {
    // la traversée du lac gelé, bras écartés
    const c = trajet([[TRAVERSEE[0][0], TRAVERSEE[0][1], e.lacP - 0.4], [TRAVERSEE[1][0], TRAVERSEE[1][1], e.veloP + 0.6]], T, 3.0);
    const p: V3 = [c.p[0], 0.0, c.p[2]];
    const sursaute = T > e.craque && T < e.craque + 0.5 ? Math.sin((T - e.craque) * 20) * 0.08 : 0;
    sc.acts.push(narr(d, T, p, c.ry, { ...equilibre(c.phase, T), y: sursaute }, T > e.craque ? F("grand", "haut", "sourire", [0, 0.4]) : F("normal", "doux", "sourire")));
    return;
  }
  // la descente à vélo : du haut de la ruelle jusqu'à la place, dérapage à l'arrivée
  {
    const u = Math.min(1, Math.max(0, (T - (e.veloP - 0.3)) / (e.veloF - (e.veloP - 0.3))));
    const k = u * u * 0.35 + u * 0.65;
    const z = mel(VELO_A[2], VELO_B[2], k);
    const x = mel(VELO_A[0], VELO_B[0], k) + 0.4 * Math.sin(k * 7);
    const y = solY(x, z);
    const deriv = T > e.veloF - 0.2 ? Math.min(1, (T - e.veloF + 0.2) / 0.4) : 0;
    const ry = mel(0, 0.9, deriv);
    const rx = -penteRue(z);
    const p: V3 = [x, y + 0.62 * 0.8, z];
    sc.acts.push(narr(d, T, p, ry, velo(u < 0.95 ? 0 : T * 12, 0.3), F("joie", "haut", "rire"), { rx, tient: { velo: true } }));
    if (deriv > 0) {
      for (let i = 0; i < 18; i++) {
        const v = T - (e.veloF - 0.2);
        const a = 0.3 + alea(i * 4.1) * 2.4;
        sc.feuilles.push({ p: [x + Math.cos(a) * (0.6 + 1.6 * v), Math.max(0.05, 0.25 + 1.8 * v * alea(i) - 2 * v * v), z + 0.6 + Math.sin(a) * 1.4 * v], k: i, c: ["#D8641E", "#E8902E", "#B8401E", "#F0B03A"][i % 4] });
      }
    }
  }
}
/** BMX tenu ou roulé : position du vélo (monde) et lacet. Sur la place il est posé à côté du narrateur. */
export function etatVelo(d: DonneesM, T: number): { la: boolean; p: V3; ry: number; rx: number; roue: number; couche: boolean } {
  const e = E(d);
  if (T < e.rienP - 0.02) return { la: true, p: [NARR_PLACE[0] + 1.0, 0, NARR_PLACE[2] + 0.4], ry: 1.1, rx: 0, roue: 0, couche: false };
  if (T >= e.veloP - 0.02 && T < e.s4 - 0.02) {
    const u = Math.min(1, Math.max(0, (T - (e.veloP - 0.3)) / (e.veloF - (e.veloP - 0.3))));
    const k = u * u * 0.35 + u * 0.65;
    const z = mel(VELO_A[2], VELO_B[2], k);
    const x = mel(VELO_A[0], VELO_B[0], k) + 0.4 * Math.sin(k * 7);
    const deriv = T > e.veloF - 0.2 ? Math.min(1, (T - e.veloF + 0.2) / 0.4) : 0;
    return { la: true, p: [x, solY(x, z), z], ry: mel(0, 0.9, deriv), rx: -penteRue(z), roue: T * 14 * (1 - deriv * 0.7), couche: false };
  }
  return { la: false, p: [0, 0, 0], ry: 0, rx: 0, roue: 0, couche: false };
}
/** Fissures de la glace sous ses pieds (scène 3) : centre, avancement 0..1. */
export function fissures(d: DonneesM, T: number): Array<{ p: V3; k: number; r: number }> {
  const e = E(d);
  if (T < e.lacP - 0.1 || T >= e.veloP) return [];
  const out: Array<{ p: V3; k: number; r: number }> = [];
  const c0 = trajet([[TRAVERSEE[0][0], TRAVERSEE[0][1], e.lacP - 0.4], [TRAVERSEE[1][0], TRAVERSEE[1][1], e.veloP + 0.6]], e.craque, 3.0).p;
  out.push({ p: [c0[0], 0, c0[2]], k: k01(T, e.craque - 0.05, e.craque + 0.35), r: 0.3 });
  const c1 = trajet([[TRAVERSEE[0][0], TRAVERSEE[0][1], e.lacP - 0.4], [TRAVERSEE[1][0], TRAVERSEE[1][1], e.veloP + 0.6]], e.craque + 0.45, 3.0).p;
  out.push({ p: [c1[0], 0, c1[2]], k: k01(T, e.craque + 0.4, e.craque + 0.8), r: 1.7 });
  return out;
}

// ------------------------------------------------------------------ Scènes 4-5 : la cour de l'école
export const SACHA_COUR: V3 = [22.4, 0, -0.6];
const ELEVES: Array<[V3, number]> = [
  [[19.2, 0, -3.0], 6],
  [[19.9, 0, -4.6], 7],
  [[21.3, 0, -5.3], 8],
  [[18.6, 0, -1.2], 9],
];
function cour(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  // élèves de la cour (fond) : jouent, puis se moquent de Sacha (« le vieux ! »), puis s'écartent devant la mesureuse
  const moque = T >= e.ecoleP - 0.3 && T < e.arreteP + 0.2;
  ELEVES.forEach(([p, v], i) => {
    const vis = vers(p, SACHA_COUR);
    if (T < e.s5 - 0.02) {
      const pose = moque ? bras(sautille(T, i), H.moque(T, i), i % 2 ? H.bouche() : undefined) : tete(debout(T, i), 0.4 * Math.sin(T * 0.8 + i), 0);
      sc.acts.push({ id: `el${i}`, role: "enfant", v, p, ry: moque ? vis : vis + 1.2 + 0.4 * i, ech: 0.72, pose, face: moque ? F("plisse", "colere", "rire", [0, 0]) : F("normal", "doux", "ferme"), ouv: moque ? bavarde(T, e.ecoleP, e.arreteP, i) : 0, ch: cheveuxHabitant(v, i === 2 ? 1 : 0, i % 2 ? "queue" : "court") });
    } else {
      const q: V3 = [p[0] - 1.0, 0, p[2] - 2.6];
      sc.acts.push({ id: `el${i}`, role: "enfant", v, p: q, ry: vers(q, SACHA_COUR), ech: 0.72, pose: tete(debout(T, i), 0, 0.1), face: F("grand", "inquiet", "o"), ouv: 0, ch: cheveuxHabitant(v, i === 2 ? 1 : 0, i % 2 ? "queue" : "court") });
    }
  });
  if (T < e.s5 - 0.02) {
    if (T < e.ecoleP - 0.02) {
      // les deux amis : le narrateur, le bras sur l'épaule de Sacha
      const pS: V3 = [22.6, 0, 1.25];
      const pN: V3 = [22.5, 0, 0.2];
      sc.acts.push(sacha(d, T, pS, 1.45, tete(bras(debout(T, 1), [-0.2, 0.1, -0.2], [-0.55, -0.3, -1.3]), 0.3, 0.05), F("normal", "doux", "doux", [-0.3, 0.1]), { tient: { livre: true } }));
      sc.acts.push(narr(d, T, pN, 1.7, tete(bras(debout(T, 2), H.poche(), H.epaule()), 0.3, 0), F("joie", "doux", "rire", [-0.3, 0])));
    } else if (T < e.arreteP - 0.02) {
      // Sacha seul, tête basse, son livre contre lui ; on se moque de lui
      sc.acts.push(sacha(d, T, SACHA_COUR, vers(SACHA_COUR, [18, 0, -3]) + 0.7, tete(bras(debout(T, 1), [-0.55, 0.3, -1.3], [-0.55, -0.3, -1.3]), 0.5, 0.4), F("bas", "triste", "triste", [0.3, 0.5]), { tient: { livre: true } }));
    } else {
      // le narrateur sur le toit de l'appentis, bras écartés ; Sacha en bas, mains en porte-voix : « Descends de là ! »
      const pS: V3 = [23.4, 0, 3.4];
      const kC = k01(T, e.arrete - 0.2, e.arrete + 0.2);
      const crie = T > e.descendsP - 0.2 && T < e.peurToutP - 0.1;
      const ap = T >= e.peurToutP - 0.02;
      const poseS = ap ? tete(bras(debout(T, 1), [-0.9, -0.55, -1.7], [-0.9, -0.55, -1.7]), 0.6, 0.35) : tete(bras(debout(T, 1), crie ? H.crie() : mixM([-0.2, 0.1, -0.2], H.tendHaut(), kC), crie ? H.crie() : [-0.3, 0.2, -0.4]), 0, -0.55);
      sc.acts.push(sacha(d, T, pS, ap ? 2.3 : vers(pS, [21.4, 0, 8.6]), poseS, ap ? F("bas", "triste", "pince", [0.3, 0.4]) : T > e.meche4 ? F("grand", "inquiet", "o", [0, -0.8]) : F("grand", "inquiet", crie ? "o" : "pince", [0, -0.8]), { ouv: bavarde(T, e.arrete, f(d, 3, 27), 1) }));
      if (!ap || T < e.descend) {
        const x = mel(19.4, 23.6, ((Math.sin((T - e.arreteP) * 0.9) + 1) / 2));
        const z = 8.4;
        const pN: V3 = [x, toitAppentis(z), z];
        sc.acts.push(narr(d, T, pN, PI / 2 + 0.25 * Math.sin(T * 1.3), equilibre(T * 4, T), F("joie", "haut", "rire", [0, 0.2])));
      } else {
        const u = Math.min(1, (T - e.descend) / 0.6);
        const z = mel(APPENTIS.z0 + 0.3, TAS[2] + 0.6, u);
        const y = Math.max(0.5, mel(toitAppentis(APPENTIS.z0 + 0.3), 0.5, u) + 1.3 * Math.sin(PI * u));
        sc.acts.push(narr(d, T, [TAS[0] + 0.6, u < 1 ? y : 0.5, z], PI, saut(Math.min(1, 0.2 + u * 0.8)), F("normal", "doux", "sourire")));
      }
    }
    return;
  }
  // scène 5 : la mesureuse entre par la grille, passe le peigne d'argent dans les cheveux de Sacha ; l'appareil : 99 %
  const cM = trajet([[COUR.x0 - 2.5, 0.2, e.s5 - 0.3], [COUR.x0 + 1.0, 0.0, e.s5 + 1.2], [SACHA_COUR[0] - 1.45, SACHA_COUR[2] - 0.2, e.peigneP + 0.6]], T, 1.9);
  const ryM = cM.vit > 0.05 ? cM.ry : vers(cM.p, SACHA_COUR);
  const peigne = T >= e.peigne - 0.1 && T < e.encoreP + 0.2;
  const kP = peigne ? (Math.sin((T - e.peigne) * 7) + 1) / 2 : 0;
  const leve = T >= e.n99P - 0.4;
  const poseM = tete(bras(cM.vit > 0.05 ? allure(cM, T, 2) : debout(T, 2), peigne ? H.peigne(kP) : [-0.5, 0.05, -0.7], leve ? H.cadran() : H.pince()), 0, peigne ? 0.3 : 0.1);
  const parle = T > e.n99P && T < e.encoreF;
  const cad = leve ? Math.round(lin([[e.mesure99 - 0.35, 40], [e.mesure99 + 0.35, 99]], T)) : undefined;
  sc.acts.push(mesureuse(cM.p, ryM, poseM, fMes(parle), { ouv: parle ? bavarde(T, e.n99P, e.encoreF, 2) : 0, tient: { peigne: true, cadran: cad, pince: !leve } }));
  const kPeur = k01(T, e.mesure99, e.mesure99 + 0.5);
  sc.acts.push(sacha(d, T, SACHA_COUR, vers(SACHA_COUR, cM.p), tete(bras(debout(T, 1), [-0.55, 0.3, -1.3], [-0.55, -0.3, -1.3]), 0, mel(0.1, 0.3, kPeur)), kPeur > 0.5 ? F("grand", "triste", "pince", [0, 0.2], ["sueur"]) : F("normal", "inquiet", "pince", [0, -0.2]), { tient: { livre: true } }));
  const pN: V3 = [SACHA_COUR[0] - 0.4, 0, SACHA_COUR[2] + 2.1];
  sc.acts.push(narr(d, T, pN, vers(pN, SACHA_COUR) - 0.3, tete(bras(debout(T, 2), H.poche(), [-0.3, 0.2, -0.3]), 0, 0.1), kPeur > 0.5 ? F("grand", "inquiet", "pince", [0.4, 0]) : F("normal", "inquiet", "ferme", [0.4, 0])));
}

// ------------------------------------------------------------------ Scène 6 : la chambre de Sacha (le soir)
export const CHAISE: V3 = [BUREAU[0] + 1.05, 0, BUREAU[2]];
/** Pages : 0 fermé, 1 toit, 2 lac, 3 vélo ; `tourne` 0..1 pendant qu'une page tourne. */
export function etatCarnet(d: DonneesM, T: number): { ouvert: boolean; page: 0 | 1 | 2 | 3; tourne: number; tenu: boolean } {
  const e = E(d);
  const page: 0 | 1 | 2 | 3 = T < e.dateP - 0.3 ? 0 : T < e.pLac - 0.1 ? 1 : T < e.pVelo - 0.1 ? 2 : 3;
  const tourne = Math.max(k01(T, e.pLac - 0.4, e.pLac - 0.1) * (T < e.pLac ? 1 : 0), k01(T, e.pVelo - 0.4, e.pVelo - 0.1) * (T < e.pVelo ? 1 : 0));
  return { ouvert: T >= e.dateP - 0.3, page, tourne, tenu: T >= e.sesP - 0.05 };
}
/** Porte de la chambre : angle d'ouverture (0 fermée). */
export const porteSacha = (d: DonneesM, T: number) => 1.35 * k01(T, E(d).porte, E(d).porte + 0.7);
function chambreSacha(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  const assisTour = T >= e.toutesP - 0.3;
  if (T < e.sesP - 0.05) {
    // assis au bureau (face au mur ouest) ; il trouve le carnet, l'ouvre, tourne les pages ; puis pivote vers la pièce
    const kTour = k01(T, e.toutesP - 0.3, e.toutesP + 0.2);
    const ry = mel(-PI / 2, -PI / 2 + 1.0, kTour);
    const prend = T < e.dateP ? k01(T, e.trouve - 0.5, e.trouve) : 1;
    let pose = auBureau(T, 0.62, 1, mel(0.3, 0.05, kTour));
    pose = bras(pose, mixM([-1.05, 0.12, -0.75], H.lire(), assisTour ? 1 : prend * 0.6), assisTour ? H.bouche() : [-1.05, -0.12, -0.75]);
    pose = tete(pose, 0, assisTour ? 0.05 : 0.45);
    const face = T < e.toitP ? F("normal", "doux", "ferme", [0, 0.5]) : T < e.toutesP ? F("normal", "inquiet", "pince", [0, 0.6]) : F("grand", "triste", "o", [0.2, 0.1]);
    sc.acts.push(narr(d, T, [CHAISE[0], 0, CHAISE[2]], ry, pose, face, { tient: { carnet: assisTour ? "ouvert" : undefined } }));
  } else {
    // debout, le carnet dans les mains ; le choc (« à cause de moi ») ; puis il se retourne vers la porte
    const p: V3 = [CHAISE[0] + 0.7, 0, CHAISE[2] + 0.5];
    const kR = k01(T, e.porte + 0.2, e.siP + 0.2);
    const ry = mel(-0.35, vers(p, PORTE_S), kR);
    const choc = T >= e.sting - 0.1;
    const face = T < e.ilsP ? F("normal", "triste", "triste", [0, 0.5]) : T < e.chaqueP6 ? F("grand", "triste", "o", [0, 0.15], choc ? ["larme"] : []) : T < e.siP ? F("bas", "triste", "triste", [0, 0.5], ["larme"]) : F("normal", "triste", "triste", [0, 0], ["larme"]);
    sc.acts.push(narr(d, T, p, ry, tete(bras(debout(T, 2), H.lire(0.3), H.lire(0.3)), 0, kR > 0.5 ? 0.05 : 0.45), face, { tient: { carnet: "ouvert" } }));
  }
  // Sacha à la porte
  if (T >= e.porte + 0.25) {
    const c = trajet([[PORTE_S[0], PORTE_S[2] + 1.4, e.porte + 0.25], [PORTE_S[0] - 0.2, PORTE_S[2] - 0.8, e.porte + 1.3]], T, 2.0);
    const p: V3 = [c.p[0], 0, c.p[2]];
    const cible: V3 = [CHAISE[0] + 0.7, 0, CHAISE[2] + 0.5];
    sc.acts.push(sacha(d, T, p, c.vit > 0.05 ? c.ry : vers(p, cible), tete(bras(c.vit > 0.05 ? allure(c, T, 1) : debout(T, 1), [-0.3, 0.15, -0.3], [-0.5, -0.1, -0.5]), 0, 0.05), F("normal", "triste", "doux", [0, 0], ["larme"]), { ouv: bavarde(T, e.siP + 0.1, e.siF, 0) }));
  }
}

// ------------------------------------------------------------------ Scène 7 : la nuit à la fenêtre ; le matin, le miroir
export const POS_FEN: V3 = [FEN_CHAMBRE[0] + 0.1, ETAGE_Y, FEN_CHAMBRE[2] + 0.75];
export const POS_MIROIR: V3 = [MIROIR[0], ETAGE_Y, MIROIR[2] - 2.2];
function maisonNarr(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.matinP - 0.02) {
    // à sa fenêtre, de nuit, les mains sur l'appui ; il regarde la Maison du Calme éclairée sur la colline
    const pose = tete(bras(debout(T, 2), [-1.05, 0.25, -0.85], [-1.05, -0.25, -0.85]), 0.12 * Math.sin(T * 0.6), -0.12);
    pose.torse = 0.12;
    sc.acts.push(narr(d, T, POS_FEN, PI, pose, F("normal", "inquiet", "pince", [0, -0.1], ["cernes"])));
    return;
  }
  // le matin : il entre dans la salle de bains, se plante devant le miroir ; la mèche apparaît ; il la touche
  const c = trajet([[SDB[0] + 1.6, SDB[2] - 1.3, e.matinP - 0.2], [POS_MIROIR[0], POS_MIROIR[2], e.miroirP - 0.3]], T, 2.0);
  const p: V3 = [c.p[0], ETAGE_Y, c.p[2]];
  const kT = k01(T, e.mecheN + 0.25, e.mecheN + 0.6);
  const pose = c.vit > 0.05 ? allure(c, T, 2) : tete(bras(debout(T, 2), mixM([-0.3, 0.1, -0.3], H.meche(), kT), [-0.2, 0.12, -0.3]), 0, -0.05);
  const face = T < e.mecheN ? F("plisse", "plat", "ferme", [0, 0], ["cernes"]) : F("grand", "haut", "o", [0, -0.35]);
  sc.acts.push(narr(d, T, p, c.vit > 0.05 ? c.ry : 0, pose, face));
}

// ------------------------------------------------------------------ Scène 8 : devant le bus blanc, au petit matin
export const SACHA_BUS: V3 = [3.0, 0, 0.6];
export const MES_BUS: V3 = [4.15, 0, -0.75];
export const NARR_BUS: V3 = [4.1, 0, 2.15];
export const DUO: [V3, V3] = [[-2.6, 0, 12.9], [-1.25, 0, 12.9]];
function bus8(d: DonneesM, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.etToiP - 0.02) {
    // le narrateur arrive en courant, se plante à côté de Sacha ; montre le toit de l'appentis ; main sur le cœur
    const c = trajet([[8.5, 11.5, e.s8 - 0.3], [NARR_BUS[0], NARR_BUS[2], e.s8 + 1.4]], T, 2.6);
    const montre = T >= e.toitP8 - 0.1 && T < e.promisP + 0.1;
    const promet = T >= e.promisP + 0.1;
    const vRoof: V3 = [21.6, 0, 9.0];
    let pose: Pose;
    let ry: number;
    if (c.vit > 0.05) {
      pose = allure(c, T, 2);
      ry = c.ry;
    } else if (montre) {
      pose = tete(bras(debout(T, 2), H.pointeHaut(), [-0.2, 0.15, -0.2]), 0, -0.1);
      ry = vers(NARR_BUS, vRoof);
    } else if (promet) {
      const nonTete = T < e.promis + 1.2 ? 0.35 * Math.sin((T - e.promisP) * 9) : 0;
      pose = tete(bras(debout(T, 2), H.coeur(), [-0.2, 0.15, -0.2]), nonTete, 0.05);
      ry = vers(NARR_BUS, SACHA_BUS) - 0.6;
    } else {
      pose = tete(debout(T, 2), 0, 0.05);
      ry = vers(NARR_BUS, SACHA_BUS);
    }
    sc.acts.push(narr(d, T, c.p, ry, pose, montre ? F("normal", "doux", "ferme", [0.4, -0.2]) : promet ? F("normal", "doux", "sourire", [0, 0]) : F("grand", "inquiet", "pince", [0, 0.1])));
    // la mesureuse : repasse le peigne, lit l'appareil (98 %), puis s'en va vers le bus (qui repart vide)
    const peigne = T >= e.peigne8 - 0.3 && T < e.bruneP + 0.3;
    const kP = peigne ? (Math.sin((T - e.peigne8) * 7) + 1) / 2 : 0;
    const leve = T >= e.n98P - 0.4 && T < e.bruneP + 0.1;
    const cad = leve ? Math.round(lin([[e.mesure98 - 0.35, 99], [e.mesure98 + 0.35, 98]], T)) : undefined;
    const parle = T > e.n98P && T < f(d, 7, 19);
    const part = T >= e.busPart8 - 1.6;
    let pM: V3 = MES_BUS;
    let ryM = vers(MES_BUS, SACHA_BUS);
    let poseM = tete(bras(debout(T, 2), peigne ? H.peigne(kP) : [-0.15, 0.1, -0.35], leve ? H.cadran() : H.pince()), 0, peigne ? 0.3 : 0.1);
    if (part) {
      const b = etatBus(d, T);
      const porte = PORTE_BUS(b);
      const cM = trajet([[MES_BUS[0], MES_BUS[2], e.busPart8 - 1.6], [porte[0] + 0.3, porte[2] + 0.2, e.busPart8 - 0.8]], T, 2.0);
      if (T < e.busPart8 - 0.75) {
        pM = cM.p;
        ryM = cM.vit > 0.05 ? cM.ry : -PI / 2;
        poseM = allure(cM, T, 2);
      } else pM = [-50, -50, -50];
    }
    if (pM[1] > -10) sc.acts.push(mesureuse(pM, ryM, poseM, fMes(parle), { ouv: parle ? bavarde(T, e.n98P, f(d, 7, 19), 1) : 0, tient: { peigne: true, cadran: cad, pince: !leve } }));
    // Sacha : la valise à la main ; sa mèche redevient brune ; il sourit
    const kJ = k01(T, e.brune, e.brune + 0.5);
    const poseS = tete(bras(debout(T, 1), H.valise(), kJ > 0.5 && T < e.toitP8 ? H.meche() : [-0.2, 0.15, -0.2]), mel(0, -0.3, kJ), mel(0.25, 0, kJ));
    const fS = T < e.brune ? F("bas", "triste", "pince", [0, 0.3]) : F("joie", "doux", "rire", [0, 0], ["joues"]);
    sc.acts.push(sacha(d, T, SACHA_BUS, mel(vers(SACHA_BUS, MES_BUS), vers(SACHA_BUS, NARR_BUS), kJ), poseS, fS, { tient: { valise: T < e.promisP } }));
  } else {
    // la fin : les deux amis côte à côte sur le quai, chacun sa mèche blanche ; le bras du narrateur sur l'épaule de Sacha
    sc.acts.push(narr(d, T, DUO[1], PI - 0.15, tete(bras(debout(T, 2), H.poche(), H.epaule()), -0.15, 0), F("normal", "doux", "sourire", [0, 0], ["joues"])));
    sc.acts.push(sacha(d, T, DUO[0], PI + 0.15, tete(bras(debout(T, 1), [-0.2, 0.15, -0.2], [-0.25, -0.2, -0.3]), 0.15, 0.02), F("normal", "doux", "sourire", [0, 0], ["joues"])));
  }
  // habitants du matin : deux passants
  const PASS: Array<[[number, number], [number, number], number, number, Role, Coupe, number]> = [
    [[-7, 12], [-9, -8], 22, 0.2, "adulte", "court", 3],
    [[16.5, -8], [17.5, 11], 24, 0.6, "adulteF", "chignon", 4],
  ];
  PASS.forEach(([a, b, per, g, role, coupe, n], i) => {
    const c = passant(a, b, T, per, g);
    sc.acts.push({ id: `pm${i}`, role, v: 40 + i, p: c.p, ry: c.ry, pose: allure(c, T, i), face: F("normal", "doux", "ferme"), ouv: 0, ch: cheveuxHabitant(40 + i, n, coupe) });
  });
  const b = etatBus(d, T);
  if (b.la) sc.acts.push({ id: "chauffeur", role: "chauffeur", v: 31, p: surBus(b, [0.75, 0.55, BUS_L / 2 - 1.2]), ry: b.ry, pose: debout(T, 7), face: F("normal", "plat", "ferme"), ouv: 0, buste: true, ch: { base: BLANC, coupe: "court", m: [] } });
}

// ------------------------------------------------------------------ La scène à l'instant T
const memo = new WeakMap<DonneesM, Map<number, Scene>>();
export function scene(d: DonneesM, T: number): Scene {
  let m = memo.get(d);
  if (!m) memo.set(d, (m = new Map()));
  const cle = Math.round(T * 1000);
  const hit = m.get(cle);
  if (hit) return hit;
  const e = E(d);
  const sc: Scene = { acts: [], eclats: [], feuilles: [] };
  const li = lieu(d, T);
  if (T < e.s3 - 0.02) place(d, sc, T);
  else if (T < e.s4 - 0.02) {
    if (li === "ville") place(d, sc, T + 40);
    cassecou(d, sc, T);
  } else if (li === "cour") cour(d, sc, T);
  else if (li === "chambreS") chambreSacha(d, sc, T);
  else if (li === "maisonN") maisonNarr(d, sc, T);
  else bus8(d, sc, T);
  // le vieux et ses copains de la place ne sont dessinés qu'au jour de la scène 2 ; à la scène 3, les passants seulement
  if (T >= e.s3 - 0.02 && T < e.s4 - 0.02) sc.acts = sc.acts.filter((a) => a.id.startsWith("pa") || a.id === "narr");
  // étincelles des mèches qui changent
  for (const a of sc.acts) for (const mm of a.ch.m) if (mm.eclat && mm.eclat > 0.02) sc.eclats.push({ p: pointMeche(a, mm.i), k: Math.min(1.2, mm.eclat), c: mm.c === BLANC ? "#FFFFFF" : "#FFB070" });
  if (m.size > 400) m.clear();
  m.set(cle, sc);
  return sc;
}
export const acteur = (d: DonneesM, T: number, id: string): Act | undefined => scene(d, T).acts.find((a) => a.id === id);

// ------------------------------------------------------------------ Ambiances lumineuses
export const SOLEIL: V3 = nrm([-0.62, 0.36, 0.7]);
export const SOLEIL_MATIN: V3 = nrm([0.78, 0.3, 0.55]);
export const LUNE: V3 = nrm([0.4, 0.62, 0.68]);
export type Amb = { zen: string; mil: string; hor: string; hemiC: string; hemiS: string; hemiI: number; solC: string; solI: number; dir: V3; envI: number; etoiles: number; disque: number; halo: number; brume: [string, number, number]; nuit: number };
/** Après-midi doré d'automne ; soir bleu-violet ; nuit (lune) ; petit matin froid et doux. */
export function ambiance(d: DonneesM, T: number): Amb {
  const p = periode(d, T);
  if (p === "jour") return { zen: "#3E6EB8", mil: "#8EB4DA", hor: "#F4C892", hemiC: "#CFE0FF", hemiS: "#9A7A50", hemiI: 0.8, solC: "#FFD49A", solI: 2.9, dir: SOLEIL, envI: 0.32, etoiles: 0, disque: 1.1, halo: 0.85, brume: ["#E8D0B0", 80, 420], nuit: 0 };
  if (p === "soir") return { zen: "#1E2058", mil: "#5A4A8E", hor: "#C87A9A", hemiC: "#8A80C8", hemiS: "#3A2E40", hemiI: 0.5, solC: "#C8A0D8", solI: 0.5, dir: nrm([-0.7, 0.12, -0.7]), envI: 0.2, etoiles: 0.3, disque: 0.3, halo: 0.6, brume: ["#4A3E70", 40, 220], nuit: 0.6 };
  if (p === "nuit") return { zen: "#040A22", mil: "#0E1A48", hor: "#26346A", hemiC: "#5A6EB8", hemiS: "#1A1A28", hemiI: 0.55, solC: "#B4C4F2", solI: 0.8, dir: LUNE, envI: 0.16, etoiles: 1, disque: 1.4, halo: 0.45, brume: ["#141E48", 60, 320], nuit: 1 };
  return { zen: "#5A86C4", mil: "#B8CCE4", hor: "#F2D2C0", hemiC: "#DCE6F8", hemiS: "#8A7A6A", hemiI: 0.85, solC: "#FFE0C8", solI: 2.3, dir: SOLEIL_MATIN, envI: 0.3, etoiles: 0, disque: 1.0, halo: 0.7, brume: ["#E4E0E4", 60, 380], nuit: 0 };
}
void NARR;
void SACHA;
void H_BUREAU;
void CHAMBRE_N;
void BUS_W;
