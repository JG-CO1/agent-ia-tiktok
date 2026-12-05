/**
 * « Règle n°2 : une seule photo par maison » — mise en scène plan par plan (récit : histoires/recits/regle-photo.json). Chaque plan démarre sur un mot [scène, mot].
 * Un seul lieu continu : la rue pastel, la maison du narrateur (N, côté ouest, z = 0), celle de la voisine (V, z = 18), le banc de monsieur Étienne (x = 8) et le muret
 * où l'on pose l'appareil. Images-clés : le mur à UNE photo + bannière (s01p1), les fenêtres à cadre (s01p2-p3), le visage qui s'efface (s02p2), le dos de la photo
 * (s06p3 → s06p7), le minuteur et le compte à rebours (s08p3), le flash (s08p7), l'étreinte (s09p5 → s10p2), la rue au crépuscule (s10p4).
 * Intérieurs : la caméra reste dans la maison (x entre -30 et -19.8, |z| < 6.2 pour N) et ne traverse jamais un mur ni une tête.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, fondDe } from "./Decor";
import { BANC, POS_APPAREIL, posAssiette } from "./histoire";
import { N, W } from "./monde";
import { acteurAff, photoMain } from "./persos";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
const n = (lx: number, y: number, lz: number): V3 => N(lx, y, lz);
const w = (lx: number, y: number, lz: number): V3 => W(lx, y, lz);
type C = { T: number; p: number; data: unknown };

/** Position (monde) de l'acteur dessiné. */
const posA = (c: C, id: string): V3 => acteurAff(D(c as never), id, c.T)?.p ?? [0, 0, 0];
/** Point au-dessus des pieds de l'acteur (hauteur dans son échelle). */
const hautA = (c: C, id: string, h = 2.3): V3 => {
  const a = acteurAff(D(c as never), id, c.T);
  if (!a) return [0, 0, 0];
  return [a.p[0], a.p[1] + h * a.echelle, a.p[2]];
};
/** Éclat bref autour d'un instant. */
const bosse = (T: number, t0: number, dur: number) => Math.max(0, 1 - Math.abs(T - t0) / dur);
const decroit = (T: number, t0: number, dur: number) => (T < t0 ? 0 : Math.max(0, 1 - (T - t0) / dur));

/** Secousses : instants clés → amplitude de tremblement de la caméra. */
function tremble(c: C, ev: Ev): number {
  const T = c.T;
  let a = 0;
  if (T >= ev.toit + 0.2 && T < ev.demande - 0.45) a += 0.018 * (Math.sin(T * 17) > 0.2 ? 1 : 0.2);
  if (T >= ev.tremble - 0.2 && T < ev.tremble + 1.4) a += 0.05 * Math.min(1, (T - ev.tremble + 0.2) / 0.3) * (1 - entre(T, ev.tremble + 0.6, ev.tremble + 1.4));
  a += 0.09 * decroit(T, ev.flash, 0.5);
  a += 0.03 * decroit(T, ev.avait + 0.5, 0.3);
  a += 0.03 * decroit(T, ev.bras + 0.2, 0.5);
  return a;
}

function etat(c: C, cam: Cam, vignette = 0.38, extra: { brume?: [number, number]; teinte?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const amb = ambianceDe(T, ev);
  const f = fondDe(amb);
  const sh = tremble(c, ev);
  const cam2 = sh > 0.002 ? { ...cam, pos: plus(cam.pos, secousse(T, sh)) } : cam;
  const [n0, n1] = extra.brume ?? [90, 420];
  // flash blanc du déclencheur (+ petit éclat du souvenir + halo doré de l'étreinte)
  const fl = Math.max(0.95 * bosse(T, ev.flash + 0.03, 0.04 + (T > ev.flash + 0.03 ? 0.42 : 0.04)) * (T >= ev.flash - 0.04 ? 1 : 0), 0.4 * bosse(T, ev.avait + 0.5, 0.22));
  const or = 0.26 * decroit(T, ev.bras + 0.15, 1.2) * (T >= ev.bras + 0.15 ? 1 : 0);
  const souvenir = parseSouvenir(amb);
  const fx: EtatConte["fx"] = { vignette: vignette + 0.12 * souvenir };
  if (fl > 0.02) fx.flash = ["#FFFFFF", Math.min(0.98, fl)];
  else if (or > 0.02) fx.flash = ["#FFE0A0", or];
  const teinteOubli = 0.2 * bosse(T, ev.oublie + 0.3, 1.0);
  if (extra.teinte) fx.teinte = extra.teinte;
  else if (souvenir > 0.05) fx.teinte = ["#E9C99A", 0.2 * souvenir];
  else if (teinteOubli > 0.01) fx.teinte = ["#A9B0C6", teinteOubli];
  const fin = finV(c);
  if (T > fin - 1.5) fx.noir = lisse(entre(T, fin - 1.5, fin - 0.08));
  return { cam: cam2, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, ambiance: amb, fx };
}
function parseSouvenir(amb: string): number {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(amb);
  if (!m) return 0;
  if (!m[2]) return m[1] === "souvenir" ? 1 : 0;
  const k = Number(m[3]);
  return (m[1] === "souvenir" ? 1 - k : 0) + (m[2] === "souvenir" ? k : 0);
}
const t = (decor: string, persos: string, action: string, camera: string) => `Décor : ${decor} | Personnages : ${persos} | Action : ${action} | Caméra : ${camera}`;

const RUE = "rue pastel en blocs bas-poly, maisons de part et d'autre, cadres de photo aux fenêtres";
const NMAI = "maison du narrateur (intérieur creux, mur du fond avec UNE photo)";
const VMAI = "maison de la voisine (intérieur creux, mur du fond avec UNE photo)";

// Repères fixes (monde)
const PH_N: V3 = n(0, 4.95, -11.2); // photo du mur de la maison N
const PH_V: V3 = w(0, 4.7, -11.2);
const ETI_BANC: V3 = [BANC[0], 2.4, BANC[2]];
const APP: V3 = [POS_APPAREIL[0], POS_APPAREIL[1], POS_APPAREIL[2]];
/** Centre de la carte (la photo) tenue par le narrateur. */
const carte = (c: C): V3 => {
  const ph = photoMain(D(c as never), c.T);
  return ph ? ph.p : [-29.5, 2.1, 0];
};

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : un mur, une photo, des fenêtres, la maison qui oublie
  P("s01p1", t(NMAI, "aucun (le mur seul)", "UNE photo de famille encadrée sur le mur ; la bannière « RÈGLE N°2 · UNE SEULE PHOTO PAR MAISON »", "poussée lente vers la photo, cadrée bas pour laisser la place à la bannière"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(n(0.9, 4.7, -2.3), n(0.1, 4.8, -4.7), k), PH_N, mel(52, 46, k), 0.5, 0.64), 0.42);
  }),
  P("s01p2", t(RUE, "passants au loin", "chaque fenêtre porte son cadre unique : « chaque maison n'a droit… »", "travelling latéral rapide le long des façades ouest"), 0, 7, (c) => {
    const k = c.p;
    const z = mel(-33, -11, k);
    return etat(c, viser([-3.0, 3.6, z], [-19, 3.7, z + 5.5], 64, 0.5, 0.47), 0.4);
  }),
  P("s01p3", t(RUE, "aucun", "gros plan du cadre posé à la fenêtre : « une seule photo de famille »", "poussée sur la fenêtre de la maison voisine"), 0, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-11.2, 3.5, -12.4], [-14.6, 3.4, -13.1], k), [-19, 3.4, -13.45], mel(48, 38, k), 0.5, 0.47), 0.42);
  }),
  P("s01p4", t(RUE, "aucun", "la rue s'étend sous la grue : « et la maison oublie tous ceux qui ne sont pas dessus » ; teinte qui se vide", "grue ascendante, vue plongeante sur les toits"), 0, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-4.4, 3.2, -3.5], [-2.0, 17, 15], k), mel3([-19, 3.6, -4], [-17, 1.8, -12], k), mel(52, 60, k), 0.5, 0.44), 0.42);
  }),

  // ============ SCÈNE 2 — chez la voisine : la nuit, le matin, le visage qui s'efface
  P("s02p1", t(VMAI, "la famille de la voisine (mère, père, fillette)", "les trois accrochent l'unique photo ; la nuit tombe", "plan large de l'intérieur, léger travelling arrière"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(w(1.4, 5.4, -1.4), w(1.0, 5.3, -2.4), k), w(-0.6, 3.2, -9.5), mel(72, 66, k), 0.5, 0.5), 0.42);
  }),
  P("s02p2", t(VMAI, "le père de la voisine, de face", "« les absents s'effacent » : son visage devient un bloc blanc", "gros plan sur le visage, poussée lente"), 1, 5, (c) => {
    const k = lisse(c.p);
    const a = acteurAff(D(c as never), "vp", c.T);
    const h = hautA(c, "vp", 2.4);
    const e = a ? a.echelle : 1;
    const dir: V3 = a ? [Math.sin(a.ry), 0, Math.cos(a.ry)] : [1, 0, 0];
    const d = mel(3.8, 2.6, k) * e;
    return etat(c, viser([h[0] + dir[0] * d + dir[2] * 0.5, h[1] + 0.2, h[2] + dir[2] * d - dir[0] * 0.5], [h[0], h[1] - 0.02, h[2]], 34, 0.5, 0.4), 0.46);
  }),
  P("s02p3", t(VMAI, "mère et fillette qui passent, le père figé", "le matin : la maison est claire, personne ne regarde le père", "plan large, légère diagonale"), 1, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(w(0.8, 4.4, -1.2), w(0.4, 4.2, -2.4), k), w(-0.4, 3.0, -9.5), 70, 0.5, 0.5), 0.4);
  }),
  P("s02p4", t(VMAI, "aucun", "l'étagère aux trois tasses : MAMAN, PAPA, LILI ; « PAPA » s'efface", "gros plan, glissé latéral"), 1, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([mel(-25.8, -25.0, k), 4.3, mel(18.2, 17.0, k)], [-25.4, 4.2, 12.4], 40, 0.5, 0.46), 0.42);
  }),
  P("s02p5", t(VMAI, "le père de la voisine, de trois quarts", "visage blanc, la fillette passe sans le voir", "plan moyen de trois quarts, légère dérive"), 1, 13, (c) => {
    const k = lisse(c.p);
    const h = hautA(c, "vp", 2.0);
    return etat(c, viser(mel3(w(-1.4, 4.6, -5.2), w(-1.9, 4.4, -5.0), k), h, mel(44, 40, k), 0.5, 0.42), 0.46);
  }),
  P("s02p6", t(VMAI, "le père de la voisine, translucide", "« tout a disparu » : il devient transparent, la pièce continue sans lui", "plan moyen, poussée lente"), 1, 16, (c) => {
    const k = lisse(c.p);
    const h = hautA(c, "vp", 1.8);
    return etat(c, viser(mel3([h[0] + 4.0, 4.8, h[2] - 1.8], [h[0] + 3.2, 4.5, h[2] - 1.4], k), h, mel(46, 40, k), 0.5, 0.45), 0.44);
  }),
  P("s02p7", t(RUE, "aucun", "les cadres des fenêtres tremblent : « chaque famille choisit sa photo en tremblant »", "travelling oblique le long des façades, léger tremblé"), 1, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([3, 8, 6], [2.5, 8.5, 14], k), mel3([-19, 3.8, 20], [-19, 3.8, 28], k), mel(56, 52, k), 0.5, 0.46), 0.4);
  }),

  // ============ SCÈNE 3 — chez nous : la photo (mère et bébé), monsieur Étienne
  P("s03p1", t(NMAI, "le narrateur et sa mère, de dos", "ils regardent la photo accrochée : « chez moi, c'est ma mère et moi »", "plan large derrière eux, poussée lente"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(n(0, 3.6, -3.8), n(0, 3.6, -4.8), k), n(0, 3.9, -10.6), mel(70, 64, k), 0.5, 0.5), 0.4);
  }),
  P("s03p2", t(NMAI, "la photo : mère et bébé devant la mer", "la photo de famille de la maison N, en gros plan", "poussée lente vers la photo"), 2, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(n(0.3, 5.0, -6.0), n(0.0, 4.95, -7.7), k), PH_N, mel(42, 36, k), 0.5, 0.46), 0.36);
  }),
  P("s03p3", t(RUE, "monsieur Étienne, devant sa maison", "il lève la main : « mais il y a monsieur Étienne »", "plan moyen depuis la rue, léger travelling"), 2, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([2.8, 2.5, -1.2], [1.6, 2.6, 0.6], k), [12, 2.4, 3.0], mel(42, 38, k), 0.5, 0.47), 0.4);
  }),
  P("s03p4", t(NMAI, "monsieur Étienne au loin, vu de notre fenêtre", "« le voisin d'en face » : cadré par la fenêtre", "plan serré par l'embrasure, dézoom lent"), 2, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(n(-4.4, 3.4, -1.6), [12, 2.7, 3.0], mel(15, 21, k), 0.5, 0.5), 0.46);
  }),

  // ============ SCÈNE 4 — le toit, les gâteaux, le banc, la chanson, la peur du noir, le cœur
  P("s04p1", t(RUE, "monsieur Étienne sur l'échelle", "il monte réparer notre toit", "plan large depuis la rue, légère montée"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-3, 10, -12], [-4.5, 10.5, -8], k), [-17.5, 5.6, -4.4], 56, 0.5, 0.5), 0.38);
  }),
  P("s04p2", t(NMAI, "le narrateur à la fenêtre", "il regarde monsieur Étienne : « sans qu'on le lui demande »", "plan de face à travers la fenêtre, poussée"), 3, 4, (c) => {
    const k = lisse(c.p);
    const g = hautA(c, "gar", 2.1);
    return etat(c, viser(mel3([-12.6, 6.8, 5.2], [-14.2, 6.5, 4.8], k), [g[0], g[1] - 0.1, g[2]], mel(28, 24, k), 0.5, 0.45), 0.42);
  }),
  P("s04p3", t(RUE, "monsieur Étienne et le gâteau", "il pose un gâteau sur le seuil : « laisse des gâteaux sur le seuil »", "gros plan bas sur le seuil"), 3, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-12.0, 3.6, 5.4], [-12.8, 3.3, 4.8], k), mel3([-17.4, 1.0, 0.9], [-17.5, 0.9, 1.0], k), mel(54, 48, k), 0.5, 0.46), 0.4);
  }),
  P("s04p4", t(RUE, "monsieur Étienne assis sur le banc", "il regarde la maison : « et sait tout de moi »", "plan moyen depuis la rue, poussée lente"), 3, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-4.0, 2.7, -0.4], [-1.8, 2.6, -1.2], k), ETI_BANC, mel(40, 34, k), 0.5, 0.47), 0.4);
  }),
  P("s04p5", t(RUE, "le banc, les notes qui s'envolent", "« ma chanson préférée » : des notes de musique montent vers notre maison", "plan bas derrière le banc, regard vers la maison"), 3, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([3.5, 2.6, -9], [3.0, 2.7, -8.2], k), mel3([2, 3.6, -3.2], [-3, 4.4, -3], k), 56, 0.5, 0.47), 0.4);
  }),
  P("s04p6", t(RUE, "aucun", "la nuit tombe : les lampadaires s'allument un à un : « ma peur du noir »", "plan large dans l'axe de la rue, poussée"), 3, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-2.8, 2.6, 16], [-2.0, 3.0, 11], k), [0, 4.2, -60], 56, 0.5, 0.46), 0.46);
  }),
  P("s04p7", t(NMAI, "la mère à la fenêtre", "elle fronce les sourcils : « ma mère le trouve étrange »", "plan de face à travers la fenêtre, poussée"), 3, 28, (c) => {
    const k = lisse(c.p);
    const m = hautA(c, "mere", 2.2);
    return etat(c, viser(mel3([-12.6, 6.2, -3.4], [-14.2, 5.9, -3.4], k), [m[0], m[1] - 0.05, m[2]], mel(28, 24, k), 0.5, 0.45), 0.46);
  }),
  P("s04p8", t(NMAI, "le narrateur, main sur le cœur", "« moi, il me serre le cœur »", "gros plan à travers la fenêtre, poussée très lente"), 3, 33, (c) => {
    const k = lisse(c.p);
    const g = hautA(c, "gar", 2.0);
    return etat(c, viser(mel3([-13.0, 6.6, 5.0], [-15.2, 6.1, 4.6], k), [g[0], g[1] - 0.05, g[2]], mel(24, 19, k), 0.5, 0.43), 0.48);
  }),

  // ============ SCÈNE 5 — les trois assiettes
  P("s05p1", t(NMAI + " au crépuscule", "la mère, le narrateur à la table", "l'ambiance du soir : « autre mystère »", "plan large plongeant, poussée lente"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-20.6, 6.2, 2.6], [-21.2, 5.8, 1.6], k), [-25.6, 1.6, -3.2], mel(62, 56, k), 0.5, 0.47), 0.44);
  }),
  P("s05p2", t(NMAI + " au crépuscule", "la mère qui dresse la table", "elle pose la première assiette : « chaque soir, ma mère dresse »", "plan moyen depuis le fond de la pièce, la table au premier plan"), 4, 5, (c) => {
    const k = lisse(c.p);
    const m = hautA(c, "mere", 1.7);
    return etat(c, viser(mel3([-29.3, 3.6, -3.4], [-29.2, 3.8, -2.4], k), m, mel(62, 56, k), 0.5, 0.46), 0.44);
  }),
  P("s05p3", t(NMAI + " au crépuscule", "les assiettes", "deux assiettes fument : « trois assiettes, sans jamais savoir pourquoi »", "plongée sur la table, légère dérive"), 4, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-24.4, 5.6, 3.0], [-24.8, 5.3, 2.0], k), [-25.2, 2.2, -3.6], mel(44, 40, k), 0.5, 0.47), 0.44);
  }),
  P("s05p4", t(NMAI + " au crépuscule", "la mère, une assiette à la main", "elle hésite devant la troisième place : « la troisième reste intacte »", "plan moyen, la caméra suit la mère"), 4, 14, (c) => {
    const k = lisse(c.p);
    const m = hautA(c, "mere", 1.7);
    return etat(c, viser(mel3([-21.4, 3.8, -4.8], [-21.6, 3.6, -3.4], k), m, mel(50, 44, k), 0.5, 0.46), 0.46);
  }),
  P("s05p5", t(NMAI + " au crépuscule", "la chaise vide, l'assiette intacte", "la troisième assiette devant la chaise vide : « devant une chaise vide »", "poussée lente vers la chaise vide, rais de lumière"), 4, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-21.4, 3.8, -3.6], [-22.4, 3.5, -3.6], k), [-27.7, 1.9, -3.6], mel(48, 40, k), 0.5, 0.46), 0.5);
  }),

  // ============ SCÈNE 6 — le dos de la photo
  P("s06p1", t(NMAI, "le narrateur devant le mur", "il décroche la photo : « hier, j'ai décroché la photo »", "plan large derrière lui, poussée lente"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(n(-0.2, 3.7, -3.2), n(-0.6, 3.5, -4.6), k), n(0, 3.8, -10.3), mel(62, 56, k), 0.5, 0.48), 0.4);
  }),
  P("s06p2", t(NMAI, "le narrateur, la photo entre les mains", "il retourne la photo : « au dos, une écriture tremblante »", "oblique côté fenêtre (angle assez ouvert pour que sa tête ne cache pas le carton), poussée lente"), 5, 5, (c) => {
    const k = lisse(c.p);
    const p = carte(c);
    return etat(c, viser(mel3([p[0] + 2.6, p[1] + 2.4, p[2] + 3.9], [p[0] + 2.3, p[1] + 2.2, p[2] + 3.5], k), [p[0], p[1] + 0.3, p[2]], mel(40, 37, k), 0.5, 0.3), 0.42);
  }),
  P("s06p3", t(NMAI, "le dos de la photo", "« Prise par Étienne. »", "oblique plus haut sur la première ligne, poussée lente"), 5, 12, (c) => {
    const k = lisse(c.p);
    const p = carte(c);
    return etat(c, viser(mel3([p[0] + 2.4, p[1] + 2.9, p[2] + 3.6], [p[0] + 2.1, p[1] + 2.7, p[2] + 3.2], k), [p[0], p[1] + 0.7, p[2]], mel(36, 33, k), 0.5, 0.3), 0.42);
  }),
  P("s06p4", t(NMAI, "le dos de la photo", "« Celui qui prend la photo… »", "oblique, trois premières lignes"), 5, 15, (c) => {
    const k = lisse(c.p);
    const p = carte(c);
    return etat(c, viser(mel3([p[0] + 2.8, p[1] + 2.6, p[2] + 3.9], [p[0] + 2.4, p[1] + 2.4, p[2] + 3.5], k), [p[0], p[1] + 0.4, p[2]], mel(40, 37, k), 0.5, 0.3), 0.44);
  }),
  P("s06p5", t(NMAI, "le dos de la photo", "« …n'est jamais dessus. »", "oblique large, dérive haute"), 5, 20, (c) => {
    const k = lisse(c.p);
    const p = carte(c);
    return etat(c, viser(mel3([p[0] + 3.0, p[1] + 3.0, p[2] + 4.2], [p[0] + 2.6, p[1] + 2.8, p[2] + 3.8], k), [p[0], p[1] + 0.2, p[2]], mel(42, 38, k), 0.5, 0.3), 0.44);
  }),
  P("s06p6", t(NMAI, "le narrateur, les mains qui tremblent, le dos de la photo", "« Je t'aime, mon grand. Papa. »", "poussée lente vers les dernières lignes"), 5, 23, (c) => {
    const k = lisse(c.p);
    const p = carte(c);
    return etat(c, viser(mel3([p[0] + 2.5, p[1] + 2.4, p[2] + 3.8], [p[0] + 2.0, p[1] + 2.1, p[2] + 3.2], k), [p[0], p[1] - 0.15, p[2]], mel(40, 34, k), 0.5, 0.30), 0.46);
  }),

  // ============ SCÈNE 7 — la révélation, le souvenir
  P("s07p1", t(NMAI, "le narrateur, de profil", "surpris puis en larmes : « Monsieur Étienne, c'était mon père »", "gros plan de profil, poussée lente"), 6, 0, (c) => {
    const k = lisse(c.p);
    const g = hautA(c, "gar", 2.2);
    return etat(c, viser(mel3([-26.0, g[1] + 0.3, 4.6], [-26.4, g[1] + 0.25, 3.9], k), [g[0] - 0.3, g[1] - 0.05, g[2] + 0.2], mel(38, 34, k), 0.5, 0.42), 0.5);
  }),
  P("s07p2", t(RUE, "monsieur Étienne sur le banc", "il regarde notre maison : « c'était mon père »", "plan moyen sur le banc, poussée lente"), 6, 2, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-2.0, 2.7, 0.4], [0.6, 2.6, -0.6], k), ETI_BANC, mel(38, 33, k), 0.5, 0.45), 0.48);
  }),
  P("s07p3", t(RUE, "souvenir : le père tient l'appareil, la mère tient le bébé", "il prend la photo : « Il avait pris la photo »", "plan large du souvenir, couleurs chaudes"), 6, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-12.1, 3.2, 7.4], [-12.1, 3.0, 6.4], k), [-12.1, 1.7, 0.2], mel(56, 50, k), 0.5, 0.46), 0.5);
  }),
  P("s07p4", t(RUE, "souvenir : la mère et le bébé, le père hors champ", "« donc il n'y était pas »", "du point de vue du père (hors champ), plan sur la mère et le bébé"), 6, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-8.6, 2.4, -0.2], [-9.4, 2.3, -0.1], k), [-13.6, 1.6, -0.2], mel(50, 44, k), 0.5, 0.46), 0.5);
  }),
  P("s07p5", t(RUE, "souvenir : le père seul au muret", "« la maison l'avait oublié » : son visage s'efface", "plan moyen face à lui, poussée lente"), 6, 16, (c) => {
    const k = lisse(c.p);
    const h = hautA(c, "peF", 1.7);
    return etat(c, viser([mel(-14.4, -13.4, k), 2.5, 1.2], h, mel(52, 46, k), 0.5, 0.45), 0.52);
  }),
  P("s07p6", t(NMAI, "le narrateur en larmes, la photo à la main", "il traverse la pièce : « depuis douze ans »", "plan moyen en suivi depuis le fond, au-dessus des chaises"), 6, 20, (c) => {
    const k = lisse(c.p);
    const g = hautA(c, "gar", 1.6);
    return etat(c, viser(mel3([-24.8, 5.4, 4.2], [-24.0, 5.1, 3.0], k), g, mel(56, 50, k), 0.5, 0.46), 0.46);
  }),
  P("s07p7", t(NMAI + " au crépuscule", "le narrateur à la fenêtre, le regard vers la rue", "« de l'autre côté de la rue »", "plan de face à travers la fenêtre, regard vers la rue, poussée lente"), 6, 27, (c) => {
    const k = lisse(c.p);
    const g = hautA(c, "gar", 2.1);
    return etat(c, viser([mel(-12.2, -13.6, k), mel(5.0, 4.6, k), mel(-7.4, -6.2, k)], [g[0] - 0.1, g[1] - 0.05, g[2]], mel(24, 21, k), 0.5, 0.45), 0.5);
  }),

  // ============ SCÈNE 8 — la nuit : l'appareil, le minuteur, le flash
  P("s08p1", t(RUE + ", de nuit", "aucun", "la rue de nuit, fenêtres chaudes : « cette nuit »", "plan large surélevé, glissé lent"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-4.6, 4.4, 14], [-3.2, 3.6, 9], k), [2, 2.6, -8], mel(56, 52, k), 0.5, 0.46), 0.5);
  }),
  P("s08p2", t(RUE + ", de nuit", "le narrateur et l'appareil", "il pose l'appareil sur le muret : « j'ai posé l'appareil sur le muret »", "plan moyen côté jardin, léger travelling"), 7, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-16.0, 3.0, 9.4], [-15.2, 2.8, 8.4], k), [-10.8, 2.2, 2.2], mel(46, 42, k), 0.5, 0.46), 0.5);
  }),
  P("s08p3", t(RUE + ", de nuit", "l'appareil, dos tourné : LED rouge, chiffres", "« réglé le minuteur » : le compte à rebours 10, 9, 8…", "gros plan sur le dos de l'appareil, poussée lente"), 7, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-6.6, 2.9, -0.1], [-7.4, 2.6, 0.4], k), [APP[0], APP[1], APP[2]], mel(34, 28, k), 0.5, 0.46), 0.52);
  }),
  P("s08p4", t(RUE + ", de nuit", "le narrateur qui court", "« et couru dans le cadre » : il file vers le banc", "caméra basse devant lui, recul rapide"), 7, 12, (c) => {
    const g = posA(c, "gar");
    return etat(c, viser([g[0] + 5.6, 1.3, g[2] + 3.0], [g[0], g[1] + 1.7, g[2]], 52, 0.5, 0.45), 0.5);
  }),
  P("s08p5", t(RUE + ", de nuit", "la mère qui entre dans le jardin", "elle rejoint son repère : « ma mère »", "vue de l'appareil sur le muret, léger zoom"), 7, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([-10.0, 2.4, 1.4], [-15.7, 2.0, -1.4], mel(44, 38, k), 0.5, 0.45), 0.5);
  }),
  P("s08p6", t(RUE + ", de nuit", "le narrateur et monsieur Étienne sur le banc", "« moi, et lui, traîné par la manche » : il l'attrape par la manche", "plan moyen depuis la rue, poussée"), 7, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-3.8, 2.4, -0.4], [-1.8, 2.4, -1.0], k), [BANC[0] - 1.0, 2.2, BANC[2]], mel(48, 42, k), 0.5, 0.46), 0.5);
  }),
  P("s08p7", t(RUE + ", de nuit", "la famille qui court se placer devant l'appareil", "ils arrivent dans le cadre, le flash éclate", "plan depuis la rue : l'appareil au premier plan, la famille au fond, flash blanc"), 7, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-6.4, 2.6, 2.8], [-6.9, 2.5, 2.4], k), [-14.6, 1.9, -0.6], mel(50, 46, k), 0.5, 0.45), 0.5);
  }),
  P("s08p8", t(NMAI + ", de nuit", "le narrateur accroche la nouvelle photo (trois personnes)", "« j'ai accroché la nouvelle photo »", "plan large puis poussée vers la photo, éclat doré"), 7, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(n(2.6, 3.8, -3.6), n(1.2, 4.2, -5.8), k), PH_N, mel(58, 50, k), 0.5, 0.5), 0.46);
  }),

  // ============ SCÈNE 9 — le matin
  P("s09p1", t(RUE + ", au matin", "la maison N vue du jardin", "le matin se lève : « au matin »", "grue ascendante depuis le jardin vers la porte"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-14.0, 1.6, -0.6], [-12.0, 3.4, 0.2], k), [-23, 2.8, 0], mel(54, 52, k), 0.5, 0.46), 0.36);
  }),
  P("s09p2", t(NMAI + ", au matin", "la mère et le narrateur devant la photo", "« ma mère l'a regardée »", "plan large derrière eux, poussée"), 8, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(n(-0.3, 3.9, -1.0), n(-0.3, 3.8, -2.2), k), n(0, 3.7, -10.6), mel(72, 66, k), 0.5, 0.5), 0.36);
  }),
  P("s09p3", t(NMAI + ", au matin", "la mère", "elle murmure : « Étienne ? »", "gros plan de profil, poussée lente sur ses lèvres"), 8, 8, (c) => {
    const k = lisse(c.p);
    const m = hautA(c, "mere", 2.3);
    return etat(c, viser([mel(-24.6, -25.4, k), mel(m[1] + 0.35, m[1] + 0.25, k), mel(0.5, -0.1, k)], [m[0], m[1] - 0.05, m[2]], mel(38, 33, k), 0.5, 0.42), 0.36);
  }),
  P("s09p4", t(NMAI + ", au matin", "monsieur Étienne dans l'encadrement de la porte", "« et mon père, sur le seuil » : sa silhouette dans la lumière", "plan oblique depuis l'intérieur vers la porte, contre-jour"), 8, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-21.2, 3.2, 3.4], [-21.8, 3.0, 2.8], k), [-18.8, 2.4, 0], mel(58, 54, k), 0.5, 0.46), 0.34);
  }),
  P("s09p5", t(NMAI + ", au matin", "monsieur Étienne ouvre les bras, la mère et le narrateur avancent", "« a ouvert les bras »", "plan de côté, les trois en profil"), 8, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-25.0, 3.4, 4.6], [-24.6, 3.3, 4.2], k), [-20.8, 2.2, 0.0], mel(64, 56, k), 0.5, 0.47), 0.34);
  }),

  // ============ SCÈNE 10 — l'étreinte, la question
  P("s10p1", t(NMAI + ", au matin", "les trois dans les bras", "étreinte, cœurs flottants, halo doré", "orbite lente autour du trio, côté intérieur"), 9, 0, (c) => {
    const k = lisse(c.p);
    const ctr: V3 = [-19.6, 2.3, -0.2];
    const a = mel(3.14, 2.6, k);
    const r = mel(5.0, 4.4, k);
    return etat(c, viser([ctr[0] + Math.cos(a) * r, mel(2.8, 3.2, k), ctr[2] + Math.sin(a) * r], ctr, mel(66, 60, k), 0.5, 0.46), 0.34);
  }),
  P("s10p2", t(NMAI + " et la rue", "le trio dans l'embrasure, de plus en plus petit", "« le plus dur, ce n'est pas d'être oublié »", "recul par la fenêtre puis grue ascendante"), 9, 7, (c) => {
    const k = lisse(c.p);
    // A (dans la pièce) → B (dans l'embrasure de la fenêtre, |z| entre 2,8 et 6) → C (haut dans la rue) : jamais à travers un mur ni un corps
    const A: V3 = [-22.0, 3.9, -4.2];
    const B: V3 = [-18.2, 4.3, -4.5];
    const C2: V3 = [-8.0, 8.8, 4.0];
    const u = k;
    const pos = u < 0.4 ? mel3(A, B, lisse(u / 0.4)) : mel3(B, C2, lisse((u - 0.4) / 0.6));
    return etat(c, viser(pos, [-19.6, 2.5, 0], mel(56, 46, k), 0.5, 0.46), 0.4);
  }),
  P("s10p3", t(RUE + " au crépuscule", "l'appareil sur le muret, LED rouge qui clignote", "« c'est d'être celui qui prend la photo »", "gros plan sur l'appareil, poussée lente"), 9, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-6.6, 2.7, 4.2], [-7.6, 2.4, 3.4], k), [APP[0], APP[1], APP[2]], mel(36, 30, k), 0.5, 0.46), 0.5);
  }),
  P("s10p4", t(RUE + " au crépuscule", "aucun : toutes les maisons, une photo à chaque fenêtre", "« et chez toi, qui la prend, sans jamais être dessus ? »", "vue aérienne calme dans l'axe de la rue, lent recul ascendant puis fondu au noir"), 9, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-1.0, 9.0, 25], [1.0, 14.5, 40], k), mel3([-2, 3.4, -20], [-2, 2.4, -34], k), mel(60, 56, k), 0.5, 0.46), 0.5);
  }),
];
