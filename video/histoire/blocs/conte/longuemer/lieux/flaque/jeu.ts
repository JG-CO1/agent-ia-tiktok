/**
 * Lieu « flaque » : qui joue, où, et avec quel geste, plan par plan ; et tout ce qui dépend du même instant (la lueur, le trouble de l'eau, la vague). PUR.
 * Tout le monde fait face à la mer (ry = π) : la gauche du garçon est donc vers −x, à DROITE de l'image quand la caméra est côté mer. Lou est toujours à sa gauche.
 */
import type { Donnees } from "../../temps";
import { dit } from "../../temps";
import { PI, borne, debout, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, mixP, plante, respire, saisir, suit, squelette, trajet, type P2 } from "../../../physique/mouvement";
import { retro, surRocher } from "../../../plage/poses";
import { D_COUPS, ECH, F, FACE, FACE_MER, ROCHER_MERE, lampePoche, paume, perso, recule, troisCoups, type ActeurM, type Face } from "../../commun";
import { H, K, deb, ouDe, type Ou, type Seg } from "./coupe";
import { FLAQUES, YF, Y_EAU, solF, surEau } from "./formes";
import { auPoignet, carnet, doigts, gouter, loupe, mMiroir, type Doigt, type Sq } from "./objets";

const EG = ECH.garcon, EL = ECH.lou, PEAU_G = "#EBC29E", PEAU_L = "#C98E66";
/** Où se tiennent le garçon et Lou, au bord de la flaque côté ville (ils la regardent, la mer est devant). */
export const pG = (ou: Ou): V3 => { const f = FLAQUES[ou]; return [f.c[0] + (ou === "compte" ? 1.0 : ou === "lou" || ou === "miroir" ? 0.85 : 0.55), YF, f.c[1] + f.rz * 1.1 + 0.55]; };
export const pL = (ou: Ou): V3 => { const f = FLAQUES[ou]; return [f.c[0] - (ou === "compte" ? 1.0 : 0.85), YF, f.c[1] + f.rz * 1.1 + 0.55]; };
/** Lou à plat ventre, un peu en biais (ses bottes du côté des rochers) : on voit tout son corps, et pas seulement sa tête. */
const BIAIS = -0.5;
export const pVentre = (ou: Ou): V3 => { const p = pL(ou); return [p[0] - 0.8, YF + 0.21, p[2] + 0.75]; };
/** Le point jaune, à la surface. */
export const POINT = (ou: Ou): V3 => (ou === "s1" ? surEau(ou, -0.3, 0.02) : ou === "s2" ? surEau(ou, -0.38, 0.0) : ou === "s3" ? surEau(ou, -0.26, 0.02) : surEau(ou, 0.0, 0.25));

// ------------------------------------------------------------------ Les poses de base
type Gs = { bg?: Mb; bd?: Mb; tete?: [number, number, number?]; torse?: number; roulis?: number };
const MER = FACE_MER;
/** La tête ne se fige jamais : un léger flottement par-dessus la pose demandée. */
const vit = (h: [number, number, number?], T: number, g: number): [number, number, number] => [h[0] + 0.03 * Math.sin(T * 1.3 + g), h[1] + 0.02 * Math.sin(T * 1.7 + 2 * g), (h[2] ?? 0) + 0.015 * Math.sin(T * 0.9 + g)];
/** Accroupi, pieds bien à plat, avant-bras sur les genoux. `k` : 0 debout → 1 accroupi (à étaler sur 0,3 s au moins). */
function accroupi(p: V3, ech: number, T: number, g: number, k: number, o: Gs = {}): Pose {
  const s = Math.sin(T * 1.6 + g) * 0.022, bas: Pose = { ...debout(T, g), y: -0.5, torse: 0.4 + s, tete: [0.04 * Math.sin(T * 0.7 + g), 0.22, 0], bg: [-0.95 + s, 0.06, -0.8], bd: [-0.95 - s, 0.06, -0.8], ...o }; bas.tete = vit(bas.tete as [number, number, number?], T, g); bas.torse = (bas.torse ?? 0) + (o.torse === undefined ? 0 : s * 0.8);
  return plante(p, MER, ech, mixP({ ...debout(T, g), ...(k < 1 ? { tete: o.tete ?? [0, 0.2, 0] } : {}) }, bas, lisse(k)), mel(0.23, 0.27, k));
}
const pose = (p: V3, ech: number, T: number, g: number, o: Gs = {}): Pose => plante(p, MER, ech, respire({ ...debout(T, g), y: -0.012 - 0.01 * Math.sin(T * 1.1 + g), roulis: 0.02 * Math.sin(T * 0.9 + g), ...o, ...(o.tete ? { tete: vit(o.tete, T, g) } : {}) }, T, g), 0.23);
/** Assis dans le sable, genoux relevés. */
const assis = (T: number, ech: number, g: number, o: Gs = {}): Pose => { const p = assisSur(T, 0.03, ech, g); return { ...p, torse: 0.16 + 0.012 * Math.sin(T * 1.5 + g), tete: [0, 0.12, 0], bg: [-1.05, 0.0, -0.5], bd: [-1.05, 0.0, -0.5], ...o, ...(o.tete ? { tete: vit(o.tete, T, g) } : {}) }; };

type Tenue = { casse?: boolean; k?: number; main?: (L: Parameters<typeof auPoignet>[0], sq: Sq, T: number) => void };
const garcon = (p: V3, q: Pose, f: Face, o: Partial<ActeurM> & Tenue & { rx?: number } = {}): ActeurM => { const { casse, k, main, ...r } = o; return perso("garcon", p, MER, q, f, { ...r, plus: (L, sq, T) => { auPoignet(L, sq as Sq, !!casse, k ?? 0.05); main?.(L, sq as Sq, T); } }); };
const lou = (p: V3, q: Pose, f: Face, o: Partial<ActeurM> & Tenue & { rx?: number; ry?: number } = {}): ActeurM => { const { main, casse, k, ry, ...r } = o; void casse; void k; return perso("lou", p, ry ?? MER, q, f, { ...r, plus: main ? (L, sq, T) => main(L, sq as Sq, T) : undefined }); };
/** Maman, minuscule, sur ses rochers : elle regarde l'horizon. */
const maman = (T: number): ActeurM => perso("mere", ROCHER_MERE, MER, surRocher(T, 0.55), FACE.loin, { posture: "assis", etat: { fond: true } });

// ------------------------------------------------------------------ La lueur, l'eau, la vague
/** Un seul des trois coups du signal (le même éclat que `troisCoups`, posé sur le mot). */
const PAS = D_COUPS / 3;
const coupA = (T: number, t0: number): number => (T >= t0 && T < t0 + PAS ? troisCoups(T, t0) : 0);
/** Force de la lueur 0..1. Les soirs : elle est là, sans bouger ; dans « Compte ! », elle bat le signal de papa. */
export function lueurA(d: Donnees, T: number): number {
  const s = H.seg(d, T), k = K(d), calme = 0.9 + 0.1 * Math.sin(T * 1.9);
  if (s === "FLA-1" || s === "FLA-2") return 0;
  if (s === "FLA-3") return k01(T, k.vu - 0.15, k.lumiere + 0.25) * calme;
  if (s === "FLA-8") return k01(T, k.revenue - 0.25, k.revenue + 0.2) * calme;
  if (s.startsWith("FLA")) return calme;
  if (s === "RET-10" || s === "RET-11") return calme * (1 - k01(T, k.grogne - 0.05, k.grogne + 0.35));
  if (s.startsWith("RET")) return s === "RET-12" || s === "RET-13" || s === "RET-14" ? 0 : calme;
  if (s === "CPT-3" || s === "CPT-4") return troisCoups(T, k.elle + 0.12);
  if (s === "CPT-6") return coupA(T, k.un - 0.02) + coupA(T, k.deux - 0.02) + coupA(T, k.trois - 0.02);
  if (s === "CPT-8") return coupA(T, k.un2 - 0.02) + coupA(T, k.deux2 - 0.02) + coupA(T, k.trois2 - 0.02);
  if (s === "CPT-11") return troisCoups(T, k.je - 0.02);
  return 0;
}
/** Combien de coups sont passés : les doigts qui comptent. */
export function comptes(d: Donnees, T: number, serie: 1 | 2): number { const k = K(d), q = serie === 1 ? [k.un, k.deux, k.trois] : [k.un2, k.deux2, k.trois2]; return q.reduce((s, t0) => s + k01(T, t0 - 0.02, t0 + 0.26), 0); }
/** Tremblement de l'eau : une petite houle de vent, plus forte quand on y touche, qui meurt quand il ne respire plus. */
export function houleA(d: Donnees, T: number): number {
  const s = H.seg(d, T), k = K(d), b = 0.016;
  if (s === "FLA-6" || s === "FLA-7") return b + 0.09 * k01(T, touche(d) - 0.02, touche(d) + 0.1) * Math.exp(-Math.max(0, T - touche(d)) * 2.6);
  if (s === "RET-10" || s === "RET-11" || s === "RET-12") return b + 0.05 * k01(T, k.la, k.grogne);
  if (s === "CPT-9") return b * (1 - k01(T, k.arrete, k.respirer + 0.35)); if (s === "CPT-10" || s === "CPT-11") return 0; return b;
}
/** Où il pose le doigt : la main vise ce point, le bout du doigt arrive à la surface. */
export const BOUT = (): V3 => { const g = pG("s1"); return [g[0] - 0.62, Y_EAU, g[2] - 0.9]; };
/** Son doigt touche l'eau. */
export const touche = (d: Donnees): number => deb(d, "FLA-6") + 0.34;
export const troubleA = (d: Donnees, T: number): number => { const s = H.seg(d, T); return s === "FLA-6" || s === "FLA-7" ? k01(T, touche(d), touche(d) + 0.12) * Math.exp(-Math.max(0, T - touche(d) - 0.12) * 3.4) : 0; };

/** Le poignet : 0 bras le long du corps → 1 devant les yeux. Il monte par paliers, « un peu plus », « encore un peu ». */
export function levee(d: Donnees, T: number): number {
  const k = K(d), pas: Array<[number, number, number]> = [[k.leve - 0.1, k.poignet + 0.35, 0.36], [k.peu - 0.05, k.haut + 0.15, 0.12], [k.haut + 0.3, k.mesPieds + 0.25, 0.12], [k.encore - 0.05, k.encore + 0.35, 0.12], [k.encorePeu, k.encorePeu + 0.45, 0.12], [k.vuT - 0.2, k.toits, 0.08], [k.vuD - 0.1, k.debut + 0.3, 0.08]];
  return pas.reduce((s, [a, b, e]) => s + e * k01(T, a, b), 0);
}
/** Ce que montre le miroir : 0 ses pieds → 1 les toits et le bout de dune. */
export const defile = (d: Donnees, T: number): number => borne((levee(d, T) - 0.36) / 0.6);
const BAS_G: Mb = [-0.35, 0.1, -0.7], HAUT_G: Mb = [retro()[0] - 0.1, -0.06, -1.42];
export const brasMiroir = (k: number): Mb => mixM(BAS_G, HAUT_G, k);
const poseMiroir = (d: Donnees, T: number, p: V3, o: Gs = {}): Pose => { const l = levee(d, T); return pose(p, EG, T, 0, { bg: brasMiroir(l), bd: [-0.12, 0.1, -0.25], tete: [mel(0.12, 0.2, l), mel(0.42, 0.04, l), 0], torse: 0.05, ...o }); };
/** Milieu du miroir, en monde, quand le bras est levé. */
export function pMiroir(d: Donnees, T: number): V3 { const p = pG("lou"); return pt(mMiroir(squelette(p, MER, poseMiroir(d, T, p), EG) as Sq), [0, 0.03, 0.2]); }
/** L'instant où le miroir casse. */
export const casse = (d: Donnees): number => K(d).casser + 0.12;
/** Chemin de la vague au sol : entre les flaques, puis dans la leur, jusque devant lui, sans le toucher. */
export const CHEMIN: P2[] = (() => { const g = pG("lou"); return [[-7.8, -8.2], [-5.6, -5.2], [-6.4, -2.4], [-3.9, 0.1], [-1.6, 0.9], [1.7, 0.5], [2.1, 2.2], [0.9, 3.5], [g[0] - 0.92, g[2] - 0.98]]; })();
/** La vague, fine comme un doigt : elle traverse toute la plage, se dresse, touche le miroir, et s'en retourne. */
export function vagueA(d: Donnees, T: number): Doigt | null {
  const s = H.seg(d, T), c = casse(d); if (s !== "RET-11" && s !== "RET-12" && s !== "RET-13" && s !== "RET-14") return null;
  const a0 = deb(d, "RET-11") - 0.35, arr = c - 0.62, a = T < arr ? mel(0.04, 1, borne((T - a0) / (arr - a0)) ** 1.08) : T < c + 1.0 ? 1 : 1 - 0.97 * lisse((T - c - 1.0) / 2.6), h = k01(T, arr - 0.02, c) * (1 - k01(T, c + 0.03, c + 0.55));
  return { sol: CHEMIN, cible: pMiroir(d, c), a, h, T, k: 1 };
}
/** Jusqu'où le sable a été mouillé. */
export function mouille(d: Donnees, T: number): number { const v = vagueA(d, T); return !v ? 0 : T > casse(d) - 0.62 ? 1 : v.a; }
/** La plage gronde : 0..1. */
export const gronde = (d: Donnees, T: number): number => { const k = K(d), s = H.seg(d, T); return s === "RET-10" || s === "RET-11" || s === "RET-12" ? k01(T, k.mer - 0.05, k.grogne + 0.1) * (1 - 0.65 * k01(T, k.vrai, k.vague + 0.3)) * (1 - k01(T, casse(d) - 0.1, casse(d) + 0.4)) : 0; };

// ------------------------------------------------------------------ Lou marche à reculons : la seule qui sache le faire avec grâce
/** Une danse : pas glissés, bras ouverts comme sur un fil, la tête qui penche à chaque pas, le buste qui ondule. */
function danse(L: P2[], fin: number, v: number, T: number): { p: V3; ry: number; pose: Pose } {
  const j = trajet([...L].reverse(), 0, v, { ry0: MER }), ph = (T - fin) * 5.4, b = 1 - k01(T, fin - 0.35, fin + 0.15), w = Math.sin(ph), haut: Partial<Pose> = { bg: [-0.32 + 0.2 * w, 1.12 * b + 0.12 + 0.16 * w * b, -0.28], bd: [-0.32 - 0.2 * w, 1.12 * b + 0.12 - 0.16 * w * b, -0.28], tete: [0.26 * w * b, 0.02 - 0.05 * b, 0.16 * w * b], roulis: 0.085 * w * b, torse: -0.05 * b };
  const m = recule({ j, t0: fin - j.t1, t1: fin }, T, EL, solF, { haut, g: 2 }); return { p: m.p, ry: m.ry, pose: m.pose };
}
/** Une main monde au bout du bras. */
const main = (sq: Sq, c: "g" | "d"): M4 => paume(sq as Parameters<typeof paume>[0], c);

// ------------------------------------------------------------------ Le jeu
export function jeu(d: Donnees, T: number): ActeurM[] {
  const s: Seg = H.seg(d, T), k = K(d), a0 = deb(d, s), ou = ouDe(s), G = pG(ou), B = pL(ou), bas = (x: number, y: number): Face["regard"] => [x, y];
  switch (s) {
    // ================================================================= La lueur
    case "FLA-1": { // il arrive du haut de la plage, les mains dans le dos ; maman est déjà sur ses rochers
      const m = suit(trajet([[G[0] + 0.5, G[2] + 3.9], [G[0], G[2] + 1.6], [G[0], G[2]]], a0 - 0.5, 1.25, { ryFin: MER }), T, EG, solF, { haut: { tete: [0.1 * Math.sin(T * 1.3), 0.2, 0] } });
      return [tourne(m.p, m.ry, m.pose, F("normal", "plat", "ferme", bas(0, 0.3))), maman(T)];
    }
    case "FLA-2": { // debout, puis il s'accroupit sur « à mes pieds »
      const q = k01(T, k.pieds - 0.55, k.pieds + 0.35); return [garcon(G, accroupi(G, EG, T, 0, q, { tete: [0.08 * Math.sin(T * 0.9), mel(0.34, 0.3, q), 0] }), F("bas", "plat", "ferme", bas(0, 0.4)))];
    }
    case "FLA-3": { // un point s'allume : il se penche, les yeux s'ouvrent
      const v = k01(T, k.vu - 0.05, k.lumiere + 0.1); return [garcon(G, accroupi(G, EG, T, 0, 1, { torse: mel(0.4, 0.56, v) + 0.01 * Math.sin(T * 1.6), tete: [mel(0, -0.16, v), mel(0.24, 0.16, v), 0.06 * v] }), v > 0.45 ? F("grand", "haut", "o", bas(-0.2, 0.35)) : F("bas", "plat", "ferme", bas(0, 0.4)))];
    }
    case "FLA-4": return [garcon(G, accroupi(G, EG, T, 0, 1, { torse: 0.52 + 0.01 * Math.sin(T * 1.6), tete: [-0.16 + 0.1 * k01(T, a0 + 0.5, a0 + 1.1), 0.2, 0.05] }), F("grand", "haut", "doux", bas(-0.2, 0.4)))];
    case "FLA-5": { // il lève le nez : devant, rien que la mer vide
      const v = k01(T, a0 + 0.1, a0 + 0.5); return [garcon(G, accroupi(G, EG, T, 0, 1, { torse: mel(0.5, 0.2, v), tete: [0.24 * Math.sin((T - a0) * 2.4), mel(0.2, -0.16, v), 0], bg: [-0.95, 0.06, -0.8], bd: mixM([-0.95, 0.06, -0.8], [-2.2, -0.25, -2.0], v) }), FACE.etonne)];
    }
    case "FLA-6": { // le bout du doigt sur l'eau
      const but = BOUT(), q0 = accroupi(G, EG, T, 0, 1, { torse: 0.88, tete: [-0.12, -0.12, 0] }), v = k01(T, a0 - 0.1, touche(d)) * (1 - 0.5 * k01(T, touche(d) + 0.12, touche(d) + 0.5));
      return [garcon(G, saisir(G, MER, EG, q0, { g: [but[0], but[1] + 0.32 * (1 - v), but[2]] }, 1), F("grand", "haut", "o", bas(-0.1, 0.4)), { main: (L, sq) => doigts(L, main(sq, "g"), 1, PEAU_G) })];
    }
    case "FLA-7": { // « derrière » : la tête commence à tourner… et s'arrête net
      const v = k01(T, k.derriere - 0.12, k.derriere + 0.28), g = 0.62 * v - 0.12 * k01(T, k.derriere + 0.5, k.derriere + 0.85); return [garcon(G, accroupi(G, EG, T, 0, 1, { torse: mel(0.5, 0.2, v), tete: [g, mel(0.2, -0.04, v), 0], bg: mixM([-0.95, 0.06, -0.8], [-0.75, 0.16, -0.95], v), bd: mixM([-0.95, 0.06, -0.8], [-0.75, 0.16, -0.95], v) }), v > 0.5 ? F("grand", "inquiet", "pince", bas(0.6, 0)) : F("grand", "haut", "ferme", bas(0, 0.3)))];
    }
    case "FLA-8": { // le lendemain, une autre flaque : il attend, le réveil à côté de lui ; elle revient
      const v = k01(T, k.revenue - 0.1, k.revenue + 0.25); return [garcon(G, accroupi(G, EG, T, 3, 1, { torse: mel(0.34, 0.56, v), tete: [mel(0.3 * k01(T, a0, a0 + 0.3), -0.14, v), mel(0.1, 0.18, v), 0], bg: mixM([-1.0, 0.0, -1.25], [-0.95, 0.06, -0.8], v), bd: mixM([-1.0, 0.0, -1.25], [-0.95, 0.06, -0.8], v) }), v > 0.4 ? F("grand", "haut", "sourire", bas(-0.2, 0.35)) : F("normal", "inquiet", "ferme", bas(0.2, 0.3)))];
    }
    case "FLA-9": { // et le jour d'après : assis, le menton sur les genoux, il pose un troisième coquillage
      const v = k01(T, k.apres - 0.5, k.apres - 0.05), q = assis(T, EG, 4, { torse: 0.26, tete: [-0.12, 0.14, 0.04] }); return [garcon(G, saisir(G, MER, EG, q, { d: [G[0] + 0.62, YF + 0.06 + 0.5 * (1 - v), G[2] - 0.62] }, 1), F("joie", "doux", "doux", bas(-0.2, 0.35)), { posture: "assis" })];
    }
    // ================================================================= Lou
    case "RET-1": {
      const m = danse([[B[0] - 3.1, B[2] - 3.9], [B[0] - 2.7, B[2] - 1.0], [B[0], B[2]]], k.lou + 0.12, 2.0, T);
      return [garcon(G, assis(T, EG, 0, { tete: [-0.42 * k01(T, a0 + 0.15, a0 + 0.6), 0.08, 0] }), F("joie", "haut", "doux", bas(-0.5, 0.05)), { posture: "assis" }), lou(m.p, m.pose, F("joie", "haut", "sourire", bas(0, 0)), { ry: m.ry, etat: { recule: true } })];
    }
    case "RET-2": { // « ma meilleure amie » : le goûter passe d'une épaule à l'autre, sans quitter l'eau des yeux
      const v = k01(T, a0 + 0.1, a0 + 0.5), pr = k01(T, a0 + 0.42, a0 + 0.62), m = k01(T, a0 + 0.62, a0 + 1.05), milieu: V3 = [mel(-0.35, 0.05, v) + G[0] - 0.85, YF + mel(0.95, 1.12, v), G[2] - 0.5], apres: V3 = [G[0] - 0.2, YF + 0.62, G[2] - 0.82], b: V3 = [mel(milieu[0], apres[0], m), mel(milieu[1], apres[1], m), mel(milieu[2], apres[2], m)];
      const gG = saisir(G, MER, EG, assis(T, EG, 0, { tete: [-0.16, 0.1, 0] }), { g: [b[0] + 0.24 - 0.1 * m, b[1], b[2] - 0.04] }, v), gL = saisir(B, MER, EL, assis(T, EL, 2, { tete: [0.16, 0.08, 0.05] }), { d: [milieu[0] - 0.26, milieu[1], milieu[2] + 0.02] }, 1 - 0.8 * m); void pr;
      return [garcon(G, gG, F("joie", "doux", "sourire", bas(-0.4, 0.2)), { posture: "assis" }), lou(B, gL, F("joie", "haut", "sourire", bas(0.3, 0.1)), { posture: "assis", main: (L, sq) => { if (m < 0.03) gouter(L, tr(main(sq, "d"), [0, 0, 0], [-0.5, 1.4, 0])); } })].map((a, i) => (i === 0 && m >= 0.03 ? garcon(G, gG, F("joie", "doux", "sourire", bas(-0.4, 0.2)), { posture: "assis", main: (L, sq) => gouter(L, tr(main(sq, "g"), [0, 0, 0], [-0.5, -1.4, 0]), true) }) : a));
    }
    case "RET-3": { // « Et si c'était quelqu'un ? » : elle le dit à l'eau ; il s'arrête de mâcher
      const parle = dit(d, T, 4, 100, 103), v = k01(T, k.quelquun - 0.05, k.quelquun + 0.3), q = assis(T, EL, 2, { torse: 0.3, tete: [0.12, 0.14, 0.07 * Math.sin(T * 2.2)], bd: mixM([-1.05, 0, -0.5], [-1.25, -0.06, -0.62], k01(T, a0, a0 + 0.35)) });
      return [garcon(G, assis(T, EG, 0, { torse: mel(0.18, 0.08, v), tete: [mel(-0.05, -0.26, v), mel(0.16, 0.02, v), 0], bg: [-1.25, 0, -1.2] }), v > 0.5 ? F("grand", "haut", "pince", bas(-0.3, 0.1)) : F("normal", "doux", "ferme", bas(-0.1, 0.3)), { posture: "assis", main: (L, sq) => gouter(L, tr(main(sq, "g"), [0, 0, 0], [-0.4, 0, 0]), true) }), lou(B, q, F("grand", "haut", "ferme", bas(0.2, 0.3)), { posture: "assis", ouv: parle, main: (L, sq) => doigts(L, main(sq, "d"), 1, PEAU_L) })];
    }
    case "RET-4": { // l'enquête : la loupe, le carnet
      const P = POINT(ou), w = 0.12 * Math.sin((T - a0) * 2.6), qL = saisir(B, MER, EL, accroupi(B, EL, T, 2, 1, { torse: 0.6, tete: [0.14 + w, -0.02, 0] }), { d: [P[0] - 0.24 + w, Y_EAU + 0.46, B[2] - 0.92] }, 1);
      const qG = saisir(G, MER, EG, accroupi(G, EG, T, 0, 1, { torse: 0.3, tete: [-0.1, 0.34 - 0.16 * k01(T, a0 + 0.7, a0 + 1.0), 0] }), { g: [G[0] - 0.12, YF + 0.62, G[2] - 0.86], d: [G[0] + 0.16 + 0.05 * Math.sin(T * 11), YF + 0.74, G[2] - 0.9 + 0.03 * Math.sin(T * 17)] }, 1);
      return [garcon(G, qG, F("bas", "colere", "pince", bas(0, 0.4)), { main: (L, sq) => carnet(L, tr(main(sq, "g"), [0, 0, 0], [1.1, 0, 0]), main(sq, "d")) }), lou(B, qL, F("grand", "haut", "o", bas(0.2, 0.5)), { main: (L, sq) => loupe(L, tr(main(sq, "d"), [0, 0, 0], [0.9, 0, 0])) })];
    }
    case "RET-5": { // elle montre son poignet : il comprend
      const v = k01(T, k.retro - 0.55, k.retro - 0.15), w = k01(T, k.retro - 0.2, k.retro + 0.35), cible = pt(mMiroir(squelette(G, MER, poseMiroir(d, k.leve - 0.2, G, { bg: [-0.85, 0.1, -1.05] }), EG) as Sq), [0, 0.03, 0.2]);
      return [garcon(G, pose(G, EG, T, 0, { bg: mixM(BAS_G, [-0.85, 0.1, -1.05], v), bd: [-0.05, 0.1, -0.2], tete: [mel(0, 0.12, v), mel(0.16, 0.44, v), 0], torse: 0.04 }), w > 0.5 ? F("grand", "haut", "sourire", bas(0.1, 0.5)) : F("normal", "inquiet", "ferme", bas(0, 0.2)), { k: 0.0 }), lou(B, saisir(B, MER, EL, pose(B, EL, T, 2, { tete: [0.34, 0.16, 0], bg: [-0.3, 0.45, -1.5] }), { d: [cible[0] - 0.42, cible[1] - 0.02 + 0.02 * Math.sin(T * 7), cible[2] + 0.02] }, v), F("joie", "haut", "sourire", bas(0.4, 0.2)), { main: (L, sq) => doigts(L, main(sq, "d"), 1, PEAU_L) })];
    }
    case "RET-6": case "RET-8": { // centimètre par centimètre
      const tr0 = 0.01 * Math.sin(T * 23); return [garcon(G, poseMiroir(d, T, G, { bg: brasMiroir(levee(d, T) + tr0) }), F("grand", "inquiet", "pince", bas(0.1, 0.25)), { k: defile(d, T) }), lou(B, pose(B, EL, T, 2, { torse: 0.12, tete: [0.42, 0.06 + 0.05 * Math.sin(T * 1.7), 0], bg: [-0.95, -0.12, -1.75], bd: [-0.95, -0.12, -1.75] }), F("grand", "haut", "pince", bas(0.4, 0.1)))];
    }
    case "RET-7": case "RET-9": { const p: V3 = [G[0] + 0.5, G[1], G[2]]; return [perso("garcon", p, MER, pose(p, EG, T, 0, { bd: [-0.1, 0.1, -0.2], bg: [0.45, 0.02, -0.7], tete: [0, 0, 0] }), F("grand", "inquiet", "pince"), { etat: { fond: true } })]; } // dans le miroir : ses chaussures (le bras qui tient le miroir est derrière lui, hors du reflet)
    case "RET-10": { // la mer grogne : le sable tremble, ils se serrent
      const g = gronde(d, T), v = k01(T, k.mer - 0.05, k.mer + 0.3), t1 = 0.016 * g * Math.sin(T * 47), t2 = 0.016 * g * Math.sin(T * 53 + 1);
      return [garcon(G, flechit(G, MER, EG, poseMiroir(d, k.dune, G, { roulis: t1, tete: [0.1 * (1 - v), mel(0.04, -0.12, v), t2], bd: mixM([-0.12, 0.1, -0.25], [-0.5, 0.45, -1.1], v) }), 0.1 * v), v > 0.4 ? FACE.peur : F("grand", "haut", "o", bas(0.1, 0)), { k: 1 }), lou(B, flechit(B, MER, EL, pose(B, EL, T, 2, { roulis: t2, torse: -0.06 * v, tete: [mel(0.4, 0.08, v), -0.1 * v, t1], bg: mixM([-0.95, -0.12, -1.75], [-0.6, 0.55, -0.9], v), bd: mixM([-0.95, -0.12, -1.75], [-0.9, 0.35, -1.0], v) }), 0.12 * v), v > 0.4 ? FACE.peur : F("grand", "haut", "pince", bas(0.4, 0.1)))];
    }
    case "RET-11": case "RET-12": { // il ne bouge plus, le bras devant lui ; la vague passe à côté de ses pieds
      const c = casse(d), g = gronde(d, T), u = k01(T, c - 0.02, c + 0.24), re = u * (1 - 0.6 * k01(T, c + 0.5, c + 1.1)), t1 = 0.012 * g * Math.sin(T * 47), suivre = s === "RET-11" ? mel(-0.35, 0.3, k01(T, a0, a0 + 2)) : mel(0.3, 0.12, k01(T, a0, c));
      const qG = flechit(G, MER, EG, poseMiroir(d, k.dune, G, { roulis: t1, torse: 0.05 - 0.12 * re, tete: [s === "RET-11" ? suivre : 0.16, mel(0.14, 0.02, u), 0.05 * re], bd: mixM([-0.5, 0.45, -1.1], [-0.9, 0.7, -1.2], u) }), 0.1 - 0.02 * u);
      return [garcon(G, qG, T > c ? F("ferme", "inquiet", "pince") : F("grand", "inquiet", "o", bas(s === "RET-11" ? 0.4 : 0.1, 0.35)), { casse: T > c, k: 1 }), lou(B, flechit(B, MER, EL, pose(B, EL, T, 2, { roulis: -t1, torse: -0.05 - 0.1 * u, tete: [suivre, 0.06, 0], bg: mixM([-0.6, 0.55, -0.9], [-1.55, -0.3, -2.15], u), bd: mixM([-0.9, 0.35, -1.0], [-1.55, -0.3, -2.15], u) }), 0.12), F("grand", "inquiet", "o", bas(0.4, 0.2)))];
    }
    case "RET-13": { // juste le miroir : il est sec, la coque est vide ; il passe le doigt dessus
      const v = k01(T, a0 - 0.1, a0 + 0.35), q = poseMiroir(d, k.dune, G, { bg: mixM(HAUT_G, [-1.05, -0.12, -1.35], v), tete: [0.16, mel(0.06, 0.26, v), 0], torse: 0.06 }), c = pt(mMiroir(squelette(G, MER, q, EG) as Sq), [0.02 * Math.sin(T * 5), 0.03, 0.24]);
      return [garcon(G, saisir(G, MER, EG, q, { d: [c[0] + 0.12, c[1] - 0.02, c[2] + 0.02] }, k01(T, a0 + 0.05, a0 + 0.8)), F("grand", "triste", "ferme", bas(0.1, 0.35)), { casse: true, main: (L, sq) => doigts(L, main(sq, "d"), 1, PEAU_G) }), lou(B, pose(B, EL, T, 2, { torse: 0.1, tete: [0.4, 0.14, 0], bg: [-1.35, -0.3, -2.05], bd: [-1.35, -0.3, -2.05] }), F("grand", "inquiet", "ferme", bas(0.4, 0.2)))];
    }
    case "RET-14": { // un avertissement : ils regardent la mer, toute calme
      const v = k01(T, a0, a0 + 0.55); return [garcon(G, poseMiroir(d, k.dune, G, { bg: mixM([-1.05, -0.12, -1.35], [-0.3, 0.1, -0.75], v), bd: [-0.1, 0.1, -0.25], tete: [0, mel(0.26, -0.04, v), 0], torse: 0.03 }), F("grand", "inquiet", "ferme", bas(0, -0.1)), { casse: true }), lou(B, pose(B, EL, T, 2, { tete: [mel(0.4, 0.06, v), -0.02, 0.05], bg: mixM([-1.35, -0.3, -2.05], [-0.05, 0.08, -0.15], v), bd: mixM([-1.35, -0.3, -2.05], [-0.35, 0.34, -0.5], v) }), F("normal", "inquiet", "ferme", bas(0, -0.1)))];
    }
    // ================================================================= « Compte ! »
    case "CPT-1": { // la troisième idée : elle file devant, un doigt en l'air ; il la suit
      const mL = suit(trajet([[B[0] - 0.5, B[2] + 4.6], [B[0], B[2]]], a0 - 0.55, 1.9, { ryFin: MER }), T, EL, solF, { haut: { bd: mixM([-0.4, 0.1, -0.7], [-2.85, 0.06, -0.12], k01(T, k.troisieme - 0.15, k.troisieme + 0.25) * (1 - 0.8 * k01(T, k.eue, k.eue + 0.4))), tete: [0.22 * k01(T, k.louA - 0.1, k.louA + 0.25), 0.02, 0] } }), mG = suit(trajet([[G[0] + 0.7, G[2] + 5.4], [G[0], G[2]]], a0 - 0.45, 1.95, { ryFin: MER }), T, EG, solF, { haut: { tete: [-0.16, 0.05, 0] }, g: 1.4 });
      return [tourne(mG.p, mG.ry, mG.pose, F("normal", "haut", "ferme", bas(-0.4, 0.1)), "garcon"), tourne(mL.p, mL.ry, mL.pose, F("joie", "haut", "sourire", bas(0, 0.1)), "lou", (L, sq) => { if (T > k.troisieme - 0.1 && T < k.eue + 0.1) doigts(L, main(sq, "d"), 3 * k01(T, k.troisieme, k.troisieme + 0.25), PEAU_L); })];
    }
    case "CPT-2": { const q = k01(T, a0 - 0.12, a0 + 0.45), v = k01(T, k.flaque2 - 0.3, k.flaque2 + 0.1); return [garcon(G, accroupi(G, EG, T, 0, k01(T, a0 + 0.35, a0 + 0.95), { torse: 0.42, tete: [-0.18, 0.2, 0] }), F("normal", "haut", "ferme", bas(-0.2, 0.3)), { casse: true }), lou(B, accroupi(B, EL, T, 2, q, { torse: 0.5, tete: [0.12, 0.2, 0], bd: mixM([-0.95, 0.06, -0.8], [-1.05, -0.12, -0.25], v) }), F("grand", "doux", "pince", bas(0.2, 0.4)), { main: (L, sq) => doigts(L, main(sq, "d"), 1, PEAU_L) })]; }
    case "CPT-3": { // « Elle s'allume pas n'importe comment. » : elle parle à l'eau, son doigt bat la mesure
      const p = dit(d, T, 4, 211, 215), b = lueurA(d, T); return [garcon(G, accroupi(G, EG, T, 0, 1, { torse: 0.46 + 0.06 * k01(T, a0 + 0.2, a0 + 0.7), tete: [-0.12, 0.18, 0] }), F("grand", "haut", "ferme", bas(-0.2, 0.35)), { casse: true }), lou(B, accroupi(B, EL, T, 2, 1, { torse: 0.48, tete: [0.2, 0.14, 0.05 * Math.sin(T * 3)], bd: [-1.05 - 0.14 * b, -0.12, -0.25 - 0.12 * b] }), F("grand", "colere", "ferme", bas(0.3, 0.3)), { ouv: p, main: (L, sq) => doigts(L, main(sq, "d"), 1, PEAU_L) })];
    }
    case "CPT-4": case "CPT-5": case "CPT-6": case "CPT-7": case "CPT-8": case "CPT-9": return compte(d, T, s, k, a0, G);
    case "CPT-10": { // la vieille lampe sort de sa poche
      const v = k01(T, a0 + 0.05, a0 + 0.55), u = k01(T, a0 + 0.55, a0 + 1.05), po: V3 = [G[0] + 0.42, YF + 0.52, G[2] - 0.02], ha: V3 = [G[0] + 0.14, YF + 0.66, G[2] - 0.9], q = accroupi(G, EG, T * 0.3, 0, 1, { torse: mel(0.5, 0.2, u), tete: [mel(-0.12, 0.02, v), mel(0.2, 0.36, v), 0] });
      return [garcon(G, saisir(G, MER, EG, q, { d: [mel(po[0], ha[0], u), mel(po[1], ha[1], u) + 0.14 * Math.sin(PI * u), mel(po[2], ha[2], u)], g: [G[0] - 0.16, YF + 0.58, G[2] - 0.86] }, 1), u > 0.4 ? F("grand", "triste", "o", bas(0, 0.45)) : F("grand", "haut", "ferme", bas(-0.1, 0.4)), { casse: true, main: (L, sq) => { if (v > 0.6) lampePoche(L, tr(main(sq, "d"), [0, 0, 0], [-0.5, 0, 0]), 0); } }), ventre(d, T, s, 3)];
    }
    default: { // CPT-11 : la flaque lisse comme un miroir, le signal, la lampe éteinte contre lui
      const q = accroupi(G, EG, T * 0.3, 0, 1, { torse: 0.2, tete: [-0.1 + 0.1 * k01(T, k.connais, k.connais + 0.4), 0.2, 0] }); return [garcon(G, saisir(G, MER, EG, q, { d: [G[0] + 0.14, YF + 0.66, G[2] - 0.9], g: [G[0] - 0.16, YF + 0.58, G[2] - 0.86] }, 1), F("grand", "triste", "doux", bas(-0.2, 0.35)), { casse: true, main: (L, sq) => lampePoche(L, tr(main(sq, "d"), [0, 0, 0], [-0.5, 0, 0]), 0) }), ventre(d, T, s, 3)];
    }
  }
}
/** Un personnage qui marche : orienté par son trajet, le rétroviseur au poignet. */
function tourne(p: V3, ry: number, q: Pose, f: Face, qui: "garcon" | "lou" = "garcon", main2?: (L: Parameters<typeof auPoignet>[0], sq: Sq, T: number) => void): ActeurM { return perso(qui, p, ry, q, f, { plus: (L, sq, T) => { if (qui === "garcon") auPoignet(L, sq as Sq, p[0] < -15, 0.05); main2?.(L, sq as Sq, T); } }); }
/** Lou à plat ventre, menton au ras de l'eau ; ses pieds battent l'air ; `n` doigts levés. */
function ventre(d: Donnees, T: number, s: Seg, n: number): ActeurM {
  const p = pVentre("compte"), g = 0.22 * Math.sin(T * 2.3), rx = 1.56, parle = s === "CPT-4" ? dit(d, T, 4, 216, 217) : 0, baisse = s === "CPT-7" ? k01(T, deb(d, s) + 0.1, deb(d, s) + 0.55) : 0, lisseEau = s === "CPT-9" || s === "CPT-10" || s === "CPT-11" ? 0.25 : 1;
  const q: Pose = { y: 0, torse: -0.05, tete: [0.8, -1.05 + 0.02 * Math.sin(T * 1.7), -0.8], jg: [0.06, 0.03, 1.15 + g * lisseEau], jd: [0.06, -0.02, 1.35 - g * lisseEau], bg: [-1.9, 0.3, -1.4], bd: [-1.9, 0.1, -1.2] }, ry = MER + BIAIS, tete = pt(squelette(p, ry, q, EL, rx).tete, [0, 0, 0]);
  const m = saisir(p, ry, EL, q, { g: [tete[0] - 0.42, YF + 0.08, tete[2] - 0.12], d: [tete[0] + 0.56, YF + 0.5 - 0.4 * baisse, tete[2] - 0.22] }, 1, rx);
  return lou(p, m, s === "CPT-4" ? F("grand", "haut", "ferme", [0.15, 0.1]) : F("grand", "haut", n > 2.6 ? "sourire" : "pince", [0.15, 0.1]), { rx, ry, posture: "couche", ouv: parle, main: (L, sq) => doigts(L, main(sq, "d"), n, PEAU_L) });
}
/** Les deux séries de trois coups : elle lève les doigts, il compte sur les siens, puis il ne respire plus. */
function compte(d: Donnees, T: number, s: Seg, k: ReturnType<typeof K>, a0: number, G: V3): ActeurM[] {
  const n1 = comptes(d, T, 1), n2 = comptes(d, T, 2), nL = s === "CPT-4" ? k01(T, k.compte - 0.1, k.compte + 0.2) * 0.9 : s === "CPT-5" ? 0.9 * (1 - k01(T, a0 + 0.2, a0 + 0.6)) : s === "CPT-6" ? n1 : s === "CPT-7" ? 3 * (1 - k01(T, a0 + 0.35, a0 + 0.7)) : s === "CPT-8" ? n2 : 3;
  const stop = s === "CPT-9" ? k01(T, k.arrete, k.arrete + 0.3) : 0, souffle = 0.018 * Math.sin(T * 2.6) * (1 - stop), v = s === "CPT-5" ? k01(T, a0, a0 + 0.6) : 1, creux = s === "CPT-7" ? k01(T, a0 + 0.1, a0 + 0.5) : 0;
  const q = accroupi(G, EG, T * (1 - stop) + k.arrete * stop, 0, 1, { torse: mel(0.46, 0.62, v) + souffle - 0.1 * creux, tete: [-0.14, 0.12 - 0.1 * creux + souffle, 0] }), main2 = s === "CPT-8" || s === "CPT-9" ? n2 : 0, r = s === "CPT-8" ? k01(T, a0, a0 + 0.35) : s === "CPT-9" ? 1 : 0;
  const f: Face = s === "CPT-9" ? F("grand", "haut", "pince", [-0.2, 0.35]) : s === "CPT-7" ? F("grand", "inquiet", "ferme", [-0.2, 0.3]) : lueurA(d, T) > 0.4 ? F("grand", "haut", "o", [-0.2, 0.35]) : F("grand", "haut", "ferme", [-0.2, 0.35]);
  return [garcon(G, saisir(G, MER, EG, q, { d: [G[0] + 0.62, YF + 0.72, G[2] - 0.6] }, r), f, { casse: true, main: (L, sq) => { if (r > 0.05) doigts(L, main(sq, "d"), main2, PEAU_G); } }), ventre(d, T, s, nL)];
}
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id)!;
