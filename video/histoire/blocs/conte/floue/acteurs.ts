/** « Règle floue » — qui est là et ce qu'ils font, plan par plan : Sacha, sa mère, le petit Sacha de la photo, les habitants, les gens aux fenêtres. PUR. */
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, jambeVers, melAngle, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type Trajet } from "../physique/mouvement";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import type { ListeO } from "../atelier/dessin";
import { ASC, ASSIS, BOL, CADRE2, E, ECH, EVIER, GRAND, GRAND7, H, H_BANC, H_TABLE, M1, M11, M12, M13, M8, M8B, M9, M9B, MP, PANO, PETIT, S1, S11, S12, S13, S2, S3, S4, S5, S8, S9, TACHE, cap, dit, scene, type Donnees, type Plan } from "./histoire";
import { DAME, FEN, HOMME, MERE, MERE_ETE, MONSIEUR, PASSANT, PASSANTE, PETIT as ST_PETIT, SACHA, TRAITS, VOISIN } from "./styles";
import { appareil, bn, chausson, doigts, h, indexPointe, m3, mainOuverte, mechesFolles, pompons, tartine, tasse, tel, type SqP } from "./objets";
import { BAIES, BALCON } from "./lieux";
import { texPhoto, texViseur } from "./toile";

type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const ST: Record<string, Style> = { sacha: SACHA, mere: MERE, petit: ST_PETIT, voisin: VOISIN, homme: HOMME, dame: DAME, monsieur: MONSIEUR, passante: PASSANTE, passant: PASSANT, fen0: FEN[0], fen1: FEN[1], fen2: FEN[2], fen3: FEN[3], fen4: FEN[4], fen5: FEN[5] };
const EC: Record<string, number> = { sacha: ECH.sacha, mere: ECH.mere, petit: ECH.petit, voisin: 1.0, homme: 1.0, dame: 0.95, monsieur: 1.0, passante: 0.95, passant: 1.0, fen0: 0.95, fen1: 1.0, fen2: 0.98, fen3: 0.95, fen4: 0.95, fen5: 0.96 };
const cligne = (T: number, g: number) => { const c = T / (2.7 + alea(g)) + alea(g * 3); return (c - Math.floor(c)) * 2.7 < 0.12; };
type O = Partial<ActeurM> & { /** mains qui reçoivent leurs doigts repliés */ mains?: "gd" | "g" | "d" | ""; fixe?: boolean; style?: Style; /** cheveux en bataille 0..1 */ fou?: number; rx?: number };
function gens(c: Ctx, id: string, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { fixe, mains = o.figurant ? "" : "gd", style, fou = 0.3, ...r } = o, T = c.T, g = id.length * 2.3 + id.charCodeAt(1), f: Face = { ...face, traits: [...(TRAITS[id] ?? []), ...(face.traits ?? [])] }, st = style ?? ST[id];
  const y = !fixe && cligne(T, g) && !["joie", "ferme"].includes(f.yeux) ? { ...f, yeux: "ferme" as const } : f;
  return acteur(id, p, ry, EC[id], pose, st, y, { ...r, plus: (L, sq, t) => { if (mains.includes("g")) doigts(L, sq.coudeG, st.peau); if (mains.includes("d")) doigts(L, sq.coudeD, st.peau); if (id === "mere") { mechesFolles(L, sq, T, fou); if (st === MERE) pompons(L, sq); } r.plus?.(L, sq, t); } });
}
const pied = (id: string, p: V3, ry: number, pose: Pose, plie = 0): Pose => (plie > 0.004 ? flechit(p, ry, EC[id], pose, plie) : plante(p, ry, EC[id], pose));
const main = (sq: SqP, cote: "g" | "d"): V3 => pt(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0]);
/** point donné dans le repère d'un corps posé en `p`, tourné de `ry` */
const loc = (p: V3, ry: number, v: V3): V3 => pt(tr(null, p, [0, ry, 0]), v);
const montre = (L: ListeO, sq: SqP, cote: "g" | "d", cible: V3, peau: string, ech: number): void => { const p = main(sq, cote), x = cible[0] - p[0], y = cible[1] - p[1], z = cible[2] - p[2]; indexPointe(L, tr(null, p, [-Math.atan2(y, Math.hypot(x, z)), Math.atan2(x, z), 0], ech, "YXZ"), peau); };
const ouverte = (L: ListeO, sq: SqP, cote: "g" | "d", peau: string, ech: number, ry = 0, rz = 0): void => { const p = main(sq, cote); mainOuverte(L, tr(null, [p[0], p[1], p[2] + 0.02], [-0.12, ry, rz], ech * 0.95, "YXZ"), peau, cote === "g" ? -1 : 1); };
const base = (T: number, g: number, fort = 0): Pose => respire(debout(T, g), T, g, fort);
/** Pas posés sur place ou presque : de `a` à `b` en tournant de `r0` à `r1`, `n` pas, pieds jamais glissés. */
function pas(c: Ctx, id: string, a: V3, b: V3, r0: number, r1: number, t0: number, t1: number, haut: Partial<Pose> = {}, g = 0, n = 2): { p: V3; ry: number; pose: Pose } {
  const T = c.T, ech = EC[id], u = borne((T - t0) / (t1 - t0)), k = lisse(u), p = m3(a, b, k), ry = melAngle(r0, r1, k); if (u <= 0 || u >= 1) { const q = u <= 0 ? a : b, r = u <= 0 ? r0 : r1; return { p: q, ry: r, pose: plante(q, r, ech, { ...base(T, g), ...haut }) }; }
  const repos = (f: number, s: number): V3 => { const q = m3(a, b, f), r = melAngle(r0, r1, f); return [q[0] + Math.cos(r) * 0.23 * ech * s, q[1], q[2] - Math.sin(r) * 0.23 * ech * s]; };
  const un = (s: 1 | -1): V3 => { let f0 = 0, f1 = 0, v = 0; for (let i = s > 0 ? 0 : 1; i < n; i += 2) { const ta = i / n, tb = (i + 0.94) / n, but = i + 2 >= n ? 1 : (i + 1.5) / n; if (u >= tb) { f0 = f1 = but; v = 0; } else if (u > ta) { f1 = but; v = (u - ta) / (tb - ta); break; } else break; } const q = m3(repos(f0, s), repos(f1, s), lisse(v)); return [q[0], q[1] + Math.sin(PI * v) * 0.11 * ech, q[2]]; };
  const A = un(1), B = un(-1), r = Math.min(0.62, Math.max(...[A, B].map((q, i) => { const s = i ? -1 : 1; return Math.hypot(q[0] - p[0] - Math.cos(ry) * 0.23 * ech * s, q[2] - p[2] + Math.sin(ry) * 0.23 * ech * s); })) / ech);
  const pose: Pose = { ...base(T, g), ...haut, y: -0.02 - (0.945 - Math.sqrt(0.945 * 0.945 - r * r)), pg: 0, pd: 0 }, sq = squelette(p, ry, pose, ech); pose.jg = jambeVers(sq, "g", A); pose.jd = jambeVers(sq, "d", B); return { p, ry, pose };
}
/** Téléphone tenu devant lui, à deux mains ou à une : repère de l'appareil (écran vers le visage). */
const telDevant = (p: V3, ry: number, v: V3, tan = 0.35): ReturnType<typeof tr> => tr(null, loc(p, ry, v), [tan, ry + PI, 0], 1, "YXZ");

/** Un passant occupé (`avant`), puis qui réagit à SON instant (`t0`). */
type Fig = { id: string; p: V3; avant: V3; apres: V3; t0: number; b?: Partial<Pose>; b2?: Partial<Pose>; f: Face; f2: Face; corps?: V3 };
function foule(c: Ctx, F0: Fig[]): ActeurM[] {
  return F0.map((x, i) => { const { T } = c, k = k01(T, x.t0, x.t0 + 0.28), ry = cap(x.p, x.corps ?? x.apres), b = base(T, i), A = { ...b, ...x.b }, B = { ...b, ...(x.b2 ?? x.b) }, t = m3(regarde(x.p, ry, EC[x.id], x.avant, 1), regarde(x.p, ry, EC[x.id], x.apres, 1), k); return gens(c, x.id, x.p, ry, pied(x.id, x.p, ry, { ...b, bg: mixM(A.bg, B.bg, k), bd: mixM(A.bd, B.bd, k), torse: (b.torse ?? 0) - 0.08 * fen(T, x.t0, x.t0 + 0.12, x.t0 + 0.2, x.t0 + 0.6), tete: [t[0], t[1], 0.05 * h(T, 1.6, i * 2)] }), k > 0.5 ? x.f2 : x.f, { figurant: true, etat: { glisse: true } }); });
}

// ------------------------------------------------------------------ Scène 1 : le café à côté du bol
/** la cafetière, dans sa main droite ; inclinaison `k` */
export const POT: V3 = [-1.7, 1.72, -0.36];
function s1(c: Ctx): ActeurM[] {
  const { T, e, p } = c, A: ActeurM[] = [], verse = p === "s1p1";
  // elle verse, tendre, sans rien remarquer ; puis elle fait coucou
  { const ry = 0.16, cou = k01(T, e.frotte + 0.35, e.frotte + 0.75), b = 0.03 * h(T, 2.3); let q: Pose = { ...base(T, 2), torse: 0.09 + 0.03 * h(T, 1.9), tete: [verse ? 0.28 : 0.42, 0.06, 0.13 + 0.06 * h(T, 1.7)] }; q = plante(M1, ry, 1, q); q = saisir(M1, ry, 1, q, { d: [POT[0], POT[1] + b, POT[2]], g: m3([M1[0] + 0.72, 1.5, M1[2] + 0.55], [M1[0] + 0.92, 2.52 + 0.04 * h(T, 9), M1[2] + 0.4], cou) }, 1);
    A.push(gens(c, "mere", M1, ry, q, F("joie", "doux", "sourire", [0.3, 0.2]), { mains: "d", fou: 0.4, plus: (L, sq) => { if (cou > 0.4) ouverte(L, sq, "g", MERE.peau, 1, 0, 0.35 * h(T, 11)); else doigts(L, sq.coudeG, MERE.peau); } })); }
  // il se retourne vers nous, la tartine en l'air ; puis il se frotte les yeux et regarde encore
  if (verse) {
    const m = pas(c, "sacha", [S1[0] + 0.14, 0, S1[2] - 0.2], S1, -2.35, -0.2, -0.3, 0.62, {}, 1, 3), vu = k01(T, 0.35, 0.7), w = 0.03 * h(T, 23), tb = k01(T, e.lache - 0.02, e.lache + 0.1); let q: Pose = { ...m.pose, torse: 0.02 - 0.1 * fen(T, 0.1, 0.35, 0.7, 1.1), tete: [mel(-0.25, 0.08, vu) + 0.4 * w, -0.04 + w, 0.05] };
    q = saisir(m.p, m.ry, ECH.sacha, q, { d: loc(m.p, m.ry, m3([-0.74, 1.98 + w, 0.48], [-0.8, 2.12, 0.34], tb)), g: loc(m.p, m.ry, [0.86, 1.36 + 2 * w, 0.36]) }, 1);
    A.push(gens(c, "sacha", m.p, m.ry, q, F("grand", vu > 0.5 ? "inquiet" : "haut", "o"), { fixe: true, mains: "d", plus: (L, sq) => { ouverte(L, sq, "g", SACHA.peau, ECH.sacha, 0.2, -0.9); if (T < e.lache) tartine(L, tr(null, loc(m.p, m.ry, [-0.76, 2.13 + w, 0.62]), [0.5, m.ry, 0.25], 1, "YXZ")); } }));
  } else {
    const fr = fen(T, e.frotte - 0.1, e.frotte + 0.12, e.regarde - 0.35, e.regarde - 0.12), v = k01(T, e.regarde - 0.25, e.regarde + 0.1), m = pas(c, "sacha", S1, [S1[0] + 0.06, 0, S1[2] + 0.12], -0.2, -0.62, e.regarde - 0.35, e.regarde + 0.2, {}, 1, 2); let q: Pose = { ...m.pose, torse: 0.04 + 0.05 * fr, tete: [mel(0.05, -0.5, v), 0.1 * fr - 0.03, 0.05 + 0.1 * v] };
    const o: V3 = [0.2, 2.24, 0.62]; q = saisir(m.p, m.ry, ECH.sacha, q, { g: loc(m.p, m.ry, m3([0.72, 1.12, 0.36], [o[0] + 0.03 * h(T, 26), o[1] + 0.03 * h(T, 26, 1.5), o[2]], fr)), d: loc(m.p, m.ry, m3(m3([-0.72, 1.12, 0.36], [-0.66, 1.62, 0.62], v), [-o[0] + 0.03 * h(T, 26), o[1] - 0.03 * h(T, 26, 1.5), o[2]], fr)) }, 1);
    A.push(gens(c, "sacha", m.p, m.ry, q, fr > 0.5 ? F("ferme", "inquiet", "pince") : F("grand", "inquiet", v > 0.5 ? "o" : "pince", [v > 0.5 ? -0.6 : 0, 0]), { fixe: true }));
  }
  return A;
}
// ------------------------------------------------------------------ Scène 2 : la règle, le panneau, le banc
export const RY_BANC = [0.12, 0, -0.12];
function s2(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s2p1") {
    const ry = -0.42; let q: Pose = { ...base(T, 1), torse: 0.03, tete: [0.16 + 0.05 * h(T, 2.3), -0.02, 0.07 * h(T, 2.1)] }; q = plante(S2, ry, ECH.sacha, q); q = saisir(S2, ry, ECH.sacha, q, { d: [S2[0] - 0.82, 1.92 + 0.05 * h(T, 4.6), S2[2] + 0.12], g: [S2[0] + 0.64, 1.0, S2[2] + 0.28] }, 1);
    return [gens(c, "sacha", S2, ry, q, F("normal", "haut", "pince"), { mains: "g", plus: (L, sq) => montre(L, sq, "d", [PANO[0] + 0.4, 2.35, PANO[2]], SACHA.peau, ECH.sacha) }), ...foule(c, [{ id: "passante", p: [3.75, 0, -2.1], avant: [2.4, 2, -3], apres: [0, 2, 3], corps: [1.6, 0, -2.2], t0: e.c("s2p1") + 1.0, f: F("normal", "plat", "ferme"), f2: F("grand", "haut", "o") }])];
  }
  if (p === "s2p2") {
    // il pose devant la cabine, un cadre vide autour du visage ; il devient flou sous nos yeux
    const k = k01(T, e.efface - 0.1, e.efface + 0.5), ry = 0.0, tr0 = 0.02 * k * h(T, 37); let q: Pose = { ...base(T, 3), torse: 0.02 + 0.05 * k, roulis: tr0, tete: [0.06 * h(T, 2.2) + tr0, mel(-0.03, 0.12, k), 0.06 * h(T, 1.9)] }; q = plante(CADRE2, ry, 1, q); const y = mel(2.62, 2.42, k); q = saisir(CADRE2, ry, 1, q, { g: [0.63, y - 0.12, 0.64], d: [-0.63, y - 0.12, 0.64] }, 1);
    const cadre = (L: ListeO) => { const M = tr(null, [0, y, 0.72], [0, 0, 0.03 * h(T, 2.2)]); for (const s of [-1, 1]) { bn(L, [s * 0.6, 0, 0], [0.15, 1.5, 0.1], "#FFC928", "bois", undefined, M); bn(L, [0, s * 0.72, 0], [1.34, 0.15, 0.1], "#FFC928", "bois", undefined, M); bn(L, [s * 0.6, 0, 0.055], [0.05, 1.4, 0.02], "#FFF0B0", "bois", undefined, M); } };
    return [gens(c, "homme", CADRE2, ry, q, k > 0.4 ? F("grand", "triste", "o", [0, 0.4]) : F("normal", "doux", "sourire"), { fixe: k > 0.2, plus: cadre }), ...foule(c, [{ id: "passante", p: [2.35, 0, -1.75], avant: [2.2, 1.8, -3], apres: [0, 2, 0.2], corps: [0.6, 0, 0.6], t0: e.efface + 0.12, f: F("joie", "doux", "sourire"), f2: F("grand", "haut", "o"), b2: { bg: [-1.5, -0.5, -2.1] } }])];
  }
  // le banc : une nette, un flou, et… un chapeau
  const A: ActeurM[] = [], v = k01(T, e.c("s2p3") + 0.35, e.c("s2p3") + 0.7), w = k01(T, e.plus - 0.6, e.plus - 0.2);
  { const po = assisSur(T, H_BANC, EC.dame, 1); po.tete = [mel(0.1, 0.85, v), -0.02, 0.05 * h(T, 2)]; const q = saisir(ASSIS[0], RY_BANC[0], EC.dame, po, { g: [ASSIS[0][0] + 0.38, 1.12, 0.62], d: [ASSIS[0][0] - 0.38, 1.12, 0.62] }, 1); A.push(gens(c, "dame", ASSIS[0], RY_BANC[0], q, v > 0.5 ? F("grand", "inquiet", "o", [0.6, 0]) : F("normal", "doux", "sourire"), { posture: "assis", mains: "gd", plus: (L, sq) => { const m = main(sq, "g"), n = main(sq, "d"), M = tr(null, m3(m, n, 0.5), [-0.7, RY_BANC[0], 0]); bn(L, [0, 0.12, 0.04], [0.72, 0.5, 0.04], "#FFFFFF", "papier", undefined, M); bn(L, [0, 0.12, 0.01], [0.6, 0.4, 0.04], "#8AB8E8", "papier", undefined, M); } })); }
  { const po = assisSur(T, H_BANC, EC.monsieur, 4); po.tete = [mel(0, 0.7, w) + 0.06 * h(T, 1.8), 0.08, 0.1 * h(T, 1.4)]; po.bg = mixM(po.bg, [-1.3, 0.35, -1.5 + 0.3 * h(T, 6)], fen(T, e.c("s2p3") + 0.5, e.c("s2p3") + 0.8, e.plus - 1.0, e.plus - 0.6)); A.push(gens(c, "monsieur", ASSIS[1], RY_BANC[1], po, F(w > 0.5 ? "grand" : "bas", "triste", w > 0.5 ? "o" : "triste", [w > 0.5 ? 0.6 : 0, 0.2]), { posture: "assis" })); }
  return A;
}
// ------------------------------------------------------------------ Scène 3 : les chaussons du voisin
function s3(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s3p1") { const ouv = k01(T, e.ouvre, e.ouvre + 0.3), ry = mel(-0.42, -0.62, ouv); let q: Pose = { ...base(T, 1), torse: 0.03 - 0.06 * ouv, tete: [mel(0.55 + 0.05 * h(T, 2), -0.35, k01(T, e.ding, e.ding + 0.25)), -0.04, 0.07 * h(T, 2.1)] }; q = plante(S3, ry, ECH.sacha, q); q = saisir(S3, ry, ECH.sacha, q, { g: [S3[0] + 0.6, 1.02, S3[2] + 0.3], d: [S3[0] - 0.5, mel(1.02, 1.3, ouv), S3[2] + 0.52] }, 1); return [gens(c, "sacha", S3, ry, q, ouv > 0.5 ? F("grand", "haut", "o", [-0.4, 0.2]) : F("plisse", "plat", "pince", [0.4, 0]))]; }
  // il tient la porte et dit bonjour… un peu à côté
  const q0: V3 = [0.92, 0, -0.35], ry = -0.35, sal = fen(T, e.c("s3p2") + 0.35, e.c("s3p2") + 0.7, e.fc("s3p2") - 0.35, e.fc("s3p2") - 0.05); let q: Pose = { ...base(T, 1), torse: 0.04 + 0.16 * sal, tete: [mel(-0.2, -0.55, sal), mel(0, -0.1, sal), 0.1 * sal] }; q = plante(q0, ry, ECH.sacha, q); q = saisir(q0, ry, ECH.sacha, q, { d: [ASC[0] + 1.02, 1.85, -1.02], g: [q0[0] + 0.72, mel(1.05, 2.1, sal), q0[2] + 0.42] }, 1);
  return [gens(c, "sacha", q0, ry, q, sal > 0.4 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire", [-0.4, 0.4]), { mains: "d", etat: { saisit: ["cadre"] }, plus: (L, sq) => { if (sal > 0.4) ouverte(L, sq, "g", SACHA.peau, ECH.sacha, -0.2, 0.4 * h(T, 10)); else doigts(L, sq.coudeG, SACHA.peau); } })];
}
// ------------------------------------------------------------------ Scènes 4 et 5 : le téléphone, puis « c'est moi qui les prends »
/** Elle fait la vaisselle, dos à nous. `tourne` : la tête par-dessus l'épaule. */
function vaisselle(c: Ctx, tourne = 0): ActeurM { const { T } = c, ry = PI, z = T * 5.2; let q: Pose = { ...base(T, 2), torse: 0.16 + 0.02 * h(T, 2.6), roulis: 0.03 * h(T, 2.6), tete: [mel(0.12 * h(T, 1.1), -0.95, tourne), mel(0.2, 0.02, tourne), 0.1 * tourne + 0.05 * h(T, 1.7)] }; q = plante(EVIER, ry, 1, q); q = saisir(EVIER, ry, 1, q, { d: [EVIER[0] + 0.3 + 0.08 * Math.cos(z), 1.62 + 0.06 * Math.sin(z), -2.12], g: [EVIER[0] - 0.24, 1.6, -2.12] }, 1); return gens(c, "mere", EVIER, ry, q, F("joie", "doux", "sourire", [-0.4, 0]), { ouv: dit(c.d, T, 4, 6, 13), fou: 0.4, plus: (L, sq) => { const m = main(sq, "g"); tasse(L, tr(null, [m[0] + 0.12, m[1] + 0.08, m[2] - 0.05], [0.9, 0, 0])); bn(L, main(sq, "d"), [0.3, 0.14, 0.24], "#FFC928", "laine"); } }); }
/** le téléphone, posé sur la table */
export const TEL_TABLE: V3 = [-0.4, H_TABLE + 0.03, 0.62];
function s4(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c; if (p === "s4p2" || p === "s4p3") return [];
  if (p === "s4p1") { // il l'attrape et le lève devant lui
    const ry = -0.3, u = k01(T, e.prend - 0.3, e.prend), v = k01(T, e.prend + 0.06, e.prend + 0.42), a: V3 = [S4[0] - 0.55, 1.05, S4[2] + 0.45], b: V3 = [TEL_TABLE[0] + 0.12, H_TABLE + 0.18, TEL_TABLE[2]], g = loc(S4, ry, [-0.2, 1.12, 0.68]); let q: Pose = { ...base(T, 1), torse: 0.05 + 0.14 * u * (1 - v), roulis: 0.1 * u * (1 - v), tete: [mel(-0.35, 0, v), mel(0.2, 0.2, v), 0.05] }; q = plante(S4, ry, ECH.sacha, q); q = saisir(S4, ry, ECH.sacha, q, { d: m3(m3(a, b, u), g, v), g: m3([S4[0] + 0.6, 1.0, S4[2] + 0.3], loc(S4, ry, [0.24, 1.0, 0.68]), v) }, 1);
    return [vaisselle(c), gens(c, "sacha", S4, ry, q, F(v > 0.5 ? "bas" : "normal", "inquiet", "pince", [v > 0.5 ? 0 : -0.5, 0.3]), { fixe: true, plus: (L, sq) => { if (T >= e.prend) { const m = main(sq, "d"); tel(L, tr(null, m3([m[0], m[1] + 0.1, m[2]], loc(S4, ry, [0, 1.24, 0.76]), v), [mel(1.2, 0.7, v), ry + PI, 0], 1, "YXZ"), texPhoto(1)); } } })];
  }
  // « Sauf elle. » : le doigt s'arrête, l'écran éclaire son visage d'en dessous
  const ry = -0.06, k = k01(T, e.stop, e.stop + 0.25); let q: Pose = { ...base(T, 1), torse: 0.05 - 0.05 * k, tete: [0.02 * h(T, 2), mel(0.24, 0.05, k), 0.04 * h(T, 1.7)] }; q = plante(S4, ry, ECH.sacha, q); const P0 = loc(S4, ry, [0, 1.3, 0.72]); q = saisir(S4, ry, ECH.sacha, q, { g: [P0[0] + 0.24, P0[1] - 0.06, P0[2]], d: [P0[0] - 0.22, P0[1] + 0.04 - 0.05 * (1 - k) * h(T, 14), P0[2] - 0.06] }, 1);
  return [vaisselle(c), gens(c, "sacha", S4, ry, q, F(k > 0.6 ? "grand" : "bas", k > 0.4 ? "triste" : "inquiet", k > 0.4 ? "triste" : "pince", [0, k > 0.6 ? 0.2 : 0.4]), { fixe: true, ouv: 0, plus: (L) => tel(L, tr(null, P0, [0.55, ry + PI, 0], 1, "YXZ"), texPhoto(3)) })]; void d;
}
function s5(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, tourne = p === "s5p2" ? k01(T, e.c("s5p2") + 0.55, e.c("s5p2") + 0.95) : 0;
  if (p === "s5p2") return [vaisselle(c, tourne)];
  const cp = p === "s5p3" ? k01(T, e.compris, e.compris + 0.3) : 0, ry = -0.34, lev = p === "s5p1" ? k01(T, e.c("s5p1") + 0.1, e.c("s5p1") + 0.45) : 1; let q: Pose = { ...base(T, 1), torse: 0.03 - 0.07 * cp, tete: [mel(-0.05, -0.42, lev) * (1 - cp) + 0.03 * h(T, 2.2), mel(0.18, -0.05, lev) - 0.02 * cp, 0.06 + 0.04 * h(T, 1.8)] }; q = plante(S5, ry, ECH.sacha, q); const P0 = loc(S5, ry, [-0.02, mel(1.55, 1.24, lev), 0.66]); q = saisir(S5, ry, ECH.sacha, q, { g: loc(S5, ry, [0.24, mel(1.48, 1.14, lev), 0.62]), d: loc(S5, ry, [-0.24, mel(1.5, 1.14, lev), 0.62]) }, 1);
  return [vaisselle(c, p === "s5p3" ? 1 : 0), gens(c, "sacha", S5, ry, q, cp > 0.5 ? F("grand", "triste", "o", [0, -0.1]) : F("normal", "triste", "triste", [-0.5, 0]), { fixe: cp > 0.2, ouv: dit(d, T, 4, 0, 5), plus: (L) => tel(L, tr(null, P0, [0.8, ry + PI, 0], 1, "YXZ"), texPhoto(3)) })];
}
// ------------------------------------------------------------------ Scènes 6 et 7 : dans la photo
/** Dos à nous, il tient le téléphone à bout de bras : on passe par-dessus son épaule et on entre dedans. */
export const S6: V3 = [0.75, 0, 1.0], RY6 = PI + 0.12;
export const TEL6: V3 = loc(S6, RY6, [0.52, 1.92, 0.74]);
function petit(c: Ctx): ActeurM { const p = PETIT; let q: Pose = { ...debout(1, 1), torse: -0.05, tete: [0.06, -0.1, 0.12] }; q = plante(p, 0.05, ECH.petit, q); q.bg = [-2.75, 0.42, -0.25]; q.bd = [-2.6, 0.5, -0.4]; return gens(c, "petit", p, 0.05, q, F("joie", "haut", "rire"), { fixe: true, ouv: 1 }); }
/** Elle, il y a huit ans, l'appareil devant le visage, les coudes écartés. `baisse` : elle le descend un peu, et sourit. */
function photographe(c: Ctx, baisse = 0): ActeurM { const { T } = c, ry = PI; let q: Pose = { ...base(T, 2), torse: 0.05, roulis: 0.03 * h(T, 1.8), tete: [0.0, 0.05, 0.08 + 0.05 * h(T, 1.6)] }; q = plante(MP, ry, 1, q); const y = mel(2.44, 1.9, baisse); q = saisir(MP, ry, 1, q, { g: [MP[0] - 0.34, y - 0.02, MP[2] - 0.7], d: [MP[0] + 0.34, y + 0.02, MP[2] - 0.7] }, 1); q.bg = [q.bg[0], (q.bg[1] ?? 0) + 0.34 * (1 - baisse), q.bg[2]]; q.bd = [q.bd[0], (q.bd[1] ?? 0) + 0.34 * (1 - baisse), q.bd[2]]; return gens(c, "mere", MP, ry, q, F("joie", "doux", "sourire"), { style: MERE_ETE, fou: 0.5, fixe: true, plus: (L) => appareil(L, tr(null, [MP[0], y, MP[2] - 0.78], [0, PI, 0.02 * h(T, 2)], 1)) }); }
export const jEntre = (d: Donnees): Trajet => trajet([[-3.0, 2.3], [GRAND[0], GRAND[2]]], E(d).c("s6p2") - 0.75, 0, { ryFin: 0.35, arrivee: E(d).c("s6p2") + 0.75 });
function s6(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c;
  if (p === "s6p1") { let q: Pose = { ...base(T, 1), torse: 0.03, tete: [0.24, 0.02, 0.05 * h(T, 2)] }; q = plante(S6, RY6, ECH.sacha, q); q = saisir(S6, RY6, ECH.sacha, q, { g: [TEL6[0] + 0.02, TEL6[1] - 0.42, TEL6[2] + 0.02], d: loc(S6, RY6, [-0.6, 1.1, 0.35]) }, 1); return [vaisselle(c), gens(c, "sacha", S6, RY6, q, F("grand", "haut", "o"), { fixe: true, plus: (L) => tel(L, tr(null, TEL6, [-0.06, 0, 0], 1, "YXZ"), null) })]; }
  if (p === "s6p4" || p === "s7p1") { // au milieu de ses photos
    const ry = 0.05, g = p === "s7p1" ? e.or.reduce((s, t) => s + k01(T, t, t + 0.25), 0) : 0, L0 = [-0.7, -0.35, 0.05, 0.55, 0.8], l = p === "s7p1" ? L0[Math.min(4, Math.floor(g))] : 0; let q: Pose = { ...base(T, 1), torse: -0.03, tete: [mel(l, 0.12 * h(T, 2.4), 0.25), -0.16, 0.06 * h(T, 2)] }; q = plante(PETIT, ry, ECH.sacha, q); q = saisir(PETIT, ry, ECH.sacha, q, { g: [0.7, 1.2 + 0.03 * h(T, 3), 0.36], d: [-0.7, 1.2 - 0.03 * h(T, 3), 0.36] }, 1); return [gens(c, "sacha", PETIT, ry, q, F("grand", "haut", "o", [Math.sign(l) * 0.5, -0.4]), { fixe: true })];
  }
  if (p === "s7p2") { // elle était juste derrière : on la voit enfin, à contre-jour ; il se retourne
    const q0: V3 = [-1.05, 0, 2.7], ry = 0.62; let q: Pose = { ...base(T, 1), torse: 0.0, tete: [0.24, -0.06, 0.07 * h(T, 2)] }; q = plante(q0, ry, ECH.sacha, q); q = saisir(q0, ry, ECH.sacha, q, { g: [q0[0] + 0.62, 1.25, q0[2] + 0.1], d: [q0[0] - 0.5, 1.0, q0[2] + 0.42] }, 1); return [photographe(c, k01(T, e.c("s7p2") + 0.55, e.c("s7p2") + 1.05)), gens(c, "sacha", q0, ry, q, F("grand", "triste", "sourire"), { fixe: true })];
  }
  const m = suit(jEntre(d), T, ECH.sacha, undefined, { amp: 0.7 }), bas = p === "s6p3" ? 1 : k01(T, e.c("s6p2") + 1.2, e.c("s6p2") + 1.6); let q: Pose = { ...m.pose }; q.tete = [mel(-0.45, 0.45, bas), mel(0.1, 0.42, bas), 0.05]; if (!m.enMarche) q = plante(m.p, m.ry, ECH.sacha, q);
  if (bas > 0) q = saisir(m.p, m.ry, ECH.sacha, q, { g: m3(loc(m.p, m.ry, [0.6, 1.0, 0.3]), [m.p[0] + 0.78, 1.18, m.p[2] + 0.62], bas) }, bas);
  const A = [petit(c), gens(c, "sacha", m.p, m.ry, q, bas > 0.5 ? F("grand", "haut", "o", [0.25, 0.75]) : F("grand", "haut", "o", [-0.3, 0.2]), { fixe: true, mains: "d", plus: (L, sq) => { if (bas > 0.5) montre(L, sq, "g", [0.2, 0, 3.0], SACHA.peau, ECH.sacha); else doigts(L, sq.coudeG, SACHA.peau); } })];
  return A;
}
// ------------------------------------------------------------------ Scène 8 : à travers ses mains
export const RY8B = -0.95, MAINS8: V3 = [0.42 - 0.66 * 0.813, 1.98, -1.3 + 0.66 * 0.582];
function s8(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s8p2") { const ry = RY8B, z = 0.03 * h(T, 2.1); let q: Pose = { ...base(T, 2), torse: 0.06, tete: [0.1, 0.05, 0.06 * h(T, 1.6)] }; q = plante(M8B, ry, 1, q); q = saisir(M8B, ry, 1, q, { d: [MAINS8[0] - 0.11, MAINS8[1] + z, MAINS8[2] - 0.15], g: [MAINS8[0] + 0.11, MAINS8[1] + z - 0.02, MAINS8[2] + 0.15] }, 1); return [gens(c, "mere", M8B, ry, q, F("joie", "doux", "sourire"), { mains: "", fixe: true, plus: (L, sq) => { transparente(L, sq); tasse(L, tr(null, [MAINS8[0] - 0.02, MAINS8[1] + z + 0.06, MAINS8[2]], [0, -0.5, 0], 1.25), "#1F6FD0", -1); } })]; }
  const ry = -0.52, k = k01(T, e.c("s8p1") + 0.3, e.c("s8p1") + 0.9); let q: Pose = { ...base(T, 2), torse: 0.04, roulis: 0.03 * h(T, 1.7), tete: [-0.1, 0.06, 0.12 + 0.05 * h(T, 1.5)] }; q = plante(M8, ry, 1, q); const tq = loc(M8, ry, [0, 1.72 + 0.03 * h(T, 2.1), 0.72]); q = saisir(M8, ry, 1, q, { g: loc(M8, ry, [0.2, 1.68 + 0.03 * h(T, 2.1), 0.7]), d: loc(M8, ry, [-0.2, 1.68 + 0.03 * h(T, 2.1), 0.7]) }, 1);
  const rs = cap(S8, M8) - 0.25; const m = pas(c, "sacha", S8, [S8[0] + 0.22, 0, S8[2] - 0.3], rs, rs, e.c("s8p1") + 0.35, e.c("s8p1") + 0.95, {}, 1, 2); let s: Pose = { ...m.pose, torse: 0.05 + 0.08 * k, tete: [0.12, -0.08, 0.04 * h(T, 2.3)] }; s = saisir(m.p, m.ry, ECH.sacha, s, { g: loc(m.p, m.ry, m3([0.55, 1.0, 0.3], [0.42, 1.7, 0.8], k)), d: loc(m.p, m.ry, [-0.62, 1.05, 0.3]) }, 1);
  return [gens(c, "mere", M8, ry, q, F("joie", "doux", "sourire"), { fou: 0.5, plus: (L) => tasse(L, tr(null, tq, [0, ry, 0], 1.05)) }), gens(c, "sacha", m.p, m.ry, s, F("grand", "triste", "o"), { mains: "d", plus: (L, sq) => { const a = main(sq, "g"); mainOuverte(L, tr(null, a, [-0.5, m.ry + PI, 0], 0.8, "YXZ"), SACHA.peau, 1); } })];
}
/** Ses mains deviennent du verre : on retrouve les blocs de peau de ses deux mains, posés juste avant, et on change leur matière. */
function transparente(L: ListeO, sq: SqP): void { const a = main(sq, "g"), b = main(sq, "d"); for (const q of [...L.b]) { if (q.k !== "peau" || q.c !== MERE.peau) continue; const m = q.m.elements, P: V3 = [m[12], m[13], m[14]]; if (Math.min(Math.hypot(P[0] - a[0], P[1] - a[1], P[2] - a[2]), Math.hypot(P[0] - b[0], P[1] - b[1], P[2] - b[2])) < 0.32) { q.k = "verre"; q.c = "#FFEAD8"; aretes(L, q.m); } } for (const [C, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[SqP["coudeG"], number]>) { for (let i = 0; i < 4; i++) { bn(L, [-0.123 + i * 0.082, -0.6, 0.03], [0.072, 0.2, 0.2], "#FFEAD8", "verre", undefined, C); aretes(L, tr(C, [-0.123 + i * 0.082, -0.6, 0.03], undefined, [0.072, 0.2, 0.2])); } void s; } }
/** Arêtes claires d'une boîte de verre : on devine encore la main. `m` : matrice de la boîte (taille comprise). */
function aretes(L: ListeO, m: ReturnType<typeof tr>, ep = 0.011): void { const e = m.elements, n = [0, 4, 8].map((i) => Math.hypot(e[i], e[i + 1], e[i + 2])); for (let a = 0; a < 3; a++) for (const s of [-0.5, 0.5]) for (const t of [-0.5, 0.5]) { const p: V3 = [0, 0, 0], k: V3 = [ep / n[0], ep / n[1], ep / n[2]]; k[a] = 1; p[(a + 1) % 3] = s; p[(a + 2) % 3] = t; L.b.push({ m: tr(m, p, undefined, k), c: "#FFF2DC", k: "lum", lum: 0.95, nom: false }); } }

// ------------------------------------------------------------------ Scènes 9 et 10 : « Bouge pas ! » … Flash
/** Le téléphone levé de Sacha, debout sur la chaise. */
export const TEL9: V3 = [-0.22, 2.86, 1.78];
/** Elle : la main devant le visage, elle rit, elle recule ; et à l'instant de l'éclair, les yeux fermés, la tartine de travers. `clic` 0..1 = l'image de la photo. */
export const RY_M9 = -0.98, RY_PHOTO = -PI / 2 + 0.12;
function elle9(c: Ctx, T: number): ActeurM {
  const { d, e } = c, rit = k01(T, e.cache, e.cache + 0.28), clic = k01(T, e.appuie - 0.32, e.flash - 0.02), m = pas({ ...c, T }, "mere", M9, M9B, RY_M9, RY_M9 - 0.1, e.recule, e.recule + 0.9, {}, 2, 3), ha = rit * (1 - clic); let q: Pose = { ...m.pose, torse: 0.02 - 0.13 * rit + 0.03 * ha * h(T, 15) - 0.03 * clic, roulis: 0.05 * ha * h(T, 5), tete: [-0.1 + 0.14 * ha * h(T, 6) - 0.1 * clic, -0.04 - 0.1 * rit * (1 - clic) + 0.06 * clic, 0.1 + 0.12 * clic] };
  const cachee = loc(m.p, m.ry, [-0.12, 2.6, 0.92]), bas = loc(m.p, m.ry, [-0.66, 1.62, 0.6]), clicd = loc(m.p, m.ry, [-0.72, 1.98, 0.56]), tg = loc(m.p, m.ry, m3([0.62, 1.35 + 0.05 * ha * h(T, 7), 0.55], [0.58, 2.02, 0.58], clic)); q = saisir(m.p, m.ry, 1, q, { d: m3(m3(bas, cachee, rit), clicd, clic), g: tg }, 1);
  return gens({ ...c, T }, "mere", m.p, m.ry, q, clic > 0.6 ? F("ferme", "haut", "o") : rit > 0.4 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire"), { fixe: true, ouv: clic > 0.6 ? 1 : dit(d, T, 8, 5, 12), fou: mel(0.5, 1.0, clic), mains: "g", plus: (L, sq) => { const a = main(sq, "d"); mainOuverte(L, tr(null, a, [-0.25, m.ry + 0.1, 0.12 + 0.5 * clic], 0.96, "YXZ"), MERE.peau, 1); const b = main(sq, "g"); tartine(L, tr(null, [b[0], b[1] + 0.12, b[2] + 0.02], [0.75 + 0.35 * clic, m.ry, 0.25 + 0.55 * clic], 1.05, "YXZ")); } });
}
function lui9(c: Ctx, T: number): ActeurM {
  const { d, e, p } = c, u = borne((T - e.grimpe) / 0.36), A0: V3 = [S9[0] + 0.05, 0, S9[2] + 0.98], uh = 1 - (1 - u) ** 2.6, pos: V3 = [mel(A0[0], S9[0], uh), mel(0, S9[1], u) + (u < 1 ? 0.55 * 4 * u * (1 - u) * 0.8 : 0), mel(A0[2], S9[2], uh)], ry = mel(1.35, 0.92, u), arr = fen(T, e.grimpe + 0.34, e.grimpe + 0.42, e.grimpe + 0.46, e.grimpe + 0.7), lev = k01(T, e.grimpe + 0.25, e.grimpe + 0.6), app = fen(T, e.appuie - 0.06, e.appuie, e.flash + 9, e.flash + 10);
  let q: Pose = { ...base(T, 1), torse: 0.06 + 0.12 * arr, tete: [0.32, 0.0, 0.08 * h(T, 2.4) * (1 - app)] }; if (u < 1) { q = { ...q, jg: [-0.95 * Math.sin(PI * u) - 0.1, 0.05, 1.2 * Math.sin(PI * u)], jd: [-0.55 * Math.sin(PI * u), 0.05, 1.3 * Math.sin(PI * u)] }; } else q = pied("sacha", pos, ry, q, 0.16 * arr);
  const cible: V3 = [TEL9[0], TEL9[1] + 0.02 * h(T, 3), TEL9[2]], bas = loc(pos, ry, [0.2, 1.7, 0.62]), g = m3(bas, cible, lev); q = saisir(pos, ry, ECH.sacha, q, { g: [g[0] + 0.02, g[1] - 0.2, g[2] - 0.14], d: m3(loc(pos, ry, [-0.75, 1.5 + 0.5 * (1 - lev), 0.1]), [g[0] - 0.04, g[1] - 0.2, g[2] + 0.14], k01(T, e.grimpe + 0.5, e.grimpe + 0.85)) }, 1);
  const parle = p === "s9p1" ? dit(d, T, 8, 0, 4) : dit(d, T, 8, 13, 17); return gens({ ...c, T }, "sacha", pos, ry, q, app > 0.5 ? F("joie", "haut", "rire") : F("grand", p === "s9p3" ? "colere" : "haut", "rire", [0.4, -0.1]), { ouv: parle, fixe: true, etat: { enLair: u < 1, touche: ["chaise"] }, plus: (L) => tel(L, tr(null, g, [0.1, -PI / 2 + 0.25, 0], 1, "YXZ"), texViseur()) });
}
function s9(c: Ctx): ActeurM[] { const { T, e, p } = c, t = Math.min(T, e.flash); if (p === "s11p1") return [photoElle(c)]; return [lui9(c, t), elle9(c, t)]; }
/** LA photo : le même instant, vu par le téléphone (elle tourne la tête vers l'objectif). */
export function photoElle(c: Ctx): ActeurM { const e = c.e, a = elle9({ ...c, p: "s9p3" }, e.flash), ry = RY_PHOTO; let q: Pose = { ...a.pose, tete: [0.05, -0.16, 0.16], torse: -0.05, roulis: 0.04 }; q = plante(M9B, ry, 1, q); q = saisir(M9B, ry, 1, q, { g: loc(M9B, ry, [0.52, 2.02, 0.62]), d: loc(M9B, ry, [-0.78, 1.95, 0.5]) }, 1); return gens({ ...c, T: e.flash }, "mere", M9B, ry, q, F("ferme", "haut", "rire"), { fixe: true, ouv: 1, fou: 1.0, mains: "g", plus: (L, sq) => { const m = main(sq, "d"); mainOuverte(L, tr(null, m, [-0.2, ry, 0.55], 0.96, "YXZ"), MERE.peau, 1); const b = main(sq, "g"); tartine(L, tr(null, [b[0] - 0.05, b[1] + 0.15, b[2]], [1.05, ry, 0.6], 1.15, "YXZ")); } }); }
/** Les gens aux fenêtres : occupés, puis surpris par l'éclair, puis nets et ravis. `i` = baie. */
export const tFen = (d: Donnees, i: number): number => E(d).c("s10p3") + [0.16, 0.16, 0.62, 0.62, 1.1, 1.1][i];
export const tVoisin = (d: Donnees): number => E(d).c("s10p3") + 1.56;
function s10(c: Ctx): ActeurM[] {
  const { d, T, p } = c; if (p === "s10p1") return s9(c); if (p !== "s10p3") return [];
  const A = BAIES.map(([x, y], i) => { const t0 = tFen(d, i), k = k01(T, t0 + 0.06, t0 + 0.4), P: V3 = [x + (i % 2 ? 0.12 : -0.12), y - 0.96, -1.05], ry = i % 2 ? -0.16 : 0.16, id = `fen${i}`; const b = base(T, i), M: Array<[Partial<Pose>, Partial<Pose>]> = [[{ bg: [-0.9, 0, -1.2], bd: [-0.9, 0, -1.2] }, { bg: [-2.5, 0.5, -0.6], bd: [-0.6, 0.2, -1.4] }], [{ bd: [-1.5, -0.4, -1.9] }, { bd: [-2.4, 0.5, -0.8], bg: [-2.4, 0.5, -0.8] }], [{ bg: [-0.6, 0, -1.5], bd: [-0.6, 0, -1.5] }, { bg: [-1.5, 0.4, -1.7], bd: [-0.8, 0.1, -1.4] }], [{ bg: [-1.3, 0, -0.9] }, { bg: [-1.6, -0.5, -2.1], bd: [-1.6, -0.5, -2.1] }], [{ bd: [-0.6, 0.1, -1.6] }, { bd: [-2.6, 0.45, -0.5] }], [{ bg: [-0.8, 0, -1.3] }, { bg: [-1.45, -0.42, -1.9], bd: [-1.45, -0.42, -1.9] }]]; const u = { ...b, ...M[i][0] }, v = { ...b, ...M[i][1] }; return gens(c, id, P, ry, plante(P, ry, EC[id], { ...b, bg: mixM(u.bg, v.bg, k), bd: mixM(u.bd, v.bd, k), torse: 0.03 - 0.08 * k, tete: [mel(i % 2 ? 0.5 : -0.5, 0.1 * h(T, 3, i), k), mel(0.15, -0.06, k), 0.08 * h(T, 2, i)] }), k > 0.4 ? F(i % 3 === 0 ? "joie" : i % 3 === 1 ? "grand" : "joie", "haut", i % 2 ? "rire" : "sourire") : F("bas", "doux", "ferme"), { figurant: true, etat: { enLair: true, glisse: true }, fixe: true }); });
  // le voisin, enfin complet : il découvre ses mains, puis il rit
  const t0 = tVoisin(d); if (T >= t0) { const P: V3 = BALCON, k = k01(T, t0 + 0.1, t0 + 0.4); let q: Pose = { ...base(T, 9), torse: 0.05 - 0.08 * k, tete: [0.1 * h(T, 4), mel(0.2, -0.05, k), 0.08 * h(T, 3)] }; q = plante(P, 0, 1, q); q = saisir(P, 0, 1, q, { g: [0.86, P[1] + mel(1.5, 2.2, k) + 0.05 * h(T, 9), 0.55], d: [-0.86, P[1] + mel(1.5, 2.2, k) - 0.05 * h(T, 9), 0.55] }, 1); A.push(gens(c, "voisin", P, 0, q, k > 0.5 ? F("grand", "haut", "rire") : F("grand", "haut", "o"), { mains: "", fixe: true, plus: (L, sq) => { ouverte(L, sq, "g", VOISIN.peau, 1, 0, -0.5); ouverte(L, sq, "d", VOISIN.peau, 1, 0, 0.5); for (const f of [sq.piedG, sq.piedD]) chausson(L, tr(f, [0, -0.1, 0.07], [0, 0, 0], [1.08, 1.2, 1.2])); } })); }
  return A;
}
// ------------------------------------------------------------------ Scène 11 : la plus belle
/** La vraie : elle lève les yeux du téléphone. On est à la place de Sacha ; elle est nette. */
export const M11B: V3 = [0.12, 0, 0.25];
function s11(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s11p1") return s9(c);
  if (p === "s11p2") {
    const t0 = e.c("s11p2"), k = k01(T, t0 + 0.2, t0 + 0.7), m = k01(T, t0 + 0.75, t0 + 1.15), ry = 0.1; let q: Pose = { ...base(T, 2), torse: 0.03 - 0.02 * k, roulis: -0.02, tete: [mel(-0.22, 0.05, k), mel(0.3, -0.01, k), mel(-0.12, 0.12, k) + 0.03 * h(T, 1.8)] }; q = plante(M11B, ry, 1, q); const P0: V3 = loc(M11B, ry, [-0.2, 1.42 + 0.02 * h(T, 2), 0.72]); q = saisir(M11B, ry, 1, q, { d: [P0[0] - 0.12, P0[1] - 0.16, P0[2] - 0.02], g: m3([P0[0] + 0.3, P0[1] - 0.12, P0[2]], loc(M11B, ry, [0.6, 2.18, 0.42]), m) }, 1);
    return [gens(c, "mere", M11B, ry, q, k > 0.35 ? F("grand", "doux", "sourire", [mel(-0.3, 0, k), mel(0.3, 0, k)]) : F("bas", "haut", "sourire", [-0.2, 0.4]), { fixe: true, fou: 0.7, plus: (L) => tel(L, tr(null, P0, [0.85, ry + PI, 0], 1, "YXZ"), texPhoto(1)) })];
  }
  // « Oh non, supprime ! » (mimé) ; il la colle au milieu du frigo
  const k = k01(T, e.c("s11p3") + 0.15, e.colle - 0.1), ry = -0.5; let s: Pose = { ...base(T, 1), torse: 0.02, tete: [mel(-0.75, -0.1, k01(T, e.colle, e.colle + 0.3)), -0.12, 0.06 * h(T, 2.2)] }; s = plante(S11, ry, ECH.sacha, s); s = saisir(S11, ry, ECH.sacha, s, { d: m3([S11[0] - 0.6, 1.4, S11[2] + 0.45], [2.04, 2.02, -1.72], k), g: [S11[0] + 0.02, 1.2, S11[2] + 0.62] }, 1);
  const rm = 0.42, a = fen(T, e.supprime - 0.25, e.supprime, e.colle + 0.1, e.colle + 0.4), z = a * h(T, 13); let q: Pose = { ...base(T, 2), torse: 0.06 * a, tete: [0.15 + 0.2 * z, 0.04, -0.08] }; q = plante(M11, rm, 1, q); q = saisir(M11, rm, 1, q, { d: loc(M11, rm, [-0.72 + 0.1 * z, mel(1.2, 1.9, a), 0.55]), g: loc(M11, rm, [0.72 + 0.1 * z, mel(1.4, 1.95, a), 0.55]) }, 1);
  return [gens(c, "sacha", S11, ry, s, F("joie", "haut", "rire")), gens(c, "mere", M11, rm, q, a > 0.4 ? F("plisse", "haut", "rire") : F("joie", "doux", "sourire"), { fou: 0.7, ouv: a > 0.4 ? (h(T, 16) > 0 ? 1 : 0) : 0, mains: "", plus: (L, sq) => { ouverte(L, sq, "g", MERE.peau, 1, 0.2, 0.2); ouverte(L, sq, "d", MERE.peau, 1, 0.2, -0.2); } })];
}
// ------------------------------------------------------------------ Scène 12 : la photo à deux, puis « et toi ? »
export const jDuo = (d: Donnees, s: -1 | 1): Trajet => trajet([[1.05 + s * 0.78, -2.6], [1.05 + s * 0.78, 1.0]], E(d).c("s12p2") - 0.9, 1.25, { ry0: 0 });
function s12(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c;
  if (p === "s12p1") {
    const t = Math.min(T, e.clic), rit = 0.05 * h(t, 9); let q: Pose = { ...base(t, 2), torse: 0.1, tete: [-0.12, 0.0, -0.14 + 0.5 * rit] }; q = plante(M12, -0.12, 1, q); q = saisir(M12, -0.12, 1, q, { d: [S12[0] + 0.42, 1.66, S12[2] - 0.12], g: [M12[0] + 0.62, 2.3 + 0.03 * h(t, 6), M12[2] + 0.5] }, 1);
    let s: Pose = { ...base(t, 1), torse: -0.02, tete: [0.08, -0.05, 0.16 + 0.4 * rit] }; s = plante(S12, 0.06, ECH.sacha, s); s = saisir(S12, 0.06, ECH.sacha, s, { d: [S12[0] - 0.55, 2.12, S12[2] + 0.56], g: [S12[0] + 0.62, 1.02, S12[2] + 0.3] }, 1);
    return [gens({ ...c, T: t }, "mere", M12, -0.12, q, F("joie", "haut", "rire"), { fou: 0.6, fixe: true, mains: "d", etat: { touche: ["sacha"] }, plus: (L, sq) => { const m = main(sq, "g"); for (const x of [-0.07, 0.07]) bn(L, [m[0] + x, m[1] + 0.24, m[2]], [0.09, 0.34, 0.1], MERE.peau, "peau", [0, 0, -x * 3]); bn(L, m, [0.33, 0.26, 0.2], MERE.peau, "peau"); } }), gens({ ...c, T: t }, "sacha", S12, 0.06, s, F(t > e.chien + 0.25 && t < e.chien + 0.7 ? "grand" : "joie", "haut", "rire"), { fixe: true, etat: { touche: ["mere"] } })];
  }
  if (p === "s12p2") { // ils passent devant le panneau du lendemain ; il se retourne
    const a = suit(jDuo(d, -1), T, ECH.sacha, undefined, { amp: 0.9 }), b = suit(jDuo(d, 1), T, 1, undefined, { amp: 0.8 }); a.pose.tete = [-0.75 * k01(T, e.n29 - 0.1, e.n29 + 0.2), -0.12, 0.05]; b.pose.tete = [-0.5 * k01(T, e.n29 + 0.1, e.n29 + 0.45), -0.02, 0.06 * h(T, 2)]; return [gens(c, "sacha", a.p, a.ry, a.pose, F("grand", "haut", "o", [-0.5, -0.2]), { fixe: true }), gens(c, "mere", b.p, b.ry, b.pose, F("joie", "doux", "sourire"), { fou: 0.35 })];
  }
  // la question : le frigo couvert d'elle, il lève le téléphone vers nous
  const lev = k01(T, e.leve, e.leve + 0.5), ry = -0.06; let s: Pose = { ...base(T, 1), torse: 0.03 + 0.03 * h(T, 2.6), tete: [0.05 * h(T, 2.1), -0.03, 0.08 * h(T, 1.9)] }; s = plante(S13, ry, ECH.sacha, s); const P0: V3 = m3(loc(S13, ry, [-0.62, 1.36 + 0.04 * h(T, 3), 0.62]), loc(S13, ry, [-0.6, 1.6 + 0.02 * h(T, 3), 0.72]), lev); s = saisir(S13, ry, ECH.sacha, s, { d: [P0[0], P0[1] - 0.24, P0[2] - 0.02], g: m3(loc(S13, ry, [0.72, 1.42 + 0.07 * h(T, 4.4), 0.5]), loc(S13, ry, [0.8, 1.22 + 0.05 * h(T, 4.4), 0.46]), lev) }, 1);
  const rm = 0.42; let q: Pose = { ...base(T, 2), torse: 0.05, tete: [0.25 + 0.08 * h(T, 1.9), 0.02, 0.1 * h(T, 1.5)] }; q = plante(M13, rm, 1, q); q = saisir(M13, rm, 1, q, { d: [M13[0] - 0.42, 1.5, M13[2] + 0.62], g: [M13[0] + 0.5, 1.72 + 0.04 * h(T, 2.2), M13[2] + 0.6] }, 1);
  return [gens(c, "sacha", S13, ry, s, F("normal", "haut", "sourire"), { fixe: true, mains: "d", plus: (L, sq) => { ouverte(L, sq, "g", SACHA.peau, ECH.sacha, 0.1, -0.8); tel(L, tr(null, P0, [-0.08, PI + ry, 0.05], 1, "YXZ"), texViseur()); } }), gens(c, "mere", M13, rm, q, F("normal", "doux", "sourire", [-0.3, 0]), { fou: 0.45, fixe: true, plus: (L, sq) => { const m = main(sq, "g"); tasse(L, tr(null, [m[0], m[1] + 0.14, m[2] + 0.06], [0, 0.4, 0], 0.95)); } })];
}

const memo = new WeakMap<Donnees, { T: number; A: ActeurM[] }>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  const m = memo.get(d); if (m && m.T === T) return m.A; const p = H.seg(d, T), c: Ctx = { d, T, e: E(d), p }, S: Record<string, (c: Ctx) => ActeurM[]> = { s1, s2, s3, s4, s5, s6, s7: s6, s8, s9, s10, s11, s12 }, A = S[scene(p)](c); memo.set(d, { T, A }); return A;
}
export { BOL, TACHE, mixP, type Mb };
