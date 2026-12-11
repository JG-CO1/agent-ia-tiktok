/**
 * « Règle n°8 : chaque regret devient un nuage » (nuages) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : lu par les plans, le dessin et les sons.
 * Tout est calé sur les MOTS réels de la voix : `t(d, scène, k)` = début réel du mot k de la scène (le minutage est écrit avec `decalage_mots` = -0,13 :
 * l'instant réel d'un mot est `debut + 0,13`), `f(d, s, k)` = sa fin. Aucun temps fixe.
 *
 * Mécanique : au-dessus de CHAQUE habitant flotte un petit nuage gris qui lui pleut dessus des OBJETS (pains brûlés, lettres, bonbons, tasses, clés…) ; les objets
 * tombent, rebondissent sur les parapluies (ou sur la toque du boulanger), roulent et restent un instant au sol. Le nuage du narrateur, noir et énorme, ne pleut
 * jamais : en scène 5 il s'étire en une traînée jusqu'à la maison de sa mère, où il pleut des petits PAPIERS depuis trois ans.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { BOULANGERIE, JARDIN, MAISON, MAISONS, PLATEAU, RUE, TABLE, TROT, VOISINE, solY, zPorte, type V3 } from "./monde";
import { G, PI, alea, borne, debout, fen, k01, lisse, marche, mel, mixM, mixP, type Mb, type Pose } from "./poses";

export type DonneesN = DonneesConte & {
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const N = (c: { data: unknown }) => c.data as DonneesN;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesN {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesN["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
/** Début réel du mot k de la scène s (repli : dernier mot connu). */
export const t = (d: DonneesN, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesN, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Bouche (0 fermée, 1, 2) quand un personnage prononce les mots k0..k1 de la scène s. */
export function parle(d: DonneesN, T: number, s: number, k0: number, k1: number): 0 | 1 | 2 {
  for (let k = k0; k <= k1; k++) {
    const a = t(d, s, k);
    const b = f(d, s, k);
    if (T >= a - 0.02 && T <= b + 0.03) return ([1, 2, 1, 2, 0, 1] as const)[Math.floor((T - a) * 11 + k * 1.7) % 6];
  }
  return 0;
}

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesN) {
  return {
    // 1 la règle
    regle: t(d, 0, 18),
    huit: t(d, 0, 22),
    // 2 les nuages des autres
    s2: t(d, 1, 0),
    boulanger: t(d, 1, 1),
    pain: t(d, 1, 4),
    voisine: t(d, 1, 9),
    lettres: t(d, 1, 12),
    enfants: t(d, 1, 17),
    bonbons: t(d, 1, 20),
    ici: t(d, 1, 22),
    parapluie: t(d, 1, 29),
    // 3 mon nuage
    s3: t(d, 2, 0),
    grossit: t(d, 2, 7),
    depuis: t(d, 2, 8),
    noir: t(d, 2, 14),
    enorme: t(d, 2, 15),
    silencieux: t(d, 2, 16),
    gens: t(d, 2, 17),
    passe: t(d, 2, 24),
    // 4 l'avertissement
    s4: t(d, 3, 0),
    arrete: t(d, 3, 3),
    cite: t(d, 3, 6),
    ailleursD: t(d, 3, 16),
    finCite: f(d, 3, 16),
    ailleurs: t(d, 3, 18),
    ou: t(d, 3, 20),
    // 5 la traînée
    s5: t(d, 4, 0),
    leve: t(d, 4, 1),
    etire: t(d, 4, 6),
    toits: t(d, 4, 9),
    trainee: t(d, 4, 13),
    suis: t(d, 4, 15),
    rues: t(d, 4, 19),
    pont: t(d, 4, 21),
    colline: t(d, 4, 23),
    cours: t(d, 4, 25),
    // 6 la maison
    s6: t(d, 5, 0),
    maman6: t(d, 5, 7),
    parleplus: t(d, 5, 8),
    dispute: t(d, 5, 18),
    jardin: t(d, 5, 19),
    arret: t(d, 5, 25),
    // 7 la pluie de papiers
    s7: t(d, 6, 0),
    papiers: t(d, 6, 6),
    pardon7: t(d, 6, 11),
    manques: t(d, 6, 12),
    reviens: t(d, 6, 15),
    tous: t(d, 6, 17),
    // 8 les bocaux
    s8: t(d, 7, 0),
    centaines: t(d, 7, 4),
    ramasses: t(d, 7, 8),
    seches: t(d, 7, 13),
    ranges: t(d, 7, 14),
    date: t(d, 7, 15),
    cru: t(d, 7, 18),
    matin: t(d, 7, 26),
    lisait: t(d, 7, 29),
    // 9 le soleil
    s9: t(d, 8, 0),
    frappe: t(d, 8, 1),
    ouvre: t(d, 8, 3),
    dis: t(d, 8, 4),
    pardon: t(d, 8, 8),
    maman: t(d, 8, 9),
    finMaman: f(d, 8, 9),
    audessus: t(d, 8, 10),
    eclate: t(d, 8, 15),
    soleil: t(d, 8, 17),
    regle9: t(d, 8, 24),
    abonne: t(d, 8, 18),
    demain: f(d, 8, 26),
    toi: t(d, 8, 27),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesN, Ev>();
export const E = (d: DonneesN): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "narr" | "boulanger" | "voisine" | "enfant" | "dame" | "mere" | "passant";
/** Objets miniatures qui tombent des nuages. */
export type Objet = "pain" | "lettre" | "bonbon" | "papier" | "tasse" | "cle" | "chaussette" | "fleur" | "montre";
export type Act = {
  id: string;
  role: Role;
  /** variante de couleurs (passants, enfants) */
  v: number;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  /** capuche du ciré relevée (narrateur) */
  capuche?: boolean;
  /** parapluie : couleur et ouverture 0..1 (null = aucun) */
  para?: { c: string; ouvert: number } | null;
  /** objet tenu */
  tient?: "papier" | "panier" | "bocal" | "pince";
  /** mot du papier tenu (gros plans) */
  mot?: string;
};

// ------------------------------------------------------------------ Habitants de la rue (chemins purs, bon marché : la pluie les relit à l'instant d'apparition de chaque objet)
export type Hab = { id: string; role: Role; v: number; objet: Objet; para: string | null; ech?: number; debit?: number };
const PARAS = ["#E0475A", "#F2B632", "#3FA7A0", "#6C63C9", "#F08A3C", "#4C8BD6", "#D95E9B", "#7DBA5A"];
const OBJETS: Objet[] = ["tasse", "cle", "chaussette", "montre", "fleur", "lettre", "tasse", "cle", "chaussette", "montre", "fleur", "bonbon"];
type Marcheur = { x: number; z0: number; dir: 1 | -1; v: number };
const MARCHEURS: Marcheur[] = [
  { x: 4.3, z0: -6, dir: -1, v: 0.95 },
  { x: -4.2, z0: 4, dir: 1, v: 1.05 },
  { x: -4.4, z0: -18, dir: -1, v: 0.9 },
  { x: 4.5, z0: -30, dir: 1, v: 1.1 },
  { x: 1.6, z0: -12, dir: -1, v: 1.0 },
  { x: -1.8, z0: -26, dir: 1, v: 0.92 },
  { x: -4.3, z0: 12, dir: -1, v: 1.0 },
  { x: 4.2, z0: -40, dir: 1, v: 0.98 },
  { x: 1.4, z0: -34, dir: 1, v: 1.06 },
  { x: -1.5, z0: 0, dir: -1, v: 0.94 },
  { x: -4.5, z0: -36, dir: 1, v: 1.0 },
  { x: -1.3, z0: 20, dir: -1, v: 1.02 },
];
export const HABITANTS: Hab[] = [
  ...MARCHEURS.map((_, i): Hab => ({ id: `m${i}`, role: "passant", v: i, objet: OBJETS[i % OBJETS.length], para: PARAS[i % PARAS.length] })),
  { id: "boulanger", role: "boulanger", v: 0, objet: "pain", para: null, debit: 2.6 },
  { id: "voisine", role: "voisine", v: 0, objet: "lettre", para: "#E58FA6", debit: 3.2 },
  { id: "k0", role: "enfant", v: 0, objet: "bonbon", para: "#F6D23A", ech: 0.66, debit: 4 },
  { id: "k1", role: "enfant", v: 1, objet: "bonbon", para: "#4FC3A1", ech: 0.62, debit: 4 },
  { id: "k2", role: "enfant", v: 2, objet: "bonbon", para: "#EF6F8E", ech: 0.7, debit: 4 },
  { id: "o0", role: "passant", v: 12, objet: "montre", para: "#4C8BD6" },
  { id: "o1", role: "passant", v: 13, objet: "tasse", para: "#F2B632" },
  { id: "o2", role: "passant", v: 14, objet: "chaussette", para: "#3FA7A0" },
  { id: "f0", role: "passant", v: 15, objet: "cle", para: "#8E5BC9" },
  { id: "f1", role: "passant", v: 16, objet: "fleur", para: "#E07A3C" },
  { id: "dame", role: "dame", v: 0, objet: "fleur", para: "#1C1C22", debit: 2.2 },
];
const ZMIN = -46;
const ZMAX = 28;
const wrap = (z: number) => ZMIN + ((((z - ZMIN) % (ZMAX - ZMIN)) + (ZMAX - ZMIN)) % (ZMAX - ZMIN));
export type Chemin = { p: V3; ry: number; vit: number; phase: number; visible: boolean };
/** Position d'un habitant de la rue à l'instant T (sans pose). */
export function chemin(d: DonneesN, id: string, T: number): Chemin {
  const e = E(d);
  const c = (x: number, z: number, ry: number, vit = 0, phase = 0, visible = true): Chemin => ({ p: [x, solY(x, z), z], ry, vit, phase, visible });
  if (id[0] === "m") {
    const m = MARCHEURS[Number(id.slice(1))];
    const z = wrap(m.z0 + m.dir * m.v * T);
    // scènes 3-4 : « les gens changent de trottoir quand je passe » — les passants du trottoir du narrateur s'écartent dans la chaussée à son approche
    let x = m.x;
    let ry = m.dir > 0 ? 0 : PI;
    if (m.x > 3 && T > e.s3 - 1.2 && T < e.s5 + 1.5) {
      const g = k01(T, e.s3 - 1.2, e.s3 - 0.2) * (1 - k01(T, e.s5, e.s5 + 1.5));
      const nz = narrateur(d, T).p[2];
      const k = g * (1 - k01(Math.abs(z - nz), 4.5, 11));
      x = mel(m.x, -0.8, k);
      const k2 = g * (1 - k01(Math.abs(z + m.dir * 0.3 - nz), 4.5, 11));
      ry += Math.atan2(mel(m.x, -0.8, k2) - x, 0.3) * (m.dir > 0 ? 1 : -1) * 0.8;
    }
    return c(x, z, ry, m.v, (m.z0 + m.dir * m.v * T) * 2.1);
  }
  switch (id) {
    case "boulanger":
      return c(4.35, zPorte(BOULANGERIE) + 0.2, -PI / 2 + 0.25);
    case "voisine":
      return c(-4.35, zPorte(VOISINE), PI / 2 - 0.3);
    case "k0":
    case "k1":
    case "k2": {
      const i = Number(id[1]);
      const z = 14.2 - i * 1.05 - 0.32 * T;
      return c(3.9 + (i % 2) * 0.9, z, PI, 0.32, z * 3.1 + i, T < e.s3 - 0.25); // rentrés chez eux avant que le narrateur n'arrive sur leur trottoir
    }
    case "o0":
    case "o1":
    case "o2": {
      // sortent de chez eux et ouvrent leur parapluie (« tout le monde marche sous un parapluie »)
      const i = Number(id[1]);
      const cote = i === 1 ? 1 : -1;
      const z0 = [-15.0, -14.3, -21.9][i];
      const t0 = e.ici + 0.15 + i * 0.55;
      const k = k01(T, t0, t0 + 0.9);
      const x = cote * mel(RUE.facade - 0.4, 4.2, k);
      const avance = Math.max(0, T - t0 - 1.0);
      // celui du trottoir de droite part vers le fond (il ne traverse pas la vieille dame ni le narrateur, scène 4)
      const sens = i === 1 ? -1 : 1;
      const z = z0 + sens * 0.95 * avance;
      return c(x, z, T < t0 + 0.9 ? -cote * PI / 2 : sens > 0 ? 0 : PI, avance > 0 ? 0.95 : k > 0 && k < 1 ? 0.8 : 0, z * 2.1 + (k < 1 ? k * 3 : 0), T > t0 - 0.05);
    }
    case "f0":
    case "f1": {
      // scène 3 : viennent en face sur le trottoir du narrateur, puis changent de trottoir en le voyant
      const i = Number(id[1]);
      const tc = e.gens + i * 0.35;
      const z = -7.5 - i * 1.6 + 1.0 * (T - tc);
      const k = k01(T, tc, tc + 1.7);
      const x = mel(4.3 - i * 0.2, -4.3 + i * 0.4, k);
      const vx = (mel(4.3, -4.3, k01(T + 0.05, tc, tc + 1.7)) - mel(4.3, -4.3, k01(T - 0.05, tc, tc + 1.7))) / 0.1;
      const ry = Math.atan2(vx, 1.0);
      return c(x, z, ry, 1.0, z * 2.1 + i, T > e.s3 - 0.3 && T < e.s5);
    }
    case "dame": {
      const za = -3.75;
      const t0 = e.s4 - 0.1;
      const z = T < t0 ? za - 1.0 * (t0 - T) : za;
      return c(4.15, z, 0, T < t0 ? 1.0 : 0, z * 2.1, T > e.s3 && T < e.s5 + 4);
    }
    default:
      return c(0, 0, 0, 0, 0, false);
  }
}

// ------------------------------------------------------------------ Le narrateur
/** Où est le narrateur (pieds, lacet, vitesse) ; `vis` = faux pendant les plans où il n'est pas là (souvenirs de la mère, intérieur). */
export function narrateur(d: DonneesN, T: number): Chemin {
  const e = E(d);
  const c = (x: number, z: number, ry: number, vit = 0, phase = 0, visible = true): Chemin => ({ p: [x, solY(x, z), z], ry, vit, phase, visible });
  if (T < e.s3 - 0.2) {
    const z = 19 - 1.0 * T;
    return c(0.7, z, PI, 1.0, z * 2.1);
  }
  if (T < e.s4) {
    const z = 7 - 0.95 * (T - e.s3);
    return c(4.25, z, PI, 0.95, z * 2.2);
  }
  if (T < e.suis) {
    const za = 7 - 0.95 * (e.s4 - e.s3);
    const z = mel(za, -1.65, k01(T, e.s4, e.s4 + 0.5));
    return c(4.25, z, PI, T < e.s4 + 0.5 ? 0.6 : 0, z * 2.2);
  }
  if (T < e.pont - 0.2) {
    const k = k01(T, e.suis, e.suis + 0.5);
    const z = -1.65 - 5.4 * Math.max(0, T - e.suis - 0.12) * (0.5 + 0.5 * k);
    return c(mel(4.25, 1.2, k01(T, e.suis, e.rues)), z, PI, 5.4 * k, z * 1.25);
  }
  if (T < e.colline - 0.2) {
    const z = -48.5 - 5.6 * (T - e.pont);
    return c(0.5, z, PI, 5.6, z * 1.25);
  }
  if (T < e.cours - 0.2) {
    const z = -73 - 5.2 * (T - e.colline);
    return c(-0.2, z, PI, 5.2, z * 1.25);
  }
  if (T < e.s6 - 0.2) {
    const z = -88 - 4.8 * (T - e.cours);
    return c(0.1, z, PI, 4.8, z * 1.25);
  }
  if (T < e.jardin - 0.2) {
    const k = k01(T, e.s6 - 0.2, e.s6 + 1.0);
    const z = mel(-101.6, -104.4, k);
    return c(0.3, z, PI, k < 1 ? 2.4 * (1 - k) : 0, z * 1.6);
  }
  if (T < e.s8 - 0.2) {
    const k = k01(T, e.jardin, e.s7 + 0.3);
    const z = mel(-104.4, -111.0, k);
    return c(mel(0.3, 0.5, k), z, PI, k > 0 && k < 1 ? 1.0 : 0, z * 2.2);
  }
  if (T < e.s9 - 0.2) return c(0.5, -111, PI, 0, 0, false);
  // scène 9 : devant la porte, puis l'étreinte (ils pivotent : de profil pour la caméra placée face à la maison)
  const kE = k01(T, e.finMaman + 0.05, e.finMaman + 0.6);
  return c(mel(0.12, -0.32, kE), mel(-118.75, -119.1, kE), PI - (PI / 2) * kE, 0, 0);
}

/** Mère : où elle est (lieu 0 = jardin / seuil, lieu 1 = intérieur). */
export function mere(d: DonneesN, T: number): Chemin & { lieu: number } {
  const e = E(d);
  if (T >= e.s9 - 0.2) {
    const k = k01(T, e.finMaman + 0.05, e.finMaman + 0.6);
    return { p: [mel(0.05, 0.46, k), PLATEAU, mel(-120.55, -119.1, k)], ry: -(PI / 2) * k, vit: 0, phase: 0, visible: T > e.ouvre - 0.1, lieu: 0 };
  }
  if (T >= e.ramasses - 0.2 && T < e.seches - 0.2) return { p: [-2.2, PLATEAU, -113.4], ry: 0.6, vit: 0, phase: 0, visible: true, lieu: 0 };
  if (T >= e.seches - 0.2 && T < e.ranges - 0.2) return { p: [-2.6, 0, 0.15], ry: 0, vit: 0, phase: 0, visible: true, lieu: 1 };
  if (T >= e.ranges - 0.2 && T < e.cru - 0.2) {
    // « rangés » : de la corde à linge jusqu'à l'étagère de gauche (quelques pas, dans le même plan)
    const k = lisse(k01(T, e.ranges - 0.2, e.ranges + 0.5));
    const vit = k > 0 && k < 1 ? 1 : 0;
    return { p: [mel(-2.6, -3.8, k), 0, mel(0.15, -0.75, k)], ry: mel(0, -PI / 2, k), vit, phase: (T - e.ranges) * 9, visible: true, lieu: 1 };
  }
  return { p: [3.75, 0, 0.75], ry: PI / 2, vit: 0, phase: 0, visible: T >= e.s8 - 0.2, lieu: 1 };
}

// ------------------------------------------------------------------ Poses et visages
function enMarche(ch: Chemin, T: number, g = 0, amp = 1): Pose {
  if (ch.vit < 0.05) return debout(T, g);
  const course = ch.vit > 2.5;
  return marche(ch.phase, course ? 1.7 : amp);
}
const avecBras = (p: Pose, bd?: Mb, bg?: Mb): Pose => ({ ...p, bd: bd ?? p.bd, bg: bg ?? p.bg });
const tete = (p: Pose, lacet: number, tangage: number, roulis = 0): Pose => ({ ...p, tete: [lacet, tangage, roulis] });

function narrAct(d: DonneesN, T: number): Act {
  const e = E(d);
  const ch = narrateur(d, T);
  let pose = enMarche(ch, T, 0.4);
  let face: Face = F("bas", "triste", "ferme", [0, 0.3]);
  let ouv: 0 | 1 | 2 = 0;
  let tient: Act["tient"];
  let mot: string | undefined;
  let capuche = T < e.dis - 0.2;
  if (T < e.s3) {
    face = F("bas", "triste", "ferme", [0, 0.4]);
    pose = tete(pose, 0, 0.12);
  } else if (T < e.gens) {
    const regardHaut = fen(T, e.s3 - 0.1, e.s3 + 0.3, e.depuis, e.depuis + 0.5);
    face = T < e.depuis ? F("normal", "inquiet", "ferme", [0, -1]) : F("bas", "triste", "ferme", [0.3, 0.2]);
    pose = tete(pose, 0, -0.45 * regardHaut + 0.1 * (1 - regardHaut));
  } else if (T < e.s4) {
    face = F("bas", "triste", "triste", [-0.5, 0.3]);
    pose = tete(pose, -0.25 * fen(T, e.gens + 0.2, e.gens + 0.6, e.passe, e.passe + 0.4), 0.15);
  } else if (T < e.s5) {
    const surpris = T < e.ailleurs;
    ouv = parle(d, T, 3, 18, 21);
    face = surpris ? F("grand", "haut", "o", [0, 0]) : F("normal", "inquiet", ouv ? "o" : "pince", [T < e.ou ? -0.8 : 0.8, -0.2]);
    pose = tete(debout(T, 1), T < e.ailleurs ? 0 : 0.35 * Math.sin((T - e.ailleurs) * 3.2), -0.05);
    if (T > e.ailleurs) pose = avecBras(pose, G.quoi(0.1), G.quoi(0.1));
  } else if (T < e.suis) {
    // il lève les yeux : la traînée
    const k = k01(T, e.leve - 0.1, e.leve + 0.4);
    face = T < e.etire ? F("haut", "haut", "o", [0, -1]) : F("grand", "haut", "o", [0.2, -1]);
    pose = tete(debout(T, 1), mel(0, 0.4, k01(T, e.toits, e.trainee)), -0.6 * k);
  } else if (T < e.s6 - 0.2) {
    face = T > e.cours - 0.2 ? F("plisse", "colere", "pince", [0, 0], ["rougeur"]) : F("normal", "colere", "pince", [0, -0.2]);
    pose = tete(pose, 0, T > e.cours - 0.2 ? -0.1 : 0.05);
  } else if (T < e.s7 - 0.2) {
    if (T < e.maman6 - 0.2) face = F("grand", "haut", "o", [0, -0.5]);
    else if (T < e.parleplus - 0.2) face = F("grand", "inquiet", "o", [0, 0], ["rougeur"]);
    else if (T < e.jardin - 0.2) face = F("bas", "triste", "triste", [0.4, 0.5], T > e.dispute ? ["larme"] : []);
    else face = F("normal", "triste", "triste", [0, -0.2]);
    pose = tete(pose, 0, T < e.parleplus ? -0.12 : 0.18);
  } else if (T < e.s8 - 0.2) {
    // il tend la main, attrape un papier, le déplie, lit
    const kM = k01(T, e.papiers - 0.4, e.papiers);
    const lit = T > e.pardon7 - 0.3;
    pose = avecBras(debout(T, 2), lit ? G.lire() : mixM(debout(T).bd, G.paume(), kM), lit ? G.lire(0.05) : undefined);
    pose = tete(pose, 0, lit ? 0.42 : mel(-0.35, 0.3, kM));
    face = T < e.papiers ? F("haut", "haut", "o", [0, -1]) : T < e.tous - 0.2 ? F("bas", "triste", "doux", [0, 0.6], ["larme"]) : F("bas", "triste", "triste", [0, 0.5], ["larmes", "rougeur"]);
    if (lit || kM > 0.9) {
      tient = "papier";
      mot = T < e.manques - 0.2 ? "PARDON" : T < e.reviens - 0.2 ? "TU ME MANQUES" : "JE REVIENS";
    }
  } else {
    // scène 9 : la porte, « pardon, maman », l'étreinte
    const kF = T < e.ouvre ? Math.abs(Math.sin((T - e.frappe) * 15)) * fen(T, e.frappe - 0.1, e.frappe, e.ouvre - 0.3, e.ouvre - 0.1) : 0;
    const kE = k01(T, e.finMaman + 0.1, e.finMaman + 0.7);
    ouv = parle(d, T, 8, 8, 9);
    pose = debout(T, 3);
    if (T < e.ouvre) pose = avecBras(pose, G.frappe(kF));
    pose = mixP(pose, { ...debout(T, 3), torse: 0.1, bg: G.enlace(), bd: G.enlace(0.05), tete: [-0.72, 0.08, 0.06] }, kE);
    if (T < e.ouvre) face = F("bas", "inquiet", "pince", [0, -0.3]);
    else if (T < e.pardon - 0.2) face = F("normal", "triste", "pince", [0, -0.1], ["larme"]);
    else if (T < e.finMaman + 0.1) face = F("normal", "triste", ouv ? "o" : "doux", [0, -0.1], ["larmes", "rougeur"]);
    else if (T < e.toi - 0.2) face = F("ferme", "doux", "sourire", [0, 0], ["larmes"]);
    else face = F("normal", "doux", "sourire", [0, 0], ["larme"]);
    if (T > e.abonne - 0.2) pose = mixP(pose, { ...debout(T, 3), bg: [-0.5, -0.35, -0.6], tete: [-0.6, -0.04, 0] }, k01(T, e.abonne - 0.2, e.abonne + 0.6));
  }
  return { id: "narr", role: "narr", v: 0, p: ch.p, ry: ch.ry, pose, face, ouv, capuche, tient, mot };
}

function mereAct(d: DonneesN, T: number): Act | null {
  const e = E(d);
  const m = mere(d, T);
  if (!m.visible) return null;
  let pose = debout(T, 5);
  let face: Face = F("bas", "doux", "doux", [0, 0.6], ["rides", "cils"]);
  let tient: Act["tient"];
  let mot: string | undefined;
  if (T >= e.s9 - 0.2) {
    const kE = k01(T, e.finMaman + 0.1, e.finMaman + 0.7);
    pose = mixP(debout(T, 5), { ...debout(T, 5), torse: 0.08, bg: G.enlace(0.08), bd: G.enlace(), tete: [0.72, 0.1, -0.06] }, kE);
    if (T < e.dis) face = F("grand", "haut", "o", [0, -0.1], ["rides", "cils"]);
    else if (T < e.pardon - 0.2) face = F("normal", "triste", "doux", [0, -0.1], ["rides", "cils", "larme"]);
    else if (T < e.finMaman + 0.1) face = F("normal", "triste", "doux", [0, -0.1], ["rides", "cils", "larmes"]);
    else if (T < e.abonne - 0.2) face = F("ferme", "doux", "sourire", [0, 0], ["rides", "cils", "larmes"]);
    else face = F("joie", "doux", "sourire", [0, 0], ["rides", "cils", "larme"]);
    if (T > e.abonne - 0.2) pose = mixP(pose, { ...debout(T, 5), bd: [-0.5, 0.35, -0.6], tete: [0.6, -0.04, 0] }, k01(T, e.abonne - 0.2, e.abonne + 0.6));
  } else if (T < e.seches - 0.2) {
    // souvenir : elle ramasse les papiers du jardin dans un panier
    const pli = 0.5 + 0.5 * Math.sin((T - e.ramasses) * 4.2);
    pose = { ...debout(T, 5), torse: 0.55 * pli, y: -0.1 * pli, bd: [-1.25 - 0.4 * pli, 0.05, -0.2], bg: [-0.7, -0.15, -1.3], tete: [0, 0.3, 0] };
    face = F("bas", "doux", "doux", [0, 0.7], ["rides", "cils"]);
    tient = "panier";
  } else if (T < e.ranges - 0.2) {
    // elle étend les papiers sur la corde, avec des pinces
    const k = 0.5 + 0.5 * Math.sin((T - e.seches) * 5);
    pose = { ...debout(T, 5), bd: [-2.55 - 0.15 * k, -0.1, -0.35], bg: [-2.3, -0.1, -0.5], tete: [0, -0.35, 0] };
    face = F("normal", "doux", "doux", [0, -0.8], ["rides", "cils"]);
    tient = "pince";
  } else if (T < e.cru - 0.2) {
    // elle va jusqu'à l'étagère, puis y range un bocal
    const k = k01(T, e.ranges + 0.45, e.ranges + 0.95);
    const marcheK = k01(T, e.ranges - 0.2, e.ranges + 0.5);
    const base = marcheK > 0 && marcheK < 1 ? { ...debout(T, 5), ...marche((T - e.ranges) * 9, 0.8) } : debout(T, 5);
    pose = { ...base, bd: [mel(-1.0, -1.85, k), -0.12, -0.6], bg: [mel(-1.0, -1.85, k), -0.12, -0.6], tete: [0, -0.15, 0] };
    face = F("normal", "doux", "doux", [0, -0.3], ["rides", "cils"]);
    tient = "bocal";
  } else {
    // à la fenêtre, elle déplie et lit un papier
    pose = { ...debout(T, 5), bd: G.lire(), bg: G.lire(0.05), tete: [0, 0.35, 0] };
    face = T < e.matin - 0.2 ? F("bas", "doux", "sourire", [0, 0.7], ["rides", "cils", "larme"]) : F("bas", "doux", "doux", [0, 0.7], ["rides", "cils"]);
    tient = "papier";
    mot = T < e.matin - 0.2 ? "TU ME MANQUES" : "JE REVIENS";
  }
  return { id: "mere", role: "mere", v: 0, p: m.p, ry: m.ry, pose, face, ouv: 0, tient, mot };
}

/** Réaction d'un habitant aux objets qui lui tombent dessus (petit tassement à chaque impact sur la tête). */
function habAct(d: DonneesN, h: Hab, T: number): Act | null {
  const e = E(d);
  const ch = chemin(d, h.id, T);
  if (!ch.visible) return null;
  let pose = enMarche(ch, T, h.v * 0.7);
  let face: Face = h.role === "enfant" ? F("normal", "inquiet", "pince", [0, -0.6], ["joues"]) : F("bas", "triste", "ferme", [0, 0.2]);
  let ouv: 0 | 1 | 2 = 0;
  let para: Act["para"] = h.para ? { c: h.para, ouvert: 1 } : null;
  if (para) pose = avecBras(pose, G.parapluie());
  if (h.role === "boulanger") {
    // le pain lui tombe sur la toque : il grimace à chaque « bonk »
    const k = bonk(d, h, T);
    pose = { ...debout(T, 1), y: -0.06 * k, bg: [0.1, 0.25, -0.4], bd: mixM(debout(T, 1).bd, [-2.5, 0.3, -1.2], k), tete: [0, 0.1 + 0.18 * k, 0.1 * k] };
    face = k > 0.25 ? F("ferme", "colere", "grimace", [0, 0], ["moustache"]) : F("bas", "triste", "triste", [0, -0.6], ["moustache"]);
  } else if (h.role === "voisine") {
    face = F("bas", "triste", "triste", [0.3, 0.5], ["cils"]);
    pose = tete(pose, 0.2, 0.2);
  } else if (h.role === "dame") {
    ouv = parle(d, T, 3, 6, 16);
    const kP = fen(T, e.ailleursD - 0.3, e.ailleursD, e.ou + 0.4, e.ou + 0.8);
    pose = avecBras(pose, G.parapluie(), mixM(debout(T).bg, [-2.4, 0.3, -0.2], kP));
    face = T < e.cite ? F("plisse", "plat", "pince", [0, -0.3], ["rides"]) : F(T < e.finCite ? "plisse" : "normal", "inquiet", "doux", [0, -0.3], ["rides"]);
    pose = tete(pose, 0, -0.2);
  } else if (h.id[0] === "f") {
    face = F("grand", "inquiet", "o", [0.8, -0.2]);
    pose = tete(pose, 0.6, 0);
  } else if (h.id[0] === "o") {
    const i = Number(h.id[1]);
    const t0 = e.ici + 0.15 + i * 0.55;
    para = { c: h.para!, ouvert: k01(T, t0 + 0.35, t0 + 0.6) };
  }
  return { id: h.id, role: h.role, v: h.v, p: ch.p, ry: ch.ry, ech: h.ech, pose, face, ouv, para };
}

/** Tous les personnages d'un lieu (0 extérieur, 1 intérieur). */
export function acteurs(d: DonneesN, T: number, lieu: number): Act[] {
  const e = E(d);
  const out: Act[] = [];
  const m = mere(d, T);
  if (lieu === 1) {
    const a = m.lieu === 1 ? mereAct(d, T) : null;
    if (a) out.push(a);
    return out;
  }
  const n = narrateur(d, T);
  if (n.visible) out.push(narrAct(d, T));
  if (m.lieu === 0) {
    const a = mereAct(d, T);
    if (a) out.push(a);
  }
  if (T < e.s5 + 4) for (const h of HABITANTS) {
    const a = habAct(d, h, T);
    if (a) out.push(a);
  }
  return out;
}
export const acteur = (d: DonneesN, T: number, lieu: number, id: string): Act | undefined => acteurs(d, T, lieu).find((a) => a.id === id);

// ------------------------------------------------------------------ Les nuages
/** Hauteur du nuage personnel au-dessus des pieds (centre). */
export const H_NUAGE = 5.3;
/** Nuage du narrateur : centre, taille (échelle 1 ≈ 7 u de large), part « traînée » (0..1). */
export function nuageNarr(d: DonneesN, T: number): { c: V3; s: number } {
  const e = E(d);
  const n = narrateur(d, T);
  // accroche : le nuage arrive par-dessus la caméra et entre dans le cadre (0 → 2,8 s)
  const kA = k01(T, 0.6, 2.9);
  const off: V3 = [mel(0.8, 0, kA), mel(5.5, 0, kA), mel(10, 0, kA)];
  const gonfle = 0.86 + 0.3 * k01(T, e.grossit - 0.05, e.grossit + 0.9) + 0.05 * Math.sin(T * 1.3) + 0.07 * Math.exp(-Math.max(0, T - e.grossit - 0.2) * 3) * Math.sin((T - e.grossit) * 14) * (T > e.grossit ? 1 : 0);
  const lag = Math.max(0, Math.min(1.2, n.vit * 0.25));
  return { c: [n.p[0] * 0.6 + off[0], n.p[1] + 7.2 + off[1] + 0.15 * Math.sin(T * 0.9), n.p[2] + lag + off[2]], s: gonfle };
}
/** Éclairs muets à l'intérieur du nuage noir : intensité 0..1 (quelques éclats brefs, plus fréquents quand il « grossit »). */
export function eclair(T: number, graine = 0): number {
  const k = Math.floor(T * 6);
  const a = alea(k * 3.7 + graine);
  if (a < 0.8) return 0;
  const u = T * 6 - k;
  return (1 - u) * (a > 0.93 ? 1 : 0.55);
}

// ------------------------------------------------------------------ La pluie d'objets (cinématique pure)
export type Chute = { kind: Objet; p: V3; r: V3; s: number; sol: boolean };
const GRAV = 7.5;
/**
 * Objets tombés d'un nuage entre `t0` et T : chacun apparaît sous le nuage (`centre(ts)`), tombe, rebondit sur la cible (parapluie ou tête : `cible(ts)`),
 * rebondit encore au sol, reste un instant puis rapetisse. `flotte` : papier qui descend en planant (pas de rebond).
 */
export function pluie(
  out: Chute[],
  o: { graine: number; kind: Objet; T: number; t0: number; t1?: number; centre: (t: number) => V3; rayon: number; debit: number; cible?: (t: number) => { c: V3; r: number; y: number } | null; flotte?: boolean; repos?: number; s?: number },
): void {
  const { T, debit } = o;
  const t1 = Math.min(T, o.t1 ?? T);
  const repos = o.repos ?? 1.4;
  const vieMax = o.flotte ? 14 : 4.5 + repos;
  const i0 = Math.max(Math.ceil((o.t0 - 1) * debit), Math.floor((T - vieMax) * debit));
  const i1 = Math.floor(t1 * debit);
  for (let i = i0; i <= i1; i++) {
    const ts = (i + 0.85 * alea(o.graine * 131 + i)) / debit;
    if (ts < o.t0 || ts > t1) continue;
    const a = T - ts;
    if (a < 0) continue;
    const c = o.centre(ts);
    const ang = alea(o.graine * 17 + i * 3.1) * 2 * PI;
    const rad = Math.sqrt(alea(o.graine * 29 + i * 1.7)) * o.rayon;
    const p0: V3 = [c[0] + Math.cos(ang) * rad, c[1] - 0.5, c[2] + Math.sin(ang) * rad];
    const s = (o.s ?? 1) * (0.85 + 0.3 * alea(i * 7.7 + o.graine));
    const spin: V3 = [(alea(i * 2.3) - 0.5) * 9, (alea(i * 4.1) - 0.5) * 9, (alea(i * 6.7) - 0.5) * 9];
    if (o.flotte) {
      const v = 1.15 + 0.45 * alea(i * 3.3 + o.graine);
      const sway = 0.4 + 0.3 * alea(i * 5.1);
      const ph = alea(i * 9.1) * 6.28;
      const gy = solY(p0[0], p0[2]) + 0.03;
      const tg = (p0[1] - gy) / v;
      if (a < tg) {
        out.push({ kind: o.kind, p: [p0[0] + sway * Math.sin(a * 2.2 + ph), p0[1] - v * a, p0[2] + sway * 0.6 * Math.cos(a * 1.7 + ph)], r: [0.6 * Math.sin(a * 2.2 + ph), a * spin[1] * 0.3, 0.5 * Math.cos(a * 2.6 + ph)], s, sol: false });
      } else {
        const pr: V3 = [p0[0] + sway * Math.sin(tg * 2.2 + ph), gy, p0[2] + sway * 0.6 * Math.cos(tg * 1.7 + ph)];
        const fin = a - tg;
        if (fin > repos + 0.5) continue;
        out.push({ kind: o.kind, p: pr, r: [0, ph, 0], s: s * (1 - k01(fin, repos, repos + 0.5)), sol: true });
      }
      continue;
    }
    const cb = o.cible?.(ts + 0.5) ?? null;
    let dx = 0;
    let dz = 0;
    let yHit = -1e9;
    if (cb) {
      const hx = p0[0] - cb.c[0];
      const hz = p0[2] - cb.c[2];
      const hd = Math.hypot(hx, hz);
      if (hd < cb.r) {
        yHit = cb.y;
        if (hd > 0.05) {
          dx = hx / hd;
          dz = hz / hd;
        } else {
          dx = Math.cos(ang);
          dz = Math.sin(ang);
        }
      }
    }
    const gy0 = solY(p0[0], p0[2]);
    if (yHit > gy0) {
      const th = Math.sqrt((2 * Math.max(0, p0[1] - yHit)) / GRAV);
      if (a < th) {
        out.push({ kind: o.kind, p: [p0[0], p0[1] - 0.5 * GRAV * a * a, p0[2]], r: [a * spin[0], a * spin[1], a * spin[2]], s, sol: false });
        continue;
      }
      const vh = 1.3 + 0.9 * alea(i * 8.3);
      const vy = 1.4 + 0.8 * alea(i * 9.7);
      const b = a - th;
      const gy = solY(p0[0] + dx * vh * 0.9, p0[2] + dz * vh * 0.9) + 0.04;
      const tb = (vy + Math.sqrt(vy * vy + 2 * GRAV * Math.max(0, yHit - gy))) / GRAV;
      if (b < tb) {
        out.push({ kind: o.kind, p: [p0[0] + dx * vh * b, yHit + vy * b - 0.5 * GRAV * b * b, p0[2] + dz * vh * b], r: [a * spin[0], a * spin[1], a * spin[2]], s, sol: false });
        continue;
      }
      const fin = b - tb;
      if (fin > repos + 0.45) continue;
      const glisse = 0.35 * (1 - Math.exp(-fin * 5));
      out.push({ kind: o.kind, p: [p0[0] + dx * (vh * tb + glisse), gy, p0[2] + dz * (vh * tb + glisse)], r: [0, spin[1], 0], s: s * (1 - k01(fin, repos, repos + 0.45)), sol: true });
      continue;
    }
    // chute directe au sol : un petit rebond
    const gy = gy0 + 0.04;
    const tg = Math.sqrt((2 * Math.max(0, p0[1] - gy)) / GRAV);
    if (a < tg) {
      out.push({ kind: o.kind, p: [p0[0], p0[1] - 0.5 * GRAV * a * a, p0[2]], r: [a * spin[0], a * spin[1], a * spin[2]], s, sol: false });
      continue;
    }
    const b = a - tg;
    const hop = b < 0.36 ? 0.18 * Math.sin((b / 0.36) * PI) : 0;
    if (b > repos + 0.45) continue;
    out.push({ kind: o.kind, p: [p0[0] + Math.cos(ang) * 0.3 * Math.min(1, b * 3), gy + hop, p0[2] + Math.sin(ang) * 0.3 * Math.min(1, b * 3)], r: [0, spin[1], 0], s: s * (1 - k01(b, repos, repos + 0.45)), sol: b >= 0.36 });
  }
}
/** Le boulanger tressaille à chaque pain qui rebondit sur sa toque (0..1). */
export function bonk(d: DonneesN, h: Hab, T: number): number {
  const debit = h.debit ?? 3;
  let k = 0;
  for (let i = Math.floor((T - 2) * debit); i <= Math.floor(T * debit); i++) {
    const ts = (i + 0.85 * alea(graineDe(h) * 131 + i)) / debit;
    const rad = Math.sqrt(alea(graineDe(h) * 29 + i * 1.7)) * 0.7;
    if (rad > 0.5) continue;
    const th = Math.sqrt((2 * (H_NUAGE - 0.5 - 3.25)) / GRAV);
    const dt = T - (ts + th);
    if (dt >= 0 && dt < 0.5) k = Math.max(k, Math.exp(-dt / 0.12));
  }
  return k;
}
export const graineDe = (h: Hab) => HABITANTS.indexOf(h) + 3;
/** Débit (objets / s) du nuage d'un habitant. */
export const debitDe = (h: Hab) => h.debit ?? 2.4;

// ------------------------------------------------------------------ Papiers du jardin (scènes 6 à 9)
/** Pluie de papiers au-dessus du jardin : active de la scène 5 (traînée arrivée) jusqu'à l'éclat (scène 9). */
export function pluiePapiers(d: DonneesN, T: number, out: Chute[]): void {
  const e = E(d);
  pluie(out, { graine: 77, kind: "papier", T, t0: e.s5 - 10, t1: e.eclate, centre: () => [0, PLATEAU + 7.4, (JARDIN.z0 + JARDIN.z1) / 2 - 0.5], rayon: 6.2, debit: 9, flotte: true, repos: 7, s: 1 });
}
export { TABLE, MAISON, MAISONS, TROT, borne, lisse };
