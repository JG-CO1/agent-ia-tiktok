/**
 * « Règle n°20 » (cava) — qui est là, ce qu'il fait, ce qu'il ressent, plan par plan. Le regard part AVANT le geste ; seuls Noé et Sami bougent la bouche,
 * et seulement quand ils parlent à l'image. Tout est fonction du temps (T) et des événements de `histoire.ts`. PUR.
 */
import * as THREE from "three";
import { ASSISE } from "../atelier/decors";
import { bx, cy, pq, type ListeO } from "../atelier/dessin";
import { agrafe, bande, fissures, scotch, surface, type NomZone } from "../atelier/fissures";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, PI, alea, borne, fen, k01, lisse, mel, mixM, pt, sursaut, tr, type M4, type Pose, type Sq, type V3 } from "../fleurs/poses";
import { assisSur, jambeVers, mixP, plante, regarde, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { CH_NOE, CH_SAMI, ELEVES, TRANSAT } from "./decors";
import {
  ADAM, BLANC, BLANC_RY, BOUL, CALIN_N, CALIN_RY, CALIN_S_RY, E, ECH, NB, NOE1, NOE11, NOE12, NOE4, NR, NT, NV, PROF, S, SAMI12, SAMI4, S_RY, T_MINI,
  dit, etatSami, joueNoe, seg, tempsEclats, trajets, type Donnees,
} from "./histoire";
import { agrafeuse, boutDoigt, casquette, col, doigts, gant, glace, loupe, mainMorceaux, manche, oreille, poele, rayures } from "./objets";
import { add, mv, pas, tient, vers } from "./outils";
import { texClin } from "./toile";

type SqP = ReturnType<typeof squelette>;
type Haut = Partial<Pose>;
/** Point du repère d'un personnage (pieds + lacet, unités du squelette). */
export const loc = (p: V3, ry: number, ech: number, q: V3): V3 => [p[0] + (q[0] * Math.cos(ry) + q[2] * Math.sin(ry)) * ech, p[1] + q[1] * ech, p[2] + (-q[0] * Math.sin(ry) + q[2] * Math.cos(ry)) * ech];
export const teteA = (p: V3, ech: number, y = 2.35): V3 => [p[0], p[1] + y * ech, p[2]];

// ------------------------------------------------------------------ Apparences
export const NOE: Style = { peau: "#F0C09A", poil: "#5A3418", coupe: "court", tenue: "tshirt", haut: "#F4F6FA", bas: "#3E5C8C", pied: "#E8553A", c2: "#2E66C4", iris: "#3A7A5A" };
const BORDEAUX = "#7A1E32", BORD2 = "#9A3448";
export const SAMI: Style = { peau: "#E8B48E", poil: "#2E1C14", coupe: "meche", tenue: "hoodie", haut: BORDEAUX, bas: "#2E3850", pied: "#ECE8DE", c2: BORD2, iris: "#6A4426" };
const SAMI_NU: Style = { ...SAMI, bras: true };
const SAMI_ETE: Style = { ...SAMI, bas: "#F2C23C", court: true, pied: "#3AA0D8" };
export const SAMI2: Style = { peau: "#ECBC98", poil: "#2E1C14", coupe: "meche", tenue: "tshirt", haut: "#F2EEE4", bas: "#2E3850", pied: "#ECE8DE", c2: "#DDD6C6", iris: "#6A4426" };
const ADAM_S: Style = { peau: "#8E5E40", poil: "#1C1614", coupe: "boucles", tenue: "pull", haut: "#E8A02E", bas: "#3A4A3E", pied: "#F2F0EA", c2: "#B8701E", c3: "#2E8A7A", acc: ["sac"], iris: "#3A2416" };
const BLANC_S: Style = { peau: "#F2CBA8", poil: "#8A8078", coupe: "degrade", tenue: "costume", haut: "#3E5A7A", bas: "#36506C", pied: "#4A2E1C", acc: ["cravate"], c3: "#D8A02E", iris: "#4A6A8A" };
const VOISINE_S: Style = { peau: "#C98E68", poil: "#3A2018", coupe: "chignon", tenue: "manteau", haut: "#3A7A6A", bas: "#5A3A4A", pied: "#6A2E3A", c2: "#E8D8B8", c3: "#E8553A", iris: "#3A2416" };
const BOUL_S: Style = { peau: "#F2C4A2", poil: "#B8582A", coupe: "chignon", tenue: "tablier", haut: "#C8503A", bas: "#5A4438", pied: "#F2F0EA", c2: "#FBF6EA", c3: "#F2C23C", iris: "#3A6A4A" };
const PROF_S: Style = { peau: "#F0C6A6", poil: "#9A948C", coupe: "couronne", tenue: "pull", haut: "#5A7A4A", bas: "#6A5238", pied: "#4A2E1C", c2: "#3E5A34", c3: "#D8B45A", acc: ["lunettes"], iris: "#4A5A6A" };
const RUE_S: Style[] = [
  { peau: "#E8B890", poil: "#3A2A22", coupe: "carre", tenue: "robe", haut: "#D8703A", bas: "#4A3A3A", pied: "#7A2E2E", c2: "#F2D8A8" },
  { peau: "#7A4E34", poil: "#1A1412", coupe: "degrade", tenue: "veste", haut: "#4A5E8A", bas: "#3A3A44", pied: "#E8E4DA", c2: "#E8E4DA" },
  { peau: "#F0C8A8", poil: "#D8D2C8", coupe: "court", tenue: "chemise", haut: "#8AB0C8", bas: "#7A6248", pied: "#4A2E1C", c2: "#FFFFFF", acc: ["chapeau"], c3: "#C8A868" },
  { peau: "#D8A078", poil: "#2A1A12", coupe: "queue", tenue: "hoodie", haut: "#5AA07A", bas: "#4A4A6A", pied: "#F2F0EA", c2: "#F2E8C8", c3: "#F2C23C" },
];
const ELEVES_S: Style[] = [
  NOE,
  { peau: "#8E5E40", poil: "#1C1614", coupe: "tresses", tenue: "tshirt", haut: "#E86A8A", bas: "#4A5A8A", pied: "#F2F0EA", c3: "#FFD84A", c2: "#FFFFFF" },
  { peau: "#F2CBA8", poil: "#C8742E", coupe: "petard", tenue: "pull", haut: "#3A8A6A", bas: "#5A4A3A", pied: "#E8E4DA", c2: "#F2E8C8", c3: "#F2C23C" },
  ADAM_S,
  { peau: "#E8B890", poil: "#3A2418", coupe: "couettes", tenue: "salopette", haut: "#F2D05A", bas: "#4A6AB8", pied: "#C84A5A", c3: "#E8553A", c2: "#FFFFFF" },
  { peau: "#D8A078", poil: "#2A1A12", coupe: "afro", tenue: "hoodie", haut: "#8A5AA8", bas: "#3A3A44", pied: "#F2F0EA", c2: "#F2E8C8" },
  { peau: "#F0C8A8", poil: "#E0B45A", coupe: "carre", tenue: "chemise", haut: "#7AB0D8", bas: "#5A5A6A", pied: "#7A2E2E", c2: "#FFFFFF" },
];

// ------------------------------------------------------------------ Aides
/** Clignement : yeux fermés 0,1 s toutes les 3 s environ. */
const cligne = (T: number, g: number) => (T * 0.34 + g * 0.37) % 1 < 0.035;
const vis = (T: number, g: number, f: Face): Face => (cligne(T, g) && f.yeux !== "ferme" && f.yeux !== "joie" ? { ...f, yeux: "ferme" } : f);
/** Repère posé en `p`, axe z vers `q`. */
export function vise(p: V3, q: V3, haut: V3 = [0, 1, 0]): M4 {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...q), new THREE.Vector3(...p), new THREE.Vector3(...haut));
  m.setPosition(...p);
  return m;
}
/** Pouce levé (poing fermé). */
function pouce(L: ListeO, M: M4, s: number, peau: string, gante = false): void {
  if (gante) bx(L, [-s * 0.02, -0.42, 0.3], [0.17, 0.17, 0.3], "#1B191E", "cuir", [-0.1, 0, 0], M, undefined, false);
  else { doigts(L, M, s, peau, 1); bx(L, [-s * 0.02, -0.4, 0.25], [0.11, 0.12, 0.24], peau, "peau", [-0.1, 0, 0], M, undefined, false); }
}

// ------------------------------------------------------------------ Noé
type OptN = { pliG?: number; pliD?: number; gants?: number; tenu?: (L: ListeO, sq: SqP, T: number) => void; ouv?: number; o?: Partial<ActeurM> };
function noe(d: Donnees, T: number, p: V3, ry: number, pose: Pose, face: Face, q: OptN = {}): ActeurM {
  const j = joueNoe(d, T);
  return acteur("noe", p, ry, ECH.noe, pose, NOE, face, {
    ouv: q.ouv, ...q.o,
    plus: (L, sq, t) => {
      rayures(L, sq); casquette(L, sq.tete);
      if (q.gants) { gant(L, sq.coudeG, 1, { t: q.gants, pli: q.pliG ?? 0.25 }); gant(L, sq.coudeD, -1, { t: q.gants, pli: q.pliD ?? 0.25 }); }
      else { doigts(L, sq.coudeG, 1, NOE.peau, q.pliG ?? 0.35); doigts(L, sq.coudeD, -1, NOE.peau, q.pliD ?? 0.35); }
      fissures(L, sq, ECH.noe, "joueG", j.av, 7, { T: t, soude: j.soude, reste: j.reste, lum: j.lum, ep: 1.12 });
      q.tenu?.(L, sq, t);
    },
  });
}
// ------------------------------------------------------------------ Sami
type OptS = { pli?: [number, number]; mainNue?: boolean; sansBout?: boolean; manche?: number; col?: number; etire?: number; gauche?: "gant" | "nue"; tenu?: (L: ListeO, sq: SqP, T: number) => void; ouv?: number; o?: Partial<ActeurM>; clin?: number; style?: Style; tw?: number };
function sami(d: Donnees, T: number, p: V3, ry: number, pose: Pose, face: Face, q: OptS = {}): ActeurM {
  const nu = q.manche !== undefined, st = q.style ?? (nu ? SAMI_NU : SAMI), e = E(d), et = etatSami(d, T);
  return acteur("sami", p, ry, ECH.sami, pose, st, face, {
    ouv: q.ouv, ...q.o,
    plus: (L, sq, t) => {
      if (nu) { manche(L, sq.coudeG, BORDEAUX, BORD2, 0); manche(L, sq.coudeD, BORDEAUX, BORD2, q.manche!); }
      col(L, sq, BORDEAUX, q.col ?? 0);
      gant(L, sq.coudeG, 1, { pli: q.pli?.[0] ?? 0.35 });
      if (q.mainNue) mainMorceaux(L, sq.coudeD, -1, st.peau, { lum: mel(1.7, 2.6, borne((et.lum - 2.2) / 3)), T: t, sansBout: q.sansBout, pli: q.pli?.[1] ?? 0.12, tw: q.tw });
      else gant(L, sq.coudeD, -1, { pli: q.pli?.[1] ?? 0.35, etire: q.etire });
      if (T >= e.c.s7p1) {
        const o = { T: t, lum: et.lum * 0.8, tremble: et.tremble };
        if (nu) { fissures(L, sq, ECH.sami, "avantD", k01(T, e.manche + 0.1, e.manche + 0.75), 3, { ...o, nu: true }); if ((q.manche ?? 0) > 0.6) { scotch(L, sq, ECH.sami, "avantD", [-0.34, -0.02], [0.36, 0.03], 0.09, { nu: true }); scotch(L, sq, ECH.sami, "avantD", [-0.5, -0.13], [0.1, -0.1], 0.07, { nu: true, haut: 0.006 }); } }
        fissures(L, sq, ECH.sami, "machoire", et.visage, 5, { ...o, ep: 1.1 });
        fissures(L, sq, ECH.sami, "joueG", borne(et.visage * 1.4 - 0.35), 11, o);
        fissures(L, sq, ECH.sami, "front", borne(et.visage * 1.5 - 0.5), 13, o);
        if (et.visage > 0.5) { const a = borne((et.visage - 0.5) * 3); scotch(L, sq, ECH.sami, "machoire", [-0.33, -0.33], [-0.33 + 0.3 * a, -0.24], 0.085, { haut: 0.004 }); }
        const tr2 = k01(T, e.tremble + 0.2, e.lueur + 0.6);
        if (tr2 > 0) { fissures(L, sq, ECH.sami, "torse", tr2, 17, { ...o, ep: 1.3 }); fissures(L, sq, ECH.sami, "brasG", tr2, 19, { ...o, ep: 1.2 }); fissures(L, sq, ECH.sami, "brasD", tr2, 23, { ...o, ep: 1.2 }); }
        const f2 = k01(T, e.c.s10p1, e.boum - 0.1);
        if (f2 > 0) for (const z of ["jambeG", "jambeD", "tibiaG", "tibiaD"] as NomZone[]) fissures(L, sq, ECH.sami, z, f2, 29, { ...o, ep: 1.2 });
      }
      if (q.clin && t > e.clin && t < e.clin + 0.32) pq(L, [0.155, 0.43, 0.406], [0.2, 0.24], texClin(st.peau), { M: sq.tete, alpha: true, rug: 0.62 });
      q.tenu?.(L, sq, t);
    },
  });
}
/** Sous la coque : le vrai Sami, tee-shirt clair, mains nues. */
function sami2(T: number, p: V3, ry: number, pose: Pose, face: Face, q: { pli?: [number, number]; ouv?: number; o?: Partial<ActeurM>; tenu?: (L: ListeO, sq: SqP, T: number) => void } = {}): ActeurM {
  return acteur("sami", p, ry, ECH.sami, pose, SAMI2, face, { ouv: q.ouv, ...q.o, plus: (L, sq, t) => { doigts(L, sq.coudeG, 1, SAMI2.peau, q.pli?.[0] ?? 0.35); doigts(L, sq.coudeD, -1, SAMI2.peau, q.pli?.[1] ?? 0.35); q.tenu?.(L, sq, t); } });
}
const tremblote = (T: number, k: number, pose: Pose): Pose => {
  if (k <= 0) return pose;
  const s = (w: number, g: number) => Math.sin(T * w + g) * 0.022 * k;
  return { ...pose, torse: (pose.torse ?? 0) + s(47, 0), roulis: (pose.roulis ?? 0) + s(39, 1) * 0.6, tete: [(pose.tete?.[0] ?? 0) + s(43, 2), (pose.tete?.[1] ?? 0) + s(53, 3), pose.tete?.[2] ?? 0], bg: [pose.bg[0] + s(51, 4) * 1.6, pose.bg[1] ?? 0, (pose.bg[2] ?? 0) + s(44, 5) * 1.6], bd: [pose.bd[0] + s(49, 6) * 1.6, pose.bd[1] ?? 0, (pose.bd[2] ?? 0) + s(58, 7) * 1.6] };
};

// ------------------------------------------------------------------ Passants fissurés (décor vivant)
const REPARE: Array<Array<[NomZone, number]>> = [[["joueG", 1], ["brasD", 1]], [["machoire", 1], ["brasG", 1]], [["front", 1], ["torse", 0.9]], [["joueD", 1], ["avantG", 1]]];
function passant(i: number, T: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM {
  return acteur(`passant${i}`, p, ry, [1, 1.02, 0.98, 0.96][i % 4], pose, RUE_S[i % 4], face, {
    figurant: true, ...o,
    plus: (L, sq, t) => {
      for (const [z, k] of REPARE[i % 4]) fissures(L, sq, 1, z, k, 31 + i * 7, { T: t, lum: 2.6, ep: 1.5 });
      if (i % 4 === 0) scotch(L, sq, 1, "joueG", [0.12, -0.2], [0.5, -0.06], 0.12);
      if (i % 4 === 1) for (const [u, v, a] of [[-0.18, -0.29, 0.9], [-0.3, -0.13, 0.4]] as Array<[number, number, number]>) agrafe(L, sq, 1, "machoire", [u, v], a, 1, 0.16);
      if (i % 4 === 2) scotch(L, sq, 1, "front", [-0.18, 0.22], [0.2, 0.17], 0.12);
    },
  });
}
const rueVivante = (T: number, t0: number, n = 3): ActeurM[] => {
  const A: ActeurM[] = [];
  const J: Array<[V3, V3, number]> = [[[-4.6, 0.14, -13], [-4.7, 0.14, -2.4], 1.5], [[4.6, 0.14, -4.6], [4.7, 0.14, -16], 1.5], [[1.7, 0, -17], [1.3, 0, -5.6], 1.7]];
  for (let i = 0; i < n; i++) {
    const [a, b, v] = J[i], m = suit(trajetFixe(a, b, t0, v, i), T, [1, 1.02, 0.98][i], () => a[1], { g: i });
    A.push(passant(i, T, m.p, m.ry, m.pose, F("normal", "doux", "sourire")));
  }
  return A;
};
const jf = new Map<string, ReturnType<typeof trajet>>();
function trajetFixe(a: V3, b: V3, t0: number, v: number, i: number) {
  const c = `${t0.toFixed(2)}|${i}`;
  let j = jf.get(c);
  if (!j) jf.set(c, (j = trajet([[a[0], a[2]], [b[0], b[2]]], t0, v)));
  return j;
}

// ------------------------------------------------------------------ Sami à la cuisine : le bras droit, de la blague à l'explosion
export const TIRE_S: V3 = [-0.4, 1.6, 0.86];
/** Point où Noé serre le bout du gant. */
export function prise(d: Donnees, T: number): V3 {
  const e = E(d), k = borne((T - e.agrippe) / (e.cede - e.agrippe));
  return [TIRE_S[0] + 0.44 + 0.3 * k * k + 0.03 * Math.sin(T * 17) * k, TIRE_S[1] - 0.05, TIRE_S[2] + 0.02];
}
/** Bras droit levé devant lui : la main en morceaux, doigts vers le haut. */
const BRAS_LEVE: Pose["bd"] = [-0.62, 0.12, -1.86];
export function poseSami(d: Donnees, T: number): { p: V3; ry: number; pose: Pose } {
  const e = E(d), base = tient(T, S, S_RY, ECH.sami, {}, 3), versN = regarde(S, S_RY, ECH.sami, teteA(NR, ECH.noe), 1);
  if (T < e.c.s6p2) { // la blague
    const tend = k01(T, e.agrippe - 0.38, e.agrippe - 0.06), lache = k01(T, e.cede, e.cede + 0.16), u = borne((T - e.agrippe) / (e.cede - e.agrippe));
    let q: Pose = { ...base, tete: mv2(versN, [versN[0] - 0.1, versN[1] + 0.12, 0.05], lache), torse: 0.03 + 0.1 * u * (1 - lache) - 0.12 * lache };
    const cible: V3 = add(mv(TIRE_S, [-0.62, 1.9, 0.98], lache), [0.05 * u * (1 - lache), 0.02 * Math.sin(T * 17) * u * (1 - lache), 0]);
    q = saisir(S, S_RY, ECH.sami, q, { d: cible }, tend);
    q.bg = mixM([-0.55, 0.12, -1.1], [-0.9, 0.35, -1.2], lache);
    return { p: S, ry: S_RY, pose: plante(S, S_RY, ECH.sami, q) };
  }
  if (T < e.c.s7p4) { // il montre : main, manche, cou
    const c = k01(T, e.col - 0.3, e.col), descend = k01(T, e.c.s7p2, e.c.s7p2 + 0.5);
    let q: Pose = { ...base, bd: mixM(BRAS_LEVE, [-0.4, 0.1, -1.1], descend), bg: [-0.35, 0.14, -0.9], tete: T < e.c.s7p1 ? [0.35, 0.16, 0] : T < e.c.s7p2 ? [mel(-0.25, 0.42, c), mel(0.22, 0.02, c), mel(0, -0.08, c)] : [0.75 * descend, 0.05, 0] };
    if (T > e.c.s7p1 && T < e.c.s7p2) q = saisir(S, S_RY, ECH.sami, q, { g: pt(squelette(S, S_RY, q, ECH.sami).torse, [0.24, 0.94 - 0.14 * k01(T, e.col, e.col + 0.45), 0.4]) }, c);
    return { p: S, ry: S_RY, pose: plante(S, S_RY, ECH.sami, tremblote(T, 0.25, q)) };
  }
  if (T < e.c.s8p1) { // il regarde la chaise vide
    const ry = 1.62, b = tient(T, S, ry, ECH.sami, {}, 3);
    return { p: S, ry, pose: { ...b, bd: [-0.4, 0.1, -1.1], bg: [-0.35, 0.14, -0.9], tete: [0.78, 0.1 + 0.05 * Math.sin(T * 1.3), 0.06], torse: 0.07 } };
  }
  // la vérité, le tremblement, l'explosion
  const et = etatSami(d, T), ry = 1.2, b = tient(T, S, ry, ECH.sami, {}, 3), v = regarde(S, ry, ECH.sami, teteA(NV, ECH.noe), 1), haut = k01(T, e.c.s10p1 + 0.1, e.boum - 0.15);
  const q: Pose = { ...b, bd: mixM([-0.45, 0.1, -1.0], [-0.2, 0.42, -0.35], haut), bg: mixM([-0.3, 0.12, -0.75], [-0.2, 0.42, -0.35], haut), tete: mv2([v[0], v[1] + 0.06, 0], [0.05, -0.38, 0], haut), torse: mel(0.05, -0.14, haut) };
  return { p: S, ry, pose: tremblote(T, et.tremble, q) };
}
const mv2 = (a: readonly (number | undefined)[], b: readonly (number | undefined)[], k: number): [number, number, number] => [mel(a[0] ?? 0, b[0] ?? 0, k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
/** Squelette de Sami à l'instant exact de l'explosion (les éclats partent de là). */
const sqb = new WeakMap<Donnees, SqP>();
export function sqBoum(d: Donnees): SqP {
  let s = sqb.get(d);
  if (!s) { const q = poseSami(d, E(d).boum); sqb.set(d, (s = squelette(q.p, q.ry, q.pose, ECH.sami))); }
  return s;
}
const A_GENOUX: Pose = { y: -0.4, torse: 0.02, tete: [0, 0, 0], bg: [-0.3, 0.1, -0.6], bd: [-0.3, 0.1, -0.6], jg: [-0.62, 0.05, 2.19], jd: [-0.62, 0.05, 2.19] };

// ------------------------------------------------------------------ Les plans
export const P_MINI: V3 = [0.12, 0, 0.9];
export function acteurs(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = seg(d, T), J = trajets(d);
  if (T >= T_MINI) { // miniature 2 : de face, en larmes, la main scotchée levée près du visage
    const q: Pose = { ...tient(0, P_MINI, 0.12, ECH.sami, {}, 3), torse: 0.04, tete: [-0.16, 0.08, 0.1], bg: [-0.15, 0.12, -0.35], bd: [-0.62, 0.1, -2.24] };
    return [sami(d, e.lueur + 0.4, P_MINI, 0.12, q, F("normal", "triste", "triste", [-0.1, 0.2], [], 2), { mainNue: true, sansBout: true, manche: 1, col: 1, pli: [0.45, 0.1], tw: -1.65 })];
  }
  switch (s) {
    // ================================================================ 1 La joue
    case "s1p1": case "s1p2": {
      const g2 = s === "s1p2", ry = g2 ? 0.02 : 0.1;
      const lev = g2 ? k01(T, e.c.s1p2 - 0.4, e.c.s1p2 + 0.2) : k01(T, 0.25, 1.25);
      let q = tient(T, NOE1, ry, ECH.noe, { tete: g2 ? [mel(0.1, -0.12, k01(T, e.sursaut + 0.2, e.sursaut + 0.6)), 0.12, 0.05] : [-0.1 + 0.05 * k01(T, 0.1, 0.6), 0.02 + 0.09 * k01(T, 0.15, 0.9), 0.06] }, 1);
      const joue = pt(squelette(NOE1, ry, q, ECH.noe).tete, g2 ? [0.5, 0.08, 0.72] : [0.56, -0.02, 0.62]);
      q = saisir(NOE1, ry, ECH.noe, q, { g: g2 ? mv(joue, loc(NOE1, ry, ECH.noe, [0.3, 1.72, 0.72]), k01(T, e.c.s1p2 + 0.15, e.c.s1p2 + 0.6)) : add(joue, [0.05 * (1 - lev), -0.35 * (1 - lev), 0]) }, lev);
      const oeil: [number, number] = g2 ? [0.4, 0.8] : [mel(0.2, 0.9, k01(T, 0, 0.5)), mel(0.1, 0.9, k01(T, 0.1, 0.7))];
      const n = noe(d, T, NOE1, ry, q, F("grand", "inquiet", g2 ? "o" : "pince", oeil), { pliG: 0.18 });
      const rA = vers(ADAM, NOE1), bo = sursaut(T, e.sursaut, 11, 0.2), eff = k01(T, e.sursaut, e.sursaut + 0.18);
      let qa = tient(T, ADAM, rA, ECH.adam, { torse: -0.14 * eff + 0.05 * bo, tete: [0.1, 0.02, 0.08 * (1 - eff)], bg: [-0.2, 0.1, -0.6] }, 4);
      qa = saisir(ADAM, rA, ECH.adam, qa, { d: pt(squelette(ADAM, rA, qa, ECH.adam).tete, [-0.12, 0.02, 0.68]) }, eff);
      return [n, acteur("adam", ADAM, rA, ECH.adam, qa, ADAM_S, vis(T, 2, eff > 0.3 ? F("grand", "haut", "o") : F("normal", "haut", "sourire")), { plus: (L, sq) => { doigts(L, sq.coudeG, 1, ADAM_S.peau); doigts(L, sq.coudeD, -1, ADAM_S.peau, 0.2); } }), ...rueVivante(T, -3, 3)];
    }
    // ================================================================ 2 La règle
    case "s2p1": case "s2p2": {
      const av = k01(T, e.ment - 0.05, e.ment + 1.0), casse = k01(T, e.ment, e.ment + 0.15), tombe = T >= e.doigt, vo: V3 = [-0.22, 0, 0.42], rv = vers(vo, BLANC);
      const pf = loc(BLANC, BLANC_RY, 1, [0.2, 0.05, 0.92]);
      let q: Pose;
      if (s === "s2p1") q = tient(T, BLANC, BLANC_RY, 1, { tete: [-0.35 * (1 - casse), 0.02 + 0.08 * casse, 0.05], bd: mixM([-1.0, 0.1, -1.55 + 0.1 * Math.sin(T * 6)], [-1.15, 0.22, -1.35], casse), bg: [-0.2, 0.14, -0.35] }, 2);
      else {
        const b = fen(T, e.pose - 0.12, e.pris - 0.05, e.pris + 0.08, e.pris + 0.6), leve = k01(T, e.pris + 0.1, e.pris + 0.6), vu = k01(T, e.doigt + 0.05, e.doigt + 0.25);
        q = tient(T, BLANC, BLANC_RY, 1, {}, 2);
        q = { ...q, y: -0.015 - 0.5 * b, torse: 0.03 + 0.86 * b, tete: [mel(0, 0.05, vu), mel(mel(0, 0.55, vu), 0.1, leve), 0.1 * leve], bd: mixM([-1.05, 0.05, -1.75], [-0.9, 0.3, -0.9], b), bg: [-0.3, 0.12, -0.5] };
        q = saisir(BLANC, BLANC_RY, 1, plante(BLANC, BLANC_RY, 1, q), { g: add(pf, [0, 0.13, 0]) }, k01(T, e.pose + 0.02, e.pris - 0.06) * (1 - leve));
        q.bg = mixM(q.bg, [-0.95, 0.05, -1.6], leve);
      }
      const f = s === "s2p1" ? F(casse > 0.5 ? "grand" : "joie", casse > 0.5 ? "haut" : "doux", casse > 0.5 ? "force" : "sourire", [-0.3 * (1 - casse), 0.3 * casse]) : F(T < e.doigt ? "normal" : T < e.pris + 0.3 ? "grand" : "normal", T < e.doigt ? "doux" : "haut", T < e.doigt ? "force" : T < e.pris + 0.25 ? "o" : "force", T < e.doigt ? [-0.3, 0] : [0, 0.8]);
      const A = [acteur("blanc", BLANC, BLANC_RY, 1, q, BLANC_S, f, {
        plus: (L, sq, t) => {
          fissures(L, sq, 1, "joueG", av, 41, { T: t, lum: 2.0, ep: 1.2 }); fissures(L, sq, 1, "front", borne(av * 1.3 - 0.2), 43, { T: t, lum: 1.8, ep: 1.1 }); fissures(L, sq, 1, "mainD", borne(av * 1.4), 47, { T: t, lum: 1.9, ep: 1.1 }); fissures(L, sq, 1, "machoire", 0.45 + 0.5 * av, 44, { T: t, lum: 1.8 });
          const tend = s === "s2p2" && T < e.pose ? [1, 1, 1, 0] : [0.5, 0.5, 0.5, 0.3];
          doigts(L, sq.coudeD, -1, BLANC_S.peau, tend, tombe ? 3 : -1);
          if (tombe) bx(L, [0, -0.515, 0.127], [0.1, 0.03, 0.045], "#FFC050", "lum", undefined, sq.coudeD, 2.6, false);
          doigts(L, sq.coudeG, 1, BLANC_S.peau, T > e.pris - 0.08 && s === "s2p2" ? 0.85 : 0.35);
          if (T >= e.pris) boutDoigtMain(L, sq.coudeG, BLANC_S.peau);
        },
      })];
      if (s === "s2p1") A.push(acteur("voisine", vo, rv, 0.97, tient(T, vo, rv, 0.97, { tete: [0.05, 0.04, 0.1 * Math.sin(T * 1.1)], bd: [-0.6, 0.1, -1.5], bg: [-0.5, 0.05, -1.4], torse: -0.1 * casse }, 5), VOISINE_S, vis(T, 3, F(casse > 0.5 ? "grand" : "normal", casse > 0.5 ? "haut" : "doux", casse > 0.5 ? "o" : "sourire")), { plus: (L, sq, t) => { fissures(L, sq, 1, "joueD", 1, 51, { T: t, lum: 2.4, ep: 1.2 }); scotch(L, sq, 1, "joueD", [-0.14, -0.2], [-0.5, -0.04], 0.12); doigts(L, sq.coudeG, 1, VOISINE_S.peau, 0.8); doigts(L, sq.coudeD, -1, VOISINE_S.peau, 0.8); cabas(L, sq); } }));
      const m = suit(J.blancs, T, 1.02, undefined, { g: 2 });
      return [...A, passant(1, T, m.p, m.ry, m.pose, F("joie", "doux", "sourire")), ...rueVivante(T, 0.5, 2).filter((a) => a.id !== "passant1")];
    }
    // ================================================================ 3 La boulangère, le prof, la classe
    case "s3p1": {
      const ry = 0.1, ch = 0.62 * k01(T, e.oreille, e.oreille + 0.24) * (1 - k01(T, e.rattrape, e.colle - 0.05)), so = k01(T, e.colle - 0.1, e.colle + 0.3), main = k01(T, e.rattrape - 0.14, e.rattrape + 0.06);
      let q = tient(T, BOUL, ry, 1, { tete: [-0.42, 0.04, 0.1 - 0.14 * main], bd: [-0.75, 0.0, -1.35], bg: [-0.5, 0.1, -1.1] }, 2);
      q = saisir(BOUL, ry, 1, q, { g: pt(squelette(BOUL, ry, q, 1).tete, [0.74, 0.3 - 0.2 * ch, 0.12]) }, main * (1 - k01(T, e.colle + 0.4, e.colle + 0.7)));
      const c: V3 = [-0.62, 0, 0.55];
      let qn = tient(T, c, PI - 0.35, ECH.noe, { tete: [0.1, -0.12, 0] }, 1);
      qn = saisir(c, PI - 0.35, ECH.noe, qn, { d: [-0.35, 1.32, -0.3] }, 1);
      return [
        acteur("boul", BOUL, ry, 1, q, BOUL_S, T < e.oreille ? F("joie", "doux", "sourire") : T < e.colle + 0.3 ? F("grand", "haut", "pince", [0.9, 0.2]) : F("joie", "doux", "sourire", [0, 0], ["joues"]), { plus: (L, sq, t) => { oreille(L, sq.tete, BOUL_S.peau, ch, so, t); fissures(L, sq, 1, "joueG", 0.7, 61, { T: t, lum: 2.4, ep: 1.1 }); fissures(L, sq, 1, "machoire", 0.6, 63, { T: t, lum: 2.2 }); doigts(L, sq.coudeG, 1, BOUL_S.peau, 0.25); doigts(L, sq.coudeD, -1, BOUL_S.peau, 0.6); rouleau(L, tr(sq.coudeD, [0.02, -0.56, 0.2], [0, 0, 0.3])); } }),
        noe(d, T, c, PI - 0.35, qn, F("grand", "haut", "ferme")),
      ];
    }
    case "s3p2": {
      const ry = 0.08, v2 = k01(T, e.clac1 + 0.18, e.clac2 - 0.22), serre = (t0: number) => k01(T, t0 - 0.07, t0) * (1 - k01(T, t0 + 0.05, t0 + 0.14)), ser = Math.max(serre(e.clac1), serre(e.clac2)), fini = k01(T, e.clac2 + 0.2, e.clac2 + 0.55);
      let q = tient(T, PROF, ry, ECH.prof, { tete: [0.1, 0.02 + 0.05 * (sursaut(T, e.clac1, 20, 0.08) + sursaut(T, e.clac2, 20, 0.08)), -0.05], bg: [-0.9, 0.25, -1.35] }, 2);
      const sq = squelette(PROF, ry, q, ECH.prof), a = surface(sq, "joueD", [-0.3, -0.12]), b = surface(sq, "front", [-0.03, 0.2]), A1 = surface(sq, "joueD", [-0.3, -0.12], 0.4), B1 = surface(sq, "front", [-0.03, 0.2], 0.4);
      const bout = mv(mv(a, b, v2), loc(PROF, ry, ECH.prof, [-0.5, 1.9, 0.6]), fini), dehors: V3 = mv(add(A1, [-0.16, -0.12, 0]), add(B1, [-0.24, -0.06, 0]), v2), recul = 0.05 + 0.12 * Math.sin(PI * v2) + 0.03 * (1 - ser);
      const dir: V3 = [dehors[0] - bout[0], dehors[1] - bout[1], dehors[2] - bout[2]], l = Math.hypot(...dir) || 1, org: V3 = [bout[0] + (dir[0] / l) * (0.42 + recul), bout[1] + (dir[1] / l) * (0.42 + recul), bout[2] + (dir[2] / l) * (0.42 + recul)];
      q = saisir(PROF, ry, ECH.prof, q, { d: org }, 1);
      return [acteur("prof", PROF, ry, ECH.prof, q, PROF_S, F(ser > 0.4 ? "ferme" : "grand", "haut", ser > 0.4 ? "pince" : fini > 0.5 ? "sourire" : "ferme", [-0.4 * (1 - v2), 0.2 - 0.9 * v2]), {
        plus: (L, s2, t) => {
          fissures(L, s2, 1, "joueD", 1, 71, { T: t, lum: 2.4, ep: 1.15 }); fissures(L, s2, 1, "front", 1, 73, { T: t, lum: 2.4, ep: 1.15 }); fissures(L, s2, 1, "joueG", 0.6, 75, { T: t, lum: 2.2 });
          agrafe(L, s2, 1, "joueD", [-0.3, -0.12], 0.3, k01(T, e.clac1 - 0.03, e.clac1 + 0.03), 0.17); agrafe(L, s2, 1, "joueD", [-0.22, -0.22], -0.5, 1, 0.15);
          agrafe(L, s2, 1, "front", [-0.03, 0.2], 0.2, k01(T, e.clac2 - 0.03, e.clac2 + 0.03), 0.17); agrafe(L, s2, 1, "front", [0.1, 0.28], 1.4, 1, 0.14); agrafe(L, s2, 1, "joueG", [0.33, -0.03], 0.2, 1, 0.15);
          doigts(L, s2.coudeG, 1, PROF_S.peau, 0.7); doigts(L, s2.coudeD, -1, PROF_S.peau, 0.8);
          agrafeuse(L, vise(org, bout), ser);
          cy(L, [0, -0.6, 0.1], [0.05, 0.26, 0.05], "#FFFFFF", "mat", [PI / 2, 0, 0], s2.coudeG, undefined, false);
        },
      })];
    }
    case "s3p3": return ELEVES.map((c, i) => {
      const p: V3 = [c[0], 0, c[2] - 0.17], h = assisSur(T, ASSISE(0.84), 0.84, i), lev = k01(T, e.pouces - 0.1 + 0.07 * i, e.pouces + 0.2 + 0.07 * i), c2 = i % 2 ? "g" : "d";
      const q: Pose = { ...h, bg: [-0.85, 0.0, -0.75], bd: [-0.85, 0.0, -0.75], tete: [0.12 * Math.sin(T * 0.9 + i * 2), -0.08 + 0.04 * Math.sin(T * 2 + i), 0.1 * Math.sin(i * 3)] };
      const poing: Pose["bd"] = [-1.5, 0.06, -1.2];
      if (c2 === "g") q.bg = mixM(q.bg, poing, lev); else q.bd = mixM(q.bd, poing, lev);
      if (i === 0) return noe(d, T, p, PI, { ...h, tete: [0, -0.02, 0.02], bg: [-1.05, -0.3, -1.0], bd: [-1.05, -0.3, -1.0] }, vis(T, 1, F("normal", "inquiet", "pince", [0.6 * Math.sign(Math.sin(T * 3)), 0])), { o: { posture: "assis" } });
      const st = ELEVES_S[i];
      return acteur(`eleve${i}`, p, PI, 0.84, q, { ...st, acc: st.acc?.filter((x) => x !== "sac") }, F(i % 3 ? "joie" : "normal", "doux", i % 2 ? "force" : "sourire"), {
        posture: "assis", figurant: i > 2,
        plus: (L, sq, t) => {
          const Z: NomZone[][] = [[], ["joueG", "front"], ["joueD", "machoire"], ["front", "joueG"], ["machoire", "joueD"], ["joueG", "machoire"], ["joueD", "front"]];
          for (const z of Z[i]) fissures(L, sq, 0.84, z, 1, 80 + i * 3, { T: t, lum: 2.4, ep: 1.15 });
          if (i === 1) { scotch(L, sq, 0.84, "front", [-0.2, 0.24], [0.24, 0.16], 0.1); scotch(L, sq, 0.84, "joueG", [0.12, -0.2], [0.44, -0.02], 0.1); }
          if (i === 2) { agrafe(L, sq, 0.84, "joueD", [-0.3, -0.1], 0.3, 1, 0.15); agrafe(L, sq, 0.84, "machoire", [-0.2, -0.28], 0.9, 1, 0.15); }
          if (i > 2) scotch(L, sq, 0.84, i % 2 ? "joueG" : "joueD", [i % 2 ? 0.1 : -0.1, -0.14], [i % 2 ? 0.46 : -0.46, -0.04], 0.12);
          const M1 = c2 === "g" ? sq.coudeG : sq.coudeD, M2 = c2 === "g" ? sq.coudeD : sq.coudeG, s1 = c2 === "g" ? 1 : -1;
          if (lev > 0.3) pouce(L, M1, s1, st.peau); else doigts(L, M1, s1, st.peau);
          doigts(L, M2, -s1, st.peau);
        },
      });
    });
    // ================================================================ 4 Sami
    case "s4p1": {
      const m = suit(J.sami4, T, ECH.sami, undefined, { amp: 1.1, g: 1, regard: teteA(add(NOE4, [0.3 - 0.9 * k01(T, e.arrive - 0.6, e.arrive), 0, 2.2 * (1 - k01(T, e.arrive - 0.6, e.arrive))]), 1.02) });
      const arr = k01(T, e.arrive, e.arrive + 0.35);
      const ps: Pose = { ...m.pose, bg: mixM(m.pose.bg, [0.1, 0.5, -1.25], arr), bd: mixM(m.pose.bd, [-0.15, 0.32, -0.5], arr) };
      const rn = vers(NOE4, m.p), k = k01(T, e.loupe - 0.35, e.loupe + 0.25);
      let qn = tient(T, NOE4, rn, ECH.noe, { tete: regarde(NOE4, rn, ECH.noe, teteA(m.p, ECH.sami), 1), bd: [-0.3, 0.15, -0.6] }, 1);
      qn = saisir(NOE4, rn, ECH.noe, qn, { g: mv(loc(NOE4, rn, ECH.noe, [0.35, 1.5, 0.6]), loc(NOE4, rn, ECH.noe, [0.2 + 0.14 * Math.sin(T * 5) * k, 1.86 + 0.1 * Math.sin(T * 3.2) * k, 0.74]), k) }, 1);
      return [sami(d, T, m.p, m.ry, ps, F("joie", "doux", "sourire", [0.3, 0.2])), noe(d, T, NOE4, rn, qn, F("plisse", "haut", "ferme", [0.1, -0.4]), { pliG: 0.95, tenu: (L, sq) => loupe(L, vise2(pt(sq.coudeG, [0, -0.52, 0.06]), rn + 0.5)) }), ...rueVivante(T, 12.6, 3)];
    }
    case "s4p2": {
      const ry = 0.32, k = k01(T, e.clin + 0.25, e.clin + 0.5), parle = dit(d, T, 3, 9, 12);
      let q = tient(T, SAMI4, ry, ECH.sami, { tete: [-0.02 + 0.03 * Math.sin(T * 4), 0.02 + 0.03 * parle, 0.05 + 0.07 * k01(T, e.clin - 0.1, e.clin + 0.12)], bg: [-0.1, 0.14, -0.3] }, 3);
      q = saisir(SAMI4, ry, ECH.sami, q, { d: loc(SAMI4, ry, ECH.sami, [-0.4, 1.56 + 0.12 * k, 0.8]) }, 1);
      return [sami(d, T, SAMI4, ry, q, F(T > e.clin - 0.02 && T < e.clin + 0.34 ? "normal" : "joie", "doux", "sourire", [0, 0.1]), { ouv: parle, pli: [0.35, 1], clin: 1, tenu: (L, sq) => pouce(L, sq.coudeD, -1, "", true) }), ...rueVivante(T, 15.5, 3)];
    }
    case "s4p3": {
      const p: V3 = [-0.55, 0, 0.1], ry = 0.42, pn = add(CH_NOE, [-0.2, 0, 0]), rn = -PI / 2 + 0.25, c1 = (t0: number) => fen(T, t0 - 0.2, t0 - 0.05, t0 + 0.02, t0 + 0.12), elan = Math.max(c1(e.crepe1), c1(e.crepe2)), pouceK = k01(T, e.crepe2 + 0.35, e.crepe2 + 0.6);
      let q = tient(T, p, ry, ECH.sami, { tete: [mel(0.05, 0.62, k01(T, e.crepe1 + 0.7, e.crepe1 + 1)), -0.12, 0.04], bg: mixM([-0.2, 0.2, -0.5], [-1.3, 0.2, -1.35], pouceK) }, 3);
      q = saisir(p, ry, ECH.sami, q, { d: mainPoele(d, T) }, 1);
      const bras = fen(T, e.crepe1 + 0.55, e.crepe1 + 0.75, e.crepe2 + 0.9, e.crepe2 + 1.2), cl = Math.abs(Math.sin(T * 11)) * bras;
      const qn: Pose = { ...assisSur(T, ASSISE(1.02), ECH.noe, 2), tete: [-0.35, -0.26 - 0.1 * elan, 0], bg: [-1.35, -0.42 + 0.26 * cl, -0.95], bd: [-1.35, -0.42 + 0.26 * cl, -0.95] };
      return [sami(d, T, p, ry, q, F("joie", "doux", "rire"), { pli: [pouceK > 0.4 ? 1 : 0.35, 0.95], tenu: (L, sq) => { poele(L, tr(sq.coudeD, [0, -0.52, 0.1], [1.15 - 0.4 * elan, 0, 0])); if (pouceK > 0.4) pouce(L, sq.coudeG, 1, "", true); } }), noe(d, T, pn, rn, qn, F("joie", "haut", "rire", [0, -0.4]), { o: { posture: "assis" } })];
    }
    // ================================================================ 5 Les gants
    case "s5p1": {
      const ry = 0.05, tire = 0.5 + 0.5 * Math.sin((T - e.serre) * 9), z = 0.7;
      let q = tient(T, SAMI4, ry, ECH.sami, { tete: [0, 0.34, 0], torse: 0.05 }, 3);
      const g = loc(SAMI4, ry, ECH.sami, [0.05, 1.62, z]), dd = loc(SAMI4, ry, ECH.sami, [-0.36 - 0.05 * tire, 1.5 - 0.04 * tire, z - 0.12]);
      q = saisir(SAMI4, ry, ECH.sami, q, { g, d: dd }, 1);
      return [sami(d, T, SAMI4, ry, q, F("bas", "doux", "sourire"), { pli: [0.15 + 0.5 * tire, 0.85] }), ...rueVivante(T, 20.5, 3)];
    }
    case "s5p2": {
      const p = add(TRANSAT, [0.05, 0, 0.18]), ry = 0.25, q: Pose = { ...assisSur(T, ASSISE(1.05), ECH.sami, 1), torse: -0.18, tete: [0.02, 0.05, 0.06], bg: [-0.35, 0.5, -1.7], bd: [-1.35, 0.1, -1.15 + 0.12 * Math.sin(T * 12)] };
      const pn: V3 = [0.98, 0, 0.2], rn = -0.5;
      let qn = tient(T, pn, rn, ECH.noe, { tete: [-0.55, -0.05, 0.05], bg: [-2.35, 0.2, -2.0 + 0.15 * Math.sin(T * 8)] }, 2);
      qn = saisir(pn, rn, ECH.noe, qn, { d: loc(pn, rn, ECH.noe, [-0.3, 1.62, 0.66]) }, 1);
      return [sami(d, T, p, ry, q, F("joie", "doux", "sourire", [0, 0], ["sueur"]), { style: SAMI_ETE, pli: [0.6, 1], o: { posture: "assis" }, tenu: (L, sq) => pouce(L, sq.coudeD, -1, "", true) }), noe(d, T, pn, rn, qn, F("grand", "haut", "o", [-0.7, 0], ["sueur"]), { pliD: 0.9, tenu: (L, sq) => glace(L, tr(sq.coudeD, [0, -0.54, 0.24], [1.75, 0, 0]), k01(T, e.c.s5p2, e.c.s5p3)) })];
    }
    case "s5p3": {
      const p = add(CH_SAMI, [0.24, 0, 0]), ry = PI / 2 - 0.28, st = k01(T, e.style - 0.2, e.style + 0.12), bouche = fen(T, e.fourchette - 0.15, e.fourchette + 0.2, e.fourchette + 0.6, e.fourchette + 0.9);
      let q: Pose = { ...assisSur(T, ASSISE(1.02), ECH.sami, 1), tete: mv2([0.1 - 0.75 * k01(T, e.fourchette + 0.5, e.fourchette + 0.8), 0.12 - 0.1 * bouche, 0], [-0.95, -0.12, 0.14], st) };
      const assiette: V3 = [-0.5, 1.42, -1.25], sq = squelette(p, ry, q, ECH.sami);
      q = saisir(p, ry, ECH.sami, q, { d: mv(assiette, pt(sq.tete, [-0.24, 0.02, 0.86]), bouche), g: [-0.72, 1.36, -2.0] }, 1);
      q.bg = mixM(q.bg, [-1.0, 0.75, -2.1], st);
      const pn = add(CH_NOE, [-0.2, 0, 0]), rn = -PI / 2 + 0.1, qn: Pose = { ...assisSur(T, ASSISE(1.02), ECH.noe, 2), tete: [0.05, -0.12, 0.08], bg: [-1.05, -0.1, -0.9], bd: [-1.05, -0.1, -0.9] };
      return [sami(d, T, p, ry, q, F(st > 0.5 ? "joie" : "normal", "doux", st > 0.5 ? "sourire" : bouche > 0.6 ? "o" : "doux"), { pli: [0.5, 0.95], o: { posture: "assis" }, tenu: (L, s2) => fourchette(L, tr(s2.coudeD, [0, -0.52, 0.18], [0.1, 0, 0]), T) }), noe(d, T, pn, rn, qn, vis(T, 1, F("normal", "haut", "doux", [0, -0.3])), { o: { posture: "assis" } })];
    }
    // ================================================================ 6 Le gant arraché
    case "s6p1": case "s6p2": case "s6p3": {
      const rf = vers(NT, S) + 0.1, m = suit(J.noe6, T, ECH.noe, undefined, { g: 1 }), q0 = poseSami(d, T), tenu = T >= e.cede;
      let N0: { p: V3; ry: number; pose: Pose };
      const tete = regarde(NT, rf, ECH.noe, teteA(S, ECH.sami), 1);
      if (T < e.cede) {
        const u = borne((T - e.agrippe) / (e.cede - e.agrippe)), g = k01(T, e.agrippe - 0.26, e.agrippe), P1 = prise(d, T);
        let q = T < J.noe6.t1 + 0.24 ? { ...m.pose, tete } : tient(T, m.p, m.ry, ECH.noe, { tete: [tete[0], mel(tete[1], 0.12, u), 0], torse: mel(0.02, -0.26, u) - 0.03 * Math.sin(T * 17) * u, y: -0.1 * u }, 1);
        if (T >= J.noe6.t1 + 0.24) q = plante(m.p, m.ry, ECH.noe, q);
        q = saisir(m.p, m.ry, ECH.noe, q, { g: add(P1, [0.04, 0.0, 0.17]), d: add(P1, [0.04, -0.02, -0.17]) }, g);
        N0 = { p: m.p, ry: m.ry, pose: q };
      } else {
        const chute = k01(T, e.cede, e.cede + 0.12) * (1 - k01(T, e.cede + 0.4, e.cede + 0.75));
        N0 = pas(T, [m.p[0], 0, m.p[2]], NR, m.ry, rf + 0.12, e.cede, e.cede + 0.62, ECH.noe, { torse: -0.24 * chute + 0.04, tete: [tete[0] - 0.12, tete[1] + 0.05 + 0.1 * k01(T, e.c.s6p3 + 0.2, e.c.s6p3 + 0.7), 0] }, 1, 3);
        const main = mv(prise(d, e.cede), loc(NR, N0.ry, ECH.noe, [0, 1.5, 0.66]), k01(T, e.cede, e.cede + 0.4));
        N0.pose = saisir(N0.p, N0.ry, ECH.noe, N0.pose, { g: add(main, [0.02, 0, 0.16]), d: add(main, [0.02, 0, -0.16]) }, 1);
      }
      const rit = T < e.cede + 0.35, mort = k01(T, e.c.s6p3 + 0.15, e.c.s6p3 + 0.55);
      const fn = rit ? F("joie", T > e.agrippe ? "colere" : "doux", T > e.agrippe + 0.3 && T < e.cede ? "force" : "rire") : s === "s6p2" ? F("grand", "haut", "o", [0.1, 0.1]) : F("grand", mort > 0.5 ? "triste" : "haut", mort > 0.5 ? "triste" : "sourire", [mel(0.1, -0.2, mort), mel(-0.3, 0.3, mort)]);
      const fs = T < e.cede ? F("joie", "doux", "rire", [0.3, 0.2]) : s === "s6p1" ? F("grand", "haut", "o", [-0.5, 0.6]) : F("bas", "triste", "ferme", [-0.3, 0.6]);
      return [
        sami(d, T, q0.p, q0.ry, q0.pose, fs, { mainNue: tenu, sansBout: T >= e.bout, etire: tenu ? undefined : 0.05 + 0.4 * borne((T - e.agrippe) / (e.cede - e.agrippe)) ** 1.4, pli: [0.35, tenu ? 0.14 : 0.2] }),
        noe(d, T, N0.p, N0.ry, N0.pose, fn, { pliG: 0.9, pliD: 0.9, tenu: tenu ? (L, sq, t) => gantVide(L, sq, t, sursaut(t, e.cede, 9, 0.3)) : undefined }),
      ];
    }
    // ================================================================ 7 Depuis quand ?
    case "s7p1": case "s7p2": case "s7p3": case "s7p4": {
      const q = poseSami(d, T), rn = vers(NR, S) + 0.12, parN = s === "s7p2" ? dit(d, T, 6, 11, 12) : 0, parS = T >= e.c.s7p3 ? dit(d, T, 6, 14, 28) : 0;
      let qn = tient(T, NR, rn, ECH.noe, { tete: [regarde(NR, rn, ECH.noe, teteA(S, ECH.sami), 1)[0], -0.08 + 0.03 * parN, 0.03] }, 1);
      qn = saisir(NR, rn, ECH.noe, qn, { g: loc(NR, rn, ECH.noe, [0.16, 1.36, 0.6]), d: loc(NR, rn, ECH.noe, [-0.16, 1.36, 0.6]) }, 1);
      const fs = s === "s7p1" ? F(T < e.partout ? "bas" : "normal", "triste", "ferme", T < e.partout ? [-0.3, 0.5] : [0.6, 0]) : s === "s7p4" ? vis(T, 2, F("normal", "triste", "doux", [0.5, 0.1], [], 1)) : F("bas", "triste", "ferme", [0.5, 0.2]);
      return [
        sami(d, T, q.p, q.ry, q.pose, fs, { mainNue: true, sansBout: true, manche: k01(T, e.manche, e.manche + 0.65), col: k01(T, e.col, e.col + 0.45), ouv: parS, pli: [0.5, 0.14] }),
        noe(d, T, NR, rn, qn, vis(T, 1, F("grand", "inquiet", s === "s7p2" ? "o" : "triste", [0, -0.3])), { ouv: parN, pliG: 0.9, pliD: 0.9, tenu: (L, sq, t) => gantVide(L, sq, t, 0) }),
      ];
    }
    // ================================================================ 8 La vérité · 9 Moi non plus · 10 L'explosion
    case "s8p1": case "s8p2": case "s8p3": case "s9p1": case "s9p2": case "s10p1": case "s10p2": case "s10p3": {
      if (T >= e.boum + 1 / 60) return explosion(d, T);
      const q = poseSami(d, T), rn = vers(NV, S), parN = s === "s8p2" ? dit(d, T, 7, 9, 17) : 0, parS = s === "s9p2" ? dit(d, T, 8, 5, 13) : 0;
      const ap = s === "s8p1" ? pas(T, NR, NV, vers(NR, S) + 0.12, rn, e.pas8, e.pas8 + 0.75, ECH.noe, {}, 1, 3) : { p: NV, ry: rn, pose: tient(T, NV, rn, ECH.noe, {}, 1, s === "s8p2" ? 0.12 : 0) };
      const r = regarde(ap.p, ap.ry, ECH.noe, teteA(S, ECH.sami), 1), hesite = s === "s8p1" ? 1 - k01(T, e.pas8 - 0.35, e.pas8 + 0.1) : 0, dore = s === "s8p3" ? fen(T, e.or0 - 0.2, e.or0 + 0.3, e.or1 + 0.2, e.or1 + 0.6) : 0;
      let qn: Pose = { ...ap.pose, tete: [mel(r[0], 0.35, hesite), mel(r[1] + 0.04 * parN, 0.3, hesite), 0.04], torse: 0.05 * hesite, bg: [-0.15, 0.08, -0.3], bd: [-0.15, 0.08, -0.3] };
      if (s === "s8p2") qn.bd = mixM(qn.bd, [-1.0, -0.3, -1.85], k01(T, e.c.s8p2 + 0.1, e.c.s8p2 + 0.5));
      if (dore) qn.tete = [r[0], r[1] + 0.1 * dore, 0.06];
      if (s === "s10p1") { const a = k01(T, e.boum - 0.35, e.boum); qn.torse = -0.08 * a; }
      const larN: 0 | 1 | 2 = s === "s8p1" ? 0 : s === "s8p2" ? (T > e.c.s8p2 + 0.9 ? 2 : 1) : 1;
      const fn = s === "s8p1" ? F(hesite > 0.5 ? "bas" : "normal", "inquiet", hesite > 0.5 ? "pince" : "ferme", hesite > 0.5 ? [Math.sin(T * 2.3) > 0 ? 0.5 : -0.4, 0.5] : [0, -0.4]) : s === "s8p2" ? F("normal", "triste", "triste", [0, -0.4], [], larN) : s === "s8p3" ? F(T < e.or0 + 0.1 ? "ferme" : "grand", T < e.or1 ? "triste" : "haut", T < e.or1 ? "doux" : "doux", [T > e.or0 ? 0.8 : 0, 0.5], [], 1) : F("grand", "inquiet", s === "s10p1" ? "o" : "doux", [0, -0.4], [], 1);
      const parti = k01(T, e.c.s10p1 + 0.1, e.boum - 0.15), fs = s === "s8p1" || s === "s8p2" ? F("bas", "triste", "ferme", [0.2, 0.3], [], 1) : s === "s8p3" ? F("normal", "triste", "ferme", [0, 0.3], [], 1) : s === "s9p1" ? F("normal", "triste", "pince", [0, 0.4], [], 1) : s === "s9p2" ? F("normal", "triste", "triste", [0, 0.3], [], T > e.lueur ? 2 : 1) : F(parti > 0.5 ? "ferme" : "normal", "triste", "triste", [0, 0], [], 2);
      return [
        sami(d, T, q.p, q.ry, q.pose, fs, { mainNue: true, sansBout: true, manche: 1, col: 1, ouv: parS, pli: [0.45, 0.14] }),
        noe(d, T, ap.p, ap.ry, qn, vis(T, 1, fn), { ouv: parN, pliD: s === "s8p2" ? 0.8 : 0.4, tenu: s === "s8p1" ? undefined : undefined }),
      ];
    }
    // ================================================================ 11 Plus tard
    case "s11p1": case "s11p2": {
      const m = suit(J.noe11, T, ECH.noe, undefined, { amp: 0.75, g: 1 }), v = suit(J.sami11, T, ECH.sami, undefined, { g: 2 });
      const mo = k01(T, e.montre - 0.15, e.montre + 0.25) * (1 - k01(T, e.c.s11p2 - 0.05, e.c.s11p2)), to = k01(T, e.touche - 0.35, e.touche), rien = k01(T, e.rien - 0.1, e.rien + 0.3);
      const q: Pose = { ...m.pose };
      if (s === "s11p1") { q.bg = mixM(q.bg, [-1.05, 0.42, -1.75 + 0.12 * Math.sin(T * 9)], mo); q.bd = mixM(q.bd, [-0.42, 0.34, -1.2 - 0.08 * Math.sin(T * 9)], mo); q.tete = [0.04, mel(0.02, 0.1, mo), 0.05 * Math.sin(T * 3)]; }
      else {
        q.tete = [-0.06 + 0.1 * to, 0.04, 0.08 - 0.05 * rien]; q.bd = [-0.35, 0.18, -0.8];
        const cible = pt(squelette(m.p, m.ry, q, ECH.noe).tete, [1.34, -0.1 - 0.5 * rien, 0.62]);
        Object.assign(q, { bg: saisir(m.p, m.ry, ECH.noe, { ...q, bg: [-0.5, 0.3, -1.1] }, { g: cible }, to).bg });
      }
      const ri = Math.sin(T * 13) * 0.03, k2 = k01(T, e.stop11 + 0.1, e.stop11 + 0.5), qs: Pose = { ...v.pose, torse: (v.pose.torse ?? 0) + (0.06 + ri) * k2, tete: [0.1, 0.02 + ri * 2, 0.06], bg: mixM(v.pose.bg, [-0.55, -0.35, -1.55], k2), bd: mixM(v.pose.bd, [0.1, 0.5, -1.3], k2) };
      const fn = s === "s11p1" ? F(mo > 0.4 ? "joie" : "normal", "doux", mo > 0.4 ? "rire" : "sourire") : rien > 0.4 ? F("joie", "doux", "rire", [0, 0], ["joues"]) : F(to > 0.5 ? "grand" : "normal", "haut", "ferme", [0.9 * to, 0.4 * to]);
      return [noe(d, T, m.p, m.ry, q, fn, { gants: 2.05, pliG: s === "s11p2" ? 0.12 : 0.3, pliD: 0.3 }), sami2(T, v.p, v.ry, qs, F("joie", "doux", "rire", [0, 0], ["joues"]))];
    }
    default: { // s12p1, s12p2 : les deux frères côte à côte
      const rn = -0.12, rs = 0.22, g = s === "s12p2", parN = g ? dit(d, T, 11, 8, 15) : 0, mt = k01(T, e.montre21 - 0.25, e.montre21 + 0.05), coucou = fen(T, e.c.s12p1 + 0.1, e.c.s12p1 + 0.35, e.montre21 - 0.4, e.montre21 - 0.15);
      let qn = tient(T, NOE12, rn, ECH.noe, { tete: g ? [0.12, -0.02 + 0.03 * parN, 0.07 * k01(T, e.c.s12p2 + 0.7, e.c.s12p2 + 1.1)] : [mel(0.05, -0.1, mt), mel(0, -0.2, mt), 0.05], bg: mixM([-0.12, 0.12, -0.3], [-2.2, 0.35, -1.2 + 0.3 * Math.sin(T * 12)], coucou), bd: [-0.12, 0.1, -0.3] }, 1);
      if (!g) qn = { ...qn, bg: mixM(qn.bg, [-2.75, 0.02, -0.2], mt) };
      const qs = tient(T, SAMI12, rs, ECH.sami, { tete: g ? [0.55, 0.12, 0.05] : [mel(0.2, 0.05, mt), mel(0.02, -0.14, mt), -0.05], bg: [-0.12, 0.08, -0.35], bd: mixM([-0.1, 0.12, -0.3], [-2.7, 0.1, -0.3], mt * (g ? 0 : 1)) }, 3);
      return [noe(d, T, NOE12, rn, qn, vis(T, 1, F("normal", g ? "haut" : "doux", g ? "doux" : "sourire", [0, 0])), { ouv: parN, gants: g ? undefined : undefined }), sami2(T, SAMI12, rs, qs, vis(T, 2, F("joie", "doux", "sourire", [0.2, 0.2], ["joues"])))];
    }
  }
}
/** Après « tout a pété » : le souffle, le ralenti, puis les deux frères dans les éclats. */
function explosion(d: Donnees, T: number): ActeurM[] {
  const e = E(d), sm = tempsEclats(T - e.boum), rn = vers(NV, S), rb = vers(NB, S), ry = mel(1.2, CALIN_S_RY, k01(T, e.genoux - 0.4, e.genoux));
  // Sami : souffle coupé, il regarde ses mains, tombe à genoux
  const b = tient(T, S, ry, ECH.sami, {}, 3), p0 = poseSami(d, e.boum).pose, ouvre = lisse(sm / 0.16), mains = k01(T, e.c.s10p3 - 0.5, e.c.s10p3 + 0.35), kg = k01(T, e.genoux, e.genoux + 0.45), et = k01(T, e.court + 0.7, e.court + 1.05), fort = k01(T, e.serreFort, e.serreFort + 0.4), san = Math.sin(T * 8.5) * 0.02;
  let qs: Pose = { ...b, torse: mel(p0.torse ?? 0, 0.1, mains), tete: mv2(p0.tete ?? [0, 0, 0], [0.02, 0.4, 0], mains), bg: mixM(mixM(p0.bg, [-0.5, 0.75, -0.3], ouvre), [-0.42, 0.02, -1.5], mains), bd: mixM(mixM(p0.bd, [-0.5, 0.75, -0.3], ouvre), [-0.42, 0.02, -1.5], mains) };
  qs = plante(S, ry, ECH.sami, qs);
  if (kg > 0) qs = mixP(qs, { ...A_GENOUX, torse: 0.06 + san + 0.05 * fort, bg: qs.bg, bd: qs.bd, tete: [0.02, 0.18, 0] }, kg);
  // Noé : bras devant le visage, puis il court vers lui
  const J = trajets(d).noe10, m = suit(J, T, ECH.noe, undefined, { g: 1 }), rec = pas(sm, NV, NB, rn, rb, 0.03, 0.62, ECH.noe, {}, 1, 2);
  const baisse = k01(T, e.c.s10p3 + 0.1, e.c.s10p3 + 0.6), abri = lisse(sm / 0.1) * (1 - baisse), cours = T > e.court;
  let N0: { p: V3; ry: number; pose: Pose } = cours ? { p: m.p, ry: m.ry, pose: m.pose } : rec;
  let qn: Pose = { ...N0.pose };
  if (!cours) {
    qn.torse = -0.16 * abri + 0.04; qn.tete = [mel(regarde(NB, rb, ECH.noe, teteA(S, ECH.sami), 1)[0], 0.55, abri), 0.16 * abri, 0.1 * abri];
    const sq = squelette(N0.p, N0.ry, qn, ECH.noe);
    qn = saisir(N0.p, N0.ry, ECH.noe, qn, { g: pt(sq.tete, [-0.2, 0.62, 0.72]), d: pt(sq.tete, [-0.42, 0.05, 0.78]) }, abri);
  }
  // élan : les bras s'ouvrent grand avant de se refermer (ils ne traversent jamais l'autre)
  const ou1 = k01(T, e.court + 0.22, e.court + 0.52), ou2 = k01(T, e.court + 0.38, e.court + 0.66);
  if (ou1 > 0) { qn = { ...qn, bg: mixM(qn.bg, [-1.5, 0.95, -0.35], ou1), bd: mixM(qn.bd, [-1.5, 0.95, -0.35], ou1) }; qs = { ...qs, bg: mixM(qs.bg, [-0.9, 1.0, -0.4], ou2), bd: mixM(qs.bd, [-0.9, 1.0, -0.4], ou2) }; }
  const vS = squelette(S, ry, qs, ECH.sami), vN = squelette(N0.p, N0.ry, qn, ECH.noe);
  if (et > 0) { // l'étreinte : bras de Noé autour du cou, bras de Sami dans son dos, têtes côte à côte
    qn = { ...saisir(N0.p, N0.ry, ECH.noe, qn, { g: pt(vS.torse, [-0.8, 1.25, -0.34]), d: pt(vS.torse, [0.9, 0.88, -0.58]) }, et), tete: [mel(0, -0.34, et), mel(0, 0.12, et), mel(0, 0.09, et)], torse: 0.03 + 0.09 * et + san * 0.5 };
    qs = { ...saisir(S, ry, ECH.sami, qs, { g: pt(vN.torse, [-0.16, 0.9, -0.75]), d: pt(vN.torse, [0.77, 0.47, -0.45]) }, et), tete: [mel(0.02, -0.37, et), mel(0.18, 0.1, et), mel(0, -0.04, et)] };
  }
  const fn = !cours && abri > 0.3 ? F("ferme", "inquiet", "force", [0, 0], [], 1) : et > 0.4 ? F("ferme", "triste", "doux", [0, 0], [], 1) : F("grand", "haut", "o", [0, 0], [], 1);
  const fs = mains < 0.3 ? F("ferme", "triste", "triste", [0, 0], [], 2) : et > 0.4 ? F("ferme", "triste", "doux", [0, 0], [], 2) : kg > 0.4 ? F("normal", "triste", "triste", [0.2, 0], [], 2) : F("bas", "haut", "triste", [0, 0.5], [], 2);
  const lie = et > 0.02 || T > e.court + 0.45;
  return [
    sami2(T, S, ry, qs, fs, { pli: [0.22, 0.22], o: { posture: kg > 0.3 ? "genoux" : "debout", etat: lie ? { touche: ["noe"] } : undefined } as Partial<ActeurM> }),
    noe(d, T, N0.p, N0.ry, qn, fn, { pliG: 0.2, pliD: 0.2, o: { etat: lie ? { touche: ["sami"] } : undefined } }),
  ];
}
// ------------------------------------------------------------------ Petits objets tenus
export function gantVide(L: ListeO, sq: SqP, T: number, bal: number): void {
  const g = pt(sq.coudeG, [0, -0.5, 0]), dd = pt(sq.coudeD, [0, -0.5, 0]), m = mv(g, dd, 0.5), v = vers(dd, g);
  const M = tr(null, [m[0], m[1] + 0.32, m[2]], [0.55 * bal + 0.06 * Math.sin(T * 2.2), v - PI / 2, 0.12]);
  gant(L, M, 1, { pli: 0.12, mou: 1 });
  bx(L, [0, -0.17, 0], [0.4, 0.05, 0.4], "#0A090C", "sans", undefined, M, undefined, false);
}
export function boutDoigtMain(L: ListeO, M: M4, peau: string): void {
  const A = tr(M, [0, -0.6, 0.2], [0.3, 0, 0]);
  const p = pt(A, [0, 0, 0]);
  boutDoigt(L, p, [0.3, 0.4, 0.5], peau, 1.05);
}
function rouleau(L: ListeO, M: M4): void {
  cy(L, [0, 0, 0], [0.4, 0.13, 0.4], "#E8D08A", "lisse", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0, 0, 0], [0.22, 0.15, 0.22], "#8A6A3A", "papier", [PI / 2, 0, 0], M, undefined, false);
  bx(L, [0.14, 0.24, 0], [0.012, 0.3, 0.11], "#F0DDA0", "verre", [0, 0, -0.3], M, undefined, false);
}
function cabas(L: ListeO, sq: SqP): void {
  const p = pt(sq.coudeG, [0, -0.5, 0]);
  const M = tr(null, [p[0], p[1] - 0.5, p[2]], [0, 0.3, 0]);
  bx(L, [0, 0, 0], [0.56, 0.5, 0.3], "#E8B04A", "tissu", undefined, M, undefined, false);
  for (const z of [-0.12, 0.12]) bx(L, [0, 0.35, z], [0.3, 0.26, 0.03], "#B8782E", "tissu", undefined, M, undefined, false);
  for (let i = 0; i < 3; i++) cy(L, [-0.15 + i * 0.14, 0.36, 0], [0.09, 0.5, 0.09], ["#D8943E", "#5AA048", "#C87A2E"][i], "papier", [0, 0, 0.15 * (i - 1)], M, undefined, false);
}
function fourchette(L: ListeO, M: M4, T: number): void {
  bx(L, [0, -0.02, 0.12], [0.05, 0.05, 0.7], "#D8DEE6", "metal", undefined, M, undefined, false);
  for (let i = 0; i < 3; i++) bx(L, [-0.045 + i * 0.045, -0.02, 0.56], [0.022, 0.03, 0.2], "#D8DEE6", "metal", undefined, M, undefined, false);
  for (let i = 0; i < 6; i++) bx(L, [0.02 * Math.sin(i * 2), -0.05 + 0.03 * Math.cos(i * 2.4), 0.6 + 0.02 * (i % 2)], [0.2, 0.05, 0.05], i % 2 ? "#F2D07A" : "#E8BC5A", "lisse", [i * 0.5, i * 1.1, 0], M, undefined, false);
  for (let i = 0; i < 2; i++) bx(L, [-0.05 + 0.1 * i, -0.2 - 0.02 * Math.sin(T * 5 + i), 0.6], [0.03, 0.26, 0.03], "#F2D07A", "lisse", undefined, M, undefined, false);
}
/** Main qui tient la poêle (monde). */
export function mainPoele(d: Donnees, T: number): V3 {
  const e = E(d), c = (t0: number) => fen(T, t0 - 0.25, t0 - 0.08, t0 - 0.02, t0 + 0.14) * -0.18 + fen(T, t0 - 0.02, t0 + 0.05, t0 + 0.12, t0 + 0.35) * 0.28;
  return add(loc([-0.55, 0, 0.1], 0.42, ECH.sami, [-0.28, 1.36, 0.74]), [0, c(e.crepe1) + c(e.crepe2), 0]);
}
/** Loupe droite, verre face à la direction `ry`. */
const vise2 = (p: V3, ry: number): M4 => tr(null, p, [0, ry, 0.18]);
export { alea, bande, type Sq };
