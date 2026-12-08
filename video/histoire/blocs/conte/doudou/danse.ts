/**
 * « Allo doudou » — la danse, entièrement PROGRAMMÉE (aucune vidéo, aucune musique de chanson, chorégraphie originale et générique).
 * Un temps = 0,5 s (le tempo de la danse est le sien : il n'y a pas de chanson). Cinq mouvements, dans cet ordre :
 *   1. « hanche » : déhanchement rythmé gauche / droite (une période = 2 temps) ;
 *   2. « pas »    : petits pas latéraux, un pas par temps (2 pas d'un côté, puis 2 pas de l'autre) ;
 *   3. « bras »   : bras alternés, un bras levé / un bras bas, qui change à chaque temps ;
 *   4. « appel »  : le geste « téléphone » : une main en cornet à l'oreille, la tête inclinée, l'autre main qui fait signe ;
 *   5. « final »  : accroupi, saut avec demi-tour, pose tenue (« pointe » vers lui, « ouvre » : bras grands ouverts).
 * La fonction est une fonction PURE du temps : `etatDanse(T, partition, i)` donne la pose des articulations (rotations des bras, avant-bras, jambes, buste, tête),
 * le déplacement latéral, le saut et le demi-tour d'un danseur. Le mouvement est SYNCHRONE pour tout le groupe ; chaque habitant n'a qu'un léger décalage de
 * phase (≤ 0,06 s) et une amplitude un peu différente. Les mouvements démarrent sur les MOTS du récit (partition construite à partir des instants des mots).
 * Conventions de l'avatar (voir avatar.tsx) : bras x < 0 = vers l'avant, z > 0 = vers l'extérieur, pli < 0 = coude plié vers l'avant ;
 * jambe x < 0 = cuisse vers l'avant, pli > 0 = genou plié ; « gauche » = +x local (côté du bras G).
 */
import { melPose, type Membre, type Pose } from "../../avatar";
import { borne } from "../../maths";

export const TEMPS = 0.5;
export type Mv = "attente" | "hanche" | "pas" | "bras" | "appel" | "final";
export type Fin = "pointe" | "ouvre";
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const sm = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const TAU = Math.PI * 2;

/** Une pose de danse complète : articulations + écarts du corps entier (lateral, hauteur de saut, demi-tour). */
export type Etat = { pose: Pose; /** décalage latéral (repère du danseur, +x = côté gauche) */ dx: number; /** hauteur du saut */ dy: number; /** lacet ajouté (rad) */ ry: number };
const poseVide = (): Pose => ({ y: 0, torse: 0, tete: [0, 0], roulis: 0, roulisTete: 0, brasG: mb(), brasD: mb(), jambeG: mb(), jambeD: mb() });

/** Mélange de deux états (tous les champs, y compris roulis et inclinaison de la tête). */
export function melEtat(a: Etat, b: Etat, k: number): Etat {
  const p = melPose(a.pose, b.pose, k);
  p.roulis = (a.pose.roulis ?? 0) + ((b.pose.roulis ?? 0) - (a.pose.roulis ?? 0)) * k;
  p.roulisTete = (a.pose.roulisTete ?? 0) + ((b.pose.roulisTete ?? 0) - (a.pose.roulisTete ?? 0)) * k;
  return { pose: p, dx: a.dx + (b.dx - a.dx) * k, dy: a.dy + (b.dy - a.dy) * k, ry: a.ry + (b.ry - a.ry) * k };
}

export type Reglage = {
  /** amplitude (1 = normale) */
  amp: number;
  /** main à l'oreille : +1 = main gauche (+x), -1 = main droite */
  cote: 1 | -1;
  /** décalage de phase propre au danseur (s) */
  lag: number;
  /** -1 après un nombre impair de demi-tours (le danseur est retourné : sa gauche est devenue la droite du groupe) */
  flip: 1 | -1;
};

// ------------------------------------------------------------------ Les cinq mouvements (u = secondes depuis le début du mouvement)
function attente(u: number, r: Reglage): Etat {
  const re = Math.sin(u * 2.4 + r.lag * 40) * 0.02;
  return {
    pose: { ...poseVide(), y: -0.02, tete: [0, 0], brasG: mb(-0.15 + re, 0.22, -0.45), brasD: mb(-0.15 - re, 0.22, -0.45), jambeG: mb(0, 0.1, 0.04), jambeD: mb(0, 0.1, 0.04) },
    dx: 0, dy: 0, ry: 0,
  };
}

/** 1. Déhanchement : le buste bascule d'un côté puis de l'autre autour du bassin, les genoux plient en alternance, les avant-bras balancent. */
function hanche(u: number, r: Reglage): Etat {
  const s = Math.sin((TAU * u) / (2 * TEMPS)); // une période = 2 temps
  const a = r.amp;
  const g = Math.max(0, s);
  const d = Math.max(0, -s);
  return {
    pose: {
      y: -0.05 * a + 0.035 * a * Math.cos(TAU * u / TEMPS * 1),
      torse: 0.04,
      roulis: 0.2 * a * s,
      roulisTete: -0.12 * a * s,
      tete: [0.16 * a * s, -0.02],
      brasG: mb(-0.55 + 0.4 * a * s, 0.34, -0.95),
      brasD: mb(-0.55 - 0.4 * a * s, 0.34, -0.95),
      jambeG: mb(-0.05 - 0.1 * g, 0.12 + 0.16 * g, 0.1 + 0.5 * g),
      jambeD: mb(-0.05 - 0.1 * d, 0.12 + 0.16 * d, 0.1 + 0.5 * d),
    },
    dx: 0.05 * a * s, dy: 0, ry: 0,
  };
}

/** 2. Pas latéraux : un pas par temps ; `dir` = +1 vers la gauche du danseur (+x), -1 vers la droite. Le déplacement total d'un pas est PAS_L. */
export const PAS_L = 0.6;
function pas(u: number, r: Reglage, dir: 1 | -1, n: number): Etat {
  const b = Math.min(n - 1, Math.floor(u / TEMPS));
  const f = u >= n * TEMPS ? 1 : (u - b * TEMPS) / TEMPS;
  const e = sm(f * 1.15);
  const fait = b + e;
  const bump = Math.sin(Math.PI * borne(f));
  const lead = dir * r.flip === 1 ? "G" : "D";
  const sw = 0.62 * bump;
  const a = r.amp;
  return {
    pose: {
      y: -0.05 * a - 0.02 * bump,
      torse: 0.06,
      roulis: 0.1 * a * dir * Math.sin(Math.PI * borne(f)) * (b % 2 ? -1 : 1) * 0.6 + 0.04 * dir,
      roulisTete: 0.05 * dir * bump,
      tete: [-0.1 * dir, 0],
      // les bras glissent dans le sens du pas : le bras qui mène s'écarte, l'autre traverse devant le torse
      brasG: mb(-0.55, dir * r.flip === 1 ? 0.35 + 0.55 * bump : -0.15 - 0.4 * bump, -0.7),
      brasD: mb(-0.55, dir * r.flip === -1 ? 0.35 + 0.55 * bump : -0.15 - 0.4 * bump, -0.7),
      jambeG: mb(-0.06, lead === "G" ? 0.12 + sw : 0.12 + sw * 0.35, 0.18 + 0.3 * bump),
      jambeD: mb(-0.06, lead === "D" ? 0.12 + sw : 0.12 + sw * 0.35, 0.18 + 0.3 * bump),
    },
    dx: dir * PAS_L * fait * r.amp, dy: 0.04 * bump, ry: 0,
  };
}

/** 3. Bras alternés : un bras en haut (diagonale), l'autre bas, qui s'inversent à chaque temps ; les genoux plient sur chaque temps. */
function bras(u: number, r: Reglage): Etat {
  const b = Math.floor(u / TEMPS);
  const f = (u - b * TEMPS) / TEMPS;
  const k = sm(f / 0.45);
  const droit = b % 2 === 0; // à ce temps, le bras droit monte
  const monte = (kk: number): Membre => mb(-0.45 - 2.4 * kk, 0.15 + 0.45 * kk, -0.12 * (1 - kk) - 0.35 * (1 - kk));
  const bas = (kk: number): Membre => mb(-2.85 + 2.4 * kk, 0.6 - 0.45 * kk, -0.12);
  const D = droit ? monte(k) : bas(k);
  const G = droit ? bas(k) : monte(k);
  const sgn = droit ? -1 : 1;
  const flex = 0.5 + 0.5 * Math.cos(TAU * f);
  return {
    pose: {
      y: -0.06 * r.amp - 0.04 * flex,
      torse: -0.05,
      roulis: 0.1 * r.amp * sgn * sm(f / 0.5) * -1,
      roulisTete: 0.06 * sgn,
      tete: [0.12 * sgn, -0.12],
      brasG: G,
      brasD: D,
      jambeG: mb(-0.06, 0.16, 0.15 + 0.4 * flex),
      jambeD: mb(-0.06, 0.16, 0.15 + 0.4 * flex),
    },
    dx: 0, dy: 0, ry: 0,
  };
}

/** 4. Appel : main en cornet à l'oreille (réglage : gauche ou droite), tête inclinée vers elle, l'autre main fait un petit signe ; petit rebond sur chaque temps. */
function appel(u: number, r: Reglage): Etat {
  const montee = sm(u / 0.22);
  const bond = Math.cos(TAU * u / TEMPS) * 0.5 + 0.5;
  const sig = Math.sin(TAU * u / 1.0);
  const oreille = mb(-1.9, -0.45, -1.9);
  const repos = mb(-0.15, 0.22, -0.45);
  const lerpM = (a: Membre, b: Membre, k: number): Membre => mb(a.x + (b.x - a.x) * k, (a.z ?? 0) + ((b.z ?? 0) - (a.z ?? 0)) * k, (a.pli ?? 0) + ((b.pli ?? 0) - (a.pli ?? 0)) * k);
  const A = lerpM(repos, oreille, montee);
  const signe = lerpM(repos, mb(-1.15 + 0.12 * sig, 0.7, -0.6 + 0.55 * sig), montee);
  const c = r.cote;
  return {
    pose: {
      y: -0.045 - 0.03 * bond * r.amp,
      torse: 0.03,
      roulis: 0.06 * r.amp * Math.sin(TAU * u / (2 * TEMPS)),
      roulisTete: -0.2 * c * montee,
      tete: [0.16 * c * montee, 0.06 * montee + 0.03 * Math.sin(TAU * u / TEMPS)],
      brasG: c === 1 ? A : signe,
      brasD: c === -1 ? A : signe,
      jambeG: mb(-0.05, 0.14, 0.1 + 0.28 * bond),
      jambeD: mb(-0.05, 0.14, 0.1 + 0.28 * bond),
    },
    dx: 0, dy: 0, ry: 0,
  };
}

/** 5. Final (1 s = 2 temps) : accroupi (temps 1), saut avec demi-tour (temps 2), pose tenue. `fin` : « pointe » (un bras tendu vers lui, l'autre main à l'oreille) ou « ouvre » (bras grands ouverts). */
export const DEMI_TOUR = Math.PI;
function final(u: number, r: Reglage, fin: Fin): Etat {
  const crouch = sm(u / 0.34) * (1 - sm((u - 0.38) / 0.1));
  const sautK = borne((u - 0.38) / 0.46);
  const air = Math.sin(Math.PI * sautK);
  const tour = sm((u - 0.36) / 0.5);
  const pose0 = u >= 0.84 ? sm((u - 0.84) / 0.12) : 0;
  const pointe: Pose = { ...poseVide(), y: -0.04, torse: -0.05, tete: [0, -0.05], roulisTete: -0.15 * r.cote, brasG: r.cote === 1 ? mb(-1.9, -0.45, -1.9) : mb(-1.55, 0.04, -0.04), brasD: r.cote === -1 ? mb(-1.9, -0.45, -1.9) : mb(-1.55, 0.04, -0.04), jambeG: mb(-0.1, 0.34, 0.1), jambeD: mb(0.12, 0.1, 0.1) };
  const ouvre: Pose = { ...poseVide(), y: 0.0, torse: -0.12, tete: [0, -0.3], roulisTete: 0, brasG: mb(-2.55, 1.0, 0), brasD: mb(-2.55, 1.0, 0), jambeG: mb(-0.05, 0.3, 0.05), jambeD: mb(-0.05, 0.3, 0.05) };
  const fixe = fin === "pointe" ? pointe : ouvre;
  const prepa: Pose = { ...poseVide(), y: -0.34 * crouch, torse: 0.28 * crouch, tete: [0, 0.12 * crouch], brasG: mb(0.35 * crouch, 0.5 * crouch, -0.1), brasD: mb(0.35 * crouch, 0.5 * crouch, -0.1), jambeG: mb(-0.95 * crouch, 0.2, 1.7 * crouch), jambeD: mb(-0.95 * crouch, 0.2, 1.7 * crouch) };
  const vol: Pose = { ...poseVide(), y: 0.1, torse: -0.1, tete: [0, -0.25], brasG: mb(-2.5, 0.6, -0.1), brasD: mb(-2.5, 0.6, -0.1), jambeG: mb(-0.55, 0.3, 1.1), jambeD: mb(-0.25, 0.2, 0.7) };
  let p = melPose(prepa, vol, sm((u - 0.34) / 0.14));
  p = melPose(p, fixe, pose0);
  // à l'atterrissage : léger amorti
  const amorti = sm((u - 0.82) / 0.05) * (1 - sm((u - 0.88) / 0.1));
  p.y = (p.y ?? 0) - 0.12 * amorti;
  p.roulis = 0;
  p.roulisTete = (fixe.roulisTete ?? 0) * pose0;
  return { pose: p, dx: 0, dy: 0.95 * air, ry: DEMI_TOUR * tour };
}

// ------------------------------------------------------------------ Partition : qui fait quoi, quand
export type Cle = { t: number; mv: Mv; /** sens des pas (1 = gauche) */ dir: 1 | -1; /** nombre de pas */ n: number; /** décalage latéral au début du mouvement (en unités de pas) */ off0: number; fin?: Fin };
export type Partition = { t0: number; t1: number; cles: Cle[] };

/** Construit une partition : [instant, mouvement, options]. Le décalage latéral est cumulé pour que les pas s'enchaînent sans saut. */
export function partition(t0: number, t1: number, liste: Array<[number, Mv, { dir?: 1 | -1; n?: number; fin?: Fin }?]>): Partition {
  const cles: Cle[] = [];
  let off = 0;
  for (const [t, mv, o] of liste) {
    const dir = o?.dir ?? 1;
    const n = o?.n ?? 2;
    cles.push({ t, mv, dir, n, off0: off, fin: o?.fin });
    if (mv === "pas") off += dir * n;
  }
  return { t0, t1, cles };
}

/** Une boucle libre de 8 s (hanche, pas, bras, appel : 4 temps chacun) à partir de `t`, jusqu'à `fin` : les pas reviennent à leur point de départ. */
export function boucle(t: number, fin: number, premier: Mv = "hanche"): Array<[number, Mv, { dir?: 1 | -1; n?: number }?]> {
  const ordre: Array<[Mv, { dir?: 1 | -1; n?: number }?]> = [["hanche"], ["pas", { dir: 1, n: 2 }], ["pas", { dir: -1, n: 2 }], ["bras"], ["appel"]];
  const out: Array<[number, Mv, { dir?: 1 | -1; n?: number }?]> = [];
  const dureeDe = (m: Mv, o?: { n?: number }) => (m === "pas" ? (o?.n ?? 2) * TEMPS : m === "appel" ? 4 * TEMPS : 4 * TEMPS);
  let i = ordre.findIndex((x) => x[0] === premier);
  let tt = t;
  while (tt < fin - 0.3) {
    const [m, o] = ordre[i % ordre.length];
    out.push([tt, m, o]);
    tt += dureeDe(m, o);
    i++;
  }
  return out;
}

const ATT: Etat = attente(0, { amp: 1, cote: 1, lag: 0, flip: 1 });
function mouvement(c: Cle, u: number, r: Reglage): Etat {
  switch (c.mv) {
    case "hanche": return hanche(u, r);
    case "pas": return pas(u, r, c.dir, c.n);
    case "bras": return bras(u, r);
    case "appel": return appel(u, r);
    case "final": return final(u, r, c.fin ?? "pointe");
    default: return attente(u, r);
  }
}
/** Décalage latéral (en mètres) cumulé au début d'un mouvement, pour garder la continuité d'un pas à l'autre. */
const dxBase = (c: Cle, r: Reglage) => c.off0 * PAS_L * r.amp;
/** Nombre de demi-tours déjà faits avant le mouvement `idx`. */
const toursAvant = (p: Partition, idx: number) => p.cles.slice(0, Math.max(0, idx)).filter((c) => c.mv === "final").length;

/** Dans une partition ? */
export const dansePartition = (T: number, p: Partition) => T >= p.t0 && T < p.t1;

/**
 * État du danseur à l'instant T (dans la partition `p`) : mouvement courant, fondu de 0,15 s depuis le mouvement précédent.
 * Le décalage latéral `dx` est exprimé dans le repère de départ du danseur (avant ses demi-tours) ; `ry` cumule les demi-tours faits.
 */
export function etatDanse(T: number, p: Partition, r0: Omit<Reglage, "flip">): Etat {
  const tt = T - r0.lag;
  let k = -1;
  for (let i = 0; i < p.cles.length; i++) if (tt >= p.cles[i].t) k = i;
  if (k < 0) return ATT;
  const c = p.cles[k];
  const R = (idx: number): Reglage => ({ ...r0, flip: toursAvant(p, idx) % 2 ? -1 : 1 });
  const u = tt - c.t;
  const r = R(k);
  const cur = mouvement(c, u, r);
  const e: Etat = { ...cur, dx: cur.dx + dxBase(c, r), ry: cur.ry + toursAvant(p, k) * DEMI_TOUR };
  if (u < 0.15 && k > 0) {
    const prec = p.cles[k - 1];
    const rp = R(k - 1);
    const x = mouvement(prec, tt - prec.t, rp);
    const pe: Etat = { ...x, dx: x.dx + dxBase(prec, rp), ry: x.ry + toursAvant(p, k - 1) * DEMI_TOUR };
    return melEtat(pe, e, sm(u / 0.15));
  }
  if (u < 0.15 && k === 0) return melEtat(ATT, e, sm(u / 0.15));
  return e;
}
