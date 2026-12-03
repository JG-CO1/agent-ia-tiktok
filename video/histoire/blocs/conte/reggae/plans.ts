/**
 * « Reggae » — mise en scène plan par plan (récit : histoires/recits/reggae-remede.json). Chaque plan démarre sur un mot [scène, mot]
 * (scène 1 = indice 0 ; la coupe tombe 0,06 s avant le mot). Cinq lieux : la rue tropicale et sa place (scènes 1, 2), la maison jaune
 * (scènes 3, 4), la rue sous la pluie (scène 5), la ruelle et l'escalier de béton (scène 6), la salle souterraine (scènes 7 à 9).
 * Révélations : (a) les silhouettes noires sans visage (31,6 s) puis leurs « tristesses » bleues transformées en danse (36,3 → 38,1 s) ;
 * (b) le DJ désigne le coin des silhouettes figées (40,9 → 42,0 s) ; (c) la petite silhouette s'allume : c'est le chien (44,7 s) ;
 * (d) le DJ qui change tout (« transformées en danse »). Dernier plan : explosion de confettis, image figée et « TON REMÈDE ? ».
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { es, mz, pl, ru, sa } from "./monde";
import { acteurAff, chienDe, type Lieu } from "./Decor";
import { mainFin } from "./poses";

type Ev = Record<string, number>;
const R = (x: number, y: number, z: number): V3 => ru([x, y, z]);
const MZ = (x: number, y: number, z: number): V3 => mz([x, y, z]);
const PL = (x: number, y: number, z: number): V3 => pl([x, y, z]);
const ES = (x: number, y: number, z: number): V3 => es([x, y, z]);
const SA = (x: number, y: number, z: number): V3 => sa([x, y, z]);
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const NOIR = (c: { T: number }, d: { finNarration: number }) => lisse(entre(c.T, d.finNarration - 0.02, d.finNarration + 0.14));
/** Éclat bref : monte juste avant t0, retombe en `dur`. */
const eclat = (T: number, t0: number, amp: number, dur = 0.14) => amp * entre(T, t0 - 0.03, t0) * (1 - entre(T, t0 + 0.02, t0 + dur));

/** Point dans le repère de l'acteur DESSINÉ (cap retouché) : +z devant lui. */
function relA(c: { T: number; data: unknown }, id: string, v: V3): V3 {
  const a = acteurAff(D(c as never), id, c.T);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
}
/** Gros plan de visage devant l'acteur dessiné. */
function faceAff(c: { T: number; p: number; data: unknown }, id: string, dist: [number, number], haut = 2.6, cote = 0, fov = 34, cible = 2.4, sy = 0.4): Cam {
  const k = lisse(c.p);
  return viser(relA(c, id, [cote, haut, mel(dist[0], dist[1], k)]), relA(c, id, [0, cible, 0]), fov, 0.5, sy);
}
/** Position du téléphone dessiné dans la main du narrateur (même décalage que Decor). */
function phoneP(c: { T: number; data: unknown }): V3 {
  const a = acteurAff(D(c as never), "nar", c.T);
  if (!a) return [0, 0, 0];
  const o = mainFin(a.p, a.ry, a.echelle, a.pose, -1).o;
  return [o[0] + 0.1, o[1] + 0.55, o[2] + 0.25];
}
/** Position du chien dessiné (repli : point donné). */
function chienP(c: { T: number; data: unknown }, repli: V3, h = 0.9): V3 {
  const e = chienDe(D(c as never), c.T);
  return e ? [e.p[0], e.p[1] + h, e.p[2]] : repli;
}

// ------------------------------------------------------------------ Ambiances par lieu
const FOND: Record<Lieu, [[string, number, number], string]> = {
  rue: [["#FFB27A", 100, 440], "#FFB27A"],
  maison: [["#FFB27A", 100, 440], "#FFB27A"],
  pluie: [["#7C8798", 28, 170], "#7C8798"],
  escalier: [["#0B1712", 16, 62], "#0B1712"],
  salle: [["#120822", 55, 230], "#120822"],
};
function etat(c: { T: number; data: unknown }, lieu: Lieu, cam: Cam, vignette = 0.4, extra: Partial<EtatConte> = {}): EtatConte {
  const ev = evD(c);
  const d = D(c as never);
  const T = c.T;
  const [brouillard, ciel] = FOND[lieu];
  // éclats : [couleur, intensité]
  const f: Array<[string, number]> = [
    ["#FFF3D0", eclat(T, d.mot(0, 14), 0.4, 0.2)],
    ["#7CFF9A", eclat(T, ev.allume, 0.22, 0.14)],
    ["#FFE2A0", eclat(T, ev.musique, 0.4, 0.22)],
    ["#10131C", eclat(T, ev.coupure, 0.55, 0.22)],
    ["#FF8CE0", eclat(T, ev.transforme, 0.3, 0.24)],
    ["#FFF0C8", eclat(T, ev.lit, 0.3, 0.26)],
    ["#FFF1CC", eclat(T, ev.final, 0.5, 0.3)],
  ];
  const mx = f.reduce((a, b) => (b[1] > a[1] ? b : a), ["#FFFFFF", 0] as [string, number]);
  const noir = NOIR(c as { T: number }, d);
  const fx = { vignette, ...(mx[1] > 0.01 ? { flash: [mx[0], Math.min(0.95, mx[1])] as [string, number] } : {}), ...(noir > 0.001 ? { noir } : {}), ...(extra.fx ?? {}) };
  return { cam, brouillard, ciel, ...extra, fx };
}
/** Petit tremblement sur les grosses basses (début de la musique, bond du chien, explosion finale). */
function sec(c: { T: number; data: unknown }, cam: Cam): Cam {
  const ev = evD(c);
  let a = 0;
  for (const [cle, amp] of [["musique", 0.05], ["bond1", 0.03], ["final", 0.09], ["transforme", 0.04]] as Array<[string, number]>) {
    const u = c.T - ev[cle];
    if (u >= -0.01 && u < 0.45) a += amp * Math.exp(-Math.max(0, u) * 11);
  }
  return a < 0.002 ? cam : { ...cam, pos: plus(cam.pos, secousse(c.T, a)) };
}
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const RUE = "rue tropicale aux maisons cubiques jaunes, vertes, rouges et turquoise, palmiers, guirlandes rouge-jaune-vert, piles d'enceintes";
const PLACE = "place ronde sous le panneau géant « TRISTE = REGGAE OBLIGATOIRE »";
const MAIS = "maison cubique jaune, véranda, jardin, enceinte posée sur une caisse";
const PLUIE = "rue grise sous la pluie, lampadaires pâles, flaques, boutique « REGGAE SHOP » fermée";
const ESCAL = "escalier de béton froid descendant vers une porte métallique, ampoules vertes qui grésillent";
const SALLE = "salle souterraine violet sombre : mur de LED, estrade du DJ, lasers vert-jaune-rouge, fumée, centaines de silhouettes noires";

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, quand tu es triste, tu dois écouter du reggae. C'est la loi. »
  P("s01p1", t(`${RUE} sous un ciel orange-rose`, "habitants colorés qui dansent, minuscule narrateur au capuchon vert qui marche dans la rue", "il avance sous les guirlandes, des anneaux sonores sortent des enceintes", "plongée aérienne qui descend sur la rue", "grand soleil bas, ciel orange et rose", "poussière dorée, anneaux d'ondes, guirlandes", "reggae lointain, foule, basse feutrée"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", sec(c, viser(mel3(R(-18, 44, 118), R(-5, 14, 86), k), mel3(R(0, 5, 46), R(0, 8, 32), k), mel(62, 52, k), 0.5, 0.46)), 0.35);
  }),
  P("s01p2", t(`${RUE}, panneau géant au-dessus de la rue`, "le narrateur (20 ans, sweat vert, capuche relevée) marche, chien roux à ses pieds", "il lève un sourcil, sceptique, sous les mots « TRISTE = REGGAE »", "plan taille depuis le trottoir, léger travelling", "soleil rasant, halo chaud sur le panneau", "poussière dorée", "reggae lointain, pas du narrateur"), 0, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(1.6, 3.5, 35), R(1.0, 3.1, 30.5), k), relA(c, "nar", [0, mel(4.6, 3.6, k), 2.2]), mel(54, 48, k), 0.5, 0.45), 0.38);
  }),
  P("s01p3", t(`${RUE} : trottoirs bondés de danseurs`, "une quinzaine d'habitants colorés (jaune, rouge, vert, turquoise) qui dansent le skank", "ils balancent les bras en rythme, sourire aux lèvres", "travelling avant au milieu de la rue, sur la basse", "contre-jour doré", "anneaux d'ondes, notes qui montent", "basse reggae, foule, rires"), 0, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", sec(c, viser(mel3(R(-1.2, 2.3, 78), R(-0.4, 2.7, 62), k), R(0, 3.3, 44), mel(56, 50, k), 0.5, 0.44)), 0.36);
  }),
  P("s01p4", t(`${PLACE}, rue tropicale`, "le panneau géant (texte lisible), le narrateur minuscule dessous", "le mot « LOI » claque : flash et enceintes qui pulsent", "plan large frontal sur le panneau, poussée lente", "soleil couchant, flash chaud", "flash blanc, anneaux, secousse", "coup de basse sur « loi »"), 0, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(0, 6.2, 66), R(0, 6.8, 60), k), R(0, 11.4, 26), mel(58, 55, k), 0.5, 0.45), 0.32);
  }),

  // ======================= SCÈNE 2 — « Pas de médicaments, pas de psychologue : une basse, une guitare et ça repart. Au début, je trouvais ça ridicule. »
  P("s02p1", t("banc de la rue tropicale, palmier, enceinte empilée derrière", "une femme en rose assise, qui pleure (larmes, épaules qui sautent)", "elle essuie ses yeux, la tête basse", "gros plan de face, un peu au-dessus, fixe", "lumière chaude du soir sur le visage", "poussière dorée", "reggae très lointain, reniflement"), 1, 0, (c) => etat(c, "rue", faceAff(c, "fem", [5.2, 4.4], 2.1, 0.0, 42, 2.0, 0.42), 0.4)),
  P("s02p2", t(RUE, "le narrateur qui marche vers nous, chien à sa gauche, la femme en larmes à l'arrière-plan", "il hausse les épaules : pas de pilules, pas de psy", "plan taille de face qui recule devant lui", "soleil bas en contre-jour", "poussière dorée", "pas, reggae lointain"), 1, 3, (c) => etat(c, "rue", faceAff(c, "nar", [5.4, 4.6], 2.7, -0.5, 42, 2.1, 0.45), 0.38)),
  P("s02p3", t("trottoir près du banc, pile d'enceintes", "le bassiste (casquette rouge, haut jaune) joue sa ligne de basse", "il tape du pied, le sourire large, la basse chaude", "plan américain sur le côté, léger travelling", "lumière dorée rasante", "notes de musique qui s'envolent", "ligne de basse reggae (musique démarre)"), 1, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(relA(c, "bass", [mel(2.6, 2.2, k), 2.5, mel(4.2, 3.6, k)]), relA(c, "bass", [0, 1.9, 0]), 42, 0.5, 0.44), 0.38);
  }),
  P("s02p4", t("trottoir près du banc, palmier", "la guitariste (bandeau vert, haut rouge) gratte sur le contretemps", "skank de guitare : coups secs sur le temps faible", "plan américain sur le côté, léger travelling", "lumière dorée rasante", "notes de musique", "guitare reggae sur le contretemps"), 1, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(relA(c, "guit", [mel(-2.6, -2.2, k), 2.5, mel(4.2, 3.6, k)]), relA(c, "guit", [0, 1.9, 0]), 42, 0.5, 0.44), 0.38);
  }),
  P("s02p5", t("banc de la rue tropicale, enceintes pulsantes", "la femme en rose se lève du banc et se met à danser", "les larmes se changent en sourire, ses bras s'ouvrent", "contre-plongée de face qui s'élève avec elle", "lumière chaude, anneaux d'ondes", "anneaux sonores, notes", "basse et guitare à plein, rire"), 1, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", sec(c, viser(relA(c, "fem", [0.4, mel(1.4, 2.8, k), mel(4.8, 4.2, k)]), relA(c, "fem", [0, mel(2.0, 2.6, k), 0]), 50, 0.5, 0.44)), 0.36);
  }),
  P("s02p6", t(RUE, "le narrateur et son chien roux au collier rouge, tenu en laisse", "il regarde les danseurs, bras croisés, pas convaincu ; le chien remue la queue", "plan moyen de face, léger travelling arrière", "soleil bas, flare doré", "poussière dorée", "reggae, pas, halètement du chien"), 1, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(relA(c, "nar", [mel(0.9, 0.6, k), 2.6, mel(6.6, 5.8, k)]), relA(c, "nar", [0.8, 1.6, 0.3]), 50, 0.5, 0.46), 0.38);
  }),
  P("s02p7", t(RUE, "gros plan sur le narrateur sceptique (sourcils levés, capuche)", "il lève les yeux au ciel : « ridicule »", "gros plan de face, serré", "soleil bas sur la joue", "poussière dorée, profondeur de champ", "reggae lointain, soupir"), 1, 18, (c) => etat(c, "rue", faceAff(c, "nar", [4.9, 4.1], 2.7, 0, 34, 2.45, 0.42), 0.42)),

  // ======================= SCÈNE 3 — « Jusqu'au jour où j'ai vu mon voisin pleurer devant sa maison. Une enceinte s'est allumée toute seule et du reggae a commencé. »
  P("s03p1", t(`${MAIS}, trottoir et chaussée`, "le narrateur arrive à pied par le trottoir, de profil", "il avance, la laisse à la main, le chien à son côté", "plan large, travelling qui le suit depuis la chaussée", "ciel orange, façade jaune", "poussière dorée", "pas, oiseaux, silence tropical"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(MZ(-4.5, 3.0, 18.5), MZ(-6, 2.8, 16.6), k), relA(c, "nar", [0, 2.1, 1.2]), mel(52, 50, k), 0.5, 0.45), 0.36);
  }),
  P("s03p2", t("trottoir devant la maison jaune", "le narrateur tourne la tête vers le jardin", "il ralentit, intrigué, le chien s'assoit", "gros plan de face qui recule", "lumière chaude rasante", "—", "pas qui s'arrêtent"), 2, 3, (c) => etat(c, "maison", faceAff(c, "nar", [6.4, 5.6], 2.7, -0.3, 42, 2.3, 0.44), 0.38)),
  P("s03p3", t("jardin devant la maison jaune, clôture", "le voisin (50 ans, moustache, chemise à fleurs) pleure, les mains sur le visage", "épaules qui tremblent, larmes", "plan taille de face, fixe", "soleil rasant, ciel orange", "poussière dorée", "sanglots étouffés"), 2, 7, (c) => etat(c, "maison", faceAff(c, "voisin", [8.6, 7.4], 3.7, -1.5, 40, 2.3, 0.42), 0.4)),
  P("s03p4", t(MAIS, "le voisin au jardin, le narrateur sur le trottoir à gauche", "le voisin pleure devant chez lui, l'enceinte éteinte derrière", "plan large qui glisse vers l'enceinte", "soleil bas, façade jaune", "—", "silence, sanglots, vent léger"), 2, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(MZ(-4, 6.6, 18.5), MZ(1.5, 5.2, 16.5), k), mel3(MZ(-2.4, 2.2, 5.5), MZ(4.4, 2.4, 2.4), k), mel(50, 44, k), 0.5, 0.44), 0.38);
  }),
  P("s03p5", t("véranda de la maison jaune, enceinte sur une caisse", "l'enceinte (LED) s'allume toute seule", "la LED passe au vert, le cône vibre, l'anneau sonore naît", "plan serré sur l'enceinte, poussée lente", "lueur verte de la LED sur la façade jaune", "flash vert, anneau d'onde", "clic, bourdonnement, grésillement qui monte"), 2, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(MZ(6.4, 3.6, 13.6), MZ(5.8, 3.3, 11.8), k), MZ(4.7, 2.5, 1.9), mel(44, 38, k), 0.5, 0.44), 0.38);
  }),
  P("s03p6", t(`${MAIS}, jardin`, "le voisin (au centre), l'enceinte (à droite), le narrateur hors champ", "le reggae démarre : l'enceinte pulse, le voisin lève la tête, stupéfait, puis ses épaules se balancent", "plan large légèrement de biais qui s'approche du voisin sur le premier temps", "ciel orange, halo orange de l'enceinte", "flash chaud, anneaux d'ondes, notes", "BASSE qui démarre, secousse"), 2, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", sec(c, viser(mel3(MZ(-3.8, 3.3, 17.5), MZ(-3.2, 3.1, 13.2), k), mel3(MZ(-0.4, 2.3, 4.2), relA(c, "voisin", [0, 2.3, 0]), k), mel(58, 44, k), 0.5, 0.45)), 0.34);
  }),

  // ======================= SCÈNE 4 — « En dix secondes, il dansait avec son aspirateur. »
  P("s04p1", t(`${MAIS}, jardin`, "le voisin danse en tenant son aspirateur par le tuyau, comme un cavalier", "il tourne et se balance, large sourire", "plan large qui suit la danse", "soleil bas orangé", "notes, anneaux", "reggae, tuyau qui claque"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(mel3(MZ(1.2, 4.0, 17.5), MZ(-0.4, 3.4, 15), k), relA(c, "voisin", [0, 2.0, 0]), mel(60, 56, k), 0.5, 0.45), 0.34);
  }),
  P("s04p2", t(`${MAIS}, jardin`, "le voisin et l'aspirateur rouge qui glisse derrière lui", "valse déchaînée, le tuyau tournoie", "plan moyen en travelling latéral depuis la chaussée", "soleil bas, ombres longues", "notes de musique", "reggae, rires, roulettes de l'aspirateur"), 3, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", sec(c, viser(mel3(MZ(7.0, 3.1, 14.5), MZ(3.2, 3.0, 13.0), k), relA(c, "voisin", [0, 2.2, 0]), mel(46, 44, k), 0.5, 0.44)), 0.36);
  }),
  P("s04p3", t("jardin devant la maison jaune", "le voisin riant aux éclats, l'aspirateur levé comme un partenaire", "il fait tournoyer l'aspirateur au rythme de la basse", "plan taille de face au-dessus de la clôture, légère poussée", "contre-jour doré", "notes, anneaux d'ondes", "reggae à fond, rire"), 3, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "maison", viser(relA(c, "voisin", [mel(1.6, 1.0, k), 3.3, mel(8.2, 7.0, k)]), relA(c, "voisin", [0, 2.3, 0]), 44, 0.5, 0.46), 0.36);
  }),

  // ======================= SCÈNE 5 — « Mais un soir, j'ai perdu mon chien. J'étais dévasté. J'ai lancé ma playlist, mais aucune musique ne démarrait. »
  P("s05p1", t(PLUIE, "le narrateur seul, le chien qui détale vers la ruelle", "il baisse la tête sous la pluie ; le chien file et disparaît", "plan large depuis le côté de la rue, léger travelling", "lueur pâle des lampadaires, ciel gris", "pluie, flaques, désaturation grise", "pluie, pas du chien, silence qui s'installe"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "pluie", viser(mel3(PL(-6.5, 5.0, 8.5), PL(-5.5, 4.2, 6.5), k), PL(5.0, 1.8, -6), mel(60, 56, k), 0.5, 0.45), 0.5);
  }),
  P("s05p2", t(PLUIE, "le narrateur qui regarde l'endroit où le chien a disparu", "il perd le chien des yeux, bouche entrouverte, la laisse vide pend", "plan poitrine de face, fixe", "lumière froide, reflets de flaques", "pluie, vignette, désaturation", "la musique se COUPE net, silence, pluie"), 4, 3, (c) => etat(c, "pluie", faceAff(c, "nar", [6.2, 5.4], 2.8, 0.4, 40, 2.3, 0.44), 0.5)),
  P("s05p3", t(PLUIE, "le narrateur, seul, la laisse vide, la rue vide", "il s'affaisse, épaules basses, tête baissée", "plan large en contre-plongée légère, travelling arrière", "lampadaire éteint, gris bleuté", "pluie, désaturation", "pluie seule, un souffle"), 4, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "pluie", viser(relA(c, "nar", [mel(-3.4, -2.6, k), mel(1.7, 1.9, k), mel(4.8, 4.2, k)]), relA(c, "nar", [0, 2.0, 0]), 46, 0.5, 0.45), 0.55);
  }),
  P("s05p4", t(PLUIE, "le narrateur qui sort son téléphone, pluie sur l'écran", "il cherche sa playlist, le pouce tremble", "plan moyen de face qui s'approche", "lueur bleutée de l'écran", "pluie, vignette", "pluie, clic de téléphone"), 4, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, "pluie", viser(relA(c, "nar", [mel(-1.8, -1.4, k), 2.8, mel(6.4, 5.4, k)]), relA(c, "nar", [-0.2, 2.1, 0.8]), 42, 0.5, 0.45), 0.5);
  }),
  P("s05p5", t(PLUIE, "l'écran du téléphone (playlist), le narrateur derrière", "son pouce lance la lecture : rien ne se passe, puis l'écran passe à l'erreur", "gros plan sur l'écran, légère poussée", "lueur de l'écran, froide", "pluie, reflet, vignette", "tap du pouce, silence de plomb"), 4, 12, (c) => {
    const k = lisse(c.p);
    const ph = phoneP(c);
    return etat(c, "pluie", viser(relA(c, "nar", [mel(-0.9, -0.7, k), mel(3.1, 3.0, k), mel(5.0, 4.2, k)]), ph, mel(40, 36, k), 0.5, 0.3), 0.5);
  }),
  P("s05p6", t(PLUIE, "le téléphone « AUCUN SON · Lecture impossible » à côté du visage du narrateur effondré", "il fixe l'écran, rien ne démarre, il serre les dents", "plan moyen de face, légère poussée", "lueur froide, gris-bleu", "pluie, vignette forte, désaturation", "silence, pluie, un souffle tremblant"), 4, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "pluie", viser(relA(c, "nar", [mel(-1.2, -0.8, k), 2.8, mel(6.2, 5.0, k)]), relA(c, "nar", [-0.2, 2.15, 0.6]), 40, 0.5, 0.45), 0.55);
  }),

  // ======================= SCÈNE 6 — « Alors je suis allé chercher la source du son, sous la vieille station de radio. »
  P("s06p1", t(PLUIE, "le narrateur qui lève la tête vers la ruelle, un son lointain qui filtre", "il tend l'oreille, la capuche mouillée, puis son regard se durcit", "plan poitrine de face, léger travelling arrière", "lueur colorée au fond de la ruelle derrière lui", "pluie, lueur qui pulse sur le temps", "basse sourde, très lointaine, qui revient"), 5, 0, (c) => etat(c, "pluie", faceAff(c, "nar", [5.8, 5.0], 2.8, 0.3, 42, 2.3, 0.44), 0.5)),
  P("s06p2", t("ruelle étroite sous la pluie, murs de briques, lueur colorée au fond", "le narrateur court vers la lueur, vu de dos", "il avance en fixant le fond de la ruelle, la capuche trempée", "plan derrière lui qui le suit dans la ruelle", "lueur verte et rose au fond, gris autour", "pluie, brume, reflets dans les flaques", "pas dans les flaques, basse qui grandit"), 5, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "pluie", viser(relA(c, "nar", [mel(0.6, 0.4, k), mel(3.4, 3.0, k), mel(-6.2, -5.4, k)]), relA(c, "nar", [0, 2.0, 12]), mel(54, 50, k), 0.5, 0.46), 0.5);
  }),
  P("s06p3", t(ESCAL, "le narrateur qui descend les marches", "il s'enfonce vers la porte, main sur la rampe", "plongée depuis le haut de l'escalier, légère descente", "lumière verte des ampoules, seuil lumineux tout en bas", "poussière, grésillement des ampoules", "pas dans le béton, écho, basse plus forte"), 5, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "escalier", viser(mel3(ES(0.2, 13.9, 22.8), ES(0.2, 12.6, 21.4), k), ES(0, 5.0, 4), mel(58, 54, k), 0.5, 0.45), 0.5);
  }),
  P("s06p4", t(ESCAL, "la porte métallique et la plaque « STATION DE RADIO », le narrateur qui arrive", "il s'arrête devant la porte, la lueur verte filtre", "plan large de l'escalier vers la porte et la plaque", "vert froid, seuil lumineux", "poussière, grésillement", "basse derrière la porte, écho"), 5, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "escalier", viser(mel3(ES(1.6, 6.8, 12.2), ES(1.2, 6.2, 10.2), k), ES(0, mel(5.4, 5.8, k), 0), mel(62, 58, k), 0.5, 0.45), 0.5);
  }),

  // ======================= SCÈNE 7 — « Et là, j'ai découvert des centaines de silhouettes qui dansaient dans le noir. Elles n'avaient pas de visage. »
  P("s07p1", t(`${SALLE} (palier de la porte)`, "le narrateur en silhouette à contre-jour dans la porte lumineuse", "il franchit le seuil, la lumière blanche derrière lui", "plan fixe depuis l'intérieur vers la porte, poussée très lente", "contre-jour blanc de la porte, salle violette", "fumée, halo de la porte", "porte qui s'ouvre, BASSE qui jaillit"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(2.4, 6.4, 53.5), SA(1.2, 6.2, 55.5), k), SA(0, 6.0, 68), mel(46, 42, k), 0.5, 0.46), 0.4);
  }),
  P("s07p2", t(SALLE, "le narrateur de dos sur le palier, la salle immense devant lui", "il découvre la foule noire qui danse", "plan par-dessus l'épaule depuis l'embrasure, vers le fond", "lasers vert-jaune-rouge, mur de LED rose au fond", "lasers, fumée, strobes", "basse énorme, foule, cris de joie lointains"), 6, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(-0.4, 7.4, 69.6), SA(0.2, 7.2, 68.8), k), SA(0, 3.4, 8), mel(70, 66, k), 0.5, 0.47), 0.38);
  }),
  P("s07p3", t(SALLE, "des centaines de silhouettes noires sans visage, bras levés", "elles dansent à l'unisson, contours rosés par la lumière du fond", "plongée large depuis l'escalier qui avance sur la foule", "contre-jour du mur de LED, contours lumineux", "lasers, fumée, rayons", "foule, basse, claquements de mains"), 6, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", sec(c, viser(mel3(SA(-2, 7.4, 54), SA(-1, 6.0, 46), k), SA(0, 2.8, mel(24, 16, k)), mel(64, 58, k), 0.5, 0.46)), 0.4);
  }),
  P("s07p4", t(SALLE, "la foule noire vue du couloir central, silhouettes de chaque côté", "les silhouettes ondulent et sautent en rythme", "travelling avant bas au milieu de la foule", "lasers qui balaient, contre-jour de LED", "lasers, fumée au sol", "basse, souffles, pieds sur le sol"), 6, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", sec(c, viser(mel3(SA(0, 2.2, 42), SA(0.2, 2.5, 28), k), SA(0, 4.2, 4), mel(60, 56, k), 0.5, 0.45)), 0.4);
  }),
  P("s07p5", t(SALLE, "une silhouette noire au bord du couloir qui tourne la tête vers nous", "son visage est un aplat noir : ni yeux, ni bouche", "plan fixe de trois quarts, la tête qui pivote vers la caméra", "contour rose, fond violet", "fumée", "basse qui s'étouffe un instant, souffle"), 6, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(0.8, 3.0, 39), SA(0.2, 3.0, 36), k), SA(-4.6, 2.9, 27), mel(36, 32, k), 0.5, 0.44), 0.45);
  }),

  // ======================= SCÈNE 8 — « Le DJ m'a expliqué qu'elles étaient les tristesses de tous les habitants, transformées en danse. Mais il y avait un problème : certaines ne dansaient plus. »
  P("s08p1", t("estrade du DJ au fond de la salle, mur de LED géant", "le DJ (bonnet rouge-jaune-vert, lunettes noires) derrière ses platines", "il lève les mains et sourit au narrateur", "plan de face depuis l'estrade, léger travelling avant", "projecteurs roses, LED, strobes", "lasers, fumée, barres de LED", "basse, scratch de platines"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(1.4, 3.6, -8.2), SA(0.8, 3.7, -9.4), k), SA(0, 4.1, -17.4), mel(38, 34, k), 0.5, 0.44), 0.38);
  }),
  P("s08p2", t("estrade du DJ", "le DJ explique, mains grandes ouvertes", "il désigne la foule d'un geste large", "plan taille de face, léger travelling", "projecteurs roses et jaunes", "lasers, fumée", "basse feutrée, voix du DJ étouffée"), 7, 4, (c) => etat(c, "salle", faceAff(c, "dj", [6.4, 5.2], 2.5, 1.2, 40, 2.2, 0.42), 0.4)),
  P("s08p3", t(SALLE, "la foule noire et des nuages bleus qui montent des silhouettes", "les « tristesses » (nuées bleues, gouttes) s'élèvent au-dessus des danseurs", "contre-plongée dans la foule, panoramique vers le haut", "éclairage bleu sur les nuages, rose derrière", "nuées bleues, particules, lasers", "nappe grave qui gronde, basse"), 7, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(0, 2.2, 31), SA(0, 2.6, 23), k), mel3(SA(0, 7.0, 14), SA(0, 9.6, 8), k), mel(66, 68, k), 0.5, 0.46), 0.4);
  }),
  P("s08p4", t(SALLE, "les nuages bleus qui deviennent des notes colorées au-dessus de la foule", "les tristesses se transforment en notes rouge-jaune-vert et la foule explose de danse", "plongée large depuis la mezzanine, la caméra descend", "flash rose, lasers à plein régime", "flash, notes, confettis lumineux, lasers", "BASSE à plein volume, cuivres, joie"), 7, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", sec(c, viser(mel3(SA(-5, 12.5, 37), SA(-2, 8.8, 28), k), SA(0, 3.8, 12), mel(62, 58, k), 0.5, 0.46)), 0.38);
  }),
  P("s08p5", t("clairière devant l'estrade, la foule noire autour", "le narrateur, inquiet, au milieu ; le DJ lointain sur l'estrade", "son sourire se fige, il regarde autour de lui", "gros plan de face, serré", "reflets violets, contour rose des silhouettes", "fumée, lasers qui faiblissent", "la musique FLÉCHIT, nappe grave"), 7, 15, (c) => etat(c, "salle", faceAff(c, "nar", [6.2, 5.4], 2.8, 0.3, 38, 2.4, 0.43), 0.46)),
  P("s08p6", t("estrade du DJ", "le DJ, soudain grave, baisse les bras et le volume", "il retire ses mains des platines, le sourire disparaît", "gros plan de face sur le DJ, poussée lente", "projecteur froid, LED qui pâlit", "lasers qui s'éteignent un à un", "la basse s'amincit, plus que la grosse caisse"), 7, 20, (c) => etat(c, "salle", faceAff(c, "dj", [7.2, 6.0], 2.7, 0.5, 38, 2.4, 0.43), 0.5)),
  P("s08p7", t(SALLE, "le DJ qui désigne du bras le coin gauche, des silhouettes figées sous une lumière froide bleue", "les silhouettes figées, tête basse, immobiles, à l'écart de la foule", "plan qui part du DJ pointant et glisse vers le coin des figées", "projecteur bleu glacé sur le coin ; le reste violet sombre", "lueur bleue, fumée, arrêt de la danse", "plus de basse, silence pesant, un souffle"), 7, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(3, 6.6, -4), SA(-6, 7.8, 7), k), mel3(SA(0, 4.0, -17.4), SA(-23, 2.4, 3), lisse(entre(c.p, 0.15, 0.85))), mel(50, 56, k), 0.5, 0.45), 0.5);
  }),

  // ======================= SCÈNE 9 — « Soudain, une petite silhouette s'est approchée. C'était mon chien. Il remuait la queue au rythme de la basse. J'ai compris qu'il n'avait jamais disparu. Il était devenu la mascotte du reggae souterrain. Et vous, vous écouteriez quoi pour soigner votre tristesse ? »
  P("s09p1", t("coin gauche de la salle, silhouettes figées en cercle", "seize silhouettes immobiles, tête baissée, bras ballants", "elles ne bougent plus, la musique reste suspendue", "plongée haute qui descend vers le groupe figé", "lumière bleue glacée, contours froids", "fumée basse, particules figées", "silence, battement de cœur sourd"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(-6, 8.6, 15), SA(-10, 7.8, 12.5), k), SA(-23, 1.6, 3), mel(58, 52, k), 0.5, 0.45), 0.5);
  }),
  P("s09p2", t("allée entre la foule et le coin des figées", "une petite silhouette noire à quatre pattes qui trotte vers nous, queue levée", "elle s'approche, se détache de la foule", "plan par-dessus l'épaule du narrateur de dos, caméra basse", "contour rose, contre-jour de LED", "fumée, silhouette qui se précise", "petits pas, battement sourd"), 8, 2, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(2.4, 2.5, 11.2), SA(1.8, 2.3, 10.2), k), chienP(c, SA(-8, 0.9, 1.2), 0.9), 50, 0.5, 0.47), 0.48);
  }),
  P("s09p3", t("clairière devant l'estrade", "le chien roux à taches blanches (collier rouge) s'éclaire ; le narrateur en face", "la silhouette passe dans la lumière : c'est son chien, il le reconnaît", "plan de profil bas, caméra fixe", "flash chaud : le chien reprend ses couleurs", "flash, éclat de lumière chaude", "reggae qui revient, accord de joie"), 8, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", sec(c, viser(mel3(SA(-8.0, 2.6, 9.8), SA(-7.2, 2.5, 9.2), k), SA(-1.6, 1.2, 3.3), mel(46, 42, k), 0.5, 0.5)), 0.4);
  }),
  P("s09p4", t("clairière devant l'estrade", "le chien assis devant le narrateur, la queue qui bat le rythme", "il remue la queue sur chaque temps de basse", "plan bas derrière le chien, le narrateur en face", "lumière chaude sur le pelage, lasers derrière", "queue qui balaie, notes", "basse reggae sur chaque temps"), 8, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(-1.8, 2.4, -2.2), SA(-1.2, 2.3, -1.4), k), SA(0.4, 1.5, 4.2), mel(48, 44, k), 0.5, 0.46), 0.4);
  }),
  P("s09p5", t("clairière devant l'estrade", "le chien bondit dans les bras du narrateur à genoux", "il saute, le narrateur l'attrape, l'enlace", "plan de profil large qui accompagne le bond", "lumière chaude, lasers colorés", "confettis de lumière, notes", "aboiement joyeux, basse"), 8, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", sec(c, viser(mel3(SA(-9.2, 2.4, 6.2), SA(-8.4, 2.3, 5.9), k), SA(0.4, 1.4, 4.4), mel(46, 42, k), 0.5, 0.46)), 0.38);
  }),
  P("s09p6", t("clairière devant l'estrade", "le narrateur à genoux serre son chien contre lui, les yeux brillants", "larmes de joie, sourire immense", "plan de profil serré, légère poussée", "lumière chaude, contours roses", "particules dorées, lasers", "basse reggae, souffle ému"), 8, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(-8.6, 2.0, 5.5), SA(-7.0, 1.9, 5.3), k), SA(0.55, 1.6, 4.9), mel(40, 36, k), 0.5, 0.44), 0.38);
  }),
  P("s09p7", t("clairière devant l'estrade", "le narrateur, relevé, le chien qui danse à ses pieds", "il le repose, rit, danse un pas", "plan moyen de face, léger travelling", "lasers, contre-jour rose", "notes, anneaux d'ondes", "basse, rire, aboiement"), 8, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(-6.6, 2.6, -1.6), SA(-5.6, 2.6, -0.8), k), SA(1.0, 1.8, 4.4), 50, 0.5, 0.45), 0.38);
  }),
  P("s09p8", t("coin gauche de la salle, silhouettes figées qui se réveillent", "les silhouettes figées relèvent la tête et se remettent à danser", "elles dégèlent une à une, du plus proche au plus lointain", "plongée haute côté estrade, léger travelling", "lueur bleue qui vire au rose, lasers", "particules, lasers qui reviennent", "la basse reprend, foule qui rit"), 8, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(-6, 7.8, -4), SA(-10, 7.2, -0.5), k), SA(-23, 2.0, 3), mel(56, 52, k), 0.5, 0.46), 0.4);
  }),
  P("s09p9", t("estrade du DJ, mur de LED", "le chien avec un casque de DJ rouge-jaune-vert, debout sur l'estrade près du narrateur", "il remue la queue, le narrateur lui caresse la tête, le DJ sourit derrière", "plan frontal depuis la foule, léger travelling avant", "projecteurs roses et jaunes, LED", "lasers, notes, fumée", "reggae à plein volume"), 8, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", sec(c, viser(mel3(SA(0.6, 3.0, 4.6), SA(0.6, 2.8, 2.2), k), SA(0.5, 2.7, -9.4), mel(50, 46, k), 0.5, 0.45)), 0.38);
  }),
  P("s09p10", t("estrade du DJ", "gros plan sur le chien au casque (collier rouge, langue pendante)", "il danse, la tête qui dodeline sur la basse", "plan serré de trois quarts, fixe", "projecteurs roses, contour doré", "particules, notes", "basse, aboiement bref"), 8, 31, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", viser(mel3(SA(4.9, 3.1, -3.2), SA(4.6, 3.0, -3.7), k), chienP(c, SA(2.3, 2.3, -9), 1.0), 36, 0.5, 0.46), 0.38);
  }),
  P("s09p11", t(`${SALLE}, estrade et mur de LED`, "le narrateur, le chien au casque et le DJ sur l'estrade, la foule en bas", "explosion de confettis, image qui se fige, « TON REMÈDE ? » s'inscrit, fondu au noir", "plan large depuis la foule, légère poussée, puis image figée", "flash blanc, lasers à plein régime", "confettis, flash, arrêt sur image, texte « TON REMÈDE ? »", "accord final, silence, fondu"), 8, 32, (c) => {
    const k = lisse(c.p);
    return etat(c, "salle", sec(c, viser(mel3(SA(0.5, 2.8, 5.6), SA(0.5, 2.6, 3.6), k), SA(0.4, 3.0, -9.2), mel(50, 46, k), 0.5, 0.45)), 0.36);
  }),
];
