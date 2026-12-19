/**
 * « Règle n°15 de la ville : quand tu as peur pour quelqu'un, une mèche de tes cheveux devient blanche » (meches) — découpage.
 * Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts regle-meches`) : aucun temps fixe.
 * Étalonnage par période (après-midi doré, soir dans la chambre, nuit bleue, petit matin), mise au point sur le sujet, `flou: 0` sur les
 * plans où un texte doit se lire (accroche, panneau « RÈGLE N°15 », cadran, pages du carnet, affiche « RÈGLE N°16 / DEMAIN »).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la place, la cour, le lac, la colline) et MOYENS (personnages EN PIED) ; sept
 * plans serrés seulement (la mèche de Sacha qui blanchit, le cadran 99 %, les pages du carnet, le choc, le miroir, le cadran 98 %, la mèche
 * qui redevient brune). Visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pendant l'appel à s'abonner (« Pas abonné ? … Règle n°16,
 * demain. »), plans CALMES : l'affiche « RÈGLE N°16 / DEMAIN » dans le haut de l'image, le pavé vide en bas.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import type { EtatM } from "./Decor";
import { DUO, E, N, NARR_PLACE, POS_FEN, POS_MIROIR, SACHA_BUS, SACHA_COUR, acteur, ambiance, lieu, mainG, periode, pointMeche, teteDe, type DonneesM } from "./histoire";
import { AFFICHE16, CALME, CARNET, ETAGE_Y, FEN_CHAMBRE, MIROIR, NARR, PANNEAU15, PORTE_S, SDB, TAS, TRAVERSEE, solY, toitAppentis, APPENTIS } from "./monde";

// ------------------------------------------------------------------ Étalonnages
const JOUR: ReglageCine = { chaud: 0.06, sat: 1.1, contraste: 1.08, bloom: 0.35, seuil: 1.2, vignette: 0.3, expo: 1.03, lumieres: [1.04, 1.0, 0.94], ombres: [0.92, 0.94, 1.06], grain: 0.025 };
const SOIR: ReglageCine = { chaud: 0.08, sat: 1.04, contraste: 1.08, bloom: 0.45, seuil: 1.1, vignette: 0.42, expo: 1.1, lumieres: [1.08, 1.0, 0.92], ombres: [0.9, 0.9, 1.12], grain: 0.03 };
const NUIT: ReglageCine = { chaud: -0.04, sat: 1.04, contraste: 1.08, bloom: 0.55, seuil: 1.05, vignette: 0.4, expo: 1.18, lumieres: [1.06, 1.0, 0.96], ombres: [0.86, 0.92, 1.16], grain: 0.03 };
const MATIN: ReglageCine = { chaud: 0.02, sat: 1.04, contraste: 1.06, bloom: 0.4, seuil: 1.15, vignette: 0.3, expo: 1.05, lumieres: [1.04, 1.0, 0.98], ombres: [0.94, 0.95, 1.05], grain: 0.025 };
const NET: ReglageCine = { flou: 0, ouverture: 0 };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D = (c: CtxGen) => N(c) as DonneesM;
const k = (c: CtxGen) => lisse(c.p);
const Y = (x: number, z: number) => solY(x, z);

function base(d: DonneesM, T: number): ReglageCine {
  const p = periode(d, T);
  return p === "jour" ? JOUR : p === "soir" ? SOIR : p === "nuit" ? NUIT : MATIN;
}
type Opt = { texte?: number };
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: Opt = {}): EtatM {
  const d = D(c);
  const a = ambiance(d, c.T);
  const li = lieu(d, c.T);
  const dedans = li === "chambreS" || li === "maisonN";
  return { cam, texte: o.texte, ciel: a.hor, brouillard: dedans ? [a.brume[0], 60, 400] : a.brume, cine: { ...base(d, c.T), ...cine } };
}
/** Caméra fixe ou en travelling simple, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatM {
  return S(c, viser(pos, look, fov, 0.5, sy), { focus: dist(pos, look), ouverture: 0.00035, flou: 0.004, ...cine }, o);
}
/** Travelling de `a` vers `b` (caméra), visée fixe ou mobile. */
function trv(c: CtxGen, a: V3, b: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatM {
  const q = k(c);
  return vue(c, [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)], look, fov, sy, cine, o);
}
/** Lissage d'une cible rapide (moyenne sur une fenêtre passée), pour une caméra qui suit sans à-coups. */
function suivi(f: (T: number) => V3, T: number, lag = 0.25, t0 = -1e9): V3 {
  const n = 6;
  const s: V3 = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const p = f(Math.max(t0 + 0.02, T - (lag * i) / (n - 1)));
    s[0] += p[0] / n;
    s[1] += p[1] / n;
    s[2] += p[2] / n;
  }
  return s;
}
const posDe = (d: DonneesM, T: number, id: string, repli: V3): V3 => acteur(d, T, id)?.p ?? repli;
const tete = (d: DonneesM, T: number, id: string, repli: V3): V3 => {
  const a = acteur(d, T, id);
  return a ? teteDe(a) : repli;
};

/** Gros plan sur le cadran de l'appareil (main gauche de la mesureuse, cadran tourné vers l'avant) : vu de face, un peu de côté. */
function cadranGros(c: CtxGen): EtatM {
  const d = D(c);
  const m = acteur(d, c.T, "mes");
  const g: V3 = m ? mainG(m) : [21.8, 2.1, -1.2];
  const ry = m?.ry ?? 1.43;
  const fw: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const dr: V3 = [Math.cos(ry), 0, -Math.sin(ry)];
  const q = k(c);
  const dd = mel(1.8, 1.6, q);
  const pos: V3 = [g[0] + fw[0] * dd + dr[0] * 0.25, g[1] + 0.25, g[2] + fw[2] * dd + dr[2] * 0.25];
  return S(c, viser(pos, [g[0], g[1] + 0.05, g[2]], 40, 0.5, 0.5), { ...NET, focus: dist(pos, g) });
}

export const PLANS_MECHES = [
  // ================================================================ 1 — LA RÈGLE
  P("s1p1", "« Règle n°15 de la ville » (accroche) : sur la place au bord du lac, un enfant glisse sur les pavés ; sa mère, rousse, porte la main à sa bouche ; une mèche blanchit", 0, 0, (c) => trv(c, [-1.4, 2.6, 20.6], [-1.7, 2.55, 20.0], [-5.2, 1.5, 7.8], 46, 0.5, { ...NET, seuil: 1.4 }, { texte: 1 })),
  P("s1p2", "« Chaque fois que tu as peur pour quelqu'un » : vue large ; la place, les maisons à colombages, la ruelle qui monte vers la Maison du Calme sur la colline", 0, 6, (c) => trv(c, [9.0, 5.2, 30.0], [8.0, 5.6, 28.5], [-1.0, 7.0, -36.0], 46, 0.5)),
  P("s1p3", "« Une mèche de tes cheveux devient blanche » : la mère touche sa nouvelle mèche ; derrière elle, le panneau « RÈGLE N°15 »", 0, 14, (c) => trv(c, [-4.0, 2.4, 17.6], [-4.3, 2.4, 17.0], [-7.4, 1.8, 6.0], 44, 0.47, NET)),
  P("s2p1", "« Les adultes ont des mèches blanches » : trois adultes bavardent près de la fontaine, les cheveux striés de blanc", 1, 0, (c) => trv(c, [-2.8, 2.9, 8.2], [-3.2, 2.9, 7.6], [-6.2, 1.4, -3.4], 46, 0.46)),
  P("s2p2", "« Quand ta tête est toute blanche » : un vieux monsieur à la tête toute blanche quitte l'abri et va vers le bus blanc", 1, 6, (c) => trv(c, [4.4, 2.5, 17.0], [4.2, 2.5, 16.4], [3.0, 1.4, 3.6], 46, 0.46)),
  P("s2p3", "« Un bus blanc t'emmène » : les portes se ferment ; le bus aux vitres teintées démarre et monte la ruelle", 1, 12, (c) => trv(c, [10.6, 2.6, -5.0], [10.2, 2.7, -4.6], [1.4, 1.8, 1.6], 46, 0.46)),
  P("s2p4", "« … à la Maison du Calme » : sur la colline, la grande maison blanche aux volets blancs ; le bus monte vers elle", 1, 18, (c) => {
    const q = k(c);
    return vue(c, [mel(-3.0, -2.6, q), 3.0, mel(18.5, 17.5, q)], [0, CALME[1] + 2.0, CALME[2]], 32, 0.5);
  }),
  P("s3p1", "« Moi, je n'ai jamais eu une seule mèche blanche » : le narrateur (veste en jean, sweat rouge), cheveux noirs en bataille, à côté de son BMX vert", 2, 0, (c) => trv(c, [0.2, 2.2, 19.4], [-0.1, 2.2, 18.8], [-1.4, 1.35, NARR_PLACE[2]], 44, 0.46)),
  P("s3p2", "« Rien ne me fait peur » : contre-plongée ; debout au bord du toit de l'appentis de l'école, bras croisés", 2, 9, (c) => trv(c, [21.2, 1.6, -3.6], [21.3, 1.6, -3.2], [21.4, 3.8, 6.6], 48, 0.5)),
  P("s3p3", "« Je saute des toits » : il saute du toit dans le tas de feuilles mortes, qui explose", 2, 14, (c) => trv(c, [18.4, 3.1, -6.2], [18.6, 3.1, -5.8], [21.4, 2.6, 5.4], 48, 0.48)),
  P("s3p4", "« Je traverse le lac gelé » : bras écartés sur la glace ; la glace craque sous ses pieds", 2, 18, (c) => {
    const d = D(c);
    const v = suivi((T) => posDe(d, T, "narr", [TRAVERSEE[0][0], 0, TRAVERSEE[0][1]]), c.T, 0.3, c.T - c.t);
    return vue(c, [v[0] + 3.0, 2.1, v[2] + 7.6], [v[0] + 0.9, 1.2, v[2]], 46, 0.46);
  }),
  P("s3p5", "« Je dévale la colline à vélo » : il descend la ruelle à toute vitesse sur son BMX et dérape sur la place", 2, 23, (c) => {
    const d = D(c);
    const v = suivi((T) => posDe(d, T, "narr", [0.8, 0, -40]), c.T, 0.3, c.T - c.t);
    return vue(c, [4.2, 2.4, 6.0], [v[0], v[1] + 1.1, v[2]], 44, 0.47);
  }),
  // ================================================================ 4 — SACHA
  P("s4p1", "« Mon meilleur ami, Sacha » : dans la cour de l'école, le narrateur passe le bras autour des épaules de Sacha (cardigan beige, lunettes rondes, écharpe)", 3, 0, (c) => trv(c, [28.4, 2.0, 0.72], [28.0, 2.0, 0.72], [22.55, 1.15, 0.72], 46, 0.47)),
  P("s4p2", "« … et les cheveux presque blancs » : plan moyen sur Sacha ; ses cheveux presque tout blancs, deux mèches brunes", 3, 7, (c) => {
    const d = D(c);
    const h = tete(d, c.T, "sacha", [22.6, 1.9, 0.6]);
    const f: V3 = [Math.sin(1.7), 0, Math.cos(1.7)];
    return trv(c, [h[0] + f[0] * 4.5, 1.9, h[2] + f[2] * 4.5], [h[0] + f[0] * 4.2, 1.9, h[2] + f[2] * 4.2], [22.6, 1.3, 1.1], 40, 0.46);
  }),
  P("s4p3", "« À l'école, on l'appelle ‹ le vieux › » : les élèves se moquent de lui en sautillant ; Sacha, seul, tête basse, serre son livre", 3, 12, (c) => trv(c, [26.8, 2.8, 5.8], [26.4, 2.8, 5.4], [20.8, 1.2, -2.2], 46, 0.46)),
  P("s4p4", "« Arrête, s'il te plaît. Descends de là ! » : le narrateur fait l'équilibriste sur le toit de l'appentis ; Sacha, en bas, crie", 3, 20, (c) => trv(c, [24.3, 2.0, -5.7], [24.2, 2.05, -5.4], [23.4, 2.9, 6.0], 46, 0.5)),
  P("s4p5", "« Sacha a peur de tout » (plan serré) : une mèche brune de Sacha devient blanche ; il baisse la tête", 3, 28, (c) => {
    const d = D(c);
    const s = acteur(d, c.T, "sacha");
    const h = s ? teteDe(s) : ([23.4, 1.86, 3.3] as V3);
    const ry = s?.ry ?? 2.3;
    const q = k(c);
    const dd = mel(4.2, 3.8, q);
    const pos: V3 = [h[0] + Math.sin(ry) * dd, h[1] + 0.55, h[2] + Math.cos(ry) * dd];
    return S(c, viser(pos, [h[0], h[1] - 0.15, h[2]], 40, 0.5, 0.42), { focus: dd, ouverture: 0.0008, flou: 0.006 });
  }),
  P("s5p1", "« Lundi, la mesureuse est venue » : grande, long manteau blanc cassé, chignon gris argent, gants blancs ; elle entre par la grille de la cour", 4, 0, (c) => trv(c, [26.7, 2.8, -7.8], [26.4, 2.8, -7.4], [19.6, 1.4, 0.0], 42, 0.46)),
  P("s5p2", "« … avec son peigne d'argent » : elle passe le peigne d'argent géant dans les cheveux de Sacha", 4, 6, (c) => trv(c, [26.0, 2.5, -5.4], [25.7, 2.5, -5.1], [21.6, 2.0, -0.7], 44, 0.45)),
  P("s5p3", "« Quatre-vingt-dix-neuf pour cent » (plan serré) : elle lève l'appareil ; l'aiguille du cadran file jusqu'à 99 %", 4, 9, (c) => cadranGros(c)),
  // Correctif QC (lot 30) : l'ancien plan de profil mélangeait la mesureuse penchée, Sacha et le narrateur (son bras tendu, le peigne
  // et l'appareil passent devant la tête de Sacha : tout plan rapproché est bouché). Plan large de trois quarts, côté appareil,
  // caméra basse : le bras levé passe au-dessus de la tête de Sacha, dont on voit le visage.
  P("s5p4", "« Encore une mèche, et tu pars à la Maison du Calme » : plan large de trois quarts, caméra basse : la mesureuse penchée sur Sacha, terrifié", 4, 12, (c) => {
    const d = D(c);
    const hs = tete(d, c.T, "sacha", [22.31, 1.87, -0.61]);
    const hm = tete(d, c.T, "mes", [20.99, 2.58, -0.79]);
    const hn = tete(d, c.T, "narr", [22.01, 1.88, 1.47]);
    void hn;
    const look: V3 = [(hs[0] * 2 + hm[0]) / 3, (hs[1] * 2 + hm[1]) / 3 - 0.3, (hs[2] * 2 + hm[2]) / 3];
    const dd = mel(7.0, 6.3, k(c));
    const pos: V3 = [hs[0] - 0.6 * dd, 1.55, hs[2] - 0.8 * dd];
    return S(c, viser(pos, look, 46, 0.5, 0.45), { focus: dist(pos, hs), ouverture: 0.0004, flou: 0.004 });
  }),
  P("s6p1", "« Le soir, j'ai trouvé son carnet » : la chambre de Sacha, la lampe de bureau allumée ; le narrateur trouve un carnet bleu sur le bureau", 5, 0, (c) => trv(c, [303.0, 2.5, 2.4], [302.7, 2.45, 2.1], [299.9, 1.1, -1.6], 50, 0.46)),
  P("s6p2", "« Chaque mèche avait une date » : par-dessus son épaule, il ouvre le carnet ; des mèches blanches scotchées, une date sous chacune", 5, 6, (c) => trv(c, [301.6, 2.35, -0.6], [301.4, 2.3, -0.9], [CARNET[0], CARNET[1], CARNET[2]], 46, 0.5)),
  P("s6p3", "« Le toit. Le lac. Le vélo. » (plan serré) : les pages tournent ; sous chaque mèche, un petit dessin : le toit, le lac, le vélo", 5, 11, (c) => {
    const pos: V3 = [CARNET[0] + 0.05, CARNET[1] + 1.84, CARNET[2] + 0.38];
    return S(c, viser(pos, [CARNET[0] - 0.05, CARNET[1], CARNET[2]], 34, 0.5, 0.5), { ...NET, expo: 0.85, bloom: 0.15, focus: dist(pos, CARNET) });
  }),
  P("s6p4", "« Toutes mes bêtises » : il pivote sur sa chaise, le carnet ouvert, la main sur la bouche", 5, 17, (c) => trv(c, [298.4, 2.0, 2.2], [298.5, 2.0, 2.0], [300.4, 1.2, -2.0], 46, 0.47)),
  P("s6p5", "« Ses cheveux ne sont pas blancs de peur » : debout au milieu de la chambre, le carnet dans les mains", 5, 20, (c) => trv(c, [299.4, 2.1, 2.6], [299.5, 2.1, 2.3], [301.1, 1.25, -1.7], 46, 0.47)),
  P("s6p6", "« Ils sont blancs à cause de moi » (plan serré) : le choc ; ses yeux s'écarquillent, une larme", 5, 28, (c) => {
    const d = D(c);
    const n = acteur(d, c.T, "narr");
    const h = n ? teteDe(n) : [301.15, 2.1, -1.75] as V3;
    const ry = n?.ry ?? 2;
    const q = k(c);
    const dd = mel(2.3, 1.9, q);
    const pos: V3 = [h[0] + Math.sin(ry) * dd, h[1] + 0.05, h[2] + Math.cos(ry) * dd];
    return S(c, viser(pos, [h[0], h[1] - 0.2, h[2]], 40, 0.5, 0.42), { focus: dd, ouverture: 0.0009, flou: 0.006 });
  }),
  P("s6p7", "« Chaque fois que j'ai risqué ma vie » : plan large ; seul au milieu de la chambre, le carnet ouvert, sous la lampe", 5, 35, (c) => trv(c, [298.0, 2.6, 2.5], [298.3, 2.6, 2.4], [300.6, 1.2, -1.6], 50, 0.46)),
  P("s6p8", "« … il a eu peur à ma place » : la porte de la chambre s'ouvre ; la lumière du couloir ; Sacha apparaît", 5, 42, (c) => trv(c, [298.6, 2.2, -2.4], [298.8, 2.2, -2.2], [302.0, 1.2, 1.8], 48, 0.46)),
  P("s6p9", "« Si tu tombes, qui aura peur pour toi ? » : Sacha, sur le seuil, les yeux humides, parle doucement à son ami", 5, 49, (c) => {
    const d = D(c);
    const h = tete(d, c.T, "sacha", [302.1, 1.88, 2.2]);
    return trv(c, [300.0, 2.3, -2.75], [300.1, 2.28, -2.6], [h[0] - 0.1, h[1] - 0.6, h[2]], 44, 0.47);
  }),
  P("s7p1", "« Cette nuit-là » : dans sa chambre, de nuit, à la fenêtre ; au loin sur la colline, la Maison du Calme illuminée", 6, 0, (c) => {
    void POS_FEN;
    return trv(c, [-13.0, 7.45, -38.8], [-12.95, 7.4, -39.0], [-11.75, 8.5, -42.4], 40, 0.46);
  }),
  P("s7p2", "« J'ai eu peur pour quelqu'un » : vu du dehors, son visage à la fenêtre, éclairé par la lune ; des cernes", 6, 6, (c) => {
    const f = FEN_CHAMBRE;
    return trv(c, [f[0] + 0.8, f[1] + 0.2, f[2] - 7.2], [f[0] + 0.7, f[1] + 0.2, f[2] - 6.8], [f[0] + 0.1, f[1] - 0.35, f[2] + 0.75], 42, 0.46);
  }),
  P("s7p3", "« Au matin, dans le miroir » : la salle de bains au petit matin ; il entre, les yeux encore gonflés, et va jusqu'au lavabo", 6, 11, (c) => trv(c, [SDB[0] + 2.2, ETAGE_Y + 2.75, NARR.cz - NARR.p + 0.55], [SDB[0] + 2.1, ETAGE_Y + 2.7, NARR.cz - NARR.p + 0.65], [MIROIR[0] + 0.1, ETAGE_Y + 0.9, MIROIR[2] - 1.9], 58, 0.47)),
  P("s7p4", "« … ma première mèche blanche » (plan serré, depuis le miroir) : une mèche blanche est apparue dans ses cheveux noirs ; il la touche, bouche bée", 6, 16, (c) => {
    const p = POS_MIROIR;
    const pos: V3 = [p[0] + 0.15, p[1] + 2.05, MIROIR[2] - 0.3];
    return S(c, viser(pos, [p[0], p[1] + 1.85, p[2]], 46, 0.5, 0.42), { focus: dist(pos, [p[0], p[1] + 1.9, p[2]]), ouverture: 0.0006, flou: 0.005 });
  }),
  // ================================================================ 8 — DEVANT LE BUS
  P("s8p1", "« Devant le bus » : au petit matin, le bus blanc garé ; Sacha, sa valise à la main, devant la mesureuse ; le narrateur arrive en courant", 7, 0, (c) => trv(c, [13.8, 3.0, 4.3], [13.4, 3.0, 4.2], [4.1, 1.4, 1.4], 50, 0.47)),
  P("s8p2", "« … a repassé son peigne dans ses cheveux » : le peigne d'argent dans les cheveux de Sacha", 7, 5, (c) => trv(c, [12.2, 2.8, 2.85], [11.9, 2.8, 2.75], [3.6, 1.7, 0.0], 40, 0.46)),
  P("s8p3", "« Quatre-vingt-dix-huit pour cent » (plan serré) : le cadran redescend : 98 %", 7, 12, (c) => cadranGros(c)),
  P("s8p4", "« Une mèche est redevenue brune » (plan serré) : sur la tête de Sacha, une mèche blanche redevient brune ; il sourit", 7, 15, (c) => {
    const d = D(c);
    const s = acteur(d, c.T, "sacha");
    const h = s ? teteDe(s) : ([3.0, 1.88, 0.6] as V3);
    void s;
    const q = k(c);
    // Correctif QC (lot 30) : caméra côté narrateur (le bras de la mesureuse masquait le visage), plus basse : le visage et la mèche
    const dd = mel(2.3, 2.1, q);
    const pos: V3 = [h[0] + Math.sin(1.05) * dd, h[1] + 0.65, h[2] + Math.cos(1.05) * dd];
    return S(c, viser(pos, [h[0], h[1] - 0.2, h[2]], 42, 0.5, 0.45), { focus: dist(pos, h), ouverture: 0.0008, flou: 0.006 });
  }),
  P("s8p5", "« Celle du toit » : le narrateur montre au loin le toit de l'appentis ; Sacha le regarde", 7, 20, (c) => trv(c, [10.3, 2.3, 4.1], [10.0, 2.3, 4.0], [3.7, 1.5, 1.0], 46, 0.46)),
  P("s8p6", "« J'ai promis de ne plus y monter » : la main sur le cœur ; la mesureuse remonte dans le bus, qui repart vide", 7, 23, (c) => trv(c, [9.0, 2.6, -3.8], [8.7, 2.6, -3.5], [3.5, 1.4, 1.2], 48, 0.46)),
  P("s8p7", "« Pas abonné ? La ville t'efface. » : plan calme ; en haut, l'affiche « RÈGLE N°16 / DEMAIN » sur une façade ; le pavé vide en bas", 7, 30, (c) => {
    const a = AFFICHE16;
    return trv(c, [a[0] + 0.6, 4.2, a[2] + 16.5], [a[0] + 0.5, 4.2, a[2] + 16.0], [a[0], a[1] - 1.6, a[2]], 46, 0.3, NET);
  }),
  P("s8p8", "« Règle n°16, demain. » : l'affiche « RÈGLE N°16 / DEMAIN » se rapproche", 7, 36, (c) => {
    const a = AFFICHE16;
    return trv(c, [a[0] + 0.2, 2.9, a[2] + 9.0], [a[0] + 0.1, 3.1, a[2] + 7.8], [a[0], a[1] - 0.9, a[2]], 44, 0.36, NET);
  }),
  P("s8p9", "« Et toi, qui a déjà eu peur pour toi ? » : les deux amis côte à côte sur le quai, chacun sa mèche blanche ; le lac gelé derrière eux", 7, 39, (c) => {
    const m: V3 = [(DUO[0][0] + DUO[1][0]) / 2, 0, DUO[0][2]];
    return trv(c, [m[0] + 0.15, 2.3, m[2] - 7.4], [m[0] + 0.1, 2.35, m[2] - 6.6], [m[0] + 0.4, 1.25, m[2]], 44, 0.47);
  }),
];
void SACHA_COUR;
void SACHA_BUS;
void TAS;
void PANNEAU15;
void toitAppentis;
void APPENTIS;
void E;
void solY;
