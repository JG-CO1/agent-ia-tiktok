/**
 * « Règle n°18 : garde toujours une chaise vide » (chaise) — découpage.
 * Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts regle-chaise`) : aucun temps fixe.
 * Étalonnage par période (matin doré, Noëls, cuisine ambrée, école, soir de la dispute, souvenir enneigé, matin clair, crépuscule), mise au
 * point sur le sujet, `flou: 0` sur les plans où un texte doit se lire. Cadrage : surtout des plans LARGES et MOYENS (personnages en pied) ;
 * gros plans rares (l'étoile gravée, LE BLEU sous la peinture, la troisième chaise). La cuisine est filmée depuis la rue, façade basse
 * retirée (`ouvert`), sauf les plans qui jouent la fenêtre. Visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import { AMBIANCE_CIEL } from "./ciel";
import type { EtatC } from "./Decor";
import { E, LATTES, N, Z_AR, chute, eclatVol, periode, pointEclat, repereChaise, type DonneesC, type Periode } from "./histoire";
import { BAS, C3, CS, FACT, H_BOITE, H_PAN, MAISONS, PANNEAU, VOY, boiteDe } from "./monde";
import { pt } from "./poses";

// ------------------------------------------------------------------ Étalonnages
const G: Record<Periode, ReglageCine> = {
  matin: { chaud: 0.05, sat: 1.1, contraste: 1.06, bloom: 0.42, seuil: 1.12, vignette: 0.3, expo: 1.05, lumieres: [1.06, 1.0, 0.94], ombres: [0.92, 0.94, 1.08], grain: 0.025 },
  noel: { chaud: 0.1, sat: 1.1, contraste: 1.05, bloom: 0.6, seuil: 1.0, vignette: 0.42, expo: 1.18, lumieres: [1.1, 1.0, 0.88], ombres: [0.98, 0.92, 0.96], grain: 0.035 },
  cuisine: { chaud: 0.1, sat: 1.08, contraste: 1.07, bloom: 0.5, seuil: 1.05, vignette: 0.38, expo: 1.1, lumieres: [1.1, 1.0, 0.88], ombres: [0.94, 0.92, 1.0], grain: 0.03 },
  ecole: { chaud: -0.04, sat: 1.0, contraste: 1.07, bloom: 0.32, seuil: 1.15, vignette: 0.34, expo: 1.08, lumieres: [1.0, 1.0, 1.02], ombres: [0.9, 0.95, 1.1], grain: 0.03 },
  soir: { chaud: 0.02, sat: 1.12, contraste: 1.12, bloom: 0.55, seuil: 1.0, vignette: 0.46, expo: 1.3, lumieres: [1.08, 1.0, 0.9], ombres: [0.84, 0.9, 1.2], grain: 0.035 },
  souvenir: { chaud: 0.1, sat: 0.98, contraste: 1.04, bloom: 0.7, seuil: 0.98, vignette: 0.5, expo: 1.32, lumieres: [1.1, 1.01, 0.88], ombres: [0.92, 0.94, 1.1], grain: 0.045 },
  clair: { chaud: 0.06, sat: 1.12, contraste: 1.05, bloom: 0.5, seuil: 1.08, vignette: 0.28, expo: 1.1, lumieres: [1.06, 1.01, 0.94], ombres: [0.95, 0.95, 1.04], grain: 0.025 },
  crepuscule: { chaud: 0.06, sat: 1.12, contraste: 1.07, bloom: 0.62, seuil: 1.0, vignette: 0.36, expo: 1.2, lumieres: [1.08, 1.0, 0.92], ombres: [0.92, 0.88, 1.14], grain: 0.03 },
};
const NET: ReglageCine = { flou: 0, ouverture: 0 };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesC;
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { texte?: number; ouvert?: boolean };
const O: Opt = { ouvert: true };
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatC {
  const per = periode(D(c), c.T);
  const a = AMBIANCE_CIEL[per];
  return { cam, texte: o.texte, ouvert: o.ouvert, ciel: a.hor, brouillard: a.brume, cine: { ...G[per], ...cine } };
}
/** Caméra fixe, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatC {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.0003, flou: 0.0035, ...cine }, o);
}
/** Travelling de `a` vers `b`, visée fixe (ou qui glisse de `la` à `lb`). */
function trv(c: CtxGen, a: V3, b: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatC {
  return vue(c, mv(a, b, lisse(c.p)), look, fov, sy, cine, o);
}
function trv2(c: CtxGen, a: V3, b: V3, la: V3, lb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatC {
  const q = lisse(c.p);
  return vue(c, mv(a, b, q), mv(la, lb, q), fov, sy, cine, o);
}
const xV = MAISONS[VOY].cx;
const xF = MAISONS[FACT].cx;
const BV = boiteDe(MAISONS[VOY]);
const BB = boiteDe(BAS);

export const PLANS_CHAISE: PlanGen[] = [
  // ---------------------------------------------------------------- 1 La règle
  P("s1p1", "« Règle numéro dix-huit de la ville » (accroche) : la rue du bourg et ses grandes baies ; à chaque table, une chaise BLEUE vide ; un voyageur arrive", 0, 0, (c) =>
    trv2(c, [3.0, 2.6, 7.6], [0.9, 2.15, 4.2], [-6.6, 1.2, -7.5], [-4.7, 1.25, -7.0], 52, 0.53, NET, { texte: 1 }),
  ),
  P("s1p2", "« garde toujours une chaise vide à ta table » : à travers la baie, la famille à table ; le voyageur entre et va vers la chaise bleue", 0, 6, (c) => trv(c, [0.7, 1.9, 1.3], [0.1, 1.85, 0.6], [-2.5, 1.2, -7.9], 47, 0.46)),
  P("s1p3", "« Si quelqu'un s'y assoit » : il s'assoit ; toute la famille se fige", 0, 14, (c) => trv(c, [-1.5, 1.9, 0.9], [-1.5, 1.85, 0.3], [-1.5, 1.2, -8.3], 47, 0.46)),
  P("s1p4", "« il devient de ta famille » : tout le monde se lève et l'acclame", 0, 18, (c) => trv(c, [1.7, 1.85, -1.3], [1.4, 1.85, -1.7], [-1.9, 1.35, -8.3], 51, 0.46)),
  P("s1p5", "« Pour toujours » : sur la boîte aux lettres, son prénom s'écrit tout seul, en doré", 0, 23, (c) => trv(c, [BV[0] + 1.55, 2.0, BV[2] + 4.0], [BV[0] + 1.4, 1.95, BV[2] + 3.7], [BV[0], H_BOITE, BV[2]], 44, 0.44, NET)),
  // ---------------------------------------------------------------- 2 Tout le monde fait attention
  P("s2p1", "« Alors tout le monde fait attention » : sur la place, on contourne une chaise bleue sur la pointe des pieds ; panneau RÈGLE N°18", 1, 0, (c) => trv(c, [34.8, 3.1, 7.4], [34.7, 3.0, 6.7], [34.7, 1.9, -3.0], 48, 0.47, NET)),
  P("s2p2", "« La boulangère s'est assise chez le facteur » : elle entre et s'installe sur la chaise bleue", 1, 6, (c) => trv(c, [xF + 1.4, 1.9, 1.3], [xF + 0.9, 1.85, 0.8], [xF - 0.3, 1.2, -8.0], 49, 0.46)),
  P("s2p3", "« juste pour refaire son lacet » : penchée sur sa chaussure ; le facteur, debout, bouche bée", 1, 13, (c) => trv(c, [xF + 1.0, 2.1, -0.7], [xF + 0.95, 2.05, -1.1], [xF + 0.3, 1.25, -8.4], 50, 0.46)),
  P("s2p4", "« Ils fêtent Noël ensemble » : même table, sapin, pulls assortis", 1, 18, (c) => trv(c, [xF + 0.95, 1.85, 1.5], [xF + 0.95, 1.85, 1.1], [xF + 0.95, 1.2, -8.2], 49, 0.46)),
  P("s2p5", "« depuis dix ans » : dix Noëls défilent, un pull différent à chaque fois, les photos s'accumulent au mur", 1, 22, (c) => trv(c, [xF + 0.95, 1.9, 1.0], [xF + 0.95, 1.9, 0.5], [xF + 0.95, 1.35, -8.4], 49, 0.48, NET)),
  // ---------------------------------------------------------------- 3 On la peint en bleu
  P("s3p1", "« Cette chaise, on la peint en bleu » : dans la rue, une habitante et un enfant peignent une chaise", 2, 0, (c) => trv(c, [1.1, 1.9, 7.9], [1.0, 1.8, 7.5], [0.25, 1.05, 0.5], 50, 0.46)),
  P("s3p2", "« pour ne pas se tromper » : un distrait va s'asseoir, voit le bleu et bondit en arrière", 2, 7, (c) => trv(c, [3.0, 1.85, 8.0], [2.95, 1.85, 7.8], [2.6, 1.35, 0.4], 53, 0.46)),
  P("s3p3", "« Il y en a une dans chaque maison » : on longe les baies ; à chaque table, une chaise bleue vide", 2, 12, (c) => trv2(c, [-5.0, 2.4, 6.2], [-8.6, 2.3, 5.2], [-13.4, 1.2, -7.8], [-16.2, 1.2, -7.8], 50, 0.47)),
  P("s3p4", "« Sauf chez nous » : Sacha, dehors, les bras ballants ; derrière lui, une table et deux chaises marron, pas de bleu", 2, 20, (c) => trv(c, [24.3, 1.9, 4.2], [24.4, 1.85, 3.7], [24.75, 1.4, -4.2], 47, 0.46, NET)),
  // ---------------------------------------------------------------- 4 La cuisine-atelier
  P("s4p1", "« Moi, je vis avec mon oncle, Basile » : l'atelier-cuisine ; Basile à l'établi, Sacha met la table", 3, 0, (c) => trv(c, [25.0, 1.9, -0.5], [24.7, 1.85, -1.0], [23.25, 1.25, -9.4], 55, 0.46, {}, O)),
  P("s4p2", "« Il répare tout, et il parle peu » : Basile visse une horloge", 3, 7, (c) => trv(c, [20.7, 1.85, -4.6], [20.8, 1.8, -5.0], [21.5, 1.4, -10.0], 48, 0.45, {}, O)),
  P("s4p3", "« À table, deux chaises marron » : chacun rejoint la sienne", 3, 14, (c) => trv(c, [24.6, 1.9, -0.7], [24.6, 1.85, -1.2], [24.55, 1.2, -9.4], 55, 0.46, {}, O)),
  P("s4p4", "« La sienne, et la mienne » (gros plan) : la mise au point va au dossier de Sacha, une étoile gravée dans le bois", 3, 19, (c) => {
    const et = pt(repereChaise({ id: "x", p: [CS.x, 0, CS.z], ry: CS.ry, c: "marron" }), [0.05, LATTES[1] + 0.1, -Z_AR]);
    return trv(c, [et[0] - 2.2, 1.8, et[2] + 2.1], [et[0] - 1.95, 1.75, et[2] + 1.85], et, 40, 0.44, { ouverture: 0.0006, flou: 0.006 }, O);
  }),
  P("s4p5", "« Elle est où, notre chaise vide ? » : attablé, Sacha interroge Basile, qui bricole", 3, 24, (c) => trv(c, [22.9, 1.75, -3.0], [23.1, 1.7, -3.5], [24.3, 1.25, -9.6], 50, 0.46, {}, O)),
  P("s4p6", "« Elle est prise » : Basile répond sans lever les yeux, les mains arrêtées", 3, 31, (c) => trv(c, [25.3, 1.65, -5.0], [25.1, 1.6, -5.4], [22.5, 1.35, -9.7], 46, 0.45, {}, O)),
  // ---------------------------------------------------------------- 5 L'école, la dispute
  P("s5p1", "« À l'école, on disait que Basile ne voulait de personne » : la cour enneigée ; un groupe ricane, Sacha baisse les yeux", 4, 0, (c) => trv(c, [37.9, 1.8, 3.2], [38.3, 1.75, 2.9], [45.0, 1.3, 0.75], 50, 0.46)),
  P("s5p2", "« J'ai fini par le croire » : il s'éloigne seul vers nous, le groupe flou derrière", 4, 10, (c) => trv2(c, [36.0, 1.6, 2.6], [32.6, 1.6, 2.6], [43.6, 1.25, 0.7], [39.4, 1.25, 1.15], 46, 0.45, { ouverture: 0.0005, flou: 0.006 })),
  P("s5p3", "« Hier soir, j'ai crié » : par la baie éclairée, Sacha tape du poing sur la table", 4, 15, (c) => trv(c, [24.0, 1.95, 1.2], [24.2, 1.9, 0.4], [24.4, 1.25, -9.4], 48, 0.46)),
  P("s5p4", "« même moi, tu ne me voulais pas ! » : Sacha crie, penché sur la table ; Basile, les mains arrêtées, ne bouge plus", 4, 19, (c) => trv(c, [23.3, 1.75, -1.6], [23.4, 1.7, -2.1], [23.95, 1.3, -9.7], 53, 0.46, {}, O)),
  // ---------------------------------------------------------------- 6 La chute, l'éclat, le bleu
  P("s6p1", "« Je me suis levé si vite » : il bondit ; la chaise recule et se cabre", 5, 0, (c) => trv(c, [23.6, 1.7, -3.2], [23.9, 1.65, -3.6], [25.6, 1.3, -9.5], 48, 0.46, {}, O)),
  P("s6p2", "« que ma chaise est tombée » : elle bascule vers nous, au ralenti, et claque sur le plancher", 5, 7, (c) => trv(c, [27.6, 1.35, -3.0], [27.4, 1.3, -3.3], [26.55, 0.95, -9.0], 47, 0.47, {}, O)),
  P("s6p3", "« Un éclat de peinture a sauté » : l'éclat vole, tourne, rebondit et se pose ; derrière, la chaise couchée", 5, 11, (c) => {
    const d = D(c);
    const q = eclatVol(d, c.T)?.p ?? [25.4, 0.1, -8];
    const e = pointEclat(chute(d, c.T));
    const l: V3 = [mel(e[0], q[0], 0.55), mel(e[1], q[1], 0.5) + 0.15, mel(e[2], q[2], 0.55)];
    return vue(c, mv([26.2, 1.65, -3.0], [26.1, 1.8, -3.3], lisse(c.p)), l, 47, 0.54, NET, O);
  }),
  P("s6p4", "« Et dessous… » : silence. Sacha s'agenouille près de la chaise ; Basile s'est figé ; les horloges se sont arrêtées", 5, 17, (c) => trv(c, [25.4, 1.95, -1.3], [25.5, 1.9, -1.8], [25.75, 1.1, -8.7], 53, 0.46, {}, O)),
  P("s6p5", "« c'était BLEU » (gros plan) : sous la peinture marron écaillée, un bleu vif", 5, 19, (c) => {
    const e = pointEclat(chute(D(c), c.T));
    return trv(c, add(e, [0.1, 1.45, 1.3]), add(e, [0.05, 1.15, 1.0]), add(e, [-0.02, 0, 0.02]), 44, 0.44, { ...NET, expo: 1.35 }, O);
  }),
  // ---------------------------------------------------------------- 7 Bleue
  P("s7p1", "« La chaise vide, c'était la mienne » : Sacha gratte ; le bleu s'étend", 6, 0, (c) => trv(c, [25.3, 2.0, -3.6], [25.5, 1.9, -4.0], [26.8, 0.6, -8.75], 46, 0.42, NET, O)),
  P("s7p2", "« J'étais assis dessus depuis toujours » : la chaise redressée derrière eux, le bleu bien visible ; Basile vient s'asseoir par terre à côté de lui", 6, 6, (c) => trv(c, [25.7, 1.95, -0.9], [25.7, 1.9, -1.4], [25.55, 0.95, -7.6], 51, 0.45, NET, O)),
  P("s7p3", "« T'avais trois ans » : Basile parle enfin ; Sacha l'écoute", 6, 11, (c) => trv(c, [26.8, 1.5, -2.2], [26.6, 1.45, -2.5], [25.55, 0.95, -7.5], 46, 0.44, {}, O)),
  P("s7p4", "« Il neigeait » : la rue sous la neige, dix ans plus tôt ; un tout petit enfant marche vers une porte ouverte et lumineuse", 6, 14, (c) => trv(c, [24.6, 1.8, 6.0], [24.9, 1.7, 5.3], [26.9, 1.35, -2.6], 48, 0.48)),
  P("s7p5", "« T'es entré » : l'enfant sur le seuil, la neige derrière lui", 6, 16, (c) => trv(c, [26.7, 1.4, -11.0], [26.75, 1.35, -10.7], [27.5, 0.95, -5.7], 46, 0.47)),
  P("s7p6", "« tu t'es assis » : il grimpe sur la chaise bleue ; Basile, louche à la main, stupéfait", 6, 18, (c) => trv(c, [23.7, 1.6, -4.2], [23.9, 1.55, -4.5], [26.3, 1.2, -10.3], 47, 0.46, {}, O)),
  P("s7p7", "« et tu m'as demandé… » : les pieds ballants, il lève les yeux vers le géant à la louche", 6, 21, (c) => trv(c, [24.2, 1.4, -5.7], [24.25, 1.35, -5.9], [26.2, 1.2, -10.1], 47, 0.48, {}, O)),
  P("s7p8", "« …ce qu'on mangeait » : dehors, sur la boîte aux lettres, « SACHA » s'écrit tout seul sous « BASILE »", 6, 27, (c) => trv(c, [BB[0] + 1.3, 1.95, BB[2] + 3.4], [BB[0] + 1.15, 1.9, BB[2] + 3.1], [BB[0], H_BOITE, BB[2]], 44, 0.44, NET)),
  // ---------------------------------------------------------------- 8 Un invité
  P("s8p1", "« Basile n'était pas mon oncle » : cette nuit-là, l'enfant dort dans le fauteuil ; Basile le regarde", 7, 0, (c) => trv(c, [22.1, 2.5, -5.3], [22.1, 2.4, -5.7], [22.35, 1.2, -12.2], 47, 0.46, {}, O)),
  P("s8p2", "« Il avait repeint ma chaise en marron » : à genoux, il recouvre le bleu", 7, 5, (c) => trv(c, [24.4, 1.6, -1.8], [24.5, 1.55, -2.3], [25.1, 1.05, -7.6], 47, 0.46, {}, O)),
  P("s8p3", "« pour que je ne me sente jamais un invité » : assis par terre, il passe un bras autour des épaules de Sacha", 7, 12, (c) => trv(c, [25.4, 1.7, -0.9], [25.6, 1.6, -1.8], [25.75, 0.95, -7.5], 48, 0.45, {}, O)),
  // ---------------------------------------------------------------- 9 La troisième
  P("s9p1", "« Ce matin, il y a une troisième chaise à table » : matin clair, trois chaises autour de la table", 8, 0, (c) => trv(c, [24.3, 1.95, -0.5], [24.1, 1.9, -1.0], [23.95, 1.25, -8.2], 53, 0.46, {}, O)),
  P("s9p2", "« Bleue » (gros plan) : la chaise neuve", 8, 10, (c) => trv(c, [25.5, 1.75, -4.9], [25.4, 1.7, -5.1], [C3.x, 1.05, C3.z], 44, 0.44, NET, O)),
  P("s9p3", "« On l'a peinte tous les deux » : de la peinture bleue sur le nez, ils rient", 8, 13, (c) => trv(c, [24.0, 1.65, -0.7], [24.1, 1.6, -1.2], [24.05, 1.1, -7.3], 52, 0.46, {}, O)),
  // ---------------------------------------------------------------- 10 L'appel
  P("s10p1", "« Deviens habitant de la ville : abonne-toi » : la rue illuminée au crépuscule ; Basile et Sacha saluent devant la maison", 9, 0, (c) => trv(c, [23.2, 1.8, 6.0], [23.5, 1.75, 5.4], [23.7, 1.4, -2.5], 47, 0.46)),
  P("s10p2", "« Règle n°19, demain » : l'affiche « RÈGLE N°19 / DEMAIN / ? » sur la place", 9, 7, (c) => trv(c, [PANNEAU[0] - 0.5, 2.3, PANNEAU[2] + 7.0], [PANNEAU[0] - 0.4, 2.35, PANNEAU[2] + 6.5], [PANNEAU[0], H_PAN, PANNEAU[2]], 50, 0.36, NET)),
  P("s10p3", "« Et toi » : par la baie, ils dînent ; devant nous, la chaise bleue, vide", 9, 10, (c) => trv(c, [23.4, 1.9, 2.4], [23.5, 1.85, 1.6], [23.9, 1.2, -8.4], 47, 0.46)),
  P("s10p4", "« qui aurait le droit de s'asseoir à ta table ? » : la caméra s'élève au-dessus de la rue aux baies allumées, sous les guirlandes", 9, 15, (c) => trv2(c, [21.5, 2.2, 3.6], [19.2, 5.9, 5.6], [17.0, 1.5, -5.5], [2.0, 1.6, -4.0], 50, 0.48, NET)),
];
