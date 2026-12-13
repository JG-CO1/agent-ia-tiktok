/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx :
 * chargé par node pour les sons). TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s,
 * `cut(d, s, k)` = instant de la coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps fixe.
 *
 * Périodes : « present » (S1–S4, S6 jusqu'à l'extinction, S9 après le retour des lumières, S10), « passe » (S5 : la même salle il y a vingt-quatre ans,
 * étalonnage chaud), « noir » (de l'extinction rangée par rangée en S6 au retour des lumières en S9 : veilleuses bleues, feux de piste, la nuit de 2002
 * qui revient : écrans à palettes « 13/12/2002 », l'enfant, la cabine allumée, la jeune mère).
 * Annonces : carillon (3 notes) + haut-parleurs qui « vibrent » (ondes lumineuses) + TOUS les écrans « PASSAGER LÉO — PRÉSENTEZ-VOUS PORTE 7 ».
 * Les voyageurs ne lèvent jamais la tête ; ils disparaissent avec la lumière de leur rangée et reviennent avec elle.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import type { EtatEcran } from "./toile";
import { F, type Face } from "../projection/toile";
import { AVION_P7, CABINE, ESC, PALIER, RANGS_T2, SIEGE_MERE, T2, Z_PISTE, Z_TAXI, zoneDe, type V3 } from "./monde";
import { PI, accroupi, annonce, assis, borne, chariot, debout, deboutValise, dort, fen, k01, leve, lisse, mainsBouche, mange, marche, marcheValise, mel, mixP, recroqueville, sursaut, telephone, tenuMain, type Pose } from "./poses";

export type DonneesA = DonneesConte & {
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const A_ = (c: { data: unknown }) => c.data as DonneesA;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesA {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesA["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, dec, mw };
}
/** Début réel du mot k de la scène s. */
export const t = (d: DonneesA, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesA, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesA, s: number, k: number) => t(d, s, k) - d.dec - 0.06;

// ================================================================== Instants clés
export function ev(d: DonneesA) {
  return {
    s1: t(d, 0, 0),
    jamais1: t(d, 0, 13),
    voix1: t(d, 0, 17),
    s2: t(d, 1, 0),
    vol: t(d, 1, 6),
    je2: t(d, 1, 11),
    donne: t(d, 1, 13),
    personne2: t(d, 1, 17),
    pourtant: t(d, 1, 18),
    hautparleurs: t(d, 1, 20),
    gresillent: t(d, 1, 21),
    passager: t(d, 1, 23),
    leo2: t(d, 1, 24),
    sept2: t(d, 1, 27),
    s3: t(d, 2, 0),
    terminal: t(d, 2, 3),
    meme3: t(d, 2, 4),
    leo3: t(d, 2, 6),
    autour: t(d, 2, 9),
    personne3: t(d, 2, 12),
    personne3b: t(d, 2, 17),
    sauf: t(d, 2, 19),
    s4: t(d, 3, 0),
    appel: t(d, 3, 2),
    arrete: t(d, 3, 4),
    net: t(d, 3, 5),
    voix4: t(d, 3, 7),
    connais: t(d, 3, 10),
    mere4: t(d, 3, 15),
    quand4: t(d, 3, 16),
    elle4: t(d, 3, 20),
    s5: t(d, 4, 0),
    perdu: t(d, 4, 6),
    toute: t(d, 4, 10),
    homme5: t(d, 4, 13),
    ramene5: t(d, 4, 19),
    jamaisvu: t(d, 4, 22),
    visage: t(d, 4, 27),
    s6: t(d, 5, 0),
    jamais6: t(d, 5, 7),
    reponds: t(d, 5, 10),
    oui: t(d, 5, 11),
    moi: t(d, 5, 13),
    et6: t(d, 5, 14),
    lumieres6: t(d, 5, 16),
    eteignent: t(d, 5, 19),
    une2: t(d, 5, 22),
    s7: t(d, 6, 0),
    ecrans: t(d, 6, 3),
    date: t(d, 6, 6),
    sous: t(d, 6, 12),
    garcon: t(d, 6, 17),
    pleure: t(d, 6, 18),
    avion7: t(d, 6, 20),
    main7: t(d, 6, 25),
    mon7: t(d, 6, 26),
    s8: t(d, 7, 0),
    baisse: t(d, 7, 1),
    manteau8: t(d, 7, 6),
    bleu8: t(d, 7, 9),
    prends: t(d, 7, 11),
    main8: t(d, 7, 14),
    ramene8: t(d, 7, 18),
    cabine8: t(d, 7, 21),
    derriere: t(d, 7, 24),
    jeune: t(d, 7, 28),
    leve8: t(d, 7, 31),
    pleurant: t(d, 7, 33),
    maman8: t(d, 7, 34),
    s9: t(d, 8, 0),
    retourne: t(d, 8, 3),
    disparu: t(d, 8, 6),
    lumieres9: t(d, 8, 8),
    reviennent: t(d, 8, 9),
    telephone: t(d, 8, 11),
    vibre: t(d, 8, 12),
    maman9: t(d, 8, 13),
    homme9: t(d, 8, 19),
    s10: t(d, 9, 0),
    elles: t(d, 9, 8),
    et10: t(d, 9, 15),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesA, Ev>();
export const E = (d: DonneesA): Ev => {
  let e = memoEv.get(d);
  if (!e) {
    e = ev(d);
    memoEv.set(d, e);
  }
  return e;
};

// ================================================================== Périodes, lumières, écrans, annonces
export type Periode = "present" | "passe" | "noir";
/** Début et fin de l'extinction (S6), début du retour (S9). */
export function extinction(d: DonneesA) {
  const e = E(d);
  return { o0: e.lumieres6 - 0.05, o1: e.une2 + 0.35, r0: e.reviennent - 0.3 };
}
export function periode(d: DonneesA, T: number): Periode {
  if (T >= cut(d, 4, 0) && T < cut(d, 5, 0)) return "passe";
  const x = extinction(d);
  if (T >= x.o1 && T < x.r0 + 0.95) return "noir";
  return "present";
}
/** Instant où la rangée en x s'éteint (S6, du fond du terminal vers Léo) et se rallume (S9, depuis Léo vers le fond). */
export function tOff(d: DonneesA, x: number): number {
  const k = extinction(d);
  return k.o0 + borne((T2.x1 - 6 - x) / 54) * (k.o1 - k.o0);
}
export function tOn(d: DonneesA, x: number): number {
  const k = extinction(d);
  return k.r0 + borne(Math.abs(x - 100) / 54) * 0.9;
}
/** Allumage (0..1) de la rangée de lumières du terminal 2 en x (scintille juste avant de mourir, petit éclat au retour). */
export function rang(d: DonneesA, T: number, x: number): number {
  if (periode(d, T) === "passe") return 1;
  const a = tOff(d, x);
  const b = tOn(d, x);
  if (T < a - 0.22) return 1;
  if (T < a) return Math.sin((T - a) * 70) > 0.2 ? 1 : 0.25;
  if (T < b) return 0;
  if (T < b + 0.12) return Math.sin((T - b) * 90) > 0 ? 1.25 : 0.4;
  return 1 + 0.25 * Math.exp(-(T - b - 0.12) / 0.2);
}
/** Allumage moyen du terminal 2 (pour l'ambiance). */
export function moyenneT2(d: DonneesA, T: number): number {
  let s = 0;
  for (const x of RANGS_T2) s += Math.min(1, rang(d, T, x));
  return s / RANGS_T2.length;
}
/** Lampe de la cabine des annonces : éteinte au présent, allumée dans le souvenir et la nuit de 2002. */
export function lampeCabine(d: DonneesA, T: number): number {
  const p = periode(d, T);
  if (p === "passe") return 1;
  if (p === "noir" && T >= cut(d, 6, 0) - 0.2) return k01(T, cut(d, 6, 0) - 0.2, cut(d, 6, 0) + 0.4) * (0.94 + 0.06 * Math.sin(T * 13));
  return 0;
}
/** Carillons (instant du « ding ») : au loin en S1, puis les trois appels, puis l'appel qui insiste en S6. */
export function carillons(d: DonneesA): number[] {
  const e = E(d);
  return [e.s1 + 0.25, e.gresillent - 0.15, e.meme3 - 0.55, e.s4 + 0.05, e.s6 + 0.25];
}
/** Vibration des haut-parleurs (0..1) : pendant chaque annonce. */
export function vibreHP(d: DonneesA, T: number): number {
  let v = 0;
  for (const c of carillons(d)) v = Math.max(v, fen(T, c - 0.05, c + 0.15, c + 2.7, c + 3.3));
  if (periode(d, T) !== "present") return 0;
  return v;
}
/** État des écrans à l'instant T, pour un écran situé en x (au terminal 2, il meurt avec sa rangée). */
export function ecran(d: DonneesA, T: number, x: number): EtatEcran {
  const e = E(d);
  const p = periode(d, T);
  if (p === "passe") return "passe";
  const z = zoneDe(x);
  if (z === 3) {
    if (T >= tOff(d, x) && T < tOn(d, x)) return T >= e.ecrans - 0.35 ? "ancien" : "noir";
  }
  if (T >= tOn(d, 100) - 0.5) return "vols";
  if (T >= e.passager - 0.2) return "annonce";
  return "vols";
}

// ================================================================== Acteurs
export type Role = "leo" | "enfant" | "mere" | "agent" | "surete" | "voy";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv?: number;
  v?: number;
  /** valise : tirée derrière, posée à côté */
  valise?: "tire" | "pose";
  tient?: "avion" | "billet" | "tel";
  /** balancement du petit avion du porte-clés (rad) */
  balance?: number;
  /** souvenir (S5) : teinte dorée, sauf le manteau bleu */
  souvenir?: boolean;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, p, ry, pose, face, ...o });
const N = F("normal", "plat", "droite", [0, -0.1]);
const dirRy = (dx: number, dz: number) => Math.atan2(dx, dz);
/** Trajet par étapes : [instant, position] ; renvoie position, lacet, distance parcourue, et s'il avance. */
type Etape = [number, V3];
function trajet(et: Etape[], T: number, ry0: number): { p: V3; ry: number; s: number; marche: boolean } {
  let s = 0;
  if (T <= et[0][0]) return { p: et[0][1], ry: ry0, s: 0, marche: false };
  for (let i = 1; i < et.length; i++) {
    const [ta, a] = et[i - 1];
    const [tb, b] = et[i];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (T <= tb) {
      const k = borne((T - ta) / Math.max(1e-3, tb - ta));
      const ry = L > 0.05 ? dirRy(b[0] - a[0], b[2] - a[2]) : ry0;
      return { p: [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)], ry, s: s + L * k, marche: L > 0.05 };
    }
    s += L;
  }
  return { p: et[et.length - 1][1], ry: ry0, s, marche: false };
}
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.2): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}

/** Positions de Léo, du garçon et de l'homme au manteau bleu dans le cadre répété (S5 et S8) : même allée, même départ. */
export const ALLEE_Z = 4.0;
export const ALLEE_X0 = 72.0;
export const ECART_MAIN = 1.62;
export const VIT_MAIN = 1.3;
export const PLACE_P7: V3 = [79.0, 0, -10.2];
export const VALISE_P7: V3 = [79.9, 0, -10.9];
export const ENFANT_P7: V3 = [88.3, 0, -6.5];
export const LEO_ENFANT: V3 = [85.9, 0, -6.5];
export const SOUS_CABINE: V3 = [100.2, 0, ALLEE_Z];
export const LEO_VITRE: V3 = [84.4, 0, -15.6];
export const VALISE_VITRE: V3 = [85.3, 0, -15.3];
export const LEO_S6: V3 = [75.2, 0, 4.0];

/** Léo (présent). Null pendant le souvenir. */
function leo(d: DonneesA, T: number): Act | null {
  const e = E(d);
  const per = periode(d, T);
  if (per === "passe") return null;
  const enAvant = F("normal", "plat", "droite", [0, 0]);
  // ---------------------------------------------------------------- S1–S2 : le hall, le comptoir
  if (T < cut(d, 2, 0)) {
    const arr = e.je2 - 0.35;
    const tj = trajet([[0, [-19.5, 0, 4.0]], [cut(d, 1, 0), [-21.6, 0, 0.0]], [arr, [-22, 0, -4.35]]], T, PI);
    if (tj.marche) return ac("leo", "leo", tj.p, tj.ry, marcheValise(tj.s * 2.3), enAvant, { valise: "tire", balance: 0.35 * Math.sin(T * 6.5) });
    let pose = deboutValise(T);
    const tend = fen(T, e.donne - 0.35, e.donne, e.pourtant - 0.3, e.pourtant);
    if (tend > 0) pose = { ...pose, bg: [mel(0, -1.3, tend), -0.08, mel(-0.05, -0.3, tend)] };
    const kLeve = k01(T, e.hautparleurs - 0.1, e.hautparleurs + 0.4);
    const fige = k01(T, e.passager, e.passager + 0.25);
    pose = leve(pose, kLeve * 0.75 + 0.25 * fige, 0.15 * fige);
    const face = fige > 0.5 ? F("grand", "haut", "o", [0, -0.6]) : kLeve > 0.5 ? F("normal", "inquiet", "droite", [0, -0.7]) : enAvant;
    return ac("leo", "leo", tj.p, PI, pose, face, { valise: "pose", tient: tend > 0.2 ? "billet" : undefined, balance: 0.08 * Math.sin(T * 2.1) });
  }
  // ---------------------------------------------------------------- S3 : portiques, couloir, terminal 2
  if (T < cut(d, 2, 4)) {
    const tj = trajet([[cut(d, 2, 0), [4.4, 0, 2.4]], [cut(d, 2, 4), [9.6, 0, 2.4]]], T, PI / 2);
    return ac("leo", "leo", tj.p, PI / 2, marcheValise(tj.s * 2.3), F("normal", "inquiet", "droite", [0.3, -0.2]), { valise: "tire", balance: 0.35 * Math.sin(T * 6.5) });
  }
  if (T < cut(d, 2, 9)) {
    const u = T - cut(d, 2, 4);
    const p: V3 = [24 + 2.1 * u, 0.22, 0.25];
    const k = k01(T, e.leo3 - 0.2, e.leo3 + 0.3);
    return ac("leo", "leo", p, PI / 2, leve(deboutValise(T), k, 0.1), k > 0.5 ? F("normal", "inquiet", "droite", [0, -0.7]) : F("normal", "plat", "droite"), { valise: "pose", balance: 0.12 * Math.sin(T * 3) });
  }
  if (T < cut(d, 3, 0)) {
    const tj = trajet([[cut(d, 2, 9), [57.5, 0, 3.6]], [cut(d, 3, 0) + 0.02, [65.6, 0, 3.6]]], T, PI / 2);
    const k = k01(T, e.personne3b - 0.3, e.personne3b + 0.3);
    return ac("leo", "leo", tj.p, PI / 2, leve(marcheValise(tj.s * 2.3, mel(0.85, 0.55, k)), k * 0.8, 0.2 * k), k > 0.5 ? F("normal", "inquiet", "droite", [0.2, -0.7]) : F("normal", "plat", "droite", [0.3, 0]), { valise: "tire", balance: 0.3 * Math.sin(T * 6.5) });
  }
  // ---------------------------------------------------------------- S4 : il s'arrête net
  if (T < cut(d, 4, 0)) {
    const stop = e.net + 0.12;
    const tj = trajet([[cut(d, 3, 0), [65.6, 0, 3.6]], [stop, [69.6, 0, 3.6]]], T, PI / 2);
    if (tj.marche) return ac("leo", "leo", tj.p, PI / 2, marcheValise(tj.s * 2.3), F("normal", "inquiet", "droite", [0, -0.3]), { valise: "tire", balance: 0.3 * Math.sin(T * 6.5) });
    const sx = sursaut(T, stop, 12, 0.18);
    let pose = deboutValise(T);
    pose.torse = 0.12 * sx;
    const kc = k01(T, e.connais - 0.2, e.connais + 0.5);
    pose = leve(pose, 0.35 + 0.35 * kc, 0.05);
    const face = T < e.voix4 ? F("grand", "haut", "droite", [0, -0.3]) : T < e.mere4 ? F("grand", "triste", "o", [0, -0.4]) : F("triste", "triste", "doux", [0, -0.45], T > e.quand4);
    return ac("leo", "leo", tj.p, PI / 2, pose, face, { valise: "pose", balance: 0.18 * sursaut(T, stop, 6, 0.6) });
  }
  // ---------------------------------------------------------------- S6 : il répond
  if (T < cut(d, 6, 0)) {
    const ry = 0.15;
    let pose = deboutValise(T);
    const k = k01(T, cut(d, 5, 0), cut(d, 5, 0) + 0.8);
    pose = leve(pose, 0.55 + 0.45 * k, 0);
    const parle = T >= e.oui - 0.05 && T < f(d, 5, 13) + 0.05;
    const ouv = parle ? (Math.sin((T - e.oui) * 26) > -0.2 ? 1 : 0) : 0;
    const face = T < e.reponds ? F("normal", "fronce", "serre", [0, -0.7]) : parle ? F("normal", "doux", "ouvert", [0, -0.7]) : T < e.lumieres6 ? F("doux", "doux", "droite", [0, -0.7]) : F("grand", "haut", "o", [0.4, -0.3]);
    if (T > e.lumieres6) pose.tete = [0.35 * k01(T, e.lumieres6, e.eteignent), -0.25, 0];
    return ac("leo", "leo", LEO_S6, ry, pose, face, { valise: "pose", ouv, balance: 0.1 * Math.sin(T * 2.3) });
  }
  // ---------------------------------------------------------------- S7 : porte 7
  if (T < cut(d, 7, 0)) {
    const arr = e.date + 0.1;
    const vaE = e.pleure;
    const tj = trajet([[cut(d, 6, 0), [76.4, 0, 0.6]], [arr, PLACE_P7], [vaE, PLACE_P7], [e.mon7 - 0.1, LEO_ENFANT]], T, PI);
    if (tj.marche) {
      const avecValise = T < vaE;
      return ac("leo", "leo", tj.p, tj.ry, avecValise ? marcheValise(tj.s * 2.3) : marche(tj.s * 2.3, 0.8), F("normal", "inquiet", "droite", [0.3, 0]), { valise: avecValise ? "tire" : undefined, balance: 0.32 * Math.sin(T * 6.5) });
    }
    if (T < vaE) {
      // devant le comptoir de la porte 7 : il lève les yeux vers l'écran à palettes
      const pose = leve(deboutValise(T), 0.75, 0);
      return ac("leo", "leo", tj.p, PI, pose, F("grand", "haut", "o", [0, -0.6]), { valise: "pose", balance: 0.15 * Math.sin(T * 2) });
    }
    const pose = debout(T, 0.4);
    pose.tete = [0, 0.32, 0];
    return ac("leo", "leo", tj.p, PI / 2, pose, F("triste", "triste", "doux", [0, 0.5]), { balance: 0.12 * Math.sin(T * 2.2) });
  }
  // ---------------------------------------------------------------- S8 : le manteau, la main, l'allée
  if (T < cut(d, 8, 0)) {
    if (T < cut(d, 7, 15)) {
      const kb = k01(T, e.baisse - 0.1, e.baisse + 0.5);
      const kc = k01(T, e.prends - 0.05, e.prends + 0.55);
      let pose = debout(T, 0.4);
      pose.tete = [0, mel(0.15, 0.62, kb) * (1 - kc), 0];
      pose.bg = [-0.25 * kb, 0.35 * kb, -0.2];
      pose.bd = [-0.25 * kb, 0.35 * kb, -0.2];
      if (kc > 0) pose = mixP(pose, accroupi(T, 1, 1), kc);
      const face = T < e.bleu8 + 0.3 ? F("grand", "haut", "o", [0, 0.8]) : F("doux", "doux", "doux", [0, 0.5], true);
      return ac("leo", "leo", LEO_ENFANT, PI / 2, pose, face, { balance: 0.1 * Math.sin(T * 2.2) });
    }
    const p = mainDansMain(d, T);
    const pose = marche(p.s * 2.4, 0.75);
    pose.bd = [-0.15, 0.12, -0.3];
    if (!p.marche) {
      const q = debout(T, 0.2);
      q.bd = [-0.15, 0.12, -0.3];
      q.tete = [0, -0.4, 0];
      return ac("leo", "leo", p.p, PI / 2, q, F("doux", "triste", "doux", [0, -0.6], true), { balance: 0.12 * Math.sin(T * 2.3) });
    }
    return ac("leo", "leo", p.p, PI / 2, pose, F("doux", "doux", "doux", [0, -0.2]), { balance: 0.3 * Math.sin(T * 6.5) });
  }
  // ---------------------------------------------------------------- S9 : il se retourne, le message
  if (T < cut(d, 9, 0)) {
    const kr = k01(T, e.retourne - 0.25, e.retourne + 0.45);
    const ry = mel(PI / 2, 4.3, kr);
    let pose = debout(T, 0.2);
    pose.bd = [mel(-0.15, -0.6, kr), mel(0.12, 0.05, kr), -0.3];
    const kt = k01(T, e.telephone + 0.05, e.vibre + 0.25);
    if (kt > 0) pose = mixP(pose, telephone(debout(T, 0.2), T), kt);
    const face = T < e.reviennent ? F("grand", "triste", "o", [0.2, 0.2]) : T < e.maman9 ? F("normal", "haut", "droite", [0, 0.4]) : F("doux", "doux", "sourire", [0, 0.5], true);
    return ac("leo", "leo", SOUS_CABINE, ry, pose, face, { tient: kt > 0.4 ? "tel" : undefined, balance: 0.15 * Math.sin(T * 2.5) });
  }
  // ---------------------------------------------------------------- S10 : devant la baie vitrée de la porte 7
  const pose = deboutValise(T);
  pose.tete = [0.12 * Math.sin((T - e.s10) * 0.35), -0.08, 0];
  return ac("leo", "leo", LEO_VITRE, PI, pose, F("doux", "doux", "doux", [0, 0]), { valise: "pose", balance: 0.35 * Math.sin(T * 2.6) * (0.6 + 0.4 * Math.sin(T * 0.7)) });
}
/** L'homme au manteau bleu et l'enfant, main dans la main dans l'allée vers la cabine : S5 (souvenir) et S8 (même cadre). */
export function mainDansMain(d: DonneesA, T: number): { p: V3; s: number; marche: boolean } {
  const e = E(d);
  const souvenir = periode(d, T) === "passe";
  const t0 = souvenir ? cut(d, 4, 13) : cut(d, 7, 15);
  // S8 : ellipse à la coupe « Derrière la vitre » : ils sont déjà presque sous la cabine
  const saut = souvenir ? Infinity : cut(d, 7, 24);
  const arret = souvenir ? Infinity : e.maman8 - 0.1;
  if (T < saut) {
    const s = Math.max(0, T - t0) * VIT_MAIN;
    return { p: [ALLEE_X0 + s, 0, ALLEE_Z], s, marche: true };
  }
  const tA = Math.min(T, arret);
  const x = mel(SOUS_CABINE[0] - 3.4, SOUS_CABINE[0], borne((tA - saut) / Math.max(0.1, arret - saut)));
  return { p: [x, 0, ALLEE_Z], s: (x - 80) * 1.0 + (tA - saut) * 0.3, marche: T < arret };
}
/** Le garçon (6 ans, pyjama rouge, avion en plastique). */
function enfant(d: DonneesA, T: number): Act | null {
  const e = E(d);
  const per = periode(d, T);
  const ech = 0.62;
  if (per === "passe") {
    if (T < cut(d, 4, 13)) {
      // seul, entre les sièges (allée entre deux rangées)
      const tj = trajet([[cut(d, 4, 0), [55.6, 0, -6.5]], [cut(d, 4, 13), [60.4, 0, -6.5]]], T, PI / 2);
      const pose = marche(tj.s * 3.6, 0.7);
      pose.bd = [-0.7, -0.15, -1.1];
      pose.tete = [0.5 * Math.sin(T * 1.3), 0.05, 0];
      return ac("enfant", "enfant", tj.p, PI / 2, pose, F("triste", "triste", "triste", [0.3 * Math.sin(T * 1.3), 0], true), { ech, tient: "avion", souvenir: true });
    }
    const m = mainDansMain(d, T);
    const pose = tenuMain(marche(m.s * 3.9, 0.7));
    pose.bd = [-0.7, -0.15, -1.1];
    return ac("enfant", "enfant", [m.p[0], 0, m.p[2] + ECART_MAIN], PI / 2, pose, F("doux", "doux", "doux"), { ech, tient: "avion", souvenir: true });
  }
  if (T < cut(d, 6, 12) - 0.3 || T >= cut(d, 8, 0)) return null;
  if (T < cut(d, 7, 15)) {
    const prend = k01(T, e.main8 - 0.35, e.main8 + 0.1);
    let pose = recroqueville(T, 1 - 0.7 * k01(T, e.prends - 0.4, e.prends + 0.2));
    if (prend > 0) pose = { ...pose, bg: [mel(-0.95, -1.6, prend), mel(-0.25, -0.05, prend), mel(-1.35, -0.2, prend)], tete: [0, mel(0.3, -0.35, prend), 0] };
    const face = T < e.prends ? F("ferme", "triste", "triste", [0, 0], true) : F("grand", "doux", "o", [0, -0.6], true);
    return ac("enfant", "enfant", ENFANT_P7, -PI / 2, pose, face, { ech, tient: "avion" });
  }
  const m = mainDansMain(d, T);
  const pose = m.marche ? tenuMain(marche(m.s * 3.9, 0.7)) : tenuMain(debout(T, 0.7));
  pose.bd = [-0.7, -0.15, -1.1];
  if (!m.marche) pose.tete = [0, -0.45, 0];
  return ac("enfant", "enfant", [m.p[0], 0, m.p[2] + ECART_MAIN], PI / 2, pose, m.marche ? F("doux", "doux", "doux") : F("grand", "haut", "sourire", [0, -0.6]), { ech, tient: "avion" });
}
/** La jeune mère dans la cabine (S5 souvenir, S7–S8), puis qui descend l'escalier en courant. */
function mere(d: DonneesA, T: number): Act | null {
  const e = E(d);
  const per = periode(d, T);
  const assise: V3 = [SIEGE_MERE[0], CABINE.y, SIEGE_MERE[2]];
  if (per === "passe") return ac("mere", "mere", assise, -PI / 2, annonce(T, 0.62), F("normal", "inquiet", "ouvert", [0, 0]), { ouv: Math.sin(T * 14) > 0 ? 1 : 0, souvenir: true });
  if (per !== "noir" || T < cut(d, 6, 0) || T >= cut(d, 8, 0)) return null;
  if (T < e.leve8 - 0.1) return ac("mere", "mere", assise, -PI / 2, annonce(T, 0.62), F("triste", "inquiet", "droite", [0, 0.2]), {});
  if (T < e.pleurant + 0.25) return ac("mere", "mere", [mel(assise[0], 108.4, k01(T, e.leve8 - 0.1, e.leve8 + 0.3)), CABINE.y, assise[2]], -PI / 2, mainsBouche(T), F("triste", "triste", "triste", [0, 0.3], true));
  // elle court : porte de la cabine, palier, escalier
  const t0 = e.pleurant + 0.25;
  const xH = ESC.xHaut;
  const zE = (ESC.z0 + ESC.z1) / 2;
  const tj = trajet([[t0, [108.4, CABINE.y, assise[2]]], [t0 + 0.35, [106.9, CABINE.y, 7.6]], [t0 + 0.6, [(PALIER.x0 + PALIER.x1) / 2, CABINE.y, zE]], [t0 + 0.75, [xH, CABINE.y, zE]], [t0 + 2.1, [ESC.xBas, 0, zE]]], T, -PI / 2);
  const p: V3 = [...tj.p];
  if (p[0] < xH && p[2] > ESC.z0 - 0.1) p[1] = CABINE.y * borne((p[0] - ESC.xBas) / (xH - ESC.xBas));
  const pose = marche(tj.s * 2.0, 1.4);
  pose.torse = 0.18;
  return ac("mere", "mere", p, tj.ry, pose, F("triste", "triste", "ouvert", [0, 0.2], true));
}

// ------------------------------------------------------------------ Figurants
type Fig = { id: string; role: Role; v: number; p: V3; ry: number; quoi: "dort" | "assis" | "mange" | "tel" | "deboutTel" | "debout" | "file" | "agent" | "surete" | "plateau"; et?: Etape[]; chariot?: boolean; valise?: boolean; g: number };
const S_ = (x: number, zr: number): V3 => [x, 0, zr - 0.18];
/** Le hall, les portiques, le couloir (présent, S1–S3) ; le terminal 2 (présent). */
const FIGS: Fig[] = [
  // ---- hall : agents d'enregistrement, file, voyageurs
  { id: "ag1", role: "agent", v: 0, p: [-34, 0, -7.4], ry: 0, quoi: "agent", g: 0.1 },
  { id: "ag3", role: "agent", v: 1, p: [-22.3, 0, -7.4], ry: 0, quoi: "agent", g: 0.7 },
  { id: "ag4", role: "agent", v: 2, p: [-16, 0, -7.4], ry: 0, quoi: "agent", g: 1.3 },
  { id: "f1", role: "voy", v: 0, p: [-10.1, 0, -4.4], ry: PI, quoi: "file", valise: true, g: 0.2 },
  { id: "f2", role: "voy", v: 1, p: [-9.9, 0, -2.6], ry: PI, quoi: "deboutTel", valise: true, g: 0.9 },
  { id: "f3", role: "voy", v: 2, p: [-10.2, 0, -0.8], ry: PI, quoi: "file", valise: true, g: 1.7 },
  { id: "f4", role: "voy", v: 3, p: [-9.8, 0, 1.0], ry: PI, quoi: "deboutTel", g: 2.4 },
  { id: "f5", role: "voy", v: 4, p: [-34.1, 0, -4.4], ry: PI, quoi: "file", valise: true, g: 3.1 },
  { id: "b1", role: "voy", v: 5, p: [-38.0, 0, 3.4], ry: PI / 2, quoi: "mange", g: 0.4 },
  { id: "b2", role: "voy", v: 6, p: [-38.0, 0, 6.6], ry: PI / 2, quoi: "tel", g: 1.4 },
  { id: "m1", role: "voy", v: 7, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[0, [-6, 0, 11.5]], [16, [-38, 0, 11.5]]], valise: true, g: 0.3 },
  { id: "m2", role: "voy", v: 8, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[0, [-37, 0, 7.6]], [16, [-3, 0, 7.6]]], chariot: true, g: 0.8 },
  { id: "m3", role: "voy", v: 9, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[0, [-31, 0, -1.6]], [16, [-1, 0, -0.2]]], valise: true, g: 1.6 },
  // ---- portiques
  { id: "su", role: "surete", v: 0, p: [8.6, 0, -4.6], ry: -PI / 2, quoi: "surete", g: 0.5 },
  { id: "pl", role: "voy", v: 10, p: [4.0, 0, 4.0], ry: 0, quoi: "plateau", g: 1.1 },
  { id: "pq", role: "voy", v: 11, p: [2.2, 0, -2.4], ry: PI / 2, quoi: "deboutTel", valise: true, g: 1.9 },
  // ---- couloir vitré
  { id: "c1", role: "voy", v: 12, p: [0, 0.22, 0], ry: PI / 2, quoi: "deboutTel", et: [[15, [27, 0.22, -0.3]], [24, [45.9, 0.22, -0.3]]], valise: true, g: 0.6 },
  { id: "c2", role: "voy", v: 13, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[15, [47, 0, 3.0]], [24, [26, 0, 3.0]]], valise: true, g: 1.2 },
  // ---- terminal 2 : dormeurs, assis, mangeurs, téléphones, marcheurs, chariot
  { id: "d1", role: "voy", v: 14, p: [57.4, 0.66, -12.5], ry: -PI / 2, quoi: "dort", g: 0.2 },
  { id: "d2", role: "voy", v: 15, p: [93.6, 0.66, -8.5], ry: -PI / 2, quoi: "dort", g: 1.0 },
  { id: "d3", role: "voy", v: 16, p: [64.0, 0.66, -4.5], ry: -PI / 2, quoi: "dort", g: 1.8 },
  { id: "a1", role: "voy", v: 17, p: S_(61.4, -8.5), ry: PI, quoi: "tel", g: 0.3 },
  { id: "a2", role: "voy", v: 18, p: S_(88.2, -4.5), ry: PI, quoi: "tel", g: 0.9 },
  { id: "a3", role: "voy", v: 19, p: S_(98.4, -12.5), ry: PI, quoi: "tel", g: 1.5 },
  { id: "a4", role: "voy", v: 20, p: S_(57.0, -4.5), ry: PI, quoi: "assis", g: 2.1 },
  { id: "a5", role: "voy", v: 21, p: S_(69.0, -12.5), ry: PI, quoi: "mange", g: 2.7 },
  { id: "a6", role: "voy", v: 22, p: S_(90.4, -8.5), ry: PI, quoi: "mange", g: 0.6 },
  { id: "a7", role: "voy", v: 23, p: S_(66.2, -8.5), ry: PI, quoi: "assis", g: 1.2 },
  { id: "a8", role: "voy", v: 24, p: S_(100.4, -4.5), ry: PI, quoi: "tel", g: 1.9 },
  { id: "e1", role: "voy", v: 25, p: [70.6, 0, 13.0], ry: PI, quoi: "deboutTel", g: 0.4 },
  { id: "e2", role: "voy", v: 26, p: [86.8, 0, 12.6], ry: PI * 0.8, quoi: "deboutTel", g: 1.6 },
  { id: "w1", role: "voy", v: 27, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[15, [108, 0, 7.2]], [46, [52, 0, 7.2]]], valise: true, g: 0.7 },
  { id: "w2", role: "voy", v: 28, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[15, [51, 0, 1.2]], [46, [104, 0, 1.2]]], chariot: true, g: 1.3 },
  { id: "w3", role: "voy", v: 29, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[63, [62, 0, 7.4]], [81, [104, 0, 7.4]]], valise: true, g: 2.2 },
  { id: "w4", role: "voy", v: 30, p: [0, 0, 0], ry: 0, quoi: "debout", et: [[63, [106, 0, 1.0]], [81, [60, 0, 1.0]]], chariot: true, g: 0.1 },
];
/** Deux dormeurs dans le souvenir (S5), sous la lumière chaude. */
const FIGS_PASSE: Fig[] = [
  { id: "pd1", role: "voy", v: 14, p: [93.6, 0.66, -8.5], ry: -PI / 2, quoi: "dort", g: 0.2 },
  { id: "pd2", role: "voy", v: 2, p: [64.0, 0.66, -12.5], ry: -PI / 2, quoi: "dort", g: 1.0 },
];
function figurant(f: Fig, T: number, souvenir = false): Act {
  const calme = F("normal", "plat", "droite", [0, 0.35]);
  const o: Partial<Act> = { v: f.v, souvenir };
  switch (f.quoi) {
    case "dort":
      return ac(f.id, f.role, f.p, f.ry, dort(T, f.g), F("ferme", "doux", "doux"), { ...o, rx: -PI / 2 });
    case "assis":
      return ac(f.id, f.role, f.p, f.ry, { ...assis(T, 0.41, f.g), tete: [0.1 * Math.sin(T * 0.3 + f.g), 0.18, 0] }, calme, o);
    case "mange":
      return ac(f.id, f.role, f.p, f.ry, mange(T, 0.41, f.g), calme, o);
    case "tel":
      return ac(f.id, f.role, f.p, f.ry, telephone(assis(T, 0.41, f.g), T, f.g), F("mi", "plat", "droite", [0, 0.7]), { ...o, tient: "tel" });
    case "deboutTel":
      return ac(f.id, f.role, f.p, f.ry, telephone(debout(T, f.g), T, f.g), F("mi", "plat", "droite", [0, 0.7]), { ...o, tient: "tel", valise: f.valise ? "pose" : undefined });
    case "file": {
      const p = f.valise ? deboutValise(T, f.g) : debout(T, f.g);
      p.tete = [0.15 * Math.sin(T * 0.5 + f.g), 0.1, 0];
      return ac(f.id, f.role, f.p, f.ry, p, calme, { ...o, valise: f.valise ? "pose" : undefined });
    }
    case "agent": {
      const p = debout(T, f.g);
      p.bg = [-0.85, 0.05, -0.9];
      p.bd = [-0.9 + 0.08 * Math.sin(T * 5 + f.g), -0.05, -0.85];
      p.tete = [-0.2, 0.25, 0];
      return ac(f.id, f.role, f.p, f.ry, p, F("mi", "plat", "droite", [0, 0.6]), o);
    }
    case "surete": {
      const p = debout(T, f.g);
      p.bg = [-0.6, 0.3, -1.4];
      p.bd = [-0.6, 0.3, -1.4];
      return ac(f.id, f.role, f.p, f.ry, p, F("mi", "plat", "droite", [0.2, 0.1]), o);
    }
    case "plateau": {
      const p = debout(T, f.g);
      const k = 0.5 + 0.5 * Math.sin(T * 1.2 + f.g);
      p.bg = [mel(-0.7, -1.1, k), 0, -0.4];
      p.bd = [mel(-0.7, -1.1, k), 0, -0.4];
      p.torse = 0.25;
      p.tete = [0, 0.4, 0];
      return ac(f.id, f.role, f.p, f.ry, p, F("mi", "plat", "droite", [0, 0.8]), o);
    }
    default: {
      if (f.et) {
        const tj = trajet(f.et, T, f.ry);
        const pose = f.chariot ? chariot(tj.s * 2.3) : f.valise ? marcheValise(tj.s * 2.3, 0.8) : marche(tj.s * 2.3, 0.8);
        pose.tete = [0, 0.2, 0];
        return ac(f.id, f.role, tj.p, tj.ry, pose, F("normal", "plat", "droite", [0, 0.4]), { ...o, valise: f.valise ? "tire" : undefined, chariot: f.chariot } as Partial<Act>);
      }
      return ac(f.id, f.role, f.p, f.ry, debout(T, f.g), calme, o);
    }
  }
}
export type ActC = Act & { chariot?: boolean };

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesA, T: number): ActC[] {
  const per = periode(d, T);
  const out: ActC[] = [];
  const l = leo(d, T);
  if (l) out.push(l);
  const en = enfant(d, T);
  if (en) out.push(en);
  if (per === "passe") {
    const m = mainDansMain(d, T);
    if (T >= cut(d, 4, 13)) {
      const pose = marche(m.s * 2.4, 0.75);
      pose.bd = [-0.15, 0.12, -0.3];
      out.push(ac("homme", "leo", m.p, PI / 2, pose, F("doux", "doux", "doux"), { souvenir: true, balance: 0.3 * Math.sin(T * 6.5) }));
    }
    for (const f of FIGS_PASSE) out.push(figurant(f, T, true));
  }
  const me = mere(d, T);
  if (me) out.push(me);
  if (per === "present") {
    for (const f of FIGS) {
      if (f.et && (T < f.et[0][0] || T > f.et[f.et.length - 1][0])) continue;
      const a = figurant(f, T);
      if (zoneDe(a.p[0]) === 3 && rang(d, T, a.p[0]) < 0.5) continue;
      out.push(a);
    }
  }
  return out;
}
export const acteur = (d: DonneesA, T: number, id: string): ActC | undefined => acteurs(d, T).find((a) => a.id === id);

// ================================================================== Avions
export type Avion = { p: V3; ry: number; tangage: number; train: number; roule?: boolean };
/** Décollage : départ en (x0, z) à t0, accélération a, rotation à la vitesse vr ; renvoie position (le long de +x ou −x) et assiette. */
function decolle(T: number, t0: number, x0: number, sens: 1 | -1, a: number, vr: number): Avion {
  const u = Math.max(0, T - t0);
  const s = 0.5 * a * u * u;
  const tr = vr / a;
  const sr = 0.5 * a * tr * tr;
  const monte = Math.max(0, s - sr);
  const tang = Math.min(0.2, monte * 0.006 + (s > sr - 6 ? lisse((s - sr + 6) / 12) * 0.12 : 0));
  return { p: [x0 + sens * s, monte * 0.2, Z_PISTE], ry: sens > 0 ? 0 : PI, tangage: tang, train: 1 - k01(monte, 10, 30), roule: true };
}
export function avions(d: DonneesA, T: number): Avion[] {
  const e = E(d);
  const out: Avion[] = [
    // l'avion de la porte 7 est parti quand Léo revient à la baie (S10) : la piste est dégagée pour le décollage final
    ...(T < cut(d, 9, 0) - 0.05 ? [{ p: AVION_P7, ry: -PI / 2, tangage: 0, train: 1 }] : []),
    { p: [30, 0, -42], ry: -PI / 2, tangage: 0, train: 1 },
    { p: [33, 0, 40], ry: PI / 2, tangage: 0, train: 1 },
    { p: [-30, 0, -46], ry: -PI / 2, tangage: 0, train: 1 },
    { p: [106, 0, -44], ry: -PI / 2, tangage: 0, train: 1 },
  ];
  if (periode(d, T) === "passe") return out;
  // un avion roule sur la voie de circulation (S1–S2), un autre décolle (S1–S2), un dernier décolle en S10
  if (T < cut(d, 2, 4)) out.push({ p: [24 - 5.2 * T, 0, Z_TAXI], ry: PI, tangage: 0, train: 1, roule: true });
  if (T < cut(d, 2, 0)) out.push(decolle(T, 2.6, 70, -1, 6, 30));
  if (T > e.s10 - 2) out.push(decolle(T, e.s10 - 0.6, 20, 1, 4.4, 24));
  return out;
}
