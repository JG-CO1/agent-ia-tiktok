/**
 * « Je reviens » (humour) — mise en scène plan par plan (récit : histoires/recits/humour-je-reviens.json). Chaque plan démarre sur un mot [scène, mot] (scène 0-based, début du plan = mot − 0,06 s) ;
 * aucun plan ne dure moins de 0,7 s. Cadrages courts et variés, coupes franches, zooms comiques, silences avant les chutes.
 * Les visages, les gags et le texte à lire restent entre 12 et 65 % de la hauteur de l'écran (sous-titre à y ≈ 73 %).
 *   1 La place : panneau « 5 secondes », le policier surgit de nulle part, « Je n'ai rien dit » (zoom R03)
 *   2 Boulangerie : décompte 5-4-3-2-1, l'habitant court, revient et s'écrase sur la porte vitrée (BONK, R08-R09)
 *   3 Station : la clé de 12 (mètres) sort du garage, regard caméra du policier (R12-R16)
 *   4 Commissariat : « trois semaines ?! », la chaise vole, le globe, la bulle « supermarché » (R21-R22)
 *   5 Salle de réunion : « Je reviens avec mon rapport », silence, course en rond autour du maire (R24-R26)
 *   6 Mairie : alarme, le maire revient en courant (R28-R31), cadenas « 5 s », question finale.
 */
import type { CtxGen, PlanGen } from "../../types";
import { P, entre, lisse, mel, mel3, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { DX } from "./monde";
import { J } from "./histoire";
import { sceneDe } from "./Decor";
import { tetePos, trouve, type Aff } from "./persos";

type C = CtxGen;
const PI = Math.PI;
const EV = (c: C) => J(c).ev;
const AF = (c: C, id: string): Aff | null => trouve(J(c), id, c.T);
const loc = (sc: number, x: number, y: number, z: number): V3 => [sc * DX + x, y, z];
/** Centre de la tête (repli : point donné). */
const tete = (c: C, id: string, fb: V3, dh = 0): V3 => {
  const a = AF(c, id);
  if (!a) return fb;
  const h = tetePos(a);
  return [h[0], h[1] + dh, h[2]];
};
/** Point devant le visage de `id` (à `dist`, dévié de `az` radians, à `dh` au-dessus de la tête). */
const devant = (c: C, id: string, fb: V3, dist: number, az = 0, dh = 0.2): V3 => {
  const a = AF(c, id);
  if (!a) return fb;
  const h = tetePos(a);
  const r = a.ry + az;
  return [h[0] + Math.sin(r) * dist, h[1] + dh, h[2] + Math.cos(r) * dist];
};
const pt = (c: C, id: string, fb: V3): V3 => AF(c, id)?.p ?? fb;
const v3 = (a: V3, b: V3, k: number): V3 => mel3(a, b, k);
const plus = (a: V3, d: V3): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];

/** État du plan : caméra, brume de plein jour (dehors), vignette, teinte rouge de l'alarme, fondu au noir final. */
function st(c: C, cam: Cam, o: { vig?: number } = {}): EtatConte {
  const ev = EV(c);
  const d = J(c);
  const T = c.T;
  const fx: FxConte = { vignette: o.vig ?? 0.16 };
  if (T >= ev.monsieur6 - 0.1 && T < ev.revenu6b + 0.2) fx.teinte = ["#FF2A2A", 0.2 * (0.5 + 0.5 * Math.sin(T * 9))];
  if (T > d.fin - 0.8) fx.noir = lisse(entre(T, d.fin - 0.8, d.fin - 0.05));
  const sc = sceneDe(cam.pos[0]);
  const inter = sc === 3 || sc === 4;
  return { cam, brouillard: inter ? undefined : ["#E3F2FF", 170, 560], ciel: "#8EC9F5", fx };
}

export const PLANS: PlanGen[] = [
  // ============================================================ SCÈNE 1 — la place : le panneau, le policier surgit, « Je n'ai rien dit »
  P("s01p1", "Décor : la place d'une ville de blocs, fontaine, mairie au fond, circulation bloquée | Personnages : un habitant (chemise verte, baguette) traverse | Action : « Dans cette ville, dire JE REVIENS… » | Caméra : plan large, léger avancement", 0, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(v3([9, 12, 35.5], [3, 8.5, 31.5], k), [0, 3.2, 2], mel(62, 56, k), 0.5, 0.45));
  }),
  P("s01p2", "Décor : le panneau municipal du règlement | Action : « …dans les cinq secondes est passible d'une amende » | Caméra : zoom brusque sur le panneau (texte lisible)", 0, 10, (c) => {
    const k = lisse(entre(c.t, 0, 0.4));
    const k2 = lisse(c.p);
    return st(c, viser(v3([17.5, 8.4, 35.5], [17.5, 6.4, 30], k), [15.3, 5.3 - 0.2 * k2, 6], mel(46, 40, k), 0.5, 0.4), { vig: 0.22 });
  }),
  P("s01p3", "Décor : la fontaine, la mairie au loin | Personnages : le policier surgit de nulle part et marche au pas | Action : « le maire vient d'embaucher le pire policier de l'histoire » | Caméra : plan bas fixe", 0, 16, (c) => {
    const k = lisse(c.p);
    const cible = tete(c, "pol", [5.9, 2.2, -7.5]);
    return st(c, viser([-9, 1.7, 16], v3([4.5, 2.4, -4.5], cible, lisse(entre(c.t, 0.55, 1.4))), mel(44, 40, k), 0.5, 0.42));
  }),
  P("s01p4", "Personnages : le policier au mégaphone | Action : « ATTENTION ! » | Caméra : gros plan sur le mégaphone, poussée brusque", 0, 26, (c) => {
    const k = lisse(entre(c.t, 0, 0.5));
    const h = tete(c, "pol", [-0.9, 1.8, 4.6], -0.1);
    const f = devant(c, "pol", [0.5, 2, 10], mel(8.4, 5.4, k), 0.35, 0.3);
    return st(c, viser(f, plus(h, [0, 0.05, 0]), mel(36, 30, k), 0.5, 0.42), { vig: 0.24 });
  }),
  P("s01p5", "Personnages : policier (mégaphone) et habitant pétrifié | Action : « Quelqu'un vient de dire JE REVIENS ! », le policier pointe l'habitant | Caméra : plan à deux, poussée vers l'accusation", 0, 28, (c) => {
    const k = lisse(c.p);
    const a = tete(c, "pol", [-0.9, 1.8, 4.6]);
    const b = tete(c, "hab", [-5.4, 2.8, 10.4]);
    const mid = v3([(a[0] + b[0]) / 2, 2.4, (a[2] + b[2]) / 2], [a[0], 2.2, a[2] + 1.5], k);
    return st(c, viser(v3([10, 5.6, 16], [5, 4.2, 11], k), mid, mel(44, 36, k), 0.5, 0.42));
  }),
  P("s01p6", "Personnages : l'habitant (grand, maigre, paniqué) | Action : « Je… je n'ai rien dit, monsieur l'agent ! » | Caméra : zoom comique sur son visage qui sue et tremble", 0, 35, (c) => {
    const k = lisse(Math.pow(c.p, 0.8));
    const h = tete(c, "hab", [-5.4, 2.8, 10.4]);
    const f = devant(c, "hab", [-3, 3, 19], mel(10.5, 4.0, k), 0.15, 0.1);
    const s = secousse(c.T, 0.035 * k);
    return st(c, viser(plus(f, s), h, mel(38, 27, k), 0.5, 0.4), { vig: 0.16 + 0.2 * k });
  }),

  // ============================================================ SCÈNE 2 — la boulangerie : le décompte, l'habitant court, la porte vitrée
  P("s02p1", "Décor : la boulangerie (guichet, porte vitrée), boulanger derrière le comptoir | Personnages : l'habitant au guichet, le policier à droite | Action : « Attends, je reviens, j'ai oublié mon portefeuille ! » | Caméra : plan large à deux", 1, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(1, mel(-1.5, -1, k), 7, mel(26, 22, k)), loc(1, -1, 3.2, 3), mel(52, 48, k), 0.5, 0.43));
  }),
  P("s02p2", "Personnages : le policier, mégaphone et chronomètre géant | Action : « VOUS AVEZ CINQ SECONDES ! », le chiffre 5 jaillit | Caméra : gros plan de trois quarts", 1, 7, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(1, 3.8, 1.8, 6));
    const f = devant(c, "pol", loc(1, 0, 2.4, 11), mel(6.6, 5.2, k), 0.55, 0.35);
    return st(c, viser(f, plus(h, [0, 0.5, 0]), mel(36, 31, k), 0.5, 0.4), { vig: 0.22 });
  }),
  P("s02p3", "Personnages : l'habitant qui court, bras en l'air | Action : « Mais je vais juste chercher mon portefeuille ! » | Caméra : travelling devant lui, traits de vitesse", 1, 13, (c) => {
    const h = tete(c, "hab", loc(1, -26, 2.8, 3.5));
    const f: V3 = [h[0] - 8.5, 3.0, h[2] + 9.5];
    return st(c, viser(plus(f, secousse(c.T, 0.025)), h, 40, 0.5, 0.4));
  }),
  P("s02p4", "Personnages : le policier au premier plan (chiffre 4), l'habitant minuscule qui revient au loin | Action : « Quatre secondes ! » | Caméra : par-dessus l'épaule du policier, long couloir de la rue", 1, 21, (c) => {
    const k = lisse(c.p);
    const p = pt(c, "pol", loc(1, 2.6, 0, 6.2));
    const cam: V3 = [p[0] + 3.4, 3.5, p[2] + 3.4];
    return st(c, viser(cam, v3([p[0] - 24, 2.6, 4.0], [p[0] - 16, 2.6, 4.0], k), mel(42, 38, k), 0.5, 0.45));
  }),
  P("s02p5", "Personnages : le policier (3, 2) et l'habitant qui fonce | Action : « Trois… deux… » | Caméra : plan large de la rue, le coureur approche", 1, 24, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(1, mel(-8, -2, k), 6.6, 24), loc(1, mel(-8, -2, k), 3.2, 3.2), 58, 0.5, 0.44));
  }),
  P("s02p6", "Personnages : le policier, regard sur le chrono, chiffre 1 | Action : « un… » | Caméra : plongée-contre-plongée, il retient son souffle", 1, 26, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(1, 2.6, 1.8, 6.2));
    const f = devant(c, "pol", loc(1, 0, 2.2, 11), mel(5.6, 4.4, k), 0.45, 0.0);
    return st(c, viser(f, plus(h, [0, 0.2, 0]), mel(34, 28, k), 0.5, 0.4), { vig: 0.26 });
  }),
  P("s02p7", "Décor : l'intérieur de la boulangerie, la porte vitrée | Personnages : l'habitant fonce droit sur la vitre | Action : « JE SUIS REVENU ! » BONK : il s'écrase le visage contre la vitre | Caméra : depuis l'intérieur, face à la porte", 1, 27, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(1, mel(2.6, 3.4, k), 3.5, -6.4), loc(1, 4.0, 3.0, 0.6), mel(46, 40, k), 0.5, 0.43), { vig: 0.2 });
  }),
  P("s02p8", "Personnages : l'habitant K.O. glisse le long de la porte, étoiles | Action : « Très bien. » | Caméra : plan large de trois quarts", 1, 30, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(1, mel(12, 10, k), 5.8, mel(14, 12, k)), loc(1, 5, 2.6, 1.5), 46, 0.5, 0.44));
  }),
  P("s02p9", "Personnages : le policier, tampon et sifflet | Action : « Circulez. » | Caméra : contre-plongée, gros plan impassible", 1, 33, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(1, 6.6, 1.8, 3.6));
    const f = devant(c, "pol", loc(1, 9, 1.4, 9), mel(5.4, 4.6, k), 0.3, -0.5);
    return st(c, viser(f, plus(h, [0, 0.25, 0]), 32, 0.5, 0.4), { vig: 0.24 });
  }),

  // ============================================================ SCÈNE 3 — la station-service : la clé de 12
  P("s03p1", "Décor : la station-service, pompes, auvent, atelier | Personnages : le mécanicien (salopette bleue, casquette) et le policier face à face | Action : « Je reviens, je vais chercher une clé de 12. » | Caméra : plan à deux de face", 2, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(2, mel(13.6, 13.2, k), 5.4, mel(31, 28, k)), loc(2, 13.2, 2.8, 16.5), 50, 0.5, 0.45));
  }),
  P("s03p2", "Personnages : le mécanicien court vers le garage | Action : « …chercher une clé de 12. » | Caméra : suit sa course vers le garage", 2, 4, (c) => {
    const k = lisse(c.p);
    const m = tete(c, "mec", loc(2, 18, 2.6, 14));
    return st(c, viser(v3(loc(2, 11, 6.8, 27), loc(2, 17, 6.4, 20), k), plus(m, [0, -0.3, 0]), 46, 0.5, 0.45));
  }),
  P("s03p3", "Personnages : le policier au mégaphone, chiffre 5 | Action : « CINQ SECONDES ! » | Caméra : gros plan, poussée", 2, 9, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(2, 10, 1.8, 16.5));
    const f = devant(c, "pol", loc(2, 14, 2.4, 20), mel(6.4, 5.0, k), 0.25, 0.3);
    return st(c, viser(f, plus(h, [0, 0.4, 0]), mel(36, 30, k), 0.5, 0.4), { vig: 0.22 });
  }),
  P("s03p4", "Décor : l'atelier ouvert, la clé qui sort du garage | Personnages : le policier qui attend, le mécanicien qui traîne l'énorme clé | Action : silence, la clé sort, sort, sort… | Caméra : plan large, immobile, le temps de voir la longueur", 2, 11, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(2, mel(16, 17.5, k), 7.2, mel(35, 33, k)), loc(2, mel(21, 22, k), 3.2, 5), 50, 0.5, 0.45));
  }),
  P("s03p5", "Personnages : le policier bondit | Action : « C'est quoi ÇA ? » | Caméra : gros plan de trois quarts, il saute de surprise", 2, 12, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(2, 10, 2.0, 16.5), -0.3);
    const f = devant(c, "pol", loc(2, 14, 2.2, 20), mel(6.0, 5.0, k), -0.35, 0.2);
    return st(c, viser(f, plus(h, [0, 0.3, 0]), 34, 0.5, 0.4), { vig: 0.24 });
  }),
  P("s03p6", "Personnages : le mécanicien fier, la clé de 12 mètres derrière lui | Action : « Une clé de 12. » | Caméra : recul brusque qui révèle la taille de la clé", 2, 16, (c) => {
    const k = lisse(entre(c.t, 0.15, 1.15));
    const m = tete(c, "mec", loc(2, 16.5, 2.3, 16.5));
    const f1 = devant(c, "mec", loc(2, 14, 2.4, 21), 5.2, 0.2, 0.0);
    return st(c, viser(v3(f1, loc(2, 21, 7.4, 39), k), v3(m, loc(2, 22.5, 2.6, 12.5), k), mel(34, 54, k), 0.5, 0.45));
  }),
  P("s03p7", "Personnages : le policier, visage impassible | Action : « Douze quoi ? » | Caméra : gros plan bas, sourcil froncé", 2, 20, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(2, 10, 1.8, 16.5));
    const f = devant(c, "pol", loc(2, 14, 1.0, 20), mel(5.6, 4.6, k), 0.4, -0.5);
    return st(c, viser(f, plus(h, [0, 0.2, 0]), 30, 0.5, 0.4), { vig: 0.24 });
  }),
  P("s03p8", "Personnages : le mécanicien, sourire naïf, la clé derrière | Action : « Douze mètres. » | Caméra : gros plan de face, la clé géante dépasse derrière lui", 2, 23, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "mec", loc(2, 16.5, 2.3, 16.5));
    const f = devant(c, "mec", loc(2, 13, 2.4, 21), mel(6.4, 5.4, k), 0.25, 0.1);
    return st(c, viser(f, plus(h, [0, 0.2, 0]), 34, 0.5, 0.4), { vig: 0.22 });
  }),
  P("s03p9", "Personnages : le policier regarde la caméra, impassible, la clé claque derrière | Action : « J'avais pas précisé. » | Caméra : face au policier, poussée très lente, silence", 2, 25, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(2, 10, 1.8, 16.5));
    const f: V3 = [h[0] + mel(1.0, 0.4, k), h[1] + 0.35, h[2] + mel(7.0, 4.3, k)];
    return st(c, viser(f, plus(h, [0, 0.05, 0]), mel(34, 28, k), 0.5, 0.4), { vig: 0.2 + 0.1 * k });
  }),

  // ============================================================ SCÈNE 4 — le commissariat : l'interrogatoire
  P("s04p1", "Décor : le commissariat, lampe d'interrogatoire, toise, avis de recherche | Personnages : le suspect (chemise à fleurs, lunettes) et le policier de part et d'autre de la table | Action : « Pourquoi avez-vous fui les lieux ? » | Caméra : plan large, léger avancement", 3, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(3, 0.5, mel(7.4, 6.8, k), mel(22, 19, k)), loc(3, 0.2, 2.9, -2), 56, 0.5, 0.45));
  }),
  P("s04p2", "Personnages : le suspect, lunettes noires, une paille entre les dents | Action : « J'ai dit à ma femme que je revenais. » | Caméra : gros plan sous la lampe", 3, 6, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "sus", loc(3, -5.5, 3.4, -2));
    const f = devant(c, "sus", loc(3, 0, 3.8, 3), mel(6.2, 5.0, k), -0.2, 0.3);
    return st(c, viser(f, plus(h, [0, 0.1, 0]), 31, 0.5, 0.41), { vig: 0.22 });
  }),
  P("s04p3", "Personnages : le policier penché sur la table | Action : « Depuis combien de temps ? » | Caméra : gros plan de trois quarts", 3, 14, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(3, 5.4, 2.4, -2));
    const f = devant(c, "pol", loc(3, 2, 3.2, 3), mel(5.6, 4.6, k), 0.25, 0.4);
    return st(c, viser(f, plus(h, [0, 0.1, 0]), 31, 0.5, 0.41), { vig: 0.22 });
  }),
  P("s04p4", "Personnages : le suspect, impassible | Action : « Trois semaines. » | Caméra : poussée lente sur les lunettes noires", 3, 19, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "sus", loc(3, -5.5, 3.4, -2));
    const f = devant(c, "sus", loc(3, 0, 3.8, 3), mel(6.0, 4.0, k), 0.15, 0.2);
    return st(c, viser(f, plus(h, [0, 0.05, 0]), mel(32, 26, k), 0.5, 0.41), { vig: 0.2 + 0.1 * k });
  }),
  P("s04p5", "Personnages : le policier explose, bondit, la chaise vole | Action : « TROIS SEMAINES ?! » | Caméra : plan large, zoom brusque sur l'explosion", 3, 21, (c) => {
    const k = lisse(Math.pow(c.p, 1.4));
    return st(c, viser(loc(3, mel(1, 3, k), 6.8, mel(19, 17, k)), loc(3, mel(6.5, 6.8, k), 3.0, -1.2), mel(54, 40, k), 0.5, 0.45), { vig: 0.2 + 0.1 * k });
  }),
  P("s04p6", "Personnages : le policier rouge de colère brandit le globe | Action : « MAIS C'EST UN CRIME INTERNATIONAL ! » | Caméra : contre-plongée, poussée", 3, 24, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(3, 6.6, 1.8, 0.2));
    const f = devant(c, "pol", loc(3, 3, 1.6, 6), mel(7.0, 5.4, k), 0.2, 0.2);
    return st(c, viser(f, plus(h, [0, 0.9, 0]), mel(40, 36, k), 0.5, 0.46), { vig: 0.26 });
  }),
  P("s04p7", "Personnages : le suspect, lunettes, les mains dans les poches, le policier boude les bras croisés | Action : « Elle m'attend encore devant le supermarché. » | Caméra : plan moyen, la bulle de pensée apparaît", 3, 30, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(3, mel(-1.5, -2.5, k), 5.8, 15), loc(3, mel(-3.2, -3.0, k), 4.6, -2), mel(46, 44, k), 0.5, 0.46));
  }),
  P("s04p8", "Décor : la bulle de pensée du suspect : le supermarché, sa femme, les surgelés | Action : « Avec les surgelés. » | Caméra : plan fixe sur la bulle, poussée lente", 3, 36, (c) => {
    const k = lisse(c.p);
    const s = tete(c, "sus", loc(3, -5.5, 3.4, -2));
    const b: V3 = [s[0] + 3.4, 8.6, -1.0];
    return st(c, viser([b[0] + mel(0.4, 0, k), 8.2, mel(21, 18.5, k)], [b[0], 8.1, b[2]], 36, 0.5, 0.45), { vig: 0.18 });
  }),

  // ============================================================ SCÈNE 5 — la salle de réunion : « Je reviens avec mon rapport »
  P("s05p1", "Décor : la salle de réunion de la mairie, longue table, horloge | Personnages : le maire (écharpe tricolore, nœud papillon) et le policier, nez à nez | Action : « Monsieur l'agent, cette règle devient incontrôlable. » | Caméra : plan à deux de trois quarts", 4, 0, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(4, mel(-1, -2, k), 6, mel(9, 8, k)), loc(4, -8.6, 3.1, -5), mel(48, 44, k), 0.5, 0.45));
  }),
  P("s05p2", "Personnages : le maire nerveux, tic à l'œil, sueur | Action : « …cette règle devient incontrôlable. » | Caméra : gros plan, il gesticule", 4, 2, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "mai", loc(4, -9.5, 3.4, -5));
    const f = devant(c, "mai", loc(4, -5, 3.6, -1), mel(5.8, 4.8, k), -0.15, 0.2);
    return st(c, viser(f, plus(h, [0, 0.05, 0]), 30, 0.5, 0.41), { vig: 0.22 });
  }),
  P("s05p3", "Personnages : le policier, il avale sa salive | Action : « Je vais vous retirer votre badge. » | Caméra : gros plan, la sueur perle", 4, 6, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(4, -7.4, 1.8, -5));
    const f = devant(c, "pol", loc(4, -10, 2.2, -1.5), mel(5.2, 4.2, k), 0.3, 0.3);
    return st(c, viser(f, plus(h, [0, 0.1, 0]), 29, 0.5, 0.41), { vig: 0.24 });
  }),
  P("s05p4", "Personnages : le policier au garde-à-vous, il salue | Action : « Très bien, monsieur le maire. » | Caméra : plan moyen, salut tremblant", 4, 12, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(4, -7.4, 1.8, -5));
    const f = devant(c, "pol", loc(4, -10, 2.4, 0), mel(8.4, 6.8, k), 0.25, 0.3);
    return st(c, viser(f, plus(h, [0, -0.3, 0]), 38, 0.5, 0.43), { vig: 0.2 });
  }),
  P("s05p5", "Personnages : le policier se rend compte de ce qu'il vient de dire, puis fonce vers la porte | Action : « Je reviens avec mon rapport. » | Caméra : plan large, il file vers la sortie", 4, 17, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(4, mel(-5, -7, k), 6.8, mel(7, 7.5, k)), loc(4, mel(-10, -12.5, k), 3.2, mel(-5, -8, k)), 56, 0.5, 0.45));
  }),
  P("s05p6", "Personnages : le maire regarde sa montre | Action : « Vous avez cinq secondes. » puis le silence | Caméra : gros plan, la montre tinte", 4, 22, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "mai", loc(4, -9.5, 3.4, -5));
    const f = devant(c, "mai", loc(4, -6, 3.4, -1), mel(5.4, 4.4, k), -0.2, 0.0);
    return st(c, viser(f, plus(h, [0, -0.1, 0]), 29, 0.5, 0.42), { vig: 0.26 });
  }),
  P("s05p7", "Décor : la porte de la salle qui claque, la table | Personnages : le policier surgit et court en rond autour du maire pétrifié | Action : silence, le tourbillon | Caméra : plan large, le tourbillon en plein champ", 4, 25, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(4, mel(-5, -4, k), 6.6, mel(8, 9, k)), loc(4, mel(-12.5, -11.5, k), 3.3, -6.5), mel(58, 52, k), 0.5, 0.45), { vig: 0.2 });
  }),
  P("s05p8", "Personnages : le policier dérape et se fige, doigt en l'air, essoufflé | Action : « MAIS JE SUIS DÉJÀ LÀ ! » | Caméra : gros plan, coup de zoom", 4, 26, (c) => {
    const k = lisse(Math.pow(c.p, 0.8));
    const h = tete(c, "pol", loc(4, -7.4, 1.8, -5));
    const f = devant(c, "pol", loc(4, -10, 2.2, -1), mel(6.6, 4.4, k), 0.3, 0.25);
    return st(c, viser(f, plus(h, [0, 0.2, 0]), mel(36, 30, k), 0.5, 0.42), { vig: 0.24 });
  }),
  P("s05p9", "Personnages : le maire, le visage dans la main | Action : « …LÀ ! » | Caméra : gros plan, soupir", 4, 30, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "mai", loc(4, -9.5, 3.4, -5));
    const f = devant(c, "mai", loc(4, -5, 3.4, -1), mel(5.0, 4.2, k), -0.2, 0.1);
    return st(c, viser(f, plus(h, [0, 0.0, 0]), 30, 0.5, 0.41), { vig: 0.22 });
  }),

  // ============================================================ SCÈNE 6 — la chute : l'alarme, le maire revient
  P("s06p1", "Décor : devant la mairie (colonnes, balcon, drapeaux) | Personnages : le maire, grand sourire, il fait signe d'adieu | Action : « Bon, moi, je vous laisse. » | Caméra : plan moyen", 5, 0, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "mai", loc(5, 1.2, 2.8, 2.2));
    const f = devant(c, "mai", loc(5, 6, 2.8, 8), mel(7.0, 6.0, k), 0.15, 0.3);
    return st(c, viser(f, plus(h, [0, -0.2, 0]), 36, 0.5, 0.43));
  }),
  P("s06p2", "Personnages : le maire s'éloigne d'un bon pas vers la droite, le policier immobile à gauche | Action : « moi, je vous laisse. » | Caméra : plan large, il file", 5, 2, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(5, mel(4, 6, k), 8.4, 38), loc(5, mel(6, 9, k), 3.2, 8), 56, 0.5, 0.45));
  }),
  P("s06p3", "Personnages : le policier hurle dans le mégaphone, le gyrophare s'allume | Action : « MONSIEUR LE MAIRE ! » | Caméra : gros plan bas, l'alarme gronde", 5, 5, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(5, -3, 1.8, 6.5));
    const f = devant(c, "pol", loc(5, 0, 2.4, 11), mel(7.0, 5.2, k), 0.15, 0.1);
    return st(c, viser(f, plus(h, [0, 0.3, 0]), mel(38, 32, k), 0.5, 0.42), { vig: 0.3 });
  }),
  P("s06p4", "Personnages : le maire au loin se fige, la nuque raide | Action : « VOUS AVEZ DIT… » | Caméra : téléobjectif sur le maire de face", 5, 9, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "mai", loc(5, 21, 3, 11));
    const f = devant(c, "mai", loc(5, 30, 3.4, 14), mel(9.4, 8.0, k), 0.25, 0.1);
    return st(c, viser(f, plus(h, [0, 0, 0]), mel(28, 24, k), 0.5, 0.41), { vig: 0.26 });
  }),
  P("s06p5", "Décor : la place devant la mairie, alarme et gyrophare | Personnages : le maire fait demi-tour et revient en courant, le policier au premier plan | Action : « …JE VOUS LAISSE ! » | Caméra : plan large depuis le policier", 5, 14, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(5, mel(-8, -6, k), 6.6, mel(19, 17, k)), loc(5, mel(16, 14, k), 3.4, 10), 58, 0.5, 0.45), { vig: 0.26 });
  }),
  P("s06p6", "Personnages : le maire court vers la caméra, bras en l'air, hors d'haleine | Action : « Je suis… revenu ! » | Caméra : travelling arrière devant lui", 5, 16, (c) => {
    const h = tete(c, "mai", loc(5, 13, 3, 9.5));
    const f: V3 = [h[0] - 8.6, 3.3, h[2] + 6.2];
    return st(c, viser(plus(f, secousse(c.T, 0.02)), h, 38, 0.5, 0.41), { vig: 0.3 });
  }),
  P("s06p7", "Personnages : le maire arrive plié en deux, le policier lui fait face, chrono en main | Action : « Je suis… revenu ! » | Caméra : plan à deux de trois quarts", 5, 20, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(5, mel(5.5, 4.5, k), 4.6, mel(17, 15, k)), loc(5, mel(-1.2, -1.6, k), 2.6, 7), mel(46, 42, k), 0.5, 0.44), { vig: 0.28 });
  }),
  P("s06p8", "Personnages : le maire s'effondre, soulagé, l'alarme s'arrête | Action : silence, « fiou » | Caméra : gros plan sur son visage", 5, 23, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "mai", loc(5, -0.2, 2.2, 7.4));
    const f = devant(c, "mai", loc(5, 4, 2.4, 7.5), mel(5.6, 4.4, k), 0.2, 0.4);
    return st(c, viser(f, plus(h, [0, 0, 0]), 30, 0.5, 0.41), { vig: 0.22 });
  }),
  P("s06p9", "Décor : la façade de la mairie, le balcon | Personnages : le maire prisonnier volontaire sur son balcon | Action : « Depuis ce jour, le maire n'a plus jamais quitté la mairie. » | Caméra : plan large frontal, légère avancée", 5, 24, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(5, 0, mel(11.2, 11.8, k), mel(30, 25, k)), loc(5, 0, 12.8, -10), mel(46, 38, k), 0.5, 0.47), { vig: 0.14 });
  }),
  P("s06p10", "Décor : le balcon, le cadenas « 5 s » et sa chaîne | Action : « …la mairie. » CLIC | Caméra : plan serré sur le cadenas, le maire derrière", 5, 34, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(5, mel(2.4, 1.2, k), mel(11.6, 11.9, k), mel(2.8, 0.6, k)), loc(5, 0.2, 12.9, -9), 46, 0.5, 0.46), { vig: 0.2 });
  }),
  P("s06p11", "Personnages : le policier en faction au pied du perron, la mairie au-dessus | Action : « Et vous, quelle règle complètement débile… » | Caméra : panoramique de la mairie vers le policier", 5, 35, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "pol", loc(5, -3, 1.8, 6.5));
    return st(c, viser(loc(5, mel(7, 4, k), mel(7.5, 4.6, k), mel(25, 16, k)), v3(loc(5, 0, 11.5, -9), plus(h, [0, 0.2, 0]), lisse(entre(c.p, 0.1, 0.9))), 48, 0.5, 0.44), { vig: 0.16 });
  }),
  P("s06p12", "Décor : toute la ville au soleil, la mairie, le balcon, le policier minuscule | Action : « …vous inventeriez pour cette ville ? » | Caméra : lent recul final, calme", 5, 41, (c) => {
    const k = lisse(c.p);
    return st(c, viser(loc(5, mel(-4, 9, k), mel(8, 15, k), mel(44, 72, k)), loc(5, 0, mel(9, 11, k), -10), mel(46, 50, k), 0.5, 0.45), { vig: 0.14 });
  }),
];
