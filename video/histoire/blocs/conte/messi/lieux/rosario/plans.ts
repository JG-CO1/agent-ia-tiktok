/**
 * Plans du lieu « rosario » (module SANS React).
 *  - scène 0 : s01p5 (la rue, le petit garçon court derrière le ballon), s01p6 (l'ombre plus courte sur le mur) ;
 *  - scène 1 : s02p1 → s02p12 (Rosario, de la naissance au traitement trop cher) ;
 *  - scène 6 : s07p41 → s07p46 (conclusion au coucher du soleil, carton final, fondu au noir sur les 2 dernières secondes).
 * Les décors sont choisis par la position x de la caméra (voir histoire.ts : B quartier, N club, M cabinet, H maison).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { MAI, MED, NW, POT } from "./histoire";
import { ou } from "./jeu";

const TT = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Brume = "aerien" | "jour" | "berge" | "couchant" | "gris" | "med" | "soir";
const BRUME: Record<Brume, [string, number, number]> = {
  jour: ["#EAD9B0", 70, 420],
  aerien: ["#EAD9B0", 140, 700],
  berge: ["#F2D2A0", 90, 620],
  couchant: ["#E39A6C", 70, 420],
  gris: ["#7E808A", 30, 220],
  med: ["#BFD8D0", 40, 200],
  soir: ["#2A2018", 30, 140],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; brume?: Brume };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.32, teinte: o.teinte ?? ["#F0B060", 0.08] };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.005) fx.flash = o.flash;
  const b = o.brume ?? "jour";
  return { cam, brouillard: BRUME[b], fx, ambiance: b === "couchant" || b === "gris" ? "couchant" : b };
}
const ev = (c: CtxGen) => (c.data as { ev: Record<string, number> }).ev;
const qui = (c: CtxGen, id: string, repli: V3): V3 => ou(c.T, ev(c), id, repli);
/** Éclat jaune chaud qui s'efface en début de plan (raccord avec le plan précédent). */
const eclat = (c: CtxGen, d = 0.8, a = 0.95): [string, number] => ["#F7C65A", a * Math.max(0, 1 - c.t / d)];
const PC = POT.c;

export const PLANS: PlanLongue[] = [
  // ================================================================== scène 0 (introduction) : la rue de Rosario
  PL("rosario", "s01p5", TT("une rue de quartier de Rosario, fin d'après-midi : maisons basses colorées à toits plats, balcons à grilles, réservoirs d'eau, arbres, poteaux électriques, chaussée de terre battue", "quatre enfants génériques (maillots unis vert, blanc, orange, violet) et le petit Lionel (maillot rouge uni), visiblement plus petit", "« il y avait un petit garçon, plus petit que les autres, qui courait derrière un ballon » : passes entre les grands, le petit court derrière le ballon, le récupère et repart en dribble", "travelling avant dans l'axe de la rue, au niveau des enfants, qui accompagne le petit", "soleil chaud de fin de journée, poussière dorée", "éclat chaud qui s'efface (sortie du tunnel), poussière", "rue animée, passes, pas de course sur la terre"), 0, 51, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-21, -3, k), mel(3.4, 2.5, k), mel(5.0, 4.6, k)], [mel(3, 13, k), 1.25, 0.5], mel(46, 44, k), 0.5, 0.5), { flash: eclat(c, 0.9) });
  }),
  PL("rosario", "s01p6", TT("le terrain vague du quartier, devant un mur de briques ; sur le mur, une toise peinte sans chiffres", "cinq enfants alignés dos au mur, dont le petit Lionel au milieu, nettement plus petit", "« sa croissance était freinée par un manque d'hormone » : leurs ombres se dessinent sur le mur ; celle du petit est beaucoup plus courte ; il baisse la tête", "lent travelling avant face au rang d'enfants", "lumière rasante dorée de face, ombres longues sur le mur", "ombres symboliques sur le mur", "vent léger, bruits du quartier lointains"), 0, 68, (c) => {
    const k = lisse(c.p);
    return E(c, viser([46, mel(2.7, 2.4, k), mel(32.5, 35.6, k)], [46, 1.85, 44.4], mel(48, 46, k), 0.5, 0.45), { vignette: 0.42 });
  }),

  // ================================================================== scène 1 : Rosario
  PL("rosario", "s02p1", TT("vue aérienne d'un quartier de Rosario dans les années 1990 : maisons basses colorées, toits plats, arbres, terrain vague de terre, petit club grillagé, fleuve au loin", "des enfants qui jouent au loin sur le terrain vague", "cartons « ROSARIO — ARGENTINE » puis « 24 JUIN 1987 »", "grue aérienne qui descend lentement vers le quartier", "après-midi jaune et chaud, ciel bleu pâle", "éclat jaune qui s'efface (raccord avec la fin de l'introduction), poussière dorée", "ambiance de quartier, oiseaux, rumeur lointaine"), 1, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-12, 52, -38], [12, 24, -14], k), mel3([46, 0, 20], [48, 0, 26], k), mel(52, 48, k), 0.5, 0.56), { brume: "aerien", flash: eclat(c, 0.9, 1) });
  }),
  PL("rosario", "s02p2", TT("la rue du quartier, chaussée de terre, maisons colorées", "les deux grands frères (maillots unis vert et orange), trois amis, et le petit Lionel (maillot rouge), plus petit", "« deux grands frères… le petit Lionel les accompagne, sans avoir peur des plus grands » : passes entre les grands, le petit les suit, prend le ballon et dribble entre eux sans hésiter", "travelling latéral sur le trottoir, à hauteur d'enfant, qui suit le petit", "soleil chaud de l'après-midi, ombres courtes", "poussière soulevée par les pas", "passes, rires sans paroles, pas de course"), 1, 12, (c) => {
    const k = lisse(c.p);
    const lm = qui(c, "lm", [-14, 0, 2]);
    return E(c, viser([mel(12, -2, k), mel(5.0, 4.4, k), 3.0], [mel(-15, Math.min(-22, lm[0] + 2), k), 1.0, 0.5], 38, 0.5, 0.42));
  }),
  PL("rosario", "s02p3", TT("le petit club de quartier : terrain vert pâle, grillage, buvette au toit de tôle ; la rue derrière", "le petit Lionel (maillot rouge), trois tout-petits qui attendent leur tour, un entraîneur générique (survêtement bleu)", "« il commence à jouer à quatre ans, au club… et dans la rue, tout le temps » : slalom rapide entre les plots, ballon collé au pied", "grue au-dessus du grillage puis travelling latéral bas qui accompagne le slalom", "lumière chaude, herbe pâle", "poussière, ombres des plots", "petites touches de balle, ambiance de club"), 1, 36, (c) => {
    const k = lisse(c.p);
    const lm = qui(c, "lm", [-100, 0, 4]);
    return E(c, viser([mel(-112, -88, k), mel(7.5, 3.6, k), mel(30, 19.5, k)], [mel(-104, lm[0], 0.4 + 0.6 * k), 1.1, 4], mel(50, 44, k), 0.5, 0.42));
  }),
  PL("rosario", "s02p4", TT("le petit club, terrain vert pâle", "sept garçons plus âgés (maillots blancs génériques) en rang ; un entraîneur", "« un jour, il manque un joueur dans une équipe de garçons plus âgés » : un trou dans le rang, le ballon posé dans le vide ; l'entraîneur s'approche et montre la place vide", "lent travelling avant face au rang", "lumière chaude", "ombres portées", "ambiance de terrain"), 1, 58, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-99, -101, k), mel(3.4, 2.7, k), mel(13, 9, k)], [-100.5, 1.3, -5], 50, 0.5, 0.5));
  }),
  PL("rosario", "s02p5", TT("devant le portail grillagé du petit club", "la grand-mère (cheveux gris, gilet), l'entraîneur générique, le petit Lionel à côté, son ballon au pied", "« sa grand-mère demande à l'entraîneur de le faire jouer » : elle parle avec un geste ouvert de la main (aucune bulle), l'entraîneur croise les bras puis écoute", "plan moyen en léger arc autour du groupe", "lumière chaude de fin d'après-midi", "grillage en avant-plan flou", "ambiance de terrain, pas de dialogue audible"), 1, 71, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-53.5, -55.5, k), mel(3.0, 2.7, k), mel(12.5, 10.5, k)], [-65.8, 1.5, 4.8], 42, 0.5, 0.44));
  }),
  PL("rosario", "s02p6", TT("le petit club, terrain vert pâle", "le petit Lionel (maillot rouge) au milieu de garçons plus âgés (maillots blancs et orange), la grand-mère au bord du terrain", "« il joue bien » : il dribble trois grands qui plongent dans le vide, frappe et marque ; il lève les bras ; la grand-mère applaudit", "travelling latéral qui suit le dribble, puis la caméra s'élève en grue au moment du but", "lumière chaude", "poussière, filet qui gonfle", "dribble, frappe, filet, applaudissements légers"), 1, 82, (c) => {
    const k = lisse(c.p);
    const kb = lisse(Math.max(0, Math.min(1, (c.T - (ev(c).r1_joue + 2.6)) / 2.2)));
    const lm = qui(c, "lm", [-80, 0, 0]);
    return E(c, viser([mel(-101, -79, k), mel(3.4, 8.5, kb), mel(16, 18, kb)], [mel(lm[0], -73, kb), 1.2, 0], mel(48, 52, kb), 0.5, 0.44));
  }),
  PL("rosario", "s02p7", TT("terrain d'un club de jeunes de Rosario (générique) : pelouse verte, petite tribune de béton aux rangs rouges et noirs, pylônes d'éclairage, vestiaires", "le petit Lionel en maillot rouge et noir générique (sans écusson ni numéro), des coéquipiers en rouge et noir, un entraîneur", "« à huit ans, il rejoint les équipes de jeunes… un club de Rosario » : il reçoit une passe, dribble deux défenseurs et marque", "lent arc de caméra autour de l'action, à mi-hauteur", "après-midi lumineux", "filet qui gonfle, herbe", "passe, dribble, frappe, filet"), 1, 98, (c) => {
    const k = lisse(c.p);
    const a = mel(0.55, -0.35, k);
    const r = mel(24, 19, k);
    const lm = qui(c, "lm8", [NW[0] + 18, 0, 0]);
    const ctr: V3 = [mel(NW[0] + 14, lm[0], 0.6), 1.2, 0];
    return E(c, viser([ctr[0] + Math.sin(a) * r, mel(6.5, 4.6, k), Math.cos(a) * r], ctr, 48, 0.5, 0.44));
  }),
  PL("rosario", "s02p8", TT("le terrain du club de jeunes ; à droite du rang, une toise sur pied sans chiffres", "sept enfants en maillots rouge et noir génériques alignés ; le petit Lionel, nettement plus petit que tous", "« il est nettement plus petit que les enfants de son âge » : travelling le long du rang, sa tête arrive à l'épaule des autres ; il baisse la tête", "travelling latéral lent face au rang, à hauteur d'enfant", "lumière douce d'après-midi", "aucun", "vent léger, rumeur de terrain"), 1, 115, (c) => {
    const k = lisse(c.p);
    return E(c, viser([NW[0] + mel(-9, 7.2, k), 2.2, mel(10.5, 9.2, k)], [NW[0] + mel(-6, 5, k), 1.3, 0], 46, 0.5, 0.48));
  }),
  PL("rosario", "s02p9", TT("un cabinet médical stylisé : carrelage, murs vert d'eau, négatoscope au mur, toise murale, bureau, lit d'examen", "deux médecins génériques (blouses blanches), le petit Lionel près de la toise, sa mère", "« les médecins finissent par trouver la cause : un manque d'hormone » : un médecin montre une radiographie de main générique qui s'allume, l'autre observe l'enfant à la toise", "lente poussée vers la scène, plan d'ensemble de la pièce", "lumière blanche du jour par la fenêtre, lueur bleutée du négatoscope", "radiographie lumineuse générique", "bourdonnement du négatoscope, horloge discrète"), 1, 136, (c) => {
    const k = lisse(c.p);
    return E(c, viser([MED[0] + mel(3.5, 1.0, k), mel(5.4, 4.6, k), mel(14, 10.5, k)], [MED[0] + 1.2, 3.0, -6], mel(52, 50, k), 0.5, 0.48), { brume: "med", teinte: ["#A8C8D0", 0.06] });
  }),
  PL("rosario", "s02p10", TT("la cuisine familiale, le soir : table, chaises en bois, lampe suspendue, fenêtre sur la nuit, calendrier mural sans chiffres", "le père (silhouette générique), la mère, le petit Lionel assis sur un tabouret", "« ses parents choisissent un traitement. Chaque soir, l'enfant reçoit une injection » : la mère se penche vers l'enfant avec une petite seringue stylisée (aucun détail médical) ; les pages du calendrier tournent", "lent travelling avant vers la table", "lumière chaude et basse de la lampe, nuit bleue à la fenêtre", "pages du calendrier qui tournent", "tic-tac d'horloge, page qui tourne"), 1, 151, (c) => {
    const k = lisse(c.p);
    return E(c, viser([MAI[0] + mel(5.5, 2.4, k), mel(4.8, 4.0, k), mel(11, 7.8, k)], [MAI[0] - 1.0, 2.3, -2.2], 48, 0.5, 0.47), { brume: "soir", vignette: 0.45, teinte: ["#E8A050", 0.1] });
  }),
  PL("rosario", "s02p11", TT("la même cuisine, le soir", "le père et la mère assis à la table, soucieux", "« le médicament coûte plusieurs centaines de dollars par mois… la famille ne peut plus payer » : des piles de pièces dorées diminuent une à une (aucun montant affiché), la tirelire se renverse, vide ; les parents se prennent la tête dans les mains", "plan rapproché sur la table qui se resserre lentement", "lumière chaude de la lampe qui se fait plus sombre", "pièces qui disparaissent", "pièces qui tintent puis silence"), 1, 165, (c) => {
    const k = lisse(c.p);
    return E(c, viser([MAI[0] + mel(0.8, 0.2, k), mel(4.4, 3.8, k), mel(6.2, 4.9, k)], [MAI[0] + 0.2, 2.0, -2.2], mel(44, 40, k), 0.5, 0.5), { brume: "soir", vignette: 0.5 + 0.1 * k, teinte: ["#C88848", 0.1] });
  }),
  PL("rosario", "s02p12", TT("la promenade au bord du fleuve, fin de journée : rambarde, lampadaires, eau scintillante, îles basses à l'horizon", "le petit Lionel (maillot rouge), de dos", "« pour continuer à grandir, et pour continuer à jouer, il va falloir trouver une autre solution » : il s'avance jusqu'à la rambarde et regarde l'horizon ; le ballon roule lentement vers l'eau", "travelling avant derrière l'enfant puis élévation vers l'horizon", "lumière dorée rasante, reflets sur l'eau", "scintillements sur l'eau, léger fondu en sortie", "clapotis, vent, oiseaux lointains"), 1, 184, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(137, 140.5, k), mel(3.0, 6.0, k), -4.5], [mel(152, 230, k), mel(1.2, 2.0, k), -4.2], mel(46, 50, k), 0.5, mel(0.44, 0.62, k)), { brume: "berge", sortie: 0.7, teinte: ["#F0A050", 0.12] });
  }),

  // ================================================================== scène 6 : conclusion au coucher du soleil
  PL("rosario", "s07p41", TT("le terrain vague de Rosario au coucher du soleil, terre orangée, mur de briques", "aucun", "« au fond, son histoire tient dans un ballon » : un ballon seul, au centre du terrain vague", "poussée lente au ras du sol vers le ballon centré", "coucher de soleil orange et rose, contre-jour", "poussière dorée en suspension", "vent doux, oiseaux du soir"), 6, 154, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(PC[0] + 11, PC[0] + 6.5, k), mel(1.2, 0.9, k), PC[2] + mel(1.2, 0.4, k)], [PC[0], 0.5, PC[2]], 42, 0.5, 0.55), { brume: "couchant", teinte: ["#F08050", 0.12], vignette: 0.42 });
  }),
  PL("rosario", "s07p42", TT("le terrain vague de Rosario au coucher du soleil, cages en bois", "le petit Lionel (maillot rouge) et cinq garçons plus grands (maillots unis)", "« celui des rues de Rosario, où un enfant plus petit que les autres jouait avec des garçons plus grands » : il dribble les grands et marque dans la cage en bois", "plan large en travelling latéral qui suit le dribble", "coucher de soleil, ombres très longues", "poussière soulevée, contre-jour", "dribble, frappe, rires sans paroles"), 6, 162, (c) => {
    const k = lisse(c.p);
    const lm = qui(c, "lmz", [PC[0] - 6, 0, PC[2]]);
    return E(c, viser([mel(PC[0] + 6, PC[0] - 6, k), mel(4.0, 3.2, k), PC[2] - 15.5], [mel(PC[0] - 2, lm[0], 0.5 + 0.5 * k), 1.2, PC[2] + 0.5], 50, 0.5, 0.5), { brume: "couchant", teinte: ["#F08050", 0.1] });
  }),
  PL("rosario", "s07p43", TT("le terrain vague au coucher du soleil ; dans le ciel, au loin, un avion de ligne en blocs", "les enfants immobiles, tête levée vers le ciel ; le petit Lionel parmi eux", "« celui qu'il a emporté de l'autre côté de l'océan, à treize ans » : un avion traverse le ciel en laissant une traînée ; son ombre glisse sur le terrain", "légère grue montante depuis le mur, plan large qui inclut le ciel", "ciel orange et violet", "traînée de l'avion, ombre portée qui glisse", "avion lointain qui passe"), 6, 181, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(PC[0] + 1, PC[0] - 1, k), mel(5.0, 6.0, k), mel(45, 44, k)], [PC[0] - 1, mel(1.0, 1.6, k), PC[2] + 1], 52, 0.5, 0.66), { brume: "couchant", teinte: ["#E07858", 0.12] });
  }),
  PL("rosario", "s07p44", TT("le terrain vague : une brève averse grise, puis le soleil perce en rayons dorés", "les enfants ; le petit Lionel s'avance avec le ballon vers le centre", "« celui des finales perdues, puis de la finale gagnée » : la pluie tombe et tout devient gris, puis la lumière dorée revient et fait briller l'air", "lent arc de caméra autour des enfants", "gris de pluie puis or éclatant", "rideau de pluie, puis rayons et particules dorées", "pluie qui s'arrête, nappe chaude"), 6, 193, (c) => {
    const k = lisse(c.p);
    const e = ev(c);
    const g = Math.min(1, Math.max(0, (c.T - (e.r6_finales - 0.1)) / 0.5)) * (1 - Math.min(1, Math.max(0, (c.T - e.r6_gagnee) / 0.6)));
    const or = Math.min(1, Math.max(0, (c.T - e.r6_gagnee) / 0.8));
    const a = mel(0.95, 0.65, k);
    return E(c, viser([PC[0] + Math.sin(a) * 15, mel(4.2, 3.4, k), PC[2] - Math.cos(a) * 15 + 1], [PC[0] - 3, 1.4, PC[2] + 1], 50, 0.5, 0.5), { brume: g > 0.5 ? "gris" : "couchant", teinte: g > 0.01 ? ["#6A7488", 0.25 * g] : ["#F0B050", 0.08 + 0.1 * or], flash: ["#FFD27A", 0.18 * or * Math.max(0, 1 - (c.T - e.r6_gagnee - 0.8) / 1.2)] });
  }),
  PL("rosario", "s07p45", TT("le terrain vague au coucher du soleil, le soleil bas à l'horizon entre les toits", "le petit Lionel (maillot rouge) et, à côté de lui, la silhouette adulte de Lionel Messi (maillot bleu ciel uni, bandeau blanc), tous deux de dos ; le ballon entre eux", "« le garçon de Rosario est devenu l'un des plus grands joueurs de l'histoire du football » : la silhouette adulte apparaît doucement à côté de l'enfant ; ils regardent le couchant", "plan moyen de dos, lente poussée", "contre-jour doré et rose", "halo du ballon, poussière dorée", "nappe chaude qui monte"), 6, 202, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(PC[0] + 13, PC[0] + 10.5, k), mel(2.7, 2.5, k), PC[2] + mel(1.6, 1.0, k)], [PC[0] - 2.5, 1.9, PC[2]], 46, 0.5, 0.44), { brume: "couchant", teinte: ["#F08050", 0.12], vignette: 0.4 });
  }),
  PL("rosario", "s07p46", TT("Rosario au coucher du soleil, vu de haut : terrain vague, toits plats, rues, fleuve au loin", "l'enfant et la silhouette adulte côte à côte, de plus en plus petits", "carton final « UNE HISTOIRE. UN BALLON. UNE LÉGENDE. », puis fondu au noir complet", "grue qui s'élève au-dessus du terrain vague et de la ville", "coucher de soleil orange, rose et violet", "carton typographique, fondu au noir sur les 2 dernières secondes", "nappe finale, silence"), 6, 216, (c) => {
    const k = lisse(c.p);
    const kk = Math.pow(k, 0.85);
    return E(c, viser(mel3([PC[0] + 10, 2.6, PC[2] + 1], [PC[0] + 52, 44, PC[2] + 4], kk), mel3([PC[0] - 2.5, 1.7, PC[2]], [PC[0] - 40, 0, PC[2] - 2], kk), mel(46, 54, kk), 0.5, mel(0.44, 0.62, kk)), { brume: "couchant", teinte: ["#F08050", 0.12], vignette: 0.45, sortie: 2 });
  }),
];

