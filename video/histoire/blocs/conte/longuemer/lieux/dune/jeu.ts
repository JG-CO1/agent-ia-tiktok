/** Lieu « dune » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Jusqu'à « retourné » (scène 5, mot 53), tout le monde regarde la mer ; ensuite, lui seul regarde la ville. */
import { bx, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, jambeVers, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type Trajet } from "../../../physique/mouvement";
import { CABANE, ECH, F, FACE, FACE_MER, KIOSQUE, PROM, STYLES, Y_PROM, Z_CAB_AV, echarpeCou, lampePoche, lampeTempete, ou as corps, paume, perso, tasse3, troisCoups, ySable, yDune, type ActeurM, type Face, type Nom, type Passant } from "../../commun";
import { bavarde, dit, type Donnees } from "../../temps";
import { porteHaut } from "../ponton/gestes";
import { P_LEVE, coupA } from "../ponton/jeu";
import { foule, fouleLoin } from "../promenade/jeu";
import { cornet } from "../promenade/objets";
import { P_HAUT, cles, pers, qui } from "../rochers/jeu";
import { M_ASSISE, Y_AS } from "../rochers/decor";
import { H, K, deb, fin, type Seg } from "./coupe";
import { CH, PO, VER, yVersant } from "./decor";

export { qui, coupA };
type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
type O = NonNullable<Parameters<typeof pers>[4]>;
export const Y = Y_PROM, G0: V3 = [PROM[0], Y, PROM[2]], VILLE = 0;
const vers = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const pDune = (x: number, z: number): V3 => [x, yDune(x, z) - 0.05, z];
const solD = (x: number, z: number): number => (z < 39 ? Y : Math.max(Y, yDune(x, z) - 0.05));
/** Trois coups calés sur trois instants du récit (chacun garde le rythme du signal). */
const coups3 = (T: number, a: number, b: number, c: number): number => Math.max(coupA(T, a), coupA(T, b), coupA(T, c));

// ------------------------------------------------------------------ Les deux lampes
const poche = (on: number, main: "g" | "d" = "d"): ActeurM["plus"] => (L, sq) => lampePoche(L, paume(sq as Sq, main), on);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], NUL: V3 = [0, 0, 0];
export const tempete = (on: number, main: "g" | "d" = "d", dec: V3 = NUL): ActeurM["plus"] => (L, sq) => lampeTempete(L, tr(null, plusV(pt(paume(sq as Sq, main), [0, 0, 0.06]), dec), [0, 0.3, 0]), on);
/** Le verre de la lampe-tempête, dans la main de quelqu'un. */
export const flamme = (a: ActeurM, main: "g" | "d" = "d", dec: V3 = NUL): V3 => { const h = plusV(pt(paume(a.sq as Sq, main), [0, 0, 0.06]), dec); return [h[0], h[1] - 0.34, h[2]]; };
export const verre = (a: ActeurM, main: "g" | "d" = "d"): V3 => pt(paume(a.sq as Sq, main), [0, 0, 0.46]);
/** La lampe-tempête posée sur la caisse, devant la cabane. */
export const POSEE: V3 = [CABANE[0] - 2.55, CABANE[1] + 0.275 + 0.6, Z_CAB_AV - 0.56];

// ------------------------------------------------------------------ LE demi-tour
/** Lacets partagés avec `plans.ts` : le corps, la tête en plus, l'azimut de la caméra (tous depuis la mer, vers l'ouest, rad). */
export function tour(d: Donnees, T: number): { corps: number; tete: number; cam: number; recul: number } {
  const a = deb(d, "TOUR"), b = fin(d, "TOUR"), c = lisse((T - a - 0.3) / 2.65), q = lisse((T - a - 0.05) / 2.45);
  return { corps: PI * c, tete: borne(PI * (q - c), -0.2, 0.75), cam: PI * lisse((T - a - 0.02) / 2.85), recul: lisse((T - a - 2.2) / (b - a - 2.2)) };
}
/** Tourner sur place à petits pas : chaque pied se pose, l'autre se lève. */
function pieds(p: V3, ry0: number, a: number, max: number, ech: number, pose: Pose, n = 8): Pose {
  const x = borne(a / max) * n, sq = squelette(p, ry0 + a, pose, ech), ang = (c: 0 | 1) => { const i = Math.floor((x + c) / 2), f = (x + c) / 2 - i, u = lisse(borne((f - 0.5) * 2)); return { a: borne((2 * i + 2 * u - c + 0.5) / n, 0, 1) * max, h: Math.sin(PI * u) * 0.07 * (x > 0.02 && x < n - 0.02 ? 1 : 0) }; };
  const P = (c: 1 | -1): V3 => { const q = ang(c > 0 ? 0 : 1), A = ry0 + mel(a, q.a, x > 0.02 && x < n - 0.02 ? 1 : 0); return [p[0] + Math.cos(A) * 0.23 * ech * c, p[1] + q.h, p[2] - Math.sin(A) * 0.23 * ech * c]; };
  return { ...pose, jg: jambeVers(sq, "g", P(1)), jd: jambeVers(sq, "d", P(-1)), pg: 0, pd: 0 };
}
/** La vague : elle se dresse pendant qu'il tourne, s'enroule, et s'arrête (0..1). */
export const levee = (d: Donnees, T: number): number => k01(T, K(d).dos - 0.9, fin(d, "TOUR") - 0.2);
export const boucle = (d: Donnees, T: number): number => k01(T, K(d).mer + 0.3, deb(d, "ARR-1") - 0.05);

// ------------------------------------------------------------------ La foule de la fête
const TAIT = [F("grand", "inquiet", "ferme", [0, -0.2]), F("grand", "haut", "ferme", [0, -0.22]), F("grand", "inquiet", "pince", [0, -0.18])];
/** Ils admirent ; ils hurlent dès qu'il s'est retourné ; ils se taisent d'un coup quand la mer s'arrête. */
function fete(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), cri = T > k.gens - 0.35, chut = k.coup + 0.12, Tm = T < chut ? T : chut + (T - chut) * 0.12, A = foule(Tm, cri);
  const B = s === "FLA-1" || s === "LOU-1" || s === "TOUR" ? A.filter((a) => !(a.p[0] < -2 && a.p[0] > -5.4 && a.p[2] < 25.0)) : A; // le passage de la caméra, à sa gauche
  return T < chut ? B : B.map((a, i) => ({ ...a, ouv: 0, face: { ...a.face, ...TAIT[i % 3] } }));
}
export const auLoin = (d: Donnees, T: number): Passant[] => fouleLoin(T > K(d).gens - 0.35);
/** Lou, à sa droite, face à la mer. */
export const P_LOU: V3 = [1.14, Y, 24.2], P_LOU2: V3 = [1.62, Y, 24.0];
const lachee = (d: Donnees): number => deb(d, "TOUR") - 0.32;
function lou(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), a = deb(d, "LOU-1"), prend = k01(T, k.main - 0.55, k.main - 0.05) * (1 - k01(T, lachee(d), lachee(d) + 0.35)), parle = dit(d, T, 5, 48, 48), cri = T > k.gens - 0.2 && T < k.coup + 0.15, chut = T >= k.coup + 0.15, m: V3 = [G0[0] + 0.7, Y + 0.98, G0[2] - 0.24], reg = k01(T, k.vasy - 0.35, k.vasy + 0.05) * (1 - k01(T, lachee(d), lachee(d) + 0.4));
  const p: V3 = s === "FLA-1" || s === "LOU-1" ? P_LOU : P_LOU2; void a;
  const face = cri ? F("grand", "haut", "o", [0, -0.15]) : chut ? F("grand", "haut", "ferme", [0, -0.2]) : parle ? F("normal", "doux", "sourire", [0.2, 0]) : F("normal", "doux", "sourire", [0.1 * reg, 0]);
  return pers(T, "lou", p, face, { g: s === "TOUR" || cri || chut ? undefined : m, kg: prend, tete: [mel(0.05 * Math.sin(T), -0.62, reg) * -1, -0.02 - (cri || chut ? 0.2 : 0), 0], bd: cri || chut ? [-1.5, -0.5, -2.0] : [-0.1, 0.12, -0.2], bg: cri || chut ? [-1.5, -0.5, -2.0] : [-0.1, 0.1, -0.2], ouv: parle, touche: ["garcon"], fort: 0.2 });
}
/** Le garçon, face à la mer : la flaque à ses pieds, la main de Lou. */
function avant(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), prend = s === "LOU-1" ? k01(T, k.main - 0.55, k.main - 0.05) * (1 - k01(T, lachee(d), lachee(d) + 0.35)) : 0, bas = s === "FLA-1" ? 1 : 1 - k01(T, deb(d, "LOU-1") + 0.1, deb(d, "LOU-1") + 0.6), r = k01(T, k.vasy - 0.1, k.vasy + 0.3) * (1 - k01(T, lachee(d) - 0.1, lachee(d) + 0.3)), m: V3 = [G0[0] + 0.47, Y + 0.98, G0[2] - 0.24], z = G0[2] - 0.46;
  return pers(T, "garcon", G0, s === "FLA-1" ? F("grand", "haut", "ferme", [0, 0.25]) : r > 0.4 ? F("normal", "inquiet", "doux", [-0.25, 0]) : F("grand", "inquiet", "ferme", [0, bas > 0.5 ? 0.2 : 0]), { tete: [mel(0.03 * Math.sin(T * 1.3), -0.6, r), 0.42 * bas + 0.02, 0], torse: 0.03 + 0.05 * bas, g: [G0[0] - 0.14, Y + 1.26, z], d: prend > 0.02 ? m : [G0[0] + 0.12, Y + 1.3, z], kd: prend > 0.02 ? 1 : 1, plus: poche(0, "g"), touche: ["lou"], fort: 0.35 });
}
function leTour(d: Donnees, T: number): ActeurM {
  const q = tour(d, T), ry = FACE_MER + q.corps, e = ECH.garcon, vu = k01(T, K(d).mer + 0.35, K(d).mer + 0.8), f: V3 = [Math.sin(ry), 0, Math.cos(ry)], g: V3 = [Math.cos(ry), 0, -Math.sin(ry)], c = (a: number, h: number, b: number): V3 => [G0[0] + g[0] * a + f[0] * b, Y + h, G0[2] + g[2] * a + f[2] * b];
  let po: Pose = { ...debout(T, 0.8), torse: 0.05 - 0.04 * vu, tete: [q.tete, 0.08 - 0.12 * vu + 0.01 * Math.sin(T * 2), 0.03] }; po = respire(po, T, 0.4, 0.45);
  po = saisir(G0, ry, e, po, { g: c(0.14, 1.26, 0.46), d: c(-0.12, 1.3, 0.46) }); po = pieds(G0, FACE_MER, q.corps, PI, e, po, 9);
  const u = T - deb(d, "TOUR"), face = u < 0.55 ? F("ferme", "inquiet", "ferme") : q.corps < 0.55 * PI ? F("plisse", "inquiet", "ferme", [0.15, 0]) : vu < 0.5 ? F("grand", "inquiet", "ferme", [0, 0.05]) : F("grand", "haut", "o", [0, -0.05]);
  return perso("garcon", G0, ry, po, face, { plus: poche(0, "g"), ouv: vu > 0.5 ? 1 : 0 });
}

// ------------------------------------------------------------------ Le marchand de glaces lâche tout
export const P_GLACIER: V3 = [KIOSQUE[0] - 2.95, Y, 24.0];
export const lacheA = (d: Donnees): number => K(d).lache - 0.12;
/** Où sont ses mains quand il lâche : les cornets partent de là. */
const mainsG = (T: number): { g: V3; d: V3 } => { const p = P_GLACIER, o = 0.03 * Math.sin(T * 9); return { g: [p[0] - 0.42, p[1] + 1.4 + o, p[2] - 0.66], d: [p[0] + 0.42, p[1] + 1.4 - o, p[2] - 0.66] }; };
export function cornetsA(d: Donnees, T: number): Array<{ p: V3; r: V3 }> {
  const t0 = lacheA(d), m = mainsG(t0), u = Math.max(0, T - t0); if (T < t0) return []; // dans ses mains : dessinés par lui
  return ([[m.g, -0.9, 1], [m.d, 0.8, -1], [[m.g[0] + 0.12, m.g[1], m.g[2]], -0.25, 1], [[m.d[0] - 0.12, m.d[1], m.d[2]], 0.3, -1]] as Array<[V3, number, number]>).map(([q, vx, s], i) => { const y = q[1] + (1.6 + 0.4 * i) * u - 7.5 * u * u, sol = Y + 0.12, tb = (1.6 + 0.4 * i + Math.sqrt((1.6 + 0.4 * i) ** 2 + 30 * (q[1] - sol))) / 15, w = Math.min(u, tb); return { p: [q[0] + vx * w, Math.max(sol, y), q[2] - 0.5 * w] as V3, r: [s * 4.4 * w, i, 2.6 * s * w] as V3 }; });
}
function glacier(d: Donnees, T: number): ActeurM {
  const t0 = lacheA(d), o = k01(T, t0 - 0.02, t0 + 0.26), m = mainsG(T), tr1 = 0.05 * Math.sin(T * 21) * o, h = (c: number): V3 => [P_GLACIER[0] + c * (0.62 + 0.1 * o), P_GLACIER[1] + 2.75 + tr1, P_GLACIER[2] - 0.35];
  return pers(T, "glacier", P_GLACIER, F("grand", "haut", o > 0.4 ? "o" : "ferme", [0, -0.2]), { g: vers(m.g, h(-1), o), d: vers(m.d, h(1), o), torse: -0.05 - 0.07 * o, tete: [0.06 * Math.sin(T * 7) * o, -0.22 * k01(T, t0 - 0.7, t0 - 0.2), 0], ouv: o > 0.4 ? 2 : 0, fort: 0.5, plus: T < t0 ? (L, sq) => { for (const c of ["g", "d"] as const) { const q = pt(paume(sq as Sq, c), [0, 0, 0.02]); for (const s of [-1, 1]) cornet(L, [q[0] + 0.07 * s, q[1] + 0.02, q[2]], 0, [0, 0, -0.18 * s]); } } : undefined });
}

// ------------------------------------------------------------------ Il regarde la ville
/** Mains du garçon serrées sur sa lampe, corps tourné vers `ry`. */
const devantLui = (p: V3, ry: number, e: number, a: number, h: number, b: number): V3 => [p[0] + (Math.cos(ry) * a + Math.sin(ry) * b) * e, p[1] + h * e, p[2] + (-Math.sin(ry) * a + Math.cos(ry) * b) * e];
const HAUTE: V3 = [0, CABANE[1] + 1.8, Z_CAB_AV];
function regardeVille(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), e = ECH.garcon, m = (a: number, h: number, b: number) => devantLui(G0, VILLE, e, a, h, b);
  if (s === "LEV-1") { const u = k01(T, k.leve - 0.3, k.leve + 0.35), d0 = vers(m(-0.15, 1.6, 0.56), m(-0.52, 2.72, 0.62), u); return pers(T, "garcon", G0, F("grand", "inquiet", "ferme", [0, -0.15]), { ry: VILLE, d: d0, g: vers(m(0.16, 1.55, 0.56), m(0.36, 1.25, 0.3), u), tete: [-0.08 * u, -0.18 * u, 0], torse: -0.02, plus: poche(k01(T, k.leve + 0.32, k.leve + 0.4) * (0.55 + 0.25 * Math.sin(T * 23))), fort: 0.4 }); }
  if (s === "LEV-2") { const tape = (t0: number) => fen(T, t0 - 0.16, t0, t0 + 0.02, t0 + 0.18), a = deb(d, s), x = Math.max(tape(a + 0.42), tape(a + 0.86), tape(a + 1.2)), f = 0.2 + 0.25 * Math.max(0, Math.sin(T * 13)) + 0.35 * k01(T, a + 1.2, a + 1.3), L0 = m(-0.14, 1.42, 0.68); return pers(T, "garcon", G0, F("bas", "inquiet", "pince", [0, 0.1]), { ry: VILLE, d: L0, g: [L0[0] + 0.24 - 0.13 * x, L0[1] + 0.05, L0[2] + 0.12], tete: [-0.1, 0.26, 0.05], torse: 0.07, plus: poche(f), fort: 0.3 }); }
  if (s === "LEV-3") return pers(T, "garcon", G0, F("grand", "inquiet", "ferme"), { ry: VILLE, d: m(-0.62, 2.95, 0.42), bg: [-0.12, 0.14, -0.3], tete: [-0.05, -0.2, 0], torse: -0.03, plus: poche(coups3(T, k.un, k.deux, k.trois)), fort: 0.25 });
  if (s === "ATT-1") return pers(T, "garcon", G0, F("grand", "triste", "sourire", [0, -0.12], undefined, 1), { ry: VILLE, d: m(-0.26, 1.3, 0.6), g: m(0.26, 1.24, 0.5), tete: [0.04 * Math.sin(T * 2), -0.13, 0.05], torse: -0.02, plus: poche(0.8), fort: 0.35 });
  if (s === "PAP-1") { const u = T - k.papa; return pers(T, "garcon", G0, u < 0.12 ? F("grand", "haut", "ferme", [0, -0.12], undefined, 1) : F("grand", "triste", "sourire", [0, -0.12], undefined, 2), { ry: VILLE, g: m(0.2, 1.6, 0.55), d: m(-0.2, 1.6, 0.55), tete: [0, -0.14, 0.03], torse: -0.02 + 0.05 * k01(u, 0, 0.5), ouv: u > 0.12 && u < 0.6 ? 1 : 0, plus: poche(0.8), fort: 0.6 }); }
  const peur = s === "ARR-1" || s === "ARR-2" || s === "GLA-1", bouge = s === "ARR-1" ? 1 - k01(T, k.coup, k.coup + 0.4) : 1;
  const face = s === "ARR-1" ? F("grand", "haut", T < k.coup + 0.1 ? "o" : "ferme", [0, -0.05]) : s === "ARR-2" ? F("grand", "inquiet", "ferme", [0.35 * k01(T, k.derriere + 0.4, k.derriere + 0.7) - 0.35 * k01(T, k.derriere + 1.6, k.derriere + 1.9), -0.02]) : s === "VIE-1" ? F("grand", "haut", T > k.vie - 0.3 ? "o" : "ferme", [0, -0.18]) : F("grand", "haut", "ferme", [0, -0.1]);
  const haut = s === "VIE-1" ? k01(T, deb(d, s) + 0.3, deb(d, s) + 1.3) : s.startsWith("VIE") || s === "ARR-3" ? 1 : 0;
  return pers(T, "garcon", G0, face, { ry: VILLE, g: m(0.17, 1.58, 0.57), d: m(-0.15, 1.63, 0.57), tete: [0.05 * bouge * Math.sin(T * 1.7) + (s === "ARR-2" ? 0.16 * fen(T, k.derriere + 0.4, k.derriere + 0.9, k.derriere + 1.6, k.derriere + 2.1) : 0), mel(-0.03, -0.2, haut), 0.03], torse: 0.03 - 0.05 * haut, plie: peur ? 0.05 : 0, plus: poche(0, "g"), ouv: s === "VIE-1" && T > k.vie - 0.3 ? 1 : 0, fort: s === "VIE-1" ? 0.5 : 0.25 });
}

// ------------------------------------------------------------------ L'homme à la lampe
const SOLC = CABANE[1] + 0.08;
/** « La barbe toute blanche » : le visage peint n'a qu'une ombre ; la barbe est posée dessus, en laine, la bouche libre. `k` 0..1 : elle pousse. */
export function barbeBlanche(L: ListeO, tete: M4, k = 1, c = "#F6F3EC"): void {
  if (k < 0.34) return; const B = (p: V3, s: V3) => bx(L, p, s, c, "laine", undefined, tete, undefined, false), h = mel(0.08, 0.27, k);
  B([0, 0.075 - h / 2, 0.3], [0.84, h, 0.34]); B([0, 0.06 - h, 0.34], [0.5 * k, 0.12, 0.24]); // le menton, et la pointe
  for (const s of [-1, 1]) { B([s * 0.355, 0.17 * k, 0.4], [0.13, 0.34 * k, 0.09]); B([s * 0.43, 0.2 * k, 0.2], [0.07, 0.42 * k, 0.42]); if (k > 0.6) B([s * 0.115, 0.248, 0.43], [0.2, 0.055, 0.07]); }
}
const avecBarbe = (A: ActeurM[]): ActeurM[] => A.map((a) => (a.id === "pere7" ? { ...a, plus: (L, sq, t) => { a.plus?.(L, sq, t); barbeBlanche(L, (sq as Sq).tete); } } : a));
/** À la fenêtre, la lampe pend devant ses doigts, du côté de celui qui regarde. */
export const DECALE = (s: Seg): V3 => (s === "HAU-1" ? [0.24, 0.0, 0.02] : s === "FEN-1" ? [-0.08, 0.02, -0.2] : s === "HOM-1" ? [-0.06, 0.04, -0.42] : s === "LAM-1" ? [0.16, 0.06, -0.3] : NUL);
/** Papa, assis derrière la fenêtre. `x` : le long du mur. */
function aLaFenetre(d: Donnees, T: number, s: Seg): ActeurM {
  // « une lampe » : lui est caché derrière le mur, entre la fenêtre et la porte ; on ne voit que sa main. Puis il est là, assis derrière la vitre absente.
  const k = K(d), haut = s === "HAU-1", x = CABANE[0] + (s === "FEN-1" ? 0.32 : haut ? -1.22 : -0.5), p: V3 = [x, SOLC, 63.24], e = ECH.pere7, fige = haut ? 1 - k01(T, k.bouge - 0.55, k.bouge - 0.1) : 1, bal = 0.06 * fige * Math.sin(T * 3.4);
  const main: V3 = [CABANE[0] + (haut ? -0.68 : s === "FEN-1" ? -0.84 : -1.22) + bal, CABANE[1] + (haut ? 1.66 : 2.2), s === "HOM-1" ? 62.95 : 62.74];
  let q = assisSur(T, haut ? 0.14 : 0.33, e, 1.1); q = { ...q, torse: 0.1, tete: [s === "HOM-1" ? 0.12 * Math.sin(T * 0.8) : 0, haut ? 0.2 : 0.02, 0], bg: haut ? [-0.75, -0.5, -1.7] : [-0.8, -0.1, -0.9], bd: [-0.8, -0.1, -0.9] }; q = respire(q, T, 1, 0.2);
  q = saisir(p, FACE_MER, e, q, haut ? { d: main } : { g: main });
  return perso("pere7", p, FACE_MER, q, s === "HOM-1" ? F("normal", "inquiet", "ferme", [0.1, 0.12]) : F("grand", "haut", "ferme", [0, 0.1]), { plus: tempete(1, haut ? "d" : "g", DECALE(s)), posture: "assis", etat: { saisit: ["tabouret"] } });
}
/** Dans quelle main est la lampe (à la fenêtre, d'abord la gauche). */
export const mainLampe = (s: Seg): "g" | "d" => (s === "FEN-1" || s === "HOM-1" ? "g" : "d");
/** Il sort : la tête baissée sous le linteau, un pied sur chaque marche, puis dans le sable. */
export const PORTE_X = CABANE[0] + 1.26, P_DEHORS: V3 = pDune(1.32, 60.3), MARCHES = [{ x: PORTE_X, y: SOLC - 0.55, z: 61.84, l: 1.5, p: 0.52 }, { x: PORTE_X, y: SOLC - 1.1, z: 61.27, l: 1.7, p: 0.62 }];
type Pas = [t0: number, t1: number, z: number, y: number];
/** Un pied, pas après pas : il avance d'abord au-dessus de la marche, il descend ensuite (`yb` : l'appui, qui guide le corps). */
const piedA = (T: number, z0: number, y0: number, P: Pas[]): { z: number; y: number; yb: number } => { let z = z0, y = y0, yb = y0; for (const [a, b, z1, y1] of P) { const u = borne((T - a) / (b - a)); z = mel(z, z1, lisse(borne(u / 0.7))); y = mel(y, y1, lisse(borne((u - 0.58) / 0.42))) + 0.2 * Math.sin(PI * borne(u / 0.8)); yb = mel(yb, y1, lisse(borne((u - 0.2) / 0.8))); } return { z, y, yb }; };
function sort(d: Donnees, T: number, s: Seg): ActeurM {
  const e = ECH.pere7, a = deb(d, "SOR-1"), leve = k01(T, deb(d, "SOR-2") - 0.35, deb(d, "SOR-2") + 0.2), sable = (z: number) => solD(1.3, z), [m1, m2] = MARCHES;
  if (s === "SOR-2") { const v = T - deb(d, s); return pers(T, "pere7", P_DEHORS, F(v > 1.2 ? "plisse" : "normal", "triste", v > 1.3 ? "doux" : "ferme", [0, 0.14], undefined, 1), { bd: [-0.55, 0.3, -1.0], bg: [-0.1, 0.12, -0.25], tete: [0.05 * Math.sin(T * 0.9), mel(0.22, 0.05, leve), 0], torse: 0.05, fort: 0.35, plus: tempete(1) }); }
  const zf = P_DEHORS[2], D = piedA(T, 63.0, SOLC, [[a - 0.1, a + 0.28, 62.42, SOLC], [a + 0.58, a + 0.94, m2.z, m2.y], [a + 1.24, a + 1.58, zf, sable(zf)]]), G = piedA(T, 63.0, SOLC, [[a + 0.24, a + 0.62, m1.z, m1.y], [a + 0.9, a + 1.28, 60.62, sable(60.62)]]);
  const z = (D.z + G.z) / 2, x = mel(PORTE_X, P_DEHORS[0], k01(z, 62, 60.4)), pos: V3 = [x, Math.min(D.yb, G.yb) + 0.02, z], b = 1 - k01(-z, -61.75, -60.75), w = 0.2 * e;
  let q: Pose = { ...debout(T, 1), y: -0.06 - 0.1 * b, torse: 0.08 + 0.62 * b, tete: [0, 0.1 - 0.35 * b, 0], bg: [-0.8, -0.42 * b, -1.5], bd: [-0.75, 0.06, -0.8] }; q = respire(q, T, 1, 0.2);
  const sq = squelette(pos, FACE_MER, q, e); q = { ...q, jg: jambeVers(sq, "g", [x - w, G.y, G.z]), jd: jambeVers(sq, "d", [x + w, D.y, D.z]), pg: 0, pd: 0 };
  return perso("pere7", pos, FACE_MER, q, F("normal", "inquiet", "ferme", [0, 0.1], undefined, 1), { plus: tempete(1), etat: { glisse: true, saisit: ["porte", "marche"] } });
}

// ------------------------------------------------------------------ La course, le bond
export const P_BOND: V3 = pDune(1.75, 59.6);
export const J_COURT = (d: Donnees, s: Seg): Trajet => s === "COU-1" ? trajet([[0, 24.2], [0.2, 38.5]], deb(d, s) - 0.42, 5.2, { ry0: VILLE }) : s === "COU-2" ? trajet([[2.15, 41.0], [2.3, 58]], deb(d, s) - 0.4, 5.2, { ry0: VILLE }) : trajet([[2.0, 48.8], [1.78, 58.7]], deb(d, s) - 0.55, 6.4, { ry0: VILLE });
function court(d: Donnees, T: number, s: Seg): ActeurM { const j = J_COURT(d, s), m = suit(j, T, ECH.garcon, solD, { amp: 1.25 }); return perso("garcon", m.p, m.ry, { ...m.pose, torse: 0.2, tete: [0, -0.25, 0] }, F("plisse", "inquiet", "rire", [0, -0.1], undefined, 1), { ouv: 1, plus: poche(0.8), etat: { touche: ["pere7"] } }); }
/** Le même geste que `porteHaut` au ponton, à la taille de ses douze ans : il arrive de plus loin, et papa le lève un peu plus haut. */
function bond(T: number, t0: number, p: V3): ActeurM[] {
  const eP = ECH.pere7, eE = ECH.garcon, k = k01(T, t0, t0 + 0.62), v = k01(T, t0 + 0.5, t0 + 0.9), bal = 0.09 * v * Math.sin((T - t0) * 3.1), H0: V3 = [p[0] - bal, p[1] + eP * mel(1.16, 2.98, k) + 0.05 * v * Math.sin((T - t0) * 6.2), p[2] - (mel(1.42, 0.86, k) + 0.42 * Math.sin(PI * k)) * eP];
  const phi = mel(0.12, 1.3, k) + 0.08 * v * Math.sin((T - t0) * 3.1 + 1), pE: V3 = [H0[0], H0[1] - Math.cos(phi) * 1.3 * eE + Math.sin(phi) * 0.33 * eE, H0[2] + Math.sin(phi) * 1.3 * eE + Math.cos(phi) * 0.33 * eE], aile = 0.16 * Math.sin((T - t0) * 9);
  const enfant = perso("garcon", pE, FACE_MER, { bg: [mel(-0.2, 0.15, k), mel(0.3, 1.5, k) + aile, -0.08], bd: [mel(-0.2, 0.15, k), mel(0.3, 1.5, k) + aile, -0.08], jg: [0.1 + 0.18 * v * Math.sin(T * 7), 0.12, 0.25], jd: [0.1 - 0.18 * v * Math.sin(T * 7), 0.12, 0.25], tete: [0.06 * Math.sin(T * 3), -0.62 * k, 0], roulis: 0.1 * bal }, FACE.rit, { rx: phi, etat: { enLair: true, touche: ["pere7"] }, ouv: 1, plus: poche(0.8) });
  let q: Pose = { ...debout(T, 2), torse: mel(0.16, -0.06, k), tete: [0, mel(0, -0.3, k), 0] }; const prise = (c: number): V3 => [H0[0] - c * mel(0.3, 0.5, k), H0[1] + 0.02, H0[2] + 0.42 * k]; q = saisir(p, FACE_MER, eP, q, { g: prise(1), d: prise(-1) });
  return [perso("pere7", p, FACE_MER, flechit(p, FACE_MER, eP, plante(p, FACE_MER, eP, q), 0.22 * (1 - k)), k > 0.5 ? FACE.rit : FACE.sourit, { etat: { touche: ["garcon"] }, ouv: k > 0.5 ? 1 : 0 }), enfant];
}
const papaOuvre = (d: Donnees, T: number): ActeurM => { const o = k01(T, deb(d, "COU-3") - 0.2, deb(d, "COU-3") + 0.4); return pers(T, "pere7", P_BOND, F("joie", "triste", "sourire", undefined, undefined, 1), { bg: [mel(-0.2, -1.05, o), mel(0.15, 0.62, o), -0.25], bd: [mel(-0.2, -1.05, o), mel(0.15, 0.62, o), -0.25], tete: [0, 0.22, 0], torse: 0.12, plie: 0.16 * o, fort: 0.4, touche: ["garcon"] }); };
/** « T'as vu ma lampe, moussaillon. » : posés l'un en face de l'autre, ses mains sur les épaules du petit. */
export const P_FACE: V3 = pDune(0.72, 60.05), G_FACE: V3 = pDune(2.36, 59.76);
function moussaillon(d: Donnees, T: number): ActeurM[] {
  const a = deb(d, "BON-3"), parle = dit(d, T, 5, 192, 196), rp = PI / 2 + 0.62, rg = -PI / 2 - 0.66, eP = ECH.pere7, eG = ECH.garcon, rit = k01(T, K(d).nous * 0 + a + 1.7, a + 2.1), S = squelette(G_FACE, rg, debout(T, 2), eG).torse;
  const papa = pers(T, "pere7", P_FACE, F("joie", "doux", parle ? "sourire" : "sourire", undefined, undefined, 1), { ry: rp, g: pt(S, [-0.42, 0.9, 0.16]), d: pt(S, [0.42, 0.9, 0.16]), torse: 0.09, tete: [-0.12, 0.32 + (parle ? 0.03 * Math.sin(T * 11) : 0), 0.05], plie: 0.26, ouv: parle, touche: ["garcon"], fort: 0.2 });
  const garcon = pers(T, "garcon", G_FACE, F(rit > 0.5 ? "joie" : "grand", "triste", "sourire", [0, -0.2], undefined, 2), { ry: rg, bg: [-0.3, -0.12, -1.0], bd: [-0.3, -0.12, -1.0], tete: [0.12, -0.3 + 0.16 * rit * Math.max(0, Math.sin((T - a) * 7)), 0], fort: 0.5, touche: ["pere7"], plus: poche(0.7) });
  return [papa, garcon];
}

// ------------------------------------------------------------------ Dans la cabane : il raconte
function raconte(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), eP = ECH.pere7, eG = ECH.garcon, [px, , pz] = CH.papa, [gx, , gz] = CH.garcon, nous = s === "REC-7" ? k01(T, k.nous - 0.5, k.nous + 0.05) : 0, conte = 0.5 + 0.5 * Math.sin(T * 1.6), yG = CH.banc - 0.36 * eG;
  const pG: V3 = [gx - 0.02, Math.max(0, yG - 0.19), gz], qG = squelette(pG, FACE_MER, { ...assisSur(T, CH.banc - pG[1], eG, 2) }, eG).torse, ep = pt(qG, [0.45, 1.06, 0.0]), t0 = deb(d, s);
  let q: Pose = assisSur(T, CH.banc, eP, 1, { bg: [-0.95 - 0.15 * conte, 0.1, -0.85], bd: [-0.7, 0.05, -0.85] }); q = respire({ ...q, torse: 0.08, tete: [mel(0.18 * Math.sin(T * 0.7 + 1), -0.52, Math.max(nous, s === "REC-7" ? k01(T, t0 + 0.7, t0 + 1.2) : 0)), mel(0.06, 0.14, nous), 0.02] }, T, 1, 0.12);
  if (nous > 0) q = saisir([px, 0, pz], FACE_MER, eP, q, { d: ep }, nous); // sa main droite (côté +x) est du côté du garçon
  const parole = (s === "REC-7" && T > k.nous - 0.05 && T < k.nous + 0.45) || (s === "REC-1" && T > t0 + 0.2 && T < t0 + 1.1) ? bavarde(T, t0, fin(d, s)) : 0;
  let g: Pose = assisSur(T, CH.banc - pG[1], eG, 2); g = { ...g, torse: 0.12 - 0.06 * nous, tete: [mel(0.62, 0.72, nous), -0.18, 0], bg: [-1.05, -0.12, -1.35], bd: [-1.05, -0.12, -1.35] };
  return [perso("pere7", [px, 0, pz], FACE_MER, q, nous > 0.5 ? F("joie", "doux", "sourire", undefined, undefined, 1) : F("normal", "triste", "ferme", [0, 0.1]), { posture: "assis", ouv: parole as 0 | 1 | 2, etat: { touche: ["garcon"], saisit: ["banc"] } }), perso("garcon", pG, FACE_MER, g, nous > 0.5 ? F("joie", "triste", "sourire", undefined, undefined, 1) : F("grand", "triste", "ferme", [0.1, -0.1], undefined, 1), { posture: "assis", etat: { touche: ["pere7"], saisit: ["banc"] } })];
}

// ------------------------------------------------------------------ L'autre côté de la dune (papa, sept ans plus tôt)
export const P_ECHOUE: V3 = [-0.75, yVersant(0, 8.0), 8.0];
const MOUILLE = F("normal", "inquiet", "ferme", [0, 0]);
const J_MONTE = (d: Donnees): Trajet => trajet([[-0.75, 8.6], [-0.7, 16.5]], deb(d, "REC-6") - 0.5, 2.35, { ry0: VILLE });
function versant(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), e = ECH.pere, frois = 0.03 * Math.sin(T * 17);
  if (s === "REC-2") return [];
  if (s === "REC-3") { const a = deb(d, s), u = k01(T, k.vivant - 0.45, k.vivant + 0.1); return [pers(T, "pere", P_ECHOUE, u > 0.5 ? F("normal", "haut", "o", [0, -0.05]) : F("bas", "triste", "ferme"), { torse: mel(0.34, 0.02, u), tete: [0.05 * Math.sin(T), mel(0.3, -0.12, u), 0], bg: [mel(-0.55, -0.15, u), 0.18, -0.4 + frois], bd: [mel(-0.6, -0.9, u), mel(0.1, -0.3, u), mel(-0.5, -1.4, u)], plie: 0.18 * (1 - u), fort: 1, ouv: T > a + 0.6 && Math.sin(T * 7.5) > 0 ? 1 : 0 })]; }
  if (s === "REC-4") return [pers(T, "pere", P_ECHOUE, MOUILLE, { ry: VILLE, regard: [0, VER.yc + 2, VER.zc], bg: [-0.12, 0.16, -0.3 + frois], bd: [-0.12, 0.16, -0.3], fort: 0.7, torse: 0.02 })];
  if (s === "REC-5") { // il regarde la mer ; il se détourne (« tourner le dos »), petits pas
    const a = k.tourner - 0.25, b = k.mer2 + 0.05, c = PI * lisse((T - a) / (b - a)), t = PI * lisse((T - a + 0.22) / (b - a)) - c, ry = FACE_MER + c, h = k01(T, deb(d, s) + 0.4, deb(d, s) + 0.9) * (1 - k01(T, a - 0.3, a + 0.1));
    let q: Pose = { ...debout(T, 1), torse: 0.05, tete: [borne(t, 0, 0.7) + 0.35 * h * Math.sin((T - deb(d, s)) * 2), -0.04, 0], bg: [-0.14, 0.14, -0.35], bd: [-0.14, 0.14, -0.35] }; q = respire(q, T, 1, 0.7); return [perso("pere", P_ECHOUE, ry, pieds(P_ECHOUE, FACE_MER, c, PI, e, q, 7), c > 1.6 ? F("normal", "inquiet", "force", [0, -0.1]) : MOUILLE)];
  }
  const m = suit(J_MONTE(d), T, e, yVersant, { amp: 1.0 }); return [perso("pere", m.p, m.ry, { ...m.pose, torse: 0.2, tete: [0, -0.18, 0] }, F("normal", "colere", "force", [0, -0.1]))];
}

// ------------------------------------------------------------------ Là-haut, sept ans : l'eau et la lampe
export const P_SEUL: V3 = pDune(3.4, 60.2);
/** Les trois pas de papa, vers le bas (et l'eau qui monte à chacun), puis les trois pas en arrière. */
export const pasA = (d: Donnees): number[] => { const a = deb(d, "EAU-4"); return [a + 0.12, a + 0.72, a + 1.32]; };
export const crueA = (d: Donnees, T: number): number => { const s = H.seg(d, T); if (s === "EAU-3") return 0.12 * k01(T, K(d).essaye + 0.1, K(d).essaye + 0.5); if (s === "EAU-4") return 0.12 + pasA(d).reduce((x, t) => x + 0.29 * k01(T, t + 0.14, t + 0.52), 0); if (s === "EAU-5") return 1; if (s === "EAU-6") return 1 - k01(T, deb(d, s) + 0.45, deb(d, s) + 1.9); return 0; };
function descend(d: Donnees, T: number, s: Seg): ActeurM {
  const e = ECH.pere, l = 0.66, P = s === "EAU-3" ? [K(d).essaye - 0.35] : pasA(d), x0 = P_SEUL[0], z0 = P_SEUL[2] - (s === "EAU-4" ? l * 0.5 : 0), av = P.map((t) => lisse((T - t) / 0.44));
  // pied droit, pied gauche, pied droit : chacun avance d'un grand pas et se pose plus bas
  const zD = [0, 2].reduce((z, i) => (i < av.length ? z - (i ? 2 : 1) * l * av[i] : z), z0), zG = av.length > 1 ? z0 - 2 * l * av[1] : z0, w = 0.24 * e, h = (i: number[]) => i.reduce((m, j) => (j < av.length ? Math.max(m, Math.sin(PI * av[j])) : m), 0);
  const pied = (x: number, z: number, u: number): V3 => [x, solD(x, z) + 0.1 * u, z], D = pied(x0 + w, zD, h([0, 2])), G = pied(x0 - w, zG, h([1])), z = (zD + zG) / 2, p: V3 = [x0, Math.min(solD(x0, zD), solD(x0, zG)) + 0.03, z];
  let q: Pose = { ...debout(T, 1), y: -0.1, torse: 0.08, tete: [0, 0.32, 0], bg: [-0.35, 0.35, -0.3], bd: [-0.6, 0.25, -0.7] }; q = respire(q, T, 1, 0.3);
  const sq = squelette(p, FACE_MER, q, e); q = { ...q, jg: jambeVers(sq, "g", G), jd: jambeVers(sq, "d", D), pg: 0.3, pd: 0.3 };
  return perso("pere", p, FACE_MER, q, F("grand", "inquiet", "ferme", [0, 0.2]), { plus: tempete(1), etat: { glisse: true } });
}
const J_RECULE = (d: Donnees): Trajet => trajet([[P_SEUL[0], 60.4], [P_SEUL[0] - 0.3, 58.6]], 0, 1.7);
function porteVoix(p: V3, ry: number, e: number, k: number, T: number): Partial<O> {
  const t: [number, number, number] = [0, -0.16 * k, 0], S = squelette(p, ry, { ...debout(0), torse: 0.14, tete: t }, e).tete; return { tete: t, torse: 0.02 + 0.13 * k * (0.75 + 0.25 * Math.sin(T * 8)), g: pt(S, [0.34, 0.2, 0.6]), d: pt(S, [-0.34, 0.2, 0.6]), kg: k, kd: k };
}
function seul(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), e = ECH.pere, bas: V3 = [0, Y, 20], M: V3 = [M_ASSISE[0], 5, M_ASSISE[2]];
  switch (s) {
    case "EAU-1": return [pers(T, "pere", P_SEUL, F("normal", "doux", "sourire"), { regard: bas, bd: [-0.35, 0.18, -0.55], bg: [-0.12, 0.14, -0.25], fort: 0.6, plus: tempete(1) })];
    case "EAU-2": return [pers(T, "pere", P_SEUL, F("normal", "inquiet", "ferme"), { regard: bas, bd: [-0.45, 0.24, -0.65], bg: [-0.1, 0.14, -0.2], fort: 0.3, plus: tempete(1) })];
    case "EAU-3": case "EAU-4": return [descend(d, T, s)];
    case "EAU-6": { const a = deb(d, s), j = J_RECULE(d), w = suit(j, j.t1 * (1 - borne((T - a - 0.1) / 1.25)), e, solD, { amp: 0.7 }), fin1 = T > a + 1.36; void w; const q = pers(T, "pere", pDune(P_SEUL[0], mel(59.2, 60.2, lisse((T - a - 0.1) / 1.2))), F("normal", "triste", "ferme", [0, 0.1], undefined, 1), { regard: bas, bd: [-0.4, 0.22, -0.6], bg: [mel(-0.75, -0.12, k01(T, a + 0.9, a + 1.6)), 0.3, -0.5], torse: mel(-0.08, 0.05, k01(T, a + 0.2, a + 1.2)), plus: tempete(1) }); if (fin1) return [q]; // trois petits pas en arrière, pieds posés
      const n = 3, u = borne((T - a - 0.1) / 1.2) * n, zs = (c: 0 | 1): { z: number; h: number } => { const f = lisse(borne((u - (c ? 0 : 1)) / 1)) + (c ? lisse(borne(u - 2)) : 0), tot = c ? 2 : 1; return { z: mel(59.2, 60.2, f / tot), h: Math.sin(PI * (c ? (u < 1 ? borne(u) : borne(u - 2)) : borne(u - 1))) * 0.1 }; }, sq = squelette(q.p, FACE_MER, q.pose, e), G = zs(0), D = zs(1), w0 = 0.24 * e, x = P_SEUL[0];
      return [perso("pere", q.p, FACE_MER, { ...q.pose, jg: jambeVers(sq, "g", [x - w0, solD(x, G.z) + G.h, G.z]), jd: jambeVers(sq, "d", [x + w0, solD(x, D.z) + D.h, D.z]) }, q.face, { plus: tempete(1), etat: { glisse: true } })]; }
    case "CRE-1": { const c = k01(T, deb(d, s) - 0.05, deb(d, s) + 0.28); return [pers(T, "pere", P_SEUL, F("plisse", "inquiet", "o"), { ...porteVoix(P_SEUL, FACE_MER, e, c, T), ouv: T > k.criait - 0.1 ? (Math.sin(T * 9) > -0.6 ? 2 : 1) : 0, fort: 0.7, plie: 0.05 * c })]; }
    case "CRE-2": { const c = 0.5 + 0.5 * Math.sin(T * 2.2); return [pers(T, "pere", P_SEUL, F("plisse", "inquiet", "o"), { ...porteVoix(P_SEUL, FACE_MER, e, 0.7 + 0.3 * c, T), ouv: 2 }), assise(T, "mere", M_ASSISE, F("normal", "triste", "ferme", [0, -0.05], undefined, 1), { giron: true })]; }
    case "HIV-2": return [assise(T, "mere", M_ASSISE, F("normal", "triste", "ferme"), { giron: true })];
    case "LAM-1": { const a = deb(d, s), u = k01(T, k.allumait - 0.5, k.allumait - 0.08), on = Math.max(coups3(T, k.allumait, k.allumait + 0.62, k.allumait + 1.24), 0); return [pers(T, "pere", P_SEUL, F("normal", "triste", T > k.allumait ? "doux" : "ferme", [0, 0.05], undefined, 1), { regard: M, d: vers([P_SEUL[0] + 0.5, P_SEUL[1] + 1.5, P_SEUL[2] - 0.6], [P_SEUL[0] + 0.98, P_SEUL[1] + 2.95, P_SEUL[2] - 0.4], u), bg: [-0.12, 0.14, -0.3], fort: 0.25, torse: -0.02, plus: tempete(on, "d", DECALE(s)) })]; void a; }
  }
  return [];
}
/** Quelqu'un assis au bord de la grande pierre, face à la mer. */
type OA = { giron?: boolean; tete?: [number, number, number?]; g?: V3; d?: V3; ouv?: 0 | 1 | 2; torse?: number; roulis?: number; touche?: string[]; plus?: ActeurM["plus"] };
export function assise(T: number, nom: Nom, p: V3, face: Face, o: OA = {}): ActeurM {
  const e = ECH[nom]; let q = assisSur(T, Y_AS - p[1], e, (nom.length * 1.3) % 6); q = respire({ ...q, torse: o.torse ?? 0.05, roulis: o.roulis, tete: o.tete ?? [0.05 * Math.sin(T * 0.7), 0, 0] }, T, nom.length, 0.1);
  const g0: V3 = [p[0], p[1] + 1.11, p[2] - 0.5]; if (o.giron) q = saisir(p, FACE_MER, e, q, { g: [g0[0] - 0.17, g0[1], g0[2]], d: [g0[0] + 0.17, g0[1], g0[2]] }); if (o.g) q = saisir(p, FACE_MER, e, q, { g: o.g }); if (o.d) q = saisir(p, FACE_MER, e, q, { d: o.d });
  return perso(nom, p, FACE_MER, q, face, { ouv: o.ouv, plus: o.plus, posture: "assis", etat: { touche: o.touche } });
}

// ------------------------------------------------------------------ Vers nos maisons : maman et le petit derrière leur fenêtre
export const P_MF: V3 = [PO.fen.x - 0.42, PO.y0, 0.95], P_PF: V3 = [PO.fen.x + 0.6, PO.y0 + 0.62, 0.8];
function derriereVitre(T: number, d: Donnees): ActeurM[] {
  const a = deb(d, "EAU-5"), bas = 0.3 + 0.05 * Math.sin(T * 1.2), h = squelette(P_PF, FACE_MER, debout(T), ECH.petit).torse; void a;
  return [pers(T, "mere", P_MF, F("grand", "inquiet", "ferme", [0, 0.2]), { tete: [-0.12, bas, 0], d: pt(h, [0.34, 1.0, -0.1]), bg: [-1.0, -0.2, -1.5], torse: 0.08, touche: ["petit"], fort: 0.3 }), pers(T, "petit", P_PF, F("grand", "haut", "ferme", [0, 0.2]), { tete: [0.1, bas, 0], bg: [-1.35, 0.05, -1.2], bd: [-1.35, 0.05, -1.2], torse: 0.06, touche: ["mere"], saisit: ["marchepied"] })];
}
// ------------------------------------------------------------------ Sept hivers derrière la même fenêtre
export const P_HIVER: V3 = [1.42, 0, 1.5], MINI = { p: [-2.75, -1.95, -11.5] as V3, e: 0.34 };
/** Hiver courant (0..6) et fondu 0..1 vers lui. */
export function hiver(d: Donnees, T: number): { i: number; k: number; x: number } { const a = deb(d, "HIV-1"), b = fin(d, "HIV-1"), pas = (b - a - 0.1) / 7, u = Math.max(0, (T - a) / pas), i = Math.min(6, Math.floor(u)); return { i, k: k01(u - i, 0, 0.45), x: u }; }
const mc = (a: string, b: string, k: number): string => { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16), f = (s: number) => Math.round(mel((n >> s) & 255, (m >> s) & 255, k)).toString(16).padStart(2, "0"); return `#${f(16)}${f(8)}${f(0)}`; };
function auCarreau(d: Donnees, T: number): ActeurM[] {
  const h = hiver(d, T), v = borne((h.i + h.k) / 6.4), ry = PI + 0.92, p = P_HIVER, e = ECH.pere, mel1 = (a: string, b: string) => mc(a, b, v); let q = assisSur(T, 0.6, e, 1, { bg: [-0.62, 0.02, -0.72], bd: [-0.62, 0.02, -0.72] });
  q = respire({ ...q, torse: 0.1 + 0.04 * v, tete: [0.12, 0.13 + 0.03 * v, 0] }, T, 1, 0.12); 
  return [perso("pere", p, ry, q, v > 0.5 ? F("normal", "triste", "ferme", [0, 0.08], ["rides", "barbe"]) : F("normal", "triste", "ferme", [0, 0.08], v > 0.25 ? ["barbe"] : []), { posture: "assis", style: { ...STYLES.pere, poil: mel1("#3A2416", "#EEEAE4"), c3: mel1("#C8282E", "#B0645C"), haut: mel1("#F2F0EA", "#E6E2D8"), c2: mel1("#22305C", "#3A4668") }, plus: (L, sq) => barbeBlanche(L, (sq as Sq).tete, k01(v, 0.12, 0.95), mel1("#8A6A50", "#F6F3EC")), etat: { saisit: ["tabouret", "appui"] } })];
}

// ------------------------------------------------------------------ Maintenant : papa et lui, en haut, devant la mer arrêtée
export const G_HAUT2: V3 = pDune(2.75, 59.95);
function ensemble(d: Donnees, T: number): ActeurM[] {
  const k = K(d), a = deb(d, "LAM-2"), r = k01(T, k.retourne - 0.75, k.retourne - 0.2), eG = ECH.garcon, S = squelette(G_HAUT2, FACE_MER, debout(T, 2), eG).torse, ep = k01(T, a + 0.5, a + 1.05); void eG;
  return [pers(T, "pere7", P_HAUT, F("normal", "doux", "sourire", [0.2 * r, 0.1], undefined, 1), { g: undefined, d: [P_HAUT[0] + 0.42, P_HAUT[1] + 1.42, P_HAUT[2] - 0.55], tete: [mel(0.05, -0.55, r), mel(0.1, 0.24, r), 0], torse: 0.03, bg: [-0.12, 0.14, -0.25], fort: 0.25, plus: tempete(1), touche: ["garcon"] }), pers(T, "garcon", G_HAUT2, F("grand", "triste", r > 0.5 ? "sourire" : "ferme", [-0.2 * r, 0.05], undefined, 1), { tete: [mel(0.0, 0.62, r), mel(0.1, -0.22, r), 0], bg: [-0.2, 0.1, -0.5], bd: [-0.5, 0.02, -1.0], fort: 0.35, touche: ["pere7"], plus: poche(0.6) })]; void S; void ep;
}

// ------------------------------------------------------------------ Le lendemain matin : ils regardent tous derrière
const rangs = (nr: number, nc: number, x0: number, dx: number, z0: number, dz: number, sol0: (x: number, z: number) => V3): Passant[] => Array.from({ length: nr }, (_, r) => Array.from({ length: nc }, (_, c) => { const i = r * nc + c, x = x0 + c * dx + (r % 2 ? dx / 2 : 0) + 0.3 * (alea(i * 3) - 0.5), z = z0 + r * dz + 0.3 * (alea(i * 7) - 0.5); return { p: sol0(x, z), ry: VILLE + 0.3 * (alea(i * 5) - 0.5), i: i * 3 + 1, ech: 0.82 + 0.22 * alea(i * 2), bras: i % 9 === 0 ? "salut" as const : "bas" as const, g: i }; })).flat();
/** Deux cents visages sur le sable, tournés vers la ville, face au soleil ; puis tous ceux qui sont montés au pied de la dune. */
export const MATIN: Passant[] = rangs(10, 20, -25.6, 1.36, 2.6, 1.42, (x, z) => [x, ySable(z), z]), MONTES: Passant[] = rangs(12, 17, -10.6, 1.32, 40, 1.12, pDune);
const X_FAM: Array<[Nom, number, number, number]> = [["facteur", -4.05, 54.9, 0], ["glacier", -2.7, 55.2, 1], ["perle", -1.28, 55.8, 2], ["pere7", 0.08, 55.4, 3], ["garcon", 1.0, 56.35, 4], ["mere", 1.95, 55.3, 5], ["lou", 3.1, 56.0, 6]];
function famille(d: Donnees, T: number, s: Seg): ActeurM[] {
  const a = deb(d, "AUB-3"), dz = s === "AUB-4" ? -1.0 : 0;
  return X_FAM.map(([nom, x, z, i]) => {
    const p: V3 = plusV(pDune(x, z + dz), [0, i === 3 || i === 4 ? 0.13 : 0, 0]), main = nom === "facteur" || nom === "mere", o = k01(T, a + 0.25 + 0.1 * i, a + 0.75 + 0.1 * i), f = [F("plisse", "haut", "sourire", [0, -0.15]), F("plisse", "haut", "rire", [0, -0.15]), F("joie", "haut", "sourire"), F("joie", "doux", "sourire", undefined, undefined, 1), F("grand", "haut", "rire", [0, -0.15]), F("joie", "triste", "sourire", undefined, undefined, 2), F("joie", "haut", "rire")][i];
    return pers(T, nom, p, f, { ry: VILLE, tete: [0.07 * Math.sin(T * 1.1 + i * 2), -0.24, 0.02], bd: main ? [mel(-0.2, -2.05, o), mel(0.1, 0.12, o), mel(-0.3, -1.75, o)] : [-0.14, 0.12, -0.25], bg: nom === "glacier" ? [mel(-0.2, -1.2, o), -0.45, mel(-0.3, -1.7, o)] : [-0.14, 0.12, -0.25], fort: 0.25, ouv: i === 1 || i === 4 || i === 6 ? 1 : 0, plus: nom === "pere7" ? (L, sq) => echarpeCou(L, sq as Sq, T, 0.5) : undefined });
  });
}

// ------------------------------------------------------------------ Trois tasses
export const PA: V3 = [-45.12, M_ASSISE[1], M_ASSISE[2]], MA: V3 = [-42.58, M_ASSISE[1], M_ASSISE[2]], GA: V3 = [-43.82, M_ASSISE[1] + 0.18, M_ASSISE[2] - 0.06], G_DEBOUT: V3 = [-43.85, Y_AS, -2.02];
/** Où sont posées les trois tasses (0 maman, 1 papa, 2 lui). */
export const TASSES_P: Record<0 | 1 | 2, V3> = { 0: [-43.32, Y_AS, -2.62], 1: [-44.36, Y_AS, -2.62], 2: [-43.34, Y_AS, -2.28] };
/** Avancée de chaque gorgée 0..1 (la tasse monte à la bouche). */
export const gorgee = (d: Donnees, T: number, i: 0 | 1 | 2): number => { const a = deb(d, "TAS-2"), t0 = a + [0.75, 0.15, 1.1][i]; return fen(T, t0, t0 + 0.45, t0 + 1.0, t0 + 1.4); };
export const enMain = (d: Donnees, T: number, _i: 0 | 1 | 2): boolean => { const s = H.seg(d, T); return s === "TAS-1" || s === "TAS-2" || s === "MER-2"; };
/** « Trois tasses. » : les trois tasses se tendent ensemble. */
export const sante = (d: Donnees, T: number): number => { const k = K(d).troisT; return H.seg(d, T) === "TAS-1" ? fen(T, k - 0.5, k - 0.08, k + 0.35, k + 0.85) : 0; };
function giron(p: V3, e: number, T: number, k: number): { g: V3; d: V3 } { const y = p[1] + mel(1.14, 1.86, k) * (e / 1.0) + (e < 0.9 ? 0.12 : 0), z = p[2] - mel(0.6, 0.62, k) * (e < 0.9 ? 1.0 : 1); void T; return { g: [p[0] - 0.13, y, z], d: [p[0] + 0.13, y, z] }; }
export const mainsTasse = (a: ActeurM): V3 => { const g = pt(paume(a.sq as Sq, "g"), [0, 0, 0]), q = pt(paume(a.sq as Sq, "d"), [0, 0, 0]); return [(g[0] + q[0]) / 2, (g[1] + q[1]) / 2 - 0.13, (g[2] + q[2]) / 2]; };
const tient = (d: Donnees, T: number, i: 0 | 1 | 2, avant1?: ActeurM["plus"]): ActeurM["plus"] => (L, sq, t) => { avant1?.(L, sq, t); if (!enMain(d, T, i)) return; const g = pt(paume(sq as Sq, "g"), [0, 0, 0]), q = pt(paume(sq as Sq, "d"), [0, 0, 0]); tasse3(L, [(g[0] + q[0]) / 2, (g[1] + q[1]) / 2 - 0.13, (g[2] + q[2]) / 2], i, T, [0, 0, 0], 0); };
/** Le dernier demi-tour du garçon : vers nous ; puis sa lampe, un, deux, trois coups, deux fois. */
export const retour = (d: Donnees, T: number): number => lisse((T - K(d).etToi - 0.15) / 1.35);
export const signalFin = (d: Donnees, T: number): number => { const a = K(d).retournerais; return Math.max(troisCoups(T, a + 1.35), troisCoups(T, a + 5.4), 0.5 * k01(T, a + 8.6, a + 9.1)); };
const ROC_X = -43.85;
function soir(d: Donnees, T: number, s: Seg): ActeurM[] {
  const a = deb(d, s), noue: ActeurM["plus"] = (L, sq) => echarpeCou(L, sq as Sq, T, 0.35), debt = s === "TOI-1" || s === "FIN-1", loin = s === "MER-2" ? k01(T, K(d).ailleurs - 1.0, K(d).ailleurs - 0.4) : 0;
  const m = (i: 0 | 1 | 2, p: V3, e: number) => { if (!enMain(d, T, i)) return undefined; const q = giron(p, e, T, gorgee(d, T, i)), n = sante(d, T), o: V3 = [(ROC_X - p[0]) * 0.16 * n, 0.3 * n, -0.2 * n]; return { g: plusV(q.g, o), d: plusV(q.d, o) }; }, boit = (i: 0 | 1 | 2) => gorgee(d, T, i), fin1 = 0; void fin1;
  const pose = (i: 0 | 1 | 2, p: V3, e: number): { g?: V3; d?: V3; giron?: boolean } => { const q = m(i, p, e); return q ?? { giron: true }; };
  const papa = assise(T, "pere7", PA, boit(1) > 0.4 ? F("ferme", "doux", "ferme") : F("joie", "doux", "sourire"), { ...pose(1, PA, 1.04), tete: [mel(s === "TAS-1" ? -0.35 : 0.06 * Math.sin(T * 0.6), 0.75, loin), -0.02 - 0.16 * boit(1), 0], plus: tient(d, T, 1, noue), touche: ["garcon", "mere"] });
  const maman = assise(T, "mere", MA, boit(0) > 0.4 ? F("ferme", "doux", "ferme") : F("joie", "doux", "sourire"), { ...pose(0, MA, 0.97), tete: [mel(s === "TAS-1" ? 0.4 : 0.05 * Math.sin(T * 0.5 + 2), -0.75, loin), -0.02 - 0.14 * boit(0), 0], plus: tient(d, T, 0), touche: ["garcon", "pere7"] });
  if (!debt) return [papa, maman, assise(T, "garcon", GA, boit(2) > 0.4 ? F("ferme", "haut", "ferme") : s === "TAS-1" ? F("joie", "haut", "rire") : F("joie", "haut", "sourire"), { ...pose(2, GA, 0.8), tete: [0.12 * Math.sin((T - a) * 1.6) + 0.55 * loin, -0.05 - 0.14 * boit(2), 0], plus: tient(d, T, 2), touche: ["pere7", "mere"] })];
  // debout derrière eux, puis tourné vers nous
  const c = s === "FIN-1" ? PI * retour(d, T) : 0, ry = FACE_MER + c, on = s === "FIN-1" ? signalFin(d, T) : 0, u = s === "FIN-1" ? k01(T, K(d).retournerais + 0.55, K(d).retournerais + 1.2) : 0, e = ECH.garcon, te = s === "FIN-1" ? PI * lisse((T - K(d).etToi) / 1.3) - c : 0, L0 = devantLui(G_DEBOUT, ry, e, -0.42, 2.28, 0.72), repos = devantLui(G_DEBOUT, ry, e, -0.4, 1.3, 0.35), sg = 0.5 + 0.5 * Math.sin(T * 1.9);
  let q: Pose = { ...debout(T, 1.2), torse: 0.02, tete: [borne(te, 0, 0.7) + 0.05 * Math.sin(T * 0.9), -0.03 + 0.03 * sg * u, 0.05 * u * Math.sin(T * 0.7)], bg: [-0.12, 0.14, -0.28] }; q = respire(q, T, 2, 0.15); q = saisir(G_DEBOUT, ry, e, q, { d: vers(repos, L0, u) }); q = s === "FIN-1" ? pieds(G_DEBOUT, FACE_MER, c, PI, e, q, 7) : plante(G_DEBOUT, ry, e, q);
  const v = s === "FIN-1" ? T - K(d).retournerais : 0, cl = Math.sin(T * 0.93) > 0.985;
  return [papa, maman, perso("garcon", G_DEBOUT, ry, q, cl ? F("ferme", "doux", "sourire") : v > 3.4 ? F("joie", "haut", "sourire") : F("grand", "haut", "sourire", [0, 0]), { plus: poche(on), etat: { touche: ["pere7", "mere"] } })];
}

// ------------------------------------------------------------------ Tout le monde, plan par plan
function calcule(d: Donnees, T: number, s: Seg): ActeurM[] {
  switch (s) {
    case "FLA-1": case "LOU-1": return [avant(d, T, s), lou(d, T, s), ...fete(d, T, s)];
    case "TOUR": return [leTour(d, T), lou(d, T, s), ...fete(d, T, s)];
    case "GLA-1": return [glacier(d, T), ...fete(d, T, s).filter((a) => a.p[0] > 6)];
    case "ARR-1": case "ARR-2": case "ARR-3": case "VIE-1": case "VIE-2": case "LEV-1": case "LEV-2": case "LEV-3": case "ATT-1": case "PAP-1": return [regardeVille(d, T, s), lou(d, T, s), ...fete(d, T, s)];
    case "COU-1": return [court(d, T, s), lou(d, T, s), ...fete(d, T, s)];
    case "COU-2": return [court(d, T, s)];
    case "COU-3": return [court(d, T, s), papaOuvre(d, T)];
    case "FEN-1": case "HOM-1": case "HAU-1": return [aLaFenetre(d, T, s)];
    case "SOR-1": case "SOR-2": return [sort(d, T, s)];
    case "BON-1": return bond(T, K(d).attrape - 0.62, P_BOND);
    case "BON-2": return porteHaut(T, K(d).attrape - 0.62, { p: P_LEVE });
    case "BON-3": return moussaillon(d, T);
    case "REC-1": case "REC-7": return raconte(d, T, s);
    case "REC-2": case "REC-3": case "REC-4": case "REC-5": case "REC-6": return versant(d, T, s);
    case "EAU-5": return derriereVitre(T, d);
    case "HIV-1": return auCarreau(d, T);
    case "LAM-2": return ensemble(d, T);
    case "AUB-3": case "AUB-4": return famille(d, T, s);
    case "TAS-1": case "TAS-2": case "MER-1": case "MER-2": case "TOI-1": case "FIN-1": return s === "MER-1" ? [] : soir(d, T, s);
    case "EAU-1": case "EAU-2": case "EAU-3": case "EAU-4": case "EAU-6": case "CRE-1": case "CRE-2": case "HIV-2": case "LAM-1": return seul(d, T, s);
    default: return []; // DUN-1, DUN-2, PLA-1, PLA-2, OEI-1, AUB-1, AUB-2, TOI-2
  }
}
let dernier: { d: Donnees; T: number; A: ActeurM[] } | null = null;
export function jeu(d: Donnees, T: number): ActeurM[] { if (dernier && dernier.d === d && dernier.T === T) return dernier.A; const A = avecBarbe(calcule(d, T, H.seg(d, T) as Seg)); dernier = { d, T, A }; return A; }
void suit; void bx; void tube; void cles; void mixP; void corps; void ySable; void HAUTE; void FACE; void regarde; void ((x: ListeO | M4 | Mb) => x);
