/** Mise en scène du lieu « varsovie » : qui est là, où, et ce qu'il fait, plan par plan. PUR. */
import type { Donnees } from "../../../atelier/temps";
import { debout, fen, G, lisse, mixM } from "../../../fleurs/poses";
import { trajet, type P2 } from "../../../physique/mouvement";
import { H, K, deb, type Seg } from "./coupe";
import { BERCEAU, BUREAU, CLASSE, TABLE } from "./decor-maison";
import { WAGON } from "./decor-dehors";
import { MANSARDE } from "./decor-gouv";
import { PORTE_SECRETE, VOL, solEscalier } from "./decor-secret";
import { ECH, GAMINS, QUI, ecoliere, eleve, etudiant, passant, poilu } from "./gens";
import { FACES as V, B, F, PI, alea, assis, bougie, doigt, k01, livreFerme, livreOuvert, mainDe, marche, mel, mel3, paume, pq, pt, saisir, serre, sp, squelette, tient, tr, tube, versLecteur, type ActeurM, type ListeO, type M4, type V3 } from "./outils";
import { PORTE, solPorte } from "./porte";
import { texLettre } from "../../toile";
import { texOeil } from "./toile";

type Sq = ReturnType<typeof squelette>;
type Jeu = (d: Donnees, T: number, k: ReturnType<typeof K>, a: number, b: number) => ActeurM[];
const E = ECH, EJ = ECH.jeune;
/** Tête (monde) d'un acteur. */
export const teteDe = (a: ActeurM): V3 => pt(a.sq.tete, [0, 0.4, 0]);

// ------------------------------------------------------------------ Trajets et instants partagés avec les plans et les objets
/** Le traîneau de la première image. */
export const xTraineau = (d: Donnees, T: number): number => -10.5 + 4.6 * (T - deb(d, "VAR-01"));
/** Maria dans la rue, la nuit. */
export const jNuit = (d: Donnees) => { const a = deb(d, "VAR-17"); return trajet([[-10.5, -3.9], [6, -3.9]], a - 1.1, 3.0); };
/** File des garçons qui entrent ; Maria est la dernière et s'arrête devant l'huissier. */
const jGarcon = (d: Donnees, i: number) => { const a = deb(d, "VAR-13"); return trajet([[0.5 * (i % 2 ? 1 : -1), 13], [0.35 * (i % 2 ? 1 : -1), 4], [0.3 * (i % 2 ? 1 : -1), 1], [0.7 * (i % 2 ? 1 : -1), -9]] as P2[], a - 4.6 + i * 0.78, 2.5); };
/** Avance du train : il démarre doucement. */
export const xTrain = (d: Donnees, T: number, s: Seg): number => { const u = Math.max(0, T - deb(d, s)); return s === "VAR-26" ? 0.35 * u * u + 0.25 * u : 0; };
export const jSoeur = { wagon: 1 };
/** Départ de Maria : elle avance de trois pas dans la vapeur, valise à la main. */
export const jQuai = (d: Donnees) => { const a = deb(d, "VAR-38"); return trajet([[-1.7, 0.35], [0.1, 0.45]], a - 0.35, 2.0, { ryFin: 0.32 }); };
/** Balle attrapée sans quitter le livre des yeux. */
export const balle = (d: Donnees, T: number): V3 => { const t1 = K(d).livres, m: V3 = [-1.42, 1.78, 1.62], u = Math.min(1, Math.max(0, (T - t1 + 0.55) / 0.55)); return [mel(-2.85, m[0], u), mel(1.75, m[1], u) + 1.5 * u * (1 - u) * 1.2, mel(0.95, m[2], u)]; };
const cercle = (r: number, tours: number, z0: number, sens = 1): P2[] => Array.from({ length: Math.round(18 * tours) + 1 }, (_, i) => { const a = sens * (i / 18) * 2 * PI; return [Math.sin(a) * r, z0 + Math.cos(a) * r * 0.86] as P2; });
const RONDE = cercle(2.05, 3, 2.5);
/** Pièce de monnaie qui tombe dans la pile, une tous les 0,42 s. */
export const sousTombes = (d: Donnees, T: number): number => Math.max(0, (T - deb(d, "VAR-27") - 0.2) / 0.42);
/** Hauteur d'un gros livre posé au n-ième rang. */
export const EP_LIVRE = 0.263;
export const livreY = (T: number, t0: number, n: number): number => MANSARDE.h + n * EP_LIVRE + 0.9 * (1 - k01(T, t0 - 0.2, t0)) ** 2;

// ------------------------------------------------------------------ Objets tenus
const bougieTenue = (cote: "g" | "d", h: number, on: (T: number) => number) => ({ plus: ((L: ListeO, sq: Sq, T: number) => { const p = pt(mainDe(sq, cote), [0, 0, 0.02]); bougie(L, [p[0], p[1] + 0.02, p[2]], h, on(T), T, 5, { r: 0.13 }); }) as ActeurM["plus"] });
const livreTenu = (cote: "g" | "d", ry: number, e = 0.85, c = "#7A2E2A", inc = 0.75) => ({ plus: ((L: ListeO, sq: Sq) => { const p = pt(mainDe(sq, cote), [0, 0, 0]); livreOuvert(L, versLecteur([p[0], p[1] + 0.12, p[2]], ry, inc), e, c, 0.3); }) as ActeurM["plus"] });

// ------------------------------------------------------------------ Les plans
const JEU: Record<Seg, Jeu> = {
  // ================================ Naissance
  "VAR-01": (d, T, k, a) => { const x = xTraineau(d, T); return [
    assis("cocher", [x - 0.55, 0.62, -1.0], PI / 2, 1, 0.42, QUI.cocher, V.neutre, T, { homme: true, figurant: true, etat: { glisse: true }, bg: [-0.95, -0.1, -0.7], bd: [-0.95, -0.1, -0.7], ...poilu("#6A5A4A", "longue") }),
    marche("p1", trajet([[9.5, -3.75], [0, -3.75]], a - 0.5, 1.7), T, 1, passant(2, true), V.neutre, { figurant: true }), marche("p2", trajet([[-11, 0.9], [4, 1.0]], a - 0.8, 1.9), T, 1.02, passant(3, false), V.neutre, { figurant: true, homme: true }), marche("p3", trajet([[-12.3, 1.2], [2.6, 1.3]], a - 0.8, 1.9), T, 0.62, QUI.jozef, V.doux, { figurant: true, homme: true }) ]; },
  "VAR-02": (d, T, k, a) => [
    assis("maman", [-1.4, 0, -0.12], 0.98, 1, 0.46, QUI.maman, V.doux, T, { torse: 0.14, regard: [0.2, 1.3, 0.85], mains: { g: [-0.52, 1.06, -0.36], d: [-0.52, 1.06, 0.3] } }),
    tient("papa", [0.66, 0, -1.62], -0.16, 1.03, QUI.papa, V.sourit, T, { homme: true, torse: 0.12, regard: [0.2, 1.35, 0.9], mains: { d: [0.3, 1.46, -0.9] }, km: k01(T, a - 0.4, a + 0.3), ...poilu("#6A5A48", "courte") }) ],
  "VAR-03": () => [],
  "VAR-04": (d, T, k) => { const J = [["zosia", QUI.zosia, -1.3, 0.14, 0.86, 0.66], ["jozef", QUI.jozef, -0.94, -0.74, 0.5, 0.62], ["bronia", QUI.petiteBronia, 0.94, -0.74, -0.5, 0.58], ["hela", QUI.hela, 1.26, 0.14, -0.86, 0.55]] as const;
    return [...J.map(([id, st, x, z, ry, e], i) => { const u = k01(T, k.tetes[i] - 0.16, k.tetes[i] + 0.12), saut = Math.sin(PI * Math.min(1, Math.max(0, (T - k.tetes[i]) / 0.5))) * 0.05, c = Math.sign(x);
      return tient(id, [x, 0, z], ry, e, st, u < 0.6 ? V.neutre : i % 2 ? V.rit : V.emue, T, { g: i, homme: id === "jozef", y: -0.52 * (1 - u) + saut, torse: 0.08 * u, regard: [c * -0.1, 1.15, 0.9], mains: { g: [c * 0.55, 1.07, z + (c < 0 ? 0 : 0.26)], d: [c * 0.55, 1.07, z + (c < 0 ? 0.26 : 0)] }, km: u }); }),
      tient("papa", [-1.0, 0, -2.05], 0.16, 1.03, QUI.papa, V.sourit, T, { homme: true, regard: [0, 1.5, 0.8], ...poilu("#6A5A48", "courte") }), tient("maman", [1.0, 0, -2.0], -0.16, 1, QUI.maman, V.doux, T, { g: 2, regard: [0, 1.5, 0.8], bg: [-0.5, -0.45, -1.5], bd: [-0.5, -0.45, -1.5] })]; },
  // ================================ Famille
  "VAR-05": (d, T, k, a, b) => { const q = k01(T, a + 0.2, a + 0.7), s = 0.09 * Math.sin((T - a) * 5); return [
    tient("papa", [-3.35, 0, -1.95], 0.62, 1.03, QUI.papa, V.sourit, T, { homme: true, regard: mel3([-0.4, 1.4, 1.0], [-1.6, 2.4, -2.9], 0.5 - 0.5 * Math.cos((T - a) * 1.6)), mains: { g: [-2.6 + s, 2.62 - 0.35 * q, -2.86] }, ...poilu("#6A5A48", "courte") }),
    tient("maman", [3.45, 0, -0.95], -0.85, 1, QUI.maman, V.doux, T, { regard: [-0.3, 1.3, -0.4], mains: { d: [2.66, 1.72, -1.26] } }),
    tient("maria", [-0.35, 0, -0.35], mel(-0.12, 0.6, k01(T, a + 0.7, a + 1.2)), 0.58, QUI.petite, V.emue, T, { regard: mel3([-3.4, 2.4, -1.9], [2.6, 1.8, -1.2], k01(T, a + 0.7, a + 1.2)), bg: mixM([-0.1, 0.1, -0.1], [-1.7, -0.1, -0.2], k01(T, a + 1.0, a + 1.4)), bd: [-0.5, -0.4, -1.6] }) ]; },
  "VAR-06": (d, T, k, a) => { const p: V3 = [1.35, 0, -2.12], e = 0.64, bas = k01(T, k.tout - 0.12, k.tout + 0.22), tete: [number, number, number] = [0.12 * Math.sin((T - a) * 2.2) * (1 - bas) + 0.55 * bas, 0.02 - 0.04 * bas, 0.1 * Math.sin((T - a) * 1.7) * (1 - bas)];
    const base = { ...debout(T), tete }, sq = squelette(p, 0, base, e), loupe: V3 = mel3(pt(sq.tete, [-0.19, 0.44, 0.78]), [1.02, 1.3, -1.5], bas), main: V3 = [loupe[0] - 0.02, loupe[1] - 0.29, loupe[2]];
    return [tient("maria", p, 0, e, QUI.petite, bas > 0.5 ? V.emue : V.sourit, T, { tete, mains: { d: main, g: [2.0 - 0.04 * Math.sin(T * 9), 1.62, -1.62] }, km: 1, plus: ((L: ListeO, q: Sq) => { const M = tr(null, loupe, [-0.05, 0.1 * (1 - bas), 0]); for (let i = 0; i < 14; i++) { const w = (i * 2 * PI) / 14; B(L, [Math.cos(w) * 0.2, Math.sin(w) * 0.2, 0], [0.1, 0.05, 0.06], "#C49C4A", "metal", [0, 0, w + PI / 2], M); }
      B(L, [0, -0.33, 0], [0.06, 0.26, 0.06], "#5A3422", "bois", undefined, M); pq(L, [0, 0, 0.012], [0.385, 0.385], texOeil("#F2D2B4", "#6E8290", 0.6 * Math.sin((T - a) * 3.1), Math.abs(T - a - 0.75) < 0.07), { M, alpha: true, rug: 0.4, opac: bas > 0.35 ? 0.1 : 1 }); void q; }) as ActeurM["plus"] })]; },
  // ================================ Le deuil
  "VAR-07": (d, T) => [assis("maria", [0, 0, -1.13], 0, E.enfant, TABLE.assise, QUI.onze, V.peine, T, { tete: [0.1 * Math.sin(T * 0.8), 0.22, 0], mains: { g: [0.27, 1.19, -0.62], d: [-0.2, 0.84, -0.78] } })],
  "VAR-08": (d, T, k) => [assis("maria", [0, 0, -1.13], -0.12, E.enfant, TABLE.assise, QUI.onze, V.grave, T, { regard: [-1.7, 1.55, -0.6], mains: { d: [-0.34, 1.19, -0.6], g: [0.27, 1.19, -0.62] } })],
  "VAR-09": () => [],
  "VAR-10": (d, T, k, a) => { const u = k01(T, k.lacher - 0.9, k.lacher + 0.1); return [assis("maria", [0, 0, -1.13], 0, E.enfant, TABLE.assise, QUI.onze, u > 0.5 ? F("normal", "triste", "ferme", [0.1, -0.1]) : F("bas", "triste", "ferme"), T, { tete: [mel(0.12, -0.1, u), mel(0.26, 0.02, u), mel(0.05, 0, u)], mains: { g: [mel(0.3, 0.24, k01(T, a + 0.5, a + 1.6)), 1.185, -0.58], d: [-0.22, 1.185, -0.6] } })]; },
  "VAR-11": (d, T, k, a) => { const p: V3 = [-3.05, 0, -1.35], ry = 0.62, u = k01(T, k.accroche - 0.55, k.accroche + 0.1), base = { ...debout(T), torse: mel(0.09, -0.02, u), tete: [mel(0.1, 0.0, u), mel(0.24, -0.08, u), 0] as [number, number, number] }, S = serre(p, ry, E.enfant, base, 1);
    return [tient("maria", p, ry, E.enfant, QUI.onze, u > 0.45 ? V.decide : V.peine, T, { bg: S.pose.bg, bd: S.pose.bd, torse: base.torse, tete: base.tete, plus: ((L: ListeO, sq: Sq) => livreFerme(L, tr(sq.torse, [0.02, 0.5, 0.3], [PI / 2, 0, 0.06]), [0.72, 0.17, 0.92], "#9A3E34")) as ActeurM["plus"] })]; },
  // ================================ L'école
  "VAR-12": (d, T, k) => { const u = k01(T, k.doigt - 0.5, k.doigt - 0.12), s = 0.05 * Math.sin(T * 13) * u; return [
    assis("maria", [CLASSE.places[0][0], 0, CLASSE.places[0][1]], 0, E.enfant, CLASSE.assise, QUI.onze, u > 0.5 ? V.sourit : V.concentre, T, { torse: 0.05 - 0.05 * u, tete: [0.12 * u, -0.1 * u, -0.05 * u], bd: mixM([-0.95, 0.02, -0.7], [-2.98 + s, 0.02, -0.06], u), mains: { g: [0.28, 1.05, 0.62] }, plus: ((L: ListeO, sq: Sq) => doigt(L, tr(sq.coudeD, [0, -0.44, 0.02]), 0.03, "#F2D2B4", 0.24)) as ActeurM["plus"] }),
    ...CLASSE.places.slice(1).map(([x, z], i) => (i === 0 || i === 4 ? null : assis(`e${i}`, [x, 0, z], 0, 0.7 - 0.02 * (i % 3), CLASSE.assise, ecoliere(i), i % 3 === 1 ? V.etonne : V.neutre, T, { g: i, figurant: true, regard: i < 2 ? [0, 2.2, 0.4] : [x * 0.5, 1.7, 4], mains: { g: [x + 0.26, 1.04, z + 0.5], d: [x - 0.26, 1.04, z + 0.5] } }))).filter((q): q is ActeurM => !!q) ]; },
  // ================================ « C'est non »
  "VAR-13": (d, T, k, a) => [
    ...Array.from({ length: 6 }, (_, i) => { const j = jGarcon(d, i); return marche(`g${i}`, j, T, 0.97 + 0.03 * (i % 2), etudiant(i), V.neutre, { homme: true, sol: (x, z) => solPorte(x, z - 0.13), g: i }); }).filter((q) => q.p[2] > -8.4),
    tient("huissier", [2.15, PORTE.seuil, 1.15], -0.55, 1.05, QUI.huissier, V.neutre, T, { homme: true, regard: [0, 2.6, 2.5], bg: [-0.5, -0.4, -1.5], bd: [-0.5, -0.4, -1.5], ...poilu("#8E8478", "moustache") }),
    marche("maria", trajet([[-3.4, 9.2], [-2.05, 5.4]], a - 0.2, 1.7, { ryFin: 2.72 }), T, EJ, QUI.jeune, V.emue, { sol: solPorte, regard: [0, 5, -1], haut: { bg: [-0.62, -0.32, -1.5], bd: [-0.62, -0.32, -1.5] }, plus: ((L: ListeO, sq: Sq) => livreFerme(L, tr(sq.torse, [0, 0.42, 0.36], [PI / 2, 0, 0]), [0.62, 0.16, 0.8], "#7A2E2A")) as ActeurM["plus"] }) ],
  "VAR-14": (d, T, k, a) => { const u = k01(T, k.non - 0.22, k.non + 0.04); return [tient("huissier", [0.1, PORTE.seuil, 0.35], 0.06, 1.05, QUI.huissier, F("plisse", "colere", "pince", [0, 0.3]), T, { homme: true, torse: 0.05 * u, tete: [0.06 + 0.2 * Math.sin((T - k.non) * 11) * fen(T, k.non, k.non + 0.1, k.non + 0.5, k.non + 0.7), 0.1, 0], bg: [0.15, 0.3, -0.4], bd: mixM([-0.3, 0.1, -0.4], [-1.5, 0.42, -0.75], u), ...poilu("#8E8478", "moustache") })]; },
  "VAR-15": (d, T, k, a, b) => { const u = k01(T, a + 0.5, b - 0.3); return [tient("maria", [0, PORTE.seuil, 1.5], PI, EJ, QUI.jeune, u > 0.5 ? F("grand", "triste", "pince") : F("grand", "inquiet", "o"), T, { torse: 0.04 + 0.04 * u, tete: [0, mel(-0.12, 0.06, u), 0], bg: mixM([-0.1, 0.1, -0.2], [-1.35, 0.05, -0.4], fen(T, a + 0.15, a + 0.5, b - 0.7, b - 0.3)), bd: [-0.62, -0.3, -1.5] })]; },
  "VAR-16": (d, T, k, a, b) => { const u = k01(T, a + 0.45, b - 0.35); return [tient("maria", [0.0, PORTE.seuil, 1.35], mel(0.95, 0.12, u), EJ, QUI.jeune, u > 0.6 ? V.decide : V.grave, T, { tete: [mel(0.3, -0.05, u), mel(0.24, -0.1, u), 0], bg: mixM([0, 0.08, -0.1], [-0.2, 0.2, -0.5], u), bd: mixM([0, 0.08, -0.1], [-0.2, 0.2, -0.5], u) })]; },
  // ================================ L'université volante
  "VAR-17": (d, T, k, a, b) => { const q = fen(T, a + 0.55, a + 0.8, a + 1.1, a + 1.35); return [marche("maria", jNuit(d), T, EJ, QUI.nuit, q > 0.4 ? F("grand", "inquiet", "pince") : V.decide, { amp: 0.7, haut: { tete: [0.75 * q, 0.04, 0], bg: [-0.72, -0.4, -1.55] }, plus: ((L: ListeO, sq: Sq) => { B(L, [0.1, 0.56, 0.36], [0.56, 0.68, 0.16], "#B0483A", "cuir", [0, 0, 0.16], sq.torse); B(L, [0.1, 0.575, 0.36], [0.52, 0.68, 0.1], "#EDE2C8", "papier", [0, 0, 0.16], sq.torse); B(L, [0.4, 0.6, 0.42], [0.34, 0.9, 0.08], "#566A92", "tissu", [0, 0, 0.2], sq.torse); }) as ActeurM["plus"] })]; },
  "VAR-18": (d, T, k, a) => { const arr = k.cachette[0] - 0.12, j = trajet([[-2.75, -0.35], [-0.45, -0.35], [1.15, -1.06]], a - 0.3, 3, { arrivee: arr, ryFin: 2.62 }), m = marche("maria", j, T, EJ, QUI.nuit, T < arr ? V.decide : T > k.ouvre ? V.emue : F("grand", "inquiet", "pince"), { sol: (x) => solEscalier(x + 0.12), amp: 0.6, haut: { bg: [-0.72, -0.4, -1.55] }, regard: T < arr ? [3.6, 1.9, -1.0] : T > k.ouvre - 0.05 ? [1.6, 2.3, -2.6] : [2.4 + 2 * fen(T, k.cachette[2] + 0.06, k.cachette[2] + 0.2, k.ouvre - 0.12, k.ouvre), 2.0, -1.6] });
    if (T < arr - 0.15) return [m]; const c = Math.max(...k.cachette.map((t) => fen(T, t - 0.1, t, t + 0.03, t + 0.12))), P = PORTE_SECRETE.main, u = fen(T, arr - 0.12, k.cachette[0] - 0.02, k.cachette[2] + 0.1, k.cachette[2] + 0.35), po = saisir(m.p, m.ry, EJ, m.pose, { d: [P[0], P[1], P[2] + 0.2 * (1 - c)] }, u); return [{ ...m, pose: po, sq: squelette(m.p, m.ry, po, EJ) }]; },
  "VAR-19": (d, T, k, a) => { const s = 0.12 * Math.sin((T - a) * 7), u = k01(T, k.volante - 0.05, k.volante + 0.3), haut: V3 = [1.6, 4.0, -1.6]; return [
    tient("prof", [2.4, 0, -2.5], -0.42, 1, QUI.prof, u > 0.5 ? V.sourit : V.neutre, T, { homme: true, regard: u > 0.5 ? haut : mel3([1.8, 2.0, 1.5], [-0.4, 1.9, -0.4], 0.5 + 0.5 * Math.sin((T - a) * 2)), mains: { g: [2.96, 2.3 + s, -2.8] }, ...poilu("#9A9084", "longue") }), ...classeSecrete(T, Math.min(u, 0.999), haut)]; },
  "VAR-20": (d, T, k) => { const u = k01(T, k.souffle - 0.05, k.souffle + 0.12), ap = k01(T, k.souffle + 0.42, k.souffle + 0.62), [x, z] = VOL.places[0]; return [
    assis("maria", [x, 0, z], 0.72, EJ, 0.46, QUI.jeune, ap > 0.5 ? F("grand", "inquiet", "pince", [-0.6, 0]) : u > 0.3 ? V.souffle : F("grand", "inquiet", "ferme"), T, { torse: 0.07 + 0.07 * u * (1 - ap), tete: [mel(-0.36, -0.62, ap), 0.05 + 0.2 * u * (1 - ap), 0], mains: { d: [-0.3, 0.84, -0.3], g: [0.18, 0.9, -0.62] }, ...bougieTenue("d", 0.26, (t) => 1 - k01(t, k.souffle + 0.16, k.souffle + 0.26)) }), ...classeSecrete(T, 0, [-2.9, 2.6, -3.9], true)]; },
  "VAR-21": (d, T, k, a) => { const [x, z] = VOL.places[0], r = 0.5 * (T - a); return [
    assis("maria", [x, 0, z], 0.72, EJ, 0.46, QUI.jeune, T > a + 0.35 ? V.rit : V.emue, T, { torse: -0.03, tete: [-0.5 + 0.22 * r, -0.34 + 0.1 * r, 0.06], mains: { d: [-0.3, 1.06, -0.34], g: [0.24, 0.96, -0.56] }, ...bougieTenue("d", 0.26, (t) => k01(t, k.rallume - 0.12, k.rallume + 0.1)) }), ...classeSecrete(T, 1, [0.4 - 2 * Math.sin(r * 2), 4.2, -1.5]),
    tient("prof", [2.4, 0, -2.5], -0.42, 1, QUI.prof, V.rit, T, { homme: true, regard: [1.6, 3.6, 1.5], ...poilu("#9A9084", "longue") })]; },
  // ================================ Le pacte
  "VAR-22": (d, T, k, a) => [soeur("bronia", T, V.sourit, { regard: mel3([0.8, 2.05, 0.5], [0.4, 2.0, 2.4], fen(T, k.soeur + 25, k.soeur + 25.3, k.soeur + 26, k.soeur + 26.4)), bg: [-0.62, -0.1, -0.9 + 0.12 * Math.sin((T - a) * 3)] }), soeur("maria", T, T > k.soeurs - 8.6 ? V.rit : V.doux, { regard: [-0.75, 2.1, 0.75] })],
  "VAR-23": (d, T, k, a) => { const o = 0.02 * Math.sin((T - a) * 2.2), u = k01(T, k.etranger - 0.1, k.etranger + 0.3); return [
    soeur("bronia", T, u > 0.5 ? V.emue : V.doux, { torse: 0.08, regard: [CARTE_TENUE.p[0] + 0.1, 1.45, 0.75], mains: { d: [CARTE_TENUE.p[0] - 0.64, CARTE_TENUE.p[1] - 0.12 + o, CARTE_TENUE.p[2] + 0.02] } }),
    soeur("maria", T, u > 0.5 ? V.emue : V.doux, { torse: 0.08, regard: [CARTE_TENUE.p[0] - 0.1, 1.45, 0.75], mains: { g: [CARTE_TENUE.p[0] + 0.64, CARTE_TENUE.p[1] - 0.12 - o, CARTE_TENUE.p[2] + 0.02] } })]; },
  "VAR-24": (d, T, k, a) => { const u = k01(T, k.marche - 0.9, k.marche - 0.5), i = k01(T, k.marche - 0.15, k.marche + 0.12); return [
    soeur("bronia", T, i > 0.5 ? V.emue : V.grave, { torse: mel(0.1, 0.06, u), mains: { g: [-0.47, 0.86, -0.02] }, regard: u > 0.4 ? [0.8, 2.0, 0.7] : [0, 0.9, 0.3] }), soeur("maria", T, i > 0.5 ? V.decide : V.peine, { torse: mel(0.1, 0.05, u), mains: { d: [0.47, 0.86, -0.02] }, regard: u > 0.4 ? [-0.8, 2.1, 0.7] : [0, 0.9, 0.3] })]; },
  "VAR-25": (d, T, k, a) => { const u = k01(T, k.pacte - 0.5, k.pacte - 0.02), s = 0.03 * Math.sin(Math.max(0, T - k.pacte) * 16) * Math.exp(-Math.max(0, T - k.pacte) / 0.4), y = 1.33 + s; return [
    soeur("bronia", T, V.doux, { regard: [0.8, 2.0, 0.75], torse: 0.12, dx: -0.12, mains: { g: [mel(-0.45, -0.14, u), y - 0.15 * (1 - u), 0.5] }, plus: ((L: ListeO, sq: Sq) => doigt(L, tr(sq.coudeG, [0, -0.43, 0]), 0.0, GENSPEAU.b, 0.2, 1)) as ActeurM["plus"], etat: { touche: ["maria"] } }), soeur("maria", T, V.doux, { regard: [-0.8, 2.05, 0.75], torse: 0.12, dx: -0.12, mains: { d: [mel(0.45, 0.14, u), y + 0.02 - 0.15 * (1 - u), 0.5] }, plus: ((L: ListeO, sq: Sq) => doigt(L, tr(sq.coudeD, [0, -0.43, 0]), 0.0, GENSPEAU.m, 0.2, -1)) as ActeurM["plus"], etat: { touche: ["bronia"] } })]; },
  "VAR-26": (d, T, k, a) => { const X = xTrain(d, T, "VAR-26") + WAGON.fen[2], s = Math.sin((T - a) * 9); return [
    tient("bronia", [X, WAGON.plancher, -2.72], 0.1, 0.98, QUI.broniaM, V.rit, T, { etat: { glisse: true, enLair: true }, torse: 0.06, regard: [X + 0.6, 2.4, 3], mains: { d: [X - 0.62 + 0.1 * s, 3.05, -1.68], g: [X + 0.52, 1.72, -1.98] } }), ...voyageurs(T, a)]; },
  "VAR-27": (d, T, k, a) => { const n = sousTombes(d, T), u = n - Math.floor(n), y = MANSARDE.h; return [assis("maria", [0, 0, -0.95], 0, EJ, MANSARDE.assise, QUI.jeune, V.concentre, T, { torse: 0.1, tete: [0.12, 0.26, 0], mains: { g: [mel(0.42, 0.62, lisse(Math.abs(u * 2 - 1))), y + 0.34 + 0.12 * Math.sin(PI * u), -0.04], d: [-0.52, y + 0.09, -0.06] }, plus: ((L: ListeO, sq: Sq) => { if (u > 0.5 && u < 0.98) { const p = pt(mainDe(sq, "g"), [0, -0.02, 0]); B(L, [p[0], p[1] - 0.02, p[2] + 0.1], [0.15, 0.03, 0.15], "#D2A044", "metal"); } }) as ActeurM["plus"] })]; },
  "VAR-28": () => [],
  // ================================ Gouvernante
  "VAR-29": (d, T, k, a) => { const L0 = trajet(RONDE, 0, 4.1).l / 3, G3 = [0, 1, 2].map((i) => marche(`k${i}`, trajet(RONDE, a - 2.4 - (i * L0) / 3 / 4.1, 4.1), T, [0.66, 0.6, 0.54][i], GAMINS[i], V.rit, { homme: true, amp: 1.5, g: i, ouv: ([1, 2, 1, 2, 0, 1] as const)[Math.floor(T * 7 + i * 2) % 6] })); return [
    tient("maria", [0, 0, 2.5], 0.08, EJ, QUI.jeune, T > a + 1.35 ? F("grand", "haut", "sourire", undefined, ["joues"]) : F("grand", "haut", "o"), T, { regard: mel3(G3[0].p, [G3[0].p[0] * 0.6, 1.6, 6], 0.4), torse: 0.02, bg: [-1.15, 0.38, -0.7 + 0.12 * Math.sin(T * 6)], bd: [-0.62, -0.3, -1.5], plus: ((L: ListeO, sq: Sq) => livreFerme(L, tr(sq.torse, [-0.22, 0.42, 0.36], [PI / 2, 0, 0.1]), [0.56, 0.15, 0.74], "#3E4E7E")) as ActeurM["plus"] }), ...G3]; },
  "VAR-30": (d, T, k, a) => { const s = 0.1 * Math.sin((T - a) * 2.4); return [
    assis("maria", [0, 0, -1.8], 0.06, EJ, 0.46, QUI.jeune, V.doux, T, { torse: 0.12, regard: [1.4, 1.5, -1.4], mains: { g: [0.98 + s, 1.2, -1.02], d: [-0.5, 1.18, -1.15] } }),
    assis("k0", [1.5, 0, -1.78], -0.1, 0.66, 0.46, GAMINS[0], T > k.cours ? V.sourit : V.concentre, T, { homme: true, torse: 0.1, tete: [-0.25, 0.22, 0], mains: { d: [1.3, 1.24, -1.18], g: [1.68, 1.2, -1.2] }, plus: ((L: ListeO, sq: Sq) => { const p = pt(mainDe(sq, "d"), [0, 0, 0]); tube(L, [p[0] - 0.03, p[1] - 0.1, p[2] + 0.04], [p[0] + 0.12, p[1] + 0.36, p[2] - 0.1], 0.035, "#EFE8DA", "papier"); }) as ActeurM["plus"] }),
    assis("k1", [-1.5, 0, -1.78], 0.12, 0.6, 0.46, GAMINS[1], T > k.cours + 0.35 ? V.rit : V.etonne, T, { homme: true, torse: 0.04, regard: T > k.cours + 0.35 ? [0, 1.7, 2] : [0, 2.0, -1.6], mains: { g: [-1.28, 1.2, -1.22], d: [-1.68, 1.2, -1.22] } }) ]; },
  "VAR-31": (d, T, k, a) => { const p: V3 = [-0.45, 0, 1.0], t1 = k.livres, u = fen(T, t1 - 0.34, t1 - 0.03, t1 + 3, t1 + 4), q = balle(d, T), c = T >= t1; return [
    tient("maria", p, 0.12, EJ, QUI.jeune, V.concentre, T, { tete: [0.14, 0.24, 0], bd: [-0.1, 0.12, -0.25], mains: { g: [0.02, 1.42, 1.72] }, ...{ plus: ((L: ListeO, sq: Sq, t: number) => { livreTenu("g", 0.12, 0.9, "#8E3A34", 0.8).plus!(L, sq, t); if (c) { const m = pt(mainDe(sq, "d"), [0, -0.1, 0.06]); sp(L, m, [0.36, 0.36, 0.36], "#C8483E", "cuir"); } }) as ActeurM["plus"] } }), 
    marche("k1", trajet([[-3.7, -0.35], [-3.5, 0.2]], a - 0.6, 1.4, { ryFin: 1.15 }), T, 0.62, GAMINS[1], c ? V.etonne : V.rit, { homme: true, haut: { bd: mixM(mixM([-0.4, 0.1, -0.5], [-2.7, 0.2, -0.6], k01(T, t1 - 1.0, t1 - 0.66)), [-1.0, 0.1, -0.1], k01(T, t1 - 0.62, t1 - 0.45)) } }),
    marche("k0", trajet([[3.4, 1.0], [2.9, -3.0], [-1.9, -3.15], [-3.0, -1.6]], a - 0.2, 3.4), T, 0.66, GAMINS[0], V.rit, { homme: true, amp: 1.4 }) ].map((x) => { if (x.id !== "maria" || u < 0.01) return x; const po = saisir(x.p, x.ry, EJ, x.pose, { d: c ? [-1.32, 1.72, 1.5] : [q[0] * 0.3 - 0.95, 1.7, 1.45] }, u); return { ...x, pose: po, sq: squelette(x.p, x.ry, po, EJ) }; }); },
  "VAR-32": (d, T, k) => { const n = [k.physique, k.chimie, k.maths], r = n.filter((t) => T > t - 0.2).length, y = r ? livreY(T, n[r - 1], r - 1) + EP_LIVRE : MANSARDE.h + 0.1; return [assis("maria", [0.12, 0, -0.95], 0, EJ, MANSARDE.assise, QUI.jeune, T > n[2] ? V.sourit : V.doux, T, { torse: 0.05, regard: [-0.8, mel(1.35, 1.75, r / 3), 0.6], mains: { d: [-0.66, Math.min(y + 0.05, 2.05), -0.12], g: [0.6, MANSARDE.h + 0.12, -0.1] } })]; },
  "VAR-33": (d, T) => [assis("maria", [0.12, 0, -0.95], 0, EJ, MANSARDE.assise, QUI.jeune, V.concentre, T, { torse: 0.12, tete: [0, 0.3, 0], mains: { d: [-0.3, MANSARDE.h + 0.12, -0.1], g: [0.5, MANSARDE.h + 0.12, -0.1] } })],
  "VAR-34": () => [], "VAR-35": () => [],
  // ================================ Le départ
  "VAR-36": (d, T, k, a) => { const p: V3 = [0.35, 0, 1.3], ry = 0.3, u = k01(T, a + 0.1, a + 0.45); return [tient("maria", p, ry, EJ, QUI.jeune, T > k.tour - 0.12 ? V.sourit : u > 0.45 ? V.emue : V.lit, T, { tete: [mel(-0.05, 0.08, u), mel(0.3, -0.12, u), 0], torse: mel(0.06, -0.02, u), mains: { g: [0.86, 1.42, 1.72], d: [0.2, 1.42, 1.92] }, plus: ((L: ListeO) => { const M = versLecteur([0.54, 1.52, 1.86], ry, 0.7); B(L, [0, 0, -0.006], [0.56, 0.74, 0.01], "#F4EBD2", "papier", undefined, M); pq(L, [0, 0, 0.003], [0.55, 0.73], texLettre(["Paris", "Bronia"], "curie-var-lettre"), { M, rug: 0.95 }); }) as ActeurM["plus"] })]; },
  "VAR-37": (d, T, k) => { const o = ouvValise(d, T), y = MANSARDE.h + 0.44, w = 1.75 * o, z = -0.4 + 0.8 * Math.cos(w), h = y + 0.8 * Math.sin(w) + 0.16; return [tient("maria", [0, 0, -0.98], 0, EJ, QUI.manteau, o < 0.05 ? V.sourit : V.doux, T, { torse: 0.05 + 0.05 * (1 - o), tete: [0.05, 0.02, 0], y: -0.03, mains: { g: [0.36, h, Math.min(z, -0.05)], d: [-0.36, h, Math.min(z, -0.05)] } })]; },
  "VAR-38": (d, T, k, a, b) => { const j = jQuai(d), u = k01(T, k.paris - 0.18, k.paris + 0.2); return [
    marche("maria", j, T, EJ, QUI.manteau, u > 0.4 ? F("joie", "haut", "rire", undefined, ["joues"]) : V.emue, { amp: 0.6, regard: mel3([1.6, 2.6, 3.4], [1.5, 2.9, 4], u), haut: { bd: [0.02, 0.16, -0.06] }, plus: ((L: ListeO, sq: Sq) => { const p = pt(mainDe(sq, "d"), [0, -0.02, 0]); VALISE.dessine?.(L, p, j.ryFin ?? 0); }) as ActeurM["plus"] }), ...voyageurs(T, a - 3, true)]; },
};
/** Dessin de la valise tenue : branché par `lieu.ts` (évite un import croisé). */
export const VALISE: { dessine?: (L: ListeO, p: V3, ry: number) => void } = {};
const GENSPEAU = { b: "#EFCBA8", m: "#F2D2B4" };
/** Les autres étudiantes clandestines. `u` = elles lèvent la tête vers les oiseaux (1 pile = sans Maria, que le plan dessine lui-même) ; `noir` = bougies soufflées, elles guettent la fenêtre. */
function classeSecrete(T: number, u: number, vers: V3, noir = false): ActeurM[] {
  return VOL.places.map(([x, z, ry, h], i) => { if (noir && (i === 1 || i === 3 || i === 4)) return null; if (i === 0) return u < 1 && !noir ? assis("maria", [x, 0, z], ry, EJ, h, QUI.jeune, u > 0.5 ? V.emue : V.doux, T, { regard: u > 0.5 ? vers : [4.6, 2.2, 0.2], torse: 0.06, mains: { d: [x + 0.45, 1.06, z + 0.62], g: [x + 0.62, 1.0, z + 0.05] }, ...bougieTenue("d", 0.3, () => 1) }) : null; const g = i * 1.9, face = u > 0.5 ? (i % 2 ? V.rit : V.emue) : noir ? F("grand", "inquiet", "pince") : i % 3 ? V.doux : V.neutre, r: V3 = u > 0.5 || noir ? vers : [4.6, 2.1, 0.5];
    return h > 0 ? assis(`f${i}`, [x, 0, z], ry, EJ - 0.02 * (i % 3), h, eleve(i), face, T, { g, figurant: true, regard: r, torse: u > 0.5 ? -0.02 : 0.08 }) : tient(`f${i}`, [x, 0, z], ry, EJ, eleve(i), face, T, { g, figurant: true, regard: r, bg: [-0.6, -0.42, -1.55], bd: [-0.6, -0.42, -1.55] }); }).filter((q): q is ActeurM => !!q);
}
/** Une des deux sœurs, assise au bord du lit. */
function soeur(id: "bronia" | "maria", T: number, face: ActeurM["face"], { dx = 0, ...o }: NonNullable<Parameters<typeof assis>[8]> & { dx?: number } = {}): ActeurM {
  const b = id === "bronia"; return assis(id, [(b ? -1 : 1) * (1.04 + dx), 0, -0.14], b ? 0.42 : -0.42, b ? 0.98 : EJ, 0.55, b ? QUI.bronia : QUI.jeune, face, T, { g: b ? 1 : 0, ...o });
}
/** Trait tracé sur la carte (0..1), et point du doigt sur la carte étalée sur le lit. */
export const kCarte = (d: Donnees, T: number): number => k01(T, deb(d, "VAR-23") + 0.45, K(d).etranger + 0.35);
export const CARTE = { c: [0, 0.605, -0.82] as V3, l: 1.5, h: 1.084, inc: 0.0 };
/** Point de la carte (fraction) → monde. */
export const surCarteLit = (x: number, y: number): V3 => [CARTE.c[0] + (x - 0.5) * CARTE.l, CARTE.c[1] + 0.02, CARTE.c[2] + (y - 0.5) * CARTE.h];
/** La même carte, tenue à deux mains par les deux sœurs, face à nous. */
export const CARTE_TENUE = { p: [0, 1.22, 0.66] as V3, inc: -0.42, e: 0.85 };
export const ouvValise = (d: Donnees, T: number): number => 0.24 * (1 - k01(T, K(d).valise - 0.3, K(d).valise + 0.04));
/** Voyageurs du quai, au fond et sur les côtés. */
function voyageurs(T: number, a: number, soir = false): ActeurM[] {
  const Q = [[-4.9, -0.55, 0.9, false], [-6.4, -0.35, -0.8, true], [5.1, -0.4, -1.4, false], [6.4, -0.1, -2.0, true]] as const, r = Q.map(([x, z, ry, f], i) => tient(`v${i}`, [x, 0, z], ry, 1, passant(i + (soir ? 5 : 0), f), V.neutre, T, { g: i, figurant: true, homme: !f, regard: [x + 2 * Math.sin(ry), 2.2, z + 2 * Math.cos(ry)] }));
  return soir ? r : [...r, marche("v9", trajet([[9.5, -1.3], [-9, -1.3]], a - 1, 1.9), T, 1.02, passant(9, false), V.neutre, { homme: true, figurant: true })];
}
const memo = new WeakMap<Donnees, { T: number; r: ActeurM[] }>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  const m = memo.get(d); if (m && m.T === T) return m.r;
  const s = H.seg(d, T), [a, b] = H.bornes(d, s), r = JEU[s](d, T, K(d), a, b); memo.set(d, { T, r }); return r;
}
export { BERCEAU, BUREAU, TABLE, alea, paume, tr, lisse, G };
export type { M4 };
