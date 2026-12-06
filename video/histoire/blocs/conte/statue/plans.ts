/**
 * « Règle n°3 : on ne parle jamais à la statue » — mise en scène plan par plan (récit : histoires/recits/regle-statue.json). Chaque plan démarre sur un mot [scène, mot]
 * (`npx tsx scripts/mots.ts regle-statue`). Jamais deux coupes à moins de 0,7 s : les repères sont choisis pour cela.
 * Images-clés : le panneau « RÈGLE N°3 » et les passants la main sur la bouche (s01), la tête de pierre qui se penche (s04), les lèvres qui bougent (s05),
 * la lueur dorée dans la poitrine (s06), le souvenir doré de la mère (s07), la main sur la tête (s08), l'étreinte en orbite (s09), le calme final (s10).
 * Garde-fous caméra : jamais dans le socle (rayon 4,9 à la base, fût ±2,35 jusqu'à y = 2), ni dans la jupe, ni dans un personnage ; la salle du conseil reste
 * entre x = 587 et 613, |z| < 10.
 */
import type { PlanGen } from "../../types";
import { HANCHE } from "../../avatar";
import { P, entre, lisse, mel, mel3, orb, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, fondDe, parseAmb } from "./Decor";
import { ma } from "./monde";
import { DEBOUT_GAR } from "./histoire";
import { acteurAff, type DonneesStatueConte } from "./persos";
import { ciblesA, rigDe } from "./scene";

type Ev = Record<string, number>;
type C = { T: number; p: number; data: unknown };
const DS = (c: C) => c.data as DonneesStatueConte & { fin: number };
const evD = (c: C) => DS(c).ev;
const bosse = (T: number, t0: number, dur: number) => Math.max(0, 1 - Math.abs(T - t0) / dur);
const decroit = (T: number, t0: number, dur: number) => (T < t0 ? 0 : Math.max(0, 1 - (T - t0) / dur));
const sm = (x: number) => lisse(Math.max(0, Math.min(1, x)));

/** Points de la statue (monde) à l'instant courant. */
const sta = (c: C) => rigDe(DS(c), c.T).pts;
/** Centre de la tête d'un acteur (monde). */
function teteDe(c: C, id: string, dh = 0): V3 {
  const a = acteurAff(DS(c), id, c.T);
  if (!a) return [0, 3, 0];
  return [a.p[0], a.p[1] + a.echelle * (HANCHE + (a.pose.y ?? 0) + 1.4 + dh), a.p[2]];
}
/** Point à hauteur `h` (échelle de l'acteur) au-dessus de ses pieds. */
function hautDe(c: C, id: string, h: number): V3 {
  const a = acteurAff(DS(c), id, c.T);
  if (!a) return [0, 0, 0];
  return [a.p[0], a.p[1] + h * a.echelle, a.p[2]];
}
/** Point dans le repère d'un acteur : +z devant lui, +x à sa gauche, y absolu (monde). */
function devant(c: C, id: string, x: number, y: number, z: number): V3 {
  const a = acteurAff(DS(c), id, c.T);
  if (!a) return [0, y, 0];
  const e = a.echelle;
  return [a.p[0] + (x * Math.cos(a.ry) + z * Math.sin(a.ry)) * e, y, a.p[2] + (-x * Math.sin(a.ry) + z * Math.cos(a.ry)) * e];
}
/** Caméra du côté du garçon : `d` devant l'acteur `id` (vers le garçon), décalée de `lat` sur le côté et de `dy` en hauteur. */
function versGarcon(c: C, id: string, d: number, lat: number, dy = 0.1): V3 {
  const h = teteDe(c, id);
  const g = teteDe(c, "gar");
  let ux = g[0] - h[0];
  let uz = g[2] - h[2];
  const n = Math.hypot(ux, uz) || 1;
  ux /= n;
  uz /= n;
  return [h[0] + ux * d - uz * lat, h[1] + dy, h[2] + uz * d + ux * lat];
}
/** Direction horizontale de regard de la statue (de la tête vers le visage). */
function dirVisage(c: C): V3 {
  const s = sta(c);
  const d: V3 = [s.visage[0] - s.pivotTete[0], s.visage[1] - s.pivotTete[1], s.visage[2] - s.pivotTete[2]];
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  return [d[0] / n, d[1] / n, d[2] / n];
}
/** Point devant le visage de la statue : `d` unités dans sa direction de regard, décalé de (dx, dy, dz) monde. */
function faceStatue(c: C, d: number, dx = 0, dy = 0, dz = 0): V3 {
  const s = sta(c);
  const u = dirVisage(c);
  return [s.tete[0] + u[0] * d + dx, s.tete[1] + u[1] * d + dy, s.tete[2] + u[2] * d + dz];
}

/** Secousses : doigt qui se referme, tête qui bouge, agenouillement, première voix, étreinte. */
function tremble(c: C, ev: Ev): number {
  const T = c.T;
  let a = 0;
  a += 0.022 * decroit(T, ev.doigtB, 0.5) * (T >= ev.doigtB ? 1 : 0);
  a += 0.012 * bosse(T, ev.teteA + 0.3, 0.5);
  a += 0.03 * (T >= ev.agenA && T < ev.agenB + 0.3 ? Math.sin(T * 19) * 0.5 + 0.55 : 0);
  a += 0.02 * decroit(T, ev.g1A, 0.5) * (T >= ev.g1A ? 1 : 0);
  a += 0.02 * decroit(T, ev.g2A, 0.5) * (T >= ev.g2A ? 1 : 0);
  a += 0.03 * decroit(T, ev.embA + 0.2, 0.7) * (T >= ev.embA + 0.2 ? 1 : 0);
  return a;
}

function etat(c: C, cam: Cam, vignette = 0.38, extra: { brume?: [number, number]; teinte?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const amb = ambianceDe(T, ev);
  const f = fondDe(amb);
  const m = parseAmb(amb);
  const souvenir = (m.a === "souvenir" ? 1 - m.k : 0) + (m.b === "souvenir" ? m.k : 0);
  const sh = tremble(c, ev);
  const cam2 = sh > 0.002 ? { ...cam, pos: plus(cam.pos, secousse(T, sh)) } : cam;
  const [n0, n1] = extra.brume ?? (cam.pos[0] > 300 ? [40, 170] : [80, 330]);
  const fx: EtatConte["fx"] = { vignette: vignette + 0.1 * souvenir };
  // éclats : or de l'étreinte, lavande de l'écharpe, premier mot de la statue
  const or = 0.26 * decroit(T, ev.embB - 0.2, 1.4) * (T >= ev.embB - 0.2 ? 1 : 0);
  const lav = 0.2 * bosse(T, ev.lavande + 0.3, 0.9);
  const voix = 0.16 * bosse(T, ev.g1A + 0.1, 0.35);
  if (or > 0.02) fx.flash = ["#FFE0A0", or];
  else if (lav > 0.02) fx.flash = ["#C9B3FF", lav];
  else if (voix > 0.02) fx.flash = ["#FFE6B0", voix];
  if (extra.teinte) fx.teinte = extra.teinte;
  else if (souvenir > 0.05) fx.teinte = ["#E9C99A", 0.1 * souvenir];
  const fin = DS(c).fin;
  if (T > fin - 1.5) fx.noir = lisse(entre(T, fin - 1.5, fin - 0.08));
  return { cam: cam2, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, ambiance: amb, fx };
}
const t = (decor: string, persos: string, action: string, camera: string) => `Décor : ${decor} | Personnages : ${persos} | Action : ${action} | Caméra : ${camera}`;

const PLACE = "petite place d'automne en blocs, pavés ronds, platanes dorés, réverbères à globe jaune, façades pastel à volets, ciel lavande";
const SOCLE = "la statue de pierre (femme drapée, bras ouverts, 3 fois la taille d'un humain) sur son socle";
const MAIRIE = "salle du conseil de la mairie, parquet, grandes fenêtres, lumière dorée du souvenir";

// Repères
const SIGN: V3 = [-5.2, 5.0, 9.7];
const STATUE_C: V3 = [0, 6.4, 0];

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : le panneau, la statue, les passants la main sur la bouche, la poussière à l'œil
  P("s01p1", t(PLACE, "un vieux à la canne passe la tête basse, la main sur la bouche", "le panneau « RÈGLE N°3 — NE PAS PARLER À LA STATUE » sur un réverbère, la statue derrière", "plan bas, lent glissé vers le panneau, la statue qui dépasse derrière"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-4.4, 4.0, 19.6], [-4.0, 4.1, 18.2], k), SIGN, mel(66, 60, k), 0.5, 0.5), 0.42);
  }),
  P("s01p2", t(PLACE, "une dame au panier passe la main sur la bouche", `${SOCLE}, la règle « on ne parle jamais à la statue »`, "plan large, la statue entière, passants au premier plan"), 0, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([6.5, 4.8, 16.4], [4.5, 5.0, 15.0], k), [0, 5.3, 0], mel(60, 56, k), 0.5, 0.5), 0.42);
  }),
  P("s01p3", t(PLACE, "aucun", "la place entière : le panneau à gauche, la statue au centre « de la place »", "travelling latéral doux depuis l'est"), 0, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([13.0, 4.6, 9.0], [11.4, 4.8, 7.6], k), [-0.5, 6.0, 0], mel(62, 58, k), 0.5, 0.5), 0.42);
  }),
  P("s01p4", t(SOCLE, "aucun", "« parce que la statue apprend » : une poussière de pierre glisse d'une paupière", "poussée vers le visage, cadrage serré"), 0, 20, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([6.0, 8.4, 11.0], [2.2, s.tete[1] + 0.1, 4.6], k), s.visage, mel(50, 30, k), 0.5, 0.46), 0.46);
  }),

  // ============ SCÈNE 2 — la femme de pierre, les bras ouverts ; tout ce qu'on lui dit, elle le retient ; on passe en silence
  P("s02p1", t(PLACE, "aucun", "« une femme de pierre » : la statue entière, drapée, les bras ouverts, vue d'en bas", "plan large en contre-plongée, montée lente"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0.4, 2.4, 16.0], [1.4, 3.4, 14.8], k), [0, 5.8, 0], mel(66, 60, k), 0.5, 0.45), 0.4);
  }),
  P("s02p2", t(SOCLE, "aucun", "« les bras ouverts » : les deux mains de pierre ouvertes, accueillantes", "plan frontal large sur les bras, poussée lente"), 1, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0, 6.8, 16.2], [0, 7.0, 14.4], k), [0, 7.2, 0], mel(58, 54, k), 0.5, 0.5), 0.4);
  }),
  P("s02p3", t(SOCLE, "aucun", "« tout ce qu'on lui dit, elle le retient » : gros plan sur l'oreille de pierre", "gros plan sur l'oreille, glissé lent"), 1, 7, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([s.oreilleG[0] + 3.9, s.oreilleG[1] + 0.4, s.oreilleG[2] + 0.7], [s.oreilleG[0] + 2.9, s.oreilleG[1] + 0.3, s.oreilleG[2] + 0.6], k), [s.oreilleG[0], s.oreilleG[1] - 0.05, s.oreilleG[2] + 0.02], mel(36, 30, k), 0.5, 0.5), 0.46);
  }),
  P("s02p4", t(PLACE, "des passants de dos, la tête basse, qui défilent devant la statue", "« alors on passe devant elle en silence » : silhouettes qui défilent", "plan bas à hauteur de passant, la statue qui domine"), 1, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([8.4, 2.6, 16.2], [6.8, 2.8, 15.2], k), [0, 5.2, 0], mel(66, 62, k), 0.5, 0.46), 0.44);
  }),
  P("s02p5", t(PLACE, "aucun", "« en silence » : la statue immobile, la place vide sous la lune", "plan large calme, très lent recul"), 1, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([9.0, 3.6, 11.4], [10.6, 3.8, 12.6], k), [0, 6.0, 0], mel(58, 60, k), 0.5, 0.46), 0.46);
  }),

  // ============ SCÈNE 3 — le garçon désobéit : chaque soir, le banc ; la maison vide derrière lui (montage de soirs)
  P("s03p1", t(PLACE, "le garçon (écharpe lavande trop grande) traverse la place vers le banc", "« moi, j'ai désobéi » : il marche vers la statue interdite", "plan large suiveur, le garçon petit devant la statue immense"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0.4, 3.4, 16.6], [0.8, 3.4, 15.6], k), mel3(teteDe(c, "gar"), [0, 4.6, 0], 0.08), mel(54, 50, k), 0.5, 0.64), 0.42);
  }),
  P("s03p2", t(PLACE, "le garçon, de profil, longe le banc", "« depuis que maman est partie » : il avance, la tête basse", "plan moyen de profil, suivi"), 2, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([9.2, 2.8, 4.2], [8.4, 2.8, 4.6], k), teteDe(c, "gar", 0.05), mel(44, 40, k), 0.5, 0.46), 0.42);
  }),
  P("s03p3", t(PLACE, "le garçon s'assoit sur le banc (premier soir, crépuscule)", "« chaque soir » : le banc, les feuilles dorées, la statue face à lui", "plan de face rapproché depuis la statue, léger recul"), 2, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([3.6, 3.3, 3.4], [3.0, 3.1, 3.0], k), mel3(teteDe(c, "gar", -0.1), [0, 2.4, 6.6], 0.3), mel(44, 40, k), 0.5, 0.44), 0.42);
  }),
  P("s03p4", t(PLACE, "le garçon de dos sur le banc, la statue immense devant lui (deuxième soir, nuit bleue)", "« sur son banc » : plan par-dessus l'épaule, la statue qui domine", "plan par-dessus l'épaule, contre-plongée sur la statue"), 2, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([1.8, 4.8, 13.2], [1.2, 5.0, 12.2], k), [0, 5.0, 1.0], mel(62, 60, k), 0.5, 0.5), 0.44);
  }),
  P("s03p5", t(PLACE, "le garçon de profil qui parle à voix basse (troisième soir, crépuscule violet)", "« et je lui raconte » : il parle, ses lèvres bougent, des feuilles s'accumulent", "plan de profil serré depuis l'est"), 2, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([8.6, 3.4, 4.0], [7.4, 3.3, 4.4], k), teteDe(c, "gar"), mel(46, 42, k), 0.36, 0.46), 0.44);
  }),
  P("s03p6", t(PLACE, "le garçon seul sur le banc ; derrière lui, la maison vide (fenêtres noires), nuit profonde", "« plus à dire à la maison » : sa maison sombre dans son dos", "plan face à lui, la maison noire au fond, poussée lente"), 2, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-2.8, 3.2, 3.4], [-2.2, 3.2, 3.8], k), teteDe(c, "gar", 0.1), mel(54, 50, k), 0.3, 0.5), 0.46);
  }),

  // ============ SCÈNE 4 — rien… puis un doigt se referme, puis la tête se penche
  P("s04p1", t(PLACE, "le garçon sur le banc, petit ; la statue qui ne bouge pas", "« au début, rien » : place calme, feuilles qui tombent", "plan large en surplomb, la statue entière et le garçon"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([8.2, 7.2, 17.0], [7.0, 7.0, 15.8], k), [0, 5.4, 3.4], mel(66, 62, k), 0.5, 0.5), 0.42);
  }),
  P("s04p2", t(SOCLE, "aucun", "« puis un soir » : la statue vue d'en bas par le garçon", "contre-plongée du banc, la statue immense, très lent mouvement vers le haut"), 3, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0.5, 3.0, 5.7], [0.2, 3.2, 5.5], k), [0, mel(6.4, 7.2, k), 0], mel(72, 68, k), 0.5, 0.46), 0.46);
  }),
  P("s04p3", t(SOCLE, "aucun", "« l'un de ses doigts s'est refermé » : un doigt de pierre se plie, grains de poussière", "gros plan sur la main, léger travelling"), 3, 8, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([s.mainG[0] + 3.4, s.mainG[1] + 0.6, s.mainG[2] + 3.4], [s.mainG[0] + 2.7, s.mainG[1] + 0.4, s.mainG[2] + 2.8], k), [s.mainG[0] + 0.1, s.mainG[1] - 0.45, s.mainG[2] + 0.2], mel(40, 34, k), 0.5, 0.5), 0.46);
  }),
  P("s04p4", t(SOCLE, "aucun", "« puis sa tête… » : le visage de pierre, calme, de trois quarts", "plan serré de trois quarts, légère dérive"), 3, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(faceStatue(c, mel(6.4, 5.4, k), 3.0, -1.4, 0), sta(c).tete, mel(34, 32, k), 0.5, 0.46), 0.46);
  }),
  P("s04p5", t(SOCLE, "le garçon (dos), la tête de pierre qui se penche vers lui", "« penchée vers moi » : le visage s'incline vers le garçon", "plan depuis le banc, le visage au-dessus de nous qui descend"), 3, 16, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([0.4, 3.3, 5.6], [0.2, 3.4, 5.3], k), [s.visage[0], s.visage[1] - 0.1, s.visage[2]], mel(54, 48, k), 0.5, 0.36), 0.46);
  }),
  P("s04p6", t(SOCLE, "le garçon de profil qui lève les yeux, le visage de pierre tout près de lui", "« pour mieux m'entendre » : l'oreille de la statue vers lui", "plan latéral entre les deux, légère poussée"), 3, 19, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    const g = teteDe(c, "gar");
    return etat(c, viser(mel3([9.6, 6.4, 12.0], [8.6, 6.6, 11.0], k), mel3(g, s.tete, 0.5), mel(56, 52, k), 0.5, 0.5), 0.46);
  }),

  // ============ SCÈNE 5 — les voisins : « tais-toi ! » ; les lèvres bougent ; elle répète « Maman me manque »
  P("s05p1", t(PLACE, "deux voisins (vieux monsieur, dame) s'approchent du banc ; le garçon assis", "« les voisins ont vu » : ils arrivent par les côtés de la place", "plan large depuis le sud, la statue au fond"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([6.6, 7.0, 16.6], [5.2, 6.8, 15.4], k), [0, 4.8, 3.6], mel(66, 62, k), 0.5, 0.5), 0.42);
  }),
  P("s05p2", t(PLACE, "le voisin, de trois quarts, qui se penche : « tu l'entraînes »", "« Tu l'entraînes… » : il montre du doigt, inquiet", "plan moyen sur le voisin, léger rapprochement"), 4, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(versGarcon(c, "voisV", 4.4, 1.6), versGarcon(c, "voisV", 3.6, 1.2), k), teteDe(c, "voisV"), mel(46, 40, k), 0.5, 0.46), 0.44);
  }),
  P("s05p3", t(PLACE, "la voisine, de trois quarts, la main devant la bouche : « tais-toi ! »", "« tais-toi ! » : elle le dit à demi, le doigt tendu", "gros plan sur la voisine, poussée sèche"), 4, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(versGarcon(c, "voisD", 4.2, -1.6), versGarcon(c, "voisD", 3.4, -1.2), k), teteDe(c, "voisD"), mel(42, 35, k), 0.5, 0.46), 0.46);
  }),
  P("s05p4", t(SOCLE, "aucun", "« ses lèvres de pierre ont bougé » : la bouche de la statue, poussière qui tombe", "gros plan sur la bouche, poussée très lente"), 4, 11, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(faceStatue(c, mel(4.8, 3.8, k), 0.7, -1.3, 0), [s.tete[0], mel(s.tete[1], s.bouche[1], 0.5), s.tete[2]], mel(32, 26, k), 0.5, 0.5), 0.46);
  }),
  P("s05p5", t(SOCLE, "le garçon de dos, la statue qui parle devant lui", "« elle répétait mes phrases » : ses lèvres suivent les siennes", "plan par-dessus l'épaule du garçon sur le visage de la statue"), 4, 18, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([-0.9, 3.4, 8.4], [-0.5, 3.4, 7.8], k), mel3(s.tete, teteDe(c, "gar"), 0.2), mel(46, 42, k), 0.55, 0.42), 0.44);
  }),
  P("s05p6", t(SOCLE, "aucun", "« Maman me manque » : le visage de pierre, doux, qui murmure", "gros plan de face, poussée lente"), 4, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(faceStatue(c, mel(4.8, 3.7, k), 0.5, -1.3, 0), sta(c).tete, mel(32, 28, k), 0.5, 0.47), 0.48);
  }),

  // ============ SCÈNE 6 — une autre voix : elle dit des phrases jamais dites, lueur dorée dans la poitrine
  P("s06p1", t(PLACE, "le garçon seul sur le banc, nuit profonde", "« puis, un soir » : la place est sombre, les lampes dorées", "plan large latéral, la statue qui domine au fond"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([8.4, 7.4, 17.0], [7.2, 7.2, 16.0], k), [0, 4.6, 3.4], mel(62, 58, k), 0.5, 0.5), 0.46);
  }),
  P("s06p2", t(PLACE, "le garçon se lève, saisi", "« elle a dit… » : il se lève, les yeux écarquillés", "gros plan sur le visage, de face, depuis la statue"), 5, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-2.2, 3.2, 2.7], [-2.6, 3.1, 2.9], k), teteDe(c, "gar"), mel(38, 35, k), 0.5, 0.45), 0.46);
  }),
  P("s06p3", t(SOCLE, "le garçon (petit, debout) ; la statue, une lueur naît dans sa poitrine", "« que je ne lui avais jamais dites » : une lueur dorée s'allume sous la robe", "plan large depuis le sol, contre-plongée sur le buste"), 5, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-1.8, 3.6, 10.0], [-1.0, 4.2, 8.8], k), [0, mel(7.2, 8.0, k), 0.4], mel(62, 56, k), 0.5, 0.47), 0.44);
  }),
  P("s06p4", t(SOCLE, "aucun", "« Mange ta soupe, mon grand » : la bouche de pierre parle, lueur dorée sur le visage", "gros plan sur le visage qui parle, poussée lente"), 5, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(faceStatue(c, mel(4.8, 3.8, k), -0.7, -1.3, 0), sta(c).tete, mel(34, 30, k), 0.5, 0.46), 0.44);
  }),
  P("s06p5", t(PLACE, "le garçon debout, bouche entrouverte, yeux humides", "il reste figé : il reconnaît la voix", "gros plan sur le visage, poussée très lente"), 5, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-5.2, 3.3, 3.0], [-4.8, 3.2, 3.2], k), teteDe(c, "gar", 0.02), mel(36, 31, k), 0.5, 0.45), 0.46);
  }),
  P("s06p6", t(SOCLE, "le garçon minuscule au pied de la statue, éclairée d'or", "« avec la voix de maman » : toute la statue brille, grains d'or qui montent", "plan large frontal, recul lent, lumière dorée"), 5, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([5.5, 4.2, 15.5], [5.0, 4.4, 16.4], k), mel3([0, 6.0, 0.4], [0, 5.6, 1.0], k), mel(62, 60, k), 0.5, 0.48), 0.42);
  }),

  // ============ SCÈNE 7 — le souvenir (doré) : maman devant la statue, le lacet, la règle, le vote, la maladie
  P("s07p1", t(PLACE, "le garçon, le visage éclairé d'or, qui comprend", "« j'ai compris » : un pas en arrière, le regard fixe", "gros plan sur le visage, face à la statue"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-1.5, 3.3, 2.9], [-2.0, 3.2, 3.1], k), teteDe(c, "gar"), mel(34, 30, k), 0.5, 0.46), 0.46);
  }),
  P("s07p2", t(PLACE, "SOUVENIR : maman (long manteau prune, écharpe lavande, chignon) arrive devant la statue", "« maman s'arrêtait chaque soir » : la place dorée, la mère qui avance", "plan large doré, travelling lent, la statue derrière"), 6, 2, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([12.0, 3.6, 15.0], [11.0, 3.6, 14.0], k), mel3(teteDe(c, "mere"), [1.6, 5.0, 2.0], 0.35), mel(56, 52, k), 0.5, 0.5), 0.44);
  }),
  P("s07p3", t(PLACE, "SOUVENIR : maman de dos, face à la statue immense", "« devant la statue » : elle lève les yeux, la lune se déplace", "plan par-dessus l'épaule, contre-plongée"), 6, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-1.0, 3.6, 17.0], [0.4, 3.8, 16.2], k), mel3(teteDe(c, "mere"), [1.0, 5.5, 1.2], 0.35), mel(60, 56, k), 0.5, 0.5), 0.44);
  }),
  P("s07p4", t(PLACE, "SOUVENIR : maman, un peu pâle, accroupie au pied du socle, elle chuchote", "« soi-disant pour son lacet » : elle murmure vraiment à la statue, petite toux", "plan moyen serré de trois quarts, poussée lente"), 6, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([8.6, 1.8, 2.2], [7.6, 1.8, 2.6], k), teteDe(c, "mere", -0.05), mel(54, 48, k), 0.5, 0.46), 0.44);
  }),
  P("s07p5", t(MAIRIE, "SOUVENIR : maman tient le parchemin « RÈGLE N°3 » avec son sceau de cire", "« et la règle numéro trois » : le texte du parchemin, le sceau qui se pose", "plan serré de face sur le parchemin, poussée"), 6, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(ma(-0.2, 3.5, 0.9), ma(-0.2, 3.5, -0.4), k), ma(-0.4, 3.3, -3.0), mel(50, 40, k), 0.5, 0.46), 0.4, { brume: [40, 160] });
  }),
  P("s07p6", t(MAIRIE, "SOUVENIR : les conseillers de dos, les mains qui se lèvent ; maman au fond avec le registre", "« c'est elle qui l'a fait voter » : le vote, les mains levées", "plan large depuis le fond de la salle, derrière les conseillers"), 6, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(ma(0.8, 4.4, 5.4), ma(0.4, 4.2, 4.2), k), ma(-0.4, 3.0, -3.8), mel(48, 42, k), 0.5, 0.5), 0.4, { brume: [40, 160] });
  }),
  P("s07p7", t(PLACE, "SOUVENIR : maman pâle au pied de la statue, elle tousse puis s'éloigne", "« l'année où elle est tombée malade » : la toux, la main sur la poitrine", "plan moyen de trois quarts, légère poussée"), 6, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([12.4, 3.6, 1.4], [11.6, 3.6, 1.8], k), teteDe(c, "mere", -0.3), mel(58, 52, k), 0.5, 0.48), 0.46);
  }),

  // ============ SCÈNE 8 — la statue s'agenouille, la main sur la tête, la voix de maman
  P("s08p1", t(SOCLE, "le garçon près du socle, tout petit", "« hier, la statue… » : la place, la nuit, la statue qui s'apprête", "plan large bas, de côté"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([12.5, 6.0, 5.6], [11.2, 5.8, 5.0], k), [-0.5, 6.4, 1.6], mel(66, 62, k), 0.5, 0.5), 0.44);
  }),
  P("s08p2", t(SOCLE, "la statue s'agenouille avec effort (jupe qui se plisse, poussière)", "« s'est agenouillée » : la statue plie les genoux, poussière de pierre", "plan latéral large, travelling lent, légères secousses"), 7, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([12.0, 5.0, 5.0], [10.6, 4.8, 4.4], k), [0.5, 5.2, 2.0], mel(66, 60, k), 0.5, 0.5), 0.44);
  }),
  P("s08p3", t(SOCLE, "la main de pierre descend et se pose sur la tête du garçon", "« m'a posé la main sur la tête » : la main se pose, doucement", "plan serré sur la tête du garçon et la main, trois quarts"), 7, 5, (c) => {
    const k = lisse(c.p);
    const g = ciblesA(DS(c), c.T);
    return etat(c, viser(mel3([4.6, 5.4, 8.6], [3.4, 4.8, 7.4], k), [g.tete[0], g.tete[1] - 0.15, g.tete[2]], mel(38, 34, k), 0.5, 0.44), 0.44);
  }),
  P("s08p4", t(SOCLE, "la statue penchée au-dessus du garçon, lueur dorée", "« et a dit avec la voix de maman » : le visage de pierre s'incline, lueur dorée", "plan serré de trois quarts sur le visage, poussée lente"), 7, 12, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([s.visage[0] + 4.4, s.visage[1] - 1.5, s.visage[2] + 3.4], [s.visage[0] + 3.4, s.visage[1] - 1.3, s.visage[2] + 3.0], k), s.visage, mel(44, 38, k), 0.5, 0.48), 0.42);
  }),
  P("s08p5", t(SOCLE, "la statue, lèvres qui bougent, lueur dorée sur le visage", "« Si tu m'entends, mon grand… » : le visage parle, grains d'or", "gros plan de face sur le visage qui parle, poussée très lente"), 7, 22, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser([s.visage[0] + mel(3.6, 2.8, k), s.visage[1] - mel(2.4, 2.2, k), s.visage[2] + mel(2.8, 2.4, k)], s.visage, mel(36, 31, k), 0.5, 0.5), 0.4);
  }),
  P("s08p6", t(SOCLE, "le garçon, la main de pierre sur son bonnet, il pleure à demi", "« c'est que tu as désobéi » : son visage, la peur, puis le soulagement", "gros plan de profil sur le garçon, la main au-dessus"), 7, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([3.7, 2.9, 5.4], [3.3, 2.8, 5.0], k), teteDe(c, "gar", 0.05), mel(32, 29, k), 0.5, 0.45), 0.44);
  }),
  P("s08p7", t(SOCLE, "la statue agenouillée, le garçon sous sa main : un seul groupe", "« je savais que tu viendrais » : la statue sourit presque, le garçon lève les yeux", "plan moyen en léger travelling, les deux dans le cadre"), 7, 32, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([-4.8, 3.6, 8.2], [-3.8, 3.6, 7.2], k), mel3(s.visage, teteDe(c, "gar"), 0.45), mel(52, 46, k), 0.5, 0.46), 0.42);
  }),

  // ============ SCÈNE 9 — « elle m'a tout dit » : rire puis larmes, les bras s'ouvrent, il s'y jette, l'étreinte (orbite), la lavande
  P("s09p1", t(SOCLE, "le garçon : rire qui se brise en larmes", "« elle m'a tout dit » : son visage, un sourire mouillé", "gros plan sur le visage, poussée lente"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([2.9, 2.7, 3.1], [2.7, 2.6, 3.3], k), teteDe(c, "gar"), mel(32, 28, k), 0.5, 0.45), 0.44);
  }),
  P("s09p2", t(SOCLE, "la statue penchée, la main sur la tête du garçon", "« les mots pour mes dix ans, pour mes chagrins » : les deux, de profil", "plan latéral moyen, très lente dérive"), 8, 5, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser(mel3([s.visage[0] - 3.8, s.visage[1] - 1.5, s.visage[2] + 3.4], [s.visage[0] - 3.0, s.visage[1] - 1.3, s.visage[2] + 3.0], k), mel3([s.visage[0], s.visage[1] + 0.7, s.visage[2]], teteDe(c, "gar"), 0.35), mel(50, 46, k), 0.5, 0.47), 0.42);
  }),
  P("s09p3", t(SOCLE, "la statue, visage doux qui parle, lueur dorée", "« Maman lui avait appris » : le visage tendre de la statue", "gros plan sur le visage, glissé latéral lent"), 8, 14, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser([s.visage[0] + mel(-2.2, -1.2, k), s.visage[1] - 1.3, s.visage[2] + 3.3], s.visage, mel(32, 28, k), 0.5, 0.47), 0.42);
  }),
  P("s09p4", t(SOCLE, "le garçon en larmes, sous la main", "« une année entière de moi » : les larmes, la main de pierre au-dessus de lui", "gros plan de l'autre côté, poussée lente"), 8, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-2.9, 2.7, 3.1], [-2.7, 2.6, 3.3], k), teteDe(c, "gar", 0.02), mel(30, 27, k), 0.5, 0.45), 0.44);
  }),
  P("s09p5", t(SOCLE, "la statue relève la main, ses bras commencent à s'ouvrir", "« puis elle a ouvert… » : la main quitte la tête, les bras se déploient", "plan large frontal en hauteur, légère descente"), 8, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0.5, 7.0, 13.4], [0.5, 7.2, 12.0], k), [0, 4.4, 3.0], mel(58, 54, k), 0.5, 0.48), 0.42);
  }),
  P("s09p6", t(SOCLE, "les bras de pierre grands ouverts, le garçon au centre", "« ses bras de pierre » : les bras ouverts, le garçon s'élance", "plan frontal large, symétrique, léger recul"), 8, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-2.0, 6.6, 15.4], [-1.0, 6.8, 16.2], k), [0, 4.4, 2.6], mel(58, 56, k), 0.5, 0.48), 0.42);
  }),
  P("s09p7", t(SOCLE, "l'étreinte : le garçon dans les bras de pierre, feuilles d'or qui tournent", "« c'était froid » : l'étreinte, la caméra tourne autour", "orbite lente autour des deux, feuilles dorées"), 8, 31, (c) => {
    const k = lisse(c.p);
    return etat(c, orb([0, 4.0, 3.4], [8.4, 7.0], [0.95, -0.3], [5.2, 6.0], k, 52, 0.46), 0.4);
  }),
  P("s09p8", t(SOCLE, "le garçon blotti contre la pierre, écharpe lavande, halo violet", "« et ça sentait sa lavande » : l'écharpe, la lueur lavande autour d'eux", "plan serré par-derrière le garçon, poussée très lente"), 8, 35, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([1.6, 3.6, 11.6], [1.2, 3.6, 10.4], k), [0, 4.4, 3.2], mel(50, 44, k), 0.5, 0.46), 0.4);
  }),

  // ============ SCÈNE 10 — le calme : il parle à voix haute, elle répond ; la question aux spectateurs
  P("s10p1", t(SOCLE, "le garçon assis sur la marche du socle, la statue penchée, sa main de pierre sur son épaule", "« maintenant, chaque soir » : le calme revenu", "plan large latéral, glissé lent"), 9, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([11.5, 5.0, 7.0], [10.2, 4.8, 6.4], k), [0, 3.6, 2.6], mel(56, 52, k), 0.5, 0.47), 0.42);
  }),
  P("s10p2", t(SOCLE, "le garçon de profil, qui parle", "« je parle à voix haute » : ses lèvres bougent", "plan serré de profil, la statue derrière lui"), 9, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-5.6, 2.4, 5.6], [-4.8, 2.4, 5.1], k), teteDe(c, "gar", 0.02), mel(38, 33, k), 0.5, 0.46), 0.44);
  }),
  P("s10p3", t(SOCLE, "la statue, visage doux qui répond, lueur dorée tendre", "« et elle me répond » : les lèvres de pierre bougent doucement", "gros plan sur le visage, poussée lente"), 9, 9, (c) => {
    const k = lisse(c.p);
    const s = sta(c);
    return etat(c, viser([mel(3.8, 3.4, k), 2.0, mel(7.0, 6.4, k)], s.visage, mel(38, 32, k), 0.5, 0.46), 0.42);
  }),
  P("s10p4", t(SOCLE, "le garçon et la statue, côte à côte, étoiles", "« et toi, quelle phrase de ta mère… » : le groupe immobile", "plan moyen frontal en hauteur, poussée très lente"), 9, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([2.4, 4.8, 10.4], [1.4, 5.0, 9.0], k), [0.1, 3.6, 2.4], mel(50, 46, k), 0.5, 0.47), 0.42);
  }),
  P("s10p5", t(PLACE, "tout le décor : la statue penchée sur le garçon, la place sous les étoiles", "« aimerais-tu réentendre ? » : plan large final tenu, calme, étoiles", "plan large final, recul presque imperceptible, tenu jusqu'au noir"), 9, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-1.0, 5.4, 13.8], [-2.2, 5.8, 15.8], k), mel3([0, 4.6, 2.6], [-0.4, 4.9, 2.4], k), mel(56, 58, k), 0.5, 0.48), 0.44);
  }),
];
void [DEBOUT_GAR, bosse];
