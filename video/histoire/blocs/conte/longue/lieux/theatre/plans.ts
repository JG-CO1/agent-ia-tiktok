/**
 * Plans de caméra du lieu « theatre » — RÈGLE N°6 (scène indice 6, 40 s). Module SANS React. Chaque plan démarre sur un mot (`npx tsx scripts/mots.ts longue-dimanche`).
 * 12 plans : travelling lent dans l'allée et dans les rangées (s07p1-p2), descente dans la fosse vers le musicien évoqué (p3), le spectateur qui se lève (p4),
 * plongée du balcon (p5), rotation autour du couple (p6), gros plan sur les lèvres qui fredonnent trois notes (p7), le narrateur qui pleure (p8), la mère
 * évoquée (p9), recul qui s'éloigne de la fin oubliée (p10), le sourire triste (p11), la mélodie qui continue tandis que l'ampoule baisse (p12).
 * La caméra reste toujours dans la salle (jamais dans un mur, un siège ou une tête) : au parterre, y ≥ sol + 3,7 au-dessus des rangées.
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte, DonneesConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../contrat";
import { entre, lisse, mel, mel3, orb, secousse, plus, viser, trav, type Cam, type V3 } from "../../../cam";
import { PI, POS_CHANT, POS_NAR, ampoule, yParterre } from "./histoire";

const ev = (c: CtxGen) => (c.data as DonneesConte).ev;
/** Point dans le repère d'un personnage placé en `p`, de lacet `ry` : +z devant lui, +x à sa gauche (comme rel de cam.ts). */
const fr = (p: V3, ry: number, v: V3, e = 1): V3 => [p[0] + (v[0] * Math.cos(ry) + v[2] * Math.sin(ry)) * e, p[1] + v[1] * e, p[2] + (-v[0] * Math.sin(ry) + v[2] * Math.cos(ry)) * e];
const RY_CH = PI / 2; // la chanteuse regarde le narrateur (vers +x)
const RY_NA = -PI / 2; // le narrateur regarde la chanteuse (vers -x)
const bouche = (): V3 => fr(POS_CHANT, RY_CH, [0, 2.2, 0.38]);
const yeux = (): V3 => fr(POS_CHANT, RY_CH, [0, 2.4, 0.3]);
const tNar = (): V3 => fr(POS_NAR, RY_NA, [0, 2.4, 0.2]);
const sol = (z: number) => yParterre(z);

type Opt = { vignette?: number; brume?: [number, number]; entree?: number; sortie?: number; teinte?: [string, number]; sec?: number };
/** État commun : brouillard lie-de-vin qui s'assombrit avec l'ampoule, vignette, fondus. */
function etat(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const A = ampoule(c.T, ev(c));
  const k = 0.16 + 0.84 * A;
  const f = `#${[40, 11, 15].map((v) => Math.round(v * k).toString(16).padStart(2, "0")).join("")}`;
  const sh = o.sec ? secousse(c.T, o.sec) : null;
  const cam2: Cam = sh ? { ...cam, pos: plus(cam.pos, sh) } : cam;
  const fx: EtatConte["fx"] = { vignette: o.vignette ?? 0.5 };
  if (o.teinte) fx.teinte = o.teinte;
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  if (noir > 0.001) fx.noir = noir;
  return { cam: cam2, brouillard: [f, o.brume?.[0] ?? 34, o.brume?.[1] ?? 170], ciel: f, fx };
}
const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

export const PLANS: PlanLongue[] = [
  // 1 — « La sixième règle interdisait de terminer une chanson commencée par quelqu'un d'autre. » : grand travelling avant dans l'allée vers la scène éclairée
  PL(
    "theatre",
    "s07p1",
    T("grande salle de théâtre abandonnée, rangées de fauteuils rouges, balcons, rideaux, UNE ampoule nue au-dessus de la scène", "narrateur de dos dans l'allée, silhouettes immobiles dans les sièges", "le narrateur avance vers la lumière, carnet à la main", "travelling avant haut dans l'axe de l'allée, qui descend lentement", "ampoule d'ambre au loin, salle lie-de-vin presque noire", "poussière dans le faisceau, vignette", "grincement de la salle, bourdonnement de l'ampoule, réverbération"),
    6,
    0,
    (c) => etat(c, trav(c, [0, 11.0, 35], [0.8, 6.9, 22.5], [0, 5.5, -10], [0, 4.6, -10], [54, 47], undefined, 0.4), { entree: 0.5, vignette: 0.55 }),
  ),
  // 2 — « Dans le théâtre municipal, une ancienne chanteuse… » : travelling latéral au ras des dossiers, les silhouettes défilent, la chanteuse apparaît dans le faisceau
  PL(
    "theatre",
    "s07p2",
    T("rangées de fauteuils vues du parterre, silhouettes de spectateurs, scène éclairée au fond", "silhouettes immobiles, ancienne chanteuse sous l'ampoule (au loin)", "elle apparaît au bout de la travée, immobile dans le faisceau", "travelling latéral en glissant dans l'allée, légère avance", "ambre au loin, contre-jour sur les dossiers", "poussière, brume", "grincement de bois, réverbération de salle"),
    6,
    12,
    (c) => {
      const k = lisse(c.p);
      const z = mel(20, 13, k);
      return etat(c, viser([mel(-2.3, 2.1, k), sol(z) + 3.9, z], [-1.9, 4.9, -10], mel(46, 38, k), 0.5, 0.42), { vignette: 0.55 });
    },
  ),
  // 3 — « …m'a raconté qu'un musicien avait autrefois abandonné une mélodie au milieu d'un concert. » : descente vers la fosse d'orchestre, silhouette du musicien évoquée
  PL(
    "theatre",
    "s07p3",
    T("fosse d'orchestre sombre, pupitres, rampe dorée du devant de scène", "musicien évoqué (silhouette pâle, violoncelle), il cesse de jouer", "il joue, puis baisse l'archet : la mélodie reste en suspens", "grue qui descend de la salle vers le fond de la fosse, fov qui se resserre", "lueur bleutée du fantôme dans l'ombre, ambre qui déborde de la scène", "halo bleu, poussière", "violoncelle lointain qui s'arrête, réverbération"),
    6,
    19,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(0.0, 1.3, k), mel(8.0, 4.1, k), mel(13.0, 7.2, k)], [0, mel(0.0, 0.2, k), 2.0], mel(52, 38, k), 0.5, 0.48), { vignette: 0.6, brume: [20, 110], teinte: ["#1B2A6B", 0.16] });
    },
  ),
  // 4 — « Un spectateur avait voulu terminer la chanson. » : un spectateur se lève d'un coup dans sa rangée
  PL(
    "theatre",
    "s07p4",
    T("rangée du parterre vue de l'allée, dossiers rouges, scène au loin", "silhouette noire d'un spectateur aux yeux blancs", "il se lève brusquement et lève le bras pour finir la chanson", "plan large à hauteur de dossiers, légère montée en suivant le mouvement", "contre-jour d'ambre, visage dans l'ombre", "vignette forte", "craquement de siège, silence"),
    6,
    32,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(-1.5, -2.0, k), sol(12.6) + mel(3.7, 4.4, k), mel(12.6, 14.0, k)], [-3.4, sol(17.3) + mel(2.6, 3.7, k), 16.6], mel(44, 38, k), 0.5, 0.45), { vignette: 0.6 });
    },
  ),
  // 5 — « Depuis ce jour, chaque personne qui connaissait la suite entendait la voix du musicien dans ses rêves. » : plongée du balcon, le narrateur monte sur scène
  PL(
    "theatre",
    "s07p5",
    T("salle entière vue du balcon, faisceau de l'ampoule, fosse et scène", "narrateur qui monte l'escalier jusqu'à la scène, chanteuse immobile, musicien en rêve", "le narrateur gravit les marches et traverse les planches vers la lumière", "grande plongée du balcon qui glisse vers l'avant et descend un peu", "faisceau d'ambre en cône, reste de la salle presque noir, voile bleuté de rêve", "poussière dense, teinte bleu nuit, vignette", "voix lointaine de violoncelle (rêve), pas sur les planches"),
    6,
    39,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser(mel3([-11, 15.2, 34], [7, 11.6, 25], k), mel3([0, 5.6, -8], [1.5, 4.4, -8], k), mel(58, 50, k), 0.5, 0.4), { vignette: 0.6, teinte: ["#3A2A8A", 0.14] });
    },
  ),
  // 6 — « La chanteuse m'a demandé si je connaissais une berceuse particulière. » : rotation autour du couple sur scène
  PL(
    "theatre",
    "s07p6",
    T("scène en planches, ampoule suspendue, rideaux rouges déchirés au fond", "ancienne chanteuse (robe lie-de-vin, cheveux gris) face au narrateur", "elle lui pose la question, mains jointes ; il l'écoute", "rotation lente autour du couple, un peu en contre-plongée", "ambre sur les visages, rideaux rouges en arrière-plan", "poussière, halo de l'ampoule dans le cadre", "salle vide, bourdonnement de l'ampoule"),
    6,
    56,
    (c) => etat(c, orb([0, 4.3, -10], [9.3, 7.6], [0.55, -0.3], [4.8, 5.1], lisse(c.p), 42, 0.45), { vignette: 0.5 }),
  ),
  // 7 — « Elle en a fredonné trois notes. » : gros plan sur les lèvres de la chanteuse
  PL(
    "theatre",
    "s07p7",
    T("visage de l'ancienne chanteuse, ampoule floue en haut du cadre", "chanteuse (cheveux gris, rides, châle doré)", "ses lèvres s'ouvrent trois fois : trois notes de berceuse, trois croches qui s'élèvent", "poussée lente jusqu'aux lèvres, très serré", "ambre chaud sur le visage, fond lie-de-vin flou", "notes de musique dorées qui montent, poussière", "trois notes de berceuse (célesta), souffle"),
    6,
    65,
    (c) => {
      const k = lisse(c.p);
      const p = fr(POS_CHANT, RY_CH, [mel(0.9, 0.0, k), mel(2.6, 2.45, k), mel(4.0, 2.7, k)]);
      return etat(c, viser(p, mel3(yeux(), bouche(), k), mel(32, 27, k), 0.5, mel(0.4, 0.46, k)), { vignette: 0.6, brume: [6, 70] });
    },
  ),
  // 8 — « Je me suis mis à pleurer sans comprendre pourquoi. » : le narrateur en larmes
  PL(
    "theatre",
    "s07p8",
    T("scène dans l'ombre, chanteuse floue derrière lui", "narrateur (veste bleu nuit, écharpe grise)", "il pleure, une main contre le visage, sans comprendre", "plan rapproché sur le visage, très léger tremblé", "ambre sur la joue, larmes qui brillent", "profondeur de champ : fond lie-de-vin, vignette", "respiration, silence de salle"),
    6,
    72,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser(fr(POS_NAR, RY_NA, [mel(1.5, 1.0, k), mel(3.1, 2.9, k), mel(3.8, 3.0, k)]), tNar(), mel(36, 30, k), 0.5, 0.42), { vignette: 0.62, sec: 0.012, brume: [8, 70] });
    },
  ),
  // 9 — « C'était la chanson que ma mère me chantait quand j'étais enfant. » : la mère évoquée derrière lui
  PL(
    "theatre",
    "s07p9",
    T("scène, ampoule, rideaux rouges, recoin sombre derrière le narrateur", "narrateur ému, mère (cardigan vert forêt) évoquée en transparence derrière lui", "la silhouette de sa mère se dessine un instant puis se dissipe", "travelling latéral doux qui découvre la silhouette dans l'ombre", "ambre plus doux, voile vert-or de souvenir sur la mère", "apparition translucide, halo, teinte chaude", "berceuse très lointaine (célesta)"),
    6,
    81,
    (c) => etat(c, trav(c, [6.4, 5.0, -3.6], [4.8, 4.6, -5.6], [3.0, 4.2, -10.5], [2.7, 4.4, -10.7], [40, 34], undefined, 0.42), { vignette: 0.5, teinte: ["#E8B070", 0.1] }),
  ),
  // 10 — « Mais je ne me souvenais plus de la fin. » : recul qui s'éloigne, la salle immense
  PL(
    "theatre",
    "s07p10",
    T("scène puis toute la salle qui s'ouvre derrière la caméra", "narrateur seul dans la lumière, chanteuse à côté", "il cherche la fin de la berceuse, sans la retrouver", "recul de gros plan vers un plan large surélevé (changement d'échelle)", "l'ampoule rétrécit dans le fond de la salle", "poussière, salle vide aux silhouettes immobiles", "réverbération, bourdonnement"),
    6,
    92,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser(mel3(fr(POS_NAR, RY_NA, [0.9, 2.6, 2.4]), [1.5, 9.2, 15], k), mel3(tNar(), [0, 4.2, -10], k), mel(34, 54, k), 0.5, mel(0.42, 0.4, k)), { vignette: 0.55 });
    },
  ),
  // 11 — « La chanteuse a souri tristement : « C'est normal. » » : le sourire triste
  PL(
    "theatre",
    "s07p11",
    T("scène, rideaux rouges flous", "ancienne chanteuse", "elle sourit tristement et dit « C'est normal. »", "rotation lente autour d'elle, plan américain puis rapproché", "ambre chaud sur le visage ridé, contre-jour doré dans les cheveux gris", "poussière", "silence, bourdonnement de l'ampoule"),
    6,
    101,
    (c) => etat(c, orb([POS_CHANT[0], 4.5, POS_CHANT[2]], [5.8, 4.1], [1.15, 0.55], [4.6, 4.5], lisse(c.p), 36, 0.42), { vignette: 0.55 }),
  ),
  // 12 — « Elle avait promis de ne jamais te la laisser entendre en entier. » : la mélodie continue, l'ampoule baisse, le théâtre s'assombrit
  PL(
    "theatre",
    "s07p12",
    T("scène et salle qui s'enfoncent dans l'obscurité", "narrateur et chanteuse face à face, silhouettes dans les sièges", "ils restent immobiles ; la mélodie continue doucement", "grande grue arrière qui s'élève et s'éloigne vers le fond de la salle", "l'ampoule baisse jusqu'à presque rien : ambre → lie-de-vin → noir", "poussière qui scintille puis disparaît, fondu au noir", "la mélodie (célesta) continue doucement, ampoule qui s'éteint, silence"),
    6,
    110,
    (c) => {
      const dm = Math.min(c.d, 3.9); // durée réelle du plan (jusqu'à la scène suivante)
      const k = lisse(Math.min(1, c.t / dm));
      const noir = Math.max(0, 1 - (dm - c.t) / 0.6);
      const e = etat(c, viser(mel3([-2.5, 5.0, -3.5], [0, 12.8, 25], k), mel3([0, 4.3, -10], [0, 3.4, -10], k), mel(40, 50, k), 0.5, 0.42), { vignette: 0.6 + 0.2 * k });
      e.fx = { ...e.fx, noir: Math.max(noir, 0) };
      return e;
    },
  ),
];
void entre;
