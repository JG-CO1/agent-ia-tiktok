/**
 * Plans du lieu « cleveland » (vidéo LeBron). Module SANS React.
 * Trois plages : scène 3 (indice) mots 18 → fin (184,0 → 256,0 s), scène 5 mots 0 → 44 (332,6 → 349,4 s), scène 5 mots 150 → 194 (387,4 → 404,9 s).
 * Identifiants : s04p20… (scène 3), s06p20… et s06p60… (scène 5). Chaque plan démarre sur un mot du récit.
 * L'état du monde (lumière, foule, trophées, tableau, ballons, saisons) est une fonction du temps (Decor.tsx) : un plan ne règle que la caméra,
 * le brouillard, le ciel et les effets d'image.
 * Univers : arène bordeaux / or / acier (tableau octogonal, ruban doré, rampes de lumière froide) et ville d'hiver (lac gelé, ponts d'acier).
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, plus, pos, secousse, viser, type Cam, type V3 } from "../../../cam";
import { BUS_PONT_Y, PONT_TREILLIS_Z, PORTE_X, RIV_X0, RUE_Z, VZ } from "./ville";
import { BUS_Z, busX } from "./histoire";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const LBJ = "cleveland.lbj";
const H = (c: CtxGen): V3 => pos(c, LBJ);
const haut = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const clamp = (x: number) => Math.min(1, Math.max(0, x));

type Brume = [string, number, number];
const B_JEU: Brume = ["#120E16", 80, 290];
const B_FROID: Brume = ["#0A0E18", 60, 230];
const B_SOMBRE: Brume = ["#04050A", 45, 170];
const B_HIVER: Brume = ["#7C88A6", 220, 950];
const B_NUIT: Brume = ["#0A1020", 160, 720];
const B_SOIR: Brume = ["#B08A86", 260, 1100];
const B_JOUR: Brume = ["#C6D6EA", 320, 1300];

type Opt = { brume?: Brume; vig?: number; tint?: [string, number]; entree?: number; sortie?: number; flash?: [string, number]; amb?: string; ciel?: string; noir?: number };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = Math.max(fondu(c, o.entree ?? 0, o.sortie ?? 0), o.noir ?? 0);
  return {
    cam,
    brouillard: o.brume ?? B_JEU,
    ciel: o.ciel ?? "#0A0A12",
    ...(o.amb ? { ambiance: o.amb } : {}),
    fx: { vignette: o.vig ?? 0.34, teinte: o.tint ?? ["#8A2A3A", 0.04], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
/** Secousse brève de la caméra juste après l'instant `t0`. */
const choc = (c: CtxGen, t0: number, amp: number): V3 => {
  const d = c.T - t0;
  if (d < 0 || d > 0.8) return [0, 0, 0];
  return secousse(c.T, amp * Math.exp(-d * 7));
};

export const PLANS: PlanLongue[] = [
  // =================================================================================== SCÈNE 3 (indice) : 184,0 → 256,0 s
  // 1. Cleveland en hiver
  PL("cleveland", "s04p20", "Décor : Cleveland en hiver au crépuscule : lac gelé avec plaques de glace, rivière encaissée, ponts d'acier, tours du centre, toits enneigés, fenêtres allumées | Personnages : aucun (la ville) | Action : LeBron arrive dans l'équipe de sa région | Caméra : grue au-dessus du lac qui avance vers la ligne des tours | Lumière : ciel bleu acier rosé à l'horizon, fenêtres chaudes | Effets : neige qui tombe, fondu d'ouverture court | Son : vent d'hiver, rumeur de la ville, cloche lointaine", 3, 18, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-170, 26, VZ - 360], [-105, 48, VZ - 225], k), mel3([10, 46, VZ - 40], [30, 60, VZ + 10], k), mel(56, 50, k), 0.5, 0.46), { brume: B_HIVER, ciel: "#3D5478", vig: 0.3, tint: ["#5A7AB0", 0.06], amb: "hiver", entree: 0.25 });
  }),
  // 2. la pression
  PL("cleveland", "s04p21", "Décor : arène de Cleveland (générique, bordeaux, or et acier), parquet clair, rond central bleu nuit, gradins sombres | Personnages : LeBron seul au centre en tenue bordeaux, photographes accroupis en arc devant lui, caméras de télévision | Action : la pression est immense sur le jeune joueur | Caméra : poussée lente et basse depuis derrière les photographes jusqu'à son visage | Lumière : rampes à moitié, un projecteur de suivi sur lui | Effets : flashs d'appareils en rafale | Son : déclencheurs, flashs, murmure de la salle", 3, 34, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([1.4, 4.2, 13.5], [0.4, 2.7, 4.8], k), haut(h, mel(2.2, 2.6, k)), mel(48, 40, k), 0.5, 0.42), { brume: B_FROID, vig: 0.46, tint: ["#30406A", 0.06] });
  }),
  // 3. 29 octobre 2003 : montée de balle
  PL("cleveland", "s04p22", "Décor : parquet de l'arène pleine, gradins bordeaux, ruban doré | Personnages : LeBron qui monte la balle en dribblant, deux coéquipiers bordeaux, deux défenseurs en blanc et sarcelle | Action : il répond sur le terrain dès son premier match ; le carton 29 OCTOBRE 2003 apparaît | Caméra : travelling latéral bas qui accompagne sa course | Lumière : rampes pleines, froides | Effets : flashs dans les gradins | Son : rebonds du ballon, crissements, foule", 3, 47, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser([mel(-13, -2.5, k), mel(5.6, 5.0, k), 13.5], haut(h, 1.6), mel(46, 44, k), 0.5, 0.46));
  }),
  // 4. 25 points : percée et dunk
  PL("cleveland", "s04p23", "Décor : raquette bordeaux et panier est, tableau octogonal au loin | Personnages : LeBron qui perce et smashe, défenseur en blanc qui saute trop tard | Action : il marque 25 points ; le carton 25 PTS s'affiche | Caméra : contre-plongée sous le panier qui suit la percée puis le dunk | Lumière : rampes pleines, ruban or qui pulse au dunk | Effets : petite secousse au dunk, flashs | Son : course, dunk, arceau, clameur", 3, 55, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const h = H(c);
    const d25 = E0.cle_25 - 0.85;
    const kd = lisse(entre(c.T, d25 - 0.9, d25 + 0.3));
    const p = plus(mel3([13.5, 1.0, 6.8], [14.8, 0.9, 5.0], k), choc(c, d25 + 0.55, 0.12));
    const kr = lisse(entre(c.T, d25 + 0.95, d25 + 1.7));
    return E(c, viser(p, mel3(mel3(haut(h, 2.4), [17.6, 4.6, 0], kd), [15.4, 2.7, -0.4], kr), mel(54, 60, kd), 0.5, 0.42));
  }),
  // 5. meilleur débutant
  PL("cleveland", "s04p24", "Décor : centre du parquet, socle bordeaux et or, trophée doré de meilleur débutant qui apparaît | Personnages : LeBron qui s'approche du trophée | Action : il est élu meilleur débutant de la saison ; carton ROOKIE OF THE YEAR | Caméra : orbite lente autour du socle et du joueur | Lumière : rampes à moitié, projecteur chaud sur le trophée | Effets : halo doré qui pulse | Son : carillon du trophée, applaudissements", 3, 64, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([7.5, 2.4, 6.0], [4.6, 3.3, 7.8], k), mel3([-1.6, 2.2, 0.4], [-0.9, 2.6, -0.5], k), mel(48, 44, k), 0.5, 0.44), { vig: 0.42 });
  }),
  // 6. il lève la statuette
  PL("cleveland", "s04p25", "Décor : centre du parquet, gradins debout | Personnages : LeBron qui lève le trophée de meilleur débutant, trois coéquipiers bordeaux qui l'applaudissent | Action : ce titre lui revient | Caméra : contre-plongée frontale qui glisse doucement | Lumière : rampes pleines, ruban or vif | Effets : flashs en rafale dans les gradins | Son : ovation", 3, 83, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-1.8, 1.2, 7.6], [1.6, 1.1, 6.6], k), [0, mel(2.5, 2.7, k), -0.6], mel(50, 46, k), 0.5, 0.5));
  }),
  // 7. au fil des années : contre-attaque
  PL("cleveland", "s04p26", "Décor : tout le parquet, gradins, ruban doré, tableau octogonal | Personnages : LeBron en contre-attaque, coéquipiers bordeaux de chaque côté, deux défenseurs qui reculent | Action : il devient l'un des meilleurs joueurs de la ligue : course à travers le terrain et dunk | Caméra : grand plan en grue qui descend et suit la course | Lumière : rampes pleines | Effets : flashs | Son : course, dunk, foule qui se lève", 3, 94, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-20, 17, 23], [8, 5.5, 11], k), haut(h, 1.6), mel(56, 46, k), 0.5, 0.5));
  }),
  // 8. il distribue
  PL("cleveland", "s04p27", "Décor : demi-terrain est, raquette bordeaux | Personnages : LeBron qui perce, trois défenseurs blancs qui se resserrent, un coéquipier démarqué à l'aile | Action : il marque, mais il distribue aussi : passe décisive, le coéquipier tire et marque | Caméra : panoramique qui suit le ballon du passeur au tireur puis au filet | Lumière : rampes pleines | Effets : flashs | Son : passe, filet, clameur", 3, 108, (c) => {
    const E0 = evD(c);
    const pS = E0.cle_distribue - 0.25;
    const h = H(c);
    const c1 = pos(c, "cleveland.c1");
    const k = lisse(c.p);
    const kb = lisse(entre(c.T, pS - 0.1, pS + 0.7));
    const kf = lisse(entre(c.T, pS + 0.8, pS + 1.6));
    const cible = mel3(mel3(haut(h, 2.2), haut(c1, 2.4), kb), [18.0, 4.6, 0], kf);
    return E(c, viser(mel3([3.5, 3.2, 12.5], [9.5, 3.4, 13.5], k), cible, mel(54, 50, k), 0.5, 0.44));
  }),
  // 9. il prend des rebonds
  PL("cleveland", "s04p28", "Décor : sous le panier est, arceau et planche | Personnages : LeBron qui s'élève et capte le rebond, un défenseur blanc contre lui | Action : il prend des rebonds | Caméra : contre-plongée très basse, légère montée | Lumière : rampes pleines en contre-jour | Effets : petite secousse à la réception | Son : rebond sur l'arceau, saut, réception", 3, 119, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const p = plus(mel3([11.0, 0.8, -4.6], [11.3, 1.1, -4.3], k), choc(c, E0.cle_rebond + 0.45, 0.08));
    return E(c, viser(p, [15.6, mel(3.6, 4.2, k), -0.6], 56, 0.5, 0.4));
  }),
  // 10. il défend : contre
  PL("cleveland", "s04p29", "Décor : demi-terrain ouest | Personnages : un adversaire en blanc qui dribble, LeBron en position défensive qui saute et contre | Action : il défend ; le ballon part dans le décor | Caméra : de profil, au ras du parquet, petite poussée | Lumière : rampes pleines | Effets : secousse au contre | Son : contre sec, crissement, clameur", 3, 122, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const p = plus(mel3([-12.6, 1.5, -8.0], [-12.6, 1.6, -7.0], k), choc(c, E0.cle_defend + 0.45, 0.1));
    return E(c, viser(p, [-12.4, 3.0, 1], 56, 0.5, 0.5));
  }),
  // 11. il organise
  PL("cleveland", "s04p30", "Décor : demi-terrain ouest, gradins | Personnages : LeBron qui montre les placements, trois coéquipiers bordeaux qui se replacent | Action : il organise le jeu de toute l'équipe | Caméra : grue qui monte devant lui et découvre l'équipe | Lumière : rampes pleines | Effets : poussière lumineuse | Son : appels, pas sur le parquet", 3, 124, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser(mel3([-15.0, 2.0, 6.4], [-16.5, 6.5, 9.5], k), mel3(haut(h, 2.4), [-7, 1.5, 1.5], k), mel(50, 56, k), 0.5, 0.44));
  }),
  // 12. 2007 : l'équipe entre sur le parquet
  PL("cleveland", "s04p31", "Décor : parquet sous les rampes, foule debout, ruban or vif, tableau qui affiche 2007 | Personnages : LeBron qui mène ses coéquipiers bordeaux sur le parquet ; en face, les adversaires en noir et argent, bras croisés | Action : en 2007, il emmène son équipe en finale ; carton 2007 — FINALES NBA | Caméra : travelling arrière, bas, devant LeBron qui avance | Lumière : rampes pleines, chaudes | Effets : flashs en rafale | Son : foule qui gronde, pas, battements", 3, 127, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser([h[0] + mel(6.8, 5.2, k), 1.7, h[2] - mel(3.2, 2.6, k)], haut(h, 2.3), 50, 0.42, 0.42), { tint: ["#C88A30", 0.05] });
  }),
  // 13. la première de l'histoire de la franchise
  PL("cleveland", "s04p32", "Décor : l'arène entière vue de l'anneau supérieur : gradins pleins et debout, rampes, charpente d'acier, tableau octogonal | Personnages : les deux équipes alignées sur le parquet | Action : une première dans l'histoire de la franchise | Caméra : plan très large depuis le haut des gradins, lent glissement latéral | Lumière : rampes pleines | Effets : flashs dans tout l'anneau | Son : ovation énorme", 3, 135, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-33, 17.5, 25], [-24, 18.5, 30], k), [0, 3.5, 0], 60, 0.5, 0.5));
  }),
  // 14. Detroit : encerclé
  PL("cleveland", "s04p33", "Décor : rond central vu du dessus | Personnages : LeBron qui dribble, encerclé par quatre défenseurs en bleu et rouge | Action : pendant les playoffs, contre Detroit, toute la défense se resserre sur lui | Caméra : plongée verticale qui tourne lentement et descend | Lumière : rampes, ombres courtes | Effets : vignette | Son : rebonds, foule tendue", 3, 144, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(2.4, 1.8, k), mel(0.3, 1.5, k), mel(10.5, 8, k)), [0, 0.8, 0], 50, 0.5, 0.45), { vig: 0.44 });
  }),
  // 15. 48 points : le dunk
  PL("cleveland", "s04p34", "Décor : parquet vers le panier est, raquette bordeaux | Personnages : LeBron qui s'échappe et smashe, défenseurs bleu et rouge distancés | Action : il marque 48 points dans un match ; carton 48 PTS | Caméra : travelling latéral rapide qui suit la percée puis se resserre sur le cercle | Lumière : rampes pleines, ruban or qui pulse | Effets : secousse au dunk, flashs | Son : course, dunk, arceau, clameur", 3, 150, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const h = H(c);
    const d48 = E0.cle_48plan + 1.3;
    const kd = lisse(entre(c.T, d48 - 0.6, d48 + 0.4));
    const kr = lisse(entre(c.T, d48 + 0.9, d48 + 1.6));
    const p = plus([mel(2, 11.0, lisse(entre(c.T, E0.cle_48plan, d48 + 0.3))), mel(2.6, 2.4, k), mel(8.8, 8.6, k)], choc(c, d48 + 0.55, 0.12));
    return E(c, viser(p, mel3(mel3(haut(h, 2.2), [17.8, 4.4, 0], kd), [15.6, 2.8, 0.2], kr), mel(52, 48, k), 0.5, 0.44));
  }),
  // 16. les 25 derniers points : tir en reculant
  PL("cleveland", "s04p35", "Décor : aile est, ligne à trois points | Personnages : LeBron qui tire en reculant, défenseur bleu et rouge qui saute trop tard, deux coéquipiers bordeaux qui exultent | Action : dont les 25 derniers points de son équipe | Caméra : orbite autour du tireur | Lumière : projecteurs pleins | Effets : flashs | Son : filet, buzzer, explosion de la foule", 3, 158, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([5.6, 2.2, -12.8], [9.8, 2.6, -13.2], k), [mel(8.6, 10, k), 2.6, mel(-6.2, -4.8, k)], 50, 0.5, 0.44));
  }),
  // 17. la finale : contré
  PL("cleveland", "s04p36", "Décor : parquet, ambiance plus froide | Personnages : LeBron qui perce, un adversaire en noir et argent qui le contre, coéquipiers loin | Action : en finale, l'adversaire est plus fort : le tir est contré | Caméra : travelling latéral qui accompagne la percée puis s'arrête au contre | Lumière : rampes à 85 %, dominante bleue | Effets : secousse au contre | Son : contre sourd, rumeur qui retombe", 3, 166, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const h = H(c);
    const c0 = E0.cle_finale + 1.6;
    const kx = lisse(entre(c.T, E0.cle_finale, c0 + 0.2));
    const p = plus([mel(-4.5, 8.2, kx), 2.3, 9.0], choc(c, c0 + 0.45, 0.1));
    return E(c, viser(p, mel3(haut(h, 2.3), [12.5, 3.2, 0.6], lisse(entre(c.T, c0 - 0.4, c0 + 0.4))), mel(52, 46, k), 0.5, 0.44), { brume: B_FROID, tint: ["#3A5A9A", 0.1], vig: 0.42 });
  }),
  // 18. 0 – 4
  PL("cleveland", "s04p37", "Décor : parquet sous une lumière froide | Personnages : les adversaires en noir et argent qui fêtent leur victoire, LeBron tête basse au premier plan | Action : ils remportent la série quatre victoires à zéro ; pastilles 0 – 1, 0 – 2, 0 – 3, 0 – 4 | Caméra : poussée lente qui s'élève au-dessus de LeBron vers les vainqueurs | Lumière : bleue, froide | Effets : vignette lourde | Son : pastilles qui tombent une à une, joie lointaine", 3, 176, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-6.5, 2.0, 6.5], [-7.5, 6.5, 10.5], k), mel3([-0.5, 2.2, 0.6], [6, 1.6, -0.5], k), 50, 0.5, 0.48), { brume: B_FROID, tint: ["#3A5A9A", 0.12], vig: 0.48 });
  }),
  // 19. défaite : l'arène se vide
  PL("cleveland", "s04p38", "Décor : arène qui se vide, sièges bordeaux vides, rampes qui baissent | Personnages : LeBron seul au centre qui lève les yeux | Action : cette défaite ne met pas fin à son ascension | Caméra : départ face à lui puis montée lente vers la charpente d'acier | Lumière : froide, un projecteur sur lui | Effets : poussière dans les faisceaux | Son : salle vide, nappe grave", 3, 184, (c) => {
    const k = lisse(c.p);
    const ku = lisse(entre(c.p, 0.25, 1));
    return E(c, viser(mel3([0.6, 1.5, 6.5], [0.2, 9.0, 12], k), mel3([0, 2.6, 0], [0, 17, -34], ku), mel(46, 58, k), 0.5, 0.46), { brume: B_FROID, tint: ["#3A5A9A", 0.08], vig: 0.5 });
  }),
  // 20. 2009 et 2010 : meilleur joueur
  PL("cleveland", "s04p39", "Décor : centre du parquet dans la pénombre, deux socles avec plaques 2009 et 2010 | Personnages : LeBron fier entre les deux socles | Action : il est élu meilleur joueur de la saison en 2009 puis en 2010 : chaque trophée s'allume à son tour | Caméra : travelling latéral lent devant lui | Lumière : deux projecteurs chauds qui s'allument | Effets : halos dorés, scintillement | Son : deux coups de lumière, carillons, applaudissements", 3, 193, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-5.5, 5.5, k), mel(2.6, 2.9, k), 9.5], [mel(-1, 1, k), 2.5, -0.4], 48, 0.5, 0.44), { brume: B_SOMBRE, vig: 0.5, tint: ["#C89A40", 0.05] });
  }),
  // 21. le titre lui échappe
  PL("cleveland", "s04p40", "Décor : socle vide dans la pénombre, au-dessus la silhouette transparente d'une coupe | Personnages : LeBron de dos qui regarde le socle | Action : pourtant, le titre lui échappe : la coupe fantôme s'efface | Caméra : par-dessus son épaule, poussée lente vers le socle | Lumière : un seul projecteur sur le socle | Effets : coupe translucide qui disparaît | Son : nappe grave, souffle", 3, 207, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3.4, 5.0, 10.8], [2.7, 4.6, 9.6], k), [0, mel(2.7, 2.5, k), -2.2], mel(42, 38, k), 0.6, 0.42), { brume: B_SOMBRE, vig: 0.56, tint: ["#2A3A6A", 0.08] });
  }),
  // 22. les rampes s'éteignent
  PL("cleveland", "s04p41", "Décor : arène entière, rampes de lumière au plafond | Personnages : LeBron tête basse, minuscule au centre | Action : une question demeure : les rampes s'éteignent une à une | Caméra : plan large frontal qui recule lentement | Lumière : de pleine à presque noire | Effets : halos qui meurent | Son : lampes qui claquent une à une", 3, 217, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0, 14, 23.5], [0, 15.5, 27], k), [0, 9, -8], 62, 0.5, 0.5), { brume: B_SOMBRE, vig: 0.52 });
  }),
  // 23. dehors : l'arène s'éteint, la caméra file vers le sud
  PL("cleveland", "s04p42", "Décor : extérieur de nuit, hiver : façade vitrée de l'arène avec bandeaux or et bordeaux, place enneigée, route du sud bordée de lampadaires | Personnages : aucun | Action : alors, la façade s'éteint ; la caméra quitte Cleveland vers le sud | Caméra : face à la façade, puis glissement et longue fuite au-dessus de la route du sud | Lumière : nuit bleue, lampadaires | Effets : neige, fondu au noir | Son : vent, lampes qui s'éteignent, nappe", 3, 221, (c) => {
    // progression calée sur le récit (fin de la scène), pas sur la durée du plan
    const E0 = evD(c);
    const pp = clamp((c.T - E0.cle_sud) / (E0.cle_fin3 - E0.cle_sud));
    const k1 = lisse(entre(pp, 0, 0.45));
    const k2 = lisse(entre(pp, 0.35, 1));
    const p = mel3(mel3([92, 9, VZ + 18], [138, 15, VZ + 34], k1), [150, 24, VZ + 170], k2);
    const cible = mel3([90, 13, VZ + 85], [150, 4, VZ + 520], k2);
    return E(c, viser(p, cible, mel(56, 50, k2), 0.5, 0.46), { brume: B_NUIT, ciel: "#0A1226", vig: 0.44, noir: clamp((c.T - (E0.cle_fin3 - 0.9)) / 0.9), tint: ["#2A3A6A", 0.06] });
  }),

  // =================================================================================== SCÈNE 5 (indice) : mots 0 → 44 (332,6 → 349,4 s)
  // 24. 2014 : retour par le pont
  PL("cleveland", "s06p20", "Décor : Cleveland en été, soir doré : rivière, pont à treillis d'acier rouillé, tours du centre au fond, arbres verts | Personnages : LeBron en tenue bordeaux qui traverse le pont à pied vers la ville | Action : 2014, il revient à Cleveland ; carton 2014 — CLEVELAND | Caméra : grue qui descend sur la rivière puis se place derrière lui, la ville devant | Lumière : soleil bas orangé, fenêtres qui s'allument | Effets : fondu d'entrée | Son : ville d'été, vent léger, pas sur l'acier", 5, 0, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const zP = PONT_TREILLIS_Z + 3.2;
    const p = mel3([RIV_X0 - 40, 26, VZ - 60], [h[0] - 7.5, 3.0, zP + 2.2], k);
    const cible = mel3([-40, 14, VZ - 10], [h[0] + 14, 3.6, zP - 0.6], k);
    return E(c, viser(p, cible, mel(54, 46, k), 0.5, 0.46), { brume: B_SOIR, ciel: "#7A6EA8", vig: 0.3, tint: ["#F0A060", 0.05], amb: "ete", entree: 0.35 });
  }),
  // 25. la ville l'accueille
  PL("cleveland", "s06p21", "Décor : place de l'arène pleine de monde, façade vitrée de l'arène, tours autour | Personnages : LeBron qui remonte l'allée centrale, la foule qui lève les bras de chaque côté | Action : la ville l'accueille ; l'arène se rallume | Caméra : derrière lui, puis grue qui monte pour révéler la place et la ville | Lumière : soir, bandeaux or de l'arène qui se rallument | Effets : flashs de téléphones | Son : foule qui acclame, bandeaux qui s'allument", 5, 14, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    const p = mel3([PORTE_X + 1.2, 2.8, h[2] - 8], [PORTE_X - 10, 34, VZ + 6], k);
    const cible = mel3(haut(h, 2.4), [PORTE_X, 10, VZ + 85], lisse(entre(c.p, 0.15, 0.8)));
    return E(c, viser(p, cible, mel(52, 56, k), 0.5, 0.44), { brume: B_SOIR, ciel: "#7A6EA8", vig: 0.32, tint: ["#F0A060", 0.05], amb: "ete" });
  }),
  // 26. finale 2015
  PL("cleveland", "s06p22", "Décor : l'arène pleine, ruban or, tableau qui affiche 2015 | Personnages : LeBron qui perce et tire, défenseurs en bleu et or | Action : en 2015, il atteint la finale ; carton 2015 — FINALES NBA | Caméra : travelling latéral qui suit la percée | Lumière : rampes pleines | Effets : flashs | Son : foule, rebonds, filet", 5, 29, (c) => {
    const k = lisse(c.p);
    const h = H(c);
    return E(c, viser([mel(-6, 8, k), 2.6, 9.5], haut(h, 2.0), mel(52, 48, k), 0.5, 0.46));
  }),
  // 27. défaite 2015
  PL("cleveland", "s06p23", "Décor : parquet sous une lumière froide | Personnages : les adversaires en bleu et or qui fêtent, LeBron les mains sur les genoux | Action : mais il perd la finale | Caméra : orbite lente autour de lui, les vainqueurs en arrière-plan | Lumière : froide, bleue | Effets : vignette | Son : joie adverse lointaine, nappe grave", 5, 37, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0.2, 2.0, 9.0], [3.6, 2.6, 8.2], k), [mel(1.8, 3.2, k), 1.9, 0.6], 52, 0.5, 0.44), { brume: B_FROID, tint: ["#3A5A9A", 0.12], vig: 0.46 });
  }),

  // =================================================================================== SCÈNE 5 (indice) : mots 150 → 194 (387,4 → 404,9 s)
  // 28. 52 ans
  PL("cleveland", "s06p60", "Décor : Cleveland en plein jour d'été, ciel bleu, lac scintillant, tours, ponts d'acier, rues pleines | Personnages : la ville | Action : la ville attendait un titre depuis 52 ans ; carton 52 ANS | Caméra : grue qui s'élève au-dessus du lac vers les tours | Lumière : soleil doré | Effets : confettis au loin | Son : foule immense au loin, klaxons", 5, 150, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-150, 18, VZ - 300], [-95, 52, VZ - 200], k), [30, mel(40, 56, k), VZ + 20], mel(54, 50, k), 0.5, 0.48), { brume: B_JOUR, ciel: "#6A9ADA", vig: 0.26, tint: ["#F2C450", 0.05], amb: "ete" });
  }),
  // 29. la rue pleine, le bus arrive
  PL("cleveland", "s06p61", "Décor : avenue bordée d'arbres, foule compacte des deux côtés, confettis bordeaux, or et blancs | Personnages : la foule qui lève les bras, le bus à toit ouvert (bordeaux, sans inscription) avec LeBron et ses coéquipiers | Action : la ville entière est dans la rue | Caméra : au milieu de l'avenue, face au bus qui approche, légère montée | Lumière : soleil doré | Effets : pluie de confettis | Son : foule, confettis, klaxon du bus", 5, 161, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const bx = busX(E0, c.T);
    return E(c, viser([bx + mel(30, 22, k), mel(5.5, 7.5, k), RUE_Z + 2.5], [bx + 1, 6.4, BUS_Z], mel(50, 48, k), 0.5, 0.44), { brume: B_JOUR, ciel: "#6A9ADA", vig: 0.26, amb: "ete" });
  }),
  // 30. le trophée à bout de bras
  PL("cleveland", "s06p62", "Décor : avenue, foule et confettis | Personnages : LeBron debout sur le pont du bus, le trophée doré à bout de bras, coéquipiers qui célèbrent | Action : LeBron soulève le trophée devant la foule | Caméra : de côté, à hauteur du pont du bus, qui avance avec lui | Lumière : soleil doré, reflets sur le trophée | Effets : confettis | Son : clameur, confettis", 5, 170, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const bx = busX(E0, c.T);
    return E(c, viser([bx + mel(-2, 4, k), 6.2, BUS_Z + 12.5], [bx + 2.2, BUS_PONT_Y + 3.0, BUS_Z], mel(46, 42, k), 0.5, 0.42), { brume: B_JOUR, ciel: "#6A9ADA", vig: 0.26, amb: "ete" });
  }),
  // 31. contre-plongée
  PL("cleveland", "s06p63", "Décor : ciel bleu au-dessus de l'avenue | Personnages : LeBron et le trophée levé, vus d'en bas | Action : il a tenu sa promesse | Caméra : contre-plongée qui tourne lentement autour de lui | Lumière : soleil derrière le trophée | Effets : confettis, halo | Son : clameur qui enfle", 5, 177, (c) => {
    const E0 = evD(c);
    const k = lisse(c.p);
    const bx = busX(E0, c.T) + 2.4;
    return E(c, viser(orbite([bx, 0, BUS_Z], mel(6.5, 5.8, k), mel(-0.35, 0.35, k), mel(3.0, 3.6, k)), [bx, BUS_PONT_Y + 2.7, BUS_Z], 50, 0.5, 0.42), { brume: B_JOUR, ciel: "#6A9ADA", vig: 0.24, amb: "ete" });
  }),
  // 32. le trophée s'élève et devient lumière
  PL("cleveland", "s06p64", "Décor : avenue en fête, ciel bleu | Personnages : LeBron les bras levés, le trophée qui quitte ses mains et s'élève | Action : 2016, retour à la maison : carton 2016 — RETOUR À LA MAISON ; le trophée monte et devient lumière | Caméra : accompagne la montée du trophée en se relevant | Lumière : blanc chaud qui envahit tout | Effets : halo croissant, rayons, fondu au blanc chaud | Son : montée lumineuse, cloches, foule", 5, 186, (c) => {
    const E0 = evD(c);
    const k = lisse(clamp((c.T - E0.cle_maison) / (E0.cle_fin - E0.cle_maison)));
    const bx0 = busX(E0, E0.cle_envol) + 2.4;
    const u = Math.max(0, c.T - E0.cle_envol);
    const yT = BUS_PONT_Y + 3.5 + 2.4 * Math.pow(u, 1.45);
    const tr: V3 = [bx0 + 0.25 * u, yT, BUS_Z];
    const bx = busX(E0, c.T) + 2.4;
    const p: V3 = [mel(bx - 3, bx0 + 2, k), mel(4.5, 9, k), BUS_Z + mel(12.5, 8.5, k)];
    const cible = mel3([bx, BUS_PONT_Y + 3.0, BUS_Z], tr, lisse(entre(c.T, E0.cle_envol, E0.cle_envol + 1.2)));
    const fl = clamp((c.T - (E0.cle_fin - 1.4)) / 1.3);
    return E(c, viser(p, cible, mel(50, 58, k), 0.5, 0.5), { brume: B_JOUR, ciel: "#6A9ADA", vig: 0.2, amb: "ete", flash: ["#FFF1D6", fl * fl] });
  }),
];
