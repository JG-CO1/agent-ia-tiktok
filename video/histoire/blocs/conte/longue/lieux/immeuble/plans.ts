/**
 * Plans de caméra du lieu « immeuble » — RÈGLE N°7 (scène indice 7, ~43 s). Module SANS React. Chaque plan démarre sur un mot (`npx tsx scripts/mots.ts longue-dimanche`).
 * 14 plans : grand travelling dans le couloir aux fresques (s08p1), glissé le long des murs peints (p2), le peintre et l'enfant (p3), gros plan sur le pinceau qui trempe et goutte (p4),
 * la femme évoquée qui blanchit le mur au rouleau (p5), point de vue du mur dont les couleurs sont avalées (p6), la femme seule devant le mur blanc (p7), le seuil de l'appartement (p8),
 * le salon blanc (p9), le petit dessin (p10), la bascule vers la phrase (p11), la phrase en gros plan (p12), le narrateur (p13) et retour sur la phrase avant le fondu (p14).
 * La caméra reste toujours dans le couloir (|x| < 4,2 ; y < 7) ou dans l'appartement (|x| < 9,4 ; z de -45,5 à -67).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte, DonneesConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../contrat";
import { entre, lisse, mel, mel3, orb, plus, secousse, trav, viser, type Cam, type V3 } from "../../../cam";
import { DESSIN_C, PHRASE_C, POS_ENFANT, POS_NAR_APP, POS_PEINTRE, POT, cycle, lavage, pointe, zRouleau } from "./histoire";

const ev = (c: CtxGen) => (c.data as DonneesConte).ev;

type Opt = { vignette?: number; brume?: [number, number]; entree?: number; sortie?: number; teinte?: [string, number]; sec?: number; app?: boolean };
/** État commun : brouillard chaud et sombre dans le couloir, froid et clair dans l'appartement (mélange près de la porte), vignette, fondus. */
function etat(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const f = o.app ? "#DCE6F4" : "#26151F";
  const sh = o.sec ? secousse(c.T, o.sec) : null;
  const cam2: Cam = sh ? { ...cam, pos: plus(cam.pos, sh) } : cam;
  const fx: EtatConte["fx"] = { vignette: o.vignette ?? 0.42 };
  if (o.teinte) fx.teinte = o.teinte;
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  if (noir > 0.001) fx.noir = noir;
  return { cam: cam2, brouillard: [f, o.brume?.[0] ?? 60, o.brume?.[1] ?? 220], ciel: f, fx };
}
const T = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const fr = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const tNarApp = (): V3 => [POS_NAR_APP[0], 2.45, POS_NAR_APP[2]];

export const PLANS: PlanLongue[] = [
  // 1 — « La septième règle était étrange : personne n'avait le droit de repeindre un mur en blanc. » : grand travelling avant dans le couloir de fresques, la porte blanche au fond
  PL(
    "immeuble",
    "s08p1",
    T("long couloir d'immeuble aux murs couverts de fresques colorées (soleils, animaux, ciels étoilés, mains), damier au sol, ampoules colorées", "narrateur qui avance près du mur, peintre et enfant au loin", "il découvre les fresques en marchant ; au fond, une porte ouverte sur une lumière blanche", "grand travelling avant dans l'axe du couloir, légère montée", "ampoules d'ambre et guirlande colorée, rectangle blanc froid au bout", "poussière dorée, halos colorés, vignette", "pas, ambiance d'immeuble, ampoules qui grésillent"),
    7,
    0,
    (c) => etat(c, trav(c, [1.5, 2.8, 10.4], [0.4, 3.6, -13.5], [-0.2, 3.5, -44], [0, 3.6, -44], [58, 50], undefined, 0.45), { entree: 0.5 }),
  ),
  // 2 — « Chaque mur devait conserver sa couleur, même dans les maisons abandonnées. » : glissé latéral le long des fresques du mur de gauche
  PL(
    "immeuble",
    "s08p2",
    T("mur de gauche du couloir : arc-en-ciel et ballons, mains de toutes les couleurs, la mer", "personne (les murs seuls)", "les couleurs défilent, éclatantes", "travelling latéral au ras du mur, un peu en contre-plongée", "lampes chaudes qui font vibrer les couleurs", "vignette, poussière dorée", "bourdonnement d'ampoules, pas lointains"),
    7,
    16,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([2.4, mel(2.5, 3.1, k), mel(-12.5, -26.5, k)], [-4.5, 3.5, mel(-17, -29.5, k)], mel(52, 46, k), 0.5, 0.45), { vignette: 0.45 });
    },
  ),
  // 3 — « Un peintre m'a raconté… » : le peintre en tablier taché et l'enfant qui griffonne, le narrateur écoute
  PL(
    "immeuble",
    "s08p3",
    T("couloir, grande fresque en cours, pots de peinture et bâche tachée au sol, gribouillis d'enfant sur le lambris", "peintre (casquette rouge, tablier taché), enfant (pull jaune) accroupi, narrateur qui écoute", "le peintre peint, l'enfant dessine au crayon de cire contre le mur", "orbite lente autour du groupe, à hauteur d'yeux", "lumière d'ambre, couleurs vives", "gouttes de peinture, halo de lampe", "coups de pinceau, grattement de crayon"),
    7,
    27,
    (c) => orb([-3.3, 1.9, -9.0], [5.6, 4.7], [1.12, 1.85], [3.0, 2.6], lisse(c.p), 46, 0.45),
  ),
  // 4 — « …qu'une femme avait voulu effacer les dessins laissés par son fils. » : gros plan sur le pinceau qui trempe dans le pot puis goutte
  PL(
    "immeuble",
    "s08p4",
    T("pot de peinture sur la bâche, pinceau, mur de fresque flou derrière", "main du peintre (bras seul dans le cadre)", "le pinceau plonge dans le pot, remonte chargé et laisse tomber de grosses gouttes de couleur sur le sol", "plan très serré à ras du sol, qui suit la pointe du pinceau", "ambre chaud, couleur éclatante de la peinture", "gouttes qui tombent, éclaboussures", "frottement de poils dans la peinture, gouttes qui claquent sur le sol"),
    7,
    35,
    (c) => {
      const cy = cycle(c.T, ev(c));
      const tip = pointe(cy.alpha, cy.theta);
      const k = lisse(c.p);
      const cible: V3 = [mel(POT[0], tip[0], 0.7), mel(0.5, tip[1], 0.6), mel(POT[2], tip[2], 0.7)];
      return etat(c, viser([mel(-0.8, -1.1, k), mel(1.5, 1.8, k), mel(-11.6, -11.2, k)], cible, mel(34, 30, k), 0.5, 0.5), { vignette: 0.5, brume: [30, 120] });
    },
  ),
  // 5 — « Le lendemain, elle avait oublié tous les moments qu'ils avaient partagés. » : la femme évoquée blanchit le mur au rouleau
  PL(
    "immeuble",
    "s08p5",
    T("mur de gauche du couloir : une fresque avalée par une bande de peinture blanche fraîche", "femme évoquée en transparence (cardigan vert, tresse brune), rouleau à la main", "elle repasse le rouleau sur les couleurs, régulièrement, sans un regard", "léger travelling en avant dans le couloir, en biais vers le mur", "ambre qui se fige, blanc froid sur le mur", "apparition translucide, halo vert pâle", "ruban de rouleau, silence qui s'installe"),
    7,
    42,
    (c) => {
      const k = lisse(c.p);
      const W = lavage(c.T, ev(c));
      return etat(c, viser([mel(-0.4, -1.4, k), mel(3.0, 3.1, k), mel(-23.5, -25.8, k)], [-4.2, 3.0, zRouleau(W) + 0.5], mel(48, 42, k), 0.5, 0.45), { vignette: 0.5 });
    },
  ),
  // 6 — « Plus aucun souvenir de ses premiers pas, de ses anniversaires ou de leurs vacances. » : point de vue du mur, les couleurs sont avalées par la bande blanche
  PL(
    "immeuble",
    "s08p6",
    T("fresque de la mer et ballons contre le mur : la bande blanche gagne de gauche à droite", "femme évoquée, de profil au bord de la bande blanche", "le rouleau avance : chaque coup efface un souvenir (premiers pas, anniversaires, vacances)", "glissé au ras du mur, comme le regard de la fresque", "couleurs vives qui s'éteignent dans le blanc", "ruban blanc, coulures, vignette", "rouleau, souffle"),
    7,
    53,
    (c) => {
      const k = lisse(c.p);
      const W = lavage(c.T, ev(c));
      return etat(c, viser([mel(-1.9, -1.8, k), mel(3.4, 3.2, k), mel(-26.0, -28.3, k)], [-4.5, 3.4, zRouleau(W) - 0.3 + 0.3 * (1 - k)], mel(52, 46, k), 0.5, 0.45), { vignette: 0.55, teinte: ["#F2F5FF", 0.06] });
    },
  ),
  // 7 — « Elle se souvenait seulement qu'elle avait eu un enfant. » : la femme seule devant le mur tout blanc
  PL(
    "immeuble",
    "s08p7",
    T("mur blanc, fresque disparue, quelques traces de couleur qui transparaissent", "femme évoquée de dos, le rouleau qui pend à son bras", "elle reste immobile devant le blanc, la tête qui s'incline", "poussée lente derrière elle, en contre-champ du mur", "lumière chaude qui se retire, blanc froid", "traces de couleur très pâles sous la peinture", "silence, respiration"),
    7,
    67,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(-0.6, -1.0, k), mel(3.3, 3.4, k), mel(-26.5, -28.2, k)], [-3.3, mel(2.5, 2.7, k), -33.2], mel(44, 34, k), 0.5, 0.45), { vignette: 0.6 });
    },
  ),
  // 8 — « J'ai découvert un appartement dont tous les murs avaient été repeints en blanc. » : le seuil, le narrateur entre dans le blanc
  PL(
    "immeuble",
    "s08p8",
    T("fond du couloir : la porte ouverte découvre un appartement tout blanc, lumière froide", "narrateur qui franchit le seuil, de dos", "il passe de la couleur au blanc", "travelling avant vers la porte, puis dans l'ouverture", "ambre derrière, blanc bleuté devant : contraste maximal", "faisceaux de fenêtres, poussière froide", "pas qui résonnent, l'écho d'une pièce vide"),
    7,
    76,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(0.5, 0.15, k), mel(3.2, 3.5, k), mel(-31.0, -41.5, k)], [0, 3.1, mel(-58, -62, k)], mel(56, 52, k), 0.5, 0.45), { vignette: 0.4, brume: [80, 260], teinte: ["#E6EEFF", 0.04 * k] });
    },
  ),
  // 9 — « Au milieu du salon, … » : le grand salon blanc, fenêtres froides, housses
  PL(
    "immeuble",
    "s08p9",
    T("grand salon blanc, meubles sous des housses, escabeau, pots de peinture blanche, trois fenêtres froides", "narrateur qui traverse la pièce", "il avance lentement, regarde les murs vides", "travelling latéral large, légère montée", "faisceaux froids des fenêtres, flaques de lumière au sol", "poussière froide, faisceaux", "écho, pas sur le parquet"),
    7,
    89,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(-4.5, -3.4, k), mel(2.3, 2.8, k), mel(-48.5, -51.5, k)], [1.2, 3.0, -62], mel(60, 54, k), 0.5, 0.45), { app: true, vignette: 0.3 });
    },
  ),
  // 10 — « …un petit dessin représentait une femme, un enfant et une maison. » : le petit dessin au crayon de cire
  PL(
    "immeuble",
    "s08p10",
    T("mur du fond blanc, au centre un petit dessin au crayon de cire (femme à la tresse, enfant, maison)", "narrateur hors cadre", "le dessin fait la seule tache de couleur de la pièce", "poussée lente vers le dessin, fov qui se resserre", "blanc froid, quelques couleurs franches sur la feuille", "poussière en suspension, vignette douce", "écho, silence de pièce vide"),
    7,
    96,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(-1.8, -0.5, k), mel(4.0, 4.5, k), mel(-61.0, -63.6, k)], [DESSIN_C[0], DESSIN_C[1], APP_Z], mel(38, 27, k), 0.5, 0.45), { app: true, vignette: 0.35 });
    },
  ),
  // 11 — « Sous le dessin, il y avait une phrase écrite de la main de ma mère : » : bascule du dessin vers la phrase qui apparaît
  PL(
    "immeuble",
    "s08p11",
    T("mur du fond blanc : le dessin, puis dessous une écriture au marqueur noir", "narrateur hors cadre", "le regard descend du dessin vers les lignes de la phrase qui se dessinent", "panoramique vertical vers le bas avec léger recul", "blanc froid, encre noire bleutée", "apparition de l'écriture", "silence, souffle"),
    7,
    104,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(0.6, 0.3, k), mel(3.3, 2.7, k), mel(-60.4, -61.9, k)], [0, mel(4.7, 2.15, k), -68], mel(40, 38, k), 0.5, 0.45), { app: true, vignette: 0.35 });
    },
  ),
  // 12 — « « Si mon fils revient, ne lui montrez pas le mur de sa chambre. » » : la phrase manuscrite en gros plan
  PL(
    "immeuble",
    "s08p12",
    T("mur blanc : trois lignes de capitales manuscrites au marqueur", "narrateur hors cadre", "la phrase se lit ligne après ligne, comme un message laissé à quelqu'un qui n'est pas encore là", "lent glissé latéral devant les lignes", "blanc froid uniforme, encre noire", "grain du plâtre, fines traces de marqueur", "silence, léger bourdon de pièce vide"),
    7,
    119,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(-0.9, 0.4, k), mel(2.25, 2.1, k), mel(-59.0, -59.6, k)], [mel(-0.8, 0.5, k), PHRASE_C[1] - 0.05, -68], 34, 0.5, 0.47), { app: true, vignette: 0.32 });
    },
  ),
  // 13 — « J'ai immédiatement compris… » : le narrateur, la main au visage
  PL(
    "immeuble",
    "s08p13",
    T("salon blanc, mur du fond", "narrateur (veste bleu nuit, écharpe grise), main contre le visage", "il comprend : il doit y retourner", "plan rapproché de face, très léger tremblé", "blanc froid sur son visage ému", "profondeur de champ, vignette", "respiration, silence"),
    7,
    135,
    (c) => {
      const k = lisse(c.p);
      return etat(c, viser([mel(1.5, 1.9, k), mel(3.2, 3.1, k), mel(-65.8, -64.6, k)], mel3(tNarApp(), [POS_NAR_APP[0], 2.5, POS_NAR_APP[2]], k), mel(34, 30, k), 0.5, 0.42), { app: true, vignette: 0.45, sec: 0.01, brume: [25, 90] });
    },
  ),
  // 14 — « …que je devais y retourner. » : retour sur la dernière ligne, fondu vers la cour
  PL(
    "immeuble",
    "s08p14",
    T("mur blanc : « MUR DE SA CHAMBRE. »", "narrateur hors cadre", "la dernière ligne de la phrase, puis le noir", "poussée lente sur la dernière ligne, fondu au noir", "blanc froid qui se couvre de noir", "fondu au noir", "silence ; l'ambiance de la cour monte"),
    7,
    139,
    (c) => {
      const dm = Math.min(c.d, 2.5);
      const k = lisse(Math.min(1, c.t / dm));
      const noir = Math.max(0, 1 - (dm - c.t) / 0.8);
      const e = etat(c, viser([mel(0.0, 0.2, k), mel(2.2, 1.9, k), mel(-60.5, -63.5, k)], [mel(0, 0.4, k), mel(1.9, 1.15, k), -68], mel(34, 27, k), 0.5, 0.47), { app: true, vignette: 0.4 + 0.2 * k });
      e.fx = { ...e.fx, noir: Math.max(noir, 0) };
      return e;
    },
  ),
];
const APP_Z = -67.95;
void entre;
void mel3;
void POS_ENFANT;
void POS_PEINTRE;
void fr;
