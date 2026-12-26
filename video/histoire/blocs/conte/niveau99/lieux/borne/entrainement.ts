/**
 * Lieu « borne », version 2 du film : l'entraînement (trou « entrainement », 16 s, docs/NIVEAU-99-COMBATS.md, partie 5). PUR.
 * « Le jour, j'donnais. La nuit, j'frappais. Le même mur. Mille fois. Et à chaque fois, j'comptais. Une seconde. Deux. Trois. Quatre. »
 * Une cour derrière chez lui : le même mur, le même cadre, la nuit, le matin, la pluie ; la fissure grandit à chaque coup. Au « quatre », le mur s'effondre et la tour est derrière.
 * Nino regarde vers −z ; la face du mur est à z = 0,35. `x` d'un plan = secondes après le début (imprimé) de « besoin. » (scène 2, mot 46).
 */
import { bouffee } from "../bako/objets";
import { impacts, lampadaire, maison, nuance, pluie, repere, sol as dalle } from "../../../atelier/decors";
import { bx, cy, liste, type ListeO } from "../../../atelier/dessin";
import type { Eclairage } from "../../../atelier/Scene";
import type { CtxGen } from "../../../../types";
import { PI, alea, borne, k01, lisse, mel, tr, type Pose, type V3 } from "../../../fleurs/poses";
import { saisir } from "../../../physique/mouvement";
import { F, HEURE, N, PF, chiffre, lueur, m3, ou, perso, plus3, t, tourLoin, trou, vise, vue, type ActeurM, type Cam, type Cam3, type Donnees, type EtatA, type Face, type PlanLong } from "../../commun";
import { Q, add, arrets, aspire, choc, cratere, etoile, gravats, joue, lance, lueurPoing, type Arret, type Cle } from "../../combat";
import { bandes } from "../../tenues";

const E = 0.72, Z_FACE = 0.35;
type Id = "jour" | "nuit" | "poing" | "matin" | "pluie" | "bande" | "tombe" | "une" | "deux" | "trois" | "quatre" | "tour";
/** [plan, départ, coups [instant, main]] ; tout en secondes après « besoin. ». */
const PLANS: ReadonlyArray<readonly [Id, number, ReadonlyArray<readonly [number, "g" | "d"]>]> = [
  ["jour", 1.93, []], ["nuit", 3.73, [[4.2, "d"], [4.62, "g"]]], ["poing", 4.87, [[5.15, "d"]]], ["matin", 5.55, [[5.87, "d"], [6.31, "g"]]], ["pluie", 6.65, [[6.9, "d"], [7.33, "g"]]], ["bande", 7.61, []],
  ["tombe", 8.53, [[8.75, "d"]]], ["une", 9.53, [[9.95, "d"]]], ["deux", 10.53, [[10.83, "g"]]], ["trois", 11.29, [[11.6, "d"]]], ["quatre", 12.03, [[12.42, "d"]]], ["tour", 13.05, []],
];
const FIN = 17.02;
/** Le carton « NINO · NIVEAU 9 » : le mur est par terre, l'image se fige (début, reprise). */
const CARTON = [15.72, 16.74] as const;
const gele = (d: Donnees, T: number): number => { const o = o0(d), u = T - o; return u > CARTON[0] && u < CARTON[1] ? o + CARTON[0] : T; };
const o0 = (d: Donnees): number => (trou(d, "entrainement")[0] < Infinity ? t(d, 2, 46) - 0.13 : Infinity);
/** Quel plan de l'entraînement est à l'image (null : aucun). */
export function plan(d: Donnees, T: number): (typeof PLANS)[number] | null { const u = T - o0(d) + 1e-3; if (!(u >= PLANS[0][1]) || u >= FIN) return null; let q = PLANS[0]; for (const x of PLANS) if (u >= x[1]) q = x; return q; }
/** Dans la cour (tous les plans, sauf le premier qui reste à la Borne). */
export const enCour = (d: Donnees, T: number): boolean => { const q = plan(d, T); return !!q && q[0] !== "jour"; };
/** Instants pour les sons : chaque coup [instant, force 0..1], la chute, l'effondrement. */
export function instantsE(d: Donnees): { coups: Array<[number, number]>; debut: number; bande: number; chute: number; pluie: [number, number]; quatre: number; tombe: number; carton: number; fin: number } {
  const o = o0(d), c = PLANS.flatMap(([, , l]) => l.map(([x]) => x)); return { coups: c.map((x, i) => [o + x, i / (c.length - 1)]), debut: o + 3.73, bande: o + 7.61, chute: o + 9.0, pluie: [o + 6.65, o + 7.61], quatre: o + 12.42, tombe: o + 12.62, carton: o + CARTON[0], fin: o + FIN };
}

/** Pour scripts/longue/instants.ts (la musique de la montée). */
export const D4 = instantsE;

// ------------------------------------------------------------------ Le mur
const H_R = 0.62, RANGS = 9, W: V3 = [0.05, 1.08, Z_FACE];
type Bloc = { x: number; y: number; l: number; g: number; c: string; reste: boolean };
const BLOCS: Bloc[] = (() => {
  const B: Bloc[] = [], C = ["#A7AFC2", "#B4BBCB", "#99A2B8", "#ADB6C6"];
  for (let j = 0; j < RANGS; j++) { let x = -4.3 - 0.7 * alea(j * 5), i = 0; while (x < 4.3) { const l = 0.95 + 0.75 * alea(j * 17 + i * 3), x1 = Math.min(4.4, x + l), m = (x + x1) / 2, y = (j + 0.5) * H_R; if (x1 > -4.3) B.push({ x: m, y, l: x1 - x, g: j * 40 + i, c: C[Math.floor(alea(j * 13 + i * 7) * 4)], reste: Math.abs(m) > 2.75 + 0.24 * j || (j === 0 && Math.abs(m) > 1.5) }); x = x1; i++; } }
  return B;
})();
/** Jusqu'où la fissure a couru : elle avance à chaque coup, dans l'ordre du montage. */
const KF = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.41, 0.48, 0.6, 0.74, 0.88, 1];
function fissure(d: Donnees, T: number): number { const u = T - o0(d), H = PLANS.flatMap(([, , l]) => l.map(([x]) => x)); let k = 0.05; H.forEach((h, i) => { k = mel(k, KF[i], 1 - (1 - borne((u - h) / 0.12)) ** 3); }); return k; }
/** Le temps de l'effondrement : figé sur le coup, puis au ralenti une seconde, puis à l'heure. */
const chute = (d: Donnees, T: number): number => { const u = T - o0(d) - 12.52; return u <= 0 ? 0 : u < 1.5 ? 0.62 * u : 0.93 + (u - 1.5); };
export function murE(L: ListeO, d: Donnees, T1: number): void {
  const T = gele(d, T1);
  if (plan(d, T)?.[0] === "une") return; // la caméra est DANS le mur
  const u = chute(d, T);
  for (const b of BLOCS) {
    const s: V3 = [b.l - 0.02, H_R - 0.02, 0.7 + 0.1 * (alea(b.g) - 0.5)];
    if (u <= 0 || b.reste) { bx(L, [b.x, b.y, 0], s, b.c, "pierre", undefined, null, undefined, "mur"); continue; }
    const r = Math.hypot(b.x - W[0], b.y - W[1]), t0 = 0.05 * r + 0.07 * alea(b.g * 3) + (b.y > W[1] ? 0.0 : 0.1), v = u - t0, a = 3.4 / (0.8 + r), m = lance([b.x, b.y, 0], [(b.x - W[0]) * 0.45 * a + 0.8 * (alea(b.g * 5) - 0.5), 1.3 * a * alea(b.g * 7) + 0.25 * (b.y - W[1]), -(1.4 + 2.1 * a * (0.5 + alea(b.g * 11)))], v, 0.24 + 0.14 * alea(b.g * 13), 10);
    bx(L, m.p, s, b.c, "pierre", [-m.r * (1.1 + 1.6 * alea(b.g * 17)), m.r * 0.8 * (alea(b.g * 19) - 0.5), m.r * 1.7 * (alea(b.g * 23) - 0.5)], null, undefined, false);
  }
}

// ------------------------------------------------------------------ La cour
let FIXE: ListeO | undefined;
export function cour(): ListeO {
  if (FIXE) return FIXE; const L = liste(); FIXE = L;
  dalle(L, 0, 0, 60, 60, "#8E97AE", "pave", 0, 0.4); for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) if (alea(i * 7 + j * 3) > 0.35) bx(L, [-4 + i, 0.004, 1.2 + j * 1.1 + 0.3 * (i % 2)], [0.9, 0.02, 0.98], nuance("#9AA4BA", 0.92 + 0.16 * alea(i * 5 + j)), "pierre", undefined, null, undefined, false);
  for (const s of [-1, 1]) { // les deux murs de côté, plus bas, avec leur couronnement
    bx(L, [s * 4.75, 1.7, 5.2], [0.6, 3.4, 10.6], "#97A1B8", "pierre", undefined, null, undefined, "mur de côté"); bx(L, [s * 4.75, 3.48, 5.2], [0.86, 0.18, 10.8], "#B9C2D2", "pierre", undefined, null, undefined, false);
    for (let i = 0; i < 9; i++) bx(L, [s * 4.42, 0.45 + 0.9 * (i % 3), 1.0 + i * 1.05], [0.08, 0.4, 0.86], nuance("#8792AC", 0.94 + 0.12 * alea(i * 3 + s)), "pierre", undefined, null, undefined, false);
  }
  maison(L, repere([0.2, 0, 11.4], PI), { l: 9.4, h: 6.6, p: 5, c: "#A9BBD4", toit: "#5E7396", volets: "#5F86B8", porte: "#3E6A98", cheminee: false, lum: (k: number) => (k % 3 === 1 ? 0.7 : 0) } as Parameters<typeof maison>[2]);
  lampadaire(L, [-3.5, 0, 2.6], PI / 2 + 0.3, 1, 4.6);
  for (const [x, z, e, r] of [[3.5, 1.3, 0.86, 0.2], [3.75, 2.25, 0.7, -0.3], [3.55, 1.35, 0.6, 0.6]] as const) { const y = e === 0.6 ? 0.86 + 0.3 : e / 2; bx(L, [x, y, z], [e, e, e], "#7F8DA8", "bois", [0, r, 0], null, undefined, "caisse"); for (const q of [-1, 1]) bx(L, [x, y + q * e * 0.36, z], [e + 0.04, e * 0.14, e + 0.04], "#9BA8C0", "bois", [0, r, 0], null, undefined, false); }
  // le manteau de son frère, plié sur la caisse : la nuit, il s'entraîne sans
  { const C = "#1E2F6C", G = "#B9CBEE", x = 3.72, z = 2.25; bx(L, [x, 0.75, z], [0.78, 0.1, 0.66], C, "laine", [0, -0.3, 0], null, undefined, "manteau"); bx(L, [x - 0.05, 0.83, z + 0.02], [0.6, 0.08, 0.5], "#24387C", "laine", [0, -0.1, 0.03], null, undefined, false); bx(L, [x - 0.36, 0.43, z + 0.14], [0.05, 0.66, 0.5], C, "laine", [0.04, -0.3, -0.05], null, undefined, false); bx(L, [x - 0.4, 0.13, z + 0.14], [0.05, 0.05, 0.5], G, "laine", [0.04, -0.3, -0.05], null, undefined, false); bx(L, [x - 0.1, 0.885, z + 0.05], [0.34, 0.03, 0.1], G, "laine", [0, -0.1, 0.03], null, undefined, false); bx(L, [x - 0.14, 0.46, z + 0.36], [0.17, 0.56, 0.12], "#24387C", "laine", [-0.05, -0.3, 0.06], null, undefined, false); }
  cy(L, [-3.7, 0.42, 1.2], [0.62, 0.84, 0.62], "#6F7FA0", "metal", undefined, null, undefined, "tonneau"); for (const y of [0.18, 0.66]) cy(L, [-3.7, y, 1.2], [0.66, 0.06, 0.66], "#A9B6CC", "metal", undefined, null, undefined, false);
  // derrière le mur : un quartier bas, les toits, la rue qui file vers la tour
  [[-9.5, -13, 0.5, 6.2], [-6.8, -21, 0.35, 7.4], [9.8, -12, -0.5, 6.0], [8.2, -20.5, -0.35, 7.0], [-7.4, -30, 0.2, 7.8], [8.6, -30, -0.2, 7.2]].forEach(([x, z, ry, h], i) => maison(L, repere([x, 0, z], ry), { l: 7.6, h, p: 5, c: ["#A5B2CC", "#B8BDD6", "#9FB4CC"][i % 3], toit: ["#53688E", "#62709A"][i % 2], volets: "#6C86B4", porte: "#4A6A98", cheminee: false, lum: (k: number) => (alea(i * 7 + k * 3) > 0.6 ? 0.5 : 0) } as Parameters<typeof maison>[2]));
  return L;
}

// ------------------------------------------------------------------ Nino
const PD = 1.02, ZN = 1.24;
const pieds = (p: V3, a = 1): Cle["pieds"] => ({ g: [p[0] - 0.17, 0, p[2] - 0.24 * a], d: [p[0] + 0.19, 0, p[2] + 0.36 * a], td: 0.5 * a });
const GARDE: Pose = Q({ y: -0.12, torse: 0.16, tete: [0, -0.08, 0], bg: [-1.3, 0.1, -1.0], bd: [-1.0, 0.2, -1.5] });
const FRAPPE: Pose = Q({ y: -0.16, torse: 0.34, tete: [0, -0.28, 0], bg: [-0.8, 0.25, -1.6], bd: [-0.8, 0.25, -1.6] });
function cles(o: number, coups: ReadonlyArray<readonly [number, "g" | "d"]>, a: number, force = 1): Cle[] {
  const P: V3 = [0, 0, ZN], C: Cle[] = [{ t: o + a - 0.6, p: P, ry: PI, q: GARDE, pieds: pieds(P) }];
  for (const [x, m] of coups) {
    const s = m === "d" ? 1 : -1, h = o + x, av: V3 = [0.05 * s, 0, PD], cible: V3 = [W[0] + 0.02 * s, W[1] + 0.04 * alea(x * 9), Z_FACE + 0.1], arme: V3 = [0.4 * s, 1.0, ZN + 0.42 * force];
    C.push({ t: h - 0.28, p: P, ry: PI, q: GARDE, pieds: pieds(P) }, { t: h - 0.09, p: [-0.03 * s, 0, ZN + 0.1 * force], ry: PI + 0.62 * s * force, q: { ...GARDE, y: -0.2, torse: 0.1 }, pieds: pieds(P), mains: { [m]: arme }, e: "arrive" },
      { t: h, p: av, ry: PI - 0.42 * s, q: FRAPPE, pieds: pieds(P), mains: { [m]: cible }, e: "part" }, { t: h + 0.1, p: av, ry: PI - 0.42 * s, q: FRAPPE, pieds: pieds(P), mains: { [m]: cible } }, { t: h + 0.3, p: P, ry: PI, q: GARDE, pieds: pieds(P), e: "arrive" });
  }
  return C.sort((q, r) => q.t - r.t);
}
const ASSIS: Pose = Q({ y: -0.79, torse: -0.3, tete: [0, 0.3, 0], jg: [-1.42, 0.16, 0.42], jd: [-1.2, 0.18, 0.95], bg: [0.75, 0.42, -0.1], bd: [0.75, 0.42, -0.1] });
const GENOU: Pose = Q({ y: -0.42, torse: 0.42, tete: [0, -0.25, 0], jg: [-1.5, 0.05, 1.5], jd: [0.2, 0.05, 1.45], bg: [-0.5, 0.25, -0.9], bd: [0.1, 0.3, -0.3] });
export function ninoCour(d: Donnees, T1: number): ActeurM[] {
  const T0 = gele(d, T1);
  const q = plan(d, T0)!, id = q[0], o = o0(d), gel: Arret[] = q[2].map(([x]) => [o + x, id === "quatre" ? 0.1 : id === "une" || id === "deux" || id === "trois" ? 0.066 : 0.034, 0.14] as const), T = arrets(T0, gel), u = T - o;
  const force: Face = F("plisse", "colere", "force"), avant = F("normal", "colere", "ferme"), dernier = q[2][q[2].length - 1]?.[0] ?? 0, h = o + dernier;
  let C: Cle[] = cles(o, q[2], q[1], id === "quatre" ? 1.3 : id === "une" || id === "deux" || id === "trois" ? 1.12 : 1), f: Face = u < dernier + 0.22 ? force : avant, ry = PI;
  if (id === "tombe") { // le coup le renvoie : il tombe assis, une main par terre, et il se relève
    const A: V3 = [0.12, 0, 2.05], G: V3 = [0.06, 0, 1.75]; C = C.filter((c) => c.t <= h + 0.05); C.push({ t: h + 0.3, p: A, ry: PI, q: ASSIS, arc: 0.12, e: "arrive" }, { t: h + 0.46, p: A, ry: PI, q: { ...ASSIS, tete: [0, 0.05, 0] } }, { t: h + 0.68, p: G, ry: PI, q: GENOU, e: "doux" }, { t: h + 0.86, p: [0, 0, 1.4], ry: PI, q: GARDE, pieds: pieds([0, 0, 1.4]), e: "doux" });
    f = u < dernier + 0.05 ? force : u < dernier + 0.42 ? F("plisse", "inquiet", "pince") : avant;
  }
  if (id === "quatre") C = C.map((c) => (c.t > h + 0.05 ? { ...c, t: c.t + 0.5 } : c)); // le poing reste dans la pierre
  if (id === "tour") { // il a encore le bras tendu ; il le laisse tomber, il se redresse, il regarde la tour
    const P: V3 = [0, 0, PD], D: Pose = Q({ y: -0.01, torse: 0.02, tete: [0.12, -0.34, 0], bg: [0.05, 0.14, -0.2], bd: [0.05, 0.14, -0.2] }), p1 = { g: [-0.17, 0, ZN - 0.24] as V3, d: [0.19, 0, ZN + 0.2] as V3 };
    C = [{ t: o + 12.9, p: P, ry: PI - 0.42, q: FRAPPE, pieds: pieds([0, 0, ZN]), mains: { d: [W[0], W[1], Z_FACE + 0.1] } }, { t: o + 14.0, p: P, ry: PI - 0.42, q: FRAPPE, pieds: pieds([0, 0, ZN]), mains: { d: [W[0], W[1], Z_FACE + 0.1] } }, { t: o + 15.2, p: [0, 0, ZN - 0.02], ry: PI - 0.1, q: { ...D, torse: 0.02 + 0.03 * Math.sin(T * 3.2) }, pieds: p1 }];
  }
  let e = joue(T, C, E);
  if (id === "bande") { // face à nous : il enroule la bande autour de son poing droit, puis il le ferme
    const P: V3 = [0, 0, 2.2], v = u - q[1], a = v * 13, m: V3 = [P[0] - 0.02, 1.0 - 0.02 * Math.sin(a), P[2] - 0.5], tour = 1 - k01(v, 0.62, 0.72), R = 0.17; ry = PI - 0.12; f = F("normal", "colere", "ferme", [0, 0.25]);
    let p: Pose = saisir(P, ry, E, { ...GARDE, tete: [0, 0.42 - 0.3 * k01(v, 0.68, 0.86), 0], torse: 0.12 }, { d: m }); p = saisir(P, ry, E, p, { g: add(m, [-0.12 * tour - 0.2 * (1 - tour), R * Math.sin(a) * tour - 0.1 * (1 - tour), -0.04 + R * Math.cos(a) * tour]) }); e = { p: P, ry, rx: 0, pose: p, tour: [0, 0, 0] };
  }
  const tours = id === "bande" ? 1 + Math.floor(borne((u - q[1]) / 0.6) * 5) : u > 8 ? 6 : 0, serre = id === "bande" ? lisse((u - q[1] - 0.66) / 0.12) : 0;
  return [perso("nino", e.p, e.ry, e.pose, f, { n: 9, rx: e.rx, habit: { tenue: 0 }, etat: { touche: ["mur"], glisse: true }, plus: (L, sq) => { if (!tours) return; for (const M of [sq.coudeD, ...(id === "bande" ? [] : [sq.coudeG])]) { bandes(L, M, -0.08, -0.34, 0.41, 0.42, Math.min(5, tours), "#EEF1F6"); bx(L, [0, -0.43, 0.01], [0.365, 0.2 + 0.03 * serre, 0.375], "#EEF1F6", "tissu", undefined, M, undefined, false); } } })];
}

// ------------------------------------------------------------------ Lumières
const NUIT: Eclairage = { ...HEURE.nuit, envI: 0.38, hemi: ["#A6BAF6", "#535C84", 0.95], soleil: { dir: [-0.5, 0.75, 0.55], c: "#BCCCFF", i: 1.7, ombre: 0.55 }, lampes: [{ p: [-2.6, 4.2, 2.7], c: "#DCE8FF", i: 13, dd: 11 }] };
const MATIN: Eclairage = { ...HEURE.matin, soleil: { dir: [0.5, 0.55, 0.62], c: "#FFE9D6", i: 2.3, ombre: 0.6 } };
const PLUIE: Eclairage = { ...HEURE.pluie, hemi: ["#CEDCEE", "#7E889A", 1.0], lampes: [{ p: [-2.6, 4.2, 2.7], c: "#E6EEFF", i: 7, dd: 11 }] };
const SOIR: Eclairage = { ...HEURE.soir, envI: 0.46, lampes: [{ p: [-1.6, 2.6, 0.9], c: "#FFE2CC", i: 10, dd: 9 }] };
export function lumiereE(d: Donnees, T: number): Eclairage {
  const id = plan(d, T)![0]; if (id === "matin") return MATIN; if (id === "pluie") return PLUIE; if (id === "bande") return SOIR;
  const u = T - o0(d) - 12.42, k = k01(u, 0, 0.1) * (1 - 0.7 * k01(u, 0.3, 1.2)); return k > 0.02 ? { ...NUIT, lampes: [{ p: [W[0], W[1] + 0.3, Z_FACE + 0.7], c: "#CFE4FF", i: Math.round(16 * k), dd: 8 }, ...NUIT.lampes!] } : NUIT;
}

// ------------------------------------------------------------------ Effets
const M_MUR = tr(null, [W[0], W[1], Z_FACE + 0.055]);
export function effetsE(L: ListeO, d: Donnees, T1: number, cam: Cam3, A: ActeurM[]): void {
  const T = gele(d, T1);
  const q = plan(d, T)!, id = q[0], o = o0(d), u = T - o, k = fissure(d, T), n = A[0], c = chute(d, T), fort = id === "une" || id === "deux" || id === "trois" || id === "quatre";
  tourLoin(L, [31, -2, -84], { a20: 1, a40: 0.6, a60: 0.6, ech: 0.7, ry: -0.2, cam: cam.pos, T });
  const lum = id === "quatre" ? 0.5 + 1.1 * k01(u, 12.42, 12.5) : fort ? 0.55 * Math.max(0, 1 - (u - q[2][0][0]) / 0.5) * (u > q[2][0][0] ? 1 : 0) : 0;
  if (c <= 0 && id !== "une") { etoile(L, M_MUR, 4.4, k, 11, { n: 10, e: 0.075 + 0.05 * k, lum: lum > 0.05 ? lum : 0, dans: (p) => Math.abs(p[0]) < 4.3 && p[1] > 0.04 && p[1] < RANGS * H_R }); cratere(L, M_MUR, 0.14 + 0.24 * k, 0.4 + 0.6 * k, 5, "#A7AFC2"); }
  if (id === "une") { const x = u - q[2][0][0]; if (x > 0) etoile(L, tr(null, [W[0], W[1], Z_FACE - 0.1], [0, PI, 0]), 2.6, k01(x, 0, 0.1), 23, { n: 11, e: 0.035, lum: 1.0 }); }
  for (const [x, m] of q[2]) { const v = u - x; if (v < 0) continue; const f = id === "quatre" ? 2.2 : fort ? 1.35 : 0.8; if (id !== "une") { gravats(L, [W[0], W[1], Z_FACE + 0.15], v, { n: Math.round(12 * f), v: 1.7 * f, dir: [0, 1.2, 1.7 * f], e: 0.1 * f, g: Math.round(x * 100), reste: 2.4 }); bouffee(L, [W[0], W[1] - 0.2, Z_FACE + 0.2], v, { n: Math.round(9 * f), r: 0.7 * f, dir: [0, 0.1, 0.5 * f], duree: 0.6, g: Math.round(x * 31), e: 0.2 * f }); } void m; }
  if (id === "trois" || id === "quatre") for (let i = 0; i < 16; i++) { const v = u - q[2][0][0] - 0.05 * alea(i); if (v < 0 || v > 1.4) continue; const x = -3 + 6 * alea(i * 7), y0 = 2.5 + 3 * alea(i * 3); bx(L, [x, Math.max(0.05, y0 - 5 * v * v), Z_FACE + 0.25 + 0.3 * alea(i * 5)], [0.09, 0.08, 0.09], "#B4BBCB", "pierre", [v * 7, i, 0], null, undefined, false); } // la poussière et les éclats tombent du haut du mur
  if (id === "pluie") { pluie(L, T, { c: [0, 3, 3.2], s: [9, 7, 6.4] }, 260, "#DDE9F6", 0.1, 12); impacts(L, T, { c: [0, 0.03, 3.4], s: [8.4, 0, 6] }, 40, "#E6F0FA"); }
  if (id === "tombe") bouffee(L, [0.12, 0.02, 2.1], u - q[2][0][0] - 0.27, { n: 12, r: 0.9, duree: 0.7, g: 71, e: 0.2, plat: true });
  if ((id === "une" || id === "quatre") && u < q[2][0][0]) { const x = k01(u, q[1], q[2][0][0] - 0.1), p = ou(n, "poingD"); aspire(L, p, T, 0.75 * x, { r: 2.6, n: 26, pierres: id === "quatre" ? 18 : 8, c: [0, 0, ZN] }); lueurPoing(L, p, T, 0.7 * x, 0.42); lueur(L, p, cam.pos, 0.8, 0.35 * x); }
  if (c > 0) { // la poussière du mur : au pied, puis elle s'ouvre et laisse voir la tour
    for (let i = 0; i < 7; i++) bouffee(L, [-3 + i, 0.15, -0.9 - 1.3 * alea(i * 3)], c - 0.42 - 0.07 * Math.abs(i - 3), { n: 13, r: 1.7, dir: [0.4 * (i - 3), 0.5, 0.9], duree: 1.9, g: 300 + i * 20, e: 0.5 });
    bouffee(L, [W[0], W[1], -0.5], c, { n: 18, r: 1.9, dir: [0, 0.3, -1.6], duree: 1.3, g: 500, e: 0.5 });
  }
  chiffre(L, n, 9, T, cam, { id: "nino" });
}

// ------------------------------------------------------------------ Les plans
const im = (T: number) => Math.round(T * 30) / 30;
const D = (c: CtxGen): Donnees => N(c);
const vu = (pos: V3, s: V3, fov: number, sx: number, sy: number, flou: number, bru: [string, number, number]): EtatA => ({ ...vue(vise(pos, s, fov, sx, sy) as Cam, s, { flou }), brouillard: bru });
const BN: [string, number, number] = ["#46609C", 24, 170], BM: [string, number, number] = ["#DCE6F4", 40, 220], BP: [string, number, number] = ["#A9B8CC", 16, 80], BS: [string, number, number] = ["#7F92C4", 20, 150];
const X0 = Object.fromEntries(PLANS.map(([id, x, l]) => [id, { x, h: l.map((q) => q[0]) }])) as Record<Id, { x: number; h: number[] }>;
/** Le choc du dernier coup du plan. */
const sec = (c: CtxGen, id: Id, a: number): V3 => { const o = o0(D(c)); return X0[id].h.reduce<V3>((s, h) => add(s, choc(im(c.T), o + h, a)), [0, 0, 0]); };
const E1 = (id: Id, titre: string, f: (c: CtxGen, k: number) => EtatA): PlanLong => ({ ...PF("borne", `ENT-${id}`, titre, [2, 46], (c) => f(c, lisse(c.p))), dt: X0[id].x + 0.06, vif: true } as PlanLong);
/** Le même cadre, trois fois : seule l'heure change. */
const MEME = (c: CtxGen, id: Id, k: number, z: number, b: [string, number, number]): EtatA => vu(plus3(m3([1.95, 1.3, z], [1.75, 1.25, z - 0.35], k), sec(c, id, 0.05)), [-0.15, 1.5, 0.5], 46, 0.5, 0.5, 0.06, b);
export const PLANS_E: PlanLong[] = [
  E1("jour", "Le jour, j'donnais : sa main dans la pierre, encore une bille qui part", (c, k) => ({ ...vue(vise(m3([-2.6, 1.7, 5.4], [-2.1, 1.75, 4.9], k), [0.3, 1.75, 1.35], 40, 0.5, 0.5) as Cam, [0.3, 1.75, 1.35], { flou: 0.2 }), brouillard: ["#DCE6F4", 52, 240] })),
  E1("nuit", "La nuit, j'frappais : la cour, le mur, un premier coup, puis un autre", (c, k) => MEME(c, "nuit", k, 5.2, BN)),
  E1("poing", "Son poing contre la pierre : une petite fissure", (c, k) => vu(plus3(m3([1.55, 1.25, 1.5], [1.35, 1.2, 1.35], k), sec(c, "poing", 0.05)), [0.05, 1.12, 0.62], 44, 0.46, 0.5, 0.35, BN)),
  E1("matin", "Le même mur : le même cadre, au matin", (c, k) => MEME(c, "matin", k, 5.0, BM)),
  E1("pluie", "Mille fois : le même cadre, sous la pluie", (c, k) => MEME(c, "pluie", k, 4.8, BP)),
  E1("bande", "Et à chaque fois : il bande son poing, et il le ferme", (_c, k) => vu(m3([-0.4, 1.3, 0.5], [-0.3, 1.26, 0.62], k), [-0.02, 1.2, 1.85], 58, 0.5, 0.5, 0.4, BS)),
  E1("tombe", "J'comptais : le coup le renvoie, il tombe, il se relève", (c, k) => vu(plus3(m3([3.7, 0.95, 3.3], [3.45, 0.85, 3.0], k), sec(c, "tombe", 0.06)), [0, 0.95, 1.3], 48, 0.5, 0.52, 0.12, BN)),
  E1("une", "Une seconde : vu de l'intérieur du mur, son poing arrive sur nous", (c, k) => vu(plus3(m3([0.1, 1.1, -1.35], [0.08, 1.12, -1.05], k), sec(c, "une", 0.07)), [0.0, 1.22, 1.1], 48, 0.5, 0.5, 0.2, BN)),
  E1("deux", "Deux : la fissure grimpe", (c, k) => vu(plus3(m3([-2.7, 1.2, 2.5], [-2.45, 1.3, 2.3], k), sec(c, "deux", 0.08)), m3([0, 1.35, 0.5], [0, 1.75, 0.45], k), 52, 0.5, 0.5, 0.12, BN)),
  E1("trois", "Trois : elle touche le haut du mur, les éclats pleuvent", (c, k) => vu(plus3(m3([1.0, 0.42, 3.4], [0.8, 0.36, 3.1], k), sec(c, "trois", 0.1)), [0.05, 2.0, 0.4], 58, 0.5, 0.5, 0.06, BN)),
  E1("quatre", "Quatre : tout son poids, le poing entre dans la pierre, la lumière passe", (c, k) => vu(plus3(m3([3.0, 0.95, 2.9], [2.55, 0.95, 2.5], k), sec(c, "quatre", 0.14)), [0.05, 1.4, 0.72], 54, 0.5, 0.5, 0.1, BN)),
  E1("tour", "Le mur s'effondre : la tour est derrière ; NINO, niveau 9", (c) => { const u = gele(D(c), im(c.T)) - o0(D(c)), k = lisse((u - 13.05) / 3.97), v = im(c.T) - o0(D(c)); return { ...vu(plus3(m3([-0.75, 0.75, 5.4], [-0.5, 0.95, 4.6], k), sec(c, "tour", 0)), m3([1.6, 2.3, -4], [2.1, 3.1, -4], k), 56, 0.5, 0.52, 0.04, BN), ...(v >= CARTON[0] && v < CARTON[1] ? { carton: { nom: "NINO", niveau: "NIVEAU 9", k: v - CARTON[0], cote: "d" } } : {}) } as EtatA; }),
];
