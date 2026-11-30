/**
 * « Prénom vivant » — mise en scène plan par plan (récit : histoires/recits/prenom-vivant.json). Chaque plan démarre sur un mot
 * [scène, mot] (scène 1 = indice 0). Deux lieux : la rue de Léo et la place (ville menthe, crème et or, soleil bas) et la chambre de Léo.
 * Les trois images-clés ont leur plan : les trois lettres dorées qui tremblent et brillent sur la plaque (« L, É, O »), les lettres qui
 * se décollent et s'assemblent en homme doré (« a pris forme humaine »), Léo translucide, sans prénom, mains vides, devant l'homme-lettres
 * sous la pluie d'or. Le rythme s'accélère vers le twist ; le noir final se pilote avec `D(c).finNarration`.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, freine, lisse, mel, mel3, melCam, orb, pos, rel, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { versMonde } from "../../geo";
import { amb } from "./lumiere";
import { ECH_HOMME, H_ESTRADE, H_NAIT, L_CHAMBRE, L_PLACE, L_RUE, ryHomme } from "./histoire";
import { ESTRADE_H, IN, INT, LEO, PLACE, PLAQUE, locLeo } from "./monde";

type Ctx = Parameters<Parameters<typeof P>[4]>[0];
type Etat = EtatConte & { hud?: number };

/** État de plan : brouillard et ciel viennent de la lumière du moment. */
const S = (c: Ctx, cam: Cam, o: { near?: number; far?: number; vignette?: number; hud?: number; fx?: EtatConte["fx"] } = {}): Etat => {
  const a = amb(c.T);
  return { cam, brouillard: [a.fog, o.near ?? 60, o.far ?? 300], ciel: a.ciel, fx: o.fx ?? { vignette: o.vignette ?? 0.3 }, hud: o.hud };
};
const flash = (T: number, t0: number, amp = 0.6, av = 0.05, ap = 0.4) => amp * entre(T, t0 - av, t0 + 0.03) * (1 - entre(T, t0 + 0.08, t0 + ap));
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Point dans le repère de l'homme-lettres (échelle 1,6, lacet réel : il se retourne à « Il s'est retourné »). */
function relH(c: Ctx, v: V3): V3 {
  const ev = D(c).ev;
  const a = D(c).acteur("homme", c.T);
  if (!a) return v;
  const ry = ryHomme(c.T, ev, a.ry);
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(ry) + v[2] * Math.sin(ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(ry) + v[2] * Math.cos(ry)) * e];
}
const plaque = (dx = 0, dy = 0, dz = 0.33): V3 => locLeo([dx, PLAQUE.y + dy, dz]);
const lettre = (i: number): V3 => locLeo([[-PLAQUE.dx, 0, PLAQUE.dx][i], PLAQUE.y, 0.33]);

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, chaque fois que quelqu'un prononce ton prénom, tu gagnes un dollar. Moi, je m'appelle Léo, et j'ai fait de mon prénom une machine à billets. »
  P("s01p1", t("rue ensoleillée aux maisons menthe et toits ocre, fanions, soleil bas", "un crieur payé (casquette jaune, veste turquoise) en gros plan", "il crie « LÉO ! » bouche grande ouverte : une pièce d'or jaillit de sa bouche et file vers Léo ; le compteur passe de 0 à 1 $", "gros plan de profil trois quarts, légère poussée avant", "soleil bas doré, ombres longues et dures", "bulle « LÉO ! », pièce d'or en vol, compteur en haut", "cri bref, tintement de pièce, « ding » du compteur"), 0, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "c1", [mel(2.9, 2.4, k), 2.8, mel(2.0, 1.5, k)]), rel(c, "c1", [0, 2.5, 0.5]), 40, 0.5, 0.4), { vignette: 0.35 });
  }),
  P("s01p2", t("rue ensoleillée, crieurs au fond", "Léo de dos (veste corail, cheveux châtains en pointe) au premier plan, deux crieurs en face", "les crieurs hurlent « LÉO ! » ; les pièces filent vers Léo ; « + 1 $ » au-dessus de sa tête", "plan par-dessus l'épaule, caméra qui avance un peu", "soleil bas, ombres longues", "pièces d'or en arc, bulles « LÉO ! », « + 1 $ »", "cris, tintements, dings"), 0, 3, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [mel(2.0, 1.6, k), mel(3.8, 3.5, k), mel(-6.4, -5.2, k)]), pos(c, "c3").map((v, i) => (i === 1 ? 2.4 : v)) as V3, 54, 0.5, 0.45));
  }),
  P("s01p3", t("rue ensoleillée : maisons menthe, fanions", "trois crieurs et Léo", "les crieurs lancent leurs « LÉO ! » ; des pièces d'or traversent la rue", "plan large depuis le trottoir, léger travelling", "soleil bas, longues ombres obliques sur la chaussée", "pièces d'or, bulles", "cris, tintements"), 0, 7, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([5.6, 3.3, 34.2], [4.6, 3.1, 31.8], k), [-0.5, 2.5, 27.6], 52, 0.5, 0.44));
  }),
  P("s01p4", t("rue ensoleillée, crieurs flous au fond", "Léo en gros plan (veste corail, badge « LÉO »)", "il reçoit un dollar : surpris puis grand sourire ; « + 1 $ » doré au-dessus de lui", "gros plan de visage de face, léger recul", "soleil bas, ombre dure du nez", "« + 1 $ » doré, pièces au premier plan, compteur", "tintement, ding du compteur"), 0, 10, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [mel(0.3, 0.6, k), mel(2.8, 2.9, k), mel(3.2, 3.8, k)]), rel(c, "leo", [0, 2.4, 0]), mel(36, 40, k), 0.5, 0.38), { vignette: 0.35 });
  }),
  P("s01p5", t("rue ensoleillée, maisons menthe", "Léo en plan taille, badge « LÉO » épinglé sur sa veste corail", "il se présente fièrement : « Moi, je m'appelle Léo » (main sur la poitrine)", "orbite lente autour de lui, plan moyen", "soleil bas, contre-jour doré sur les cheveux", "pièces qui tombent, compteur", "ambiance de rue, tintements"), 0, 14, (c) => {
    const k = lisse(c.p);
    const p = pos(c, "leo");
    return S(c, orb([p[0], 2.0, p[2]], [4.4, 4.0], [Math.PI - 0.35, Math.PI + 0.4], [2.8, 2.6], k, 46, 0.4));
  }),
  P("s01p6", t("rue ensoleillée, ciel doré", "Léo vu de très bas, bras en V", "il rayonne : son prénom est devenu une machine à billets", "contre-plongée, poussée vers lui", "soleil de face, éclat doré", "pièces d'or qui pleuvent, flare", "tintements en cascade"), 0, 18, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [0.5, mel(0.9, 1.4, k), mel(5.2, 4.4, k)]), rel(c, "leo", [0, 2.5, 0]), mel(58, 52, k), 0.5, 0.36), { vignette: 0.35 });
  }),
  P("s01p7", t("grande rue vue d'en haut : maisons menthe, fanions, place au bout", "Léo et ses crieurs, la foule de la place au loin", "les pièces d'or filent des crieurs vers Léo, la rue bruisse", "grue ascendante au-dessus de la rue", "soleil bas, longues ombres des maisons", "pièces d'or, compteur", "ambiance de rue, tintements"), 0, 25, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([3.0, 2.6, 41.5], [6.5, 15.5, 47.0], k), mel3([0, 2.8, 12], [0, 1.5, -2], k), mel(54, 62, k), 0.5, 0.42), { far: 380 });
  }),

  // ======================= SCÈNE 2 — « J'ai payé des gens pour crier « Léo ! » du matin au soir. Mille dollars, dix mille, un million. Les billets sortaient de mes poches comme des confettis. »
  P("s02p1", t("rue ensoleillée", "Léo (veste corail) et un crieur (veste violette, lunettes) face à lui", "Léo tend un billet vert au crieur, qui sourit", "plan moyen de côté, léger travelling", "soleil bas", "billet vert lisible", "froissement de billet, ding"), 1, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-9.6, 3.2, 34.8], [-9.0, 3.0, 33.4], k), [-0.1, 2.4, 29.8], mel(46, 42, k), 0.5, 0.4));
  }),
  P("s02p2", t("rue ensoleillée, façades menthe", "huit crieurs payés aux bouches grandes ouvertes", "ils crient « LÉO ! » à tour de rôle ; des pièces d'or filent vers Léo", "travelling latéral rapide le long de la rangée", "soleil bas", "bulles « LÉO ! », pluie de pièces d'or", "cris en rafale, tintements"), 1, 5, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-10.0, 5.7, 33.5], [-10.0, 5.5, 17.5], k), mel3([0.5, 2.6, 27.0], [0.5, 2.6, 12.0], k), 54, 0.5, 0.44));
  }),
  P("s02p3", t("rue qui vire à l'orangé : le jour file", "les crieurs et Léo au centre", "du matin au soir : le ciel passe du jaune à l'orange, les cris ne s'arrêtent pas", "orbite plongeante rapide au-dessus du groupe", "lumière orangée qui s'intensifie", "teinte orange, pièces d'or, compteur qui grimpe", "cris, tintements"), 1, 10, (c) => {
    const k = lisse(c.p);
    return S(c, orb([0.2, 2.0, 24], [9.0, 9.0], [Math.PI * 0.3, Math.PI * 0.95], [8.4, 9.6], k, 62, 0.44), { fx: { vignette: 0.35, teinte: ["#FF8A30", 0.3 * lisse(k)] } });
  }),
  P("s02p4", t("chambre de Léo : plancher en bois, fenêtre dorée, coffre ouvert", "Léo (veste corail) souriant devant son coffre", "mille dollars : les premières liasses de billets tombent dans le coffre", "plan moyen de face, léger recul", "lumière dorée de la fenêtre, rais de poussière", "liasses vertes, pièces d'or, compteur « 1 000 $ »", "froissement de billets, tintements"), 1, 14, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3(IN([0.6, 3.4, 5.6]), IN([-0.2, 3.3, 6.6]), k), mel3(IN([3.0, 2.5, -0.8]), IN([2.6, 2.5, -1.0]), k), 46, 0.5, 0.42), { near: 40, far: 260 });
  }),
  P("s02p5", t("chambre de Léo, coffre et monticule de billets", "Léo ravi", "dix mille : le tas de billets grossit, des liasses pleuvent du plafond", "travelling latéral bas, plan large", "lumière dorée de la fenêtre", "liasses vertes qui tombent, pièces d'or, compteur « 10 000 $ »", "froissements, tintements en cascade"), 1, 16, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3(IN([-7.6, 3.6, 7.8]), IN([-4.4, 3.8, 8.0]), k), mel3(IN([1.6, 2.0, -2.0]), IN([2.4, 2.4, -2.0]), k), 62, 0.5, 0.42), { near: 40, far: 260 });
  }),
  P("s02p6", t("chambre de Léo entièrement envahie de billets verts", "Léo noyé sous les billets", "un million : la pièce déborde de liasses, flash doré", "plan large depuis le fond de la pièce, recul rapide", "lumière dorée éclatante", "flash doré, billets, pièces, compteur « 1 000 000 $ »", "cascade de billets, tintements, impact doux"), 1, 19, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return S(c, viser(mel3(IN([0.4, 4.8, 8.2]), IN([0.4, 5.6, 8.6]), k), mel3(IN([1.0, 2.4, -2.0]), IN([1.0, 3.0, -2.0]), k), mel(66, 72, k), 0.5, 0.42), { near: 40, far: 260, fx: { vignette: 0.3, flash: ["#FFE27A", flash(c.T, d.ev.million, 0.55, 0.03, 0.4)] } });
  }),
  P("s02p7", t("rue ensoleillée devenue orangée", "Léo (veste corail) en plan moyen, poches pleines", "des billets verts jaillissent de ses poches : il rit, bras en V", "plan moyen de face, contre-plongée légère", "soleil orangé bas", "billets verts qui jaillissent (particules), compteur", "froissements de billets, tintements"), 1, 20, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [mel(0.4, 0.2, k), mel(2.0, 2.4, k), mel(5.0, 4.4, k)]), rel(c, "leo", [0, 1.7, 0]), 56, 0.5, 0.44));
  }),
  P("s02p8", t("grande rue orangée envahie de billets verts", "Léo au centre, crieurs autour", "les billets volent comme des confettis et retombent sur la chaussée", "grue ascendante en orbite lente", "soleil orangé, ombres longues", "nuée de billets verts, pièces d'or", "froissements, pluie de billets"), 1, 26, (c) => {
    const k = lisse(c.p);
    const p = pos(c, "leo");
    return S(c, viser(orbitePos([p[0], 0, p[2]], mel(7.6, 9.4, k), mel(1.1, 2.0, k), mel(2.4, 8.5, k)), [p[0], 3.0, p[2]], 62, 0.5, 0.46), { far: 360 });
  }),

  // ======================= SCÈNE 3 — « Mais un matin, devant ma plaque sur la porte, j'ai vu mes trois lettres trembler. L, É, O. Elles brillaient, comme si elles avaient faim. »
  P("s03p1", t("rue au petit matin, brume dorée : la maison de Léo et sa plaque, perron de trois marches", "aucun (la rue est vide)", "silence : des billets traînent encore sur la chaussée, la plaque « LÉO » brille faiblement", "plan large en travelling depuis la rue, vers la façade", "lumière pâle et verte du matin, rais de soleil", "brume, vignette", "oiseaux lointains, nappe grave"), 2, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([6.0, 2.6, 33.0], [4.4, 2.8, 29.0], k), mel3([-11.4, 4.2, 20.5], [-11.4, 4.0, 18.6], k), 56, 0.5, 0.42), { near: 25, far: 150, vignette: 0.45, hud: 0 });
  }),
  P("s03p2", t("rue devant la maison de Léo : porte menthe, plaque en bois sombre aux lettres dorées « L É O »", "Léo de dos au premier plan (veste corail), face à sa porte", "il s'est arrêté devant sa plaque et la regarde", "plan par-dessus l'épaule, travelling lent vers la plaque", "lumière pâle, lettres dorées éclatantes", "brume, vignette", "pas, souffle, drone grave"), 2, 3, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-1.6, 3.7, 26.0], [-3.0, 3.6, 24.6], k), mel3([-9.6, 3.7, 19.6], [-10.6, 3.7, 18.6], k), 50, 0.5, 0.36), { near: 25, far: 150, vignette: 0.4, hud: 0 });
  }),
  P("s03p3", t("rue en brume, maisons menthe derrière lui", "Léo en gros plan (veste corail, badge « LÉO »)", "il lève les yeux : il a vu quelque chose (curieux puis inquiet)", "gros plan de visage de face, léger recul", "lumière pâle et froide", "vignette, brume", "souffle, battement de cœur"), 2, 9, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [mel(0.3, 0.5, k), mel(2.8, 2.7, k), mel(3.4, 3.9, k)]), rel(c, "leo", [0, 2.4, 0]), 36, 0.5, 0.38), { near: 25, far: 150, vignette: 0.5, hud: 0 });
  }),
  P("s03p4", t("plaque en bois sombre sur la porte menthe", "les trois lettres dorées L, É, O", "les lettres tremblent : elles vibrent et se mettent à briller", "plan frontal de face, zoom lent", "lettres dorées éclatantes, halo doré qui pulse", "tremblement, halo doré pulsé, vignette", "bourdonnement métallique qui monte"), 2, 14, (c) => {
    const k = lisse(c.p);
    return S(c, viser(locLeo([0, PLAQUE.y - 0.3, mel(8.2, 6.8, k)]), plaque(0, 0.05, 0.3), 46, 0.5, 0.3), { near: 25, far: 150, vignette: 0.45, hud: 0 });
  }),
  P("s03p5", t("plaque en bois sombre : le « L », le « É » puis le « O » en gros plan", "les trois lettres dorées", "chaque lettre s'allume à son tour quand son nom est prononcé : « L », « É », « O »", "travelling latéral de lettre en lettre, gros plans", "lettre éclairée en or éclatant, halo qui pulse", "halo doré, rayons, tremblement", "note métallique pour chaque lettre"), 2, 15, (c) => {
    const d = D(c).ev;
    const z = 19 - lisse(entre(c.T, d.lettreE - 0.15, d.lettreE + 0.12)) - lisse(entre(c.T, d.lettreO - 0.15, d.lettreO + 0.12));
    const k = lisse(c.p);
    return S(c, viser([locLeo([0, 0, mel(4.6, 3.6, k)])[0], PLAQUE.y + 0.15, z], [-11.3, PLAQUE.y, z], 36, 0.5, 0.34), { near: 25, far: 150, vignette: 0.5, hud: 0 });
  }),
  P("s03p6", t("perron de la maison de Léo, plaque aux trois lettres incandescentes", "les lettres dorées (Léo hors champ)", "elles brillent de plus en plus fort, des rayons dorés jaillissent", "plan large, recul lent", "rayons dorés volumétriques, brume dorée", "rayons de lumière, halo, vignette", "bourdonnement qui enfle"), 2, 18, (c) => {
    const k = lisse(c.p);
    return S(c, viser(locLeo([mel(0.6, -0.4, k), PLAQUE.y - 0.2, mel(7.2, 9.4, k)]), plaque(0, 0, 0.5), mel(46, 52, k), 0.5, 0.34), { near: 22, far: 140, vignette: 0.5, hud: 0 });
  }),
  P("s03p7", t("perron de la maison de Léo vu du bas des marches", "les lettres affamées (Léo hors champ)", "les lettres pulsent comme si elles avaient faim", "contre-plongée depuis le trottoir, poussée vers les lettres", "lettres incandescentes, ombre noire autour", "halo qui pulse, vignette forte", "battements, drone menaçant"), 2, 20, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3(locLeo([1.4, 1.5, 6.4]), locLeo([1.2, 1.7, 5.0]), k), plaque(0, 0.2, 0.4), mel(58, 50, k), 0.5, 0.36), { near: 22, far: 140, vignette: 0.6, hud: 0 });
  }),

  // ======================= SCÈNE 4 — « Le lendemain, elles se sont décollées. Mon prénom a pris forme humaine et s'est mis à marcher dans la rue : un grand type en lettres dorées, avec mon sourire. »
  P("s04p1", t("rue au matin clair, perron et plaque « LÉO »", "Léo (veste corail) de profil, qui regarde sa porte", "le lendemain : la plaque est intacte, mais les lettres vibrent encore", "plan moyen large depuis la rue", "matin clair, soleil rasant doré", "brume légère", "oiseaux, drone sourd"), 3, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-1.6, 2.6, 28.0], [-2.8, 2.8, 26.4], k), mel3([-9.6, 3.0, 20.6], [-10.2, 3.6, 19.0], k), 56, 0.5, 0.4), { near: 40, far: 200, hud: 0 });
  }),
  P("s04p2", t("plaque en bois sombre sur la porte menthe", "les trois lettres dorées qui se détachent", "elles se décollent l'une après l'autre (L, É, O) et sautent vers la rue en tournoyant", "plan frontal, léger recul", "or éclatant, étincelles", "étincelles, halo doré, flash discret", "craquement métallique doré pour chaque lettre"), 3, 2, (c) => {
    const k = lisse(c.p);
    return S(c, viser(locLeo([0.2, PLAQUE.y + 0.3, mel(9.6, 10.6, k)]), plaque(0, 0.0, 1.6), mel(48, 50, k), 0.5, 0.34), { near: 40, far: 200, vignette: 0.4, hud: 0 });
  }),
  P("s04p3", t("devant la porte de Léo : les trois lettres flottent à hauteur d'homme", "les lettres L, É, O", "elles convergent en tournoyant vers un point au-dessus du perron", "orbite rapide autour du point de rassemblement", "or éclatant, traînées d'étincelles", "traînées étincelantes, halo doré", "souffle ascendant, tintements"), 3, 6, (c) => {
    const k = lisse(c.p);
    const ctr: V3 = add(H_NAIT, [0.3, 2.6, 0]);
    return S(c, viser(orbitePos([ctr[0], 0, ctr[2]], mel(7.6, 6.0, k), mel(0.9, 1.9, k), mel(3.6, 4.2, k)), ctr, 56, 0.5, 0.4), { near: 40, far: 200, hud: 0 });
  }),
  P("s04p4", t("perron de la maison de Léo", "l'homme-lettres : un grand type en or, tête en « O » avec le sourire de Léo, « LÉ » sur la poitrine", "son corps se forme autour des lettres et il se dresse sur le palier : prénom devenu humain", "contre-plongée qui monte des bottes à la tête", "or éclatant, flash blanc doré à l'instant où il naît", "flash doré, étincelles", "accord montant, impact doré"), 3, 10, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return S(c, viser(mel3(add(H_NAIT, [4.8, 0.7, 0.5]), add(H_NAIT, [6.4, 1.3, 0.3]), k), add(H_NAIT, [0, mel(1.6, 4.4, k), 0]), mel(62, 58, k), 0.5, 0.4), { near: 40, far: 200, vignette: 0.4, hud: 0, fx: { vignette: 0.4, flash: ["#FFF1B8", flash(c.T, d.ev.humain, 0.6, 0.04, 0.4)] } });
  }),
  P("s04p5", t("marches du perron puis rue ensoleillée", "l'homme-lettres doré qui descend les marches et marche dans la rue, Léo recule au fond", "il marche d'un pas lourd, scintillant, bras balançants", "travelling devant lui, il vient vers la caméra", "soleil du matin, étincelles dorées", "scintillement, halo doré", "pas lourds métalliques, tintements"), 3, 12, (c) => {
    const k = lisse(c.p);
    const h = pos(c, "homme");
    return S(c, viser(mel3([-1.6, 3.0, 21.6], [3.0, 3.4, 14.8], k), add(h, [0, 3.2, 0]), 58, 0.5, 0.42), { near: 40, far: 220, hud: 0 });
  }),
  P("s04p6", t("rue ensoleillée en fin de matinée, maisons menthe", "l'homme-lettres doré de face, « LÉ » sur la poitrine", "il avance vers la caméra : un grand type en lettres dorées", "plan américain en contre-plongée, caméra qui recule devant lui", "soleil dans le dos, contre-jour doré", "halo doré, étincelles", "pas lourds métalliques, tintements"), 3, 21, (c) => {
    const k = lisse(c.p);
    return S(c, viser(relH(c, [0.5, mel(1.0, 1.5, k), mel(4.6, 4.0, k)]), relH(c, [0, 2.45, 0]), mel(60, 56, k), 0.5, 0.4), { near: 45, far: 240, vignette: 0.4, hud: 0 });
  }),
  P("s04p7", t("rue ensoleillée, flou doré", "visage de l'homme-lettres : un « O » doré avec le sourire de Léo peint dedans", "il sourit : c'est exactement le sourire de Léo", "gros plan de face, poussée lente puis léger orbital", "or éclatant, halo, reflets", "halo doré, étincelles", "tintement cristallin, accord"), 3, 27, (c) => {
    const k = lisse(c.p);
    return S(c, viser(relH(c, [mel(0.9, 0.2, k), 2.5, mel(3.9, 3.3, k)]), relH(c, [0, 2.55, 0]), 40, 0.5, 0.38), { near: 45, far: 240, vignette: 0.4, hud: 0 });
  }),

  // ======================= SCÈNE 5 — « Il a avancé jusqu'à la place. Tout le monde a crié « Léo ! », et il ramassait les dollars à pleines mains. Moi, je criais aussi, mais personne ne me voyait. »
  P("s05p1", t("entrée de la place : foule en couronne autour de l'estrade dorée, maisons menthe", "l'homme-lettres vu de dos, la foule en face", "il avance vers la place, la foule se tourne vers lui", "plan en travelling derrière lui, légèrement en plongée", "soleil orangé bas, ombres longues", "scintillement doré", "pas lourds, rumeur de foule"), 4, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(relH(c, [mel(1.5, 1.9, k), mel(2.9, 2.5, k), mel(-5.4, -4.8, k)]), relH(c, [0, 2.4, 6.5]), 62, 0.5, 0.42));
  }),
  P("s05p2", t("place principale : estrade dorée au centre, fontaines, mairie au fond", "la foule (cent quarante personnes) et l'homme-lettres qui s'avance", "tous les regards se tournent vers lui ; il vient vers le centre de la place", "plan large depuis l'estrade, face à l'entrée de la place", "soleil orangé bas, ombres longues", "scintillement, vignette", "rumeur de foule qui monte"), 4, 5, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([3.8, 3.4, -20.6], [2.6, 3.1, -19.6], k), mel3([0, 3.4, -4.0], [0, 3.4, -7.6], k), 50, 0.5, 0.4), { far: 340 });
  }),
  P("s05p3", t("place principale pleine de monde", "la foule entière aux bouches ouvertes, l'homme-lettres au centre", "tout le monde crie « LÉO ! » d'une seule voix ; des pièces d'or fusent des bouches vers lui", "plan large en plongée au-dessus du couloir d'entrée, léger recul vers l'estrade", "soleil orangé, étincelles dorées", "bulles « LÉO ! », fleuves de pièces d'or", "foule qui scande « Léooo ! », tintements en rafale"), 4, 6, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([0.6, 9.0, 10.5], [0.6, 7.0, 5.0], k), mel3([0, 3.6, -8.0], [0, 3.8, -10.0], k), 60, 0.5, 0.42));
  }),
  P("s05p4", t("estrade dorée de la place", "l'homme-lettres en pied, bras devant lui", "il ramasse les dollars : les pièces d'or filent des bouches de la foule vers ses mains", "plan large en contre-plongée, caméra qui monte lentement", "soleil orangé, éclats d'or", "pièces d'or, billets, halo", "tintements en cascade, foule"), 4, 17, (c) => {
    const k = lisse(c.p);
    return S(c, viser(relH(c, [mel(-1.4, -0.6, k), mel(0.45, 0.8, k), mel(4.2, 3.8, k)]), relH(c, [0, 2.6, 0.0]), 58, 0.5, 0.34));
  }),
  P("s05p5", t("estrade dorée, foule floue derrière", "l'homme-lettres vu de trois quarts, bras devant lui", "une poignée de pièces d'or et de billets s'amoncelle dans ses mains : « à pleines mains »", "vue de trois quarts à hauteur de poitrine, léger rapprochement", "or éclatant", "pièces d'or, billets verts, halo", "tintements, froissements de billets"), 4, 20, (c) => {
    const k = lisse(c.p);
    return S(c, viser(relH(c, [mel(-5.6, -4.6, k), 1.9, mel(1.4, 2.4, k)]), relH(c, [0, 1.95, 0.5]), 54, 0.5, 0.45));
  }),
  P("s05p6", t("entrée de la place, rue derrière lui", "Léo en gros plan (veste corail, badge « LÉO »), bouche ouverte", "il saute, agite les bras et crie « LÉO ! » : c'est lui, mais personne ne tourne la tête", "gros plan de face, caméra qui tremble un peu", "soleil orangé, ombre longue", "bulle « LÉO ! », début de transparence", "cris étouffés, battements"), 4, 23, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [mel(0.2, 0.8, k), mel(2.7, 2.9, k), mel(3.6, 4.2, k)]), rel(c, "leo", [0, 2.45, 0]), 40, 0.5, 0.38), { vignette: 0.45 });
  }),
  P("s05p7", t("entrée de la place", "Léo de plus en plus translucide ; des passants le traversent sans le voir", "personne ne le voit : un passant marche à travers lui, un autre le frôle", "plan bas de côté, travelling lent", "soleil orangé, lueur froide autour de Léo", "transparence progressive de Léo, vignette", "souffle étouffé, murmure, drone qui s'installe"), 4, 27, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3(add(L_PLACE, [-2.2, 2.4, -5.2]), add(L_PLACE, [-1.4, 2.2, -4.2]), k), add(L_PLACE, [0, 2.2, 0]), mel(48, 44, k), 0.5, 0.4), { vignette: 0.5 });
  }),

  // ======================= SCÈNE 6 — « Il s'est retourné : « Merci d'avoir fait de moi quelqu'un. » Je n'avais plus de prénom, plus un dollar. Et toi, que ferais-tu si ton prénom prenait ta place ? »
  P("s06p1", t("estrade dorée de la place, foule muette autour", "l'homme-lettres qui pivote", "il se retourne lentement vers Léo : silence net, plus un cri", "contre-plongée de profil, il pivote face à la rue", "crépuscule doré-bleu qui tombe, éclat doré sur lui", "silence, vignette", "silence net, souffle grave"), 5, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3(add(H_ESTRADE, [-6.8, 0.8, 0.8]), add(H_ESTRADE, [-5.6, 0.8, -1.2], ), k), add(H_ESTRADE, [0, 4.0, 0]), mel(58, 52, k), 0.5, 0.4), { vignette: 0.45 });
  }),
  P("s06p2", t("estrade dorée, soir bleuté, foule en silence", "visage de l'homme-lettres : « O » doré au sourire de Léo", "il remercie : « Merci d'avoir fait de moi quelqu'un »", "gros plan de face en légère contre-plongée, orbite très lente", "crépuscule doré-bleu, halo or", "halo doré, vignette", "silence, voix seule, nappe aiguë"), 5, 5, (c) => {
    const k = lisse(c.p);
    const head = add(H_ESTRADE, [0, 2.57 * ECH_HOMME, 0]);
    return S(c, viser(add(head, [mel(1.7, -1.1, k), mel(-1.0, -0.6, k), mel(6.4, 6.0, k)]), head, 42, 0.5, 0.28), { vignette: 0.5 });
  }),
  P("s06p3", t("entrée de la place, rue bleutée derrière lui", "Léo translucide en gros plan, plus de badge sur sa veste", "il regarde sa poitrine : plus de prénom ; sa silhouette devient transparente", "gros plan de face, très léger recul", "crépuscule bleuté, lueur froide", "transparence, vignette forte", "nappe vide, souffle"), 5, 12, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [mel(0.2, 0.0, k), mel(2.5, 2.4, k), mel(3.3, 3.9, k)]), rel(c, "leo", [0, 2.35, 0]), 36, 0.5, 0.38), { vignette: 0.6 });
  }),
  P("s06p4", t("entrée de la place, soir bleuté", "les mains vides de Léo, translucides", "plus un dollar : le compteur tombe à zéro (rouge)", "plan rapproché des mains, légère plongée", "crépuscule bleuté", "compteur rouge « 0 $ », transparence, vignette", "silence, goutte"), 5, 17, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "leo", [mel(0.9, 0.5, k), mel(2.9, 2.6, k), mel(4.2, 3.6, k)]), rel(c, "leo", [0, 1.7, 0.4]), mel(46, 42, k), 0.5, 0.4), { vignette: 0.6 });
  }),
  P("s06p5", t("place principale au crépuscule, lanternes qui s'allument", "l'homme-lettres au centre de l'estrade, la foule immobile ; Léo minuscule au fond", "pluie d'or sur l'homme-lettres ; au loin, Léo presque invisible", "travelling latéral lent à hauteur d'homme", "crépuscule doré-bleu, lanternes dorées", "pluie de pièces et de billets, halo", "pluie d'or, nappe finale"), 5, 20, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3(add(H_ESTRADE, [6.2, 2.0, 5.6]), add(H_ESTRADE, [6.8, 3.2, 1.6]), k), add(H_ESTRADE, [0, 3.3, 0]), 54, 0.5, 0.42), { vignette: 0.5, far: 340 });
  }),
  P("s06p6", t("place principale au crépuscule, estrade dorée", "l'homme-lettres vu de dos au premier plan sous une pluie d'or, Léo minuscule et translucide au fond de la rue", "il est le seul à compter désormais ; Léo n'est plus qu'une ombre pâle ; fondu au noir", "recul en grue derrière l'homme-lettres, vers Léo au fond de la rue", "crépuscule doré-bleu, lanternes dorées", "pluie d'or, vignette, fondu au noir sur la dernière parole", "nappe finale, silence, noir"), 5, 25, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return S(c, viser(mel3(add(H_ESTRADE, [3.0, 8.0, -10.0]), add(H_ESTRADE, [3.6, 12.5, -16.0]), k), mel3(add(H_ESTRADE, [0.3, 2.4, 14]), add(H_ESTRADE, [0.3, 2.0, 19.6]), k), mel(58, 60, k), 0.3, 0.4), { far: 360, fx: { vignette: 0.6, noir: NOIR(c, d) } });
  }),
];

/** Point sur un cercle autour de `centre` (x, z) à la hauteur y. */
function orbitePos(centre: V3, rayon: number, angle: number, y: number): V3 {
  return [centre[0] + Math.sin(angle) * rayon, y, centre[2] + Math.cos(angle) * rayon];
}
void freine;
void melCam;
void versMonde;
void INT;
void LEO;
void PLACE;
void ESTRADE_H;
void L_CHAMBRE;
void L_RUE;
void lettre;
