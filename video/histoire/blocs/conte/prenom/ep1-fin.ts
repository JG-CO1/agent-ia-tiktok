/**
 * LE DERNIER PRÉNOM — ÉPISODE 1, LA FIN (24,4 s ; docs/DERNIER-PRENOM-SCENARIO.md §5). PUR, en secondes depuis la fin du combat (T = 44,2 de combat1).
 *  0 → 2,9     Minuit se retourne, son gant descend vers MAËL ; deux bottes à pois se plantent entre les deux
 *  2,9 → 8,4   « Prends le mien ! » ; les quatre lettres se posent dans sa main, elle devient grise en regardant son frère
 *  8,4 → 12,6  « Cent jours. » ; au-dessus de l'horloge brisée, 100 s'allume, la file s'éloigne
 *  12,6 → 16,6 « J'arrive, Elma ! » ; dans son dos, ses mains font l'oiseau
 *  16,6 → 24,4 le bol de Mamie ; 99 ; (Short) « La suite m'a fait mal. »
 */
import { cy, liste, sp, type ListeO } from "../atelier/dessin";
import { bavarde } from "../atelier/temps";
import type { Eclairage } from "../atelier/Scene";
import type { LieuAtelier } from "../atelier/longue";
import type { ActeurM } from "../atelier/persos";
import { PI, alea, borne, k01, mel, pt, tr, type Pose, type V3 } from "../fleurs/poses";
import { saisir, suit } from "../physique/mouvement";
import { Q, add, anneau, av, bouge, choc, entre, joue, sub, vole, type Air, type Cle } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { FINM, w } from "./combat1";
import { eclabousse, lettres, matiere as rue, onde } from "./combat1-decor";
import { BLEU_PRENOM, ORANGE_PRENOM, etincelles, lueur, mot, prenom, type Cam3 } from "./neon";
import { ombre } from "./ombre";
import { ECH, FACE, bolSoupe, perso, surTete } from "./persos";
import { HORLOGE, rueFixe } from "./rue";
import { chemin, citoyen, eclaire, gens, oiseau, socle, sommet } from "./scene";
import type { Trajet } from "../physique/mouvement";

const EST = PI / 2, OUEST = -PI / 2, EM = ECH.mael, EE = ECH.elma, EN = ECH.minuit, EY = ECH.mamie, Z = -1;
export const F = { tourne: 0.25, main: 0.9, saut: 1.55, bottes: 1.95, p2: 2.9, v6: 3.1, p3: 4.75, paume: 5.35, L0: 5.95, pas: 0.42, visage: 7.35, p4: 8.45, v7: 8.95, cent: 10.75, p5: 10.45, p6: 12.6, v8: 12.85, p7: 14.75, p8: 16.55, bol: 16.95, v9: 17.45, p9: 18.75, p10: 20.4, v10: 20.7, n99: 21.6, fin: 24.4 };
type A2 = [number, number, number?]; const pds = (p: V3, ry: number, e: number, g: A2, d: A2, tg = 0, td = 0) => ({ g: w(p, ry, e, ...g), d: w(p, ry, e, ...d), tg, td });
// ------------------------------------------------------------------ Minuit
const MI: V3 = [51.9, 0, -1.1], DEB = Q({ torse: 0.02, tete: [0.1, 0, 0], bg: [0.06, 0.18, -0.22], bd: [0.06, 0.18, -0.22] }), TETE: V3 = [50.3, 2.05, Z], PAUME: V3 = [50.95, 1.9, -0.8];
const KM: Cle[] = [{ t: 0, p: FINM, ry: EST - 0.42, q: { ...DEB, torse: 0.1, tete: [0.42, 1.0, 0] } }, { t: F.tourne, p: FINM, ry: EST - 0.42, q: { ...DEB, torse: 0.1, tete: [0.42, 1.0, 0] } }, { t: F.main, p: MI, ry: OUEST, q: { ...DEB, tete: [0.4, 0, 0] } }, { t: 1.5, p: MI, ry: OUEST, q: Q({ y: -0.14, torse: 0.42, tete: [0.2, 0, 0], bg: [0.1, 0.2, -0.3], bd: [-1.3, 0, -0.3] }), mains: { d: TETE }, e: "arrive" }, { t: F.bottes, p: MI, ry: OUEST, q: Q({ y: -0.16, torse: 0.46, tete: [0.2, 0, 0], bg: [0.1, 0.2, -0.3], bd: [-1.3, 0, -0.3] }), mains: { d: add(TETE, [-0.12, -0.08, 0]) } },
  { t: F.bottes + 0.3, p: MI, ry: OUEST, q: Q({ torse: 0.04, tete: [0.42, 0, 0], bg: [0.06, 0.18, -0.22], bd: [-0.5, 0.2, -1.3] }), e: "part" }, { t: F.p3 + 0.1, p: MI, ry: OUEST, q: { ...DEB, tete: [0.5, 0, 0] } }, { t: F.paume, p: MI, ry: OUEST, q: { ...DEB, tete: [0.5, 0, 0] } }, { t: F.paume + 0.45, p: MI, ry: OUEST, q: Q({ torse: 0.2, tete: [0.36, 0, 0], bg: [0.06, 0.18, -0.22], bd: [-0.9, 0.05, -0.6] }), mains: { d: PAUME }, e: "arrive" }, { t: 8.0, p: MI, ry: OUEST, q: Q({ torse: 0.2, tete: [0.36, 0, 0], bg: [0.06, 0.18, -0.22], bd: [-0.9, 0.05, -0.6] }), mains: { d: PAUME } },
  { t: 8.55, p: MI, ry: OUEST + 0.25, q: Q({ torse: 0.02, tete: [0.24, 0, 0], bg: [0.06, 0.18, -0.22], bd: [-0.75, -0.1, -2.0] }), e: "arrive" }, { t: 10.2, p: MI, ry: OUEST + 0.25, q: Q({ torse: 0.02, tete: [0.24, 0, 0], bg: [0.06, 0.18, -0.22], bd: [-0.75, -0.1, -2.0] }) }, { t: 10.9, p: add(MI, [0.3, 0, -0.6]), ry: EST, q: DEB }, { t: 17, p: [68, 0, -5.6], ry: EST, q: DEB, e: "lin" }];
const minuit = (T: number): ActeurM => { const e = joue(T, KM, EN); return perso("minuit", e.p, e.ry, e.pose, T > F.p2 && T < F.paume + 0.3 ? FACE.vide : FACE.froid, { chapeau: false, ouv: bavarde(T, F.v7, F.v7 + 1.05), habit: { vent: T > 10.9 ? [-0.5, 0.05, 0.1] : [0.2, 0.05, 0.1] }, tinte: k01(T, 8.55, 8.6) * (1 - k01(T, 8.9, 9.2)) }); };
// ------------------------------------------------------------------ Elma
const PEL: V3 = [50.2, 0, Z], RYB = 0.45, BRAS = Q({ y: -0.05, torse: -0.04, tete: [-0.42, 0, 0], bg: [-0.1, 1.45, -0.1], bd: [-0.1, 1.45, -0.1] }), CALME = Q({ torse: 0, tete: [-0.4, 0, 0], bg: [0, 0.14, -0.15], bd: [0, 0.14, -0.15] }), REG = Q({ torse: 0.02, tete: [0.12, -1.0, 0.05], bg: [0, 0.14, -0.15], bd: [0, 0.14, -0.15] });
const PLA = pds(PEL, EST - 0.4, EE, [0.34, 0.12], [-0.34, -0.08]), PLB = pds(PEL, RYB, EE, [0.26, 0.05], [-0.26, 0]);
const KE: Cle[] = [{ t: 1.2, p: [46.9, 0, 0.6], ry: EST + 0.3, q: Q({ torse: 0.3, bg: [-1.2, 0.2, -1.2], bd: [0.8, 0.2, -1.2], jg: [0.5, 0, 0.7], jd: [-0.9, 0, 1.0] }) }, { t: F.saut, p: [48.0, 0.25, -0.1], ry: EST + 0.3, q: Q({ torse: 0.25, bg: [0.6, 0.6, -0.8], bd: [-1.2, 0.6, -0.8], jg: [-1.0, 0, 1.3], jd: [0.3, 0, 0.8] }), e: "lin" }, { t: F.bottes, p: PEL, ry: EST - 0.4, q: { ...BRAS, y: -0.2 }, arc: 0.55, pieds: PLA, e: "lin" }, { t: F.bottes + 0.25, p: PEL, ry: EST - 0.4, q: BRAS, pieds: PLA, e: "arrive" }, { t: 5.0, p: PEL, ry: EST - 0.4, q: BRAS, pieds: PLA }, { t: 5.5, p: PEL, ry: EST - 0.4, q: CALME, pieds: PLA }, { t: 6.1, p: PEL, ry: EST - 0.4, q: CALME, pieds: PLA }, { t: 6.75, p: PEL, ry: RYB, q: REG, pieds: PLB, arc: 0.03 }, { t: 9.0, p: PEL, ry: RYB, q: REG, pieds: PLB }];
/** Quand la lettre n° i quitte sa tête. */
export const part = (i: number): number => F.L0 + F.pas * i;
const kGris = (T: number): number => k01(T, part(1), part(3) + 0.55);
const JE = chemin([[50.3, -1.0], [53, -1.6], [70, -1.9]], 10.5, 1.75, 0, 0), JF: Trajet[] = Array.from({ length: 9 }, (_, n) => chemin([[52.6 + 1.35 * n, -6.6 + 0.5 * (n % 2)], [58 + 1.35 * n, -4.2], [74 + 1.35 * n, -3.4]], 10.3, 1.75, n, 0));

const elma = (T: number): ActeurM => {
  const face = T < 5.1 ? FACE.decide : T < 6.6 ? FACE.etonne : T < 10.6 ? FACE.triste : FACE.vide, g = kGris(T);
  if (T < 10.45) { const e = joue(T, KE, EE); return perso("elma", e.p, e.ry, e.pose, face, { gris: g, ouv: bavarde(T, F.v6, F.v6 + 0.95, 1) }); }
  const m = suit(JE, T, EE, () => 0, { amp: 0.7 }), h = T > F.p7 - 0.1 ? 1 : 0, dos = w(m.p, m.ry, EE, 0, -0.62, 1.02), q: Pose = { ...m.pose, tete: [0.3, 0, 0], torse: 0.06 }; return perso("elma", m.p, m.ry, h ? saisir(m.p, m.ry, EE, { ...q, bg: [0.7, 0.1, -0.3], bd: [0.7, 0.1, -0.3] }, { g: w(m.p, m.ry, EE, 0.1, -0.56, 1.0), d: w(m.p, m.ry, EE, -0.1, -0.56, 1.0) }) : q, face, { gris: 1, plus: h ? (L) => oiseau(L, dos, m.ry, EE, T, 1, 0.75) : undefined });
};
// ------------------------------------------------------------------ Maël, à terre
const X0 = 47.95, BASE: Pose = { ...Q(), torse: -0.55, tete: [-0.6, 0, 0], bg: [-1.35, 0.35, -1.35], bd: [-2.5, 0.25, -0.35], jg: [-0.2, 0.28, 0.3], jd: [-0.05, 0.25, 0.15] }, OUR: V3 = [49.35, 0.1, -0.62], sol = (dx: number, dz: number, y = 0.1): V3 => [X0 + dx, y, Z + dz];
const KA: Air[] = [{ t: 0, p: [X0, 0.42, Z], h: [1, 0.14, 0], f: [0.14, -1, 0], q: { ...BASE, torse: -0.4, tete: [-0.65, 0, 0] }, mains: { d: [49.48, 0.76, -0.6], g: sol(0.75, -0.55) } }, { t: F.tourne + 0.12, p: [X0, 0.42, Z], h: [1, 0.14, 0], f: [0.14, -1, 0], q: { ...BASE, torse: -0.4, tete: [-0.65, 0, 0] }, mains: { d: [49.48, 0.76, -0.6], g: sol(0.75, -0.55) } }, { t: F.tourne + 0.4, p: [X0, 0.4, Z], h: [1, 0.08, 0], f: [0.08, -1, 0], q: { ...BASE, torse: -0.25, tete: [-0.45, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) }, e: "part" },
  { t: F.main, p: [X0, 0.4, Z], h: [1, 0.12, 0], f: [0.12, -1, 0], q: { ...BASE, torse: -0.22, tete: [-0.72, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) } }, { t: 3.4, p: [X0, 0.42, Z], h: [1, 0.16, 0], f: [0.16, -1, 0], q: { ...BASE, torse: -0.26, tete: [-0.78, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) } }, { t: 6.0, p: [X0, 0.42, Z], h: [1, 0.16, 0], f: [0.16, -1, 0], q: { ...BASE, torse: -0.26, tete: [-0.78, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) } }, { t: 7.0, p: [X0 + 0.05, 0.44, Z], h: [1, 0.2, 0], f: [0.2, -1, 0], q: { ...BASE, torse: -0.36, tete: [-0.74, 0, 0] }, mains: { d: [49.35, 0.75, -0.8], g: sol(0.8, -0.6) } }, { t: 10.5, p: [X0 + 0.05, 0.44, Z], h: [1, 0.2, 0], f: [0.2, -1, 0], q: { ...BASE, torse: -0.36, tete: [-0.74, 0, 0] }, mains: { d: [49.35, 0.62, -0.8], g: sol(0.8, -0.6) } },
  { t: F.v8 - 0.1, p: [X0 + 0.1, 0.44, Z], h: [1, 0.22, 0], f: [0.22, -1, 0], q: { ...BASE, torse: -0.5, tete: [-0.3, 0, 0] }, mains: { d: OUR, g: sol(0.85, -0.6) } }, { t: F.v8 + 0.25, p: [X0 + 0.15, 0.48, Z], h: [1, 0.3, 0], f: [0.3, -1, 0], q: { ...BASE, torse: -0.45, tete: [-0.4, 0, 0] }, mains: { d: [49.8, 0.62, -0.1], g: sol(0.95, -0.6) }, e: "part" }, { t: F.p7 - 0.3, p: [X0 + 0.15, 0.48, Z], h: [1, 0.3, 0], f: [0.3, -1, 0], q: { ...BASE, torse: -0.45, tete: [-0.38, 0, 0] }, mains: { d: [49.8, 0.58, -0.1], g: sol(0.95, -0.6) } }, { t: F.p7 + 0.3, p: [X0 + 0.1, 0.4, Z], h: [1, 0.06, 0], f: [0.06, -1, 0], q: { ...BASE, torse: -0.12, tete: [-0.1, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) }, e: "part" },
  { t: F.bol + 0.1, p: [X0 + 0.1, 0.4, Z], h: [1, 0.06, 0], f: [0.06, -1, 0], q: { ...BASE, torse: -0.12, tete: [-0.1, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) } }, { t: F.bol + 0.6, p: [X0 + 0.1, 0.42, Z], h: [1, 0.14, 0], f: [0.14, -1, 0], q: { ...BASE, torse: -0.26, tete: [-0.7, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) } }, { t: F.p10, p: [X0 + 0.1, 0.42, Z], h: [1, 0.16, 0], f: [0.16, -1, 0], q: { ...BASE, torse: -0.3, tete: [-0.85, 0, 0] }, mains: { d: OUR, g: sol(0.8, -0.6) } }];
const PAS: V3 = [48.35, 0, Z], RYA = EST - 0.95, G2: Pose["jg"] = [0.02, 0.1, 1.98], mainsB = (y: number, z: number): { g: V3; d: V3 } => ({ g: w(PAS, RYA, EM, 0.27, z, y), d: w(PAS, RYA, EM, -0.27, z, y) }), ASSIS = (t: number, o: Partial<Pose>, y: number, z: number, e?: Cle["e"]): Cle => ({ t, p: PAS, ry: RYA, q: Q({ y: -0.48, jg: G2, jd: G2, bg: [-0.8, 0.1, -1.2], bd: [-0.8, 0.1, -1.2], ...o }), mains: mainsB(y, z), e });
const KG: Cle[] = [ASSIS(F.p10 - 0.1, { torse: 0.3, tete: [0.25, 0, 0] }, 1.0, 0.72), ASSIS(F.p10 + 0.3, { torse: 0.16, tete: [0.2, 0, 0] }, 1.12, 0.66), ASSIS(22.4, { torse: 0.1, tete: [0.05, 0.1, 0] }, 1.14, 0.64), ASSIS(23.55, { torse: 0.08, tete: [0.0, 0.1, 0] }, 1.14, 0.64), ASSIS(24.0, { torse: -0.12, tete: [-0.32, 0, 0] }, 1.52, 0.6, "arrive"), ASSIS(25, { torse: -0.14, tete: [-0.38, 0, 0] }, 1.54, 0.6)];
const mael = (T: number): ActeurM => {
  const face = T < 2.2 ? FACE.mal : T < 6.5 ? FACE.etonne : T < F.v8 ? FACE.peur : T < F.p7 ? FACE.force : T < F.p9 ? FACE.sonne : T < F.p10 ? FACE.etonne : T < 23.5 ? FACE.decide : FACE.decide, o = { braises: T < F.p8 ? mel(4, 1.2, k01(T, 2, 9)) : 0.4, ouv: bavarde(T, F.v8, F.v8 + 1.45) || bavarde(T, F.v10, F.v10 + 2.75, 3), habit: { vent: [0.1, 0, 0.1] as V3 } };
  if (T < F.p10 - 0.05) { const e = vole(T, KA, EM); return bouge(perso("mael", [0, 0, 0], 0, e.pose, face, o), e.M); }
  const e = joue(T, KG, EM); return perso("mael", e.p, e.ry, e.pose, face, o);
};
// ------------------------------------------------------------------ Mamie et le bol
export const BOL: V3 = [49.85, 0.11, -0.25], PY: V3 = [51.0, 0, -0.3], RYM = OUEST - 0.1;
const KY: Cle[] = (() => { const P1 = pds(PY, RYM, EY, [0.26, 0.05], [-0.26, -0.05]), POSE = Q({ y: -0.42, torse: 0.95, tete: [-0.5, 0, 0], bg: [-1.2, 0, -0.4], bd: [0.2, 0.25, -0.9] }), HAN = Q({ torse: -0.04, tete: [0.34, 0, 0], bg: [0.15, 0.55, -1.9], bd: [0.15, 0.55, -1.9] }); return [{ t: 16, p: PY, ry: RYM, q: { ...POSE, y: -0.3 }, pieds: P1, mains: { g: [49.95, 0.75, -0.25] } }, { t: F.bol, p: PY, ry: RYM, q: POSE, pieds: P1, mains: { g: [49.95, 0.24, -0.25] }, e: "lin" }, { t: F.bol + 0.2, p: PY, ry: RYM, q: POSE, pieds: P1, mains: { g: [49.95, 0.24, -0.25] } }, { t: F.bol + 0.85, p: PY, ry: RYM, q: HAN, pieds: P1 }, { t: 19.6, p: PY, ry: RYM, q: HAN, pieds: P1 }, { t: 19.95, p: PY, ry: RYM, q: { ...HAN, tete: [0.42, 0, 0.12] }, pieds: P1 }, { t: 25, p: PY, ry: RYM, q: { ...HAN, tete: [0.42, 0, 0.12] }, pieds: P1 }]; })();
const mamie = (T: number): ActeurM => { const e = joue(T, KY, EY); return perso("mamie", e.p, e.ry, e.pose, T > 19.05 ? FACE.dedain : FACE.calme, { bol: false, ouv: bavarde(T, F.v9, F.v9 + 1.45, 1) || bavarde(T, F.v9 + 1.66, F.v9 + 2.5, 2) }); };
export const presents = (T: number): ActeurM[] => { const l = [mael(T)]; if (T < F.p8) l.push(minuit(T)); if (T > 1.2 && T < F.p8) l.push(elma(T)); if (T < F.p8) l.push(...(T < 10.3 ? JF.map((j, n) => citoyen(`gris${n}`, n * 5 + 1, [52.6 + 1.35 * n, 0, -6.6 + 0.5 * (n % 2)], -0.5, Q({ torse: 0.06, tete: [0.24, 0, 0], bg: [0.04, 0.12, -0.1], bd: [0.04, 0.12, -0.1] }), FACE.vide, 1, { figurant: true, ech: 0.92 + 0.14 * alea(n * 7 + 3) })) : gens(T, JF))); if (T >= F.p8) l.push(mamie(T)); return l; };

// ------------------------------------------------------------------ Le dessin
export const HP: V3 = [HORLOGE[0] - 1.3, 3.15, HORLOGE[2] - 2.5];
export function effets(T: number, cam: Cam3): ListeO {
  const L = liste(), P = presents(T); socle(L, P, T, cam); const m = P[0], mi = P.find((a) => a.id === "minuit"), e = P.find((a) => a.id === "elma"), et = lettres(43), tir = k01(T, F.main, 1.5) * (1 - k01(T, F.bottes, F.bottes + 0.3));
  prenom(L, m, "MAËL", T, cam, { c: ORANGE_PRENOM, dx: T < F.p10 ? -0.75 : 0, dy: T < F.p10 ? 0.12 : surTete("mael"), etat: (i) => { const q = et(i), g = Math.floor(T * 18) * 5 + i; return { ...q, k: (q.k ?? 1) * (T > F.p9 ? 1 : alea(g) > 0.12 ? 0.9 : 0.4) * (i === 2 && T > 5 ? 2 : 1), d: [tir * (0.1 * i + 0.1), tir * 0.3 * Math.abs(Math.sin(T * 9 + i)), 0] }; } });
  for (const a of P) if (a.id.startsWith("gris")) ombre(L, a, T, 2.0, { c: "#6A7088" }); if (T < 1.2 || T > F.p8) void 0; ombre(L, m, T, T < F.p10 ? 1.3 : 3, { c: "#FF8A2A" });
  if (e && mi) {
    ombre(L, e, T, 1.5, { c: kGris(T) > 0.6 ? "#6A7088" : BLEU_PRENOM }); const hd = add(ou(mi, "mainD"), [0, 0.16, 0]);
    if (T < part(3)) prenom(L, e, "ELMA", T, cam, { c: BLEU_PRENOM, dx: 0.1, halo: 0.6, etat: (i) => ({ vu: T < part(i), k: 1 + 0.3 * k01(T, F.v6, F.v6 + 0.2) * (1 - k01(T, 4, 4.4)) }) });
    const so = add(sommet(e), [0, 0.28, 0]); [..."ELMA"].forEach((c, i) => { const v = T - part(i); if (v < 0 || T > 8.6) return; const k = av(v, 0, 0.62, "doux"), x = add(entre(add(so, [0.12 * (i - 1.5), 0, 0.12 * (1.5 - i)]), add(hd, [0.05 * (i - 1.5), 0.05, 0.13 * (1.5 - i)]), k), [0, 0.75 * Math.sin(PI * k), 0.2 * Math.sin(PI * k)]), ry = Math.atan2(cam.pos[0] - x[0], cam.pos[2] - x[2]); mot(L, tr(null, x, [0, ry, 0.5 * Math.sin(PI * k)], mel(0.35, 0.17, k)), c, { c: BLEU_PRENOM, lum: 1.7, ep: 0.14, fond: true, halo: 0.9 }); if (v < 0.5) etincelles(L, so, T, part(i), "#BFE0FF", 10, 1.0); if (v > 0.6 && v < 1) lueur(L, hd, cam.pos, 0.9, 1 - (v - 0.6) / 0.4, "#8FCBFF"); });
    if (T > 8.4 && T < 9.3) { lueur(L, ou(mi, "mainD"), cam.pos, 1.0, 0.8 * (1 - k01(T, 8.7, 9.3)), "#9A5CFF"); etincelles(L, ou(mi, "mainD"), T, 8.55, "#C9A8FF", 16, 1.2); }
    if (tir > 0.05) lueur(L, ou(mi, "mainD"), cam.pos, 1.0 * tir, 0.6 * tir, "#9A5CFF");
    const u = T - F.bottes; eclabousse(L, [PEL[0], 0, Z], u, 30, 4.2, 501); onde(L, cam, u, [PEL[0], 0, Z], 1.9, 0.5, 0.35, 511); if (u > 0 && u < 0.5) anneau(L, [PEL[0], 0.05, Z], [0, 1, 0], u, { r: 1.9, d: 0.45, e: 0.07, c: "#FFD534" });
  }
  // le compte à rebours, au-dessus de l'horloge brisée
  if (T > F.cent - 0.35) { const n = T < F.n99 ? "100" : "99", v = T - (T < F.n99 ? F.cent : F.n99), al = T < F.cent ? (Math.floor((T - F.cent + 1) * 15) % 3 === 0 ? 0.5 : 0) : 1, p: V3 = [HP[0] + (T < F.p10 ? 0.1 : -0.6), 7.3, HP[2] + 0.4], ry = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), s = 2.5 * (1 + 0.35 * Math.exp(-Math.max(0, v) * 12)); if (al > 0) { mot(L, tr(null, p, [0, ry, 0], s), n, { c: "#FFB84A", lum: 1.8 * al, ep: 0.17, fond: true, halo: 0.9 * al }); if (v > 0 && v < 0.5) etincelles(L, add(p, [0, -1, 0.3]), T, T < F.n99 ? F.cent : F.n99, "#FFD27A", 26, 2.4); lueur(L, p, cam.pos, 5, 0.28 * al, "#FFB84A"); } }
  if (T > 16) { const j = T > F.p10 - 0.05, h = mainsMilieu(m), p: V3 = j ? h : T < F.bol ? add(BOL, [0, 0.5 * ((F.bol - T) / (F.bol - 16)) ** 1, 0]) : BOL; bolSoupe(L, p, T, 1.05); const u = T - F.bol; eclabousse(L, [BOL[0], 0, BOL[2]], u, 12, 1.6, 601); for (let i = 0; i < 3; i++) { const q = (T * 0.55 + i / 3) % 1; sp(L, add(p, [0.1 * Math.sin(T * 2 + i * 2) * q, 0.3 + 0.9 * q, 0.06 * Math.cos(T * 1.7 + i)]), [0.05 + 0.05 * q, 0.12 + 0.12 * q, 0.05 + 0.05 * q], "#DCE8FF", "lum", undefined, null, Math.round(8 * 0.35 * (1 - q)) / 8); } if (P[1]) { prenom(L, P[1], "MAMIE", T, cam, { c: "#FFFFFF", dy: surTete("mamie") }); ombre(L, P[1], T, 0.4, { c: "#FFFFFF" }); } }
  void cy; return L;
}
const mainsMilieu = (a: ActeurM): V3 => { const g = ou(a, "mainG"), d = ou(a, "mainD"); return [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 + 0.05, (g[2] + d[2]) / 2]; };
export function matiere(_T: number): ListeO { const L = liste(), G = rue(41.5); for (const k of ["b", "c", "s"] as const) L[k].push(...G[k]); return L; }
export function tremble(T: number): V3 { let r: V3 = [0, 0, 0]; for (const [t, a, d] of [[F.bottes, 0.2, 0.3], [F.cent, 0.12, 0.25], [F.bol, 0.08, 0.2], [F.n99, 0.08, 0.2]] as const) r = add(r, choc(T, t, a, d)); return r; }
export function lumieres(T: number): Eclairage { return eclaire(T < F.p5 ? 50.2 : T < F.p6 ? 47 : T < F.p7 ? 48.8 : T < F.p8 ? 56 : 49, 0, T < F.p8 ? 0.9 : 1, T > F.L0 && T < 9 ? [{ p: [50, 2.6, 0.8], c: "#58B4FF", i: 26, dd: 7 }] : T > F.p6 && T < F.p7 ? [{ p: [52.2, 1.6, -2.4], c: "#FFE9D2", i: 34, dd: 9 }] : T > F.p8 ? [{ p: [49.6, 1.3, 1.6], c: "#FFC98A", i: 26, dd: 8 }] : [], 66); }
export const FIN0 = 340;
export const FIN1: LieuAtelier = { id: "ep1b", ou: () => "avant-casse", acteurs: (_d, T) => presents(T - FIN0), fixe: (r) => rueFixe(r), mobile: (_d, T) => matiere(T - FIN0), effets: (_d, T, cam) => effets(T - FIN0, cam), lumiere: (_d, T) => lumieres(T - FIN0) };
void pt; void borne; void sub;
