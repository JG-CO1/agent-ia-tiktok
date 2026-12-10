/**
 * « Règle n°7 » (routes) — mise en scène plan par plan (récit : histoires/recits/regle-route.json). Chaque plan démarre sur un mot [scène, mot] (scène 0-based).
 * Lieu : une petite ville labyrinthe au crépuscule. Le NORD est en -z : la place de l'école (0, 0), la Grand-rue qui monte vers le nord, carrefour 1 (z = -40), carrefour 2 (z = -80),
 * la boutique (coin nord-est du carrefour 2), les trois panneaux « HIER / AVANT / TROP TARD » (z = -97 à -108), l'arche (z = -119), la rue d'enfance dorée (jusqu'à la maison, z = -180),
 * la ruelle neuve vers l'est (z = -158) et son portique « RÈGLE N°8 » (x = 47). Le canal court du nord au sud à l'est (x = 29 à 39) ; les toits du boulanger à l'ouest (x = -9, y = 9,4).
 * Images-clés : les flèches qui pivotent et la règle à l'écran (s01), chacun son chemin (s02), le souvenir de la sortie de l'école (s03), le vieil homme et la dame (s04),
 * les flèches affolées, la boutique qui s'efface à la craie, « HIER / AVANT / TROP TARD » (s05), la rue d'enfance et ses cartes de craie (s06), les détours de maman (s07),
 * la main qui lâche le mur, le chemin neuf, la silhouette lumineuse (s08), l'appel et la question finale (s09).
 * Les sujets (visages, texte à lire) restent entre 12 et 62 % de la hauteur ; scène 9 : au-dessus de 54 % (bandeau d'appel), bas-centre dégagé.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { SOLEIL, fondDe, orDe } from "./Decor";
import { bornesSouvenirs, instantsBascule, revelation, souvenir, zBarque, type Ev } from "./histoire";
import { acteurAff } from "./persos";

const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; t: number; d: number; data: unknown };

/** Acteur tel qu'il est dessiné. */
const A = (c: C, id: string) => acteurAff(D(c as never), id, c.T);
/** Point dans le repère de l'acteur dessiné (+z devant lui, +x à sa gauche ; hauteurs et distances à son échelle). */
const fA = (c: C, id: string, v: V3): V3 => {
  const a = A(c, id);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
/** Centre de la tête, en tenant compte de l'inclinaison du buste (accroupi, penché). */
const tete = (c: C, id: string, dh = 0): V3 => {
  const a = A(c, id);
  const q = a?.pose.torse ?? 0;
  return fA(c, id, [0, 0.95 + (a?.pose.y ?? 0) + 1.4 * Math.cos(q) + dh, 1.4 * Math.sin(q)]);
};
const m3 = (a: V3, b: V3, k: number) => mel3(a, b, k);
const pt = (x: number, y: number, z: number): V3 => [x, y, z];
const pos = (c: C, id: string): V3 => A(c, id)?.p ?? [0, 0, 0];

/** État commun : caméra, brume (couleur selon la direction regardée : vers le soleil couchant ou dos à lui ; or de la rue d'enfance), effets (flashs des souvenirs, de la révélation). */
function etat(c: C, cam: Cam, o: { vig?: number; brume?: [number, number]; teinte?: [string, number]; flash?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const sv = souvenir(T, ev);
  const dx = cam.look[0] - cam.pos[0];
  const dz = cam.look[2] - cam.pos[2];
  const n = Math.max(0.001, Math.hypot(dx, dz));
  const vers = lisse(entre((dx * SOLEIL[0] + dz * SOLEIL[1]) / n, -0.7, 0.85));
  const or = orDe(cam.pos) * (0.35 + 0.65 * revelation(T, ev));
  const f = fondDe(vers, sv ? 0.5 : or, sv > 0);
  const [n0, n1] = o.brume ?? (sv ? [45, 330] : [mel(70, 42, or), mel(430, 310, or)]);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vig ?? 0.3 };
  if (o.teinte) fx.teinte = o.teinte;
  else if (sv) fx.teinte = ["#FFD9A0", 0.13];
  const fl: Array<[string, number]> = [];
  const dec = (t0: number, d: number, a: number, col: string) => {
    if (T >= t0 && T < t0 + d) fl.push([col, a * (1 - (T - t0) / d) ** 2]);
  };
  for (const [a, b] of bornesSouvenirs(ev)) {
    dec(a, 0.45, 0.7, "#FFEFC8");
    dec(b, 0.4, 0.55, "#FFE9D0");
  }
  dec(ev.soudain - 0.05, 0.7, 0.5, "#FFE2A0");
  dec(ev.grandir + 0.2, 0.6, 0.18, "#FFF0C8");
  if (o.flash) fl.push(o.flash);
  if (fl.length) fx.flash = fl.sort((a, b) => b[1] - a[1])[0];
  const fin = finV(c);
  if (T > fin - 0.9) fx.noir = lisse(entre(T, fin - 0.9, fin - 0.05));
  return { cam, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, fx };
}
const t = (decor: string, persos: string, action: string, camera = "", extra = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}${extra ? ` | ${extra}` : ""}`;

const PLACE_ = "place de l'école au crépuscule, pavés, lanternes, forêt de poteaux à flèches de bois peint";
const RUE_ = "Grand-rue pavée entre des maisons à colombages, guirlandes de lanternes, ciel pêche et violet";
const ENF = "la rue d'enfance, intacte et dorée, murs de jardin couverts de cartes à la craie, la maison au fond";
const MOI = "le narrateur (17 ans, blouson rouge brique, écharpe)";
const MERE = "maman (manteau bleu, cheveux bruns, sourire calme)";
const PETIT = "lui enfant (7 ans, cartable)";
const SOUV = "souvenir : lumière chaude et dorée";

/** Les trois grands panneaux (centre de la planche). */
const PAN: V3[] = [pt(2.2, 4.7, -97.3), pt(-2.2, 4.7, -102.8), pt(2.2, 4.7, -108.3)];
/** Plan « par-dessus lui » des trois panneaux : la caméra avance derrière le narrateur et fouette d'un panneau à l'autre. */
function camPanneaux(c: C, i: number): Cam {
  const ev = evD(c);
  const [t0] = instantsBascule(ev);
  const u = entre(c.T, t0 - 0.1, ev.je5);
  const p = pt(mel(-0.6, -2.9, u), 3.0, mel(-83.6, -90.6, u));
  const cible = i === 0 ? PAN[0] : m3(PAN[i - 1], PAN[i], lisse(entre(c.t, 0, 0.2)));
  const d = Math.hypot(cible[0] - p[0], cible[2] - p[2]);
  // focale réglée sur la distance : la planche (3,2 u) tient dans 72 % de la largeur
  const fov = (2 * Math.atan(4.45 / (2 * d * 0.5625)) * 180) / Math.PI;
  return viser(p, cible, fov, 0.5, 0.3);
}

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : les flèches pivotent, le texte à l'écran, le panneau
  P("s01p1", t(PLACE_, "habitants au loin", "« Dans ma ville, personne ne reprend » : des dizaines de flèches pivotent d'un coup, par vagues", "travelling avant bas dans l'allée, entre les poteaux", "Texte à l'écran : RÈGLE N°7 — NE REPRENDS JAMAIS DEUX FOIS LA MÊME ROUTE"), 0, 0, (c) => {
    const k = c.p;
    return etat(c, viser(m3(pt(0.5, 2.2, 11.4), pt(0.2, 2.7, 6.2), k), m3(pt(2.6, 5.4, -8), pt(0.8, 5.4, -8), k), 52, 0.5, 0.47), { vig: 0.34 });
  }),
  P("s01p2", t(PLACE_, "habitants qui traversent la place", "« deux fois la même route » : la forêt de flèches vue d'en haut, une seconde vague de pivots", "plongée en grue, dérive lente", "Texte à l'écran (suite)"), 0, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-8.5, 12.5, 12.0), pt(-6.5, 11.5, 11.0), k), pt(3.0, 3.8, -3.0), 50, 0.5, 0.58), { vig: 0.32 });
  }),
  P("s01p3", t("le panneau de la règle sur son mât, au bord de la place", MOI + " de dos, les yeux levés", "« C'est la règle numéro sept » : le panneau peint, lisible", "rapprochement vers le panneau, par-dessus lui", "Texte lisible : le panneau « RÈGLE N°7 »"), 0, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.9, 3.1, 11.0), pt(-4.3, 3.4, 9.6), k), pt(-5.2, 6.2, -2.75), mel(41, 38, k), 0.5, 0.3), { vig: 0.34 });
  }),

  // ============ SCÈNE 2 — chacun son chemin : la rue, le carrefour vu du ciel, le boulanger, la voisine, le passant qui revient
  P("s02p1", t(RUE_, "habitants, chacun sur son trottoir", "« Depuis toujours, tous » : la Grand-rue s'ouvre, des traînées lumineuses derrière les passants", "grue descendante au-dessus de la place, vers le nord"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.6, 12.5, -6), pt(0.9, 10.5, -11), k), pt(0, 1.5, -42), 50, 0.5, 0.45), { vig: 0.3 });
  }),
  P("s02p2", t("le premier carrefour vu du ciel, pavés, poteaux aux quatre coins", "six habitants qui se croisent", "« les habitants prennent un chemin différent chaque jour » : chacun part dans une rue différente, les traces lumineuses se croisent", "plongée presque verticale, lente rotation"), 1, 5, (c) => {
    const k = c.p;
    return etat(c, viser(m3(pt(-2.5, 31, -32.5), pt(2.5, 28, -33.5), k), pt(0, 0, -40.5), 50, 0.5, 0.5), { vig: 0.32, brume: [90, 500] });
  }),
  P("s02p3", t("les toits plats et leurs planches, cheminées, ciel violet", "le boulanger (tablier, toque, plateau de pains)", "« Le boulanger passe par les toits » : il marche sur les toits, son plateau à bout de bras", "travelling arrière devant lui"), 1, 12, (c) => {
    const b = pos(c, "boulanger");
    return etat(c, viser(pt(-7.3, 11.0, b[2] + 7.4), pt(-8.9, 11.5, b[2]), 40, 0.5, 0.4), { vig: 0.32 });
  }),
  P("s02p4", t("le canal entre deux quais, lanternes et reflets, barques amarrées", "la voisine, debout à l'arrière de sa barque", "« Ma voisine, par le canal » : elle pousse sur sa perche, la barque glisse vers nous", "plan au ras de l'eau, fixe"), 1, 18, (c) => {
    const z = zBarque(c.T) - 1.3;
    return etat(c, viser(pt(32.6, 0.25, -24.7), pt(34, 1.35, z), 52, 0.5, 0.4), { vig: 0.32 });
  }),
  P("s02p5", t(RUE_, "un passant (veste bleu-vert, écharpe)", "« Et si tu reviens sur tes pas » : il s'arrête, hésite, fait demi-tour et revient vers nous", "plan moyen fixe, dans son dos puis de face"), 1, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.3, 2.6, -15.2), pt(-1.0, 2.5, -16.0), k), tete(c, "retour", 0.5), 44, 0.5, 0.42), { vig: 0.34 });
  }),
  P("s02p6", t("un poteau à flèches, au-dessus de lui", "le passant, la tête levée, effrayé", "« les panneaux tournent tout seuls » : les flèches du poteau pivotent l'une après l'autre", "contre-plongée serrée sur les flèches"), 1, 30, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.6, 1.7, -17.9), pt(-1.2, 1.8, -18.5), k), pt(2.55, 3.9, -24.0), mel(47, 45, k), 0.5, 0.36), { vig: 0.36 });
  }),

  // ============ SCÈNE 3 — désobéir ; le souvenir de la sortie de l'école
  P("s03p1", t(PLACE_ + ", l'école derrière la caméra", MOI, "« Moi, je veux désobéir. » : il serre les poings, le regard décidé", "gros plan de face, léger rapprochement"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "moi", [1.2, 2.6, 6.1]), fA(c, "moi", [0.9, 2.6, 5.4]), k), tete(c, "moi"), 36, 0.5, 0.38), { vig: 0.38 });
  }),
  P("s03p2", t("la porte de l'école, l'enseigne « ÉCOLE », l'horloge ; " + SOUV, MERE + " et " + PETIT + ", main dans la main ; écoliers qui s'égaillent", "« Je veux juste refaire la route de l'école » : ils sortent de l'école et viennent vers nous", "plan large de face, léger recul", "Texte lisible : ÉCOLE"), 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.1, 2.0, -3.0), pt(-0.8, 2.1, -4.2), k), pt(0.1, 3.6, 12), 44, 0.5, 0.38), { vig: 0.36 });
  }),
  P("s03p3", t("la place dorée ; " + SOUV, MERE + " et " + PETIT, "« chaque soir avec maman, après l'école. » : il lève la tête vers elle en riant, elle lui sourit", "travelling arrière devant eux, plan à deux"), 2, 12, (c) => {
    const m = pos(c, "m_mere");
    return etat(c, viser(pt(0.0, 2.0, m[2] - 9.2), pt(0.0, 2.0, m[2]), 44, 0.5, 0.44), { vig: 0.38 });
  }),
  P("s03p4", t("la place dorée ; " + SOUV, MERE + " et " + PETIT + " de dos", "« après l'école. » : ils s'éloignent main dans la main entre les flèches", "plan de dos, bas"), 2, 16, (c) => {
    const m = pos(c, "m_mere");
    return etat(c, viser(pt(-0.6, 2.2, m[2] + 8.4), pt(0, 2.0, m[2]), 44, 0.5, 0.46), { vig: 0.38 });
  }),
  P("s03p5", t(PLACE_, MOI, "« Dans cette ville, c'est » : retour au présent, les yeux baissés, les poings serrés", "gros plan, autre côté du visage"), 2, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "moi", [-1.3, 2.5, 5.7]), fA(c, "moi", [-1.1, 2.5, 5.2]), k), tete(c, "moi"), 35, 0.5, 0.38), { vig: 0.42 });
  }),
  P("s03p6", t(PLACE_ + ", la Grand-rue au nord", MOI, "« toujours la même. » : il fait demi-tour et repart vers la Grand-rue ; les flèches se détournent sur son passage", "plan large en plongée, de dos"), 2, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.8, 7.0, 11.6), pt(1.4, 7.8, 11.0), k), pt(0.2, 2.4, -3), 46, 0.5, 0.5), { vig: 0.36 });
  }),

  // ============ SCÈNE 4 — le vieil homme, la dame
  P("s04p1", t(RUE_, MOI + " ; un vieil homme (canne, feutre, manteau brun)", "« Un vieil homme m'attrape le bras » : il lui barre la route et lui saisit le bras", "plan à deux, de trois quarts"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.5, 2.3, -28.8), pt(1.2, 2.3, -28.0), k), pt(1.0, 2.1, -21.6), 44, 0.5, 0.42), { vig: 0.36 });
  }),
  P("s04p2", t(RUE_, "le vieil homme, la main sur la manche du narrateur", "« Ne reviens jamais en arrière, petit. » : il parle, sévère, en hochant la tête", "gros plan de trois quarts"), 3, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(1.3, 2.5, -26.0), pt(1.25, 2.5, -25.6), k), tete(c, "vieux"), 35, 0.5, 0.4), { vig: 0.4 });
  }),
  P("s04p3", t(RUE_, "une dame (parapluie, robe prune, cheveux gris)", "« Une dame secoue la tête. »", "plan moyen en légère contre-plongée"), 3, 14, (c) => {
    return etat(c, viser(pt(0.9, 1.9, -21.9), tete(c, "dame", 0.2), 46, 0.5, 0.4), { vig: 0.38 });
  }),
  P("s04p4", t(RUE_, "la dame au parapluie", "« Les panneaux n'aiment pas ça. » : elle le met en garde", "gros plan, léger rapprochement"), 3, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "dame", [-1.0, 2.55, 5.5]), fA(c, "dame", [-0.8, 2.55, 5.0]), k), tete(c, "dame", 0.12), 31, 0.5, 0.4), { vig: 0.4 });
  }),
  P("s04p5", t(RUE_, MOI + " ; le vieil homme et la dame derrière lui", "« Je continue. » : il se dégage et repart vers le nord, décidé", "travelling arrière bas devant lui"), 3, 24, (c) => {
    const m = pos(c, "moi");
    return etat(c, viser(pt(-0.7, 2.1, m[2] - 5.3), tete(c, "moi"), 38, 0.5, 0.38), { vig: 0.38 });
  }),

  // ============ SCÈNE 5 — la ville se défait
  P("s05p1", t("le premier carrefour, un grand poteau à quatre flèches, poteaux aux coins", MOI + " de dos", "« Premier carrefour : » il arrive au carrefour", "plan large en plongée, derrière lui"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.4, 5.6, -27.5), pt(1.8, 4.8, -30.0), k), pt(-0.6, 3.0, -40.5), 46, 0.5, 0.42), { vig: 0.36 });
  }),
  P("s05p2", t("le grand poteau du carrefour, ses quatre flèches", MOI + " de dos, la tête levée", "« les flèches pivotent. » : les quatre flèches tournent comme des hélices puis se figent, toutes de travers", "contre-plongée par-dessus son épaule"), 4, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.9, 2.0, -34.6), pt(2.6, 2.1, -35.0), k), pt(-1.75, 5.0, -40.5), 46, 0.5, 0.38), { vig: 0.38 });
  }),
  P("s05p3", t(RUE_ + ", le deuxième carrefour", MOI, "« Deuxième carrefour : » il avance, inquiet, la tête tournée vers la boutique", "plan fixe de face, il vient vers nous"), 4, 8, (c) => {
    return etat(c, viser(pt(-1.3, 2.3, -81.2), tete(c, "moi"), 38, 0.5, 0.4), { vig: 0.38 });
  }),
  P("s05p4", t("la boutique « ÉPICERIE » au coin du carrefour : vitrine, auvent, enseigne", MOI + " de dos au premier plan", "« une boutique s'efface » : les murs pâlissent, il ne reste que le contour blanc", "plan large par-dessus son épaule", "Texte lisible : ÉPICERIE"), 4, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.6, 2.9, -71.4), pt(-3.3, 2.8, -72.2), k), pt(6.3, 4.0, -87.2), 50, 0.5, 0.42), { vig: 0.38 });
  }),
  P("s05p5", t("la boutique réduite à un dessin à la craie", "—", "« comme un dessin à la craie. » : les traits blancs se détachent et tombent en poussière", "plan bas rapproché, léger recul", "Effets : poussière de craie"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-0.4, 1.7, -80.6), pt(-1.4, 1.9, -79.6), k), pt(8.2, 3.7, -88.4), 52, 0.5, 0.42), { vig: 0.4 });
  }),
  P("s05p6", t(RUE_ + ", derrière lui le terrain vide de la boutique", MOI, "« Les panneaux indiquent » : il marche, lève les yeux vers les panneaux", "travelling arrière bas devant lui"), 4, 19, (c) => {
    const m = pos(c, "moi");
    return etat(c, viser(pt(-1.5, 1.9, m[2] - 5.4), tete(c, "moi"), 38, 0.5, 0.38), { vig: 0.4 });
  }),
  P("s05p7", t("un grand panneau d'ardoise au-dessus de la rue", MOI + " de dos, en bas", "« HIER » : la planche bascule, le mot apparaît à la craie", "par-dessus lui, focale longue", "Texte lisible : HIER"), 4, 23, (c) => etat(c, camPanneaux(c, 0), { vig: 0.42 })),
  P("s05p8", t("le deuxième panneau d'ardoise", MOI + " de dos", "« AVANT » : la planche bascule", "panoramique filé vers le deuxième panneau", "Texte lisible : AVANT"), 4, 26, (c) => etat(c, camPanneaux(c, 1), { vig: 0.42 }), { continu: true }),
  P("s05p9", t("le troisième panneau d'ardoise", MOI + " de dos", "« TROP TARD » : la planche bascule", "panoramique filé vers le troisième panneau", "Texte lisible : TROP TARD"), 4, 29, (c) => etat(c, camPanneaux(c, 2), { vig: 0.44 }), { continu: true }),
  P("s05p10", t(RUE_ + ", les trois panneaux au-dessus", MOI, "« Je cours. » : il s'élance", "travelling arrière bas, caméra à l'épaule", "Effets : tremblé"), 4, 33, (c) => {
    const m = pos(c, "moi");
    return etat(c, viser(plus(pt(-1.0, 1.7, m[2] - 6.2), secousse(c.T, 0.05)), tete(c, "moi"), 42, 0.5, 0.4), { vig: 0.44 });
  }),

  // ============ SCÈNE 6 — la rue d'enfance
  P("s06p1", t("l'arche de pierre ; au-delà, " + ENF, MOI + " de dos, qui court", "« Et soudain, elle est là. » : il passe l'arche, la lumière dorée jaillit, il s'arrête net", "travelling avant dans son dos, à travers l'arche", "Effets : éclat doré"), 5, 0, (c) => {
    const k = lisse(entre(c.t, 0, 1.0));
    return etat(c, viser(m3(pt(0.7, 2.5, -106.2), pt(0.5, 2.7, -114.6), k), pt(0, 3.4, -150), mel(50, 46, k), 0.5, 0.42), { vig: 0.36 });
  }),
  P("s06p2", t("l'arche derrière lui, la ville violette au loin ; lumière dorée sur son visage", MOI, "« La rue de mon enfance. » : émerveillé, il avance lentement", "gros plan de face, travelling arrière"), 5, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(fA(c, "moi", [1.0, 2.55, 6.1]), fA(c, "moi", [0.7, 2.55, 5.4]), k), tete(c, "moi"), 35, 0.5, 0.38), { vig: 0.36 });
  }),
  P("s06p3", t(ENF, "—", "« Notre maison. » : la maison au bout de la rue, fenêtres allumées", "avancée dans l'axe de la rue"), 5, 10, (c) => {
    const k = c.p;
    return etat(c, viser(m3(pt(0.3, 3.0, -141), pt(0.2, 3.3, -146), k), pt(0, 4.6, -180), 40, 0.5, 0.42), { vig: 0.34 });
  }),
  P("s06p4", t(ENF, MOI, "« Mais sur les murs, » : il s'approche du mur de gauche", "plan moyen de trois quarts, il vient vers nous"), 5, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.6, 2.4, -142.2), pt(-1.9, 2.4, -141.6), k), tete(c, "moi"), 40, 0.5, 0.4), { vig: 0.36 });
  }),
  P("s06p5", t("le mur du jardin : une carte de chemins se trace à la craie, avec de petites dates", "—", "« des traits de craie. » : les traits blancs apparaissent d'eux-mêmes", "gros plan sur le mur, glissement latéral", "Texte lisible : dates à la craie"), 5, 16, (c) => {
    const k = c.p;
    return etat(c, viser(m3(pt(1.1, 2.5, -139.0), pt(0.9, 2.5, -138.0), k), pt(-4.45, 2.5, -137.6), 44, 0.5, 0.46), { vig: 0.36 });
  }),
  P("s06p6", t(ENF, MOI + ", minuscule au pied du mur", "« Des dizaines de chemins. » : les cartes couvrent les deux murs et le sol", "grande plongée vers le nord, montée lente"), 5, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.9, 7.2, -124.5), pt(2.6, 8.6, -126.5), k), pt(-1.4, 1.2, -140.5), 50, 0.5, 0.46), { vig: 0.34 });
  }),
  P("s06p7", t("le sol de la rue : une grande carte de chemins à la craie, tous différents", "—", "« Tous différents. »", "plongée verticale, lente rotation"), 5, 24, (c) => {
    const k = c.p;
    return etat(c, viser(m3(pt(1.8, 10.5, -137.4), pt(1.2, 10.0, -137.8), k), pt(1.2, 0, -139.3), 54, 0.5, 0.5), { vig: 0.36 });
  }),
  P("s06p8", t("le mur et sa carte de craie", MOI, "« Tracés par maman. » : il pose la main sur le mur, ému", "gros plan de trois quarts, léger rapprochement"), 5, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-2.6, 2.5, -140.7), pt(-2.8, 2.5, -140.2), k), tete(c, "moi"), 38, 0.5, 0.38), { vig: 0.4 });
  }),

  // ============ SCÈNE 7 — les détours de maman
  P("s07p1", t("le mur, la carte de craie", MOI + ", la main posée sur les traits", "« Je croyais que c'était une règle. » : de sa main à son visage", "gros plan qui remonte de la main au visage"), 6, 0, (c) => {
    const k = lisse(entre(c.t, 0.25, 1.35));
    const main = fA(c, "moi", [1.25, 2.05, 0.1]);
    return etat(c, viser(m3(pt(-4.1, 1.95, -137.8), pt(-2.9, 2.5, -140.3), k), m3(main, tete(c, "moi"), k), mel(40, 37, k), 0.5, 0.4), { vig: 0.42 });
  }),
  P("s07p2", t("la rue d'enfance autrefois ; " + SOUV, MERE + " accroupie, " + PETIT + " penché", "« Non. Chaque soir, » : elle trace un nouveau chemin à la craie sur le sol, lève les yeux vers lui", "plan bas à deux, léger rapprochement", "Effets : trait de craie qui s'allonge"), 6, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(3.9, 1.5, -130.9), pt(3.5, 1.45, -131.1), k), m3(tete(c, "m_mere"), tete(c, "m_enfant"), 0.5), 50, 0.5, 0.4), { vig: 0.4 });
  }),
  P("s07p3", t("le carrefour ; " + SOUV, MERE + " et " + PETIT, "« elle inventait un détour » : elle s'arrête, montre une autre rue ; il rit et file devant", "plan moyen de face"), 6, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.5, 2.1, -46.0), pt(0.7, 2.1, -45.6), k), pt(0.6, 2.0, -37.6), 54, 0.5, 0.44), { vig: 0.4 });
  }),
  P("s07p4", t("le quai du canal, reflets dorés ; " + SOUV, MERE + " ; " + PETIT + " en équilibre sur la margelle", "« pour que le trajet » : il marche sur le bord du quai en lui tenant la main", "plan moyen de face, au-dessus de l'eau"), 6, 14, (c) => {
    const m = pos(c, "m_mere");
    return etat(c, viser(pt(29.6, 1.9, m[2] + 7.3), pt(27.75, 1.9, m[2]), 46, 0.5, 0.42), { vig: 0.4 });
  }),
  P("s07p5", t("les toits, cheminées, ciel doré ; " + SOUV, MERE + " et " + PETIT, "« dure plus longtemps. » : ils passent par les toits, il sautille", "plan moyen de face"), 6, 18, (c) => {
    const m = pos(c, "m_mere");
    return etat(c, viser(pt(-8.8, 11.0, m[2] - 7.5), pt(-9.05, 11.2, m[2]), 46, 0.5, 0.42), { vig: 0.4 });
  }),
  P("s07p6", t("la passerelle en dos d'âne au-dessus du canal, reflets ; " + SOUV, MERE + " et " + PETIT + ", silhouettes sur la passerelle", "« longtemps. Elle savait » : ils montent la passerelle, main dans la main", "contre-plongée large depuis l'eau"), 6, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(33.2, 0.3, -31.8), pt(33.6, 0.5, -30.8), k), plus(pos(c, "m_mere"), [0.5, 1.7, -0.9]), 42, 0.5, 0.36), { vig: 0.38 });
  }),
  P("s07p7", t("le sommet de la passerelle ; " + SOUV, MERE + ", penchée vers " + PETIT + " (de dos, au premier plan)", "« que je grandissais. » : elle le regarde, un sourire tendre", "gros plan sur elle, par-dessus l'enfant"), 6, 25, (c) => {
    const k = lisse(c.p);
    const m = tete(c, "m_mere");
    return etat(c, viser(m3(pt(m[0] + 2.6, m[1] - 0.2, m[2] - 3.6), pt(m[0] + 2.3, m[1] - 0.2, m[2] - 3.2), k), m, 44, 0.5, 0.38), { vig: 0.4 });
  }),

  // ============ SCÈNE 8 — lâcher le mur, le chemin neuf
  P("s08p1", t(ENF, MOI + ", petit, la main sur le mur", "« La règle n'empêchait pas de rentrer chez soi. » : retour au présent, il est seul dans la rue dorée", "plan large depuis l'arche, avancée lente"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(2.7, 3.7, -123.0), pt(2.2, 3.3, -126.0), k), pt(-2.4, 2.5, -137.5), 44, 0.5, 0.44), { vig: 0.36 });
  }),
  P("s08p2", t("le mur aux cartes de craie", MOI + ", la main sur le mur", "« Elle empêchait de s'enfermer dans hier. » : il baisse les yeux", "plan moyen de face le long du mur, en légère contre-plongée, rapprochement lent"), 7, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-3.6, 1.7, -143.2), pt(-3.7, 1.8, -142.2), k), tete(c, "moi", -0.2), 40, 0.5, 0.36), { vig: 0.4 });
  }),
  P("s08p3", t("le mur aux cartes de craie", MOI, "« Moi, je refusais de grandir. » : il relève la tête ; sa main quitte le mur", "gros plan qui s'élargit quand la main lâche"), 7, 14, (c) => {
    const ev = evD(c);
    const k = lisse(entre(c.T, ev.grandir - 0.1, ev.besoin - 0.1));
    return etat(c, viser(m3(pt(-2.7, 2.5, -141.2), pt(-2.0, 2.45, -142.2), k), tete(c, "moi", -0.25 * k), mel(40, 42, k), 0.4, 0.38), { vig: 0.42 });
  }),
  P("s08p4", t(ENF, MOI, "« Je n'avais pas besoin de cette » : il se détourne du mur et s'éloigne, une larme, un sourire", "plan moyen de face, il vient vers nous"), 7, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(0.6, 2.35, -143.4), pt(0.9, 2.35, -143.9), k), tete(c, "moi"), 36, 0.5, 0.38), { vig: 0.4 });
  }),
  P("s08p5", t("l'entrée d'une ruelle neuve vers l'est, poteaux dont les flèches se redressent", MOI, "« rue pour la retrouver. » : il prend un chemin qu'il n'a jamais pris ; les flèches de travers se redressent", "plan large dans son dos, vers la ruelle et le couchant"), 7, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(-1.0, 3.4, -145.0), pt(-0.6, 3.3, -146.2), k), pt(6.5, 4.3, -158.8), 50, 0.5, 0.42), { vig: 0.36 });
  }),
  P("s08p6", t("la ruelle neuve, lanternes, soleil couchant derrière la caméra", MOI + " ; à côté de lui, la silhouette lumineuse de maman", "« Elle marche dans chacun de mes » : la silhouette dorée marche à sa hauteur, il sourit", "travelling arrière devant eux, plan à deux"), 7, 29, (c) => {
    const m = pos(c, "moi");
    return etat(c, viser(pt(m[0] + 9.2, 2.3, -159.5), pt(m[0], 2.2, -159.3), 42, 0.5, 0.42), { vig: 0.36 });
  }),
  P("s08p7", t("la ruelle neuve, vers le couchant", MOI + " de dos ; la silhouette se défait en poussière de lumière", "« détours. » : elle se fond dans ses traces de pas, qui s'allument", "plan bas de dos, vers le soleil", "Effets : poussière de lumière, traces de pas lumineuses"), 7, 35, (c) => {
    const m = pos(c, "moi");
    return etat(c, viser(pt(m[0] - 7.2, 1.5, -159.9), pt(m[0] + 0.5, 1.9, -159.2), 46, 0.5, 0.44), { vig: 0.34 });
  }),

  // ============ SCÈNE 9 — l'appel, la question finale (bas-centre dégagé : bandeau d'appel de 54 à 73 %)
  P("s09p1", t("la ruelle neuve, traces de pas lumineuses derrière lui", MOI, "« Tu veux connaître la règle numéro huit ? » : il marche vers nous, apaisé, souriant", "travelling arrière devant lui"), 8, 0, (c) => {
    const m = pos(c, "moi");
    return etat(c, viser(pt(m[0] + 6.6, 2.5, -159.0), tete(c, "moi"), 34, 0.5, 0.36), { vig: 0.34 });
  }),
  P("s09p2", t("la ruelle neuve, le pont sur le canal, au fond le portique « RÈGLE N°8 — DEMAIN » sous le soleil couchant", MOI + " de dos, loin ; passants", "« Abonne-toi, rendez-vous demain. » : il s'éloigne vers le portique", "plan calme dans l'axe de la ruelle, avancée très lente", "Texte lisible : RÈGLE N°8"), 8, 8, (c) => {
    const k = c.p;
    return etat(c, viser(m3(pt(1.6, 4.3, -157.7), pt(3.4, 4.4, -157.7), k), pt(47, 5.5, -158), 30, 0.5, 0.25), { vig: 0.32 });
  }),
  P("s09p3", t("la ville au couchant vue de la ruelle : toits, canal, portique « RÈGLE N°8 »", MOI + " minuscule sur le pont ; passants, chacun son chemin", "« Et toi, quel chemin referais-tu une dernière fois ? » : il passe le pont, les traces de pas brillent derrière lui", "grue montante lente, fondu au noir"), 8, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(m3(pt(6.0, 4.6, -157.8), pt(3.5, 7.6, -157.9), k), pt(47, mel(5.5, 5.0, k), -158), mel(30, 33, k), 0.5, mel(0.25, 0.27, k)), { vig: 0.32 });
  }),
];
