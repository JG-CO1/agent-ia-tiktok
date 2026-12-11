/**
 * Plans du lieu « lycee » (vidéo LeBron, scène 2 entière, mots 0 à 189 ; ≈ 109,4 à 176,6 s). Module SANS React. 16 plans, un toutes les 3 à 7 s :
 * s02p1 (mot 0) la façade du lycée, il arrive ; s02p2 (9) contre-attaque et dunk, la salle se révèle ; s02p3 (29) percée et passe sans regarder ;
 * s02p4 (37) tir en suspension au ralenti ; s02p5 (49) football américain, la réception ; s02p6 (65) trois bannières « CHAMPION » ; s02p7 (84) trois trophées ;
 * s02p8 (95) séance photo ; s02p9 (108) le cadre de la couverture fictive descend ; s02p10 (116) « THE CHOSEN ONE » ; s02p11 (132) entrée sous les flashs ;
 * s02p12 (140) recruteurs et caméras ; s02p13 (149) dunk au ralenti en contre-plongée ; s02p14 (161) le choix, gymnase vide ; s02p15 (169) sortie du lycée,
 * « 2003 — NBA DRAFT » ; s02p16 (179) la caméra monte vers les projecteurs de la ville (fondu au noir vers la draft).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { D, entre, lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { CADRE, RIM, SC, cfgTir, etatLbj, fa, fo, st } from "./histoire";

const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Amb = "gym" | "vide" | "jour" | "soir" | "foot" | "studio";
const BRUME: Record<Amb, [string, number, number]> = {
  gym: ["#0E1A14", 70, 170],
  vide: ["#0A100D", 40, 120],
  jour: ["#EAD7A8", 140, 460],
  soir: ["#1E2450", 110, 420],
  foot: ["#0A1024", 80, 230],
  studio: ["#0E0E12", 30, 70],
};
const CIEL: Record<Amb, string> = { gym: "#0B140F", vide: "#0A100D", jour: "#8DB9E2", soir: "#232A5A", foot: "#0A1024", studio: "#0E0E12" };
type Opt = { vignette?: number; entree?: number; sortie?: number; teinte?: [string, number]; flash?: [string, number] };
function E(c: CtxGen, cam: Cam, amb: Amb, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.3, teinte: o.teinte ?? ["#FFFFFF", 0] };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.005) fx.flash = o.flash;
  return { cam, brouillard: BRUME[amb], ciel: CIEL[amb], ambiance: amb, fx };
}
const OR: [string, number] = ["#FFC24A", 0.1];
const VERT: [string, number] = ["#3E8A5A", 0.07];
const lbj = (c: CtxGen) => etatLbj(c.T, D(c).ev);
const tete = (c: CtxGen, dy = 2.45): V3 => {
  const s = lbj(c);
  const e = s.echelle ?? 1;
  return [s.p[0], s.p[1] + dy * e, s.p[2]];
};
const ev = (c: CtxGen) => D(c).ev;

export const PLANS: PlanLongue[] = [
  PL("lycee", "s02p1", T("façade d'un lycée catholique fictif en briques rouges (tour centrale, fenêtres à encadrement de pierre, perron, pelouse, allée, arbres), aucun nom ni inscription", "LeBron adolescent (maillot et short vert sapin, bandeau or, ballon sous le bras) remonte l'allée ; quelques élèves avec sacs à dos", "il rejoint le lycée St. Vincent–St. Mary, à Akron", "grue qui descend derrière lui et le suit dans l'allée, la tour se dresse au fond", "après-midi doré, ciel bleu clair", "fondu d'entrée", "oiseaux, pas sur l'allée, brouhaha d'élèves lointain"), SC, 0, (c) => {
    const k = lisse(c.p);
    const t = tete(c);
    return E(c, viser(mel3(fa(9, 15, 48), fa(3.5, 4.0, t[2] - fa(0, 0, 0)[2] + 15), k), mel3(fa(0, 13, -4), [t[0], t[1] + 1.2, t[2] - 4], k), mel(50, 46, k), 0.5, 0.44), "jour", { entree: 0.5, vignette: 0.22, teinte: OR });
  }),
  PL("lycee", "s02p2", T("gymnase du lycée bondé : murs vert sapin à soubassement or, parquet chaud, raquettes vertes, tribunes pleines de silhouettes, tableau de score stylisé sans chiffres", "LeBron (vert, bandeau or) en contre-attaque, coéquipiers en vert, adversaires en blanc et gris", "il traverse le terrain en dribblant et s'envole pour un dunk ; la salle explose ; ses performances attirent l'attention dans tout le pays", "travelling bas qui le suit à pleine vitesse, puis grue arrière qui révèle la salle entière", "projecteurs du plafond, brume légère", "flashs dans les gradins, poussière dans la lumière", "dribble, crissements, dunk sur le cercle, clameur"), SC, 9, (c) => {
    const e = ev(c);
    const t1 = e.lycee_dunk1 + 0.45;
    const s = etatLbj(Math.min(c.T, t1), e);
    const suiv = viser([s.p[0] - 5.5, 2.3 + s.p[1] * 0.4, s.p[2] + 10.5], [s.p[0] + 2.8, 2.4 + s.p[1] * 0.8, s.p[2] - 0.5], 50, 0.5, 0.45);
    const k = lisse(entre(c.T, t1, t1 + 3.2));
    const rev = viser([4, 11.5, 19.5], [9, 4.5, -10], 60, 0.5, 0.4);
    return E(c, { pos: mel3(suiv.pos, rev.pos, k), look: mel3(suiv.look, rev.look, k), fov: mel(suiv.fov, rev.fov, k) }, "gym", { vignette: 0.32, teinte: VERT });
  }),
  PL("lycee", "s02p3", T("gymnase plein, panier est, tribunes nord", "LeBron qui fonce vers le cercle, deux défenseurs blancs qui se referment sur lui, un coéquipier seul à l'opposé", "sa taille, sa puissance, sa vision du jeu : il attire la défense et passe sans regarder ; le coéquipier marque", "plan en légère contre-plongée depuis le coin, panoramique qui suit le ballon", "projecteurs, brume", "flashs", "pas lourds, passe, double pas, filet, cris"), SC, 29, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const t = tete(c);
    const kb = lisse(entre(c.T, e.lycee_passe - 0.1, e.lycee_passe + 0.7));
    const vise = mel3([t[0] + 1.5, t[1] - 0.2, t[2]], [17.5, 3.6, 2.2], kb);
    return E(c, viser(mel3([23.5, 3.0, 15.0], [21.5, 3.4, 13.5], k), vise, mel(46, 50, k), 0.5, 0.42), "gym", { vignette: 0.3, teinte: VERT });
  }),
  PL("lycee", "s02p4", T("raquette est du gymnase, le cercle, tribunes floues derrière", "LeBron face à son défenseur, à la ligne des lancers francs", "et sa technique : dribble, feinte, tir en suspension au RALENTI ; le ballon file et traverse le filet ; un phénomène du basketball scolaire", "contre-plongée qui tourne lentement autour de lui, puis suit le ballon jusqu'au cercle", "projecteur sur le tireur, halo doré", "ralenti, flashs, poussière", "son étiré, souffle, filet net, clameur"), SC, 37, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const ct = cfgTir(e, 1);
    const lache = e.lycee_swish - (ct.vol ?? 1);
    const t = tete(c, 2.3);
    const kb = lisse(entre(c.T, lache - 0.2, e.lycee_swish + 0.1));
    const vise = mel3(t, [RIM[0] - 1.2, RIM[1] + 0.3, RIM[2]], kb);
    return E(c, viser(mel3([16.0, 1.4, 11.0], [14.4, 1.7, 9.0], k), vise, mel(48, 50, kb), 0.5, 0.42), "gym", { vignette: 0.36, teinte: OR });
  }),
  PL("lycee", "s02p5", T("terrain de football américain la nuit : herbe rayée, lignes blanches sans chiffres, poteaux jaunes, tribune pleine, pylônes d'éclairage", "LeBron receveur (vert sapin) qui court le long de la ligne, le quart-arrière (vert et or) qui lance, deux défenseurs blancs à sa poursuite", "il joue aussi au football américain : réception parfaite en pleine course, parmi les meilleurs receveurs de l'État", "travelling latéral à hauteur d'homme qui court avec lui, légère montée à la réception", "projecteurs blancs, nuit bleue", "faisceaux dans la brume, flashs dans la tribune", "foulées sur l'herbe, ballon qui siffle, réception, clameur"), SC, 49, (c) => {
    const k = lisse(c.p);
    const t = tete(c, 2.0);
    const pos: V3 = [t[0] - 2.5, mel(2.4, 3.2, k), fo(0, 0, 18.0)[2]];
    return E(c, viser(pos, [t[0] + 2.0, t[1] + 0.4, t[2] - 2], mel(42, 46, k), 0.5, 0.45), "foot", { vignette: 0.34, teinte: ["#7FA8FF", 0.06] });
  }),
  PL("lycee", "s02p6", T("gymnase plein, mur nord au-dessus des tribunes", "l'équipe en cercle qui saute de joie autour de LeBron, bras levés", "trois titres de champion de l'État de l'Ohio : trois bannières dorées « CHAMPION » (sans année) se déroulent l'une après l'autre", "départ serré sur le groupe, puis la caméra bascule vers le haut et s'approche des bannières", "projecteurs dorés, halo sur les bannières", "confettis or et vert, éclats de lumière à chaque bannière", "ovation, confettis, trois coups de gong doux"), SC, 65, (c) => {
    const e = ev(c);
    const k1 = lisse(entre(c.T, e.lycee_ban - 0.06, e.lycee_b1 - 0.1));
    const k2 = lisse(entre(c.T, e.lycee_b1 - 0.1, e.lycee_troph));
    const pos = mel3(mel3([4.0, 6.5, 13], [0, 6.8, 5.5], k1), [0, 7.0, 0.5], k2);
    const look = mel3([0, 2.4, 2], [0, 16.6, -31], k1);
    return E(c, viser(pos, look, mel(46, mel(56, 50, k2), k1), 0.5, 0.45), "gym", { vignette: 0.3, teinte: OR });
  }),
  PL("lycee", "s02p7", T("table nappée de vert à liseré or au bord du terrain", "trois petits trophées dorés génériques au premier plan, LeBron souriant derrière, ses coéquipiers", "élu trois fois meilleur joueur de lycée de l'Ohio : les trophées s'allument un par un", "travelling latéral très bas le long des trophées", "lumière chaude, halos dorés", "scintillements", "trois carillons, applaudissements"), SC, 84, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5.8, 2.7, 14.6], [3.2, 2.7, 14.0], k), mel3([-2.6, 2.2, 8.0], [1.8, 2.2, 7.8], k), 38, 0.5, 0.45), "gym", { vignette: 0.34, teinte: OR });
  }),
  PL("lycee", "s02p8", T("studio photo : fond arrondi vert sapin, halo doré, boîtes à lumière sur pieds", "LeBron qui prend la pose (bras croisés, ballon sur la hanche) ; trois photographes en noir", "en troisième année, encore adolescent : séance photo", "orbite lente autour de lui, au-dessus des épaules des photographes", "lumière de studio, contre-jour doré", "flashs blancs successifs", "déclencheurs, flashs qui se rechargent"), SC, 95, (c) => {
    const k = lisse(c.p);
    const centre = st(0, 2.3, 0);
    return E(c, viser(orbite(centre, mel(8.2, 6.6, k), mel(0.3, -0.1, k), mel(3.2, 2.9, k)), centre, mel(38, 34, k), 0.5, 0.45), "studio", { vignette: 0.38 });
  }),
  PL("lycee", "s02p9", T("studio photo, fond vert et halo doré", "LeBron immobile, bras croisés ; un grand cadre blanc descend devant lui", "il fait la couverture d'un magazine : le cadre de la couverture (fictive, sans logo) se pose", "travelling avant de trois quarts", "lumière de studio", "éclair blanc quand le cadre se pose", "souffle, déclic, éclair"), SC, 108, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const f = Math.max(0, 1 - Math.abs(c.T - (e.lycee_cadre + 0.45)) / 0.3);
    return E(c, viser(mel3(st(-4.0, 3.6, 12.5), st(-2.0, 3.1, 10.2), k), st(0, 2.6, 1.0), mel(42, 40, k), 0.5, 0.42), "studio", { vignette: 0.36, flash: ["#FFFFFF", 0.55 * f] });
  }),
  PL("lycee", "s02p10", T("la couverture FICTIVE vue de face : cadre blanc, fond vert, halo doré", "LeBron au centre du cadre, bras croisés, regard fixe", "le magazine le présente sous un surnom : « THE CHOSEN ONE », l'Élu (le titre s'imprime en haut du cadre)", "lent travelling avant, de face, centré", "contre-jour doré", "le titre apparaît avec un léger rebond", "déclic, impact sourd au titre"), SC, 116, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const f = Math.max(0, 1 - Math.abs(c.T - e.lycee_chosen) / 0.25);
    return E(c, viser(mel3(st(0, 2.55, 11.0), st(0, 2.5, 8.6), k), [CADRE.c[0], CADRE.c[1] + 0.05, CADRE.c[2]], 32, 0.5, 0.5), "studio", { vignette: 0.4, flash: ["#FFF4D0", 0.35 * f], teinte: OR });
  }),
  PL("lycee", "s02p11", T("gymnase comble, porte du couloir éclairée au fond, tableau de score stylisé", "LeBron qui entre sur le parquet, ses coéquipiers derrière lui en file", "à ce moment-là, les attentes sont déjà immenses : tout le public est debout", "travelling arrière en contre-plongée devant lui", "contre-jour de la porte, projecteurs", "rafales de flashs dans les tribunes", "clameur qui monte, flashs, pas sur le parquet"), SC, 132, (c) => {
    const k = lisse(c.p);
    const t = tete(c, 2.3);
    return E(c, viser([t[0] + mel(6.0, 7.0, k), 1.7, t[2] - mel(2.6, 3.2, k)], [t[0], t[1] + 0.3, t[2]], 46, 0.5, 0.42), "gym", { vignette: 0.36, teinte: VERT });
  }),
  PL("lycee", "s02p12", T("bord du terrain sud : rangée de recruteurs en costume avec carnets, caméra de télévision générique sur trépied", "les recruteurs de dos qui écrivent et suivent LeBron qui dribble sur le terrain", "les observateurs du basketball suivent chacun de ses matchs", "travelling latéral derrière les recruteurs", "projecteurs, premier plan sombre", "flashs", "stylos, rumeur, dribble"), SC, 140, (c) => {
    const k = lisse(c.p);
    const t = tete(c, 2.0);
    return E(c, viser(mel3([1.0, 5.4, 19.6], [9.0, 5.6, 19.4], k), [mel(3.5, t[0], 0.6), 1.4, mel(10, t[2], 0.7)], 46, 0.5, 0.42), "gym", { vignette: 0.42, teinte: VERT });
  }),
  PL("lycee", "s02p13", T("sous le panier est, le cercle et le panneau au-dessus, tribunes debout", "LeBron qui s'envole au RALENTI, un adversaire qui saute trop tard", "tout le monde a compris qu'un joueur exceptionnel est en train d'émerger : dunk au ralenti", "contre-plongée depuis la ligne de fond, la caméra suit sa montée", "halo des projecteurs derrière le cercle", "ralenti, flashs, poussière", "son étiré, dunk qui fait trembler le cercle, explosion de la foule"), SC, 149, (c) => {
    const k = lisse(c.p);
    const t = tete(c, 2.2);
    return E(c, viser(mel3([24.2, 0.7, -1.6], [23.8, 1.0, -3.6], k), [mel(t[0], RIM[0] - 1, 0.35), Math.max(3.2, t[1]), mel(t[2], 0, 0.3)], mel(54, 48, k), 0.5, 0.38), "gym", { vignette: 0.4, teinte: OR });
  }),
  PL("lycee", "s02p14", T("le gymnase vide le soir, gradins déserts, un seul projecteur allumé au-dessus du banc", "LeBron assis seul sur le banc, le ballon à ses pieds ; il relève la tête puis se lève", "il choisit de ne pas passer par l'université", "lent travelling avant, face à lui", "un cône de lumière chaude, le reste dans la pénombre", "poussière dans le faisceau", "silence de salle vide, grincement du banc, souffle"), SC, 161, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5.2, 2.4, 5.8], [-7.6, 2.4, 8.6], k), [-9, mel(2.0, 2.4, k), 13.6], mel(40, 36, k), 0.5, 0.44), "vide", { vignette: 0.5, teinte: ["#FFB060", 0.06] });
  }),
  PL("lycee", "s02p15", T("la façade du lycée au crépuscule, fenêtres et lanternes allumées, ciel violet et orange", "LeBron qui sort et descend l'allée, ballon sous le bras", "en 2003, il se présente directement à la draft NBA : carton « 2003 — NBA DRAFT »", "travelling arrière devant lui", "crépuscule, réverbères chauds", "carton typographique en haut de l'image", "pas sur l'allée, vent du soir, rumeur lointaine de la ville"), SC, 169, (c) => {
    const k = lisse(c.p);
    const t = tete(c, 2.3);
    return E(c, viser([t[0] + 1.4, mel(2.6, 3.0, k), t[2] + mel(7.5, 8.8, k)], [t[0], t[1] + 0.6, t[2] - 3], 46, 0.5, 0.5), "soir", { vignette: 0.34, teinte: ["#FF9A60", 0.08] });
  }),
  PL("lycee", "s02p16", T("le lycée la nuit, la ville au loin et ses projecteurs qui balaient le ciel étoilé", "LeBron de dos, arrêté au bout de l'allée, qui regarde l'horizon", "le garçon d'Akron est prêt à entrer dans le monde professionnel", "grue qui part de derrière lui et monte très haut vers les projecteurs", "nuit bleue, faisceaux blancs", "étoiles, fondu au noir final", "vent, rumeur de foule très lointaine qui grandit"), SC, 179, (c) => {
    const k = lisse(c.p);
    const kk = lisse(entre(c.p, 0.15, 1));
    return E(c, viser(mel3(fa(-1.8, 2.8, 10.5), fa(-0.6, 42, 30), kk), mel3(fa(0.2, 2.8, 30), fa(0, 34, 190), lisse(entre(c.p, 0.0, 0.8))), mel(42, 58, k), 0.5, 0.5), "soir", { vignette: 0.36, sortie: 1.1, teinte: ["#8AA0FF", 0.06] });
  }),
];
