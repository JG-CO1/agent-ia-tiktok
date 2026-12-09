/**
 * « Règle n°6 » — mise en scène plan par plan (récit : histoires/recits/regle-ligne.json). Chaque plan démarre sur un mot [scène, mot] (scène 0-based).
 * Lieu : une ville coupée en deux par une ligne lumineuse qui court du sud (+z) au nord (-z) ; à l'OUEST (x < 0, gauche quand on regarde le nord) le côté ROUGE (cendre, braise, feu),
 * à l'EST (x > 0) le côté BLEU (neige, glace, brouillard). Nord : la porte-horloge (z = -48). Le panneau de la règle est à (-4, 12). Balcon du narrateur (-15, 0) ; porche de grand-mère (14, 0).
 * Images-clés : le panneau et l'horloge (s01), la ville coupée en deux, le rouge puis le bleu (s02), la jumelle sur grand-mère (s03), la ligne qui recule la nuit et la dispute (s04),
 * le battement de cœur de la ligne (s05), le feu sur la rue, la lumière qui s'éteint, 18 h 00 et la traversée (s06), grand-mère assise dans la neige (s07), le souvenir de l'incendie et du givre (s08),
 * « Venez ! », la foule et ses braises, l'aurore (s09), l'appel et la question finale dans l'aurore (s10).
 * Les sujets (visages, texte à lire) restent entre 15 et 65 % de la hauteur de l'écran (sous-titre à y ≈ 73 %) ; scène 10 : au-dessus de 54 % (bandeau d'appel).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, fondDe, hexMix } from "./Decor";
import { fbDebut, fbFin, enSouvenir, front, pulsation } from "./histoire";
import { PANNEAU, PORCHE, PORTE } from "./monde";
import { acteurAff } from "./persos";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; t: number; d: number; data: unknown };
const PI = Math.PI;

/** Acteur tel qu'il est dessiné. */
const A = (c: C, id: string) => acteurAff(D(c as never), id, c.T);
/** Point dans le repère de l'acteur dessiné (+z devant lui ; hauteurs et distances à son échelle). */
const fA = (c: C, id: string, v: V3): V3 => {
  const a = A(c, id);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
/** Hauteur de la tête (repère local) selon la pose (assis : plus bas). */
const hT = (c: C, id: string) => 0.95 + (A(c, id)?.pose.y ?? 0) + 1.4;
/** Centre de la tête, en tenant compte de l'inclinaison du buste (assis penché, genoux, frisson). */
const tete = (c: C, id: string, dh = 0): V3 => {
  const a = A(c, id);
  const q = a?.pose.torse ?? 0;
  return fA(c, id, [0, 0.95 + (a?.pose.y ?? 0) + 1.4 * Math.cos(q) + dh, 1.4 * Math.sin(q)]);
};
/** Point devant le visage (à `d` de la tête, décalé de `cote` sur le côté). */
const visage = (c: C, id: string, d: number, cote = 0, dh = 0.15): V3 => {
  const a = A(c, id);
  const q = a?.pose.torse ?? 0;
  return fA(c, id, [cote, 0.95 + (a?.pose.y ?? 0) + 1.4 * Math.cos(q) + dh, d + 1.4 * Math.sin(q)]);
};
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const pt = (x: number, y: number, z: number): V3 => [x, y, z];
const pos = (c: C, id: string): V3 => A(c, id)?.p ?? [0, 0, 0];

/** État commun : caméra, brume (couleur selon le côté regardé), ciel, ambiance, effets (flash de souvenir, d'horloge, d'embrasement). */
function etat(c: C, cam: Cam, o: { vig?: number; brume?: [number, number]; teinte?: [string, number]; flash?: [string, number]; jumelle?: number } = {}): EtatConte & { jumelle?: number } {
  const ev = evD(c);
  const T = c.T;
  const amb = ambianceDe(T, ev);
  const sv = enSouvenir(T, ev);
  // côté regardé : 0 = rouge (ouest), 1 = bleu (est)
  const dx = cam.look[0] - cam.pos[0];
  const dz = cam.look[2] - cam.pos[2];
  const ux = dx / Math.max(0.001, Math.hypot(dx, dz));
  let cote = lisse(entre(ux, -0.75, 0.75)) + 0.35 * Math.max(-1, Math.min(1, cam.pos[0] / 25));
  cote = Math.max(0, Math.min(1, cote));
  if (sv) cote *= 0.35 * lisse(entre(front(T, ev), 0, 120));
  const f = fondDe(amb, cote);
  const [n0, n1] = o.brume ?? (sv ? [90, 400] : [mel(160, 70, cote), mel(620, 330, cote)]);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vig ?? 0.3 };
  if (o.teinte) fx.teinte = o.teinte;
  else if (sv) fx.teinte = [hexMix("#FFA060", "#BFE0FF", lisse(entre(front(T, ev), 0, 140))), 0.13];
  // flashs : bascule dans le souvenir et retour, 18 h 00, traversée, embrasement
  const fl: Array<[string, number]> = [];
  const dec = (t0: number, d: number, a: number, col: string) => {
    if (T >= t0 && T < t0 + d) fl.push([col, a * (1 - (T - t0) / d) ** 2]);
  };
  dec(fbDebut(ev), 0.45, 0.75, "#FFE2B0");
  dec(fbFin(ev), 0.45, 0.75, "#DFF4FF");
  dec(ev.h18 - 0.02, 0.45, 0.4, "#FFE0A0");
  dec(ev.traverse - 0.02, 0.5, 0.5, "#CFEFFF");
  dec(ev.embrase - 0.05, 0.8, 0.5, "#FFF4E0");
  if (o.flash) fl.push(o.flash);
  if (fl.length) fx.flash = fl.sort((a, b) => b[1] - a[1])[0];
  const fin = finV(c);
  if (T > fin - 0.9) fx.noir = lisse(entre(T, fin - 0.9, fin - 0.05));
  const r: EtatConte & { jumelle?: number } = { cam, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, ambiance: amb, fx };
  if (o.jumelle !== undefined) r.jumelle = o.jumelle;
  return r;
}
const t = (decor: string, persos: string, action: string, camera = "", extra = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}${extra ? ` | ${extra}` : ""}`;

const VILLE = "ville coupée en deux par une ligne lumineuse : brique noircie, braise et ciel orange à gauche ; chalets enneigés, glace et brume bleue à droite";
const ROUGE = "côté rouge : maisons de brique noircie qui fument, flammes, braises, ciel orange";
const BLEU = "côté bleu : chalets et igloo-maisons enneigés, glaçons, neige, brouillard";
const MOI = "le narrateur (blouson moutarde)";
const MAMIE = "grand-mère (cardigan bleu, cheveux gris)";
const VOIS_R = "voisins rouges (vêtements orange et brique)";
const VOIS_B = "voisins bleus (blanc et bleu)";
const FOULE = "la foule de la rue, des braises dans les mains";
const SOUV = "souvenir d'il y a trente ans : toute la ville en feu, ciel sombre et orange, puis la vague de givre";

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : le panneau, la ligne, l'horloge
  P("s01p1", t("le panneau « RÈGLE N°6 — NE TRAVERSE JAMAIS LA LIGNE BLEUE APRÈS 18 HEURES » devant la ville", "un voisin rouge qui lit à gauche", "le panneau se révèle, la ligne lumineuse brille à droite", "recul léger puis rapprochement sur le panneau (texte lisible)", "Lumière : jour orangé"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.5, 5.4, 41), pt(-3.6, 4.7, 35), k), pt(-4.2, 3.9, 12.2), mel(42, 40, k), 0.5, 0.4), { vig: 0.3 });
  }),
  P("s01p2", t(VILLE, VOIS_R + " à gauche, " + VOIS_B + " à droite", "« ne traverse jamais la ligne bleue » : la ligne court jusqu'à la porte-horloge, les voisins restent de leur côté", "travelling avant le long de la ligne, à hauteur d'homme"), 0, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.4, 3.4, 8), pt(-1.4, 3.2, 1.5), k), pt(0.6, 3.6, -30), mel(52, 50, k), 0.5, 0.44), { vig: 0.32 });
  }),
  P("s01p3", t("la porte-horloge au bout de la rue, cadran lisible", "—", "« après dix-huit heures » : les aiguilles approchent de 18 h 00", "avancée vers le cadran", "Texte lisible : l'horloge (6 h)"), 0, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.5, 9.5, -14), pt(0, 12.5, -24), k), pt(0, 17.4, -47.2), mel(40, 34, k), 0.5, 0.4), { vig: 0.34 });
  }),

  // ============ SCÈNE 2 — la ville coupée en deux : rouge, puis bleu
  P("s02p1", t(VILLE, "—", "« Ma ville est coupée en deux » : la ligne lumineuse traverse toute la ville, rouge à gauche, bleue à droite", "grande vue aérienne, légère descente"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-70, 58, 95), pt(-48, 46, 72), k), pt(3, 4, -15), 50, 0.5, 0.42), { vig: 0.3 });
  }),
  P("s02p2", t("la ligne lumineuse : bande au sol, halos orange et bleu, rideau de lumière", "—", "« par une frontière lumineuse » : la ligne en gros plan, la lumière pulse", "travelling rasant le long de la ligne"), 1, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.8, 1.8, 9), pt(-3.0, 2.0, 3), k), pt(0.3, 2.4, -14), mel(56, 52, k), 0.5, 0.45), { vig: 0.34 });
  }),
  P("s02p3", t(ROUGE, VOIS_R, "« Côté rouge : l'air brûle » : façades noircies, flammes aux fenêtres, braises qui montent, air qui tremble", "plan large de face, dérive lente", "Effets : braises, flammes, fumée"), 1, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.5, 6.5, 16), pt(2.5, 6.8, 12), k), m3(pt(-17, 5.5, -4), pt(-17, 5.5, -8), k), mel(46, 44, k), 0.5, 0.42), { vig: 0.34, teinte: ["#FF7A20", 0.1] });
  }),
  P("s02p4", t(ROUGE, "—", "« le ciel est orange, des maisons fument » : le ciel orange, puis les toits qui fument", "plongée de l'horizon vers les toits", "Effets : fumée"), 1, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(pt(-3, 2.0, 27), m3(pt(-50, 24, 12), pt(-26, 9, -12), k), mel(62, 56, k), 0.5, 0.4), { vig: 0.36, teinte: ["#FF8A30", 0.08] });
  }),
  P("s02p5", t(BLEU, VOIS_B, "« Côté bleu » : chalets enneigés, glaçons, lumière froide derrière la ligne", "plan large à travers la ligne, léger rapprochement"), 1, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-6, 6.4, 8), pt(-5, 6.6, 4), k), pt(19, 5.0, -8), 46, 0.5, 0.42), { vig: 0.34 });
  }),
  P("s02p6", t(BLEU, "—", "« neige, glace » : flocons, cristaux de glace dressés le long de la ligne", "travelling rasant dans la neige", "Effets : neige"), 1, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.2, 1.5, 9), pt(3.4, 1.7, 5), k), pt(9, 2.0, -6), mel(58, 54, k), 0.5, 0.45), { vig: 0.36 });
  }),
  P("s02p7", t(BLEU, "—", "« brouillard » : la rue bleue noyée de brume", "avancée lente dans le brouillard", "Effets : brume"), 1, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(9, 4.0, 32), pt(10, 4.6, 26), k), pt(10, 5, -40), 50, 0.5, 0.42), { vig: 0.36, brume: [16, 170] });
  }),
  P("s02p8", t(VILLE, VOIS_R + " et " + VOIS_B + " de chaque côté", "« Chacun reste de son côté » : les voisins, bras croisés, face à face de part et d'autre de la ligne", "plan symétrique dans l'axe de la ligne"), 1, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 5.0, 8), pt(0, 5.4, 4), k), pt(0, 4.0, -30), mel(54, 50, k), 0.5, 0.42), { vig: 0.34 });
  }),

  // ============ SCÈNE 3 — le narrateur et grand-mère : la jumelle
  P("s03p1", t("balcon du narrateur sur une maison rouge qui fume", MOI + " accoudé au balcon", "« Moi, j'habite côté rouge » : il regarde de l'autre côté de la rue", "plan moyen de face, léger recul", "Effets : braises"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4, 7.0, 5.5), pt(-6.5, 6.8, 4.0), k), tete(c, "moi"), mel(36, 38, k), 0.5, 0.4), { vig: 0.34 });
  }),
  P("s03p2", t("porche enneigé de grand-mère, fauteuil à bascule, pelotes de laine", MAMIE + " qui tricote", "« Ma grand-mère, côté bleu » : elle tricote, assise sur son porche", "plan moyen, rapprochement lent", "Effets : neige"), 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(4.5, 4.4, 9.5), pt(6.5, 4.0, 7.0), k), tete(c, "mamie"), mel(38, 34, k), 0.5, 0.4), { vig: 0.34 });
  }),
  P("s03p3", t("balcon rouge", MOI, "« Chaque soir, je la vois à la jumelle » : il lève les jumelles", "plan serré de trois quarts, léger rapprochement"), 2, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-9, 6.6, 4.5), pt(-10.5, 6.6, 3.0), k), tete(c, "moi"), mel(34, 30, k), 0.5, 0.4), { vig: 0.36 });
  }),
  P("s03p4", t("vue à la jumelle : la rue, la ligne lumineuse, le porche bleu au loin", MAMIE + " qui tricote", "« la jumelle » : grand-mère vue de loin, à travers la ligne, dans deux cercles", "plan subjectif, très long focal, tremblé léger", "Texte : masque de jumelles"), 2, 15, (c) => {
    const s = c.T;
    const sway: V3 = [Math.sin(s * 1.7) * 0.5, Math.sin(s * 2.3) * 0.35, 0];
    const cible = tete(c, "mamie");
    return etat(c, viser(pt(-14.6, 7.3, -0.4), [cible[0] + sway[0], cible[1] + sway[1], cible[2]], 13, 0.5, 0.417), { vig: 0.2, jumelle: lisse(Math.min(1, c.t / 0.14)) });
  }),
  P("s03p5", t("porche bleu de grand-mère", MAMIE, "« Elle me fait signe » : elle lève la main et salue en souriant", "plan moyen serré, travelling latéral lent", "Effets : neige"), 2, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(5.0, 3.9, 6.5), pt(6.2, 3.8, 5.0), k), tete(c, "mamie", 0.1), mel(34, 30, k), 0.5, 0.4), { vig: 0.34 });
  }),

  // ============ SCÈNE 4 — la ligne recule la nuit ; les voisins s'accusent
  P("s04p1", t(VILLE + ", de nuit", "—", "« Depuis une semaine » : la ville dort sous la lune, la ligne brille dans la nuit", "vue aérienne nocturne, descente lente", "Lumière : nuit, lune"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-26, 30, 38), pt(-20, 24, 30), k), pt(3, 3, -8), 48, 0.5, 0.42), { vig: 0.4 });
  }),
  P("s04p2", t("la ligne qui glisse vers l'est, bornes blanches et rouges laissées derrière, sol fissuré qui rougeoie", "—", "« la ligne recule chaque nuit vers le bleu » : la bande lumineuse avance vers le bleu, la terre brûlée apparaît derrière elle", "travelling rasant, la ligne traverse l'image", "Effets : fissures de braise"), 3, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.2, 2.0, 9), pt(-2.2, 2.3, 5), k), m3(pt(2.5, 1.4, -8), pt(4.5, 1.4, -9), k), 54, 0.5, 0.46), { vig: 0.38 });
  }),
  P("s04p3", t(ROUGE + ", la ligne a reculé de cinq pas", VOIS_R + " groupés devant leurs maisons", "« Les voisins accusent » : ils se tournent vers le bleu, les bras s'agitent", "plan large depuis l'autre côté de la ligne"), 3, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(11.5, 5.2, 12), pt(11.0, 5.0, 10), k), pt(-9.6, 2.6, -0.8), 44, 0.5, 0.42), { vig: 0.34 });
  }),
  P("s04p4", t(ROUGE, "un voisin rouge qui montre du doigt", "« Les bleus volent notre chaleur ! » : il accuse, furieux", "plan serré de profil"), 3, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "r2", [6.0, hT(c, "r2") + 0.5, 1.5]), fA(c, "r2", [5.2, hT(c, "r2") + 0.4, 2.2]), k), tete(c, "r2"), mel(34, 30, k), 0.5, 0.4), { vig: 0.38 });
  }),
  P("s04p5", t(BLEU, "un voisin bleu qui répond", "« Les autres : » il se retourne, les poings serrés", "plan serré de profil"), 3, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "b2", [-5.8, hT(c, "b2") + 0.5, 1.5]), fA(c, "b2", [-5.2, hT(c, "b2") + 0.4, 2.2]), k), tete(c, "b2"), mel(34, 30, k), 0.5, 0.4), { vig: 0.38 });
  }),
  P("s04p6", t(BLEU, "un autre voisin bleu", "« Vous brûlez tout ! » : il crie vers le rouge", "plan serré de profil, rapprochement"), 3, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "b3", [-5.8, hT(c, "b3") + 0.4, 1.8]), fA(c, "b3", [-5.0, hT(c, "b3") + 0.3, 2.4]), k), tete(c, "b3"), mel(34, 28, k), 0.5, 0.4), { vig: 0.4 });
  }),

  // ============ SCÈNE 5 — la ligne pulse comme un cœur
  P("s05p1", t("la rue rouge, la ligne à quelques pas", MOI + " immobile face à la ligne", "« Moi, je regarde » : il fixe la ligne", "plan moyen de trois quarts, face à lui"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.5, 4.0, 9), pt(2.0, 3.9, 8), k), tete(c, "moi"), mel(36, 32, k), 0.5, 0.4), { vig: 0.38 });
  }),
  P("s05p2", t("la ligne, vue le long de la rue", "—", "« La ligne pulse » : le premier battement, la lumière gonfle puis retombe", "plan fixe en perspective, lumière qui bat", "Effets : battement"), 4, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.8, 2.0, 10), pt(1.2, 2.1, 9), k), pt(5, 3.0, -4), mel(52, 50, k), 0.5, 0.45), { vig: 0.38 });
  }),
  P("s05p3", t("la base de la ligne, au ras du sol : braises du sol brûlé d'un côté, givre de l'autre", "—", "« Lentement. » : le battement lent au ras du sol", "plan macro, immobile", "Effets : battement"), 4, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.6, 0.8, 2.0), pt(3.0, 0.8, 1.0), k), pt(5.0, 0.9, -5), 46, 0.5, 0.45), { vig: 0.42 });
  }),
  P("s05p4", t("la rue rouge", MOI, "« Comme un cœur » : son visage, ému, éclairé par la ligne qui bat", "gros plan de face", "Effets : battement"), 4, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "moi", 4.8, 1.2, 0.1), visage(c, "moi", 4.3, 1.0, 0.1), k), tete(c, "moi"), mel(30, 27, k), 0.5, 0.38), { vig: 0.42 });
  }),
  P("s05p5", t("la ville vue du dessus, la ligne au centre", "—", "« chaque pulsation est plus faible » : la lumière bat de moins en moins fort", "grande vue aérienne, dérive lente", "Effets : battement"), 4, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-14, 14, 12), pt(-9, 11, 10), k), pt(5, 3, -8), 50, 0.5, 0.42), { vig: 0.38 });
  }),
  P("s05p6", t("la rue rouge", MOI, "« est plus faible » : son regard s'inquiète, il serre les poings", "gros plan de l'autre côté du visage", "Effets : battement faible"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "moi", 4.6, -1.3, 0.1), visage(c, "moi", 4.2, -1.1, 0.1), k), tete(c, "moi"), mel(30, 27, k), 0.5, 0.38), { vig: 0.45 });
  }),
  P("s05p7", t(ROUGE, MOI + " au premier plan, " + VOIS_R + " qui se disputent au fond", "« Personne d'autre ne le voit » : il tourne la tête vers les voisins qui crient", "plan large par-dessus l'épaule, rapprochement"), 4, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.0, 5.0, 8), pt(2.0, 4.6, 7), k), m3(pt(-6, 2.8, 0), pt(-8, 2.8, -1), k), 52, 0.5, 0.42), { vig: 0.4 });
  }),

  // ============ SCÈNE 6 — 17 h 59 : le feu avance, la lumière s'éteint, il court, il traverse
  P("s06p1", t("la porte-horloge, ciel enfumé", "—", "« Dix-sept heures cinquante-neuf » : le cadran à une minute de dix-huit heures", "rapprochement vers le cadran", "Texte lisible : l'horloge (17 h 59)"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.8, 10.5, -20), pt(0.4, 12.5, -27), k), pt(0, 17.4, -47.2), mel(34, 30, k), 0.5, 0.4), { vig: 0.4 });
  }),
  P("s06p2", t("la rue rouge, façade qui brûle derrière lui", MOI, "« Le feu avance » : il se retourne, le feu lèche la façade", "plan serré de face, léger recul", "Effets : flammes"), 5, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.4, 4.4, 5.2), pt(-4.2, 4.2, 4.2), k), tete(c, "moi"), mel(36, 32, k), 0.5, 0.4), { vig: 0.42, teinte: ["#FF6A1C", 0.08] });
  }),
  P("s06p3", t("la rue rouge, flammes qui avancent", VOIS_R + " qui fuient en courant vers la caméra", "« sur ma rue » : les voisins s'enfuient, le feu avance dans la rue", "plan large du sud, des gens passent devant l'objectif", "Effets : flammes, fumée"), 5, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3, 4.6, 26), pt(-3.5, 4.6, 24), k), pt(-11, 2.6, 4), 46, 0.5, 0.42), { vig: 0.42, teinte: ["#FF6A1C", 0.08] });
  }),
  P("s06p4", t("porche et fenêtres de grand-mère, neige", MAMIE + " sur son porche, fenêtres et lanterne allumées", "« Côté bleu » : la maison de grand-mère, éclairée", "plan large, rapprochement"), 5, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.0, 5.4, 11.5), pt(4.5, 5.0, 9.0), k), pt(15.5, 2.8, 0.8), mel(40, 38, k), 0.5, 0.42), { vig: 0.42 });
  }),
  P("s06p5", t("porche de grand-mère, lanterne et fenêtres", MAMIE, "« la lumière de grand-mère s'éteint » : la lanterne et les fenêtres s'éteignent, elle reste dans l'ombre", "plan moyen, rapprochement lent", "Effets : la lumière s'éteint"), 5, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(4.0, 4.0, 9.5), pt(6.0, 3.8, 8.0), k), m3(pt(13.8, 2.8, 2.0), pt(14.2, 2.5, 1.0), k), mel(40, 34, k), 0.5, 0.42), { vig: 0.46 });
  }),
  P("s06p6", t("la rue rouge puis la ligne", MOI, "« Je cours » : il court vers la ligne, le feu dans le dos", "travelling latéral qui le suit", "Effets : braises"), 5, 16, (c) => {
    const m = pos(c, "moi");
    return etat(c, viser(pt(m[0] - 1.0, 3.9, m[2] + 10.5), pt(m[0] + 0.8, 2.4, m[2]), 44, 0.5, 0.4), { vig: 0.42 });
  }),
  P("s06p7", t("la porte-horloge", "—", "« Dix-huit heures » : les aiguilles se posent sur 18 h 00, éclat doré", "plan fixe, léger rapprochement", "Texte lisible : l'horloge (18 h 00)"), 5, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0, 12.5, -26), pt(0, 13.5, -31), k), pt(0, 17.4, -47.2), mel(34, 30, k), 0.5, 0.4), { vig: 0.42 });
  }),
  P("s06p8", t("la ligne, côté bleu", MOI, "« Je traverse » : il franchit la ligne, éclair bleu, il arrive vers la caméra", "plan bas fixe, il passe la ligne et arrive sur nous", "Effets : éclair"), 5, 20, (c) => {
    return etat(c, viser(pt(13.5, 2.6, 8.0), tete(c, "moi"), 40, 0.5, 0.42), { vig: 0.42 });
  }),

  // ============ SCÈNE 7 — le froid, grand-mère assise dans la neige
  P("s07p1", t(BLEU + ", la nuit tombe", MOI + " qui grelotte", "« Le froid me mord » : buée, frisson, le givre le gagne", "gros plan de face, immobile", "Effets : buée, givre"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "moi", [-4.5, hT(c, "moi") + 0.1, 5.2]), fA(c, "moi", [-4.0, hT(c, "moi") + 0.1, 4.6]), k), tete(c, "moi"), mel(32, 29, k), 0.5, 0.4), { vig: 0.5, teinte: ["#8FB8FF", 0.12] });
  }),
  P("s07p2", t(BLEU, MOI + " qui marche dans la neige, grand-mère assise au loin", "« Je la trouve » : il avance dans la neige, la petite silhouette assise apparaît", "plan large en plongée, travelling", "Effets : neige, buée"), 6, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(13, 5.8, 9), pt(12, 6.0, 6), k), m3(pt(9.5, 2.2, -2), pt(8.5, 2.2, -8), k), 44, 0.5, 0.42), { vig: 0.44, teinte: ["#8FB8FF", 0.1] });
  }),
  P("s07p3", t("la ligne lumineuse devant grand-mère, neige", MAMIE + " assise dans la neige, les mains tendues vers la ligne", "« assise dans la neige » : vue à travers la ligne, elle est immobile, la neige tombe", "plan moyen à travers le rideau de lumière", "Effets : neige"), 6, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.5, 3.6, -5.8), pt(-0.5, 3.4, -6.8), k), tete(c, "mamie", -0.2), 36, 0.5, 0.4), { vig: 0.46, teinte: ["#8FB8FF", 0.1] });
  }),
  P("s07p4", t("la ligne, au ras du sol", MAMIE + " (les mains)", "« les mains sur la ligne » : ses mains posées sur la lumière, qui bat doucement", "gros plan bas sur les mains", "Effets : battement, givre"), 6, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.4, 1.8, -8.2), pt(1.4, 1.6, -9.0), k), pt(6.6, 1.5, -12.0), mel(42, 36, k), 0.5, 0.42), { vig: 0.48 });
  }),
  P("s07p5", t(BLEU, MAMIE, "« les cheveux blancs de givre » : le givre blanchit ses cheveux", "gros plan de face, rapprochement lent", "Effets : givre, neige"), 6, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "mamie", 5.4, -0.6, 0.15), visage(c, "mamie", 4.6, -0.4, 0.15), k), tete(c, "mamie"), mel(30, 26, k), 0.5, 0.4), { vig: 0.5, teinte: ["#9CC8FF", 0.1] });
  }),
  P("s07p6", t(BLEU, MAMIE, "« Elle sourit » : malgré le froid, un sourire doux", "très gros plan, côté gauche, léger rapprochement", "Effets : givre"), 6, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "mamie", 5.4, 0.6, 0.2), visage(c, "mamie", 4.6, 0.4, 0.2), k), tete(c, "mamie", 0.05), mel(28, 25, k), 0.5, 0.38), { vig: 0.5 });
  }),
  P("s07p7", t(BLEU, MOI + " et " + MAMIE, "« Tu as désobéi. Tant mieux. » : elle lui parle, il reste debout devant elle", "plan moyen à deux, depuis le côté rouge, rapprochement", "Effets : neige, buée"), 6, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.5, 3.6, -16), pt(2.8, 3.4, -14.5), k), pt(7.6, 2.0, -10.8), mel(40, 36, k), 0.5, 0.42), { vig: 0.48 });
  }),

  // ============ SCÈNE 8 — la vérité : le souvenir
  P("s08p1", t("la rue enneigée, la ligne qui bat très doucement, plus de musique", MAMIE, "« Il y a trente ans, » : elle parle, le regard très loin", "gros plan de face, rapprochement", "Lumière : froide, silence"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "mamie", 5.6, -0.8, 0.15), visage(c, "mamie", 4.4, -0.5, 0.15), k), tete(c, "mamie"), mel(30, 26, k), 0.5, 0.4), { vig: 0.55, teinte: ["#9CC8FF", 0.1] });
  }),
  P("s08p2", t(SOUV, "habitants qui fuient", "« un incendie a dévoré la ville » : toute la ville flambe des deux côtés, les habitants fuient", "grande vue aérienne, descente", "Effets : flammes, fumée, braises"), 7, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-70, 42, 70), pt(-52, 34, 50), k), pt(0, 5, -12), 56, 0.5, 0.42), { vig: 0.4 });
  }),
  P("s08p3", t(SOUV, "grand-mère jeune, à genoux, les mains au sol", "« J'ai gelé la moitié » : elle plaque les mains au sol, la vague de givre part vers l'est", "plan large de côté, léger rapprochement", "Effets : givre, flammes"), 7, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.0, 4.6, 8), pt(5, 4.8, 7), k), pt(2.0, 2.0, -6), mel(42, 40, k), 0.5, 0.42), { vig: 0.42 });
  }),
  P("s08p4", t(SOUV, "grand-mère jeune", "« pour l'arrêter » : son visage résolu, le givre derrière elle, le feu devant", "gros plan de face", "Effets : givre, étincelles"), 7, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "f_mamie", 7.6, -0.6, 0.2), visage(c, "f_mamie", 6.6, -0.4, 0.2), k), tete(c, "f_mamie"), mel(32, 29, k), 0.5, 0.38), { vig: 0.46 });
  }),
  P("s08p5", t("retour au présent : la ligne lumineuse entre le feu et la neige", MAMIE, "« La ligne, c'est mon froid » : la ligne bat pendant qu'elle parle", "plan moyen à travers la ligne, rapprochement", "Effets : battement"), 7, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.2, 2.8, -17.0), pt(1.8, 2.9, -15.6), k), tete(c, "mamie", 0.0), mel(34, 30, k), 0.5, 0.38), { vig: 0.48 });
  }),
  P("s08p6", t("la ligne entre le mur de feu à gauche et la neige à droite", "—", "« qui retient le feu » : le mur de feu pousse, la ligne le retient", "plan large dans l'axe de la ligne", "Effets : flammes, battement"), 7, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.0, 6.0, 8), pt(1.5, 5.6, 4), k), pt(0, 4.0, -30), 52, 0.5, 0.42), { vig: 0.46 });
  }),
  P("s08p7", t("le panneau de la règle devant la ville", "—", "« J'ai inventé la règle » : le panneau, la règle qui cachait le prix", "plan de face sur le panneau, recul léger", "Texte lisible : le panneau"), 7, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.5, 4.8, 29), pt(1.0, 4.6, 23), k), pt(-3.2, 3.9, 12.2), 44, 0.5, 0.4), { vig: 0.48 });
  }),
  P("s08p8", t(BLEU, MAMIE, "« pour que personne ne voie ce que ça me coûte » : son regard doux et fatigué", "gros plan de face, autre côté", "Effets : givre"), 7, 33, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "mamie", 6.2, 0.9, 0.15), visage(c, "mamie", 5.4, 0.7, 0.15), k), tete(c, "mamie"), mel(30, 27, k), 0.5, 0.38), { vig: 0.52 });
  }),
  P("s08p9", t(BLEU, MOI, "« coûte. » : il comprend, les larmes montent", "gros plan de profil", "Effets : buée"), 7, 38, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "moi", [6.0, hT(c, "moi") + 0.1, 2.0]), fA(c, "moi", [5.2, hT(c, "moi") + 0.1, 2.0]), k), tete(c, "moi"), mel(30, 27, k), 0.5, 0.38), { vig: 0.52 });
  }),

  // ============ SCÈNE 9 — « Venez ! » : la foule traverse, la ligne s'embrase en aurore
  P("s09p1", t(BLEU, MOI, "« Je hurle vers le côté rouge » : il se tourne vers le rouge et crie", "gros plan de trois quarts, il se tourne vers nous", "Effets : buée"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.8, 3.6, -5.8), pt(2.6, 3.5, -6.4), k), tete(c, "moi"), mel(32, 28, k), 0.5, 0.4), { vig: 0.46 });
  }),
  P("s09p2", t("la ligne et, derrière elle, la rue rouge qui fume", MOI, "« Venez ! » : de dos, les bras ouverts, il appelle la rue", "plan large de dos, léger rapprochement", "Effets : écho"), 8, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(12.5, 3.8, -6.3), pt(11.2, 3.6, -7.0), k), pt(5.5, 2.7, -9.5), mel(50, 46, k), 0.5, 0.42), { vig: 0.4 });
  }),
  P("s09p3", t("la ligne, côté rouge puis bleu", "un voisin rouge", "« Un voisin traverse » : un premier habitant franchit la ligne, une braise dans les mains", "plan moyen, la caméra suit le voisin", "Effets : braise"), 8, 11, (c) => {
    const a = pos(c, "c1");
    return etat(c, viser(pt(13.0, 4.2, -23), [a[0], a[1] + 2.4, a[2]], 40, 0.5, 0.42), { vig: 0.36 });
  }),
  P("s09p4", t("la ligne, côté rouge puis bleu", "dix habitants", "« Puis dix » : une file d'habitants traverse la ligne, braises aux mains", "plan large depuis le côté bleu, la file passe devant nous", "Effets : braises"), 8, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(15, 5.0, -8), pt(14, 4.8, -10), k), m3(pt(3, 2.4, -24), pt(4.5, 2.4, -24), k), 40, 0.5, 0.42), { vig: 0.34 });
  }),
  P("s09p5", t("la rue rouge vue du dessus, la ligne au bout", "toute la rue qui court vers la ligne", "« toute la rue » : un fleuve d'habitants converge vers la ligne", "grande vue aérienne au-dessus de la rue rouge", "Effets : braises"), 8, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-24, 15, 20), pt(-20, 14, 14), k), pt(3, 2, -8), 54, 0.5, 0.42), { vig: 0.32 });
  }),
  P("s09p6", t("la rue bleue, la ligne derrière eux", FOULE, "« des braises dans les mains » : la foule arrive, les braises éclairent les visages", "plan moyen depuis l'est, la foule vient vers nous", "Effets : braises, étincelles"), 8, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(15.8, 4.2, -14), pt(15.2, 4.4, -12), k), pt(4.5, 2.8, -6), 46, 0.5, 0.42), { vig: 0.32 });
  }),
  P("s09p7", t(BLEU, MAMIE + ", la ligne à ses mains", "« La chaleur rejoint son froid » : elle lève les yeux, l'orange des braises éclaire son visage", "gros plan de face, rapprochement lent", "Effets : braises qui filent vers la ligne"), 8, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(visage(c, "mamie", 5.0, -0.7, 0.2), visage(c, "mamie", 4.3, -0.5, 0.2), k), tete(c, "mamie"), mel(30, 26, k), 0.5, 0.4), { vig: 0.34 });
  }),
  P("s09p8", t("la ligne qui bat très fort, la foule des deux côtés", FOULE, "« froid. » : la ligne bat à pleine puissance, les braises la rejoignent", "plan large rasant le long de la ligne", "Effets : battement puissant"), 8, 29, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.0, 2.4, 7), pt(3.4, 2.6, 4), k), pt(6, 3.2, -26), mel(58, 54, k), 0.5, 0.42), { vig: 0.3, flash: ["#CFEFFF", Math.min(0.3, pulsation(c.T, evD(c)) * 0.12)] });
  }),
  P("s09p9", t("la ligne qui s'embrase en rubans rouges et bleus, ciel d'aurore", FOULE + " minuscule", "« La ligne s'embrase en aurore » : explosion de lumière rouge et bleue, rubans dans le ciel", "grande grue montante depuis le côté rouge", "Effets : aurore, étincelles ; lumière : éclat"), 8, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-10, 2.6, 4), pt(-24, 24, 18), k), pt(6, 9, -10), mel(62, 66, k), 0.5, 0.42), { vig: 0.26 });
  }),
  P("s09p10", t("la neige qui fond en lumière, lueurs qui montent", FOULE + ", grand-mère", "« et la neige fond » : les flocons deviennent des lueurs dorées qui montent", "plan large montant, parmi la foule", "Effets : neige qui fond, lumières"), 8, 35, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(12.5, 2.8, -5.5), pt(12.0, 3.6, -6.0), k), m3(pt(9.5, 5.0, -12), pt(9.5, 7.0, -12), k), mel(58, 60, k), 0.5, 0.45), { vig: 0.26 });
  }),
  P("s09p11", t("la ville entière sous l'aurore, neige dorée", "foule, grand-mère et narrateur minuscules", "« en lumière » : la ville s'illumine", "grande grue montante", "Effets : aurore, lumières"), 8, 40, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-18, 8, 34), pt(-12, 30, 40), k), pt(5, 7, -14), 60, 0.5, 0.42), { vig: 0.24 });
  }),

  // ============ SCÈNE 10 — l'appel, la question finale (sujets au-dessus de 54 % : bandeau d'appel en bas)
  P("s10p1", t("l'aurore sur la ligne, neige dorée, la foule autour", MOI + " et " + MAMIE + " côte à côte, tournés vers nous", "« Deviens habitant de la ville : abonne-toi. » : un calme lumineux", "plan large à deux, léger rapprochement"), 9, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.0, 3.6, -1.5), pt(1.5, 3.5, -4.5), k), pt(7.6, 2.8, -10.4), mel(40, 36, k), 0.5, 0.27), { vig: 0.3 });
  }),
  P("s10p2", t("la ville sous l'aurore, la foule réunie", "foule, grand-mère et narrateur", "« Règle numéro sept, demain. » : la ville entière sous les rubans de lumière", "grande vue lente au-dessus de la rue", "Effets : aurore"), 9, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-4.2, 5.6, 8), pt(-2.4, 5.9, 4), k), pt(7, 3.8, -12), mel(46, 42, k), 0.5, 0.36), { vig: 0.28 });
  }),
  P("s10p3", t("l'aurore, neige dorée", MOI + " et " + MAMIE, "« Et toi, aurais-tu traversé la ligne bleue pour elle… » : le regard du narrateur vers grand-mère", "plan serré à deux, glisse vers grand-mère", "Effets : aurore"), 9, 11, (c) => {
    const k = lisse(c.p);
    const tg = tete(c, "mamie", 0.0);
    const tn = tete(c, "moi", 0.0);
    return etat(c, viser(m3(pt(2.0, 3.2, -4.5), pt(3.0, 3.0, -5.5), k), m3(m3(tn, tg, 0.5), tg, k), mel(32, 28, k), 0.5, 0.34), { vig: 0.3 });
  }),
  P("s10p4", t("la ville sous l'aurore", MOI + " et " + MAMIE + " debout dans la lumière", "« … ou obéi à la règle ? » : la caméra recule lentement, fondu au noir", "recul lent, plan large, fondu final"), 9, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.0, 3.8, -4.0), pt(-8, 6.0, 6.0), k), m3(pt(8, 3.2, -10), pt(7, 4.5, -11), k), mel(40, 46, k), 0.5, 0.27), { vig: 0.32 });
  }),
];
void [PANNEAU, PORCHE, PORTE, fbFin, PI];
