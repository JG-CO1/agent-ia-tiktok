/**
 * « Bruits phonk » — mise en scène plan par plan (récit : histoires/recits/bruits-phonk.json). Chaque plan démarre sur un mot
 * [scène, mot] (scène 1 = indice 0). Deux lieux : la rue néon (égaliseurs, enceintes, porte blanche au fond) et la chambre d'hôpital.
 * Images-clés : la ligne verte du moniteur qui suit le cowbell (s05p3, s05p4), le patient qui a le visage de Kaï (s05p5, s05p6),
 * « Son cœur repart » puis la ville qui explose en musique (s06p2, s06p3), et la main du patient qui bouge (s06p8).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, plus, pos, rel, secousse, viser, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { CHAMBRE, Z_FOND } from "./monde";
import { etatVoiture, rythmeDe, signal } from "./Decor";

type Ev = Record<string, number>;
const cr = (x: number, y: number, z: number): V3 => [CHAMBRE[0] + x, y, z];
const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((x, i) => Math.round(mel(x, pb[i], k)).toString(16).padStart(2, "0")).join("");
};
const pic = (T: number, t0: number, amp: number, av = 0.04, ap = 0.34) => amp * entre(T, t0 - av, t0 + 0.02) * (1 - entre(T, t0 + 0.06, t0 + ap));
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));

/** Éclats de couleur de la rue : la porte qui claque, le kick massif, la lumière de la porte blanche, l'explosion. */
function eclat(T: number, ev: Ev): [string, number] {
  const c: Array<[string, number]> = [
    ["#FF2BD6", pic(T, ev.hook, 0.5)],
    ["#FF2D3A", pic(T, ev.claque, 0.28)],
    ["#FFFFFF", pic(T, ev.kick, 0.42, 0.04, 0.4)],
    ["#FFFFFF", pic(T, ev.porteOuvre + 0.35, 0.3, 0.1, 0.6)],
    ["#FFFFFF", pic(T, ev.explose, 0.6, 0.05, 0.45)],
    ["#19E6FF", pic(T, ev.explose + 0.38, 0.22, 0.04, 0.3)],
  ];
  return c.reduce((m, x) => (x[1] > m[1] ? x : m), ["#000000", 0] as [string, number]);
}

/** Rue : brouillard violet (qui s'assombrit quand la ville s'éteint), vignette, éclats, tremblement au kick. */
function S(c: { T: number; data: unknown }, cam: ReturnType<typeof viser>, vignette = 0.5, o: { tremble?: number; teinte?: [string, number]; extra?: Partial<EtatConte> } = {}): EtatConte {
  const ev = (c.data as { ev: Ev }).ev;
  const R = rythmeDe(ev);
  const sg = signal(c.T, R, ev);
  const noir = T01(c.T, ev.vague0, ev.vague1) * (c.T < ev.explose - 0.02 ? 1 : 0);
  const fog: [string, number, number] = [mixHex("#1D0C3C", "#07030E", noir), mel(40, 25, noir), mel(240, 150, noir)];
  let cp = cam;
  if (o.tremble) {
    const sh = secousse(c.T, o.tremble * Math.min(1.6, sg.K));
    cp = { pos: plus(cam.pos, sh), look: plus(cam.look, sh), fov: cam.fov };
  }
  const [fc, fa] = eclat(c.T, ev);
  return { cam: cp, brouillard: fog, ciel: mixHex("#0B0620", "#030108", noir), fx: { vignette, flash: [fc, fa] as [string, number], ...(o.teinte ? { teinte: o.teinte } : {}) }, ...o.extra };
}
const T01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));

/** Chambre : brouillard blanc-bleu, vignette légère ; pulsations de couleur de la ville après l'explosion. */
function CH(c: { T: number; data: unknown }, cam: ReturnType<typeof viser>, vignette = 0.3, o: { tremble?: number; extra?: Partial<EtatConte> } = {}): EtatConte {
  const ev = (c.data as { ev: Ev }).ev;
  const R = rythmeDe(ev);
  const sg = signal(c.T, R, ev);
  let cp = cam;
  if (o.tremble) {
    const sh = secousse(c.T, o.tremble * Math.min(1.5, sg.K * (c.T >= ev.explose ? 1 : 0)));
    cp = { pos: plus(cam.pos, sh), look: plus(cam.look, sh), fov: cam.fov };
  }
  const apres = c.T >= ev.explose && c.T < ev.explose + 5;
  const flash: [string, number] = c.T >= ev.explose - 0.05 && c.T < ev.explose + 0.4 ? ["#FFFFFF", pic(c.T, ev.explose, 0.5, 0.05, 0.4)] : apres ? [Math.round(c.T * 9) % 2 ? "#FF2BD6" : "#19E6FF", 0.14 * sg.K] : ["#FFFFFF", 0];
  return { cam: cp, brouillard: ["#E3EEF0", 30, 90], ciel: "#DDE8EA", fx: { vignette, flash }, ...o.extra };
}

/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;
const tete = (c: Parameters<typeof rel>[0], id: string, h = 2.5): V3 => rel(c, id, [0, h, 0]);

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, chaque bruit se transforme en musique phonk. Un pas, une porte qui claque, un klaxon : tout devient une basse et un cowbell. »
  P("s01p1", t("rue néon de nuit, façade d'immeuble couverte d'égaliseurs, une porte d'entrée ouverte sur une lumière rose", "—", "la porte claque : une onde de choc concentrique jaillit et l'égaliseur de la façade s'embrase", "plan bas de trois quarts, poussée rapide vers la porte, tremblement au kick", "rose et cyan néon, éclat magenta à l'impact", "flash magenta, onde de choc, tremblement de caméra", "claquement qui devient un kick sourd"), 0, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-2.5, 1.6, 21.5], [1.5, 1.9, 17.5], k), mel3([10.6, 6.2, 12.4], [10.6, 4.8, 12.2], k), mel(58, 54, k), 0.5, 0.42), 0.5, { tremble: 0.35 });
  }),
  P("s01p2", t("rue néon de nuit entre deux murs d'égaliseurs éteints à demi, enceintes géantes, voisins sur les trottoirs", "Kaï (hoodie noir, écouteurs autour du cou), de dos, au milieu de la chaussée", "il observe la ville, la tête haute, puis fait un pas", "travelling avant en grue, dos de Kaï puis plongée sur la rue", "néons cyan à gauche, magenta à droite, brume violette", "brouillard violet, vignette", "ville qui gronde, premiers frémissements de basse"), 0, 3, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-2.4, 2.2, 4.8], [0.6, 4.6, 3.6], k), mel3([0.2, 2.4, -3], [0, 6, -20], k), mel(58, 62, k), 0.5, 0.44), 0.5);
  }),
  P("s01p3", t("chaussée de la rue néon", "Kaï, de face, qui avance d'un pas", "son pas résonne : un anneau de choc cyan s'étend sous sa basket", "plan bas en contre-plongée, la caméra recule devant lui", "cyan sur le sol, magenta sur la façade", "anneau d'onde de choc au sol", "pas qui devient une basse 808"), 0, 10, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([1.7, 0.8, -10.6], [1.3, 0.9, -9.6], k), rel(c, "kai", [0, mel(1.0, 1.7, k), 0]), mel(56, 50, k), 0.5, 0.44), 0.55, { tremble: 0.1 });
  }),
  P("s01p4", t("façade gauche de la rue, une porte d'immeuble ouverte sur une lumière cyan", "—", "la porte claque : un kick l'accompagne, l'onde de choc rouge et rose gonfle autour de la porte", "plan large de trois quarts depuis la chaussée, poussée lente", "cyan à l'intérieur de la porte, éclat rouge à l'impact", "flash rouge léger, onde de choc, façade qui respire", "claquement qui devient un kick"), 0, 13, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-1.0, 1.7, 13.8], [-3.4, 1.9, 12.4], k), [-10.4, 2.4, 8.2], mel(58, 50, k), 0.5, 0.42), 0.5, { tremble: 0.3 });
  }),
  P("s01p5", t("rue néon, une voiture de drift rouge arrive à toute vitesse", "—", "la voiture dérape, fumée et phares : son klaxon se transforme en cowbell et un anneau l'enveloppe", "panoramique rapide qui suit la voiture depuis le trottoir", "phares blancs, néons rose et cyan", "fumée de pneus, anneaux d'onde de choc", "klaxon qui devient un cowbell métallique"), 0, 16, (c) => {
    const car = etatVoiture(c.T);
    const k = lisse(c.p);
    return S(c, viser(mel3([6.6, 1.5, 6.8], [6.2, 1.7, -2.0], k), plus(car.p, [0, 1.1, 0]), mel(58, 52, k), 0.5, 0.44), 0.5, { tremble: 0.15 });
  }),
  P("s01p6", t("rue néon vue d'en haut : deux murs d'égaliseurs, enceintes, voitures", "Kaï minuscule au milieu de la chaussée, voisins sur les trottoirs", "tout devient musique : les façades pulsent à la basse, les colonnes de LED montent au kick", "grand plan large, la caméra s'élève et recule", "cyan, magenta et rouge sang, brume violette", "façades qui respirent, anneaux de choc, vignette", "le groove phonk tombe : kick, basse 808, cowbell"), 0, 19, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-1.0, 8.0, 12.0], [0.6, 17.0, 17.0], k), [0, mel(5, 9, k), -14], mel(70, 64, k), 0.5, 0.45), 0.45, { tremble: 0.18 });
  }),
  P("s01p7", t("enceinte géante sur le trottoir, deux haut-parleurs", "—", "le haut-parleur pompe au rythme du kick, l'anneau rose pulse et le cowbell claque", "gros plan latéral, poussée sur le cône", "magenta et cyan, halo de basse", "membrane qui gonfle, anneaux de choc", "groove phonk 140 BPM, cowbell en avant"), 0, 23, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-2.0, 2.6, 15.0], [0.6, 3.2, 14.0], k), [7.8, mel(4.4, 4.0, k), 8.0], mel(62, 56, k), 0.5, 0.45), 0.45, { tremble: 0.2 });
  }),

  // ======================= SCÈNE 2 — « Au début, c'était génial : les voisins dansaient sur les trottoirs. Quand je toussais, un kick explosait. Mais plus je faisais de bruit, plus la musique devenait lente et grave. »
  P("s02p1", t("rue néon, au milieu de la chaussée, façades en égaliseurs", "Kaï, de face, souriant, les épaules qui bougent au beat ; voisins qui dansent derrière lui", "il danse, ravi : « c'était génial »", "poussée vers son visage, léger contre-plongée", "néon cyan et magenta sur son visage", "anneaux de choc à chaque kick, brume", "groove phonk 140 BPM"), 1, 0, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "kai", 2.5);
    return S(c, viser(rel(c, "kai", [mel(1.6, 0.35, k), mel(2.2, 2.55, k), mel(5.6, 3.1, k)]), h, mel(46, 40, k), 0.5, 0.4), 0.5, { tremble: 0.1 });
  }),
  P("s02p2", t("trottoir gauche de la rue néon", "trois voisins qui dansent (vestes magenta, cyan et rouge), bras levés", "ils dansent en rythme sur le trottoir, tout le monde sourit", "travelling latéral rapide le long des danseurs", "néons cyan sur le trottoir, magenta au-dessus", "anneaux de choc, façade qui respire", "groove phonk 140 BPM"), 1, 5, (c) => {
    const k = lisse(c.p);
    const tz = k < 0.5 ? mel(14, 3, k * 2) : mel(3, -13, (k - 0.5) * 2);
    return S(c, viser([-3.0, 2.5, tz + 5.2], [-8.2, 2.7, tz], 54, 0.5, 0.46), 0.5, { tremble: 0.1 });
  }),
  P("s02p3", t("rue néon, au milieu de la chaussée", "Kaï, de face, qui tousse puis recule sous le choc", "il tousse, plié en deux : un kick massif explose et l'onde le repousse", "poussée lente puis recul brutal sur le kick, tremblement fort", "éclat blanc au kick, néons rouge et rose", "flash blanc, triple onde de choc, caméra qui tremble", "toux, puis kick massif très grave"), 1, 11, (c) => {
    const ev = D(c).ev;
    const k = lisse(c.p);
    const recul = 1.4 * Math.exp(-Math.max(0, c.T - ev.kick) * 5) * (c.T >= ev.kick ? 1 : 0);
    return S(c, viser(rel(c, "kai", [mel(0.9, 0.3, k), mel(2.4, 2.7, k), mel(5.2, 3.8, k) + recul]), tete(c, "kai", 2.4), mel(44, 38, k) + 8 * recul, 0.5, 0.4), 0.55, { tremble: 0.5 });
  }),
  P("s02p4", t("rue néon, la chaussée sous les façades en égaliseurs", "Kaï, de face, qui tape du pied et claque des mains au-dessus de la tête", "il fait du bruit : chaque tape fait trembler la rue", "orbite basse rapide autour de lui", "néons rouge sang et cyan, brume", "anneaux de choc, ralentissement du tempo", "kicks de plus en plus lents et graves"), 1, 17, (c) => {
    return S(c, orb(plus(pos(c, "kai"), [0, 1.8, 0]), [3.5, 3.1], [-3.3, -2.0], [1.4, 2.3], c.p, 52, 0.46), 0.55, { tremble: 0.2 });
  }),
  P("s02p5", t("rue néon, le mur d'égaliseurs de droite, les colonnes de LED qui retombent", "Kaï et les voisins ralentis, petits", "le tempo s'effondre : les colonnes montent lentement et les couleurs sombrent vers le violet", "plan large depuis le trottoir, léger travelling", "violet profond, magenta qui s'éteint", "brume, vignette, couleurs qui sombrent", "musique qui ralentit et devient grave"), 1, 23, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-8.2, 4.8, 8.0], [-7.0, 5.6, 2.0], k), [4, mel(7, 9, k), -16], mel(64, 58, k), 0.5, 0.44), 0.55, { teinte: ["#3A0A7A", 0.3] });
  }),
  P("s02p6", t("enceinte géante du trottoir gauche", "—", "le haut-parleur pompe très lentement, le cône gonfle comme un cœur lourd", "gros plan en poussée très lente", "violet sombre, halo magenta qui faiblit", "membrane lente, vignette forte", "basse 808 ralentie, voix du tempo qui descend à 70 BPM"), 1, 28, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-0.6, 3.4, 28.5], [-2.4, 3.6, 25.5], k), [-8.4, 4.6, 18.0], mel(60, 54, k), 0.5, 0.45), 0.6, { tremble: 0.18, teinte: ["#3A0A7A", 0.4] });
  }),

  // ======================= SCÈNE 3 — « Un matin, j'ai entendu un cowbell qui revenait toujours au même rythme : bip, bip, bip. Il n'y avait personne. C'était le battement de la ville. »
  P("s03p1", t("rue néon au petit matin, silencieuse, façades éteintes", "Kaï qui marche seul, les voisins qui s'éloignent en silence", "il marche, intrigué, la tête qui se tourne", "plan moyen depuis le trottoir, léger travelling qui l'accompagne", "violet très sombre, quelques néons", "brume, vignette", "musique coupée, silence de rue"), 2, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([7.4, 3.4, -0.8], [6.6, 3.6, -3.4], k), plus(pos(c, "kai"), [0, 2.1, 0]), mel(56, 52, k), 0.5, 0.45), 0.6);
  }),
  P("s03p2", t("rue néon quasi vide", "Kaï, de profil, qui s'est arrêté et incline la tête", "il tend l'oreille vers un cowbell lointain : bip... bip...", "plan moyen en orbite lente autour de son visage", "violet, flash de néon à chaque bip", "pulsations lumineuses, brume", "cowbell isolé qui revient toutes les 0,6 s"), 2, 4, (c) => {
    return S(c, orb(tete(c, "kai", 2.4), [3.6, 3.1], [2.6, 3.7], [2.6, 2.6], c.p, 40, 0.4), 0.6);
  }),
  P("s03p3", t("rue néon éteinte, vue vers le fond : un petit rectangle blanc brille au bout de la rue", "Kaï, de dos et de trois quarts, au premier plan à droite", "à chaque bip la porte blanche du fond pulse et un anneau blanc file vers lui", "plan par-dessus l'épaule, très légère poussée", "blanc froid au fond, façades sombres", "anneaux blancs au sol, façades qui pulsent au bip", "bip, bip, bip du cowbell"), 2, 13, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "kai", [mel(1.3, 1.0, k), mel(3.3, 3.1, k), mel(-4.2, -3.6, k)]), [0, 3.4, Z_FOND], mel(54, 48, k), 0.5, 0.46), 0.55);
  }),
  P("s03p4", t("rue néon, très gros plan sur l'oreille de Kaï", "Kaï, de profil, la main contre l'oreille, écouteurs éteints autour du cou", "il écoute le bip : personne autour de lui", "gros plan de trois quarts de face, poussée lente", "cyan résiduel sur la joue, rue vide derrière", "vignette, flou de décor", "bip du cowbell"), 2, 15, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "kai", [mel(-1.9, -1.5, k), 2.7, mel(3.2, 2.7, k)]), rel(c, "kai", [-0.1, 2.5, 0.05]), mel(40, 34, k), 0.5, 0.4), 0.6);
  }),
  P("s03p5", t("rue néon vue d'en haut, déserte", "Kaï, minuscule au milieu de la chaussée", "il n'y a personne : la rue entière est vide, seul le bip résonne", "plan large en plongée, la caméra descend lentement", "violet sombre, blanc froid de la porte au fond", "brume, vignette, anneaux blancs", "silence, bip"), 2, 16, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([-3.0, 12.0, 4.0], [-2.0, 8.5, 0.0], k), [0, 1.2, mel(-12, -19, k)], mel(66, 60, k), 0.5, 0.44), 0.6);
  }),
  P("s03p6", t("mur d'égaliseurs de la rue, colonnes de LED éteintes qui clignent au bip", "—", "« le battement de la ville » : toutes les colonnes bondissent ensemble à chaque bip", "contre-plongée qui s'élève le long de la façade", "magenta et cyan qui s'allument par à-coups", "pulsations lumineuses, vignette", "bip, bip, bip, nappe grave"), 2, 20, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([5.4, 1.4, -8.0], [3.2, 8.0, -4.0], k), [-11, mel(6, 14, k), -14], mel(70, 64, k), 0.5, 0.45), 0.55);
  }),

  // ======================= SCÈNE 4 — « J'ai suivi le son jusqu'à une porte blanche. À chaque pas, la ville s'éteignait un peu, comme si on baissait le volume. »
  P("s04p1", t("rue néon, droit devant", "Kaï, de dos, qui marche vers le fond de la rue", "il suit le bip, tête haute, à pas réguliers", "travelling arrière qui le suit", "néons résiduels, blanc au fond", "brume, vignette", "bips plus forts, pas"), 3, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "kai", [mel(-1.5, -0.8, k), mel(3.4, 3.1, k), -6.4]), rel(c, "kai", [0, 2.2, 5.0]), 56, 0.5, 0.45), 0.55);
  }),
  P("s04p2", t("rue néon, mur du fond percé d'une porte blanche lumineuse", "Kaï, de dos, qui marche vers la porte", "la porte blanche brille au bout de la rue comme un écran allumé", "plan large en plongée au-dessus de Kaï, la caméra descend lentement", "blanc éblouissant au fond, rues sombres", "halo blanc, brume", "bips, pas"), 3, 6, (c) => {
    const k = lisse(c.p);
    return S(c, viser(plus(pos(c, "kai"), [mel(4.2, 2.6, k), mel(8.0, 6.0, k), mel(6.4, 5.2, k)]), [0, 3.4, Z_FOND], mel(58, 52, k), 0.5, 0.44), 0.55);
  }),
  P("s04p3", t("trottoir de la rue néon, pavés de néon qui s'éteignent", "les baskets de Kaï, à ras du sol", "à chaque pas les lumières derrière lui s'éteignent d'un cran", "plan bas de profil qui suit ses pas, grand angle", "lumières qui meurent derrière, blanc devant", "extinction progressive des égaliseurs", "pas, volume de la musique qui baisse"), 3, 8, (c) => {
    return S(c, viser(rel(c, "kai", [-4.2, 1.1, 0.4]), rel(c, "kai", [0, 1.4, 0.7]), 62, 0.5, 0.46), 0.6);
  }),
  P("s04p4", t("rue néon qui s'éteint derrière lui", "Kaï, de face, le regard inquiet", "il se retourne : les façades s'éteignent par blocs, de plus en plus près", "plan moyen de face, il avance vers nous", "violet, façades qui s'éteignent", "extinction des colonnes, vignette", "volume qui baisse, pas"), 3, 12, (c) => {
    const k = lisse(c.p);
    return S(c, viser(rel(c, "kai", [mel(0.5, 0.2, k), 2.8, mel(4.4, 3.5, k)]), tete(c, "kai", 2.35), mel(52, 46, k), 0.5, 0.4), 0.6);
  }),
  P("s04p5", t("rue entièrement éteinte, la porte blanche au fond", "Kaï, de dos, devant la porte", "comme si on baissait le volume : plus aucune lumière, sauf la porte", "plan large qui monte lentement vers le fond", "noir violet, blanc de la porte", "faisceau blanc, brume sombre", "silence qui s'installe, dernier bip"), 3, 16, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([1.8, 2.4, -17.0], [2.4, 3.6, -19.5], k), [0, 3.3, Z_FOND], mel(58, 52, k), 0.5, 0.42), 0.6);
  }),

  // ======================= SCÈNE 5 — « Derrière la porte, une chambre blanche, un écran vert avec une ligne qui suivait le beat, et dans le lit, quelqu'un qui me ressemblait, les yeux fermés. »
  P("s05p1", t("fond de la rue : la porte blanche s'ouvre sur un flot de lumière", "Kaï, silhouette noire de dos devant la lumière", "il ouvre la porte : la lumière blanche inonde la rue", "plan fixe de trois quarts, poussée lente", "blanc éblouissant, contre-jour", "flash blanc doux, faisceaux de lumière", "grincement de porte, silence soudain"), 4, 0, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([2.2, 2.2, -21.5], [1.4, 2.4, -23.0], k), [0, 3.1, Z_FOND - 0.5], mel(56, 50, k), 0.5, 0.44), 0.3);
  }),
  P("s05p2", t("chambre d'hôpital blanche, lit au fond, moniteur, porte ouverte", "Kaï qui entre par la porte, le patient dans le lit", "il pénètre dans la chambre, silence blanc", "depuis la tête du lit : le matelas au premier plan, Kaï qui entre au fond, travelling avant lent", "lumière blanche froide des plafonniers", "brume claire, vignette légère", "silence net, goutte-à-goutte, bip du moniteur"), 4, 3, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(mel3(cr(0.35, 3.7, -6.35), cr(0.45, 3.5, -5.2), k), mel3(cr(1.6, 1.7, 5.9), cr(1.9, 1.7, 4.2), k), mel(60, 56, k), 0.5, 0.46), 0.25);
  }),
  P("s05p3", t("moniteur cardiaque, écran vert sur fond noir", "—", "la ligne verte trace un pic à chaque bip, exactement au rythme du cowbell de la ville", "plan frontal sur l'écran, poussée lente", "lueur verte de l'écran sur le mur blanc", "pics de la ligne, lueur verte pulsée", "bip du moniteur, goutte-à-goutte"), 4, 6, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(mel3(cr(-0.4, 3.5, -0.7), cr(0.1, 3.4, -1.8), k), cr(2.0, 3.25, -6.45), mel(62, 54, k), 0.5, 0.45), 0.3);
  }),
  P("s05p4", t("chambre d'hôpital, le moniteur au fond à droite", "Kaï, de dos au premier plan", "il fixe la ligne qui suit le beat de la ville : le même battement", "plan par-dessus l'épaule de Kaï sur le moniteur", "vert de l'écran contre le blanc", "pics de la ligne, lueur pulsée", "bip du moniteur = cowbell de la ville"), 4, 12, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(mel3(rel(c, "kaiCh", [-0.9, 3.2, -3.8]), rel(c, "kaiCh", [-0.6, 3.2, -3.3]), k), cr(1.9, 3.3, -6.4), mel(54, 48, k), 0.5, 0.44), 0.3);
  }),
  P("s05p5", t("chambre d'hôpital : moniteur, puis lit", "le patient, couché, bracelet au poignet, perfusion", "la caméra descend du moniteur vers le lit : le patient dort, il a le visage de Kaï", "panoramique descendant puis poussée sur le visage, vue plongeante", "blanc froid, lueur verte", "vignette légère", "bip du moniteur, goutte-à-goutte"), 4, 16, (c) => {
    const k = lisse(c.p);
    const kk = lisse(entre(c.p, 0.25, 0.95));
    return CH(c, viser(mel3(cr(1.0, 3.5, -2.0), cr(0.15, 4.5, -3.6), kk), mel3(cr(1.9, 3.3, -6.4), cr(0.0, 1.95, -5.85), kk), mel(52, 34, k), 0.5, 0.4), 0.3);
  }),
  P("s05p6", t("chambre d'hôpital, chevet du lit", "Kaï, de profil, face au patient endormi qui a exactement son visage", "il regarde son propre visage, les yeux fermés dans le lit", "plan moyen en plongée, léger recul", "blanc froid, ombre douce", "vignette légère", "bip, silence autour"), 4, 24, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(mel3(cr(-1.4, 4.6, -1.6), cr(-1.8, 4.7, -0.8), k), cr(1.0, 2.3, -5.3), mel(48, 52, k), 0.5, 0.42), 0.3);
  }),

  // ======================= SCÈNE 6 — « Une voix a dit : « Son cœur repart. » La ville a explosé en musique. Je dormais dans un lit d'hôpital depuis des mois. Et toi, tu voudrais te réveiller ? »
  P("s06p1", t("chambre d'hôpital, côté gauche du lit", "le médecin (blouse blanche, stéthoscope, lunettes) et l'infirmière", "une voix annonce : le médecin lève les yeux vers le moniteur, surpris", "plan moyen de face, légère poussée", "blanc froid des plafonniers", "vignette", "silence, bip, voix"), 5, 0, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(mel3(cr(3.6, 3.0, -1.9), cr(3.0, 2.9, -2.4), k), plus(tete(c, "medecin", 2.4), [0, 0.1, -0.5]), mel(48, 42, k), 0.5, 0.42), 0.3);
  }),
  P("s06p2", t("moniteur cardiaque, écran vert", "—", "« Son cœur repart » : la ligne s'emballe, les pics se rapprochent et la fréquence grimpe à 122", "plan frontal serré, poussée rapide", "vert vif, clignotement blanc", "flash blanc à chaque pic, tremblement", "bips qui s'accélèrent, nappe qui monte"), 5, 7, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(mel3(cr(-0.7, 3.9, -0.6), cr(-0.3, 3.7, -1.6), k), cr(2.0, 3.2, -6.45), mel(68, 60, k), 0.5, 0.45), 0.3);
  }),
  P("s06p3", t("rue néon dans le noir, la porte blanche ouverte derrière nous", "—", "la ville entière explose en musique : toutes les façades s'embrasent, onde de choc, les voisins reviennent en dansant", "plan large depuis le fond de la rue qui recule d'un coup", "noir puis explosion de rose, cyan et rouge", "flash blanc, ondes de choc, tremblement violent", "explosion du groove phonk, kick massif"), 5, 10, (c) => {
    const ev = D(c).ev;
    const k = lisse(entre(c.T, ev.explose - 0.1, ev.explose + 1.0));
    return S(c, viser(mel3([0.4, 3.0, -25.0], [0.6, 5.6, -17.0], k), [0, mel(5, 9, k), 10], mel(70, 78, k), 0.5, 0.45), 0.4, { tremble: 0.5 });
  }),
  P("s06p4", t("rue néon en pleine explosion de couleurs", "les voisins qui dansent à pleine énergie, Kaï au loin", "la ville explose en musique : égaliseurs au maximum, anneaux de choc concentriques", "orbite haute autour du centre de la rue", "rose, cyan et rouge sang à pleine puissance", "ondes de choc, façades qui respirent, flash cyan", "groove phonk 140 BPM à plein volume"), 5, 14, (c) => {
    return S(c, orb([0, 4, 6], [5.6, 5.2], [0.4, 1.9], [2.6, 3.4], c.p, 72, 0.5), 0.4, { tremble: 0.3 });
  }),
  P("s06p5", t("chambre d'hôpital, chevet", "Kaï, de face, bouleversé", "il comprend : c'est lui dans le lit, depuis des mois", "gros plan de face, poussée lente", "blanc froid et pulsations de rose et de cyan venues de la porte", "pulsations de couleur, vignette", "bips rapides, groove lointain"), 5, 16, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(rel(c, "kaiCh", [mel(0.5, 0.15, k), mel(2.7, 2.55, k), mel(4.0, 3.3, k)]), tete(c, "kaiCh", 2.4), mel(44, 38, k), 0.5, 0.4), 0.35, { tremble: 0.1 });
  }),
  P("s06p6", t("chambre d'hôpital, vue d'ensemble du lit", "le patient endormi, Kaï à son chevet, le médecin et l'infirmière", "depuis des mois : la chambre entière, le moniteur qui bat vite", "plan large en plongée, la caméra recule lentement", "blanc froid, lueurs rose et cyan par la porte", "pulsations de couleur", "bips rapides, groove étouffé"), 5, 22, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(mel3(cr(-0.4, 4.4, 0.6), cr(0.4, 4.7, 4.6), k), cr(0.9, 1.9, -4.9), mel(62, 66, k), 0.5, 0.44), 0.3);
  }),
  P("s06p7", t("chambre d'hôpital, chevet", "Kaï, de face, qui regarde la caméra, doux et résolu", "il se tourne vers nous : « et toi ? »", "plan rapproché de face, poussée très lente", "blanc doux, reflets rose et cyan", "vignette légère", "bips réguliers, groove qui s'estompe"), 5, 25, (c) => {
    const k = lisse(c.p);
    return CH(c, viser(rel(c, "kaiCh", [mel(0.3, 0.1, k), 2.55, mel(3.8, 3.1, k)]), tete(c, "kaiCh", 2.4), mel(42, 36, k), 0.5, 0.38), 0.35);
  }),
  P("s06p8", t("lit d'hôpital, le moniteur vert à l'arrière-plan", "le patient (visage de Kaï), sa main sur le drap", "dernière image : la main du patient bouge, la ligne verte bat fort", "plan bas par-dessus la main, légère poussée puis fondu au noir", "blanc froid, vert du moniteur", "fondu au noir sur la dernière parole", "bips réguliers, silence final"), 5, 29, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return CH(c, viser(mel3(cr(-0.4, 3.7, -1.7), cr(-0.2, 3.4, -2.4), k), mel3(cr(0.5, 2.2, -4.7), cr(0.4, 2.3, -5.0), k), mel(50, 44, k), 0.5, 0.42), 0.4, { extra: { fx: { vignette: 0.4, noir: NOIR(c, d), flash: ["#FFFFFF", 0] as [string, number] } } });
  }),
];
