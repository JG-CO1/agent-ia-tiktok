/** « La treize » (laverie) — personnages, jeu, lumières. */
import { ASSISE } from "../atelier/decors";
import { bx, cy, liste, pq, sp, type ListeO } from "../atelier/dessin";
import { acteur, personnage, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { cut, dit, t, type Donnees } from "../atelier/temps";
import { devant, pluie, poussiere, rai, vapeur } from "../atelier/decors";
import { G, PI, borne, centreTete, debout, fen, k01, lisse, mel, mixM, mixP, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, jambeVers, mainDe, melAngle, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { BANC0, CLIENT, E, H, PAPI_CLIENT, PAPI_COURT, PAPI_SOIR, ZOE_VESTE, etatChaine, inonde, lieuDe, pas, projetee, saut0, treizeA, vecu } from "./histoire";
import { BANC, FACE, HUB, POCHE, T13, TROPHEE, X, baseTreize, cadenas, chaine, cle, croix, fixe, lanieres, miroir, panier, pend, poignee, pull, tabouret, tas, texHaloDe, treize, veste } from "./monde";
import { NEONS, bulles, explosion, gerbe, giclee, goutte, gresille, mur2mousse, neons, parapluie, restes, ronds, suinte } from "./effets";
import { RATIO_ZOE, texOmbre, texZoe } from "./toile";

// ------------------------------------------------------------------ Apparences
export const EZ = 0.86;
const ZOE: Style = { peau: "#F2CBA6", poil: "#5A3622", coupe: "couettes", tenue: "hoodie", haut: "#F4C22E", bas: "#4A5F92", pied: "#F0ECE2", c2: "#D69A1E", c3: "#E2475C", iris: "#7A4A26", bras: true };
const ZOE_R: Style = { ...ZOE, tenue: "pull", haut: "#D0212B", c2: "#A8161F", bras: false, mhaut: "laine" };
const PAPI: Style = { peau: "#EFC4A2", poil: "#F6F2EA", coupe: "couronne", tenue: "tablier", haut: "#B04A3A", bas: "#4A4652", pied: "#5A3824", c2: "#2F62A6", iris: "#4A6E9A", acc: ["lunettes"], carrure: 1.06 };
const CLI: Style = { peau: "#8A5A3C", poil: "#1E1614", coupe: "degrade", tenue: "veste", haut: "#5E7A4A", bas: "#3A3E4C", pied: "#E8E0D0", c2: "#E8E2D4", iris: "#3A2418" };
const TP = ["rides"] as Face["traits"];
const p_ = (yeux: Parameters<typeof F>[0], sour: Parameters<typeof F>[1], bou: Parameters<typeof F>[2], reg: [number, number] = [0, 0], larmes: 0 | 1 | 2 = 0) => F(yeux, sour, bou, reg, TP, larmes);
const z_ = (yeux: Parameters<typeof F>[0], sour: Parameters<typeof F>[1], bou: Parameters<typeof F>[2], reg: [number, number] = [0, 0], tr_: Face["traits"] = ["joues", "taches"], larmes: 0 | 1 | 2 = 0) => F(yeux, sour, bou, reg, tr_, larmes);
type Sq = ReturnType<typeof squelette>;
/** Clignement : un battement de 0,12 s toutes les 3 s environ. */
const cligne = (T: number, g: number, f: Face): Face => (f.yeux !== "joie" && f.yeux !== "ferme" && (T + g * 1.37) % 3.3 < 0.12 ? { ...f, yeux: "ferme" } : f);
/** Carreaux de la chemise de papi et trousseau de clés à la ceinture. */
const attributsPapi = (L: ListeO, sq: Sq, T: number): void => {
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    for (const y of [0.02, -0.16]) bx(L, [0, y, 0], [0.432, 0.035, 0.452], "#F0D9B8", "tissu", undefined, b, undefined, false);
    bx(L, [0, -0.12, 0], [0.412, 0.035, 0.422], "#F0D9B8", "tissu", undefined, k, undefined, false);
    for (const x of [-0.12, 0.12]) { bx(L, [x, -0.14, 0], [0.035, 0.545, 0.452], "#F0D9B8", "tissu", undefined, b, undefined, false); bx(L, [x, -0.15, 0], [0.035, 0.385, 0.42], "#F0D9B8", "tissu", undefined, k, undefined, false); }
  }
  // belle moustache blanche
  for (const s of [-1, 1]) { bx(L, [s * 0.11, 0.222, 0.44], [0.22, 0.1, 0.1], "#FBF8F0", "laine", [0, 0, s * -0.12], sq.tete, undefined, false); bx(L, [s * 0.24, 0.192, 0.425], [0.12, 0.085, 0.08], "#EEE9DE", "laine", [0, 0, s * -0.5], sq.tete, undefined, false); }
  const B = tr(sq.bassin, [0.5, 0.02, 0.2], [0.1 * Math.sin(T * 5), 0, 0.06 * Math.sin(T * 6)]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; bx(L, [0.02, -0.1 + Math.cos(a) * 0.09, Math.sin(a) * 0.09], [0.025, 0.045, 0.075], "#C8CDD2", "metal", [a, 0, 0], B, undefined, false); }
  for (let i = 0; i < 4; i++) { const K = tr(B, [0.02, -0.18, 0], [-0.45 + 0.3 * i, 0, 0.05 * i]); bx(L, [0, -0.13, 0], [0.025, 0.22, 0.045], i % 2 ? "#D8B44A" : "#B8BEC4", "metal", undefined, K, undefined, false); bx(L, [0, -0.02, 0], [0.03, 0.08, 0.09], i % 2 ? "#D8B44A" : "#B8BEC4", "metal", undefined, K, undefined, false); }
};
/** Mousse sur la tête et les épaules de Zoé (`k` = quantité). */
const mousseTete = (L: ListeO, sq: Sq, T: number, k: number): void => {
  const P: Array<[M4, V3, number]> = [[sq.tete, [0.05, 0.98, 0.02], 0.52], [sq.tete, [-0.26, 0.92, 0.12], 0.36], [sq.tete, [0.3, 0.9, -0.08], 0.38], [sq.tete, [0.02, 1.2, -0.02], 0.34], [sq.tete, [0.12, 0.9, 0.34], 0.26], [sq.tete, [-0.16, 1.08, -0.2], 0.34], [sq.torse, [0.6, 1.0, 0.05], 0.32], [sq.torse, [-0.6, 0.98, 0.1], 0.36]];
  P.forEach(([M, p, e], i) => { const q = e * k * (1 + 0.03 * Math.sin(T * 5 + i)); sp(L, p, [q, q * 0.84, q], i % 3 ? "#FFFFFF" : "#F4FAFF", "mat", undefined, M); sp(L, [p[0] + q * 0.2, p[1] + q * 0.32, p[2] + q * 0.28], [q * 0.2, q * 0.2, q * 0.2], "#FFFFFF", "lisse", undefined, M); });
};
const prenom = (L: ListeO, sq: Sq, T: number): void => {
  pq(L, [0, 0.56, 0.272], [0.82, 0.82 * RATIO_ZOE], texZoe(), { M: sq.torse, alpha: true, rug: 0.9 });
  // le pull goutte encore
  for (const [M, y, g] of [[sq.coudeG, -0.42, 0], [sq.coudeD, -0.42, 0.5], [sq.torse, -0.04, 0.27]] as Array<[M4, number, number]>) { const u = (T * 1.1 + g) % 1, q = pt(M, [0.1, y, 0.24]); if (q[1] - 5 * u * u > 0.03) sp(L, [q[0], q[1] - 5 * u * u, q[2]], [0.06, 0.1, 0.06], "#DCEEFF", "lisse"); }
};
const zoe = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number } = {}, st = ZOE): ActeurM => {
  const plus = o.plus;
  return acteur("zoe", p, ry, EZ, pose, st, face, { ...o, plus: (L, sq, T) => { if (st === ZOE_R) prenom(L, sq, T); plus?.(L, sq, T); } });
};
const papi = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { rx?: number } = {}): ActeurM => {
  const plus = o.plus;
  return acteur("papi", p, ry, 1, pose, PAPI, face, { ...o, plus: (L, sq, T) => { attributsPapi(L, sq, T); plus?.(L, sq, T); } });
};

// ------------------------------------------------------------------ Placements
/** Image 0 : papi est à plat ventre SUR la machine qui saute, bras écartés, une main sur chaque brin de la chaîne. */
export const mains0 = (e: ReturnType<typeof treizeA>): { g: V3; d: V3 } => { const M = baseTreize(e); return { g: pt(M, [1.12, 2.0, 1.1]), d: pt(M, [-1.12, 2.0, 1.1]) }; };
const papi0 = (e: ReturnType<typeof treizeA>): V3 => pt(baseTreize(e), [0.04, 1.83, 0.46]);
export const SIEGE_P: V3 = [0, 0, -2.9], HS = 0.55;
const SIEGE2_P: V3 = [0.88, 0, -3.1], SIEGE2_Z: V3 = [-0.88, 0, -3.1];
const PM: V3 = [1.34, 0, -4.76], RYM = -1.08;
export const PULL_M = (T: number, k: number): M4 => tr(null, [0, 1.66 + 0.02 * Math.sin(T * 2.2), -3.7], [0.02 + 0.04 * Math.sin(T * 2.6) * k, 0, 0.02 * Math.sin(T * 1.9)]);
/** Le panier : dans les bras du client, posé ; la machine tremble et le pousse vers papi, qui le reprend. */
const ZP = -6.02;
export function panierM(d: Donnees, T: number): M4 {
  const e = E(d), c = clientM(d, T), haut = treizeA(d, T), lv = k01(T, e.pose - 0.95, e.pose - 0.5);
  const cote = c.ry + 0.72 * lv, porteC = tr(null, [c.p[0] + Math.sin(cote) * 0.8, 1.42 + 0.86 * lv + 0.05 * Math.sin(T * 9) * (c.enMarche ? 1 : 0), c.p[2] + Math.cos(cote) * 0.8], [0, c.ry, 0]);
  const g = k01(T, e.pose + 0.35, e.prend - 0.05), tremble = fen(T, e.pose + 0.25, e.pose + 0.4, e.prend - 0.1, e.prend + 0.1);
  const pose = tr(baseTreize(haut), [mel(-0.88, 0.88, g), 2.33 + 0.05 * tremble * Math.abs(Math.sin(T * 41)), ZP - T13.z], [0, PI / 2 + 0.12 * tremble * Math.sin(T * 37), 0.05 * tremble * Math.sin(T * 33)]);
  const pa = papiClient(d, T), porteP = tr(null, [pa.p[0] + Math.sin(pa.ry) * 0.76, 1.1, pa.p[2] + Math.cos(pa.ry) * 0.76], [0, pa.ry + PI, 0]);
  const mil = (A: M4, B: M4, k: number, arc: number): M4 => {
    // on monte d'abord, on avance ensuite (et l'inverse pour redescendre)
    const a = pt(A, [0, 0, 0]), b = pt(B, [0, 0, 0]), ra = Math.atan2(A.elements[8], A.elements[10]), rb = Math.atan2(B.elements[8], B.elements[10]);
    const up = b[1] > a[1], s = lisse(borne(up ? (k - 0.35) / 0.65 : k / 0.75)), h = lisse(borne(up ? k / 0.7 : (k - 0.25) / 0.75));
    return tr(null, [mel(a[0], b[0], s), mel(a[1], b[1], h) + arc * Math.sin(PI * k), mel(a[2], b[2], s)], [0, melAngle(ra, rb, s), 0]);
  };
  if (T < e.pose) return mil(porteC, pose, borne((T - (e.pose - 0.5)) / 0.5), 0.12);
  if (T < e.leve) return pose;
  return mil(pose, porteP, borne((T - e.leve) / 0.46), 0.05);
}
/** Le client arrive, hésite face à nous, puis se tourne vers la machine et pose son panier dessus. */
function clientM(d: Donnees, T: number): ReturnType<typeof suit> {
  const e = E(d), m = suit(CLIENT(d), T, 1.02), k = k01(T, e.pose - 0.85, e.pose - 0.4);
  if (k <= 0) return m;
  const ry = melAngle(0.55, 0.85, k);
  return { ...m, ry, pose: plante(m.p, ry, 1.02, debout(T, 3)) };
}
/** Les deux petits côtés du panier : main gauche puis droite du porteur. `inverse` = le porteur d'en face. */
const anses = (M: M4, inverse = false): { g: V3; d: V3 } => { const z = inverse ? 0.24 : -0.24, a = pt(M, [0.5, 0.05, z]), b = pt(M, [-0.5, 0.05, z]); return inverse ? { g: b, d: a } : { g: a, d: b }; };
/** Papi arrive de l'autre côté de la machine et reprend le panier contre lui. */
export function papiClient(d: Donnees, T: number): { p: V3; ry: number; pose: Pose } {
  const e = E(d), m = suit(PAPI_CLIENT(d), T, 1), k = k01(T, e.leve + 0.04, e.leve + 0.5);
  if (T < e.leve) return m;
  const p: V3 = [mel(1.8, 1.98, k), 0, mel(ZP, -5.45, k)], ry = -PI / 2 + 0.85 * k;
  return { p, ry, pose: plante(p, ry, 1, debout(T, 1)) };
}
/** La clé, de la poche au visage de Zoé. */
const mainCle = (d: Donnees, T: number, repos: V3): V3 => {
  const e = E(d), a = k01(T, e.poche - 0.3, e.poche + 0.15), b = k01(T, e.cle - 0.12, e.cle + 0.32);
  const m: V3 = [mel(repos[0], POCHE[0] - 0.02, a), mel(repos[1], POCHE[1] - 0.12 * fen(T, e.poche, e.poche + 0.2, e.cle - 0.2, e.cle), a), mel(repos[2], POCHE[2], a)];
  return [mel(m[0], 4.04, b), mel(m[1], 1.74, b), mel(m[2], 3.76, b)];
};

// ------------------------------------------------------------------ Le jeu
function acteurs(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), k = H.k(d, T), [a0] = H.bornes(d, pl), u = T - a0;
  switch (pl) {
    case "saute": {
      const et = treizeA(d, T), P = papi0(et), q = saut0(T) / 0.22, f = Math.sin(T * 13);
      const p0: Pose = { ...debout(T, 1), torse: 1.92, roulis: et.roulis, tete: [0.1 * Math.sin(T * 5), -1.82 - 0.08 * q, 0.07 * Math.sin(T * 9)], jg: [1.35 + 0.25 * f, 0.3, 0.75 - 0.4 * f], jd: [1.35 - 0.25 * f, 0.3, 0.75 + 0.4 * f] };
      const pose: Pose = { ...p0, bg: [0, 1.5, -1.5], bd: [0, 1.5, -1.5] };
      const s = 0.06 * Math.max(0, sursaut(T % 0.92, 0.05)), pz: V3 = [0.8, 0, -4.48], ry = -0.6;
      const zp = flechit(pz, ry, EZ, { ...respire(debout(T, 2), T, 0, 0.7), torse: -0.1 - s, bg: [-0.5, 0.75, -1.5 + 0.08 * Math.sin(T * 14)], bd: [0.12, 0.28, -0.35 - 0.06 * Math.sin(T * 14)], tete: [-0.12 + 0.05 * Math.sin(T * 9), -0.06, 0.05 * Math.sin(T * 13)] }, 0.3 + s);
      return [papi(P, 0, pose, p_(q > 0.55 ? "grand" : "plisse", q > 0.55 ? "haut" : "colere", "force", [0, 0.1]), { posture: "assis", etat: { enLair: true, glisse: true, saisit: ["treize"] } }), zoe(pz, ry, zp, z_("grand", "haut", "o", [-0.4, -0.1]))];
    }
    case "zoeOr": {
      const p: V3 = [0.1, 0, -3.3], j = k01(T, t(d, 0, 14) - 0.12, t(d, 0, 14) + 0.12);
      const pose = flechit(p, PI, EZ, { ...respire(debout(T, 2), T, 0, 0.6), torse: 0.06 - 0.1 * (1 - k01(T, a0, a0 + 0.3)), bg: mixM([-1.25, 0.25, -1.9], [-0.9, 0.2, -1.9], j), bd: [-0.5, 0.2, -1.2], tete: [mel(0.05, -0.1, j), mel(0.06, -0.02, j) + 0.03 * Math.sin(T * 13) * (1 - j) + 0.09 * fen(T, t(d, 0, 15) - 0.05, t(d, 0, 15) + 0.1, t(d, 0, 15) + 0.16, t(d, 0, 15) + 0.36), 0.05 * j] }, 0.05);
      return [zoe(p, PI, pose, cligne(T, 1, z_("grand", "haut", j > 0.5 ? "ferme" : "o", j > 0.5 ? [0, 0] : [0.2, 0.4])))];
    }
    case "facade": {
      const p: V3 = [1.0, 0, 4.55], g = Math.sin(T * 4.2), M: V3 = [1.0 + 0.32 * g, 1.42 + 0.12 * Math.abs(g), 5.25];
      const pose = saisir(p, 0, 1, respire(debout(T, 1), T), { g: [M[0] + 0.3, M[1], M[2]], d: [M[0] - 0.3, M[1], M[2]] });
      const w = suit({ ...PASSANT(a0) }, T, 0.98, () => -0.02);
      return [papi(p, 0, { ...pose, tete: [0.1 * g, 0.2, 0] }, p_("bas", "doux", "sourire")), acteur("passant", w.p, w.ry, 0.98, { ...w.pose, bd: G.parapluie() }, { ...CLI, haut: "#3A4A7A", tenue: "manteau", coupe: "court" }, F("normal", "plat", "ferme"), { figurant: true })];
    }
    case "douze": {
      const p: V3 = [2.3, 0, -3.3], ry = -0.6, w = Math.sin(T * 8), pz: V3 = [0.5, 0, -2.5], az = -0.42, n = Math.abs(Math.sin(T * 5.4));
      const pose = saisir(p, ry, 1, respire(debout(T, 1), T), { g: [3.02, 1.95, -3.0 + 0.2 * w] });
      // Zoé compte les machines du doigt
      const zp = plante(pz, az, EZ, { ...respire(debout(T, 2), T), bg: [-0.55, 1.15 + 0.12 * n, -0.2 - 0.25 * n], bd: G.hanche(), tete: [mel(0.5, 0.05, k01(k, 0.35, 0.7)), 0.02 + 0.05 * n, 0.08] });
      return [papi(p, ry, { ...pose, bd: G.hanche(), tete: [0.0, 0.04, 0.05 * w] }, p_("joie", "doux", "sourire")), zoe(pz, az, zp, cligne(T, 1, z_("normal", "haut", "sourire", [mel(0.5, 0, k), 0])))];
    }
    case "treize": return [];
    case "client": {
      const c = clientM(d, T), M = panierM(d, T), an = anses(M), haut: Mb = [-1.35, 0.15, -1.1];
      const tient = 1 - k01(T, e.pose + 0.1, e.pose + 0.38), pa = papiClient(d, T), kp = k01(T, e.prend - 0.16, e.prend + 0.1), sur = k01(T, e.pose - 0.35, e.pose - 0.1) * (1 - k01(T, e.pose + 0.15, e.pose + 0.6)), st = k01(T, e.leve, e.leve + 0.3);
      let pc = respire(c.pose, T, 3);
      // la main droite lâche dès que le panier monte : son visage reste dégagé
      const lache = k01(T, e.pose - 0.95, e.pose - 0.6);
      if (!c.enMarche) pc = { ...pc, torse: 0.03 * sur - 0.08 * st, bg: mixM(mixM(pc.bg, [-2.55, 0.35, -0.7], lache), G.quoi(), st), bd: mixM(mixM(pc.bd, [-0.25, 0.22, -0.7], lache), G.quoi(), st) };
      if (tient > 0.01) { pc = saisir(c.p, c.ry, 1.02, pc, { g: pt(M, [0.28, 0.14, -0.35]) }, tient); if (lache < 0.99) pc = saisir(c.p, c.ry, 1.02, pc, { d: an.d }, tient * (1 - lache)); }
      // les visages restent tournés vers nous (trois quarts)
      pc = { ...pc, tete: c.enMarche ? [-0.4, 0, 0] : [mel(0.2, -0.3, k01(T, e.pose - 0.8, e.pose - 0.4)), T < e.prend - 0.4 ? 0.06 : -0.03, 0.03 * Math.sin(T * 20) * fen(T, e.pose + 0.4, e.pose + 0.5, e.prend - 0.2, e.prend)] };
      let pp = respire(pa.pose, T, 1);
      { const q = k01(T, e.prend - 0.28, e.prend - 0.08); pp = { ...pp, bg: mixM(pp.bg, haut, q), bd: mixM(pp.bd, haut, q) }; }
      if (kp > 0) pp = saisir(pa.p, pa.ry, 1, { ...pp, torse: 0.03 * fen(T, e.prend - 0.2, e.prend + 0.05, e.leve + 0.1, e.leve + 0.5) }, anses(M, true), kp);
      pp = { ...pp, tete: [mel(0.8, 0.35, k01(T, e.leve, e.leve + 0.5)), 0.06 - 0.04 * st, 0] };
      const surpris = T > e.pose + 0.4;
      return [
        acteur("client", c.p, c.ry, 1.02, pc, CLI, cligne(T, 2, F(surpris ? "grand" : "normal", surpris ? "haut" : "plat", surpris ? "o" : "sourire", [0.3, 0]))),
        papi(pa.p, pa.ry, pp, p_("normal", T < e.leve ? "inquiet" : "plat", "ferme", [-0.3, 0]), { etat: { glisse: T > e.leve } }),
      ];
    }
    case "pasSurElle": {
      const pa = papiClient(d, T), an = anses(panierM(d, T), true), v = fen(T, t(d, 2, 19), t(d, 2, 19) + 0.15, t(d, 2, 21) + 0.3, t(d, 2, 21) + 0.7);
      const pose = saisir(pa.p, pa.ry, 1, respire(pa.pose, T, 1), an);
      return [papi(pa.p, pa.ry, { ...pose, torse: 0.03 + 0.05 * v, tete: [0.12 - 0.1 * Math.sin(u * 5) * fen(u, 0.1, 0.3, 0.9, 1.2), 0.03 + 0.05 * v, 0.03] }, cligne(T, 0.4, p_("normal", v > 0.4 ? "triste" : "plat", "ferme", [0, 0])), { ouv: dit(d, T, 2, 19, 21) })];
    }
    case "zoeDoute": {
      const p: V3 = [-1.5, 0, -3.2], ry = 2.5, a = k01(T, t(d, 3, 4) - 0.1, t(d, 3, 4) + 0.25), b = k01(T, t(d, 3, 7) - 0.15, t(d, 3, 7) + 0.1);
      const pose = plante(p, ry, EZ, { ...respire(debout(T, 2), T), bg: [-0.75, -0.35, -1.75], bd: [-0.75, -0.35, -1.75], torse: 0.04, tete: [mel(-0.3, 0.32, a) - 0.1 * b, 0.05 - 0.06 * b, mel(0.02, 0.17, a) - 0.2 * b] });
      return [zoe(p, ry, pose, cligne(T, 2.1, z_(b > 0.5 ? "grand" : a > 0.5 ? "plisse" : "normal", b > 0.5 ? "haut" : "inquiet", b > 0.5 ? "pince" : "ferme", [a > 0.5 ? 0 : 0.6, 0])), { plus: (L, sq) => { for (let i = 0; i < 3; i++) bx(L, [0, 0.3 + 0.12 * i, 0.5], [0.72, 0.11, 0.42], ["#E8E2D4", "#7AA6D8", "#D8604A"][i], "tissu", [0, 0.06 * (i - 1), 0], sq.torse, undefined, false); } })];
    }
    case "soir": {
      const m = suit(PAPI_SOIR(d), T, 1), s = k01(T, t(d, 4, 7) + 0.0, t(d, 4, 8) + 0.55);
      if (s <= 0) return [papi(m.p, m.ry, { ...m.pose, tete: [0.85, 0.04, 0] }, p_("normal", "doux", "doux"))];
      const p: V3 = [mel(0.02, SIEGE_P[0], s), 0, mel(-3.72, SIEGE_P[2], s)];
      const A = assisSur(T, HS, 1, 0), pose = mixP(plante(p, PI, 1, debout(T, 1)), A, s);
      return [papi(p, PI, { ...pose, torse: (pose.torse ?? 0) + 0.35 * Math.sin(PI * s), tete: [mel(0.85, 0.6, s), 0.02 + 0.2 * Math.sin(PI * s), 0.04], pg: 0, pd: 0, jg: jambeVers(squelette(p, PI, { ...pose, torse: 0 }), "g", [-0.23, 0, -3.54]), jd: jambeVers(squelette(p, PI, { ...pose, torse: 0 }), "d", [0.23, 0, -3.54]) }, p_("normal", "doux", "doux"), { posture: s > 0.96 ? "assis" : "debout", etat: { glisse: true, saisit: ["tabouret"] } })];
    }
    case "raconte": case "epie": {
      const g = (h: number) => 0.5 + 0.5 * Math.sin(T * 2.9 + h), v = pl === "raconte";
      const A = assisSur(T, HS, 1, 0, { bg: [-0.95 - 0.45 * g(0), 0.35 + 0.25 * g(1), -1.25 + 0.4 * g(2)], bd: [-0.9 - 0.5 * g(2.4), 0.3 + 0.3 * g(3), -1.3 + 0.5 * g(4)] });
      const r = [papi(SIEGE_P, PI, { ...A, torse: 0.1 + 0.03 * Math.sin(T * 1.8), tete: [0.12 * Math.sin(T * 1.7), 0.1 + 0.06 * Math.sin(T * 2.6), 0.07 * Math.sin(T * 1.3)] }, cligne(T, 0.8, p_(Math.sin(T * 1.6) > 0.35 ? "joie" : "normal", "doux", "sourire", [0, 0.2])), { posture: "assis", ouv: v ? ([1, 0, 1, 2, 0, 0, 1, 0] as const)[Math.floor(T * 6) % 8] : 0, etat: { saisit: ["tabouret"] } })];
      if (v) return r;
      const pz: V3 = [3.42, 0, 2.92], ry = -2.86, h = 0.42 * (1 - k01(T, a0 - 0.1, a0 + 0.45)) + 0.36 * k01(T, t(d, 4, 19) + 0.25, t(d, 4, 19) + 0.75);
      let pose = flechit(pz, ry, EZ, { ...respire(debout(T, 2), T, 0, 0.3), torse: 0.1 }, 0.05 + h);
      pose = saisir(pz, ry, EZ, pose, { g: [3.02, 1.86, 2.36], d: [3.78, 1.86, 2.36] });
      r.push(zoe(pz, ry, { ...pose, tete: [0.22 * Math.sin(T * 1.4), -0.06 - 0.5 * h, 0.06 * Math.sin(T * 2.2)] }, cligne(T, 1.4, z_("grand", "inquiet", "pince", [0.2 * Math.sin(T * 3), 0])), { etat: { saisit: ["machine"] } }));
      return r;
    }
    case "veste": {
      const m = suit(ZOE_VESTE(d), T, EZ, undefined, { amp: 0.6 }), aL = k01(T, m.enMarche ? 1e9 : e.poche - 0.45, e.poche - 0.05);
      const rep = pt(mainDe(squelette(m.p, m.ry, m.pose, EZ), "d"), [0, 0, 0]), guet = 1 - k01(T, e.poche - 0.35, e.poche - 0.1), but = mainCle(d, T, rep);
      const pris = k01(T, e.cle - 0.12, e.cle + 0.32), vk: V3 = [but[0], but[1] + 0.15, but[2]];
      let pose: Pose = respire(m.pose, T, 1, 0.4);
      if (T > e.poche - 0.3) pose = saisir(m.p, m.ry, EZ, { ...pose, torse: 0.1 }, { d: but }, 1);
      const tz = pris > 0.5 ? regarde(m.p, m.ry, EZ, vk, 0.9) : regarde(m.p, m.ry, EZ, [POCHE[0], 1.7, POCHE[2]], 1);
      const loin = regarde(m.p, m.ry, EZ, [3.3, 2.0, 6.4], 1);
      return [zoe(m.p, m.ry, { ...pose, bg: mixM(pose.bg, [-0.7, 0.1, -1.6], aL), tete: [mel(tz[0], loin[0] * (0.95 + 0.12 * Math.sin(T * 3.4)), guet), mel(tz[1], loin[1], guet), 0] }, z_(pris > 0.6 ? "grand" : guet > 0.5 ? "plisse" : "normal", pris > 0.6 ? "haut" : "inquiet", pris > 0.6 ? "sourire" : "pince", [guet > 0.5 ? -0.4 : 0, 0]), {
        etat: { saisit: ["~veste"] },
        plus: (L, sq) => { if (T > e.cle - 0.1) { const h = pt(mainDe(sq, "d"), [0, -0.05, 0]), q = k01(T, e.cle - 0.05, e.cle + 0.25); cle(L, tr(null, [h[0], h[1] + mel(0.1, 0.42, q), h[2] + 0.04], [PI, 0.35 * Math.sin(T * 4), 0.1]), 0, 1); } },
      })];
    }
    case "clic": {
      const p: V3 = [1.0, 0, -4.62], ry = PI + 0.35, [, , K] = croix(treizeA(d, T), 0.05), m = pt(K, [0.05, -0.02, 0.44]);
      const pose = saisir(p, ry, EZ, { ...debout(T, 2), torse: 0.06, tete: [0.1, 0.25, 0] }, { d: m, g: pt(K, [0.34, 0.3, 0.12]) });
      return [zoe(p, ry, pose, z_("grand", "inquiet", "pince"), { etat: { saisit: ["treize"] } })];
    }
    case "tire": {
      const h = poignee(treizeA(d, T)), tau = vecu(d, T);
      if (tau < 0) {
        const p: V3 = [1.0, 0, -4.86], ry = -2.82, q = k01(T, e.tire - 0.12, e.boum - 0.06), arme = k01(T, a0, e.tire - 0.1) * (1 - q);
        const pose = saisir(p, ry, EZ, plante(p, ry, EZ, { ...respire(debout(T, 2), T), y: -0.08 * q, torse: 0.12 * arme - 0.26 * q, tete: [0.95, 0.06 - 0.05 * q, 0.06] }), { g: [h[0] + 0.02, h[1] - 0.12, h[2] + 0.03], d: [h[0] + 0.02, h[1] + 0.14, h[2] + 0.03] });
        return [zoe(p, ry, pose, z_(q > 0.3 ? "plisse" : "grand", q > 0.3 ? "colere" : "inquiet", q > 0.3 ? "force" : "pince"), { etat: { saisit: ["treize", "hublot"] } })];
      }
      return [zoeProjetee(d, T)];
    }
    case "vague": return [zoeProjetee(d, T)];
    case "accourt": case "regard": case "silence": {
      const m = suit(PAPI_COURT(d), T, 1, undefined, { amp: 1.25 }), fr = fen(T, e.arret - 0.22, e.arret - 0.02, e.arret + 0.1, e.arret + 0.5);
      const lv = k01(T, e.leveYeux - 0.1, e.leveYeux + 0.35), tz = centreZoe();
      const vZ = regarde(m.p, m.ry, 1, tz, 0.95), vM = regarde(m.p, m.ry, 1, [0.1, 1.35, FACE], 1);
      let pose = respire(m.pose, T, 0, T > e.arret ? 0.75 * Math.exp(-(T - e.arret) / 2.5) : 0);
      if (T > e.arret - 0.25) pose = { ...pose, torse: (pose.torse ?? 0) + 0.3 * fr, bg: mixM(pose.bg, [-0.7, 0.35, -1.1], fr), bd: mixM(pose.bd, [-0.4, 0.65, -0.8], fr), tete: [mel(vZ[0], vM[0], lv) * k01(T, e.arret - 0.1, e.arret + 0.25), mel(vZ[1], vM[1] - 0.04, lv) * k01(T, e.arret - 0.1, e.arret + 0.25), 0.03] };
      const sou = T > e.arret + 0.9 ? k01(T, e.leveYeux + 0.5, e.leveYeux + 1.2) : 0;
      const f = lv > 0.5 ? p_(sou > 0.5 ? "normal" : "grand", sou > 0.5 ? "triste" : "haut", sou > 0.5 ? "ferme" : "o", [0, 0.1]) : p_("grand", T < e.arret ? "haut" : "inquiet", T < e.arret ? "o" : "ferme", [0, 0]);
      const pz: Pose = { ...SOL(T), tete: pl === "accourt" ? [0.4 - 0.9 * k01(T, e.arret - 0.7, e.arret - 0.3), -0.05, 0.05] : [-0.7, -0.12, 0.08], torse: -0.12 + 0.02 * Math.sin(T * 6) };
      return [papi(m.p, m.ry, pose, cligne(T, 0.6, f), { etat: { glisse: fr > 0.05 } }), zoe([BANC0[0], 0, BANC0[2]], PI, pz, z_("grand", "inquiet", pl === "accourt" ? "pince" : "triste", [-0.3, 0.2]), { posture: "assis", plus: (L, sq) => mousseTete(L, sq, T, 1) })];
    }
    case "mamie": case "bouton": case "larmes": {
      const c = e.caresse, gl = pl === "bouton" ? 0.05 * Math.sin((T - c) * 3.1) : 0;
      const but: V3 = pl === "bouton" ? [mel(0.72, 0.97, k01(T, a0 + 0.12, a0 + 0.62)) + gl, mel(2.03, 1.86, k01(T, a0 + 0.12, a0 + 0.62)) + 0.6 * gl, -5.37] : [0.82, 1.98, -5.36];
      const dep = pl === "larmes" ? k01(T, t(d, 8, 22) - 0.1, t(d, 8, 22) + 0.4) : 0;
      let pose = plante(PM, RYM, 1, { ...respire(debout(T, 1), T, 0, 0.12), torse: 0.05 + 0.03 * dep });
      pose = saisir(PM, RYM, 1, pose, { d: but });
      const leve = pl === "mamie" ? k01(T, t(d, 8, 6) - 0.2, t(d, 8, 6) + 0.4) : 0;
      const tete: [number, number, number] = pl === "mamie" ? [mel(0.42, 0.2, leve), mel(0.06, -0.02, leve), mel(0.05, 0.1, leve)] : pl === "larmes" ? [mel(-0.05, 0.28, k01(T, a0 + 0.3, a0 + 0.8)), 0.16 + 0.16 * dep, 0.06] : [-0.5, 0.2, 0];
      const f = pl === "mamie" ? p_("normal", "triste", leve > 0.5 ? "doux" : "ferme", [leve > 0.5 ? -0.3 : 0, leve > 0.5 ? -0.4 : 0], 1) : p_(dep > 0.6 ? "ferme" : "bas", "triste", "triste", [-0.2, 0.3], dep > 0.3 ? 2 : 1);
      const bou = pl === "mamie" ? dit(d, T, 8, 0, 11) : pl === "larmes" ? dit(d, T, 8, 19, 22) : dit(d, T, 8, 12, 18);
      const r = [papi(PM, RYM, { ...pose, tete }, cligne(T, 1.2, f), { ouv: bou, etat: { saisit: ["treize"] } })];
      if (pl === "larmes") r.push(zoe([0.1, 0, 0.9], PI, plante([0.1, 0, 0.9], PI, EZ, debout(T, 2)), z_("grand", "triste", "ferme")));
      return r;
    }
    case "honte": {
      const p: V3 = [-0.3, 0, -4.2], ry = 0.28, h = poignee(treizeA(d, T)), g = k01(T, e.porteM - 0.45, e.porteM + 0.05), v = k01(T, t(d, 9, 4) + 0.1, t(d, 9, 5) + 0.15);
      const pose0: Pose = plante(p, ry, EZ, { ...respire(debout(T, 2), T, 0, 0.35), torse: 0.07 - 0.03 * v, bg: mixM([-0.5, -0.3, -1.7], [-0.3, 0.1, -0.6], v), bd: [-0.5, -0.3, -1.7] });
      const pose = saisir(p, ry, EZ, pose0, { d: h }, g);
      return [zoe(p, ry, { ...pose, tete: [mel(0.06, 0.1, v) - 0.35 * g * (1 - k01(T, e.porteM + 0.15, e.porteM + 0.45)), mel(0.24 + 0.03 * Math.sin(T * 3), 0.03, v), 0.09 * (1 - v)] }, cligne(T, 0.3, z_(v > 0.5 ? "normal" : "bas", "triste", "triste", [0, v > 0.5 ? 0 : 0.3], ["joues", "taches"], 2)), { etat: { saisit: ["hublot", "treize"] }, plus: (L, sq) => mousseTete(L, sq, T, 0.5) })];
    }
    case "fond": {
      const p: V3 = [0.12, 0, -4.34], b = k01(T, a0 - 0.2, a0 + 0.55), v = k01(T, e.rouge - 0.1, e.rouge + 0.15);
      const h = poignee(treizeA(d, T)), pose = flechit(p, PI, EZ, { ...respire(debout(T, 2), T), torse: 0.3 + 0.32 * b, tete: [0.06, -0.26 * b - 0.05 * v, 0.05 - 0.1 * v] }, 0.1 + 0.16 * b);
      return [zoe(p, PI, saisir(p, PI, EZ, pose, { g: h, d: [0.75, 1.05, -5.52] }), z_(v > 0.5 ? "grand" : "plisse", v > 0.5 ? "haut" : "inquiet", v > 0.5 ? "o" : "ferme", [0, 0.6]), { etat: { saisit: ["hublot", "treize"] }, plus: (L, sq) => mousseTete(L, sq, T, 0.4) })];
    }
    case "pull": case "trou": {
      const p: V3 = [0, 0, -4.2], M = PULL_M(T, 1), tr_ = pl === "trou";
      let pose = plante(p, 0, EZ, { ...respire(debout(T, 2), T), torse: 0.03 });
      const monte = pl === "pull" ? 0.5 * (1 - k01(T, a0, a0 + 0.55)) : 0;
      pose = saisir(p, 0, EZ, pose, { g: pt(M, [0.56, -0.04 - monte, -0.06]), d: pt(M, [-0.56, -0.04 - monte, -0.06]) });
      const v = pl === "pull" ? z_(T > t(d, 10, 2) ? "grand" : "normal", "haut", T > t(d, 10, 2) ? "o" : "ferme", [0, 0.8]) : z_(k > 0.55 ? "grand" : "bas", k > 0.55 ? "triste" : "haut", k > 0.55 ? "doux" : "o", [k > 0.55 ? -0.7 : 0, k > 0.55 ? 0 : 0.7], ["joues", "taches"], k > 0.4 ? 1 : 0);
      const pp: V3 = [1.34, 0, -4.72], app = k01(T, t(d, 10, 7), t(d, 10, 10));
      const q = plante(pp, -1.05, 1, { ...respire(debout(T, 1), T, 0, 0.3), torse: 0.06 + 0.06 * app, bg: G.bouche(), tete: regarde(pp, -1.05, 1, [0.2, 1.3, -3.7], 0.9) });
      return [zoe(p, 0, { ...pose, tete: [tr_ ? mel(0, -0.38, k01(T, a0 + 1.2, a0 + 1.6)) : 0, tr_ ? mel(0.26, 0.02, k01(T, a0 + 1.1, a0 + 1.5)) : 0.22, 0.04 * Math.sin(T * 2)] }, cligne(T, 2, v), { etat: { saisit: ["pull"] } }), papi(pp, -1.05, q, p_("grand", "triste", "o", [0, 0.2], 1))];
    }
    case "immense": {
      const pz: V3 = [-1.28, 0, -4.98], ry = 0.6, pp: V3 = [0.42, 0, -4.45], o = k01(T, e.immense - 0.1, e.immense + 0.35), av = fen(T, e.immense - 0.5, e.immense - 0.2, e.immense - 0.1, e.immense + 0.1);
      const tri = Math.sin(T * 11) * (1 - k01(T, t(d, 11, 3) - 0.2, t(d, 11, 3))), lar = k01(T, t(d, 11, 3) - 0.15, t(d, 11, 4) + 0.2);
      const aT: [Mb, Mb] = [[-0.95 + 0.12 * tri, -0.12, -1.35 + 0.15 * tri], [-0.95 - 0.12 * tri, -0.12, -1.35 - 0.15 * tri]], aL: Mb = [-1.05, 0.62, -0.6], aI: Mb = [-0.3 + 0.06 * Math.sin(T * 9), 2.5, -0.1];
      const bg = mixM(mixM(aT[0], aL, lar), aI, o), bd = mixM(mixM(aT[1], aL, lar), [-0.2 + 0.06 * Math.sin(T * 9), 2.75, -0.05], o);
      const pose = flechit(pp, -0.06, 1, { ...respire(debout(T, 1), T), bg, bd, torse: 0.04 + 0.12 * av - 0.14 * o, tete: [mel(-0.35, -0.12, o), -0.02 - 0.12 * o, 0.05 * Math.sin(T * 2.4)] }, 0.12 * av);
      const cz = centreTete(pp, 0, pose), poz = plante(pz, ry, EZ, { ...respire(debout(T, 2), T), bg: [-0.95, -0.3, -1.55], bd: [-0.95, -0.3, -1.55], tete: regarde(pz, ry, EZ, cz, 0.45) });
      return [papi(pp, -0.06, pose, cligne(T, 0.9, p_(o > 0.5 ? "grand" : lar > 0.5 ? "joie" : "normal", o > 0.5 ? "haut" : "doux", o > 0.5 ? "rire" : "sourire", [-0.2, 0], 1)), { ouv: dit(d, T, 11, 0, 13) }), zoe(pz, ry, poz, z_("grand", "doux", "doux", [0, 0], ["joues", "taches"], 1), { plus: (L, sq) => pull(L, tr(sq.torse, [0, 0.82, 0.5], [0.05, 0, 0]), 0.55, T * 0.4, 0.9) })];
    }
    case "ombre": {
      const pp: V3 = [-1.9, 0, -1.55], r = k01(T, t(d, 11, 17) - 0.2, t(d, 11, 17) + 0.25), g = k01(T, t(d, 11, 20) - 0.15, t(d, 11, 20) + 0.4);
      const ry = mel(1.05, 1.25, r), pose = plante(pp, ry, 1, { ...respire(debout(T, 1), T), torse: 0.04, bg: mixM([-0.3, 0.1, -0.6], [-1.1, 0.25, -0.5], r * (1 - g)), bd: mixM([-0.3, 0.1, -0.6], [-1.75, 0.2, -0.35], g), tete: [mel(-1.0, 0.35, r), mel(-0.16, 0.06, r), 0.05] });
      return [papi(pp, ry, pose, cligne(T, 0.2, p_(r > 0.5 ? "joie" : "normal", r > 0.5 ? "doux" : "triste", "sourire", [r > 0.5 ? 0.2 : -0.6, r > 0.5 ? 0.1 : -0.4], 1)), { ouv: dit(d, T, 11, 14, 20) })];
    }
    case "enfile": {
      const p: V3 = [-0.42, 0, -3.9], a = k01(T, e.manches - 0.1, e.manches + 0.35), b = k01(T, e.bouche - 0.1, e.bouche + 0.3), h = k01(T, t(d, 12, 3) - 0.05, t(d, 12, 3) + 0.35);
      const pose = plante(p, 0.18, EZ, { ...respire(debout(T, 2), T), bg: mixM([-0.2, 0.2, -0.3], [-1.12, 0.32, -0.62 + 0.1 * Math.sin(T * 5)], a), bd: mixM([-0.2, 0.2, -0.3], [-1.0, 0.4, -0.55 - 0.1 * Math.sin(T * 5)], a), torse: 0.04, tete: [mel(0.4 * Math.sin(u * 3), 0.55, h), mel(0.32, -0.06, h), 0.05] });
      const pp: V3 = [1.02, 0, -4.3];
      const q = plante(pp, -1.0, 1, { ...respire(debout(T, 1), T, 0, 0.35), torse: 0.03, bg: mixM([-0.5, 0.1, -0.8], G.bouche(), b), bd: mixM([-0.4, 0.1, -0.7], [-0.75, -0.3, -1.6], b), tete: regarde(pp, -1.0, 1, [-0.42, 1.7, -3.9], 0.85) });
      return [zoe(p, 0.18, pose, cligne(T, 1, z_(h > 0.5 ? "joie" : "grand", h > 0.5 ? "doux" : "haut", h > 0.5 ? "sourire" : "o", [0, h > 0.5 ? 0 : 0.7])), {}, ZOE_R), papi(pp, -1.0, q, p_("grand", "triste", b > 0.5 ? "ferme" : "o", [0, 0.1], 2))];
    }
    case "calin": {
      const s = k01(T, a0 - 0.15, a0 + 0.5), pz: V3 = [mel(-0.62, -0.3, s), 0, -3.56], pp: V3 = [mel(0.7, 0.36, s), 0, -4.24], b = 0.05 * Math.sin(T * 2.4);
      const poz = plante(pz, 1.85, EZ, { ...respire(debout(T, 2), T), torse: 0.04, bg: mixM(G.tend(0.1), [-1.42, -0.32, -0.75], s), bd: mixM(G.tend(0.1), [-1.3, -0.35, -0.85], s), roulis: b, tete: [-1.0 * s, 0.06, -0.2 * s] });
      const pop = plante(pp, -1.2, 1, { ...respire(debout(T, 1), T, 0, 0.3), torse: 0.03, bg: mixM(G.tend(0.2), [-1.05, -0.02, -0.7], s), bd: mixM(G.tend(0.2), [-1.12, -0.3, -0.95], s), roulis: b, tete: [0.3 * s, 0.2 * s, 0.12 * s] });
      return [zoe(pz, 1.85, poz, z_(s > 0.5 ? "joie" : "grand", "doux", "sourire", [0, 0], ["joues", "taches"], 1), { etat: { touche: ["papi"] } }, ZOE_R), papi(pp, -1.2, pop, p_("ferme", "triste", "sourire", [0, 0], 2), { etat: { touche: ["zoe"] } })];
    }
    case "trophee": case "ensemble": {
      const v = k01(T, t(d, 13, 21) - 0.35, t(d, 13, 21) + 0.1), g = (h: number) => 0.5 + 0.5 * Math.sin(T * 3.1 + h), rz = Math.max(0, Math.sin(T * 1.3)) * (1 - v);
      const A = assisSur(T, HS, 1, 0, { bg: mixM([-0.65 - 0.4 * g(0), 0.1 + 0.15 * g(1), -0.95 + 0.3 * g(2)], [-0.6, 0.1, -0.9], v), bd: mixM([-0.9 - 0.45 * g(2.4), 0.3 + 0.3 * g(3), -1.2 + 0.4 * g(4)], [-0.6, 0.1, -0.9], v) });
      const B = assisSur(T, HS - 0.08, EZ, 2, { bg: mixM([-0.62, 0.1, -0.95], [-1.05 - 0.5 * g(1), 0.35 + 0.3 * g(0), -1.1 + 0.4 * g(3)], v), bd: mixM([-0.62, 0.1, -0.95], [-1.15 - 0.5 * g(3), 0.3 + 0.3 * g(2), -1.0 + 0.4 * g(5)], v) });
      if (pl === "trophee") return [];
      return [
        papi(SIEGE2_P, PI - 0.18, { ...A, torse: 0.08 - 0.04 * v, tete: [mel(-0.35 + 0.12 * Math.sin(T * 1.2), 0.72, v), 0.04, 0.06 * Math.sin(T * 1.5)] }, cligne(T, 0.5, p_(v > 0.5 || g(1) > 0.7 ? "joie" : "normal", "doux", "sourire", [0, 0])), { posture: "assis", ouv: v < 0.3 ? ([1, 0, 1, 2, 0, 0, 1, 0] as const)[Math.floor(T * 6) % 8] : 0, etat: { saisit: ["tabouret"] } }),
        zoe(SIEGE2_Z, PI + 0.18, { ...B, torse: 0.05 - 0.05 * rz, tete: [mel(-0.62, -0.05, v), mel(0.0, 0.02, v) - 0.08 * rz, 0.05 * Math.sin(T * 2)] }, cligne(T, 1.6, z_(rz > 0.4 || v > 0.6 ? "joie" : "normal", "doux", rz > 0.5 ? "rire" : "sourire", [0, 0])), { posture: "assis", etat: { saisit: ["tabouret"] } }, ZOE_R),
      ];
    }
    case "fin": {
      const p: V3 = [-0.5, 0, -3.1], c = k01(T, e.camera - 0.15, e.camera + 0.35), q = fen(T, t(d, 14, 7) - 0.1, t(d, 14, 7) + 0.15, t(d, 14, 10) + 0.5, t(d, 14, 10) + 1.1), ry = mel(1.1, 0.12, c);
      const pose = plante(p, ry, EZ, { ...respire(debout(T, 2), T), bg: mixM([-0.35, 0.1, -0.6], [-0.95, -0.42, -1.72], c), bd: mixM([-0.35, 0.1, -0.6], [-0.95, -0.42, -1.72], c), torse: 0.03 + 0.04 * q, tete: [mel(0.75, 0.02, c), mel(0.1, 0.0, c) + 0.03 * q, 0.12 * q] });
      const vis = z_("normal", q > 0.4 ? "haut" : "doux", "doux", [c > 0.5 ? 0 : 0.5, 0]);
      return [zoe(p, ry, pose, c > 0.5 ? vis : cligne(T, 2.4, vis), {}, ZOE_R)];
    }
  }
}
/** Assise par terre dans la mousse, jambes devant, mains au sol. */
const SOL = (T: number): Pose => ({ y: 0.25 - 0.95, torse: -0.16, jg: [-1.5, 0.2, 0.12], jd: [-1.46, 0.24, 0.3], pg: -0.9, pd: -0.7, bg: [0.42 + 0.02 * Math.sin(T * 4), 0.42, -0.25], bd: [0.4, 0.44, -0.22], tete: [0, 0, 0] });
const centreZoe = (): V3 => [BANC0[0], 1.05, BANC0[2]];
function zoeProjetee(d: Donnees, T: number): ActeurM {
  const tau = vecu(d, T), q = projetee(tau), vol: Pose = { y: -0.16, torse: -0.12, jg: [-1.15 + 0.2 * Math.sin(tau * 9), 0.22, 0.5], jd: [-0.75 - 0.2 * Math.sin(tau * 9), 0.2, 0.75], bg: [-1.75 + 0.2 * Math.sin(tau * 11), 0.3, -1.35], bd: [-2.1, 0.55, -0.5], tete: [0, 0.12, 0.08] };
  const depart: Pose = { ...debout(T, 2), torse: -0.3, bg: [-1.5, 0.1, -0.6], bd: [-1.5, 0.1, -0.6] };
  const s = SOL(T), fin = k01(tau, 0.75, 1.6), sol: Pose = { ...s, torse: mel(-0.34, -0.12, fin), bg: mixM([-1.6, 0.5, -0.9], s.bg, fin), bd: mixM([-1.9, 0.6, -0.6], s.bd, fin), tete: [0, 0.12 * (1 - fin), 0.06] };
  const pose = mixP(mixP(depart, vol, k01(tau, 0, 0.14)), sol, q.k);
  const choc2 = Math.exp(-Math.max(0, tau - 1.72) / 0.12) * (tau > 1.72 ? 1 : 0);
  return zoe(q.p, PI + 0.12 * Math.sin(tau * 3) * (1 - fin), { ...pose, pg: s.pg, pd: s.pd, torse: (pose.torse ?? 0) + 0.2 * choc2 }, z_(tau < 0.3 ? "ferme" : "grand", "haut", tau < 0.2 ? "force" : "o", [0, 0]), { ouv: 0, posture: "assis", etat: { enLair: true, glisse: true, saisit: ["treize", "hublot"] }, plus: (L, sq) => mousseTete(L, sq, T, k01(tau, 0.4, 1.4)) });
}
const PASSANT = (a0: number) => trajet([[-4.6, 8.7], [2.5, 8.9]], a0 - 0.6, 2.1);

// ------------------------------------------------------------------ Objets qui bougent
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = treizeA(d, T), ev = E(d);
  treize(L, e);
  const c = etatChaine(d, T), M = baseTreize(e);
  if (c === "tendue") {
    // quatre brins se rejoignent au cadenas, devant le hublot ; papi serre les deux du haut
    const w = (p: V3) => pt(M, p), z = T13.D / 2 + 0.14, vib = 0.025 * Math.sin(T * 60), K = w([0.02 + vib * 0.5, 1.5 + vib, z + 0.2]);
    for (const s of [-1, 1]) {
      chaine(L, [w([s * 1.12, 1.98, -0.75]), w([s * 1.13, 2.0, z]), w([s * 1.12, 2.0, 1.1]), w([s * 1.0, 1.74, z + 0.1]), K]);
      chaine(L, [w([s * 1.12, 0.56, -0.75]), w([s * 1.12, 0.58, z]), w([s * 0.98, 0.6, z + 0.02]), K]);
    }
    cadenas(L, tr(M, [0.02, 1.28 + vib, z + 0.3], [0, 0, 0.22 * Math.sin(T * 21)], 1.45));
  } else if (c === "croix") {
    const clic = pl === "clic", o = clic ? k01(T, ev.clic, ev.clic + 0.07) : 0, chute = clic ? k01(T, ev.clic + 0.06, ev.clic + 0.55) : 0;
    const [A, B, K] = croix(e, 0.05 + 0.45 * chute);
    chaine(L, A); chaine(L, B);
    cadenas(L, tr(K, [0, -0.35 * chute * chute, 0.03 * chute], [0, 0, 0.05 * Math.sin(T * 3) + 0.5 * chute]), o, clic ? mel(0, PI / 2, k01(T, ev.clic - 0.16, ev.clic)) : undefined);
    if (clic) cle(L, tr(K, [0, -0.02 - 0.35 * chute * chute, 0.09], [PI / 2, 0, 0]), mel(0, PI / 2, k01(T, ev.clic - 0.16, ev.clic)), 1);
  } else if (c === "tas") {
    const s = inonde(d, T) ? [1.62, 0, -4.9] as V3 : [-0.55, 0, -4.8] as V3;
    if (pl !== "mamie" && pl !== "bouton" && pl !== "larmes" && pl !== "enfile" && pl !== "calin") { chaine(L, tas(s)); cadenas(L, tr(null, [s[0] + 0.5, 0.16, s[2] + 0.45], [-1.2, 0.4, 0.3]), 1); }
  } else {
    // trophée : deux festons au mur, le cadenas et la clé au milieu
    const [x, y, z] = TROPHEE;
    bx(L, [x, y, z - 0.01], [1.9, 1.5, 0.07], "#8A5A34", "bois", undefined, null, undefined, false); bx(L, [x, y, z + 0.03], [1.7, 1.3, 0.05], "#C89A60", "bois", undefined, null, undefined, false);
    for (const s of [-1, 1]) cy(L, [x + s * 0.72, y + 0.45, z + 0.12], [0.1, 0.2, 0.1], "#D8B44A", "metal", [PI / 2, 0, 0], null, undefined, false);
    chaine(L, pend([x - 0.72, y + 0.42, z + 0.16], [x + 0.72, y + 0.42, z + 0.16], 0.36, 12)); chaine(L, pend([x - 0.72, y + 0.42, z + 0.2], [x + 0.72, y + 0.42, z + 0.2], 0.72, 14));
    cadenas(L, tr(null, [x, y - 0.42, z + 0.22], [0, 0, 0.08 * Math.sin(T * 1.6)], 1.15), 1, 0.7);
    cle(L, tr(null, [x, y - 0.44, z + 0.32], [PI / 2 + 0.5, 0, 0.08 * Math.sin(T * 1.6)], 1.15), 0.7);
  }
  if (pl === "client" || pl === "pasSurElle") panier(L, panierM(d, T));
  if (pl === "soir" || pl === "raconte" || pl === "epie") tabouret(L, SIEGE_P, HS);
  if (pl === "ensemble") { tabouret(L, SIEGE2_P, HS); tabouret(L, SIEGE2_Z, HS - 0.08, "#B07A44"); }
  if (ou !== "dehors") {
    veste(L, T, fen(T, ev.poche - 0.1, ev.poche + 0.2, ev.cle, ev.cle + 0.3) * (1 + 0.4 * Math.sin(T * 14)));
    lanieres(L, T, fen(T, ev.rideau - 0.12, ev.rideau + 0.08, ev.rideau + 0.35, ev.rideau + 1.6));
  }
  if (pl === "pull" || pl === "trou") pull(L, tr(PULL_M(T, 1), [0, -0.5 * (pl === "pull" ? 1 - k01(T, H.bornes(d, "pull")[0], H.bornes(d, "pull")[0] + 0.55) : 0), 0]), pl === "pull" ? 0.08 + 0.92 * k01(T, ev.deplie, ev.deplie + 0.75) : 1, T);
  return L;
}

// ------------------------------------------------------------------ Effets
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = treizeA(d, T), ev = E(d);
  // pluie sur la rue, vue de partout par la vitrine
  if (pl === "facade") { pluie(L, T, { c: [0, 4, 10.6], s: [13, 9, 7.4] }, 420, "#CFE0F4", 0.12, 15); ronds(L, T); }
  else pluie(L, T, { c: [0.4, 3.2, 8.6], s: [9, 7, 2.6] }, 130, "#BCD0EA", 0.12, 14);
  const jour = pl === "douze" || pl === "treize" || pl === "client" || pl === "pasSurElle" || pl === "zoeDoute" || pl === "facade" ? 1 : pl === "trophee" ? 0.55 : pl === "saute" || pl === "zoeOr" ? 0.4 : 0;
  if (ou !== "dehors") neons(L, T, jour);
  else neons(L, T, 1);
  if (pl === "zoeOr") {
    // la chaîne tendue, floue, au premier plan ; quelques flocons de mousse qui passent
    const v = 0.012 * Math.sin(T * 50);
    chaine(L, [devant(cam, -1.25, -0.42 + v, 1.0), devant(cam, 1.25, -0.98 - v, 0.95)]); chaine(L, [devant(cam, 0.72, 1.12, 1.15), devant(cam, 1.2, 0.05 + v, 1.05)]);
    for (let i = 0; i < 26; i++) { const u = (i / 26 + T * 0.55) % 1, q = 0.04 + 0.07 * ((i * 7) % 5) / 5; sp(L, devant(cam, -1.3 + 2.6 * ((i * 0.618) % 1) + 0.2 * Math.sin(T * 2 + i), -1.1 + 2.4 * u, 1.3 + 0.9 * ((i * 0.37) % 1)), [q, q, q], "#FFF4DC", "mat"); }
  }
  if (pl === "saute") {
    // la lumière sort en faisceaux par le joint
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.25 * Math.sin(T * 1.6 + i), o = pt(baseTreize(e), [Math.cos(a) * 0.6, HUB[1] + Math.sin(a) * 0.6, 0.95]); rai(L, o, [o[0] + Math.cos(a) * 2.6, o[1] + Math.sin(a) * 2.6, o[2] + 0.9], 0.42, cam.pos, 0.5 + 0.2 * Math.sin(T * 17 + i * 2)); }
    giclee(L, T, e); bulles(L, T, [0, 2.0, -4.6], [4.4, 3.4, 2.2], 26, 0.16, 0.6); vapeur(L, [0.3, 2.4, -5.6], T, cam.pos, { n: 5, h: 1.8, r: 0.6, force: 0.12, vite: 0.8 }); }
  else if (T < ev.boum && pl !== "zoeOr") suinte(L, T, e);
  if (pl === "facade") { const w = suit(PASSANT(H.bornes(d, "facade")[0]), T, 0.98, () => -0.02), m = pt(mainDe(squelette(w.p, w.ry, { ...w.pose, bd: G.parapluie() }, 0.98), "d"), [0, 0, 0]); parapluie(L, m, "#D8503E", T); }
  if (pl === "veste" && T > ev.cle - 0.05) { const s = fen(T, ev.cle, ev.cle + 0.3, ev.cle + 0.9, ev.cle + 1.2); pq(L, [4.04, 2.0, 3.74], [0.8, 0.8], texHaloDe("255,214,110"), { alpha: true, additif: true, brut: 0.7, opac: Math.round(0.5 * s * 10) / 10, r: [0, Math.atan2(cam.pos[0] - 4.04, cam.pos[2] - 3.74), 0] }); }
  if (pl === "clic") { const s = Math.exp(-Math.max(0, T - ev.clic) / 0.1) * (T >= ev.clic ? 1 : 0); for (let i = 0; i < 12; i++) { const a = i * 0.53 + 0.2, r = 0.12 + (T - ev.clic) * 2.4; if (s > 0.05) bx(L, [0.06 + Math.cos(a) * r, 1.1 + Math.sin(a) * r, -5.05], [0.14 * s, 0.018, 0.018], "#FFE9A0", "lum", [0, 0, a], null, 1.8, false); } }
  // l'explosion
  if (T >= ev.boum && (pl === "tire" || pl === "vague")) {
    explosion(L, d, T, cam, pl === "tire" ? 0.7 : 1.35, pl === "vague" ? pt(acteurs(d, T)[0].sq.tete, [0, 0.42, 0]) : undefined);
    if (pl === "tire") mur2mousse(L, cam, (T - ev.boum - 0.28) / 0.55);
  }
  if (ou === "inonde") {
    const r = borne(1 - (T - ev.boum - 3) / 34);
    if (pl !== "vague") restes(L, T, 0.3 + 0.7 * r);
    // reflets : la machine, les gens et le linge dans l'eau
    const S = mobile(d, T, ou), R = liste();
    for (const a of acteurs(d, T)) personnage(S, a, T);
    miroir(R, S);
    for (const k of ["b", "c", "s"] as const) for (const x of R[k]) L[k].push(x);
    for (const x of R.p) L.p.push(x);
    // dernières gouttes
    if (T > ev.rideau) {
      const h = pt(M_(e), [0.62, 0.5, FACE - T13.z + 0.05]);
      goutte(L, T, [h[0], h[1], h[2] + 0.12], 1.25, 0); goutte(L, T, [-0.35, 0.52, FACE + 0.14], 1.9, 0.4); goutte(L, T, [poignee(e)[0], 0.52, poignee(e)[2]], 1.55, 0.7);
      goutte(L, T, [1.5, 4.4, -2.7], 2.3, 0.15); goutte(L, T, [-1.4, 4.4, -1.8], 2.9, 0.55); goutte(L, T, [2.2, 4.4, 0.4], 2.6, 0.8);
    }
    if (pl === "accourt") for (const [i, tp] of pas(PAPI_COURT(d), 1).entries()) { const m = suit(PAPI_COURT(d), tp, 1); gerbe(L, T, tp - 0.03, [m.p[0] + (i % 2 ? 0.2 : -0.2), 0, m.p[2]], 1.15); }
    if (pl === "accourt") { const m = suit(PAPI_COURT(d), ev.arret - 0.1, 1); gerbe(L, T, ev.arret - 0.12, [m.p[0], 0, m.p[2] - 0.35], 1.7); }
  }
  if (pl === "ombre") {
    const [a, b] = H.bornes(d, "ombre"), k = k01(T, a, a + 0.5) * (1 - k01(T, b - 0.15, b + 0.1)), rit = T > ev.rire - 0.1 && T < ev.rire + 1.3 ? 1 : 0;
    pq(L, [-X + 0.04, 3.2, -3.35], [4.7, 4.0], texHaloDe("255,190,90"), { r: [0, PI / 2, 0], alpha: true, additif: true, brut: 0.75, opac: Math.round(0.85 * k * 20) / 20 });
    pq(L, [-X + 0.07, 3.17, -3.35], [2.32, 2.78], texOmbre(Math.floor(T * (rit ? 9 : 6)) % 4, rit), { r: [0, PI / 2, 0], alpha: true, brut: 1, opac: Math.round(0.92 * k * 20) / 20 });
    rai(L, [0.1, 1.3, -5.3], [-3.9, 3.1, -3.4], 1.9, cam.pos, 0.16 * k);
  }
  if (e.lux > 0.3 && pl !== "tire" && pl !== "vague") poussiere(L, T, { c: [0.2, 1.9, -4.2], s: [4.2, 3, 3.2] }, 46, "#FFD890", 0.8);
  if (pl === "ensemble" || pl === "fin" || pl === "trophee") bulles(L, T, [0.1, 1.9, -4.9], [3.0, 2.8, 1.2], 9, 0.12, 0.25);
  if (pl === "douze" || pl === "client") vapeur(L, [-3.7, 1.9, -1.9], T, cam.pos, { n: 4, h: 1.4, r: 0.5, force: 0.08, vite: 0.6 });
  return L;
}
const M_ = (e: ReturnType<typeof treizeA>) => baseTreize(e);

// ------------------------------------------------------------------ Lumières
const LX = (e: number, z = 0.95): Lampe => ({ p: [0, T13.y + 0.25, FACE + z], c: "#FFB04A", i: 4.6 * e, dd: 8 });
const FENETRE: Lampe = { p: [1.4, 3.0, 5.9], c: "#8FB4FF", i: 9, dd: 11 };
const RESERVE: Lampe = { p: [X + 0.9, 2.9, 4.8], c: "#FFC076", i: 10, dd: 7 };
function lumiere(d: Donnees, T: number): Eclairage {
  const pl = H.seg(d, T), e = treizeA(d, T), n = ECLAIRAGES.interieurNuit;
  const N = (on: number): Lampe[] => NEONS.map((p, i) => ({ p: [p[0], p[1] - 0.35, p[2]], c: "#DDF4FF", i: 13 * on * (i === 1 ? gresille(T) : 1), dd: 9 }));
  const dir: V3 = [0.35, 0.9, 0.55];
  switch (pl) {
    case "facade": return { ...ECLAIRAGES.nuit, envI: 0.34, hemi: ["#6A80C0", "#3A3A5A", 0.75], lampes: [{ p: [-5.0, 4.6, 10.4], c: "#FFC070", i: 24, dd: 12 }, { p: [5.6, 4.6, 10.4], c: "#FFC070", i: 24, dd: 12 }, { p: [0.6, 4.2, 9.2], c: "#8FE8F4", i: 6, dd: 8 }, { p: [0.6, 3.6, 3.2], c: "#FFF0D0", i: 26, dd: 10 }, { p: [1.6, 4.8, 17.4], c: "#FFC070", i: 18, dd: 10 }] };
    case "saute": return { ...n, envI: 0.34, hemi: ["#B4C0E4", "#7A5A48", 1.0], soleil: { dir: [0.25, 0.75, 0.8], c: "#FFE6C4", i: 0.95, ombre: 0.5 }, appoint: ["#FFE4C0", 0.3], lampes: [LX(1.35 * e.lux, 1.35), { p: [0.1, 3.6, -3.0], c: "#FFE2B4", i: 6, dd: 8 }, { p: [-2.2, 3.4, -4.2], c: "#9CC4FF", i: 6, dd: 7 }, FENETRE] };
    case "zoeOr": return { ...n, envI: 0.28, hemi: ["#8E9CD0", "#5A4038", 0.7], soleil: { dir, c: "#AFC4F4", i: 0.75, ombre: 0.6 }, appoint: ["#FFD8A8", 0.2], lampes: [LX(1.1 * e.lux, 0.7), { p: [0, 3.95, -2.2], c: "#CFE8FF", i: 6, dd: 9 }, FENETRE] };
    case "douze": case "treize": case "client": case "pasSurElle": case "zoeDoute":
      return { ...n, envI: 0.32, hemi: ["#D8ECF4", "#6A6A62", 0.72], soleil: { dir, c: "#EAF6FF", i: 1.05, ombre: 0.55 }, appoint: ["#FFF2E2", 0.2], lampes: [...N(1), LX(0.95 * e.lux), RESERVE] };
    case "soir": case "raconte": case "epie":
      return { ...n, envI: 0.2, hemi: ["#5C70B4", "#3A3038", 0.5], soleil: { dir: [0.3, 0.8, 0.7], c: "#8FA8F0", i: 0.55, ombre: 0.6 }, appoint: [pl === "soir" ? "#A8BCF0" : "#FFD0A0", 0.14], lampes: [LX(1.35 * e.lux, 0.8), FENETRE, { ...RESERVE, i: 6 }, { p: [2.2, 2.0, 0.2], c: "#FFB044", i: pl === "epie" ? 7 : 0, dd: 6 }, { p: [0.2, 4.1, -5.9], c: "#FFC070", i: 1.6, dd: 3 }, ...(pl === "soir" ? [{ p: [-1.7, 2.5, -3.7] as V3, c: "#FFC98A", i: 6 * k01(T, t(d, 4, 0) + 0.9, t(d, 4, 0) + 1.6), dd: 5 }] : [])] };
    case "veste": return { ...n, envI: 0.24, hemi: ["#7484BE", "#4A3E3E", 0.6], soleil: { dir, c: "#A8BCF4", i: 0.6, ombre: 0.6 }, appoint: ["#FFE0C0", 0.2], lampes: [{ ...RESERVE, i: 16, p: [X - 0.6, 3.2, 4.9], dd: 7 }, FENETRE, LX(e.lux)] };
    case "clic": case "tire": case "vague": {
      if (pl === "clic") return { ...n, envI: 0.36, hemi: ["#A8A6C4", "#7A5A40", 0.8], soleil: { dir: [-0.5, 0.7, 0.8], c: "#FFE6C0", i: 1.0, ombre: 0.45 }, appoint: ["#FFE2B8", 0.3], lampes: [LX(e.lux, 0.5), { p: [-0.7, 1.7, -4.2], c: "#FFCE7A", i: 3.2, dd: 4 }, { p: [0.5, 0.5, -4.4], c: "#FFB650", i: 1.6, dd: 3 }] };
      const b = Math.exp(-Math.max(0, vecu(d, T)) / 0.6) * (T >= E(d).boum ? 1 : 0);
      return { ...n, envI: 0.3 + 0.2 * b, hemi: ["#8E8CB4", "#6A4E38", 0.62 + 0.5 * b], soleil: { dir, c: "#B8C8F8", i: 0.7, ombre: 0.6 }, appoint: ["#FFE2B8", 0.22], lampes: [LX(1.1 * e.lux + 3 * b, 1.1), { p: [0.2, 2.4, -2.6], c: "#FFB44A", i: 7 * e.lux * (pl === "vague" ? 1 : b), dd: 9 }, FENETRE, { ...RESERVE, i: 7 }] };
    }
    case "accourt": case "regard": case "silence": case "mamie": case "bouton": case "larmes": case "honte": case "fond": {
      const proche = pl === "fond" ? 0.6 : 1;
      const L: Lampe[] = [{ p: [1.2, 3.3, 4.2], c: "#8AB0FF", i: 15, dd: 12 }, { p: [-1.6, 3.6, -2.4], c: "#6E94F0", i: 8 * proche, dd: 9 }, { ...RESERVE, i: 11, p: [X - 0.3, 3.0, 4.8], dd: 8 }];
      if (pl === "mamie" || pl === "larmes" || pl === "bouton") L.push({ p: [-0.7, 2.9, -3.3], c: "#C8DAFF", i: 6.5, dd: 6 }, { p: [0.1, 4.0, -6.5], c: "#FFC890", i: pl === "mamie" ? 3.4 : 0, dd: 3 });
      if (pl === "fond") L.push({ p: [0.05, 1.05, -6.1], c: "#FF4636", i: 1.7 * e.rouge, dd: 2.6 });
      if (e.lux > 0.02) L.push(LX(e.lux));
      return { ...n, envI: 0.26, hemi: ["#7C9CE4", "#2E3850", 0.62], soleil: { dir: [0.35, 0.8, 0.75], c: "#A8C2FF", i: 0.85, ombre: 0.6 }, appoint: ["#D4E2FF", 0.2], lampes: L };
    }
    case "pull": case "trou": case "immense": {
      return { ...n, envI: 0.3, hemi: ["#A8A8D0", "#5A4440", 0.7], soleil: { dir: [0.35, 0.8, 0.75], c: "#FFE2C4", i: 1.0, ombre: 0.55 }, appoint: ["#FFE8D4", 0.24], lampes: [{ p: [1.4, 3.6, -1.4], c: "#FFD8A8", i: 13, dd: 9 }, { p: [-2.2, 3.4, -3.0], c: "#8AA8F0", i: 7, dd: 8 }, { ...RESERVE, i: 9 }, LX(e.lux)] };
    }
    case "ombre": return { ...n, envI: 0.2, hemi: ["#8A7EA8", "#5A3C2C", 0.5], soleil: { dir: [0.5, 0.8, 0.5], c: "#FFD0A0", i: 0.55, ombre: 0.6 }, appoint: ["#FFDDB4", 0.2], lampes: [LX(1.2 * e.lux), { p: [-2.4, 3.0, -3.6], c: "#FFB450", i: 7 * e.lux, dd: 6 }, { p: [0.6, 2.5, -2.4], c: "#FFC078", i: 6, dd: 6 }, { p: [1.5, 3.0, 4.0], c: "#7E9CF0", i: 7, dd: 9 }] };
    case "enfile": case "calin": return { ...n, envI: 0.3, hemi: ["#C8B4C0", "#6A4C3C", 0.72], soleil: { dir: [0.35, 0.8, 0.75], c: "#FFE0B8", i: 1.1, ombre: 0.55 }, appoint: ["#FFE6CC", 0.24], lampes: [{ p: [0.4, 3.6, -1.6], c: "#FFDCA8", i: 14, dd: 9 }, LX(1.3 * e.lux, 0.6), { p: [-2.6, 3.0, -2.0], c: "#8EA6F0", i: 5, dd: 7 }, { ...RESERVE, i: 9 }] };
    default: return { ...n, envI: 0.28, hemi: ["#C0A8A0", "#5E4434", 0.66], soleil: { dir: [0.35, 0.85, 0.6], c: "#FFD8A8", i: 0.85, ombre: 0.6 }, appoint: ["#FFE0BC", 0.2], lampes: [LX(1.25 * e.lux, pl === "ensemble" ? 0.7 : 0.9), { p: [2.2, 3.5, -5.2], c: "#FFD09A", i: 8, dd: 6 }, { p: [0.3, 3.7, -1.2], c: "#FFD8A8", i: pl === "fin" ? 11 : 7, dd: 8 }, { ...FENETRE, i: 7 }, { ...RESERVE, i: 9 }] };
  }
}
export const DEF: DefMonde<Donnees> & { prises: (d: Donnees, T: number) => Array<{ id: string; cote: "g" | "d"; p: V3; objet: string }> } = {
  lieu: lieuDe,
  fixe: (ou) => fixe(ou),
  acteurs,
  mobile,
  effets,
  lumiere,
  accroche: ["ELLE TOURNE", "DEPUIS 3 ANS"],
  yAccroche: 0.122,
  jaune: [1],
  prises: (d, T) => {
    const pl = H.seg(d, T);
    if (pl === "saute") { const m = mains0(treizeA(d, T)); return [{ id: "papi", cote: "g", p: m.g, objet: "chaîne" }, { id: "papi", cote: "d", p: m.d, objet: "chaîne" }]; }
    if (pl === "pasSurElle") { const an = anses(panierM(d, T), true); return [{ id: "papi", cote: "g", p: an.g, objet: "panier" }, { id: "papi", cote: "d", p: an.d, objet: "panier" }]; }
    return [];
  },
};
