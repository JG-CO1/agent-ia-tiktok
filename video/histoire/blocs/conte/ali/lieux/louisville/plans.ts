/** Lieu « louisville » — les plans : l'enfance (chapitre 1), la médaille (chapitre 2), le centre, l'adieu, le cortège et la petite salle (chapitre 6). */
import type { Cam } from "../../../../maths";
import type { CtxGen } from "../../../../types";
import type { ReglageCine } from "../../../../cinema";
import { PL, vise, type PlanLong } from "../../../atelier/longue";
import { cut, type Donnees } from "../../../atelier/temps";
import { borne, k01, lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { M1, M2, M6, acteurs, corbillard, coupsGala, duelGala, marcheNY, veloRue, voitureDefile, zCouloir } from "./gens";

const D = (c: CtxGen) => c.data as Donnees;
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Tête d'un acteur, à l'instant T du plan (ou `T0` pour une visée fixe, sans suivre ses tremblements). */
const tete = (c: CtxGen, id: string, T0 = c.T): V3 => { const a = acteurs(D(c), T0).find((q) => q.id === id); return a ? pt(a.sq.tete, [0, 0.38, 0]) : [0, 2, 0]; };
const GROS: ReglageCine = { ouverture: 0.001, flou: 0.0085 }, MOYEN: ReglageCine = { ouverture: 0.0005, flou: 0.006 };
/** Petite secousse amortie après chaque instant de `t`. */
const sec = (cam: Cam, T: number, t: number[], a = 0.05, r = 0.15): Cam => {
  let k = 0; for (const q of t) if (T > q && T < q + 1) k = Math.max(k, Math.exp(-(T - q) / r));
  return k < 0.01 ? cam : { ...cam, pos: [cam.pos[0] + a * 0.5 * k * Math.sin(T * 83), cam.pos[1] + a * k * Math.cos(T * 71), cam.pos[2]], look: [cam.look[0] - a * k * Math.sin(T * 83), cam.look[1] - a * 0.6 * k * Math.cos(T * 71), cam.look[2]] };
};
const pl = (id: string, titre: string, s: number, k: number, f: Parameters<typeof PL>[5]) => PL("louisville", `LOU-${id}`, titre, s, k, f);
/** Plan simple : de `a` à `b`, visée de `ca` à `cb`. */
const tr2 = (c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: [number, number], sx = 0.5, sy = 0.45, o: ReglageCine = {}, k = lisse(c.p)) => { const pos = m3(a, b, k), s = m3(ca, cb, k); return { cam: vise(pos, s, mel(fov[0], fov[1], k), sx, sy), cine: { focus: dist(pos, s), ...o } }; };

export const PLANS: PlanLong[] = [
  // ================================================================ CHAPITRE 1 — l'enfance
  pl("01", "Louisville sous la neige", 1, 0, (c) => tr2(c, [-10.5, 6.2, 11.5], [-7.2, 4.2, 8.2], [0.2, 2.9, -6], [0.4, 2.5, -6], [42, 40], 0.56, 0.5, { ouverture: 0.0002 })),
  pl("02", "17 janvier 1942", 1, 4, (c) => { const k = lisse(c.p), pos = m3([-2.42, 1.98, 2.95], [-2.12, 2.02, 3.12], k); return { cam: vise(pos, [-2.55, 1.76, 1.35], 38, 0.32, 0.46), cine: { ...GROS, focus: mel(1.65, 4.7, k01(c.p, 0.62, 0.95)) } }; }),
  pl("03", "Un bébé", 1, 8, (c) => tr2(c, [0.75, 2.2, 1.9], [0.45, 2.1, 1.45], [-1.5, 1.95, -1.3], [-1.45, 1.9, -1.25], [38, 38], 0.5, 0.42, MOYEN)),
  pl("04", "Son nom : Cassius", 1, 11, (c) => tr2(c, [-0.72, 1.86, 0.5], [-0.95, 1.72, 0.22], [-0.98, 1.3, -0.86], [-1.05, 1.32, -0.86], [38, 36], 0.5, 0.48, GROS)),
  pl("05", "Le petit poing, l'ombre du champion", 1, 18, (c) => tr2(c, [-0.9, 2.05, 4.3], [-0.35, 2.05, 3.5], [0.15, 2.3, -3.2], [0.45, 2.4, -3.2], [44, 44], 0.5, 0.47, { focus: 6, ouverture: 0.0002 })),
  pl("06", "Il grandit", 1, 27, (c) => { const a = acteurs(D(c), c.T)[0], x = a.p[0]; const pos: V3 = [x + mel(1.9, 0.5, c.p), 1.35, 3.6]; return { cam: vise(pos, [x, 1.35, -2.0], 40, 0.45, 0.47), cine: { ...MOYEN, focus: dist(pos, [x, 1.3, -2]) } }; }),
  pl("07", "Deux fontaines", 1, 34, (c) => tr2(c, [0.35, 2.7, 9.6], [0.1, 2.35, 8.2], [0, 2.5, -2.5], [0, 2.45, -2.5], [44, 42], 0.5, 0.46, { focus: 10.5, ouverture: 0.0002 })),
  pl("08", "NOIRS", 1, 43, (c) => tr2(c, [4.5, 1.75, 1.3], [4.15, 1.8, 0.9], [2.55, 2.45, -2.7], [2.5, 2.4, -2.7], [44, 42], 0.55, 0.44, MOYEN)),
  pl("09", "En pleine face", 1, 49, (c) => { const h = tete(c, "ali", cut(D(c), 1, 54) - 0.1), pos = m3([2.1, 1.3, -2.15], [1.95, 1.34, -1.85], lisse(c.p)); return { cam: vise(pos, h, 34, 0.44, 0.42), cine: { ...GROS, focus: dist(pos, h) - 0.2 } }; }),
  pl("10", "Le vélo rouge", 1, 54, (c) => { const V = veloRue(D(c), Math.min(c.T, cut(D(c), 1, 62) - 0.02))!, x = V.M.elements[12]; const pos: V3 = [x + mel(3.1, 1.7, lisse(c.p)), mel(0.85, 1.15, c.p), mel(7.9, 7.5, c.p)]; return { cam: vise(pos, [x + 0.15, 1.12, 4.6], 38, 0.46, 0.5), cine: { ...MOYEN, focus: dist(pos, [x, 1, 4.6]) } }; }),
  pl("11", "On lui vole", 1, 62, (c) => tr2(c, [3.95, 0.5, 1.75], [4.15, 0.55, 1.5], [5.7, 0.8, -0.5], [6.0, 0.8, -0.5], [48, 46], 0.52, 0.5, MOYEN)),
  pl("12", "Son vélo !", 1, 68, (c) => { const k = lisse(c.p), pos = m3([5.5, 0.4, 1.05], [5.62, 0.46, 0.8], k); return { cam: vise(pos, [6.1, 1.15, -2.35], 46, 0.52, 0.44), cine: { ...MOYEN, focus: mel(1.2, 3.2, k01(c.p, 0.35, 0.75)) } }; }),
  pl("13", "La rage", 1, 71, (c) => { const h = tete(c, "ali", M1(D(c), 72)), pos = m3([6.62, 1.62, -0.55], [6.45, 1.72, -0.85], lisse(c.p)); return { cam: sec(vise(pos, [h[0], h[1] - 0.12, h[2]], 36, 0.46, 0.44), c.T, [M1(D(c), 72), M1(D(c), 74)], 0.018, 0.4), cine: { ...GROS, focus: dist(pos, h) - 0.25 } }; }),
  pl("14", "Trouver un policier", 1, 77, (c) => tr2(c, [14.4, 1.7, 3.8], [16.1, 1.9, 3.4], [16.4, 1.75, -1.6], [18.4, 1.85, -1.7], [42, 42], 0.5, 0.46, { ouverture: 0.0003 })),
  pl("15", "Je vais le taper !", 1, 84, (c) => { const h: V3 = [17.9, 1.92, -1.6], pos = m3([20.0, 2.5, 0.5], [19.85, 2.45, 0.42], lisse(c.p)); return { cam: vise(pos, h, 34, 0.31, 0.45), cine: { ...MOYEN, focus: dist(pos, h) - 0.2 } }; }),
  pl("16", "Ce policier-là", 1, 95, (c) => { const h = tete(c, "joe", cut(D(c), 1, 95) + 0.8), pos = m3([17.25, 2.15, -0.25], [17.45, 2.25, -0.5], lisse(c.p)); return { cam: vise(pos, h, 34, 0.56, 0.42), cine: { ...GROS, focus: dist(pos, h) - 0.25 } }; }),
  pl("17", "La petite salle de boxe", 1, 102, (c) => tr2(c, [-5.4, 2.9, 6.5], [-3.9, 2.55, 6.1], [0.3, 1.7, -1.4], [0.8, 1.7, -1.2], [50, 48], 0.5, 0.47, { focus: 7.5, ouverture: 0.0002 })),
  pl("18", "Il se penche", 1, 113, (c) => tr2(c, [17.0, 1.75, 2.5], [17.4, 1.7, 1.9], [18.65, 1.85, -1.7], [18.75, 1.85, -1.7], [38, 38], 0.5, 0.46, MOYEN)),
  pl("19", "Avant de défier", 1, 126, (c) => { const h = tete(c, "ali", M1(D(c), 128)), pos = m3([19.05, 1.62, 0.75], [18.9, 1.64, 0.55], lisse(c.p)); return { cam: vise(pos, h, 32, 0.4, 0.42), cine: { ...GROS, focus: dist(pos, h) - 0.2 } }; }),
  pl("20", "La porte s'ouvre", 1, 131, (c) => tr2(c, [19.6, 1.45, 2.6], [20.2, 1.5, 1.5], [21.7, 1.95, -3.4], [21.7, 1.95, -3.6], [42, 42], 0.52, 0.46, MOYEN)),
  pl("21", "Imagine la scène", 1, 136, (c) => tr2(c, [-2.2, 1.75, 1.3], [-2.55, 1.8, 0.7], [-3.75, 2.05, -5], [-3.75, 2.1, -5], [42, 42], 0.5, 0.46, { focus: 4.6, ouverture: 0.0003 })),
  pl("22", "Pas encore le champion", 1, 138, (c) => tr2(c, [-2.95, 1.55, -0.55], [-3.1, 1.6, -0.95], [-3.75, 2.65, -8], [-3.8, 2.6, -8], [50, 48], 0.5, 0.45, { focus: mel(7, 1.9, k01(c.p, 0.7, 0.95)), ouverture: 0.0003 })),
  pl("23", "Les gants trop grands", 1, 146, (c) => tr2(c, [0.15, 1.86, 4.15], [-0.15, 1.8, 3.75], [-0.4, 1.6, 1.75], [-0.4, 1.6, 1.75], [38, 36], 0.5, 0.45, { ...GROS, ouverture: 0.0006, focus: mel(2.2, 1.85, c.p) })),
  pl("24", "Premier combat", 1, 151, (c) => tr2(c, [-4.2, 4.7, 7.8], [-3.2, 3.9, 6.7], [0, 2.0, 0.6], [0, 2.1, 0.4], [46, 44], 0.5, 0.48, { ouverture: 0.0002 })),
  pl("25", "Il gagne", 1, 157, (c) => { // par-dessus l'épaule du rival, la caméra tourne avec eux : le visage de Cassius, toujours
    const U = duelGala(D(c), c.T), a = U.p1, b = U.p2, l = Math.hypot(b[0] - a[0], b[2] - a[2]), u = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], s = u[0] >= 0 ? 1 : -1, r = tr2(c, [a[0] + u[0] * 1.75 - s * u[1] * 2.35, 2.4, a[2] + u[1] * 1.75 + s * u[0] * 2.35], [a[0] + u[0] * 1.6 - s * u[1] * 2.1, 2.45, a[2] + u[1] * 1.6 + s * u[0] * 2.1], [a[0], 2.32, a[2]], [a[0], 2.32, a[2]], [45, 44], 0.32, 0.44, MOYEN); return { ...r, cam: sec(r.cam, c.T, coupsGala(D(c)).filter((q) => !q.rate).map((q) => q.t), 0.06) }; }),
  pl("26", "Trois juges", 1, 164, (c) => tr2(c, [-1.9, 2.35, 2.6], [-1.2, 2.3, 2.9], [0.1, 2.15, 5.9], [0.0, 2.15, 5.9], [50, 50], 0.5, 0.46, { ouverture: 0.0003 })),
  pl("27", "Il a gagné", 1, 171, (c) => { const g = M1(D(c), 175), r = tr2(c, [0.55, 1.75, 2.5], [-0.35, 1.7, 2.45], [-0.15, 2.65, 0], [-0.4, 2.8, 0], [56, 58], 0.5, 0.47, MOYEN); return { ...r, cam: sec(r.cam, c.T, [g], 0.04, 0.25) }; }),
  pl("28", "En classe", 1, 176, (c) => tr2(c, [4.2, 2.45, -3.6], [4.0, 2.3, -2.9], [2.5, 1.95, 0.3], [2.55, 1.95, 0.3], [44, 42], 0.52, 0.46, MOYEN)),
  pl("29", "Il rêve", 1, 182, (c) => { const h = tete(c, "ali", M1(D(c), 184)), pos = m3([h[0] + 0.62, 1.85, h[2] - 2.3], [h[0] + 0.55, 1.88, h[2] - 2.05], lisse(c.p)); return { cam: vise(pos, h, 38, 0.42, 0.5), cine: { ...GROS, focus: dist(pos, h) - 0.2 } }; }),
  pl("30", "Il boxe dans les couloirs", 1, 186, (c) => { const z = zCouloir(D(c), c.T), pos: V3 = [mel(0.95, 0.45, c.p), 1.45, z + mel(3.7, 3.3, c.p)]; return { cam: vise(pos, [0, 2.0, z], 46, 0.5, 0.44), cine: { ...MOYEN, focus: 3.3 } }; }),
  pl("31", "Le bulletin", 1, 195, (c) => tr2(c, [0.35, 2.75, 1.35], [0.2, 2.5, 1.1], [0.12, 1.2, 0.16], [0.12, 1.2, 0.18], [40, 40], 0.5, 0.45, MOYEN)),
  pl("32", "Des profs veulent lui refuser son diplôme", 1, 200, (c) => tr2(c, [-2.0, 2.75, 4.1], [-1.1, 2.55, 3.6], [0.7, 1.7, -0.5], [0.9, 1.7, -0.5], [42, 40], 0.5, 0.46, MOYEN)),
  pl("33", "Le directeur refuse", 1, 209, (c) => tr2(c, [1.9, 1.75, 1.75], [1.0, 1.72, 1.45], [-3.2, 2.2, 0.1], [-3.0, 2.15, 0.1], [40, 40], 0.42, 0.44, MOYEN)),
  pl("34", "Ce gamin-là", 1, 218, (c) => { const h = tete(c, "directeur", M1(D(c), 220)), pos = m3([3.86, 2.3, -7.5], [3.94, 2.34, -7.2], lisse(c.p)); return { cam: vise(pos, h, 36, 0.58, 0.43), cine: { ...GROS, ouverture: 0.0007, focus: mel(dist(pos, h) - 0.3, 1.7, k01(c.p, 0.6, 0.9)) } }; }),
  pl("35", "Il ira loin", 1, 224, (c) => { const z = -9.5 - 2.5 * (c.T - cut(D(c), 1, 224)), pos: V3 = [mel(-1.5, -1.1, c.p), mel(0.9, 1.2, c.p), z - mel(3.3, 2.9, c.p)]; return { cam: vise(pos, [0, 2.1, z], 48, 0.5, 0.43), cine: { ...MOYEN, focus: 3.1 } }; }),
  pl("36", "Très loin", 1, 229, (c) => { const k = c.p; return { cam: vise([mel(1.2, 0.35, k), mel(1.0, 1.35, k), mel(-9.9, -19.6, lisse(k))], [0, mel(2.0, 2.35, k), -29], mel(48, 46, k), 0.5, 0.46), cine: { focus: mel(5, 9.5, k), ouverture: 0.0003, bloom: 0.2 } }; }),

  // ================================================================ CHAPITRE 2 — la médaille
  pl("40", "La médaille autour du cou", 2, 180, (c) => { const m = marcheNY(D(c), c.T).p, k = lisse(c.p), pos: V3 = [m[0] + mel(0.75, 0.45, k), mel(1.95, 2.1, k), m[2] + mel(2.75, 2.95, k)]; return { cam: vise(pos, [m[0], mel(1.98, 2.1, k), m[2]], 38, 0.46, 0.45), cine: { ...GROS, focus: mel(2.6, 2.7, k) } }; }),
  pl("41", "New York", 2, 186, (c) => { const m = marcheNY(D(c), c.T).p, pos: V3 = [m[0] + mel(2.5, 1.9, c.p), mel(0.75, 0.95, c.p), m[2] + mel(4.9, 4.3, c.p)]; return { cam: vise(pos, [m[0] + 0.1, 2.0, m[2]], 58, 0.32, 0.62), cine: { focus: 5, ouverture: 0.0002 } }; }),
  pl("42", "Le défilé", 2, 196, (c) => { const v = voitureDefile(D(c), c.T); return tr2(c, [-3.5, 1.5, 4.9], [-2.7, 1.75, 5.2], [0, 2.75, v[2] - 1.6], [0, 2.75, v[2] - 1.6], [46, 42], 0.52, 0.45, { ouverture: 0.0004 }); }),
  pl("43", "Il entre au restaurant", 2, 202, (c) => tr2(c, [0.2, 2.3, -1.5], [0.7, 2.2, -0.7], [3.2, 2.1, 4.3], [3.1, 2.1, 3.2], [44, 42], 0.52, 0.45, MOYEN)),
  pl("44", "On refuse de le servir", 2, 212, (c) => tr2(c, [4.8, 2.6, 4.25], [4.65, 2.55, 4.0], [2.95, 2.4, 0.72], [2.95, 2.4, 0.72], [36, 35], 0.47, 0.42, MOYEN)),
  pl("45", "Champion olympique", 2, 218, (c) => { const d = D(c), k = lisse(k01(c.T, M2(d, 221), M2(d, 223))), pos = m3([2.05, 2.4, 0.75], [2.2, 2.1, 1.0], lisse(c.p)), s = m3([2.85, 2.48, 2.55], [2.85, 1.95, 2.6], k); return { cam: vise(pos, s, 36, 0.5, 0.43), cine: { ...GROS, focus: dist(pos, s) - 0.25 } }; }),
  pl("46", "Même pas une place à table", 2, 224, (c) => tr2(c, [-2.9, 4.9, 4.5], [-2.3, 4.5, 4.2], [1.3, 1.1, 0.9], [1.4, 1.1, 1.0], [52, 50], 0.5, 0.47, { ouverture: 0.0002 })),
  pl("47", "La vitre embuée", 2, 232, (c) => tr2(c, [-4.9, 1.95, 9.6], [-4.3, 1.95, 9.2], [-1.5, 2.3, 5.8], [-0.9, 2.3, 5.8], [42, 42], 0.5, 0.45, { ...MOYEN, focus: mel(4.6, 5.2, c.p) })),

  // ================================================================ CHAPITRE 6 — le centre, l'adieu, le cortège, la petite salle
  pl("50", "Le centre", 6, 130, (c) => tr2(c, [-5.5, 2.4, 20], [-3.2, 2.7, 18], [0.2, 5.0, -2], [0.6, 4.9, -2], [46, 44], 0.5, 0.48, { focus: 18, ouverture: 0.0001 })),
  pl("51", "Il ouvre son centre", 6, 138, (c) => tr2(c, [0.75, 2.15, 4.7], [1.1, 2.25, 4.1], [2.45, 2.25, 0.4], [2.45, 2.25, 0.4], [38, 36], 0.5, 0.44, MOYEN)),
  pl("52", "Les gants, le peignoir", 6, 145, (c) => tr2(c, [-4.5, 2.1, 6.5], [-4.95, 2.15, 6.1], [-6.5, 2.2, 3.5], [-6.5, 2.2, 3.5], [40, 38], 0.5, 0.45, MOYEN)),
  pl("53", "Un endroit pour les jeunes", 6, 153, (c) => tr2(c, [1.8, 1.45, -4.2], [1.4, 1.5, -3.2], [0.5, 1.95, 1.8], [0.5, 1.9, 1.2], [42, 42], 0.5, 0.42, MOYEN)),
  pl("54", "Devenir grand", 6, 161, (c) => tr2(c, [0.9, 1.35, 6.4], [0.2, 1.9, 8.6], [0, 4.5, -7.6], [0, 5.1, -7.6], [46, 46], 0.5, 0.48, { focus: 9, ouverture: 0.0001 })),
  pl("55", "3 juin 2016", 6, 166, (c) => tr2(c, [2.0, 1.95, 3.1], [1.65, 1.85, 2.6], [0.75, 1.72, 0], [0.8, 1.7, 0], [36, 34], 0.55, 0.45, { ...GROS, focus: mel(3.25, 2.75, c.p) })),
  pl("56", "Le tabouret vide", 6, 174, (c) => tr2(c, [-2.9, 3.3, 3.9], [-2.3, 3.0, 3.3], [2.3, 1.2, -2.2], [2.2, 1.2, -2.2], [40, 40], 0.52, 0.46, { ouverture: 0.0003 })),
  pl("57", "Le cortège", 6, 178, (c) => { const x = corbillard(D(c), c.T); return { cam: vise([mel(-1.2, -2.2, c.p), mel(0.65, 0.8, c.p), 8.6], [x + 2.4, 1.6, 5], 42, 0.45, 0.47), cine: { ...MOYEN, focus: Math.max(4, Math.abs(x + 4 + 1.7)) } }; }),
  pl("58", "Des dizaines de milliers", 6, 186, (c) => { const k = lisse(c.p); return { cam: vise(m3([9.5, 3.4, 5.6], [17.5, 13.5, 4.6], k), m3([-5, 1.4, 5], [-9, 0, 5], k), mel(50, 52, k), 0.5, 0.47), cine: { focus: 20, ouverture: 0.0001 } }; }),
  pl("59", "Des fleurs sur la voiture", 6, 197, (c) => tr2(c, [3.4, 1.0, 3.1], [3.0, 1.15, 3.2], [-0.6, 2.35, -0.6], [-0.7, 2.6, -0.4], [52, 54], 0.5, 0.47, { focus: 4.8, ouverture: 0.0003 })),
  pl("60", "Ils ont crié son nom", 6, 202, (c) => tr2(c, [-1.9, 1.95, 2.0], [-1.3, 1.95, 1.75], [-0.75, 2.35, -0.65], [-0.6, 2.35, -0.65], [38, 36], 0.5, 0.43, GROS)),
  pl("61", "Devant sa maison d'enfance", 6, 207, (c) => tr2(c, [-10.5, 6.2, 11.5], [-7.6, 4.9, 9.4], [0.2, 2.9, -6], [0.4, 2.6, -5], [42, 42], 0.56, 0.5, { ouverture: 0.0002 })),
  pl("62", "Devant son lycée", 6, 215, (c) => tr2(c, [-36.4, 3.1, 9.3], [-37.0, 3.2, 9.0], [-45.4, 4.7, -3], [-45.4, 4.7, -3], [48, 48], 0.5, 0.48, { ouverture: 0.0002 })),
  pl("63", "La petite salle de boxe", 6, 218, (c) => tr2(c, [31.0, 3.5, 9.2], [29.4, 3.3, 8.6], [22.6, 2.9, -3.5], [22.8, 3.0, -4], [46, 44], 0.5, 0.48, { ouverture: 0.0002 })),
  pl("64", "La première", 6, 225, (c) => tr2(c, [20.3, 1.8, 1.7], [20.7, 1.9, 1.1], [22.6, 3.1, -4.2], [22.4, 3.0, -4.2], [46, 45], 0.52, 0.46, { ouverture: 0.0003 })),
  pl("65", "Un gamin entre", 6, 227, (c) => tr2(c, [0.7, 1.55, 6.4], [-0.1, 1.65, 5.9], [5.7, 1.95, 2.6], [4.2, 1.8, 2.8], [42, 42], 0.55, 0.45, MOYEN)),
  pl("66", "Le vélo rouge", 6, 238, (c) => tr2(c, [-3.35, 1.25, 2.75], [-3.7, 1.12, 2.25], [-5.7, 0.86, 0.45], [-5.7, 0.84, 0.45], [40, 38], 0.4, 0.5, MOYEN)),
  pl("67", "Et toi ?", 6, 245, (c) => tr2(c, [3.7, 1.5, 5.7], [3.1, 1.55, 5.1], [0.85, 1.5, 2.7], [0.85, 1.58, 2.7], [38, 37], 0.64, 0.45, MOYEN)),
  pl("68", "T'en fais quoi ?", 6, 256, (c) => { // dernier plan : du visage au large, un seul recul continu ; à gauche, le vélo
    const f = M6(D(c), 259), k = lisse(borne((c.T - f + 0.3) / 11.6)) * 0.94 + 0.06 * c.p, pos = m3([0.72, 1.72, 4.75], [1.35, 2.35, 10.0], k), s = m3([0.85, 1.72, 2.75], [-1.15, 1.75, 0], lisse(k));
    return { cam: vise(pos, s, mel(36, 44, k), mel(0.54, 0.5, k), mel(0.44, 0.47, k)), cine: { ouverture: mel(0.001, 0.00015, k01(k, 0.1, 0.7)), flou: mel(0.0085, 0.004, k), focus: mel(1.8, 8.5, k) } };
  }),
];
