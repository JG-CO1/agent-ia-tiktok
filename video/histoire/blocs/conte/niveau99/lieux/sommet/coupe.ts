/**
 * Lieu « sommet » : la table des plans du film et les instants des gestes. PUR. Tout passe par des REPÈRES nommés (`s…`, écrits par `scripts/serie/temps_niveau99.py`) :
 * les Shorts 3 et 4 rejoueront les mêmes gestes ; seule la caméra change.
 */
import { dit, f, horloge, ici, r, video, type Donnees, type Repere } from "../../temps";

/** [morceau, repère ou passage] : un morceau = un état du jeu (jeu.ts), et un plan du film. */
export const COUPE = [
  // la porte
  ["POR-1", "porte"], ["POR-2", "spousse"], ["POR-3", "smanteau"], ["POR-4", "srouge"], ["POR-5", "sleve"], ["POR-6", "sserre"], ["POR-7", "setlui"], ["POR-8", "spret"],
  // la réponse
  ["REP-1", "reponse"], ["REP-2", "sne"],
  // la bille
  ["BIL-1", "bille"], ["BIL-2", "sbrillait"], ["BIL-3", "sdepuis"], ["BIL-4", "sjvois"], ["BIL-5", "speur"], ["BIL-6", "scetait"], ["BIL-7", "sdernier"], ["BIL-8", "scetaitmoi"],
  // il pourrait frapper
  ["FRA-1", "frapper"], ["FRA-2", "smaissi"], ["FRA-3", "sfrere"], ["FRA-4", "sregarde"], ["FRA-5", "sechq"], ["FRA-6", "ssais"], ["FRA-7", "sfait"], ["FRA-8", "ssavait"], ["FRA-9", "smonstre"],
  // il donne
  ["DON-1", "donner"], ["DON-2", "smoi"], ["DON-3", "spremiere"],
  // tous
  ["TOU-1", "tous"], ["TOU-2", "sbako"], ["TOU-3", "s60"], ["TOU-4", "svoisine"], ["TOU-5", "schacun"], ["TOU-6", "n90"], ["TOU-7", "schaque"],
  // Lou
  ["LOU-1", "lou"], ["LOU-2", "sserree"], ["LOU-3", "slou"], ["LOU-4", "spleure"], ["LOU-5", "scette"],
  // dans la bille
  ["LIT-1", "lit"], ["LIT-2", "sheure"], ["LIT-3", "senfant"], ["LIT-4", "stend"], ["LIT-5", "spret2"],
  // l'aube
  ["AUB-1", "paspret"], ["AUB-2", "sgarde"], ["AUB-3", "sreviendra"], ["AUB-4", "sca"],
  ["fin", "depuis"],
] as const;
export type Seg = (typeof COUPE)[number][0];
const TABLE = COUPE.map(([s, n]) => [s, ...ici("film", n)] as const);
export const H = horloge(TABLE) as { seg: (d: Donnees, T: number) => Seg; bornes: (d: Donnees, s: Seg) => [number, number] };
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];
/** [scène, mot] d'un morceau, dans le film. */
export const place = (s: Seg): [number, number] => { const q = TABLE.find((x) => x[0] === s)!; return [q[1], q[2]]; };
const RANG = new Map(COUPE.map(([s], i) => [s, i] as const));
/** `s` est-il après (ou égal à) `t` dans l'ordre du récit ? */
export const des = (s: Seg, t: Seg): boolean => RANG.get(s)! >= RANG.get(t)!;
/** La bouche de celui qui dit les mots de `a` à `b`. */
export function parle(d: Donnees, T: number, a: Repere, b: Repere): 0 | 1 | 2 { const [s, x] = ici(video(d), a), [, y] = ici(video(d), b); return dit(d, T, s, x, y); }
/** Fin d'un mot. */
const bout = (d: Donnees, n: Repere): number => { const [s, k] = ici(video(d), n); return f(d, s, k); };

/** Les instants des gestes (secondes), tous posés sur des mots. */
function instants(d: Donnees) {
  const m = (n: Repere) => r(d, n);
  return {
    trois: m("strois"), pourquoi: m("spourquoi"), pousse: m("spousse"), porte: m("sporte"), manteau: m("smanteau"), rouge: m("srouge"), leve: m("sleve"), approche: m("sapproche"),
    serre: m("sserre"), etlui: m("setlui"), tendu: m("stendu"), pret: m("spret"), repondu: m("srepondu"), ne: m("sne"),
    ouvre: m("souvre"), main: m("smain"), dedans: m("sdedans"), brillait: m("sbrillait"), depuis: m("sdepuis"), soirs: m("ssoirs"), jvois: m("sjvois"), jaune: m("sjaune"), peur: m("speur"), truc: m("struc"), finTruc: bout(d, "struc"),
    cetait: m("scetait"), dernier: m("sdernier"), celuiqui: m("sceluiqui"), cetaitmoi: m("scetaitmoi"), autre: m("sautre"), toucher: m("stoucher"),
    javais: m("savais"), coup: m("scoup"), fini: m("sfini"), maissi: m("smaissi"), casse: m("scasse"), frere: m("sfrere"), part: m("spart"), regarde: m("sregarde"), perdu: m("sperdu"),
    echq: m("sechq"), finqui: bout(d, "sfinqui"), sais: m("ssais"), finsais: bout(d, "sfinsais"), fait: m("sfait"), savait: m("ssavait"), prenom: m("sprenom"), monstre: m("smonstre"), dixans: m("sdixans"),
    jouvre: m("sjouvre"), mamain: m("smamain"), donne: m("sdonne"), monte: m("smonte"), a98: m("s98a"), descendu: m("sdescendu"), b98: m("s98b"), premiere: m("spremiere"), pareils: m("spareils"),
    derriere: m("sderriere"), ouverte: m("souverte"), bako: m("sbako"), g40: m("s40"), g60: m("s60"), boulanger: m("sboulanger"), voisine: m("svoisine"), rue: m("srue"), chacun: m("schacun"), une: m("sune"),
    n90: m("n90"), n60: m("n60"), n30: m("n30"), n10: m("n10"), chaque: m("schaque"), petit: m("spetit"), zero: m("szero"), zero0: m("szero0"), fatigue: m("sfatigue"), serree: m("sserree"), dit: m("sdit"), lou: m("slou"), finLou: bout(d, "slou"),
    pleure: m("spleure"), cette: m("scette"), savait2: m("ssavait2"),
    rendu: m("srendu"), bille2: m("sbille2"), dedans2: m("sdedans2"), heure: m("sheure"), lit: m("slit"), enfant: m("senfant"), yeux: m("syeux"), tend: m("stend"), contre: m("scontre"), pret2: m("spret2"), finPret2: bout(d, "sfinpret2"),
    monfrere: m("smonfrere"), donne2: m("sdonne2"), garde: m("sgarde"), garde2: m("sgarde2"), reviendra: m("sreviendra"), beau: m("sbeau"), ca: m("sca"), paspret: m("spaspret"),
  };
}
export type Instants = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, Instants>();
export function K(d: Donnees): Instants { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
/** Combien la chambre a retrouvé ses couleurs : 0 (gris) … 4 (tout), un cran à chaque chiffre qui tombe (90, 60, 30, 10). */
export function teinte(d: Donnees, T: number): number { const k = K(d); return [k.n90, k.n60, k.n30, k.n10].filter((t) => T >= t + 0.12).length; }
/** Le décor : la chambre du sommet (cinq états de couleur), ou la petite chambre du soir, dans la bille. */
export const ouDe = (d: Donnees, T: number): string => { const s = H.seg(d, T); return s === "LIT-2" || s === "LIT-3" || s === "LIT-4" || s === "LIT-5" ? "soir" : `c${teinte(d, T)}`; };
