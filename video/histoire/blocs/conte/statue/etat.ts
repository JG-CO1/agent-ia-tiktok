/**
 * « Règle n°3 » — la progression de la statue, instant par instant, calée sur les mots (voir histoire.ts pour les événements) :
 *   1 un doigt se referme (poussière) ; 2 la tête s'incline vers le garçon ; 3 les lèvres de pierre bougent, elle répète ses phrases ;
 *   4 elle parle avec une lueur dorée dans la poitrine ; 5 elle s'agenouille, pose la main sur la tête du garçon ; 6 elle ouvre les bras, l'étreint ;
 *   puis, assise près de lui, sa main de pierre sur son épaule.
 * Chaque étape reste discrète au début puis devient nette. Les cibles des mains (tête, dos, épaule du garçon) viennent de l'acteur dessiné.
 */
import * as THREE from "three";
import type { V3 } from "../../geo";
import type { Acteur } from "../../ville/foule";
import { HANCHE } from "../../avatar";
import { entre, lisse, mel, mel3 } from "../../maths";
import { type BrasEtat, type EtatStatue, epauleStatue, leanPour, matBuste, versStatue, PIVOT_TETE } from "./rig";

type Ev = Record<string, number>;
export type Parole = { t0: number; t1: number; amp: number; syl?: number };

export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const m3 = (a: V3, b: V3, k: number): V3 => mel3(a, b, k);

// ------------------------------------------------------------------ Cibles : le garçon vu par la statue
export type Cibles = {
  /** dessus du bonnet (monde) */
  tete: V3;
  /** centre de la tête (monde) */
  regard: V3;
  /** dos du garçon, côté gauche (x > 0) et droit de la statue (monde) */
  dosG: V3;
  dosD: V3;
  /** épaule du garçon du côté de la main gauche de la statue (monde) */
  epaule: V3;
  /** direction (monde) des doigts de la main posée : depuis la statue vers l'arrière du garçon */
  dirMain: V3;
};
export function ciblesDe(a: Acteur): Cibles {
  const e = a.echelle;
  const sy = a.pose.y ?? 0;
  const y0 = a.p[1] + e * (HANCHE + sy);
  const f: V3 = [Math.sin(a.ry), 0, Math.cos(a.ry)]; // devant lui
  const g: V3 = [Math.cos(a.ry), 0, -Math.sin(a.ry)]; // sa gauche (monde)
  const haut = y0 + e * (1.0 + 0.8 + 0.3); // dessus du bonnet
  const sg: V3 = g[0] >= 0 ? g : [-g[0], 0, -g[2]]; // côté +x (main gauche de la statue)
  return {
    // poignet : au-dessus du bonnet, côté statue (devant lui), la paume couvre la tête
    tete: [a.p[0] + f[0] * 0.55 * e, haut + 0.12 * e, a.p[2] + f[2] * 0.55 * e],
    regard: [a.p[0] + f[0] * 0.15 * e, y0 + e * (1.0 + 0.4), a.p[2] + f[2] * 0.15 * e],
    dosG: [a.p[0] + sg[0] * 0.85 * e - f[0] * 0.35 * e, y0 + e * 0.7, a.p[2] + sg[2] * 0.85 * e - f[2] * 0.35 * e],
    dosD: [a.p[0] - sg[0] * 0.85 * e - f[0] * 0.35 * e, y0 + e * 0.7, a.p[2] - sg[2] * 0.85 * e - f[2] * 0.35 * e],
    epaule: [a.p[0] - f[0] * 0.2 * e + sg[0] * 0.35 * e, y0 + e * 1.1, a.p[2] - f[2] * 0.2 * e + sg[2] * 0.35 * e],
    dirMain: [-f[0], -0.15, -f[2]],
  };
}

// ------------------------------------------------------------------ Bouche
/** Ouverture 0..5 à l'instant T : chaque mot dit est une suite de syllabes (ouvertures successives). */
export function ouverture(T: number, paroles: Parole[]): number {
  for (const p of paroles) {
    if (T < p.t0 - 0.03 || T > p.t1 + 0.12) continue;
    const u = (T - p.t0) / Math.max(0.12, p.t1 - p.t0);
    const syl = p.syl ?? Math.max(1, Math.round((p.t1 - p.t0) / 0.17));
    const osc = Math.abs(Math.sin(Math.PI * syl * Math.min(1, Math.max(0, u)) + 0.35));
    const env = Math.min(1, Math.max(0, (T - p.t0 + 0.03) / 0.06)) * Math.min(1, Math.max(0, (p.t1 + 0.12 - T) / 0.1));
    return Math.min(5, p.amp * (0.3 + 0.7 * osc) * env * 5);
  }
  return 0;
}

// ------------------------------------------------------------------ Lueur
/** Lueur dorée de la poitrine à l'instant T (0..1) : naît quand elle parle avec la voix de maman, reste douce ensuite. */
export function lueurDe(T: number, ev: Ev): number {
  const seg = (a: number, b: number, c: number, d: number, pic = 1) => pic * k01(T, a, b) * (1 - k01(T, c, d));
  let l = 0;
  l = Math.max(l, seg(ev.g1A - 0.6, ev.g1A + 0.3, ev.g1B, ev.g1B + 1.4, 0.95)); // « Mange ta soupe, mon grand »
  l = Math.max(l, seg(ev.g2A - 0.5, ev.g2A + 0.3, ev.g2B, ev.g2B + 1.0, 1)); // le message
  l = Math.max(l, seg(ev.g2B + 0.4, ev.g2B + 1.0, ev.embA - 0.2, ev.embA + 0.5, 0.55)); // elle raconte l'année
  l = Math.max(l, seg(ev.embA - 0.2, ev.embA + 0.7, ev.s10 + 99, ev.s10 + 100, 0.85)); // l'étreinte, puis calme
  l = Math.max(l, 0.38 * k01(T, ev.s10, ev.s10 + 1.4));
  l = Math.max(l, seg(ev.repond - 0.2, ev.repond + 0.3, ev.repond + 1.3, ev.repond + 2.1, 0.85));
  // un battement de cœur de pierre dans la poitrine après « tais-toi » (elle apprend)
  l = Math.max(l, 0.18 * seg(ev.bougeA, ev.bougeA + 0.6, ev.bougeA + 2.0, ev.bougeA + 3.0, 1));
  return l * (0.94 + 0.06 * Math.sin(T * 5.1));
}

// ------------------------------------------------------------------ État de la statue
const POLE_G: V3 = [0.55, -1, -0.35];
const POLE_D: V3 = [-0.55, -1, -0.35];
const OUV_G: V3 = [2.7, 1.5, 2.0];
const OUV_D: V3 = [-2.7, 1.5, 2.0];
const DOIGTS_REPOS: BrasEtat["doigts"] = [0.18, 0.22, 0.26, 0.3, 0.36];

function mixBras(a: BrasEtat, b: BrasEtat, k: number): BrasEtat {
  return {
    cible: m3(a.cible, b.cible, k),
    pole: m3(a.pole, b.pole, k),
    roll: mel(a.roll, b.roll, k),
    dir: a.dir && b.dir ? m3(a.dir, b.dir, k) : k > 0.5 ? b.dir : a.dir,
    norm: a.norm && b.norm ? m3(a.norm, b.norm, k) : k > 0.5 ? b.norm : a.norm,
    doigts: a.doigts.map((x, i) => mel(x, b.doigts[i], k)) as BrasEtat["doigts"],
  };
}
const bras = (cible: V3, pole: V3, roll: number, doigts: BrasEtat["doigts"] = DOIGTS_REPOS, dir?: V3, norm?: V3): BrasEtat => ({ cible, pole, roll, doigts, dir, norm });

/** Direction monde → repère buste. */
function dirBuste(genou: number, lean: number, v: V3): V3 {
  const q = new THREE.Vector3(...v).applyMatrix4(new THREE.Matrix4().extractRotation(matBuste(genou, lean)).invert()).normalize();
  return [q.x, q.y, q.z];
}
/** Cible monde → repère buste (pour un buste donné). */
function enBuste(genou: number, lean: number, p: V3): V3 {
  const q = versStatue(p).applyMatrix4(matBuste(genou, lean).invert());
  return [q.x, q.y, q.z];
}

export function etatStatue(T: number, ev: Ev, paroles: Parole[], c: Cibles): EtatStatue {
  // ---------------- agenouillée (avec effort : à-coups)
  const u = entre(T, ev.agenA, ev.agenB);
  const genou = T < ev.agenA ? 0 : Math.min(1, lisse(u) + 0.035 * Math.sin(u * 17) * Math.sin(u * Math.PI));
  const kneelInst = genou > 0.01 ? 1 : 0;

  // ---------------- progression de vie : discrète au début, nette ensuite
  const vie = k01(T, ev.doigtA - 3, ev.g1A);
  const resp = Math.sin(T * 0.9);

  // ---------------- mains : repères locaux (buste)
  const posOuv = (cote: 1 | -1, ouvre: number): BrasEtat => bras([cote * mel(3.7, 4.1, ouvre), mel(1.7, 2.1, ouvre) + resp * 0.03 * vie, mel(1.3, 1.5, ouvre)], cote > 0 ? POLE_G : POLE_D, mel(0, 0.25, ouvre));
  // doigt qui se referme : index de la main gauche (x > 0), puis il reste refermé
  const kd = k01(T, ev.doigtA, ev.doigtB);
  const fingers = (cote: 1 | -1): BrasEtat["doigts"] => {
    const d = [...DOIGTS_REPOS] as BrasEtat["doigts"];
    if (cote > 0) {
      d[1] = mel(0.2, 1.0, kd);
      d[2] = mel(0.26, 0.5, kd * 0.5);
    }
    return d;
  };

  // ---------------- cibles du monde (garçon) : la main sur la tête, l'étreinte, l'épaule
  const kTete = k01(T, ev.mainA, ev.mainB) * (1 - k01(T, ev.mainFin, ev.mainFin + 0.9));
  const kOuvre = k01(T, ev.ouvreA, ev.ouvreB) * (1 - k01(T, ev.embA, ev.embB));
  const kEmb = k01(T, ev.embA, ev.embB);
  const kEpaule = T >= ev.s10 - 0.02 ? Math.max(k01(T, ev.s10, ev.s10 + 0.5), 1) : 0;
  const apres = T >= ev.s10 - 0.02;

  // inclinaison du buste : au repos agenouillée 0,3 ; à la tête 0,95+ (selon la portée) ; étreinte 1,15+ ; épaule selon la portée
  let lean = mel(0.0, 0.28, genou);
  const leanTete = leanPour(genou, c.tete, 1, 0.5);
  const leanEmb = Math.max(leanPour(genou, c.dosG, 1, 0.9), leanPour(genou, c.dosD, -1, 0.9));
  const leanEpaule = leanPour(genou, c.epaule, 1, 0.3);
  lean = mel(lean, Math.max(lean, leanTete), kTete);
  lean = mel(lean, Math.max(lean, leanEmb), kEmb);
  if (apres) lean = Math.max(0.28, leanEpaule);
  const leanOuv = 0.36;
  lean = mel(lean, Math.max(lean, leanOuv), kOuvre * (1 - kEmb));

  // ---------------- bras gauche (x > 0)
  let G: BrasEtat = { ...posOuv(1, 0), doigts: fingers(1) };
  const Grepos = bras([2.2, 0.6, 1.6], POLE_G, 0.1, DOIGTS_REPOS);
  G = mixBras(G, Grepos, genou * (1 - kTete) * (1 - kOuvre) * (1 - kEmb) * (apres ? 0 : 1));
  const Ghead = bras(enBuste(genou, lean, c.tete), [0.6, 0.6, -0.5], Math.PI, [0.1, 0.12, 0.12, 0.14, 0.2], dirBuste(genou, lean, c.dirMain), dirBuste(genou, lean, [0, -1, 0]));
  G = mixBras(G, Ghead, kTete);
  const Gwide = { ...posOuv(1, 1), doigts: [0.05, 0.08, 0.1, 0.12, 0.15] as BrasEtat["doigts"] };
  G = mixBras(G, Gwide, kOuvre);
  const Gemb = bras(enBuste(genou, lean, c.dosG), [0.7, 0.2, -1], 1.2, [0.35, 0.4, 0.42, 0.45, 0.5], undefined);
  G = mixBras(G, Gemb, kEmb);
  if (apres) {
    G = bras(enBuste(genou, lean, c.epaule), [0.6, 0.5, -0.6], Math.PI * 0.85, [0.28, 0.3, 0.32, 0.36, 0.4], dirBuste(genou, lean, c.dirMain), dirBuste(genou, lean, [0, -1, 0.1]));
  }

  // ---------------- bras droit (x < 0)
  let D: BrasEtat = posOuv(-1, 0);
  const Drepos = bras([-0.9, -0.1, 1.5], POLE_D, -0.2, [0.12, 0.14, 0.16, 0.2, 0.26]);
  D = mixBras(D, Drepos, genou * (1 - kOuvre) * (1 - kEmb) * (apres ? 0 : 1));
  const Dwide = { ...posOuv(-1, 1), doigts: [0.05, 0.08, 0.1, 0.12, 0.15] as BrasEtat["doigts"] };
  D = mixBras(D, Dwide, kOuvre);
  const Demb = bras(enBuste(genou, lean, c.dosD), [-0.7, 0.2, -1], -1.2, [0.35, 0.4, 0.42, 0.45, 0.5]);
  D = mixBras(D, Demb, kEmb);
  if (apres) D = Drepos;

  // ---------------- tête : regarde la place, puis s'incline vers le garçon
  const kInc = k01(T, ev.teteA, ev.teteB);
  const incl = Math.max(kInc, kneelInst * k01(T, ev.agenA, ev.agenB), apres ? 1 : 0, kEmb);
  let yaw = 0.0;
  let pitch = 0.1;
  const Mb = matBuste(genou, lean);
  const pivotMonde = new THREE.Vector3(...PIVOT_TETE).applyMatrix4(Mb);
  const cible = versStatue(c.regard);
  const v = cible.clone().sub(pivotMonde).applyMatrix4(new THREE.Matrix4().extractRotation(Mb).invert());
  const yawC = Math.max(-0.9, Math.min(0.9, Math.atan2(v.x, v.z)));
  const pitchC = Math.max(-0.2, Math.min(1.0, Math.atan2(-v.y, Math.hypot(v.x, v.z))));
  // début : elle penche la tête sur le côté du garçon (lent), puis le regarde en face
  yaw = mel(yaw, yawC, incl);
  pitch = mel(pitch, pitchC, incl);
  const roll = 0.09 * k01(T, ev.teteA, ev.teteB) * (1 - kEmb) + 0.02 * Math.sin(T * 0.7) * vie;
  // regard doux vers le bas quand elle serre le garçon
  pitch += 0.05 * kEmb;

  // ---------------- bouche, lueur
  const bouche = ouverture(T, paroles);
  const lueur = lueurDe(T, ev);
  const yeux = Math.max(0, lueur - 0.15) * 1.1;

  // ---------------- tremblements : effort de l'agenouillement, craquements
  const tremble = 0.5 * Math.max(0, Math.sin(u * Math.PI)) * (T >= ev.agenA && T < ev.agenB ? 1 : 0) + 0.25 * Math.max(0, 1 - Math.abs(T - ev.doigtB) / 0.5) + 0.2 * Math.max(0, 1 - Math.abs(T - ev.teteA - 0.3) / 0.4);

  return { genou, lean, yaw, pitch, roll, bouche, lueur, yeux: Math.min(1, yeux), tremble, G, D };
}

/** Épaule de la statue (monde), pour les caméras. */
export const epauleMonde = (genou: number, lean: number, cote: 1 | -1): V3 => {
  const p = epauleStatue(genou, lean, cote);
  return [p.x, p.y + 1.7, p.z];
};
