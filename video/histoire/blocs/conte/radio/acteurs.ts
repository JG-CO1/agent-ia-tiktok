/** « La radio » (radio) — les acteurs : Ilyes (14 ans, boucles noires, sweat bleu nuit, pantoufles jaunes), Karim (20 ans, mêmes boucles, veste en jean, cernes), l'animatrice (tresse blanche, casque, gilet moutarde, demi-lunes). PUR. */
import { ASSISE } from "../atelier/decors";
import { dit } from "../atelier/temps";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { assisSur, jambeVers, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type Trajet } from "../physique/mouvement";
import { G, debout, mixM, pt, tr, type M4, type Mb, type Pose } from "../fleurs/poses";
import { BOITE, CAISSE, E, EA, ECH_X, EI, EK, H, H_CAISSE, H_MARCHE, H_PER, H_TETE_MIC, IL0, MARCHE, MICRO, PI, PIEDS_LIT, borne, elan, enR, fen, k01, lisse, mel, mv, type Donnees, type V3 } from "./histoire";
import { PENTE, solRoute } from "./lieux";
import { BORD, N, SIEGE_K, VELO, VOLANT, demiLune, pompons, prisesVelo, telephone, tresse, type Sq } from "./objets";
import { bx, sp, type ListeO } from "../atelier/dessin";

export const S_ILYES: Style = { peau: "#D8A078", poil: "#231A1A", coupe: "boucles", iris: "#4A2E1E", tenue: "hoodie", haut: "#2E54A8", c2: "#86AEEA", bas: "#4A4E68", pied: "#FFC81E", semelle: "#F4A81A" };
export const S_KARIM: Style = { peau: "#D8A078", poil: "#231A1A", coupe: "boucles", iris: "#4A2E1E", tenue: "veste", mhaut: "tissu", haut: "#4F86C4", c2: "#F6EEDC", bas: "#3A3E58", pied: "#E8E4DA" };
export const S_DAME: Style = { peau: "#F0CDB0", poil: "#F2EFE8", coupe: "court", iris: "#3E6A7A", tenue: "pull", haut: "#E0A428", c2: "#FFF4DC", bas: "#6A4458", pied: "#A03E36", jupe: "#7A4E66", acc: ["casque"], c3: "#C8463A" };
type O = Partial<ActeurM> & { rx?: number };
const JO: Face["traits"] = ["joues"];
export const ilyes = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const plus = o.plus; return acteur("ilyes", p, ry, EI, pose, S_ILYES, face, { ...o, plus: (L, sq, T) => { pompons(L, sq); plus?.(L, sq, T); } }); };
export const karim = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => acteur("karim", p, ry, EK, pose, S_KARIM, { ...face, traits: [...(face.traits ?? []), "cernes"] }, o);
export const dame = (p: V3, ry: number, pose: Pose, face: Face, lun: number, o: O = {}): ActeurM => { const plus = o.plus; return acteur("animatrice", p, ry, EA, pose, S_DAME, { ...face, traits: [...(face.traits ?? []), "joues", "rides"] }, { ...o, plus: (L, sq, T) => { tresse(L, sq, T); demiLune(L, sq, lun); plus?.(L, sq, T); } }); };
const xz = (p: V3): [number, number] => [p[0], p[2]];
const tenue = (p: V3, ry: number, ech: number, pose: Pose, T: number, g = 0): Pose => plante(p, ry, ech, respire(pose, T, g));

// ------------------------------------------------------------------ La cuisine
const J_ENTRE = (d: Donnees): Trajet => trajet([[1.85, -5.3], [1.85, -2.0], [1.1, -1.4]], E(d).entreC - 0.35, 2.7, { ryFin: -0.5 });
const J_VERS = (d: Donnees): Trajet => trajet([[1.1, -1.4], [0.6, -0.62]], H.bornes(d, "sort")[0] - 0.75, 1.6, { ry0: -0.5, ryFin: -0.2 });
function cuisine(d: Donnees, T: number, s: string): ActeurM[] {
  const e = E(d);
  if (s === "jaillit" || s === "cadran") {
    // la bande jaillit : il recule d'un bond, bouche ouverte, mains à la tête
    const r = elan(T, 0.02, 0.14), h = k01(T, 0.06, 0.34), p: V3 = [mel(0.05, IL0[0], r) + (s === "cadran" ? 0.55 : 0), 0, mel(-0.12, IL0[2], r)], w = 0.03 * Math.sin(T * 9) * Math.exp(-T);
    const po = tenue(p, -0.24, EI, { ...debout(T, 1), y: -0.05 - 0.1 * (1 - r) * Math.sin(r * PI), torse: mel(0.16, -0.12, r) + w, tete: [-0.12 + 0.1 * Math.sin(T * 4), mel(-0.1, 0.12, k01(T, 0.3, 0.7)), 0.05], bg: mixM([-1.1, 0.75, -1.5], G.tete(0.15), h), bd: mixM([0.35, 0.42, -0.5], G.tete(0.15), h) }, T);
    return [ilyes(p, -0.24, po, F("grand", "haut", "o", [-0.3, 0.55], JO), { ouv: 2, etat: { glisse: true } })];
  }
  if (s === "efface0") {
    // « j'l'avais effacé » : il montre son téléphone à la radio, il secoue la tête
    const m = k01(T, e.montre0, e.montre0 + 0.32), n = fen(T, e.efface0, e.efface0 + 0.1, e.efface0 + 0.9, e.efface0 + 1.1), p: V3 = [mel(0.32, 0.62, k01(T, e.montre0 - 0.2, e.montre0 + 0.5)), 0, -0.5];
    const po = tenue(p, -0.18, EI, { ...debout(T, 1), torse: 0.03, tete: [-0.2 * (1 - m) + 0.38 * n * Math.sin(T * 17), 0.06, 0], bg: mixM(G.tete(0.2), [-1.55, 0.32, -1.25], m), bd: mixM(G.tete(0.2), [-0.7, 0.62, -1.25 + 0.2 * Math.sin(T * 8)], m) }, T);
    return [ilyes(p, -0.18, po, F("grand", "inquiet", m > 0.6 ? "triste" : "o", [-0.2, 0.2], JO), { ouv: dit(d, T, 0, 6, 7), etat: { glisse: true }, plus: (L, sq) => { if (m > 0.05) telephone(L, sq, "g", m, [1.35, 0, 0]); } })];
  }
  if (T < e.entreC - 0.35) return [];
  const j2 = J_VERS(d), loin = T < j2.t0, a = suit(loin ? J_ENTRE(d) : j2, T, EI), fg = k01(T, e.fige - 0.1, e.fige + 0.2) * (1 - k01(T, j2.t0 - 0.1, j2.t0 + 0.3)), so = k01(T, e.sort + 0.1, e.sort + 0.4);
  let po = respire({ ...a.pose, tete: regarde(a.p, a.ry, EI, [-0.9, 1.7, -1.2], 0.75) }, T);
  if (fg > 0) po = { ...po, bd: mixM(po.bd, [-0.75, -0.5, -2.0], fg), torse: (po.torse ?? 0) - 0.08 * fg }; // la main sur la poitrine : « moi ? »
  if (so > 0) po = { ...po, bg: mixM(po.bg, [-1.3, 0.45, -1.75], so), bd: mixM(po.bd, [-1.3, 0.45, -1.75], so), tete: [-0.12, 0.1, 0.04 * Math.sin(T * 6)], torse: -0.06 * so };
  return [ilyes(a.p, a.ry, po, so > 0.3 ? F("grand", "inquiet", "triste", [-0.2, 0.5], JO) : F("grand", fg > 0.3 ? "haut" : "inquiet", "o", [-0.4, 0], JO), {})];
}
// ------------------------------------------------------------------ Le lit : sur le dos, tête au fond
const couche = (T: number, o: Partial<Pose> = {}): Pose => ({ y: 0, torse: 0, tete: [0, 0.18, 0], bg: [-1.55, -0.12, -0.45], bd: [-1.55, -0.12, -0.45], jg: [0.02, 0.07, 0.05], jd: [0.02, 0.07, 0.05], pg: 0.0, pd: 0.0, ...o });
function chambre(d: Donnees, T: number, s: string): ActeurM[] {
  const e = E(d), rx = -PI / 2, OP: O = { rx, posture: "couche", etat: { enLair: true } }, tel = (k: number, y = 0): O["plus"] => (L, sq) => { const [a, b] = [pt(mainDe(sq, "g"), [0, 0, 0]), pt(mainDe(sq, "d"), [0, 0, 0])], M = tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.06 - y, (a[2] + b[2]) / 2 - 0.1], [PI / 2 + 0.25, 0, 0]); bx(L, [0, 0, 0], [0.32, 0.6, 0.05], "#20222C", "lisse", undefined, M, undefined, N); bx(L, [0, 0, 0.03], [0.28, 0.54, 0.012], "#9AB4FF", "lum", undefined, M, 1.5 * k, N); bx(L, [0, 0.1, -0.03], [0.12, 0.05, 0.012], "#4A5060", "metal", undefined, M, undefined, N); };
  if (s === "jure") {
    // le téléphone lui échappe : sur le nez
    const c = e.pose3 + 0.1, u = T - c, tombe = u < 0 ? 0 : borne(u / 0.16) ** 2 * (1 - k01(T, c + 0.5, c + 0.85)), aie = fen(T, c + 0.1, c + 0.18, c + 0.7, c + 0.95), pc = 0.05 * Math.sin(T * 7);
    const po = couche(T, { tete: [0.12 * Math.sin(T * 1.3), 0.16 - 0.1 * aie, 0], bg: [-1.62 + pc * 0.3, -0.16 + 0.5 * aie, -0.5 - 0.25 * aie], bd: [-1.62 - pc * 0.3, -0.16 + 0.5 * aie, -0.5 - 0.25 * aie] });
    return [ilyes(PIEDS_LIT, 0, po, aie > 0.4 ? F("ferme", "inquiet", "force", [0, 0], JO) : F("normal", "triste", "ferme", [0, -0.1], JO), { ...OP, ouv: aie > 0.4 ? 1 : dit(d, T, 1, 0, 1), plus: tel(1, 0.36 * tombe) })];
  }
  if (s === "hesite") { const b = 0.06 * Math.sin(T * 5); return [ilyes(PIEDS_LIT, 0, couche(T, { tete: [0.16, 0.1 + b * 0.3, 0.04], bg: [-0.55, 0.62, -1.35 + b], bd: [-2.3, 0.35, -1.6 - b] }), F("normal", "triste", "triste", [0.35, 0.35], JO, 1), { ...OP, plus: (L, sq) => telephone(L, sq, "g", 1, [-0.5, 0, 0]) })]; }
  // la honte : le téléphone vole, l'oreiller sur la tête, les pieds qui battent
  const k = k01(T, e.cache - 0.02, e.cache + 0.3), bat = k01(T, e.cache + 0.35, e.cache + 0.5), w = Math.sin(T * 17) * 0.34 * bat;
  return [ilyes(PIEDS_LIT, 0, couche(T, { tete: [0.1 * Math.sin(T * 9) * k, 0.1, 0], bg: mixM([-1.5, 0.12, -0.75], [-2.35, 0.1, -1.45], k), bd: mixM([-1.35, 0.3, -0.7], [-2.35, 0.1, -1.45], k), jg: [-0.35 * bat - w, 0.1, 0.5 * bat + w * 0.6], jd: [-0.35 * bat + w, 0.1, 0.5 * bat - w * 0.6] }), F("ferme", "inquiet", "force", [0, 0], JO), { ...OP, plus: (L, sq) => { const M = tr(sq.tete, [0, mel(0.5, 0.44, k), mel(1.5, 0.66, k)], [0, 0, 0.12 * Math.sin(T * 9)]); if (k > 0.03) { bx(L, [0, 0, 0], [1.25, 0.86, 0.34], "#FFFFFF", "tissu", undefined, M, undefined, N); for (const x of [-1, 1]) bx(L, [x * 0.6, 0, 0], [0.12, 0.7, 0.22], "#F0E8DA", "tissu", undefined, M, undefined, N); } } })];
}
// ------------------------------------------------------------------ Le vélo dans les lacets
export const zVelo = (d: Donnees, T: number): number => -2.4 + 2.5 * (T - E(d).c("velo"));
export const poseV = (d: Donnees, T: number): { M: M4; ped: number; roue: number; z: number } => { const z = zVelo(d, T), w = 0.06 * Math.sin((T - E(d).c("velo")) * 7.5); return { M: tr(tr(null, [0.05, solRoute(z) + 0.0, z], [0, w * 0.6, 0]), [0, 0, 0], [-PENTE, 0, w]), ped: z * 2.6, roue: -z / VELO.R, z }; };
function cycliste(d: Donnees, T: number): ActeurM {
  const V = poseV(d, T), Q = prisesVelo(V.M, V.ped), p = pt(V.M, [0, 0, -0.27]), w = 0.07 * Math.sin(V.ped);
  const s0 = pt(V.M, VELO.selle), base: Pose = { ...debout(T, 1), y: (s0[1] + 0.16 - p[1]) / EI - 0.95 + 0.13, torse: 0.34, roulis: w, tete: [0.1 * Math.sin(T * 3), -0.34, -w], jg: [0], jd: [0] };
  const h = saisir(p, 0, EI, base, { g: Q.gG, d: Q.gD }), sq = squelette(p, 0, h, EI);
  return ilyes(p, 0, { ...h, jg: jambeVers(sq, "g", Q.pG), jd: jambeVers(sq, "d", Q.pD), pg: 0.12 - PENTE, pd: 0.12 - PENTE }, F("grand", "colere", (T * 2.4) % 1 < 0.5 ? "force" : "o", [0, -0.5], ["joues", "sueur"]), { posture: "assis", etat: { enLair: true, glisse: true } });
}
// ------------------------------------------------------------------ La station
export const JP = (d: Donnees): Trajet => trajet([[0, 6.4], [0.05, 2.7]], E(d).pousse - 0.15, 2.3, { ryFin: PI });
const DAME_E: V3 = [1.5, 0, 0.35], IL_E: V3 = [-0.62, 0, 0.55], DAME_L: V3 = [1.95, 0, 0.5], DAME_J: V3 = [1.92, 0, -0.05];
/** Échelle : elle roule de la droite vers le milieu, l'animatrice dessus. */
export const xEch = (d: Donnees, T: number): number => mel(3.5, 0.9, lisse(borne((T - E(d).c("dame") + 0.25) / 1.75)));
export const Y_ECH = 1.55;
const SOL_M = (x: number) => H_MARCHE * k01(-x, 0.08, 0.32);
/** Hauteur d'Ilyes porté par les bandes (0 = assis sur la caisse). */
export const porteI = (d: Donnees, T: number): number => { const e = E(d); return (0.55 * k01(T, e.monte, e.monte + 1.3) + 0.75 * k01(T, e.haut, e.haut + 1.6) + 0.9 * k01(T, e.final, e.final + 1.3)) + 0.05 * Math.sin(T * 2.1) * k01(T, e.monte, e.monte + 1); };
const assisC = (T: number, o: Partial<Pose> = {}): Pose => ({ ...assisSur(T, H_CAISSE, EI, 1, { bg: [-0.72, -0.12, -0.95], bd: [-0.72, -0.12, -0.95] }), ...o });
const P_AS: V3 = [CAISSE[0], 0, CAISSE[2] + 0.12];
export const boiteA = (d: Donnees, T: number): V3 => { const e = E(d), m = suit(J_POSE(d), T, EA), k = k01(T, e.pose - 0.55, e.pose), a = enR(m.p, m.ry, EA, [0, 1.02, 0.88]); return mv([a[0], a[1], a[2]], BOITE, k); };
const J_POSE = (d: Donnees): Trajet => trajet([[3.3, -1.0], [1.95, 0.98]], E(d).apporte - 0.45, 2.3, { ryFin: -1.25 });
function station(d: Donnees, T: number, s: string): ActeurM[] {
  const e = E(d), D = (a: number, k0: number, k1: number) => dit(d, T, a, k0, k1);
  switch (s) {
    case "boites": { const j = JP(d), m = suit(j, T, EI), k = k01(T, e.leveT, e.leveT + 0.6), r = k01(T, e.leveT + 1.1, e.leveT + 1.9); return [ilyes(m.p, m.ry, respire({ ...m.pose, tete: [mel(0, 0.55 * Math.sin((T - e.leveT) * 1.3), k), -0.5 * k, 0], torse: (m.pose.torse ?? 0) - 0.1 * k, bg: mixM(m.pose.bg, [-0.35, 0.55, -0.6], r), bd: mixM(m.pose.bd, [-0.35, 0.55, -0.6], r) }, T), F("grand", "haut", k > 0.4 ? "o" : "ferme", [0, -0.7 * k], JO), { ouv: k > 0.5 ? 1 : 0, etat: { saisit: ["porte"] } })]; }
    case "dame": {
      const x = xEch(d, T), p: V3 = [x, Y_ECH, -4.14], c = k01(T, e.descend - 0.3, e.descend + 0.05), v = 1 - lisse(borne((T - e.glisse + 0.25) / 1.75)), base: Pose = { ...debout(T, 2), roulis: 0.12 * v, torse: 0.02, tete: [-0.35 * (1 - c), 0.14, 0.08], jg: [-0.12, 0.05, 0.22], jd: [0.06, 0.05, 0.05], bg: [-0.5, 0.9 * v + 0.12, -0.35] };
      let po = saisir(p, 0, EA, base, { d: [x - 0.34, Y_ECH + 1.9, -4.32] }); po = { ...po, bg: mixM(po.bg, G.oreille(), c) };
      const i: V3 = [-1.0, 0, 1.0], ry = 2.72; return [dame(p, 0, po, F("joie", "doux", "sourire", [0, 0]), 0.2, { etat: { enLair: true, glisse: true, saisit: ["echelle"] } }), ilyes(i, ry, tenue(i, ry, EI, { ...debout(T, 1), tete: [0.25, -0.3, 0], bg: [-0.2, 0.3, -0.5], bd: [-0.2, 0.3, -0.5] }, T), F("grand", "haut", "o", [0, -0.4], JO), { ouv: 1 })];
    }
    case "ecrivent": {
      const g = k01(T, e.prend - 0.45, e.prend), la = T > e.montreB - 0.15, pi = k01(T, e.montreB - 0.15, e.montreB + 0.2), b = 0.14 * Math.sin(T * 4.4), br = G.quoi(-0.35);
      const po = tenue(DAME_E, -0.42, EA, { ...debout(T, 2), torse: 0.03, tete: [mel(-0.45, 0.1, g) + 0.04 * Math.sin(T * 3), mel(0, -0.32, g * (1 - pi)), 0.05], bg: mixM(mixM([-0.8 + b, 0.55, -1.0], [-2.5, 0.25, -0.35], g), [-1.35, 0.2, -0.9], pi), bd: mixM([(br[0] ?? 0) - b, br[1] ?? 0, br[2] ?? 0], [-0.55, 0.15, -1.3], pi) }, T);
      return [dame(DAME_E, -0.42, po, F(la ? "joie" : "normal", "doux", "sourire", [-0.3, 0]), 0.1, { ouv: D(4, 13, 23) }), ilyes(IL_E, 0.34, tenue(IL_E, 0.34, EI, { ...debout(T, 1), tete: regarde(IL_E, 0.34, EI, mv([1.4, 2.1, 0.4], [0.9, 3.6, 0.6], fen(T, e.prend - 0.9, e.prend - 0.5, e.prend, e.prend + 0.5)), 0.7), bg: [-0.25, 0.12, -0.9], bd: [-0.25, 0.12, -0.9] }, T, 1), F("grand", "haut", "o", [0.4, -0.2], JO))];
    }
    case "lise": {
      const l = k01(T, e.lit, e.lit + 0.3), so = T > e.sourit, u = fen(T, e.sourit + 0.05, e.sourit + 0.3, e.range - 0.1, e.range + 0.1), r = k01(T, e.range, e.range + 0.45); void l;
      let po = tenue(DAME_L, -0.12, EA, { ...debout(T, 2), torse: 0.03, tete: [0.06 + 0.5 * r, mel(0.34, 0.12, k01(T, e.sourit, e.sourit + 0.4)), 0.04], bg: [-0.62, 0.1, -1.25], bd: [-0.62, 0.1, -1.25] }, T);
      po = { ...po, bd: mixM(po.bd, [-1.5, -0.42, -1.72], u), bg: mixM(po.bg, [-1.15, 0.62, -0.15], r) };
      return [dame(DAME_L, -0.12, po, F(so ? "joie" : "bas", "doux", "sourire", [0, 0.4]), k01(T, e.sourit + 0.2, e.sourit + 0.45), { ouv: D(4, 24, 27), etat: { saisit: ["boite"] } })];
    }
    case "jamais": case "sur": {
      const b = k01(T, e.baisse, e.baisse + 0.5), r = fen(T, e.rien, e.rien + 0.08, e.rien + 0.8, e.rien + 1.0), q = k01(T, e.regard - 0.15, e.regard + 0.25), i = assisC(T, { torse: 0.18 * b, tete: [0.26 * r * Math.sin(T * 11) + 0.4 * q, mel(0.1, 0.34, b) - 0.34 * q, 0], bg: [-0.78, -0.16, -0.9], bd: [-0.78, -0.16, -0.9] });
      const gd = mixM([-0.12, 0.1, -0.45], [-1.62, -0.45, -1.75], fen(T, e.regard + 0.35, e.regard + 0.6, e.regard + 1.3, e.regard + 1.6));
      return [ilyes(P_AS, -0.02, i, s === "sur" ? F("grand", "triste", "ferme", [0.5, -0.2], JO) : F(r > 0.3 ? "ferme" : "bas", "triste", "triste", [0, 0.6], JO), { posture: "assis", ouv: D(5, 13, 19), plus: (L, sq) => telephone(L, sq, "g", 0.5, [-0.7, 0, 0]) }),
        dame(DAME_J, -0.62, tenue(DAME_J, -0.62, EA, { ...debout(T, 2), torse: 0.1 * q, tete: [s === "sur" ? mel(-0.4, 0.12, k01(T, e.c("sur") + 0.1, e.c("sur") + 0.5)) : -0.42, mel(0.1, 0.26, q), 0.1 * q], bg: [-0.5, -0.1, -1.7], bd: gd }, T), s === "sur" ? F("normal", q > 0.5 ? "haut" : "doux", q > 0.5 ? "pince" : "doux", [-0.1, -0.7 * q], []) : F("normal", "doux", "doux", [-0.3, 0.1]), 0, { ouv: D(6, 0, 4) })];
    }
    case "pose": {
      const m = suit(J_POSE(d), T, EA), c = boiteA(d, T), k = k01(T, e.pose - 0.05, e.pose + 0.35), pl = k01(T, e.pose - 0.6, e.pose - 0.1) * (1 - k); let po: Pose = { ...m.pose, torse: 0.06 + 0.34 * pl, tete: [0.1, 0.1, 0] };
      const R = tr(null, [0, 0, 0], [0, m.ry, 0]), a = pt(R, [0.42, 0, 0]); po = saisir(m.p, m.ry, EA, po, { g: [c[0] + a[0], c[1] + 0.3, c[2] + a[2]], d: [c[0] - a[0], c[1] + 0.3, c[2] - a[2]] }, 1 - k);
      return [dame(m.p, m.ry, po, F("normal", "doux", "sourire", [-0.2, 0.2]), 0.3, { etat: { saisit: ["boite", "caisse"] } }), ilyes(P_AS, 0, assisC(T, { tete: [mel(0.6, 0.05, k01(T, e.pose - 0.7, e.pose)), mel(0, 0.34, k01(T, e.pose - 0.5, e.pose + 0.1)), 0] }), F("grand", "haut", "ferme", [mel(0.5, 0, k01(T, e.pose - 0.7, e.pose)), 0.3], JO), { posture: "assis" })];
    }
    case "prenom": {
      const k = k01(T, e.main - 0.35, e.main + 0.1), t0 = assisC(T, { torse: 0.3 * k, tete: [0.03 * Math.sin(T * 2), mel(0.3, 0.2, k), 0] }), p: V3 = P_AS;
      return [ilyes(p, 0, saisir(p, 0, EI, t0, { g: [BOITE[0] + 0.33, 0.84, BOITE[2] - 0.16], d: [BOITE[0] - 0.33, 0.84, BOITE[2] - 0.16] }, k), F("grand", "inquiet", "o", [0, 0.6], JO), { posture: "assis", etat: { saisit: ["boite"] } }), dameLoin(T, 0.2)];
    }
    case "ouvre": case "nuage": {
      const y = porteI(d, T), o = k01(T, e.ouvre, e.ouvre + 0.28), f = k01(T, e.monte - 0.1, e.monte + 1.0), z = mel(0, 0.62, k01(T, e.monte, e.monte + 1.5)), h = k01(T, e.haut - 0.3, e.haut + 1.2), w = Math.sin(T * 1.7);
      const as = assisC(T, { torse: mel(0.3, -0.16, o), tete: [0, mel(0.2, -0.1, o), 0], bg: mixM([-1.0, 0.0, -0.5], [-1.5, 0.75, -1.1], o), bd: mixM([-1.0, 0.0, -0.5], [-1.5, 0.75, -1.1], o) });
      const vol: Pose = { y: 0, torse: -0.1 + 0.04 * w, roulis: 0.05 * w, tete: [0.6 * Math.sin((T - e.monte) * 1.1), mel(-0.1, -0.34, h), 0.08 * w], bg: [mel(-0.7, -0.35, h), 1.05 + 0.14 * w, -0.45], bd: [mel(-0.7, -0.35, h), 1.05 - 0.14 * w, -0.45], jg: [-0.3 - 0.12 * w, 0.12, 0.55], jd: [0.12 + 0.12 * w, 0.12, 0.35], pg: 0.5, pd: 0.55 };
      return [ilyes([P_AS[0], y, P_AS[2] + z], 0, mixP(as, vol, f), F("grand", "haut", s === "ouvre" ? "o" : "rire", [0.5 * Math.sin((T - e.monte) * 1.5), -0.3], JO, T > e.final - 0.1 ? 1 : 0), { posture: f < 0.3 ? "assis" : "debout", ouv: T > e.final - 0.1 ? 1 : 2, etat: { enLair: T > e.monte - 0.05, glisse: true, saisit: ["boite", "caisse"] } }), dameLoin(T, 1)];
    }
    case "memes": {
      const p: V3 = [-0.05, 0, 2.0], k = k01(T, e.colle - 0.55, e.colle + 0.05), c = e.colle, sa = fen(T, c + 0.5, c + 0.7, c + 1.1, c + 1.3); let po = tenue(p, 0, EI, { ...debout(T, 1), torse: 0.05, tete: [mel(0.5 * Math.sin((T - e.c("memes")) * 1.9 + 0.6), 0, k), mel(0.12, 0.16, k), 0.05], bg: [-0.5, 0.2, -1.1], bd: [-0.5, 0.2, -1.1] }, T, 1);
      po = saisir(p, 0, EI, { ...po, torse: 0.05 + 0.05 * sa }, { g: [p[0] + 0.78, 1.36, 2.42], d: [p[0] - 0.78, 1.36, 2.42] }, k); return [ilyes(p, 0, po, F(T > c + 0.3 ? "joie" : "normal", "triste", T > c + 0.2 ? "sourire" : "triste", [mel(0.4 * Math.sin((T - e.c("memes")) * 1.9), 0, k), 0.6], JO, 1), {})];
    }
    default: { // le micro : il monte sur la caisse, prend le pied, inspire, parle
      const j = trajet([[-0.2, -3.4], [-0.52, -2.55], [MARCHE[0] + 0.08, MARCHE[2] + 0.12]], e.monteMic - 0.4, 2.4, { ryFin: 0.2 }), m = suit(j, T, EI, (x) => SOL_M(x)), k = k01(T, e.prendMic - 0.35, e.prendMic + 0.08), ins = fen(T, e.prendMic, e.prendMic + 0.35, e.rouge - 0.1, e.rouge + 0.1), pa = T > e.rouge + 0.05, mic: V3 = [MICRO[0], H_TETE_MIC - 0.42, MICRO[2]];
      let po: Pose = { ...m.pose, torse: (m.pose.torse ?? 0) + mel(0, 0.12, k) - 0.16 * ins, tete: [0.1 * k + (pa ? 0.08 * Math.sin(T * 3) : 0), 0.05 * k - 0.1 * ins, pa ? 0.05 * Math.sin(T * 4.1) : 0] }; po = saisir(m.p, m.ry, EI, po, { g: [mic[0] + 0.1, mic[1] + 0.12, mic[2] - 0.08], d: [mic[0] - 0.1, mic[1] - 0.06, mic[2] - 0.08] }, k);
      const q: V3 = [0.92, 0, -1.95], ec = k01(T, e.rouge - 0.2, e.rouge + 0.2);
      return [ilyes(m.p, m.ry, po, F(ins > 0.4 ? "ferme" : "normal", pa ? "triste" : "inquiet", pa ? "sourire" : "ferme", [0.1, 0], JO, pa ? 1 : 0), { ouv: pa ? ([1, 2, 1, 0, 2, 1, 0] as const)[Math.floor(T * 8) % 7] : ins > 0.4 ? 1 : 0, etat: { saisit: ["pied de micro", "~micro", "caisse"] } }),
        dame(q, -0.55, tenue(q, -0.55, EA, { ...debout(T, 2), tete: [-0.3 * (1 - ec), 0.08 * ec, 0.14 * ec], bg: mixM([-1.2, 0.1, -0.9], G.oreille(), ec), bd: mixM([-0.3, 0.1, -0.6], [-0.8, -0.35, -1.9], ec) }, T), F(ec > 0.5 ? "ferme" : "joie", "doux", "sourire", [-0.4, 0]), 0.6)];
    }
  }
}
/** L'animatrice au second plan : elle regarde la lumière monter. */
const dameLoin = (T: number, k: number): ActeurM => { const p: V3 = [1.5, 0, -2.95], ry = -0.3; return dame(p, ry, tenue(p, ry, EA, { ...debout(T, 2), tete: [-0.1, -0.36 * k, 0], bg: [-0.55, -0.2, -1.8], bd: [-0.5, -0.2, -1.8] }, T), F(k > 0.5 ? "joie" : "normal", "doux", "sourire", [-0.2, -0.3 * k]), 0.6); };
// ------------------------------------------------------------------ Karim
/** Karim au volant : `M` = repère de la voiture. */
export function auVolant(M: M4, ry: number, T: number, o: { tete?: [number, number, number]; torse?: number; face: Face; ouv?: number; k?: number }): ActeurM {
  const p = pt(M, SIEGE_K), po: Pose = { ...assisSur(T, 0.6, EK, 2), torse: o.torse ?? 0.04, tete: o.tete ?? [0, 0, 0], jg: [-1.5, 0.05, 0.9], jd: [-1.5, 0.05, 0.9], pg: 0.4, pd: 0.4 };
  const g = pt(M, [VOLANT[0] + 0.27, VOLANT[1] + 0.06, VOLANT[2] - 0.08]), dd = pt(M, [VOLANT[0] - 0.27, VOLANT[1] + 0.06, VOLANT[2] - 0.08]);
  return karim(p, ry, saisir(p, ry, EK, po, { g, d: dd }, o.k ?? 1), o.face, { posture: "assis", ouv: o.ouv, etat: { enLair: true, glisse: true, saisit: ["voiture"] } });
}
void BORD;
const Z_TOUR = 1.55;
const V_AUTO = 5.2, T_FR = 0.62, ARC = PI * Z_TOUR;
const xsV = (d: Donnees): number => { const e = E(d); return -10.5 + V_AUTO * (e.freine - e.c("vallee")) + (V_AUTO * T_FR) / 2; };
/** Le chemin de la voiture : tout droit vers +x, demi-tour, retour. `S` = 0 au début du virage. Rend [x, cap, z]. */
export const cheminV = (d: Donnees, S: number): V3 => { const xs = xsV(d); if (S <= 0) return [xs + S, PI / 2, Z_TOUR]; if (S < ARC) { const f = S / Z_TOUR; return [xs + Z_TOUR * Math.sin(f), PI / 2 + f, Z_TOUR * Math.cos(f)]; } return [xs - (S - ARC), 1.5 * PI, -Z_TOUR]; };
/** La voiture dans la vallée : elle roule vers +x, freine, fait demi-tour, repart vers la colline. */
export function autoV(d: Donnees, T: number): { p: V3; ry: number; roue: number; stop: number; braque: number; radio: number; M: M4; pique: number; S: number; xs: number } {
  const e = E(d), a = e.c("vallee"), fr = e.freine, xs = xsV(d), u = T - fr, w = Math.max(0, T - Math.max(e.tourne, fr + T_FR * 0.75));
  const S = (u < 0 ? -10.5 + V_AUTO * (T - a) - xs : -(V_AUTO * Math.max(0, T_FR - u) ** 2) / (2 * T_FR)) + (7.2 * w * w) / (0.38 + w), [x, ry, z] = cheminV(d, S);
  const st = fen(T, fr, fr + 0.06, fr + T_FR + 0.2, fr + T_FR + 0.4), pique = 0.05 * fen(T, fr, fr + 0.15, fr + T_FR - 0.1, fr + T_FR + 0.25), p: V3 = [x, 0, z];
  return { p, ry, roue: S / 0.46, stop: st, braque: 0.62 * k01(S, -0.1, 0.5) * (1 - k01(S, ARC - 0.8, ARC + 0.4)), radio: k01(T, e.radioK, e.radioK + 0.1), M: tr(null, p, [pique, ry, 0], 1, "YXZ"), pique, S, xs };
}
function vallee(d: Donnees, T: number): ActeurM[] {
  const e = E(d), A = autoV(d, T), r = k01(T, e.radioK + 0.08, e.radioK + 0.3), n = k01(T, e.radioK + 0.35, e.radioK + 0.7);
  return [auVolant(A.M, A.ry, T, { tete: [-0.28 * r * (1 - n), mel(0.04, 0.12, r), 0], torse: 0.04 + 0.1 * fen(T, e.freine, e.freine + 0.15, e.freine + 0.4, e.freine + 0.8), face: r > 0.3 ? F("grand", n > 0.4 ? "triste" : "haut", n > 0.4 ? "triste" : "o", [-0.3 * (1 - n), 0.6 * (1 - n)], [], n > 0.3 ? 1 : 0) : F("bas", "triste", "ferme", [0, 0.2]) })];
}
// ------------------------------------------------------------------ L'aube
export const KA_S: V3 = [-0.54, H_PER, 0.92], IL_S: V3 = [0.46, H_PER, 0.82];
function aube(d: Donnees, T: number, s: string): ActeurM[] {
  const e = E(d);
  if (s === "etreinte") {
    // il ouvre, il est là, ils se serrent fort
    const ak = k01(T, e.serre - 0.42, e.serre), k = k01(T, e.serre - 0.25, e.serre + 0.12), so = 0.02 * Math.sin(T * 8) * k, rk = 2.18, ri = rk - PI, pk = mv([-1.06, H_PER, 1.42], KA_S, ak), pi = mv([0.3, H_PER, 0.2], IL_S, ak), b = 0.035 * Math.sin(T * 3.2) * k;
    const br = (x: number): Mb => [-1.12 + x, -0.3, -0.9];
    const kk = plante(pk, rk, EK, { ...debout(T, 1), y: -0.06 * k, torse: 0.2 * k, roulis: b, tete: [mel(0, -0.62, k), 0.22 * k, 0.12 * k], bg: mixM([-1.1, 0.06, -0.4], br(0.1), k), bd: mixM([-1.1, 0.4, -0.4], [-0.66, 0.06, -0.5], k) });
    const ii = plante(pi, ri, EI, { ...debout(T, 2), torse: 0.14 * k + so, roulis: -b, tete: [mel(0, 0.86, k), 0.08 * k, -0.12 * k], bg: mixM([-1.3, 0.55, -0.3], [-1.55, -0.28, -0.8], k), bd: mixM([-1.3, 0.55, -0.3], [-1.36, -0.08, -0.5], k) });
    return [karim(pk, rk, kk, F(k > 0.6 ? "ferme" : "grand", "triste", k > 0.6 ? "sourire" : "o", [0, 0.2], [], 1), { etat: { touche: ["ilyes"], glisse: true } }), ilyes(pi, ri, ii, F(k > 0.6 ? "ferme" : "grand", k > 0.6 ? "doux" : "haut", k > 0.6 ? "sourire" : "o", [0, -0.2], JO, 1), { etat: { touche: ["karim"], glisse: true } })];
  }
  // la question : assis au bord du perron, la radio entre eux ; personne ne cligne
  const hk = ASSISE(EK), k = k01(T, e.points, e.points + 0.6), pi: V3 = [-0.84, 0, 1.36], pk: V3 = [0.88, 0, 1.34], b = 0.05 * Math.sin(T * 1.6); void hk;
  const A = (p: V3, ry: number, ech: number, x: number, g: number): Pose => ({ ...assisSur(T, H_PER + 0.01, ech, g), torse: 0.06 + 0.02 * Math.sin(T * 1.7 + g), tete: mixT(regarde(p, ry, ech, [0, 0.7, 2.1], 0.8), [x + b * 0.5, 0.0, x * 0.25], k) });
  return [ilyes(pi, 0.12, A(pi, 0.12, EI, 0.06, 1), F("grand", k > 0.5 ? "haut" : "doux", "sourire", [mel(0.4, 0.1, k), mel(0.4, 0, k)], JO), { posture: "assis" }), karim(pk, -0.14, A(pk, -0.14, EK, -0.06, 2), F("normal", k > 0.5 ? "haut" : "doux", "sourire", [mel(-0.4, -0.1, k), mel(0.4, 0, k)]), { posture: "assis" })];
}
const mixT = (a: [number, number, number], b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

export function acteurs(d: Donnees, T: number): ActeurM[] {
  if (T >= 200) return minis(T);
  const e = E(d), s = H.seg(d, T);
  switch (s) {
    case "jaillit": case "cadran": case "efface0": case "vieille": case "allume": case "annonce": case "sort": return s === "vieille" ? [] : cuisine(d, T, s);
    case "jure": case "hesite": case "honte": return chambre(d, T, s);
    case "ecrit": case "mange": case "station": case "onde": return [];
    case "lahaut": { // il sort en courant : la bande file vers la colline
      const m = suit(trajet([[0, -1.7], [0, 0.98]], e.dehors - 0.42, 3.4, { ryFin: -0.1 }), T, EI, () => H_PER), k = k01(T, e.leve + 0.08, e.leve + 0.38); return [ilyes(m.p, m.ry, { ...m.pose, tete: [-0.12, -0.42 * k, 0], bd: mixM(m.pose.bd, [-2.35, 0.2, -0.25], k), bg: mixM(m.pose.bg, [-0.3, 0.5, -0.7], k) }, F("grand", "haut", "o", [0, -0.6], JO), { ouv: 1, etat: { saisit: ["porte"] } })];
    }
    case "velo": return [cycliste(d, T)];
    case "porte": { // chacun d'un côté : dos à la porte, assis par terre
      const w = 0.05 * Math.sin(T * 1.1), pq = k01(T, e.c("porte") + 2.5, e.c("porte") + 3.0), a = (h: number, ech: number, g: number): Pose => ({ ...assisSur(T, 0.04, ech, g), jg: [-2.12, 0.06, 1.62], jd: [-1.95, 0.1, 1.3], torse: -0.04, bg: [-1.05, -0.2, -0.75], bd: [-0.95, -0.2, -0.85], tete: [h, 0.32, 0], pg: 0, pd: 0 });
      const pi: V3 = [-0.62, 0, 0.42], pk: V3 = [0.66, 0, 0.42]; return [ilyes(pi, -0.95, a(0.42 + w + 0.3 * pq, EI, 1), F("bas", "triste", "triste", [0.3 * pq, 0.5], JO), { posture: "assis" }), karim(pk, 0.95, a(-0.42 - w - 0.3 * pq, EK, 2), F("bas", "triste", "ferme", [-0.3 * pq, 0.5]), { posture: "assis" })];
    }
    case "anniv": { // seul devant le gâteau de son petit frère : il souffle
      const so = fen(T, e.souffle - 0.3, e.souffle, e.souffle + 0.35, e.souffle + 0.8), p: V3 = [0, 0, -0.72], a = k01(T, e.souffle + 0.8, e.souffle + 1.2); return [karim(p, 0, { ...assisSur(T, ASSISE(EK) + 0.04, EK, 2, { bg: [-0.95, 0.12, -0.95], bd: [-0.95, 0.12, -0.95] }), torse: 0.04 + 0.24 * so, tete: [0.03 * Math.sin(T * 2), 0.1 + 0.05 * so + 0.12 * a, 0] }, F(so > 0.5 ? "joie" : a > 0.4 ? "bas" : "normal", "triste", so > 0.3 ? "o" : "sourire", [0, 0.6], []), { posture: "assis", ouv: dit(d, T, 8, 0, 3), etat: { saisit: ["table", "chaise", "pied de table"] } })];
    }
    case "devant": { const f = k01(T, e.front, e.front + 0.5), r = fen(T, e.c("devant") + 0.35, e.c("devant") + 0.8, e.front - 0.35, e.front), V = autoP(); return [auVolant(V.M, V.ry, T, { tete: [0.75 * r, mel(0.02, 0.42, f), 0], torse: mel(0.04, 0.34, f), face: f > 0.5 ? F("ferme", "triste", "triste", [0, 0.3]) : F("normal", "triste", "ferme", [0.5 * r, 0]), ouv: dit(d, T, 8, 4, 11) })]; }
    case "pouce": { // le pouce au-dessus d'« envoyer » ; il ferme les yeux
      const p: V3 = [-0.1, 0, 0.12], f = k01(T, e.ferme, e.ferme + 0.25), tr0 = 0.05 * Math.sin(T * 15) * (1 - f), po: Pose = { ...assisSur(T, 0.66, EK, 2), torse: 0.1 + 0.05 * f, tete: [0.02, mel(0.3, 0.16, f), 0.04], bg: [-0.72, -0.12, -1.35], bd: [-0.9 + 0.12 * f, -0.4, -1.45 + tr0] };
      return [karim(p, 0, po, F(f > 0.5 ? "ferme" : "bas", "triste", f > 0.5 ? "triste" : "ferme", [0, 0.5], [], f > 0.5 ? 1 : 0), { posture: "assis", ouv: dit(d, T, 8, 12, 13), etat: { saisit: ["~couette", "lit"] }, plus: (L, sq) => telephone(L, sq, "g", 1, [-1.1, 0, 0], [-0.12, 0, 0]) })];
    }
    case "vallee": case "autoradio": case "demitour": return vallee(d, T);
    case "etreinte": case "question": return aube(d, T, s);
    default: return station(d, T, s);
  }
}
export const autoP = (): { M: M4; ry: number } => ({ M: tr(null, [1.25, 0, 7.4], [0, -0.42, 0]), ry: -0.42 });
/** Hors du film : les poses des deux miniatures. */
function minis(T: number): ActeurM[] {
  if (T < 210) { const p: V3 = [0.42, 0, -0.35]; return [ilyes(p, -0.12, tenue(p, -0.12, EI, { ...debout(0, 1), torse: -0.02, tete: [-0.08, -0.02, 0.05], bg: G.tete(0.1), bd: G.tete(0.1) }, 0), F("grand", "haut", "o", [-0.55, 0.5], JO), { ouv: 2 })]; }
  const p: V3 = [P_AS[0], 0.5, P_AS[2]]; return [ilyes(p, 0, assisC(0, { torse: 0.12, tete: [0.0, 0.08, -0.06], bg: [-1.6, 0.8, -1.35], bd: [-1.6, 0.8, -1.35] }), F("grand", "haut", "o", [0, 0.5], JO), { posture: "debout", ouv: 2, etat: { enLair: true, saisit: ["boite", "caisse"] } })];
}
/** Main posée : point de la main d'un acteur (pour y accrocher une bande). */
export const mainP = (sq: Sq, c: "g" | "d"): V3 => pt(mainDe(sq, c), [0, 0, 0.12]);
void ECH_X; void sp; type _L = ListeO;
