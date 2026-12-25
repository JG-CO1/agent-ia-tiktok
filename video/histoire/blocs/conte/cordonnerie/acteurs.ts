/** « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — les gens, plan par plan : Manon tirée par ses baskets, Anaïs à deux âges, le cordonnier, l'amoureux, le petit. PUR. */
import { G, PI, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { CHEVILLE, assisSur, bond, brasVers, flechit, jambeVers, mainDe, plante, regarde, respire, saisir, squelette, suit, type Trajet } from "../physique/mouvement";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, sp, type ListeO } from "../atelier/dessin";
import { BANC, E, E6, EA, EC, ECART, EG, EL, EM, EMP, ENCL, EPT, H, H_BANC, H_ENCL, J_ARBRE, J_CACHE, J_COIN, J_COIN2, J_COLL, J_DEM, J_ENTRE, J_FILE, J_FILLE, J_P1, J_P2, J_P3, J_PART, J_Q1, J_Q2, PENTE, P_CORD, P_MAN_C, TRONC, X_AM, alea, lieuDe, parle, solP, type Donnees, type Plan } from "./histoire";
import { OR, arrosoir, basket, carnet, cartable, crayon, echarpe, fleur, marteau, nattes, telephone, type Jeu } from "./objets";

const PEAU = "#F6CDAE", ROUX = "#D8622A";
export const MANON: Style = { peau: PEAU, poil: ROUX, coupe: "court", iris: "#3E8A4A", tenue: "salopette", haut: "#FFE08A", bas: "#2F9A56", pied: "#9A1F3E", c2: "#FFF3DC", semelle: "#FFF3DC" };
const MANON6: Style = { ...MANON, pied: "#F2B830", haut: "#FFF0C8" };
export const ANAIS: Style = { peau: PEAU, poil: ROUX, coupe: "queue", iris: "#3E8A4A", tenue: "hoodie", haut: "#3E6AB8", bas: "#4A4E72", pied: "#9A1F3E", c2: "#FFF3DC", c3: "#F2B830", semelle: "#FFF3DC" };
const ANAIS18: Style = { ...ANAIS, coupe: "long", tenue: "pull", haut: "#F2B25A", bas: "#3E4A7A", c3: undefined, c2: "#FFF3DC", pied: "#6A3A26" };
const CORD: Style = { peau: "#E2A878", poil: "#EDE8DE", coupe: "couronne", iris: "#4A3018", tenue: "chemise", haut: "#F2E2BE", bas: "#5A4632", pied: "#3A2418", c2: "#FFFBEE", carrure: 1.08, bras: true };
const AMOUR: Style = { peau: "#E8B48A", poil: "#3A2418", coupe: "petard", iris: "#4A3018", tenue: "tshirt", haut: "#F07FA8", bas: "#3E6AB8", pied: "#FFFFFF", c2: "#FFFFFF" };
const PETIT: Style = { peau: "#C08A5E", poil: "#2A1A12", coupe: "court", iris: "#3A2214", tenue: "manteau", haut: "#3E8AD0", bas: "#5A4632", pied: "#E8483A", c2: "#FFF6E4", c3: "#FFC928", acc: ["bonnet"] };
const FILLETTE: Style = { peau: "#8A5636", poil: "#20140E", coupe: "couettes", iris: "#3A2214", tenue: "manteau", haut: "#FF7AA8", bas: "#8E4AC8", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FFD24A" };
const DAME: Style = { peau: "#F2C8A6", poil: "#EDE8E0", coupe: "chignon", iris: "#4A6A9A", tenue: "manteau", haut: "#8E4AC8", bas: "#5A4A7A", pied: "#3A2A4A", c2: "#FFD24A", c3: "#E8483A" };
const GENS: Style[] = [
  { peau: "#8A5636", poil: "#20140E", coupe: "afro", tenue: "pull", haut: "#2EA8A0", bas: "#4A3A5A", pied: "#F2B830", c2: "#FFFFFF" }, { peau: "#F2C8A6", poil: "#6A4A32", coupe: "meche", tenue: "veste", haut: "#E8564A", bas: "#3A4A6A", pied: "#3A2A20", c2: "#FFF6E4", mhaut: "tissu" },
  { peau: "#E8B48A", poil: "#2A1C14", coupe: "carre", tenue: "robe", haut: "#3A78C8", bas: "#5A3A2A", pied: "#E8483A", c2: "#FFD24A" }, { peau: "#D8A078", poil: "#C8742A", coupe: "degrade", tenue: "hoodie", haut: "#F2B830", bas: "#4A4A5A", pied: "#FFFFFF", c2: "#FFFFFF" }];
/** Revers de laine, un peu plus large que la tête : il recouvre les cheveux. */
const revers = (L: ListeO, sq: { tete: M4 }, col: string): void => bx(L, [0, 0.79, 0], [1.05, 0.18, 1.09], col, "laine", undefined, sq.tete, undefined, false);
type Sqt = ReturnType<typeof squelette>;
type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
const cligne = (T: number, g = 0): boolean => { const c = T / 3.3 + g; return (c - Math.floor(c)) * 3.3 < 0.12; };
const yeux = (c: Ctx, f: Face, g: number): Face => (c.p !== "s13p1" && cligne(c.T, g) && ["normal", "grand", "bas", "haut"].includes(f.yeux) ? { ...f, yeux: "ferme" } : f);

type O = Partial<ActeurM> & { rx?: number; style?: Style; /** nattes : vent, déport */ vent?: [number, number]; g?: Jeu; dr?: Jeu; /** sans baskets (chaussettes) */ nus?: boolean; ech?: number };
const dessinM = (o: { vent?: [number, number]; g?: Jeu; dr?: Jeu; nus?: boolean; courtes?: boolean }): NonNullable<ActeurM["plus"]> => (L, sq, T) => {
  nattes(L, sq.tete, T, o.vent?.[0] ?? 0, o.vent?.[1] ?? 0, o.courtes ? 4 : 6);
  bx(L, [0, 0.46, 0.312], [0.3, 0.2, 0.02], "#248048", "tissu", undefined, sq.torse, undefined, false); sp(L, [0.08, 0.5, 0.326], [0.1, 0.1, 0.03], "#FFD24A", "laine", undefined, sq.torse);
  if (o.courtes) return;
  if (!o.nus) { basket(L, sq.piedG, 1, T, o.g); basket(L, sq.piedD, -1, T, o.dr ?? o.g); return; }
  for (const P of [sq.piedG, sq.piedD]) { bx(L, [0, -0.045, 0.07], [0.49, 0.2, 0.74], "#FFF3DC", "laine", undefined, P, undefined, false); bx(L, [0, 0.12, -0.02], [0.48, 0.3, 0.48], "#FFF3DC", "laine", undefined, P, undefined, false); bx(L, [0, 0.16, -0.02], [0.49, 0.07, 0.49], "#E8483A", "laine", undefined, P, undefined, false); }
};
function manon(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { style = MANON, vent, g, dr, nus, ech = EM, plus, ...r } = o, des = dessinM({ vent, g, dr, nus });
  return acteur("manon", p, ry, ech, pose, style, yeux(c, { ...face, traits: ["taches", "cils", ...(face.traits ?? [])] }, 0.3), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "manon"), plus: (L, sq, T) => { des(L, sq, T); plus?.(L, sq, T); } });
}
const petiteManon = (c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { plus, ...r } = o, des = dessinM({ courtes: true }); return acteur("manon6", p, ry, E6, pose, MANON6, yeux(c, { ...face, traits: ["taches", "joues", "cils"] }, 0.6), { ouv: 0, ...r, plus: (L, sq, T) => { des(L, sq, T); plus?.(L, sq, T); } }); };
type OA = O & { gros?: number; raies?: string; vent2?: number; sac?: boolean };
function anais(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OA = {}): ActeurM {
  const { gros = 0.6, raies, vent2 = 0, sac = false, style = ANAIS, ech = EA, plus, vent, g, dr, nus, ...r } = o; void vent; void g; void dr; void nus;
  return acteur("anais", p, ry, ech, pose, style, yeux(c, { ...face, traits: ["taches", "cils", ...(face.traits ?? [])] }, 0.8), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "anais"), plus: (L, sq, T) => { echarpe(L, sq.torse, T, gros, raies, vent2); if (sac) cartable(L, sq.torse); if (style.acc?.includes("bonnet")) revers(L, sq, "#FFF3DC"); plus?.(L, sq, T); } });
}

// ------------------------------------------------------------------ LA COURSE : les pieds devant, le corps en retard
type OT = { /** retard du corps sur le virage (s) */ lag?: number; /** le corps traîne derrière les pieds (u) */ recul?: number; rx?: number; y?: number; roulis?: number; tete?: Pose["tete"]; bg?: Mb; bd?: Mb; torse?: number; pente?: number; ry?: number };
type Tire = { p: V3; ry: number; ryP: number; pose: Pose; rx: number; sq: Sqt; v: number };
/** Le corps est calculé APRÈS les pieds : ils sont posés au sol par `suit`, lui penche en arrière et suit avec un temps de retard. */
export function tire(j: Trajet, T: number, ech: number, sol: (x: number, z: number) => number, o: OT = {}): Tire {
  const m = suit(j, T, ech, sol, { amp: 0 }), s0 = squelette(m.p, m.ry, m.pose, ech), CH = CHEVILLE * ech, bas = (M: M4): V3 => { const q = pt(M, [0, 0, 0]); return [q[0], q[1] - CH, q[2]]; }, ryP = m.ry;
  const av = suit(j, T - (o.lag ?? 0.1), ech, sol, { amp: 0 }), ry = o.ry ?? av.ry, rec = o.recul ?? 0.16, p: V3 = [m.p[0] - Math.sin(ryP) * rec, m.p[1], m.p[2] - Math.cos(ryP) * rec], rx = o.rx ?? -0.3;
  const base: Pose = { ...m.pose, y: (o.y ?? -0.2) + 0.03 * h(T, 26), torse: o.torse ?? 0.1, roulis: o.roulis ?? 0, tete: o.tete ?? [0, 0.1, 0], bg: o.bg ?? m.pose.bg, bd: o.bd ?? m.pose.bd }, q = squelette(p, ry, base, ech, rx), pose: Pose = { ...base, jg: jambeVers(q, "g", bas(s0.piedG)), jd: jambeVers(q, "d", bas(s0.piedD)) };
  const sq = squelette(p, ry, pose, ech, rx), pt_ = (o.pente ?? 0) * Math.cos(ryP), pied = (g: M4, t: number) => tr(null, pt(g, [0, -0.34, 0]), [t + pt_, ryP, 0], ech, "YXZ");
  sq.piedG = pied(sq.genouG, m.pose.pg ?? 0); sq.piedD = pied(sq.genouD, m.pose.pd ?? 0); return { p, ry, ryP, pose, rx, sq, v: m.v };
}
/** Les bras en moulinet (désaccordés). */
const moulin = (T: number, w = 9.6, lat = 0.5): { bg: Mb; bd: Mb } => ({ bg: [-w * T, lat, -0.3], bd: [-w * T - 2.5, lat, -0.3] });
const PENT = Math.atan(PENTE);
/** Les baskets trottent, contentes : oreilles dressées, bout qui renifle à chaque pas. */
const TROT = (T: number): Jeu => ({ lac: 0.95 + 0.12 * h(T, 13), lang: 0.8 + 0.2 * h(T, 13), nez: 0.12 + 0.12 * h(T, 13) });

function pente(c: Ctx): ActeurM[] {
  const { T, p, d, e } = c, J = p === "s1p1" ? J_P1(d) : p === "s1p2" ? J_P2(d) : J_P3(d), b3 = p === "s1p3", A = moulin(T), k = b3 ? k01(T, e.c("s1p3") + 0.35, e.c("s1p3") + 0.7) : 0;
  // au troisième plan elle abandonne : bras croisés d'abord… puis tout repart
  const m = tire(J, T, EM, solP, { rx: p === "s1p2" ? -0.24 : -0.36, recul: 0.2, roulis: 0.1 * h(T, 8.5), torse: 0.06, y: -0.22, pente: PENT, tete: [0.28 * h(T, 7) * (1 - k), 0.22, 0.12 * h(T, 9)], bg: b3 ? mb(A.bg, [-0.95 + 0.12 * h(T, 11), 0.85, -0.9], k) : A.bg, bd: b3 ? mb([A.bd[0] % (2 * PI), 0.32, -0.35], [-0.95 + 0.12 * h(T, 11, 1), 0.85, -0.9], k) : A.bd });
  if (b3) m.pose.bg = mb([((A.bg[0] % (2 * PI)) + 0), 0.32, -0.35], [-0.95 + 0.12 * h(T, 11), 0.85, -0.9], k), m.sq = rebras(m);
  const M = manon(c, m.p, m.ry, m.pose, b3 && k > 0.5 ? F("normal", "inquiet", "pince", [0, 0.1], ["joues"]) : F("grand", "haut", "o", [0, 0.3], ["joues", "sueur"]), { rx: m.rx, sq: m.sq, vent: [0.98, 0.12 * h(T, 8)], g: TROT(T), dr: TROT(T + 0.24) });
  if (p === "s1p1") return [M, ...ecarte1(c)];
  const z = p === "s1p2" ? [5.5, -2.0] : [9.5, 0.4], g = (i: number, x: number, Z: number): ActeurM => { const P: V3 = [x, solP(0, Z) + 0.14, Z], ry = x > 0 ? -1.0 : 1.0, r = regarde(P, ry, 0.96, [m.p[0], m.p[1] + 1.5, m.p[2]]); return acteur(`g${i}`, P, ry, 0.96, { ...plante(P, ry, 0.96, { ...respire(debout(T, i), T, i), tete: r, bg: [-0.9, 0.3, -1.2], bd: [-0.4, 0.2, -0.9] }) }, GENS[i], F("grand", "haut", "o", [0, 0]), { figurant: true }); };
  return [M, g(0, 3.3, z[1]), g(1, -3.35, z[1] + 2.2)];
}
const rebras = (m: Tire): Sqt => { const q = squelette(m.p, m.ry, m.pose, EM, m.rx); return { ...m.sq, brasG: q.brasG, coudeG: q.coudeG, brasD: q.brasD, coudeD: q.coudeD }; };
/** La dame et son chien s'écartent d'un bond. */
export const chienP = (T: number, t0: number): { p: V3; s: number } => { const b = bond(T, t0 + 0.42, 0.45), x = mel(1.5, 2.15, k01(T, t0 + 0.42, t0 + 0.75)), z = 3.3; return { p: [x, solP(0, z) + b.y, z], s: b.enLair ? 1 : 0.2 }; };
function ecarte1(c: Ctx): ActeurM[] { const { T, e } = c, t0 = e.c("s1p1"), k = k01(T, t0 + 0.12, t0 + 0.5), z = 1.9, x = mel(1.62, 2.15, k), P: V3 = [x, solP(x, z), z], ry = -1.05, b = bond(T, t0 + 0.14, 0.3), q = plante(P, ry, 0.96, { ...debout(T), torse: -0.2 * k, tete: [-0.2, 0.05, 0.1 * h(T, 9)], bg: mb([-0.2, 0.1, -0.4], [-2.5 + 0.2 * h(T, 13), 0.55, -0.5], k), bd: mb([-0.7, 0.1, -0.6], [-2.4 + 0.2 * h(T, 12), 0.5, -0.5], k) }); return [acteur("dame", [P[0], P[1] + b.y, P[2]], ry, 0.96, q, DAME, F("grand", "haut", "o", [0, 0], ["lunettes"]), { figurant: true, etat: { recule: true, glisse: true, enLair: b.enLair } })]; }

function coin(c: Ctx): ActeurM[] {
  const { T, p, d, e } = c;
  if (p === "s2p2") {
    // « j'ai pas l'choix » : elle hausse les épaules, les baskets trottent toujours
    const k = k01(T, e.choix - 0.25, e.choix), m = tire(J_COIN2(d), T, EM, () => 0, { rx: -0.2, recul: 0.12, y: -0.17 - 0.05 * k, roulis: 0.07 * h(T, 8.5), tete: [0.1 * h(T, 3), 0.12, mel(0, 0.24, k)], bg: mb([-0.6, 0.2, -0.8], [-0.62, 0.72, -1.55], k), bd: mb([-0.6, 0.2, -0.8], [-0.62, 0.72, -1.55], k) });
    return [manon(c, m.p, m.ry, m.pose, F("normal", "inquiet", k > 0.5 ? "pince" : "o", [0, 0], ["joues"]), { rx: m.rx, sq: m.sq, vent: [0.8, 0.1 * h(T, 8)], g: TROT(T), dr: TROT(T + 0.24) })];
  }
  // les baskets tournent (vire) ; le corps, lui, continue tout droit jusqu'au second « gauche »
  const v = k01(T, e.vire - 0.05, e.vire + 0.25), s = k01(T, e.suitV - 0.1, e.suitV + 0.22), dev = v * (1 - s), J = J_COIN(d), ryA = -PI / 2, A = moulin(T, 10.5, mel(0.55, 1.05, v)), wob = 0.22 * Math.exp(-Math.max(0, T - e.suitV) / 0.3) * h(T, 20) * s;
  const m = tire(J, T, EM, () => 0, { ry: mel(ryA, 0, s) + 0.35 * dev * h(T, 5), rx: mel(-0.34, -0.3, s), recul: mel(0.2, 0.1, dev), y: -0.2 - 0.05 * dev, torse: 0.08 + 0.34 * dev, roulis: 0.1 * h(T, 8) + 0.2 * dev + wob, tete: [mel(0.3, 0, s) + 0.4 * dev, 0.16, 0.15 * h(T, 9)], bg: mb([2 * PI - 3.35 + 0.5 * h(T, 14), 0.5, -0.4], [0.35 + 0.85 * h(T, 10.5), 1.05, -0.25], v), bd: v < 0.5 ? [-3.1 + 0.5 * h(T, 14, 2.2), 0.6, -0.4] : A.bd });
  return [manon(c, m.p, m.ry, m.pose, F("grand", "haut", dev > 0.4 ? "force" : "o", [dev > 0.4 ? 0.6 : 0, 0], ["joues", "sueur"]), { rx: m.rx, sq: m.sq, vent: [0.95, -0.5 * dev], g: TROT(T), dr: TROT(T + 0.24), etat: { recule: true } }), ...[0, 2].map((i) => { const P: V3 = [i ? -1.6 : 3.2, 0.12, i ? -3.1 : -3.0], ry = i ? 0.35 : -0.2; return acteur(`g${i}`, P, ry, 0.95, plante(P, ry, 0.95, { ...respire(debout(T, i), T, i), tete: regarde(P, ry, 0.95, [m.p[0], 1.4, m.p[2]]), bg: [-0.8, 0.2, -1.4], bd: [-0.2, 0.15, -0.5] }), GENS[i], F("grand", "haut", "o"), { figurant: true }); })];
}

// ------------------------------------------------------------------ La chambre
const pieds = (p: V3, ry: number, e: number, q: Pose, plie = 0, ec = ECART): Pose => (plie > 0.004 ? plante(p, ry, e, { ...q, y: (q.y ?? 0) - plie, torse: (q.torse ?? 0) + 0.4 * plie }, ec) : plante(p, ry, e, q, ec));
function chambre(c: Ctx): ActeurM[] {
  const { T, p, e } = c;
  if (p === "s3p1") {
    // elle serre la vieille paire contre elle ; elle renifle… oh là là
    const a = e.c("s3p1"), sn = fen(T, a + 0.55, a + 0.8, a + 1.05, a + 1.25), P: V3 = [0.42, 0, 0.75], q = pieds(P, 0, EM, { ...respire(debout(T, 1), T, 1), torse: 0.04 - 0.1 * k01(T, a + 1.05, a + 1.25), tete: [0.14 * h(T, 2.1), 0.05 + 0.2 * sn - 0.14 * k01(T, a + 1.05, a + 1.25), 0.14 * h(T, 2.6)] }), s = squelette(P, 0, q, EM), z = mel(0.62, 0.5, sn), y = mel(0.46, 0.56, sn), r = saisir(P, 0, EM, q, { g: pt(s.torse, [0.34, y, z]), d: pt(s.torse, [-0.34, y, z]) });
    return [manon(c, P, 0, r, T > a + 1.1 ? F("plisse", "inquiet", "langue", [0, 0], ["joues"]) : sn > 0.3 ? F("bas", "haut", "doux", [0, 0.6]) : F("normal", "doux", "sourire", [0, 0.1], ["joues"]), { nus: true, ouv: 0, plus: (L, sq) => { const k = tr(sq.torse, [0, y - 0.02, z + 0.12], [0.35, 0, 0], 0.92); basket(L, tr(k, [0.27, 0, -0.05], [0, 0.12, 0]), 1, T, { trou: true, lac: 0.15, lang: 0.25 }); basket(L, tr(k, [-0.27, 0, -0.05], [0, -0.12, 0]), -1, T, { lac: 0.1, lang: 0.2 }); } })];
  }
  if (p === "s3p2") {
    // elle part : une main dans les cheveux, la valise, un dernier signe à la porte
    const j = J_PART(c.d), PM: V3 = [-0.95, 0, 0.8], lev = 1 - k01(T, j.t0 - 0.2, j.t0 + 0.12), m = suit(j, T, EG, undefined, { amp: 0.7 }), cc = k01(T, e.coucou + 0.15, e.coucou + 0.35), qM0 = pieds(PM, 0.5, EM, { ...respire(debout(T, 2), T, 2), tete: [mel(0.55, 0.95, 1 - lev), mel(-0.3, -0.12, 1 - lev), 0.06 * h(T, 2)] }), sM = squelette(PM, 0.5, qM0, EM), k2 = k01(T, e.coucou + 0.35, e.coucou + 0.6), qM = { ...qM0, bd: mb(qM0.bd, [-2.35, 0.3 + 0.28 * h(T, 11), -0.7], k2) };
    const base: Pose = { ...m.pose, bg: [0.12, 0.14, -0.1], tete: [mel(0, 0.1, cc), 0.12 * lev, 0] }, q = saisir(m.p, m.ry, EG, base, { d: pt(sM.tete, [0.12, 0.98 + 0.03 * h(T, 7), 0.1]) }, lev), r: Pose = { ...q, bd: mb(q.bd, [-2.5, 0.25 + 0.26 * h(T, 10), -0.5], cc) };
    return [manon(c, PM, 0.5, qM, F("normal", "triste", "doux", [0.4, -0.3]), { ouv: 0, nus: true, etat: { touche: ["anais"] } }), anais(c, m.p, m.ry, r, F("normal", "doux", "sourire", [lev > 0.5 ? -0.3 : 0, 0.2], ["joues"]), { style: { ...ANAIS18, tenue: "manteau", haut: "#3E6AB8" }, ech: EG, ouv: 0, etat: { touche: ["manon"], glisse: T < j.t0 + 0.45 || T > j.t1 - 0.3 } })];
  }
  if (p === "s3p3") {
    // le vélo, beaucoup trop grand : les pieds pendent, elle sonne
    const b = 0.045 * h(T, 3.1), P: V3 = [VELO[0] - 0.42 * Math.cos(VELO_RY) * 1, VELO[1] + 1.67 - 0.75 * EM - 0.21 * EM + 0.0, VELO[2] + 0.42 * Math.sin(VELO_RY)], ry = VELO_RY + PI / 2, q: Pose = { ...assisSur(T, 0.75, EM, 0), y: 0.0, torse: 0.36 + b, roulis: b, tete: [-0.35, -0.1 + 0.05 * h(T, 4), 0.08 * h(T, 3)], jg: [-0.32 + 0.3 * h(T, 7), 0.12, 0.5], jd: [-0.32 - 0.3 * h(T, 7), 0.12, 0.5], pg: 0.3, pd: 0.3 }, G_ = guidon(1), D = guidon(-1);
    return [manon(c, P, ry, saisir(P, ry, EM, q, { g: G_, d: D }), F("joie", "haut", "rire", [0, 0], ["joues"]), { ouv: 0, nus: true, etat: { enLair: true, saisit: ["velo"] }, posture: "assis", vent: [0.2 + 0.1 * h(T, 7), 0] })];
  }
  // les baskets trouées aux pieds, assise sur le carton : l'orteil fait coucou
  const or = k01(T, e.orteil - 0.12, e.orteil + 0.1), P: V3 = [0.5, 0, -0.56], q0 = assisSur(T, 0.86 * 0.62, EM, 0), jeu = (o: number): Jeu => ({ trou: true, lac: 0.2 + 0.5 * or, lang: 0.35 + 0.3 * or, orteil: o, salut: h(T, 15) * or, nez: 0.1 * or });
  const s0 = squelette(P, 0, q0, EM), pied: V3 = [P[0] + 0.02, 0.36 + 0.02 * h(T, 3), P[2] + 1.0], q: Pose = { ...q0, jg: jambeVers(s0, "g", pied), pg: 0.12, torse: 0.18, tete: [0.02 + 0.05 * h(T, 4), 0.22, 0.12], bg: [-1.05, 0.12, -0.5], bd: [-0.5, 0.35, -1.1] };
  return [manon(c, P, 0, q, or > 0.5 ? F("joie", "haut", "rire", [0, 0.4], ["joues"]) : F("bas", "haut", "o", [0, 0.7]), { ouv: 0, posture: "assis", g: jeu(or), dr: jeu(0) })];
}
/** Le vélo de la chambre. */
export const VELO: V3 = [0.35, 0, 0.35], VELO_RY = -0.62;
const guidon = (s: 1 | -1): V3 => pt(tr(null, VELO, [0, VELO_RY, 0]), [0.6, 1.8, -s * 0.44]);

// ------------------------------------------------------------------ La cordonnerie
/** La basket trouée dans la main gauche du cordonnier (repère de la cheville), ou sur l'enclume. */
export function basketCord(d: Donnees, T: number): { M: M4; k: number } {
  const e = E(d), p = H.seg(d, T), sur = tr(null, [ENCL[0] + 0.02, H_ENCL + 0.137 * EM, ENCL[2] - 0.02], [0, 0.35, 0], EM);
  if (p === "s4p1") return { M: sur, k: 0 };
  const k = p === "s4p2" ? k01(T, e.renifle - 0.45, e.renifle - 0.05) : 1, sn = p === "s4p2" ? 0.035 * h(T, 17) * fen(T, e.renifle, e.renifle + 0.1, e.sourit - 0.3, e.sourit) : 0, bas = p === "s4p3" ? k01(T, e.c("s4p3"), e.c("s4p3") + 0.4) : 0;
  const nez: V3 = [mel(0.0, 0.3, bas), mel(1.74, 1.6, bas) + sn, mel(0.34, 0.5, bas)]; // sous le nez, semelle en l'air ; puis présentée à Manon
  return { M: tr(null, m3([ENCL[0] + 0.02, H_ENCL + 0.11, ENCL[2] - 0.02], nez, k), [mel(0, mel(-0.45, -0.2, bas), k), mel(0.35, mel(0.25, 0.5, bas), k), PI * k], EM, "YXZ"), k };
}
function cordonnerie(c: Ctx): ActeurM[] {
  const { T, p, e } = c, b = basketCord(c.d, T), P = P_CORD, tp = p === "s4p1" ? 1 : 0, lev = k01(T, e.coup - 0.42, e.coup - 0.12) * (1 - k01(T, e.coup - 0.1, e.coup)), apr = k01(T, e.coup, e.coup + 0.3), ferme = p !== "s4p1" && T > e.renifle && (p === "s4p2" ? true : T < e.c("s4p3") + 0.25), sm = k01(T, e.sourit - 0.1, e.sourit + 0.15);
  const base = plante(P, 0, EC, { ...respire(debout(T, 1), T, 1), y: -0.03, torse: mel(0.13, 0.2, tp) + (p === "s4p2" ? 0.03 * h(T, 6) * (1 - sm) : 0), tete: [mel(0.05 + 0.28 * k01(T, e.c("s4p3") + 0.15, e.c("s4p3") + 0.5), 0.05, tp), mel(p === "s4p2" ? 0.02 - 0.06 * sm : -0.12, 0.1, tp), 0.05 * h(T, 1.8)] }, 0.27);
  const main = pt(b.M, [0.0, 0.16, -0.42]), mart: V3 = [-0.34, mel(1.42, 2.3, lev) + 0.02 * apr, ENCL[2] - 0.1], q = saisir(P, 0, EC, base, { g: tp ? [0.4, 1.36, 0.16] : [main[0] + 0.12, main[1], main[2]], d: tp ? mart : [-0.55, 1.42 + 0.03 * h(T, 2), 0.32] });
  const C = acteur("cordonnier", P, 0, EC, q, CORD, yeux(c, ferme ? F("ferme", "doux", sm > 0.5 ? "sourire" : "ferme", [0, 0], ["moustache", "rides"]) : tp ? F("plisse", "plat", "ferme", [0, 0.6], ["moustache", "rides"]) : F("normal", "doux", "sourire", [0.4, 0], ["moustache", "rides"]), 0.1), { ouv: parle(c.d, T, "cordonnier"), etat: { saisit: ["enclume"] }, plus: (L, sq) => {
    // tablier de cuir, moustache en brosse, trois clous au coin des lèvres
    bx(L, [0, 0.4, 0.3], [0.8, 0.86, 0.05], "#8A4A26", "cuir", undefined, sq.torse, undefined, false); bx(L, [0, 0.2, 0.332], [0.52, 0.28, 0.03], "#A8622E", "cuir", undefined, sq.torse, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.3, 0.88, 0], [0.09, 0.26, 0.62], "#6A3418", "cuir", undefined, sq.torse, undefined, false); bx(L, [0, -0.3, 0.33], [0.86, 0.66, 0.05], "#8A4A26", "cuir", undefined, sq.bassin, undefined, false);
    for (let i = 0; i < 7; i++) bx(L, [-0.21 + i * 0.07, 0.232 - 0.012 * Math.abs(i - 3), 0.44], [0.075, 0.13, 0.09], i % 2 ? "#FFFFFF" : "#DDD6C8", "laine", [0, 0, (i - 3) * 0.07], sq.tete, undefined, false);
    for (let i = 0; i < 3; i++) bx(L, [-0.2 - i * 0.035, 0.12 + i * 0.012, 0.48], [0.018, 0.018, 0.2], "#C8CCD4", "metal", [0.1, -0.35, 0], sq.tete, undefined, false);
    if (tp) marteau(L, tr(paume(sq, "d"), [0, 0.0, 0], [mel(1.9, 1.0, lev), 0, 0], 1.05));
  } });
  const PM: V3 = [P_MAN_C[0], 0.18, P_MAN_C[2]], ry = -0.62, f3 = p === "s4p3" ? k01(T, e.film + 0.3, e.film + 0.8) : 0, tq = regarde(PM, ry, EM, p === "s4p3" ? [mel(0.3, 0.8, f3), mel(1.9, 3.0, f3), 0.9] : [0, 1.6, 0.3], 0.85), su = fen(T, e.coup, e.coup + 0.05, e.coup + 0.12, e.coup + 0.35);
  const qm = pieds(PM, ry, EM, { ...respire(debout(T, 2), T, 2), torse: 0.1 - 0.12 * su, tete: [tq[0], tq[1], 0.06 * h(T, 2)], bg: mb([-0.95, -0.25, -1.75], [-1.3, 0.2, -1.2], f3), bd: mb([-0.95, -0.25, -1.75], [-1.3, 0.25, -1.1], f3) }, 0, 0.27);
  return [C, manon(c, [PM[0], PM[1], PM[2]], ry, qm, su > 0.4 ? F("ferme", "haut", "pince") : f3 > 0.3 ? F("grand", "haut", "rire", [-0.2, -0.5], ["joues"]) : F("grand", "haut", p === "s4p2" ? "o" : "doux", [-0.3, 0.1], ["joues"]), { ouv: 0, nus: true })];
}
function devanture(c: Ctx): ActeurM[] {
  const { T, p, d, e } = c, j = J_DEM(d);
  if (p === "s5p1" || T < j.t0) {
    const b = bond(T, e.hop[0], 0.42), b2 = bond(T, e.hop[1], 0.5), y = b.y + b2.y, P: V3 = [-0.75, 0, 1.6], ec = k01(T, e.hop[1] - 0.3, e.hop[1]), ay = p === "s5p2" ? k01(T, j.t0 - 0.16, j.t0) : 0, q0 = pieds(P, 0, EM, { ...respire(debout(T, 1), T, 1), tete: [0.08 * h(T, 3), -0.08 + 0.2 * ay, 0.12 * h(T, 4)], bg: [-0.95, 0.3, -1.0], bd: mb([-0.85, 0.1, -1.3], [-2.7, 0.3 + 0.1 * h(T, 14), -0.4], ec) }, b.plie + b2.plie);
    return [manon(c, [P[0], y, P[2]], 0, q0, ay > 0.5 ? F("grand", "haut", "o", [0, 0.8]) : F("joie", "haut", "rire", [0, 0], ["joues"]), { ouv: 0, etat: { enLair: b.enLair || b2.enLair }, vent: [0.25 * (b.enLair || b2.enLair ? 1 : 0.2), 0], g: { lac: 0.4 + 0.6 * ay, lang: 0.5 + 0.5 * ay, nez: 0.3 * ay }, plus: porteCarnet })];
  }
  // la bascule part de la pose debout (0,3 s) : sans cela le corps sautait d'une image à l'autre
  const bas = k01(T, j.t0, j.t0 + 0.3), dep = 1 - k01(T, j.t0 + 0.25, j.t0 + 0.7), m = tire(j, T, EM, () => 0, { ry: mel(0.0, PI / 2 - 0.12, k01(T, j.t0 + 0.12, j.t0 + 0.6)), recul: (0.14 + 0.14 * dep) * bas, rx: 0, torse: mel(0.42, 0.2, dep) * bas, y: -0.2 * bas, roulis: -0.1 * dep * bas, tete: [mel(0.08 * h(T, 3), 0.1, bas), mel(0.12, 0.02, bas), mel(0.12 * h(T, 4), 0.1 * h(T, 11), bas)], bg: mb([-0.95, 0.3, -1.0], [-1.25 + 0.2 * h(T, 13), 0.1, -0.5], bas), bd: mb([-2.7, 0.3 + 0.1 * h(T, 14), -0.4], [-1.4 - 0.2 * h(T, 13), 0.12, -0.35], bas) });
  return [manon(c, m.p, m.ry, m.pose, F("grand", "haut", "force", [0, 0.7], ["joues", "sueur"]), { ouv: 0, sq: m.sq, vent: [0.85, 0], g: TROT(T), dr: TROT(T + 0.24), plus: porteCarnet })];
}
const porteCarnet: NonNullable<ActeurM["plus"]> = (L, sq) => { carnet(L, tr(paume(sq, "g"), [0, -0.12, 0.12], [-1.1, 0, 0], 0.95)); crayon(L, tr(paume(sq, "d"), [0, 0, 0], [1.2, 0, 0.3])); };
/** L'amoureux : le bras tendu, la fleur au bout, et un arrosoir qui lui remplit les chaussures. */
export const P_AM: V3 = [X_AM + 0.55, 0, -0.62];
export const poseAm = (c: { d: Donnees; T: number }): { q: Pose; ry: number; aban: number; chute: number } => {
  const { d, T } = c, e = E(d), aban = k01(T, e.accel + 0.35, e.accel + 0.8), ry = mel(-0.62, 0.8, k01(T, e.accel, e.accel + 0.5)), offre = k01(T, e.c("s6p2") + 0.05, e.c("s6p2") + 0.4), P = P_AM, q0 = pieds(P, ry, EL, { ...respire(debout(T, 4), T, 4), tete: [0.35 * (1 - aban) * -0.6 + 0.35 * aban, 0.02, 0.14 * h(T, 2.4)], bg: [-0.75, 0.14, -0.7] }, 0, 0.25);
  const chute = k01(T, e.accel - 0.08, e.accel + 0.2); return { q: { ...q0, bd: mb(mb([-0.3, 0.1, -0.6], [-1.25, 0.12, -0.15], offre), [-0.05, 0.55, -0.5], chute * (1 - aban)) }, ry, aban, chute };
};
function quartier(c: Ctx): ActeurM[] {
  const { T, d, e } = c, j1 = J_Q1(d), j2 = J_Q2(d), am = T >= j2.t0, ral = k01(T, j1.t1 - 0.7, j1.t1 - 0.2) * (1 - k01(T, j2.t0, j2.t0 + 0.25)), acc = k01(T, j2.t0, j2.t0 + 0.4), A = moulin(T, 9), J = am ? j2 : j1, R: OT = { ry: PI / 2 - 0.35, rx: mel(mel(-0.26, -0.02, ral), -0.4, acc), recul: mel(0.18, 0.02, ral), y: mel(-0.2, -0.08, ral), torse: 0.08, roulis: 0.08 * h(T, 8), tete: [mel(-0.1, -0.75, ral) * (1 - acc), 0.1, 0.1 * h(T, 7)], bg: mb([(A.bg[0] % (2 * PI)), 0.3, -0.35], [-0.5, 0.3, -1.0], ral), bd: mb([-0.15 + 1.1 * h(T, 9), 0.6, -0.35], [-0.5, 0.3, -1.0], ral) }, m = tire(J, T, EM, () => 0, R);
  const a = poseAm(c), r: ActeurM[] = [manon(c, m.p, m.ry, m.pose, ral > 0.5 ? F("grand", "haut", "sourire", [-0.6, 0], ["joues"]) : F("grand", "inquiet", acc > 0.3 ? "force" : "o", [am ? -0.4 : 0.2, 0], ["joues", "sueur"]), { ouv: 0, rx: m.rx, sq: m.sq, vent: [mel(0.95, 0.15, ral), 0.05 * h(T, 7)], g: TROT(T), dr: TROT(T + 0.24) })];
  r.push(acteur("amoureux", P_AM, a.ry, EL, a.q, AMOUR, yeux(c, a.aban > 0.5 ? F("grand", "triste", "doux", [0.5, 0], ["joues"]) : F("joie", "haut", "sourire", [0, 0], ["joues"]), 0.5), { plus: (L, sq, t) => { fleur(L, tr(paume(sq, "d"), [0, -0.1, 0.05], [PI / 2 + 0.25 + 1.0 * a.aban, 0, 0], 1.05)); arrosoir(L, tr(mainDe(sq, "g"), [0, -0.06, 0.06], [1.35, 0, 0]), t, 1, 0.1); } }));
  for (const [i, x, ry] of [[0, 0.95, 0.5], [3, 2.95, 0.1], [2, 5.7, -0.4]] as V3[]) { const P: V3 = [x, 0, -1.75], q = pieds(P, ry, 0.96, { ...respire(debout(T, i), T, i), tete: regarde(P, ry, 0.96, [m.p[0], 1.5, m.p[2]]), bg: [-0.7, 0.2, -1.5], bd: [-0.15, 0.12, -0.4] }, 0, 0.23); r.push(acteur(`g${i}`, P, ry, 0.96, q, GENS[i], F("grand", "haut", T > e.cine ? "o" : "ferme"), { figurant: true })); }
  return r;
}

// ------------------------------------------------------------------ L'arbre, la grille, la cour
const PB = (dx: number): V3 => [BANC[0] + dx, 0, BANC[2] - 0.05];
const assisB = (T: number, e: number, g = 0): Pose => assisSur(T, H_BANC, e, g);
/** Le petit au bonnet jaune, seul sur le banc rouge (dos à la grille). */
function petit(c: Ctx, face: Face, tete: Pose["tete"], o: Partial<Pose> = {}): ActeurM { const { T } = c, q = assisB(T, EPT, 2); return acteur("petit", PB(-0.56), PI, EPT, { ...q, jg: [-1.5, 0.05, 1.15 + 0.12 * h(T, 2.2)], jd: [-1.5, 0.05, 1.15 - 0.12 * h(T, 2.2)], pg: undefined, pd: undefined, tete, torse: 0.12, ...o }, PETIT, yeux(c, face, 0.45), { posture: "assis", ouv: 0, plus: (L, sq) => revers(L, sq, "#FFE27A") }); }
/** Des enfants jouent, plus loin (dos au banc, personne ne regarde). */
function joueurs(c: Ctx, n = 3): ActeurM[] { const { T } = c; return Array.from({ length: n }, (_, i) => { const x = [-3.0, -4.2, -3.15][i], z = [-5.2, -6.2, -7.1][i], b = Math.abs(h(T, 4.6, i * 1.1)), ry = [2.6, 3.9, 0.3][i], P: V3 = [x, 0.0, z], q = pieds(P, ry, 0.66, { ...debout(T, i), bg: [-1.2 - 1.3 * b, 0.4, -0.5], bd: [-1.2 - 1.3 * b, 0.4, -0.5], tete: [0, -0.15, 0.1 * h(T, 5, i)] }, 0.1 * (1 - b)); return acteur(`e${i}`, [x, 0.16 * b, z], ry, 0.66, q, { ...GENS[(i + 1) % 4], coupe: (["couettes", "petard", "boucles"] as const)[i] }, F("joie", "haut", "rire"), { figurant: true, etat: { enLair: true } }); }); }
/** Manon debout derrière l'arbre, dans les empreintes ou un pas derrière. */
const surEmp = (dz = 0, y = EMP[1]): V3 => [EMP[0], dz > 0.02 ? mel(EMP[1], 0, k01(dz, 0, 0.1)) : y, EMP[2] + dz];
/** Anaïs cachée : le corps derrière le tronc, la tête qui dépasse. */
function cachee(c: Ctx, face: Face, o: OA = {}, plie = 0.07, pen = 0): ActeurM { const { T } = c, P: V3 = [EMP[0] + 0.22, EMP[1], EMP[2] + 0.05], ry = PI + 0.12, q = pieds(P, ry, EA, { ...respire(debout(T, 3), T, 3), roulis: -0.12 - 0.05 * pen, tete: [0.02 + 0.06 * h(T, 1.3), 0.06, -0.12], bg: [-0.35, 0.12, -0.9], bd: [-0.8, 0.1, -0.9] }, plie, 0.25), r = saisir(P, ry, EA, q, { d: [TRONC[0] - 0.42, 1.62, 0.62] }); return anais(c, P, ry, r, face, { etat: { saisit: ["tronc"] }, ...o }); }
function ecole(c: Ctx): ActeurM[] {
  const { T, p, d, e } = c;
  if (p === "s7p1") {
    // elles ralentissent, avancent sur la pointe, s'arrêtent d'un coup sec
    const j = J_ARBRE(d), pte = k01(T, j.t0 + 0.7, j.t0 + 1.2) * (1 - k01(T, j.t1 - 0.05, j.t1 + 0.05)), ch = fen(T, j.t1 - 0.02, j.t1 + 0.08, j.t1 + 0.16, j.t1 + 0.5), m = suit(j, T, EM, undefined, { amp: 0.3, haut: { bg: [-0.75, 0.32, -1.15], bd: [-0.75, 0.32, -1.15] } }), q: Pose = { ...m.pose, pg: (m.pose.pg ?? 0) + 0.42 * pte, pd: (m.pose.pd ?? 0) + 0.42 * pte, torse: (m.pose.torse ?? 0) + 0.1 * pte + 0.3 * ch, tete: [0.1 * h(T, 3), 0.12 + 0.2 * ch, 0.05 * h(T, 5)] };
    const jeu: Jeu = { lac: mel(0.95, 0.55, pte), lang: 0.7, nez: 0.35 * pte * Math.abs(h(T, 12)) }; return [manon(c, m.p, m.ry, q, F("grand", "haut", ch > 0.3 ? "o" : "pince", [0.2, 0.3], ["joues"]), { ouv: 0, vent: [mel(0.35, 0.05, pte), 0], g: jeu, dr: jeu })];
  }
  if (p === "s7p2") {
    // contrechamp : l'école ; elle se retourne vers nous, bouche bée
    const k = k01(T, e.decouvre, e.decouvre + 0.3), P: V3 = [-0.35, 0, 1.95], ry = PI + 0.55 + 0.75 * k, q = pieds(P, ry, EM, { ...respire(debout(T, 1), T, 1), tete: [mel(0.1, 0.95, k), -0.05, 0.06 * h(T, 3)], bg: mb([-0.1, 0.1, -0.3], [-0.7, 0.4, -1.2], k), bd: mb([-0.1, 0.1, -0.3], [-1.35, 0.15, -0.15], k01(T, e.c("s7p2") + 0.05, e.c("s7p2") + 0.35)) });
    return [manon(c, P, ry, q, F("grand", "haut", "o", [0.3, 0], ["joues"]), { ouv: 0, g: { lac: 1, lang: 0.8, nez: 0.1 }, etat: { glisse: true } }), petit(c, F("bas", "triste", "ferme"), [0, 0.3, 0])];
  }
  if (p === "s8p1" || p === "s8p2") {
    // elle baisse les yeux ; les baskets avancent toutes seules et se posent, l'une puis l'autre : clic, clac
    const r = k01(T, e.baisse - 0.15, e.baisse + 0.25), a = p === "s8p2" ? k01(T, e.cle1 - 0.42, e.cle1) : 0, b = p === "s8p2" ? k01(T, e.cle2 - 0.42, e.cle2) : 0, dz0 = 0.95, dz = dz0 * (1 - (a + b) / 2), P: V3 = [EMP[0], mel(0, EMP[1], b), EMP[2] + dz], ry = PI + (p === "s8p1" ? 0.0 : 0), q0: Pose = { ...respire(debout(T, 1), T, 1), y: -0.06, torse: 0.08 * r, tete: [0.0, 0.4 * r, 0.05 * h(T, 2)], bg: [-0.32, 0.26, -0.5], bd: [-0.32, 0.26, -0.5] };
    const s = squelette(P, ry, q0, EM), cible = (c1: 1 | -1, k: number): V3 => [EMP[0] - c1 * ECART * EM, mel(0, EMP[1], k01(k, 0.9, 1)) + 0.3 * Math.sin(PI * k), EMP[2] + dz0 * (1 - k)], q: Pose = { ...q0, jg: jambeVers(s, "g", cible(1, a)), jd: jambeVers(s, "d", cible(-1, b)), pg: 0.25 * Math.sin(PI * a), pd: 0.25 * Math.sin(PI * b) }, jeu = (k: number): Jeu => ({ lac: mel(0.9, 0.12, k01(k, 0.8, 1)), lang: mel(0.8, 0.3, k), nez: 0.3 * Math.sin(PI * k) });
    return [manon(c, P, ry, q, p === "s8p1" ? F(r > 0.5 ? "bas" : "grand", "haut", "o", [0, r > 0.5 ? 0.7 : 0]) : F("bas", "inquiet", "pince", [0, 0.8]), { ouv: 0, g: jeu(a), dr: jeu(b), etat: { glisse: true, saisit: ["sol"] } })];
  }
  if (p === "s9p1" || p === "s9p2") {
    // au CP : toute seule sur le banc rouge
    const va = p === "s9p2", dit_ = va ? fen(T, e.vaAller - 0.25, e.vaAller + 0.1, e.sEnVa + 0.1, e.sEnVa + 0.5) : 0, reste = va ? k01(T, e.sEnVa + 0.4, e.sEnVa + 0.9) : 0, q = { ...assisB(T, E6, 1), jg: [-1.5, 0.05, 1.05 + 0.2 * h(T, 2.6)] as Mb, jd: [-1.5, 0.05, 1.05 - 0.2 * h(T, 2.6)] as Mb, pg: undefined, pd: undefined, torse: 0.14, bg: [-0.62, -0.1, -0.9] as Mb, bd: [-0.62, -0.1, -0.9] as Mb, tete: [va ? mel(mel(0.7, 0.75, dit_), 0.15, reste) * k01(T, e.c("s9p2"), e.c("s9p2") + 0.3) : 0.35 * fen(T, e.c("s9p1") + 0.7, e.c("s9p1") + 1, e.c("s9p1") + 1.4, e.c("s9p1") + 1.8), va ? mel(-0.18, 0.3, reste) : 0.22, 0.06 * h(T, 1.4)] as Pose["tete"] };
    const M6 = petiteManon(c, PB(-0.35), PI, q, dit_ > 0.4 ? F("normal", "doux", "doux", [0.4, -0.3]) : reste > 0.5 ? F("bas", "triste", "pince", [0, 0.5]) : F("normal", "triste", "ferme", [0.3, 0.1]), { posture: "assis", etat: { touche: ["anais"] } }); if (!va) return [M6, ...joueurs(c)];
    const j = J_COLL(d), m = suit(j, T, EA, undefined, { amp: 0.8 }), av = T < j.t0 - 0.12, tt = pt(M6.sq.torse, [0.62, 0.92, 0.05]);
    if (av) { const P: V3 = [j.pts[0][0], 0, j.pts[0][1]], ry = -2.4, b = pieds(P, ry, EA, { ...respire(debout(T, 2), T, 2), torse: 0.36, tete: [0.1, -0.06, 0.06 * h(T, 2)], bg: [-0.2, 0.1, -0.4] }, 0.18, 0.25), a = saisir(P, ry, EA, b, { d: tt }, 1 - k01(T, j.t0 - 0.2, j.t0)); return [M6, anais(c, P, ry, a, F("normal", "doux", "sourire", [0.1, 0.3], ["joues"]), { sac: true, etat: { touche: ["manon6"] } }), ...joueurs(c)]; }
    return [M6, anais(c, m.p, m.ry, m.pose, F("normal", "doux", "sourire", [0, 0]), { sac: true, ouv: 0, vent2: 0.3, etat: { touche: ["manon6"], glisse: T < j.t0 + 0.5 } }), ...joueurs(c)];
  }
  if (p === "s10p1") {
    // elle partait pas : elle s'arrête, vérifie qu'on ne la voit pas, revient sur la pointe
    const j = J_CACHE(d), m = suit(j, T, EA, undefined, { amp: 0.4, haut: { bg: [-0.7, 0.3, -1.2], bd: [-0.7, 0.3, -1.2] } }), a = k01(T, j.t0 + 0.2, j.t0 + 0.5) * (1 - k01(T, j.t1 - 0.2, j.t1)), q: Pose = { ...m.pose, pg: (m.pose.pg ?? 0) + 0.25 * a, pd: (m.pose.pd ?? 0) + 0.25 * a, tete: [0.45 * (1 - k01(T, j.t1 - 0.3, j.t1)), 0.05, 0.06 * h(T, 4)], torse: 0.14 };
    return [anais(c, m.p, m.ry, q, F("grand", "haut", "pince", [0.4, 0], ["joues"]), { sac: true, ouv: 0 })];
  }
  if (p === "s10p2") return [cachee(c, F("normal", "inquiet", "doux", [0, 0.1], ["joues"]), { sac: true, ouv: 0 }, 0.05 + 0.03 * Math.abs(h(T, 2.6)))];
  if (p === "s10p3") {
    // L'EFFET : les saisons tournent, elle est toujours là ; puis quelqu'un vient s'asseoir près de Manon
    const s = e.sais, hiv = fen(T, s[1] - 0.15, s[1] + 0.1, s[2] - 0.1, s[2] + 0.12), prin = fen(T, s[2] - 0.12, s[2] + 0.1, s[3] - 0.1, s[3] + 0.12), plu = fen(T, s[3] - 0.12, s[3] + 0.1, s[4] - 0.05, s[4] + 0.15), souf = fen(T, e.soupir - 0.1, e.soupir + 0.1, e.soupir + 0.3, e.soupir + 0.5), j = J_FILE(d), sac = k01(T, e.assise - 0.1, e.assise + 0.1) > 0.5, fini = T > e.assise;
    const st: Style = hiv > 0.5 ? { ...ANAIS, tenue: "manteau", haut: "#5A4AA0", acc: ["bonnet"], c3: "#A8203F", c2: "#FFF3DC" } : prin > 0.5 ? { ...ANAIS, tenue: "tshirt", haut: "#FFE08A" } : plu > 0.5 ? { ...ANAIS, tenue: "manteau", haut: "#FFD24A", c2: "#E8A53C" } : ANAIS, froid = hiv > 0.5 ? 0.03 * h(T, 38) : 0, f = fini ? (souf > 0.3 ? F("ferme", "doux", "o", [0, 0], ["joues"]) : F("joie", "doux", "sourire", [0, 0], ["joues"])) : hiv > 0.5 ? F("normal", "inquiet", "pince", [0, 0.1], ["joues"]) : prin > 0.5 ? F("normal", "doux", "sourire", [0, 0.1], ["joues"]) : F("normal", "inquiet", "doux", [0, 0.1], ["joues"]);
    let A: ActeurM; if (T < j.t0 - 0.12) A = cachee(c, f, { style: st, sac, ouv: 0, gros: hiv > 0.5 ? 1 : prin > 0.5 ? 0.1 : 0.6, raies: prin > 0.5 ? "#F2B25A" : hiv > 0.5 ? "#FFF3DC" : undefined }, 0.05 + 0.1 * souf + froid, froid * 3); else { const m = suit(j, T, EA, undefined, { amp: 1.3 }); A = anais(c, m.p, m.ry, m.pose, F("grand", "haut", "rire", [0, 0], ["joues"]), { style: st, sac: true, ouv: 0, vent2: 0.8, gros: 0.6, etat: { glisse: T < j.t0 + 0.4 } }); }
    const w = k01(T, e.assise - 0.1, e.assise + 0.2), q6: Pose = { ...assisB(T, E6, 1), jg: [-1.5, 0.05, 1.1 + 0.16 * h(T, 2.6)], jd: [-1.5, 0.05, 1.1 - 0.16 * h(T, 2.6)], pg: undefined, pd: undefined, torse: 0.12, tete: [0.62 * w, mel(0.28, -0.02, w), 0.08 * h(T, 3) * w], bg: [-0.62, -0.1, -0.9], bd: [-0.62, -0.1, -0.9] }, R: ActeurM[] = [A, petiteManon(c, PB(-0.35), PI, q6, w > 0.5 ? F("normal", "haut", "sourire", [0.5, 0], ["joues"]) : F("bas", "triste", "ferme", [0, 0.4]), { posture: "assis" })];
    const jf = J_FILLE(d); if (T > jf.t0) { const m = suit(jf, T, E6, undefined, { amp: 1 }), k = k01(T, jf.t1, e.assise + 0.12), B0 = PB(0.72), P = m3(m.p, B0, k), as = assisB(T, E6, 2), pose: Pose = k < 0.02 ? m.pose : { ...as, y: mel(m.pose.y ?? 0, as.y ?? 0, k), torse: 0.1, tete: [-0.62 * k, 0, 0.1 * h(T, 4)], jg: mb(m.pose.jg, [-1.5, 0.05, 1.2 + 0.2 * h(T, 6)], k), jd: mb(m.pose.jd, [-1.5, 0.05, 1.2 - 0.2 * h(T, 6)], k), pg: undefined, pd: undefined, bg: mb(m.pose.bg, [-0.6, 0.1, -0.9], k), bd: mb(m.pose.bd, [-1.2, 0.35, -0.6], k) }; R.push(acteur("fille", P, m.ry + Math.atan2(Math.sin(PI - m.ry), Math.cos(PI - m.ry)) * k, E6, pose, FILLETTE, F("joie", "haut", "rire", [-0.4, 0], ["joues"]), { ouv: 0, posture: k > 0.4 ? "assis" : "debout", etat: { glisse: k > 0, enLair: k > 0 && k < 1 } })); }
    return R;
  }
  if (p === "s11p1") return []; // vu de ses yeux : l'écran, et la cour vide derrière
  if (p === "s11p2") {
    // adossée à l'arbre, le téléphone à l'oreille
    const P: V3 = [TRONC[0] - 0.05, 0, 0.92], q = pieds(P, 0, EM, { ...respire(debout(T, 1), T, 1), torse: -0.1, tete: [0.12 + 0.08 * h(T, 1.7), 0.06, 0.1], bg: [-0.35, 0.05, -0.7] }, 0.05), s = squelette(P, 0, q, EM), a = 1, r = saisir(P, 0, EM, q, { d: m3(pt(s.torse, [-0.45, 0.62, 0.62]), pt(s.tete, [-0.6, 0.22, 0.2]), a) }, 1);
    return [manon(c, P, 0, r, F(a > 0.5 ? "normal" : "bas", "inquiet", "pince", [a > 0.5 ? 0.3 : 0, a > 0.5 ? 0 : 0.5]), { g: { lac: 0.25, lang: 0.3 }, dr: { lac: 0.2, lang: 0.3 }, etat: { saisit: ["tronc"], touche: [] }, plus: (L, sq) => tel(L, sq, "d", a) })];
  }
  // aujourd'hui : le petit, seul ; Manon derrière l'arbre, à la place d'Anaïs
  if (p === "s12p1") { const P = surEmp(), r = k01(T, e.c("s12p1") + 0.3, e.c("s12p1") + 0.7), q = pieds(P, PI, EM, { ...respire(debout(T, 1), T, 1), roulis: -0.08 * r, tete: [0.05, 0.1, -0.08 * r], bg: [-0.35, 0.1, -0.8], bd: [-0.35, 0.1, -0.8] }); return [manon(c, P, PI, q, F("normal", "doux", "ferme", [0, 0.1]), { ouv: 0, g: { lac: 0.6, lang: 0.5 } }), petit(c, F("bas", "triste", "pince", [0, 0.5]), [0.1 * h(T, 1.2), 0.28, 0.05]), ...joueurs(c)]; }
  if (p === "s12p2") {
    // les baskets se tournent d'elles-mêmes vers la grille ; elle regarde ses pieds, puis le petit
    const a = k01(T, e.tourne - 0.1, e.tourne + 0.14), b = k01(T, e.tourne2 - 0.1, e.tourne2 + 0.14), P: V3 = [EMP[0], EMP[1], EMP[2]], d0 = -1.15, ry = PI - d0 * (1 - k01(T, e.tourne2 + 0.05, e.tourne2 + 0.4)), reg = k01(T, e.tourne2 + 0.35, e.tourne2 + 0.65), q0: Pose = { ...respire(debout(T, 1), T, 1), y: -0.05, torse: 0.12 * (1 - reg), tete: [0, mel(0.32, 0.02, reg), 0.08 * h(T, 2)], bg: [-0.35, 0.16, -0.6], bd: [-0.35, 0.16, -0.6] }, s = squelette(P, ry, q0, EM), pc = (c1: 1 | -1, k: number, ang: number): V3 => [P[0] + Math.cos(ang) * ECART * EM * c1, EMP[1] + 0.16 * Math.sin(PI * k), P[2] - Math.sin(ang) * ECART * EM * c1], ag = PI - d0 * (1 - a), ad = PI - d0 * (1 - b), q: Pose = { ...q0, jg: jambeVers(s, "g", pc(1, a, ag)), jd: jambeVers(s, "d", pc(-1, b, ad)), pg: 0, pd: 0 }, sq = squelette(P, ry, q, EM), pied = (g: M4, an: number) => tr(null, pt(g, [0, -0.34, 0]), [0, an, 0], EM, "YXZ"); sq.piedG = pied(sq.genouG, ag); sq.piedD = pied(sq.genouD, ad);
    return [manon(c, P, ry, q, reg > 0.5 ? F("normal", "doux", "sourire", [0, 0], ["joues"]) : F("bas", "haut", "o", [0, 0.7]), { ouv: 0, sq, g: { lac: mel(0.3, 1, a), lang: mel(0.3, 0.9, a), nez: 0.4 * fen(T, e.tourne + 0.1, e.tourne + 0.25, e.tourne + 0.35, e.tourne + 0.5) }, dr: { lac: mel(0.3, 1, b), lang: mel(0.3, 0.9, b) }, etat: { glisse: true, saisit: ["sol"] } })];
  }
  if (p === "s12p3") { const j = J_ENTRE(d), m = suit(j, T, EM, undefined, { amp: 0.8 }); return [manon(c, m.p, m.ry, { ...m.pose, tete: [-0.12, 0.05, 0.06 * h(T, 4)] }, F("normal", "doux", "sourire", [-0.2, 0.1], ["joues"]), { ouv: 0, vent: [0.25, 0], g: TROT(T), dr: TROT(T + 0.24) }), petit(c, F("normal", "inquiet", "ferme", [0.3, 0]), [0.35, 0.05, 0])]; }
  // la question : côte à côte sur le banc rouge, les baskets battent la mesure
  const bat = (g: number) => Math.max(0, h(T, 7.2, g)), v = k01(T, e.qui + 0.1, e.qui + 0.5), q: Pose = { ...assisB(T, EM, 1), jg: [-1.32, 0.12, 0.95], jd: [-1.32, 0.12, 0.95], torse: 0.05, tete: [mel(-0.5, 0.05, v), -0.02, 0.07 * h(T, 1.8)], bg: [-0.62, -0.12, -0.75], bd: [-0.62, 0.05, -0.8], pg: -0.5 * bat(0) - 0.05, pd: -0.5 * bat(PI) - 0.05 }, PM = PB(0.68), jeu = (g: number): Jeu => ({ lac: 0.75 + 0.25 * bat(g), lang: 0.6 + 0.3 * bat(g), nez: 0.2 * bat(g) });
  return [manon(c, PM, PI, q, F("normal", "doux", "sourire", [0, 0], ["joues"]), { posture: "assis", g: jeu(0), dr: jeu(PI) }), petit(c, F("normal", "haut", "sourire", [0, 0], ["joues"]), [0.42 * fen(T, e.qui, e.qui + 0.3, e.qui + 1.4, e.qui + 1.8), 0.02, 0.1 * h(T, 3.6)], { jg: [-1.5, 0.05, 1.1 + 0.28 * h(T, 7.2)], jd: [-1.5, 0.05, 1.1 - 0.28 * h(T, 7.2)] })];
}
/** Téléphone : devant soi (`a` = 0) ou contre l'oreille (1). */
const tel = (L: ListeO, sq: Sqt, cote: "g" | "d", a: number): void => { const o = pt(sq.tete, [cote === "g" ? 0.5 : -0.5, 0.3, 0.1]), m = pt(mainDe(sq, cote), [0, 0, 0.12]), q = m3(m, o, a), R = Math.atan2(sq.torse.elements[8], sq.torse.elements[10]); telephone(L, tr(null, q, [mel(-0.6, 0.1, a), R + mel(0, cote === "g" ? -PI / 2 : PI / 2, a), 0], 0.85, "YXZ")); };
function appel(c: Ctx): ActeurM[] {
  const { T, e } = c, P: V3 = [-0.98, 0, 0.34], Q: V3 = [1.08, 0, 0.34], ryM = -0.12, ryA = 0.12, r = k01(T, e.regarde - 0.1, e.regarde + 0.25), au = k01(T, e.autres - 0.15, e.autres + 0.25);
  const q = pieds(P, ryM, EM, { ...respire(debout(T, 1), T, 1), roulis: 0.0, torse: -0.03, tete: [mel(mel(0.12, 0.62, r), -0.5, au) + 0.03 * h(T, 2), mel(0.05, -0.1, r), mel(-0.06, 0.06, au)], bg: [-0.2, 0.05, -0.45] }), s = squelette(P, ryM, q, EM), a = saisir(P, ryM, EM, q, { d: pt(s.tete, [-0.62, 0.2, 0.18]) });
  const u = pieds(Q, ryA, EG, { ...respire(debout(T, 3), T, 3), torse: -0.02, tete: [-0.16 + 0.05 * h(T, 1.7), 0.08 + 0.06 * h(T, 1.1), 0.1], bd: [-0.3, 0.1, -0.7] }, 0, 0.24), s2 = squelette(Q, ryA, u, EG), b = saisir(Q, ryA, EG, u, { g: pt(s2.tete, [0.62, 0.2, 0.18]) }), par = parle(c.d, T, "anais");
  return [manon(c, P, ryM, a, au > 0.5 ? F("normal", "doux", "doux", [-0.4, 0]) : r > 0.5 ? F("grand", "haut", "o", [0.4, -0.2], ["joues"]) : F("normal", "inquiet", "pince", [0, 0]), { ouv: 0, g: { lac: 0.5, lang: 0.4 }, plus: (L, sq) => tel(L, sq, "d", 1) }), anais(c, Q, ryA, b, F(par ? "normal" : "bas", "doux", "doux", [-0.2, 0.2], ["joues"]), { style: ANAIS18, ech: EG, gros: 0.7, plus: (L, sq) => tel(L, sq, "g", 1) })];
}

const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T0: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const cle = Math.round(T0 * 1000); let r = m.get(cle); if (r) return r;
  const T = T0, c: Ctx = { d, T, e: E(d), p: H.seg(d, T) }, ou = lieuDe(d, T); r = ({ pente, coin, chambre, cordonnerie, devanture, quartier, ecole, appel } as const)[ou](c);
  if (m.size > 400) m.clear(); m.set(cle, r); return r;
}
export const teteDe = (d: Donnees, T: number, id: string): V3 => { const a = acteurs(d, T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 2, 0]; };
export const corpsDe_ = (d: Donnees, T: number, id: string): ActeurM | undefined => acteurs(d, T).find((x) => x.id === id);
void G; void OR; void alea; void lisse; void brasVers; void flechit;
