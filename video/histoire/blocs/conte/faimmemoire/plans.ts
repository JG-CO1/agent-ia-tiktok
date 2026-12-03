/**
 * « Faim-mémoire » — mise en scène plan par plan (récit : histoires/recits/faim-memoire.json). Chaque plan démarre sur un mot [scène, mot]
 * (scène 1 = indice 0). Cinq lieux : la cantine et la rue (scènes 1, 2, 6), le verger caché (scènes 2, 3), le toit de l'école (scènes 3, 4, 5),
 * le commissariat (scènes 6, 7), la cuisine de la famine (souvenir sépia, scène 7). Images-clés : la bulle dorée au visage du père (s04p4 → s04p6),
 * la barrette en étoile en gros plan (s06p6), la mère qui ne reconnaît pas sa fille (s07p2), le dernier pain et la bulle de la mère (s07p4 → s07p6).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, faceA, lisse, mel, mel3, plus, pos, rel, secousse, tete, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { COMMIS_X, cm, cu, ru, to, vg } from "./monde";
import { acteurAff, tetesNina, type Lieu } from "./Decor";
import { mainFin, poseAdmire } from "./poses";

type Ev = Record<string, number>;
const R = (x: number, y: number, z: number): V3 => ru([x, y, z]);
const VG = (x: number, y: number, z: number): V3 => vg([x, y, z]);
const TO = (x: number, y: number, z: number): V3 => to([x, y, z]);
const CM = (x: number, y: number, z: number): V3 => cm([x, y, z]);
const CU = (x: number, y: number, z: number): V3 => cu([x, y, z]);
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
/** Gros plan de visage devant l'acteur dessiné (même convention que faceA). */
function faceAff(c: { T: number; p: number; data: unknown }, id: string, dist: [number, number], haut = 2.6, cote = 0, fov = 34, cible = 2.4, sy = 0.38): Cam {
  const k = lisse(c.p);
  return viser(relA(c, id, [cote, haut, mel(dist[0], dist[1], k)]), relA(c, id, [0, cible, 0]), fov, 0.5, sy);
}

// ------------------------------------------------------------------ Ambiances par lieu
const FOND: Record<Lieu, [[string, number, number], string]> = {
  rue: [["#8D979F", 60, 210], "#8D979F"],
  verger: [["#F3E3A8", 80, 240], "#F3E3A8"],
  toit: [["#A6B0B8", 70, 240], "#A8B1B8"],
  commis: [["#34404B", 50, 120], "#34404B"],
  cuisine: [["#4A3624", 40, 100], "#4A3624"],
};
/** Secousses : croquer, bulle qui naît, bulle qui fond. */
const SECOUSSES: Array<[string, number]> = [["croque", 0.07], ["bulle0", 0.03], ["fond1", 0.04]];
function sec(c: { T: number; data: unknown }, cam: Cam): Cam {
  const ev = evD(c);
  let a = 0;
  for (const [cle, amp] of SECOUSSES) {
    const u = c.T - ev[cle];
    if (u >= -0.01 && u < 0.5) a += amp * Math.exp(-Math.max(0, u) * 11);
  }
  if (a < 0.002) return cam;
  return { ...cam, pos: plus(cam.pos, secousse(c.T, a)) };
}
function etat(c: { T: number; data: unknown }, lieu: Lieu, cam: Cam, vignette = 0.4, extra: Partial<EtatConte> = {}): EtatConte {
  const ev = evD(c);
  const [brouillard, ciel] = FOND[lieu];
  const flash = Math.max(eclat(c.T, ev.croque, 0.3, 0.16), eclat(c.T, ev.bulle0, 0.22, 0.2), eclat(c.T, ev.fond1, 0.22, 0.2), eclat(c.T, ev.souvenir0 + 0.6, 0.42, 0.3), eclat(c.T, ev.souvenir1, 0.4, 0.3));
  const fx = { vignette, ...(flash > 0.01 ? { flash: ["#FFE9B0", Math.min(0.55, flash)] as [string, number] } : {}), ...(extra.fx ?? {}) };
  return { cam: sec(c, cam), brouillard, ciel, ...extra, fx };
}
const SEPIA: [string, number] = ["#B8864A", 0.42];
/** Titre normalisé d'un plan (sert au storyboard livré). */
const t = (decor: string, perso: string, action: string, camera: string, lumiere: string, effets: string, son: string) => `Décor : ${decor} | Personnages : ${perso} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

const CANTINE = "cantine de béton gris : comptoir de service, assiettes vides alignées, néons froids, affiches « INTERDIT DE MANGER »";
const HABITANTS = "habitants gris en file, agents au képi bleu marine et lunettes noires";

export const PLANS: PlanGen[] = [
  // ======================= SCÈNE 1 — « Dans cette ville, manger est interdit. La police contrôle nos assiettes chaque matin, et nous ne vivons que de gélules grises, sans aucun goût. »
  P("s01p1", t(CANTINE, "un agent (képi bleu, lunettes noires) au visage dur et un habitant gris de dos au premier plan", "l'agent soulève la cloche d'argent : l'assiette est VIDE, l'habitant affamé la regarde", "plan en diagonale par-dessus l'épaule de l'habitant, poussée lente vers la cloche", "néons froids, ombres marquées", "vignette, poussière", "vent sec, tic d'assiettes vides, cloche qu'on soulève"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(5.0, 2.7, -0.6), R(3.4, 2.6, -1.6), k), R(0.3, 2.5, -4.6), mel(40, 34, k), 0.5, 0.42), 0.45);
  }),
  P("s01p2", t(CANTINE, "le comptoir vu de face : sept habitants de dos, trois agents derrière le comptoir", "tous les agents contrôlent, les habitants restent figés ; sur le mur du fond, l'affiche rouge « INTERDIT DE MANGER »", "plan large depuis la rue, léger travelling avant", "néons froids, ciel plombé", "vignette", "vent sec, pas de bottes"), 0, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(-3.0, 3.8, 7.0), R(1.0, 4.2, 5.0), k), R(0.5, 4.4, -9.0), mel(62, 58, k), 0.5, 0.45), 0.4);
  }),
  P("s01p3", t(CANTINE, "un agent qui tend son détecteur au-dessus d'une assiette, un habitant en face", "il scanne l'assiette : « la police contrôle nos assiettes »", "travelling latéral au ras du comptoir", "néons froids, lueur verte du détecteur", "vignette", "bip de détecteur, tic d'assiettes"), 0, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(1.6, 3.4, -4.5), R(-0.6, 3.2, -4.3), k), R(-3.4, 2.4, -5.1), 44, 0.5, 0.4), 0.45);
  }),
  P("s01p4", t(CANTINE, "rangée d'assiettes vides alignées sur le comptoir, cloches d'argent", "quinze assiettes blanches, toutes vides ; au loin, les agents et la file", "travelling avant très bas le long du comptoir", "reflets froids sur la faïence", "vignette", "tic d'assiettes, nappe grave de faim"), 0, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(-17.5, 2.7, -4.6), R(-12.5, 2.75, -4.6), k), R(-3, 2.2, -5.0), 40, 0.5, 0.42), 0.45);
  }),
  P("s01p5", t("coin de la cantine : distributeur de gélules (étiquette GÉLULES), mur de béton", "un habitant gris de dos devant le distributeur", "une gélule grise tombe dans le bac : « nous ne vivons que de gélules grises »", "plan moyen par-dessus son épaule, poussée lente", "écran du distributeur verdâtre, néons froids", "vignette", "cliquetis de distributeur, gélule qui tombe"), 0, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(12.0, 3.3, -7.6), R(12.8, 3.2, -8.2), k), R(14.2, 3.0, -13.0), 52, 0.5, 0.42), 0.45);
  }),
  P("s01p6", t("bac du distributeur de gélules", "main de l'habitant gris, gélule grise (deux moitiés grises)", "il saisit la gélule, se retourne vers nous et la porte à sa bouche", "gros plan de face, poussée lente", "lueur verte du distributeur sur la main", "vignette", "cliquetis, froissement"), 0, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(13.3, 3.1, -8.0), R(13.8, 3.0, -8.3), k), R(14, 2.3, -11.55), 42, 0.5, 0.42), 0.5);
  }),
  P("s01p7", t("devant le distributeur, mur de béton", "l'habitant gris, visage vide", "il avale : visage éteint, sans plaisir : « sans aucun goût »", "gros plan du visage de face, poussée lente", "froid, désaturé", "vignette forte, léger gris", "avalement, bourdon grave de faim"), 0, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(14.4, 3.0, -8.8), R(14.1, 2.9, -8.6), k), R(14, 2.4, -11.55), 32, 0.5, 0.4), 0.55, { fx: { vignette: 0.55, teinte: ["#8A9096", 0.16] } });
  }),
  // ======================= SCÈNE 2 — « Moi, c'est Nina, onze ans. Ce matin, dans le vieux verger, j'ai trouvé une pomme rouge, intacte, qui brillait comme un bijou. »
  P("s02p1", t("rue grise devant un mur aveugle, affiches « INTERDIT DE MANGER », fente dorée dans le mur", "Nina (11 ans, manteau moutarde, tresses brunes, écharpe grise)", "elle regarde derrière elle puis s'élance vers le mur : « Moi, c'est Nina »", "gros plan du visage, léger recul", "gris froid contre le doré de la brèche", "vignette", "vent sec, pas légers"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(-47.0, 2.9, 10.9), R(-47.6, 2.9, 10.3), k), plus(pos(c, "nina"), [0, 2.0, 0]), 34, 0.5, 0.4), 0.4);
  }),
  P("s02p2", t("rue de béton, mur aveugle percé d'une brèche dorée", "Nina, petite silhouette moutarde", "elle marche vers la lueur dorée : « onze ans »", "plan large, léger travelling", "lueur dorée qui éclaire la rue grise", "vignette, poussière dorée", "vent, tintement lointain"), 1, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(-39, 4.4, 9.0), R(-41, 3.9, 8.0), k), R(-50, 3.2, 18.0), mel(60, 56, k), 0.5, 0.45), 0.4);
  }),
  P("s02p3", t("brèche étroite dans le mur, lumière dorée au fond", "Nina de dos qui se glisse dans la fente", "elle se faufile dans la lumière : « Ce matin »", "plan large dans l'axe de la brèche, poussée lente vers la lueur", "contre-jour doré éblouissant", "poussière dorée, flare", "tintement cristallin, vent doux"), 1, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(-51.5, 2.6, 9.5), R(-51.8, 2.6, 12.0), k), R(-52, 2.3, 19.9), 40, 0.5, 0.42), 0.4);
  }),
  P("s02p4", t("verger caché : un seul pommier chargé, herbe vert vif, mur de béton à lierre autour", "Nina qui avance dans l'herbe", "elle découvre le verger doré : « dans le vieux verger »", "plan large en grue montante vers le pommier", "rais de soleil dorés, brume dorée", "poussière dorée, pollen", "oiseaux, vent doux, tintement"), 1, 7, (c) => {
    const k = lisse(c.p);
    const n = plus(pos(c, "nina"), [0, 1.8, 0]);
    const cible = mel3(VG(1.2, 3.2, 2.2), n, 0.55);
    return etat(c, "verger", viser(mel3(VG(-7.0, 3.4, 10.0), VG(-6.0, 4.4, 9.0), k), cible, mel(58, 54, k), 0.5, 0.45), 0.3);
  }),
  P("s02p5", t("sous le pommier, herbe vive", "Nina, de face, sur la pointe des pieds", "elle lève la main vers une branche basse : « j'ai trouvé »", "plan moyen de face, léger travelling", "lumière dorée, herbe éclatante", "pollen doré", "oiseaux, vent doux"), 1, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "verger", viser(mel3(VG(6.6, 2.9, 2.8), VG(5.8, 2.8, 3.0), k), VG(3.1, 2.4, 4.9), 40, 0.5, 0.42), 0.3);
  }),
  P("s02p6", t("branche basse du pommier, feuillage vert", "la pomme rouge qui pend à la branche, la main de Nina qui arrive", "la main saisit la pomme : « une pomme rouge »", "gros plan de la pomme, suit la main", "reflet doré sur la peau lustrée", "étincelles dorées, flou doux", "tintement cristallin"), 1, 15, (c) => {
    const k = lisse(c.p);
    const cible = mel3(VG(3.3, 2.7, 4.7), rel(c, "nina", [-0.55, 1.85, 0.75]), lisse(entre(c.T, 12.75, 13.35)));
    return etat(c, "verger", viser(mel3(VG(6.8, 3.2, 2.2), VG(6.0, 3.0, 2.6), k), cible, 30, 0.5, 0.36), 0.3);
  }),
  P("s02p7", t("verger doré", "Nina qui admire la pomme tenue dans la main", "la pomme rouge brille comme un bijou : « comme un bijou »", "gros plan de la pomme et du visage, poussée lente", "scintillement doré, halo rouge-rose", "étincelles, pollen doré", "tintement cristallin"), 1, 17, (c) => {
    const k = lisse(c.p);
    const a = D(c).acteur("nina", c.T);
    const m = a ? mainFin(a.p, a.ry, a.echelle, poseAdmire(c.T, 1), -1) : { o: [0, 0, 0] as V3, dir: [0, 1, 0] as V3 };
    const pomme = plus(m.o, [m.dir[0] * 0.14, m.dir[1] * 0.14, m.dir[2] * 0.14]);
    const t0 = tete(c, "nina");
    const cible: V3 = [(t0[0] + pomme[0]) / 2, (t0[1] + pomme[1]) / 2, (t0[2] + pomme[2]) / 2];
    return etat(c, "verger", viser(mel3(rel(c, "nina", [0.6, 2.6, 4.2]), rel(c, "nina", [0.5, 2.5, 3.8]), k), cible, mel(40, 36, k), 0.5, 0.4), 0.3);
  }),
  // ======================= SCÈNE 3 — « Le capitaine Brisk m'a vue. Il m'a poursuivie jusqu'au toit de l'école. Coincée, j'ai croqué la pomme pour la lui cacher. »
  P("s03p1", t("brèche du mur de béton vue de l'intérieur du verger", "le capitaine Brisk (uniforme bleu marine, képi, grosse moustache)", "il apparaît dans la trouée et fixe la fillette : « Le capitaine Brisk »", "plan moyen de face, poussée lente", "contre-jour gris froid contre l'herbe dorée", "vignette", "pas de bottes, sifflet de police au loin"), 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "verger", viser(mel3(VG(-1.8, 3.5, 8.0), VG(-1.0, 3.2, 6.9), k), VG(0, 2.75, 12.3), 36, 0.5, 0.4), 0.4);
  }),
  P("s03p2", t("verger, la fillette sous le pommier", "Nina, pomme rouge à la main", "elle se retourne, terrifiée, et s'élance : « m'a vue »", "gros plan du visage, léger recul", "lumière dorée, ombre menaçante", "vignette", "sursaut, sifflet de police"), 2, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, "verger", viser(mel3(VG(6.4, 2.9, 9.2), VG(6.0, 2.9, 9.4), k), plus(pos(c, "nina"), [0, 2.0, 0]), 38, 0.5, 0.4), 0.4);
  }),
  P("s03p3", t("rue grise, façades de béton", "Nina qui court, Brisk et deux agents à ses trousses", "la poursuite : « Il m'a poursuivie »", "travelling avant devant les coureurs, caméra mobile", "gris froid, fenêtres ternes", "vignette, flou de vitesse léger", "pas de course, sifflet"), 2, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(3.5, 3.0, 12.2), R(0.6, 3.1, 12.4), k), mel3(R(-7.8, 2.2, 9.6), R(-3.2, 2.2, 9.6), k), 54, 0.5, 0.45), 0.5);
  }),
  P("s03p4", t("toit de l'école : tuiles en blocs, cheminées, hangar d'escalier, vide au fond", "Nina qui court vers le bord, Brisk et les agents qui surgissent de l'escalier", "elle fuit sur le toit : « jusqu'au toit de l'école »", "plan large depuis le vide, caméra qui recule au-dessus du bord", "ciel plombé, vent", "vignette, poussière", "vent fort, pas de course sur les tuiles"), 2, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(3.0, 17.4, -15.4), TO(3.6, 16.8, -14.0), k), mel3(TO(6.5, 15.3, -3.0), TO(4.5, 15.2, -6.0), k), 58, 0.5, 0.45), 0.45);
  }),
  P("s03p5", t("bord du toit, vide derrière, parapet bas", "Nina dos au vide, Brisk et les agents qui avancent", "elle recule jusqu'au bord, la pomme serrée contre elle : « Coincée »", "plan large rasant le bord du toit, légère poussée", "ciel plombé, ombres longues", "vignette, poussière", "vent, pas lourds, souffle"), 2, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(-2.5, 16.9, -9.4), TO(-1.5, 16.7, -9.0), k), TO(5.0, 15.5, -5.4), mel(52, 48, k), 0.5, 0.45), 0.5);
  }),
  P("s03p6", t("bord du toit, ciel gris", "Nina, de face, la pomme rouge devant la bouche", "elle croque la pomme : « j'ai croqué »", "gros plan du visage, poussée lente, secousse au croc", "ciel plombé, éclat doré de la pomme", "flash doré bref, secousse, étincelles de pomme", "craquement juteux net"), 2, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(0.9, 16.6, -4.9), TO(1.4, 16.4, -5.2), k), plus(pos(c, "nina"), [0, 2.05, 0]), 34, 0.5, 0.4), 0.5);
  }),
  P("s03p7", t("toit de l'école, bord du vide", "Nina qui mâche, Brisk et les agents figés à quelques pas", "elle avale le morceau, les yeux qui s'écarquillent : « pour la lui cacher »", "plan large de profil, poussée lente", "ciel plombé, lueur dorée naissante autour de Nina", "vignette", "silence tendu, vent faible"), 2, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(-3.8, 16.4, -6.2), TO(-3.0, 16.3, -5.8), k), TO(4.4, 15.4, -6.0), mel(54, 50, k), 0.5, 0.45), 0.5);
  }),
  // ======================= SCÈNE 4 — « Au premier morceau, une bulle dorée est sortie de ma tête. C'était le visage de mon père. Elle a fondu sur ma langue, et j'ai oublié son prénom. »
  P("s04p1", t("bord du toit, ciel gris", "Nina, de face, qui mâche", "elle savoure, puis ses yeux s'agrandissent : « Au premier morceau »", "gros plan du visage, poussée lente", "lueur dorée qui monte sur le visage", "vignette, particules dorées", "mastication, nappe douce qui monte"), 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(0.6, 16.4, -5.2), TO(1.6, 16.2, -5.6), k), tetesNina(), 32, 0.5, 0.42), 0.5);
  }),
  P("s04p2", t("toit de l'école, ciel plombé", "Nina, tête levée, une petite bulle dorée qui naît au-dessus de sa tête", "la bulle sort de sa tête : « une bulle »", "plan moyen en légère plongée, poussée lente", "bulle dorée qui éclaire le visage", "flash doré, secousse, étincelles dorées", "tintement montant, succion douce"), 3, 3, (c) => {
    const k = lisse(c.p);
    const h = tetesNina();
    return etat(c, "toit", viser(mel3(TO(-3.2, 17.2, -2.4), TO(-2.4, 17.4, -3.0), k), plus(h, [0.1, 1.3, 0.3]), 40, 0.5, 0.5), 0.5);
  }),
  P("s04p3", t("toit de l'école vu d'en dessous : ciel de nuages, parapet", "Nina de dos, la bulle dorée qui monte au-dessus de sa tête", "la bulle monte, grossit : « dorée, sortie de ma tête »", "plongée légère depuis le vide au nord, caméra qui monte", "or de la bulle sur le gris du ciel", "étincelles dorées", "tintement cristallin montant"), 3, 7, (c) => {
    const k = lisse(c.p);
    const h = tetesNina();
    return etat(c, "toit", viser(mel3(TO(1.6, 17.8, -14.6), TO(3.6, 18.4, -13.8), k), plus(h, [0.1, 2.0, 0.5]), 52, 0.5, 0.4), 0.5);
  }),
  P("s04p4", t("toit de l'école, ciel plombé", "Nina qui regarde vers le haut ; au-dessus d'elle, la bulle dorée avec le visage de son père (bonnet gris-bleu, barbe courte, sourire)", "le visage du père apparaît dans la bulle : « le visage de mon père »", "plan fixe en plongée douce, bulle en haut de l'image et visage de Nina en bas, très lente poussée", "bulle dorée lumineuse, halo doré", "particules dorées, vignette", "nappe de piano triste, tintement cristallin"), 3, 11, (c) => {
    const k = lisse(c.p);
    const h = tetesNina();
    return etat(c, "toit", viser(mel3(TO(0.6, 17.2, -1.6), TO(1.4, 17.4, -2.4), k), plus(h, [0.05, 1.45, 0.5]), 46, 0.5, 0.5), 0.45);
  }),
  P("s04p5", t("toit de l'école, ciel plombé", "Nina, bouche entrouverte ; la bulle qui descend vers elle en rétrécissant", "la bulle fond sur sa langue : « fondu sur ma langue »", "plan rapproché sur le visage et la bulle, poussée", "or qui s'éteint sur le visage", "étincelles dorées, flash doré à la fin", "tintement qui descend, succion douce"), 3, 17, (c) => {
    const k = lisse(c.p);
    const h = tetesNina();
    return etat(c, "toit", viser(mel3(TO(1.2, 16.5, -3.6), TO(2.0, 16.3, -4.2), k), plus(h, [0.05, 0.7, 0.5]), 36, 0.5, 0.45), 0.5);
  }),
  P("s04p6", t("toit de l'école, ciel plombé", "Nina, visage vide et regard perdu ; au-dessus d'elle, le nuage « ??? »", "elle a tout oublié : « oublié son prénom », le nuage « ??? » flotte", "plan moyen de face, poussée très lente", "gris désaturé, nuage blanc lisible", "vignette, désaturation", "silence net, bourdon grave"), 3, 23, (c) => {
    const k = lisse(c.p);
    const h = tetesNina();
    return etat(c, "toit", viser(mel3(TO(1.8, 16.8, -2.0), TO(2.4, 16.9, -2.6), k), plus(h, [0.2, 1.15, 0.3]), 44, 0.5, 0.5), 0.5, { fx: { vignette: 0.5, teinte: ["#8A9096", 0.12] } });
  }),

  // ======================= SCÈNE 5 — « Le capitaine a baissé son képi : « Voilà pourquoi manger est interdit. Ici, chaque bouchée avale un souvenir. » »
  P("s05p1", t("toit de l'école, ciel plombé", "le capitaine Brisk (moustache, képi bleu marine), Nina au bord du toit derrière lui", "il s'avance, grave : « Le capitaine a baissé »", "plan moyen en trois quarts depuis le bord", "gris froid, ombres douces", "vignette", "silence, vent faible"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(7.6, 16.9, -8.4), TO(7.0, 16.7, -7.8), k), plus(pos(c, "brisk"), [0, 2.5, 0]), 40, 0.5, 0.42), 0.45);
  }),
  P("s05p2", t("toit de l'école", "Brisk, main au képi", "il rabat la visière de son képi sur ses yeux : « son képi »", "gros plan du visage, léger recul", "ombre du képi sur le regard", "vignette", "froissement de tissu, silence"), 4, 4, (c) => {
    return etat(c, "toit", faceA(c, "brisk", [3.2, 2.9], 2.6, 0, 32, 2.4, 0.38), 0.5);
  }),
  P("s05p3", t("toit de l'école, nuages", "Brisk, képi baissé, moustache", "il parle, la voix grave : « Voilà pourquoi manger »", "contre-plongée sur le visage, poussée lente", "ciel pâle derrière, ombre sur le regard", "vignette", "silence net, vent très faible"), 4, 8, (c) => {
    return etat(c, "toit", faceA(c, "brisk", [3.3, 3.0], 1.7, -0.7, 34, 2.4, 0.4), 0.5);
  }),
  P("s05p4", t("cour de l'école vue du toit : huit habitants gris qui lèvent la tête", "habitants gris, visages inquiets tournés vers le toit", "ils regardent en l'air : « est interdit »", "plongée depuis le vide au bord du toit, travelling", "gris froid, cour de béton", "vignette", "murmures étouffés, vent"), 4, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(0.5, 9.5, -13.8), TO(-0.5, 8.6, -14.4), k), TO(0, 3.2, -21), 50, 0.5, 0.45), 0.5);
  }),
  P("s05p5", t("cour de l'école, marelle à la craie", "habitants gris au premier plan", "ils baissent les yeux et détournent la tête : « Ici, »", "plan moyen bas, léger travelling", "gris froid", "vignette", "silence lourd"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(-7.4, 3.8, -13.4), TO(-5.6, 3.6, -14.0), k), TO(-3.8, 2.4, -19.8), 40, 0.5, 0.42), 0.5);
  }),
  P("s05p6", t("toit de l'école, ciel plombé", "Nina, la pomme croquée au bout du bras, Brisk de profil derrière elle", "Brisk la regarde : « chaque bouchée avale un souvenir », elle ne comprend pas", "plan moyen de trois quarts, poussée lente", "ciel plombé, reflets rouges de la pomme", "vignette", "nappe grave, silence"), 4, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, "toit", viser(mel3(TO(0.0, 16.1, -4.4), TO(0.6, 16.0, -4.8), k), TO(2.7, 15.6, -7.2), 40, 0.5, 0.45), 0.5);
  }),
  // ======================= SCÈNE 6 — « Il m'a ramenée au commissariat. La femme de ménage, au sourire vide, m'a servi de l'eau. Elle portait une barrette en étoile, celle que j'avais faite pour ma mère. »
  P("s06p1", t("rue grise, façade du commissariat (plaque COMMISSARIAT, lanterne bleue, double porte)", "Brisk, la main sur l'épaule de Nina, qui avancent vers la porte", "il la ramène : « Il m'a ramenée au commissariat »", "travelling latéral large, poussée vers la façade", "lanterne bleue, néons froids, ciel plombé", "vignette", "pas lents, vent sec"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "rue", viser(mel3(R(COMMIS_X - 14, 3.3, 9.0), R(COMMIS_X - 9, 3.6, 10.4), k), mel3(R(COMMIS_X - 3.5, 2.9, 16.0), R(COMMIS_X - 0.5, 3.4, 16.8), k), 62, 0.5, 0.45), 0.45);
  }),
  P("s06p2", t("commissariat : bureau, lampe verte, plan de la ville, armoires à fichiers, néon froid", "la femme de ménage de dos (tablier gris, foulard bleu-gris) qui passe la serpillère, Brisk et Nina qui entrent", "elle lave le sol sans lever la tête : « La femme de ménage »", "plan large depuis l'entrée, léger travelling", "néon froid, rais de store, lampe verte", "vignette, poussière", "tic-tac d'horloge, serpillère qui frotte, nappe de piano triste"), 5, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, "commis", viser(mel3(CM(9.6, 4.7, 5.2), CM(8.6, 4.5, 4.9), k), mel3(CM(-2.5, 2.5, -1.0), CM(-1.0, 2.5, -0.6), k), 62, 0.5, 0.45), 0.4);
  }),
  P("s06p3", t("commissariat, rais de store", "la femme de ménage (tablier gris, foulard) qui se retourne", "elle se tourne vers nous : visage figé, sourire poli et vide : « au sourire vide »", "gros plan du visage, poussée lente", "lumière froide de la fenêtre", "vignette", "tic-tac, silence, nappe de piano"), 5, 9, (c) => {
    return etat(c, "commis", faceAff(c, "mere", [3.2, 2.9], 2.6, 0, 34, 2.4, 0.38), 0.45);
  }),
  P("s06p4", t("commissariat, devant le bureau de Brisk", "la femme de ménage qui tend un verre d'eau, Nina qui le prend", "elle sert l'eau avec un sourire poli : « m'a servi de l'eau »", "plan moyen de profil, léger travelling", "lampe verte, néon froid", "vignette", "tic-tac, verre qu'on pose"), 5, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, "commis", viser(mel3(CM(5.4, 2.9, 0.9), CM(4.8, 2.9, 0.7), k), CM(1.2, 2.3, 0.6), 42, 0.5, 0.42), 0.45);
  }),
  P("s06p5", t("commissariat, gros plan sur la tête de la femme de ménage", "la femme de ménage, sourire poli figé, et la barrette en étoile dorée (cinq branches, bord ambré) dans ses cheveux bruns", "elle sourit à Nina sans la voir, l'étoile dorée scintille : « Elle portait une barrette en étoile »", "plan rapproché puis poussée jusqu'au gros plan fixe lisible sur la barrette, tenu jusqu'à la fin de la phrase", "néon froid, étoile dorée lumineuse, reflet chaud sur le foulard", "scintillement doré, vignette", "tintement cristallin discret, tic-tac, nappe de piano"), 5, 16, (c) => {
    const k = lisse(c.p);
    const k2 = lisse(entre(c.T, 40.56, 41.12));
    return etat(c, "commis", viser(mel3(CM(-0.8, 2.9, 3.1), CM(0.35, 2.85, 2.2), k2), mel3(plus(pos(c, "mere"), [0, 2.35, 0]), CM(0.93, 2.73, 0.2), k2), mel(38, 20, k2), 0.5, mel(0.42, 0.3, k2)), 0.45 + 0.1 * k);
  }),
  P("s06p7", t("commissariat", "Nina, de face, qui comprend", "ses yeux s'agrandissent : « celle que j'avais faite »", "gros plan du visage, poussée lente", "néon froid, éclat doré dans les yeux", "vignette", "silence, tic-tac"), 5, 22, (c) => {
    return etat(c, "commis", faceAff(c, "nina", [3.3, 3.0], 2.6, 0, 34, 2.4, 0.38), 0.5);
  }),
  P("s06p8", t("commissariat", "Nina, les larmes qui montent, la femme de ménage floue derrière", "ses yeux brillent : « pour ma mère »", "gros plan du visage depuis l'autre côté, poussée lente", "froid, reflet de la lampe verte", "vignette", "nappe de piano triste, souffle"), 5, 26, (c) => {
    return etat(c, "commis", faceAff(c, "nina", [3.0, 2.8], 2.5, 0.5, 33, 2.4, 0.38), 0.5);
  }),
  // ======================= SCÈNE 7 — « « Maman ? » « Merci, mademoiselle », a-t-elle répondu poliment. Elle avait mangé le dernier pain pour me sauver, et m'avait oubliée. Et toi, si manger te faisait oublier ceux que tu aimes, mangerais-tu quand même ? »
  P("s07p1", t("commissariat, au pied du bureau", "Nina (larmes) et sa mère la femme de ménage, face à face, en trois quarts", "Nina appelle, les mains jointes : « Maman ? » ; la mère garde son sourire poli", "plan moyen de profil, poussée lente", "néon froid, lampe verte", "vignette", "silence, tic-tac, nappe de piano"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, "commis", viser(mel3(CM(5.8, 3.0, 0.8), CM(5.0, 2.9, 0.8), k), CM(1.2, 2.3, 0.6), 40, 0.5, 0.42), 0.5);
  }),
  P("s07p2", t("commissariat", "la mère (visage vide, sourire poli figé, barrette dorée)", "elle répond sans reconnaître sa fille : « Merci, mademoiselle »", "gros plan du visage, poussée très lente", "froid, étoile dorée qui brille", "vignette", "tic-tac, silence, note de piano"), 6, 6, (c) => {
    return etat(c, "commis", faceAff(c, "mere", [3.2, 2.9], 2.6, 0, 32, 2.4, 0.38), 0.5);
  }),
  P("s07p3", t("commissariat", "Nina, de face, en larmes", "elle comprend qu'elle n'est plus reconnue : « a-t-elle répondu poliment »", "gros plan du visage, léger recul", "froid, reflet de larmes", "vignette forte", "nappe de piano triste, souffle étouffé"), 6, 8, (c) => {
    return etat(c, "commis", faceAff(c, "nina", [3.3, 3.0], 2.6, 0, 33, 2.4, 0.38), 0.55);
  }),
  P("s07p4", t("cuisine de la famine (souvenir) : table, assiettes vides, poêle froid, étagères vides, traits des jours sur le mur", "la mère vivante (même visage, sourire chaleureux) et la petite Nina (échelle réduite, mêmes tresses)", "souvenir sépia : un unique pain sur la planche : « Elle avait mangé »", "plan large depuis le coin nord-est de la table, légère poussée", "lumière chaude de fenêtre, sépia, poussière dorée", "teinte sépia, vignette, flash doré d'entrée", "nappe de piano chaude, vent lointain"), 6, 11, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(CU(4.4, 2.6, -5.6), CU(3.4, 2.5, -4.8), k), CU(0, 2.0, -1.6), mel(46, 40, k), 0.5, 0.45), 0.55, { fx: { vignette: 0.55, teinte: SEPIA } });
  }),
  P("s07p5", t("cuisine de la famine, planche à pain", "la mère qui rompt le dernier pain en deux et en tend une moitié à la petite Nina", "le dernier pain : « le dernier pain »", "plan rapproché sur le pain et les mains, poussée lente", "lumière chaude de fenêtre, poussière dorée", "teinte sépia, vignette", "craquement de croûte, nappe de piano"), 6, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(CU(2.8, 2.5, -4.7), CU(1.9, 2.4, -4.1), k), CU(-0.1, 1.95, -1.9), mel(38, 33, k), 0.5, 0.42), 0.55, { fx: { vignette: 0.55, teinte: SEPIA } });
  }),
  P("s07p6", t("cuisine de la famine, sépia", "la mère qui mange sa moitié de pain ; sa bulle dorée avec le visage de la petite Nina qui monte et s'envole", "elle mange : la bulle dorée de sa fille quitte sa tête et s'envole : « et m'avait oubliée »", "plan moyen bas, la bulle monte hors du cadre", "or de la bulle sur le sépia", "teinte sépia, étincelles dorées, flash doré", "mastication, tintement cristallin montant, souffle"), 6, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, "cuisine", viser(mel3(CU(-0.4, 3.3, -5.8), CU(-0.6, 3.3, -5.4), k), plus(pos(c, "mereM"), [0, 2.8, 0]), 42, 0.5, 0.45), 0.55, { fx: { vignette: 0.55, teinte: SEPIA } });
  }),
  P("s07p7", t("commissariat, retour au présent", "Nina et sa mère face à face, Brisk au fond", "la mère sourit poliment dans le vide : « Et toi »", "plan large depuis l'entrée, légère poussée", "néon froid, rais de store", "flash doré de retour, vignette", "tic-tac, piano triste"), 6, 23, (c) => {
    const k = lisse(c.p);
    return etat(c, "commis", viser(mel3(CM(8.0, 4.3, 5.2), CM(7.2, 4.1, 4.6), k), CM(1.2, 2.3, 0.2), mel(56, 50, k), 0.5, 0.45), 0.5);
  }),
  P("s07p8", t("commissariat", "Nina, de face, la pomme croquée dans la main", "elle regarde la pomme : « si manger te faisait oublier »", "plan rapproché, poussée lente", "froid, rouge de la pomme", "vignette", "nappe de piano triste"), 6, 26, (c) => {
    return etat(c, "commis", faceAff(c, "nina", [3.4, 3.0], 2.4, -1.0, 34, 2.1, 0.4), 0.5);
  }),
  P("s07p9", t("commissariat", "la pomme croquée dans la main de Nina, morsure bien visible", "la pomme rouge entamée : « oublier ceux que tu aimes »", "gros plan de la pomme et du visage de Nina de trois quarts, poussée lente", "rouge vif sur gris froid", "vignette", "tic-tac, piano"), 6, 29, (c) => {
    const k = lisse(c.p);
    const a = acteurAff(D(c), "nina", c.T);
    const m = a ? mainFin(a.p, a.ry, a.echelle, poseAdmire(c.T, 1), -1) : { o: [0, 0, 0] as V3, dir: [0, 1, 0] as V3 };
    const cible = plus(m.o, [m.dir[0] * 0.14, m.dir[1] * 0.14, m.dir[2] * 0.14]);
    return etat(c, "commis", viser(mel3(relA(c, "nina", [-1.3, 2.7, 4.6]), relA(c, "nina", [-1.1, 2.6, 4.2]), k), cible, mel(32, 28, k), 0.5, 0.38), 0.55);
  }),
  P("s07p10", t("commissariat, la mère au fond avec sa barrette dorée qui brille", "Nina de profil, la pomme croquée à la main, sa mère au sourire poli derrière elle", "dernière image : « mangerais-tu quand même ? », Nina regarde sa mère sans être reconnue", "plan moyen en poussée très lente jusqu'au noir", "étoile dorée qui scintille dans le froid", "vignette, fondu au noir final", "piano triste qui s'éteint"), 6, 34, (c) => {
    const d = D(c);
    const k = lisse(c.p);
    return etat(c, "commis", viser(mel3(CM(5.8, 2.9, 1.2), CM(4.9, 2.8, 1.0), k), CM(1.2, 2.4, 0.75), mel(50, 44, k), 0.5, 0.42), 0.55, { fx: { vignette: 0.6, noir: NOIR(c, d) } });
  }),
];
void COMMIS_X;
