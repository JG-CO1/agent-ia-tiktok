/**
 * « Le contrôle technique des excuses » (humour) — mise en scène plan par plan (récit : histoires/recits/humour-excuses.json). Chaque plan démarre sur un mot [scène, mot] (scène 0-based, début = mot − 0,06 s).
 * Rythme de sketch : coupes BRUTALES sur les chutes, un gag visuel toutes les 5 à 10 s. À chaque infraction, un GROS PLAN en plongée sur le formulaire s'impose (fenêtres `insert` de histoire.ts) :
 * le tampon s'abat, repart, et l'empreinte reste lisible au moins une demi-seconde. Visages entre 12 et 62 % de la hauteur (sous-titre à 73 %).
 *   1 l'arrivée, la barrière, « Motif de votre retard ? »   2 « Mauvaise foi sans clignotant », ARTICLE 12   3 le chien (bulle), le téléphone
 *   4 le feu rouge… convoqué comme témoin   5 le tampon géant, le classeur vide, la rafale   6 le craquage   7 INNOCENT, le certificat   8 la facture   9 il rentre à pied
 */
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { E, FEU, FEUILLE, FORM, IMPR, ORDI, dernierCoup, insert, k01, type Gag } from "./histoire";
import { affAgent, affHeros, tetePos } from "./persos";
import { BANDEROLE, ECRAN } from "./monde";

type C = CtxGen;
const SIEGE_X = 1.05;
const EV = (c: C) => E(c).ev;
const plus = (a: V3, d: V3): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
const tH = (c: C): V3 => tetePos(affHeros(E(c), c.T));
const tA = (c: C): V3 => tetePos(affAgent(E(c), c.T));
type OV = { az?: number; dh?: number; sy?: number; sx?: number; dc?: number };
/** Gros plan : caméra devant la tête `h` (à `dist`, déviée de `az` vers +x), tête visée à (`sx`, `sy`). */
const vis = (h: V3, dist: number, fov: number, o: OV = {}): Cam => viser([h[0] + Math.sin(o.az ?? 0) * dist, h[1] + (o.dh ?? 0.2), h[2] + Math.cos(o.az ?? 0) * dist], [h[0], h[1] + (o.dc ?? 0), h[2]], fov, o.sx ?? 0.5, o.sy ?? 0.42);
const heros = (c: C, dist: number, fov = 34, o: OV = {}) => vis(tH(c), dist, fov, { az: 0.12, ...o });
/** La tête de l'agent est visée sans le balancement du buste (il se penche sur le formulaire : la caméra ne le suit pas). */
const agent = (c: C, dist: number, fov = 34, o: OV = {}) => vis([4.75, 2.79, 2.0], dist, fov, { az: 0.08, ...o });
const large = (pos: V3, cible: V3, fov: number, sy = 0.5, sx = 0.5): Cam => viser(pos, cible, fov, sx, sy);
/** Les deux, de face : le héros au volant à gauche, l'agent derrière son bureau à droite. */
const duo = (k = 0): Cam => large([3.1, 3.5, 13.6 - 1.2 * k], [3.0, 2.62, 0.7], 50, 0.42);
/** Les deux, de biais par-dessus le bureau : l'agent au premier plan à droite, le héros au fond à gauche. */
const biais = (k = 0): Cam => large([7.3 - 0.4 * k, 3.5, 8.9 - 0.6 * k], [3.1, 2.62, 0.9], 40, 0.42);

type Opts = { vig?: number; flash?: [string, number]; bulle?: boolean; lettres?: boolean; euros?: boolean; sansHud?: boolean };
/** État du plan : caméra, brume de plein jour, vignette légère. Coupe BRUTALE à la fin (aucun fondu). */
function st(cam: Cam, o: Opts = {}): EtatConte {
  const fx: FxConte = { vignette: o.vig ?? 0.1 };
  if (o.flash) fx.flash = o.flash;
  const e: EtatConte & Opts = { cam, brouillard: ["#E3F2FF", 170, 560], ciel: "#8EC9F5", fx };
  if (o.bulle) e.bulle = true;
  if (o.lettres) e.lettres = true;
  if (o.euros) e.euros = true;
  if (o.sansHud) e.sansHud = true;
  return e;
}
/** Gros plan en plongée sur le formulaire : l'empreinte au tiers haut-milieu de l'écran, secousse et éclair blanc à chaque coup. */
function camForm(c: C, g: Gag | null): EtatConte {
  const dc = dernierCoup(EV(c), c.T);
  const u = dc ? c.T - dc.t : 9;
  const fort = dc?.g.geant ? 2.4 : dc?.g.doux ? 0.25 : 1;
  const amp = u < 0.35 ? 0.06 * fort * Math.exp(-u * 12) : 0;
  const cam = viser(plus([FORM.x, 4.45, FORM.z + 0.5], secousse(c.T, amp)), [FORM.x, FORM.y, FORM.z + 0.02], g?.geant ? 50 : 44, 0.5, 0.45);
  return st(cam, { vig: 0.16, flash: u < 0.09 && fort >= 1 ? ["#FFFFFF", 0.3 * (1 - u / 0.09)] : undefined });
}
/** Plan : le gros plan sur le formulaire prend la main pendant les fenêtres de tampon. */
const PL = (id: string, titre: string, scene: number, mot: number, f: (c: C) => EtatConte, o: { continu?: boolean } = {}): PlanGen =>
  P(id, titre, scene, mot, (c) => {
    const g = insert(EV(c), c.T);
    return g ? camForm(c, g) : f(c);
  }, o);

const ecran = (dist: number, fov: number, sy = 0.4): Cam => {
  const ctr: V3 = [ORDI.x + Math.sin(ORDI.ry) * ECRAN.z, ORDI.y + ECRAN.y, ORDI.z + Math.cos(ORDI.ry) * ECRAN.z];
  return viser([ctr[0] + Math.sin(ORDI.ry) * dist, ctr[1] + 0.25, ctr[2] + Math.cos(ORDI.ry) * dist], ctr, fov, 0.5, sy);
};
const feuilleCam = (dist: number, dy = 0): Cam => viser([FEUILLE.p[0], FEUILLE.p[1] + 0.1, FEUILLE.p[2] + dist], [FEUILLE.p[0], FEUILLE.p[1] + dy, FEUILLE.p[2]], 38, 0.5, 0.38);
const herosFeuille = (k = 0): Cam => large([2.0, 3.0, 6.6 - 0.6 * k], [1.82, 2.66, 0], 44, 0.42);

export const PLANS: PlanGen[] = [
  // ============================================================ SCÈNE 1 — le contrôle
  PL("s1p1", "Décor : la rue en plein jour, le poste de contrôle sous son auvent rayé, l'enseigne | Personnages : l'agent siffle, la barrière s'abat, la citadine jaune pile | Action : « Bonjour. Contrôle technique des excuses. » | Caméra : plan large, légère poussée", 0, 0, (c) => {
    const k = lisse(c.p);
    return st(large([3.9, 5.6, mel(21, 19.4, k)], [4.3, 4.1, 2.0], 56, 0.5), { sansHud: true });
  }),
  PL("s1p2", "Personnages : l'agent, impassible, la main levée | Action : « Coupez le moteur… » | Caméra : gros plan sur l'agent", 0, 5, (c) => st(agent(c, mel(5.6, 5.2, lisse(c.p)), 36))),
  PL("s1p3", "Personnages : le héros au volant, interloqué | Action : « …sortez vos justificatifs. » | Caméra : gros plan sur le héros", 0, 8, (c) => st(heros(c, mel(5.4, 5.0, lisse(c.p)), 36))),
  PL("s1p4", "Personnages : l'agent derrière son bureau, le héros au volant | Action : « Motif de votre retard ? » (le compteur INFRACTIONS : 0 apparaît) | Caméra : les deux de face", 0, 11, (c) => st(duo(lisse(c.p)))),
  PL("s1p5", "Personnages : le héros, perplexe | Action : « Pardon ? Mes quoi ? » | Caméra : gros plan", 0, 16, (c) => st(heros(c, 5.0, 34))),
  PL("s1p6", "Personnages : le héros se gratte la tête, il transpire | Action : « Euh… j'ai raté mon réveil. » | Caméra : gros plan qui se resserre", 0, 21, (c) => st(heros(c, mel(4.8, 4.2, lisse(c.p)), 34, { az: -0.1 }))),
  PL("s1p7", "Personnages : l'agent saisit son tampon | Action : « Excuse périmée depuis hier. » KA-TCHONK | Caméra : gros plan sur l'agent, puis plongée sur le formulaire : EXCUSE PÉRIMÉE DEPUIS HIER", 0, 26, (c) => st(agent(c, 5.6, 38, { dc: -0.15 }))),

  // ============================================================ SCÈNE 2 — mauvaise foi sans clignotant, article 12
  PL("s2p1", "Personnages : le héros proteste, mains ouvertes | Action : « Non mais… mon réveil n'a pas sonné ! » | Caméra : le formulaire tamponné, puis gros plan sur le héros", 1, 0, (c) => st(heros(c, 5.0, 34))),
  PL("s2p2", "Personnages : l'agent, de marbre, tamponne | Action : « Mauvaise foi sans clignotant. » | Caméra : gros plan sur l'agent, puis plongée sur le formulaire : MAUVAISE FOI SANS CLIGNOTANT", 1, 10, (c) => st(agent(c, 5.6, 38, { dc: -0.15 }))),
  PL("s2p3", "Personnages : le héros, outré, le doigt tendu | Action : « Ça existe, ça ?! » | Caméra : gros plan", 1, 14, (c) => st(heros(c, 4.6, 34))),
  PL("s2p4", "Personnages : l'agent ; à côté de lui l'imprimante crache une copie | Action : « Depuis ce matin. » | Caméra : plan moyen sur l'agent et l'imprimante", 1, 18, () => st(large([5.9, 3.3, 10.4], [5.9, 2.55, 2.6], 50, 0.56))),
  PL("s2p5", "Décor : la banderole ARTICLE 12 tombe d'un coup derrière l'agent | Action : « Article douze. » | Caméra : plan moyen, l'agent la désigne", 1, 21, () => st(large([6.1, 3.7, 9.6], [5.75, 3.45, 1.4], 46, 0.44))),

  // ============================================================ SCÈNE 3 — le chien, le téléphone
  PL("s3p1", "Personnages : le héros se recompose, lève un doigt | Action : « Bon. La vérité : » | Caméra : gros plan", 2, 0, (c) => st(heros(c, 5.0, 34))),
  PL("s3p2", "Personnages : le héros, regard fuyant ; au-dessus de lui une bulle de pensée : un chien cubique mange un téléphone | Action : « …mon chien a mangé mon téléphone. » | Caméra : plan rapproché, la bulle à droite", 2, 4, (c) => st(heros(c, 5.6, 36, { sx: 0.4, sy: 0.53, az: 0.05 }), { bulle: true })),
  PL("s3p3", "Personnages : l'agent, un sourcil levé | Action : « Vous avez un chien ? » | Caméra : gros plan", 2, 10, (c) => st(agent(c, 5.0, 34))),
  PL("s3p4", "Personnages : le héros, tout petit ; la bulle éclate | Action : « Non. » | Caméra : plan rapproché", 2, 15, (c) => st(heros(c, 5.6, 36, { sx: 0.4, sy: 0.53, az: 0.05 }), { bulle: true })),
  PL("s3p5", "Personnages : l'agent, immobile | Action : « Et un téléphone ? » | Caméra : gros plan serré", 2, 16, (c) => st(agent(c, 4.5, 34))),
  PL("s3p6", "Personnages : le héros montre son téléphone, sourire crispé | Action : « Oui. » | Caméra : gros plan", 2, 20, (c) => st(heros(c, 5.2, 36, { az: -0.08 }))),
  PL("s3p7", "Personnages : l'agent tamponne deux fois | Action : « Mensonge en zone trente. » | Caméra : gros plan sur l'agent, puis plongée sur le formulaire : MENSONGE EN ZONE 30", 2, 21, (c) => st(agent(c, 5.6, 38, { dc: -0.15 }))),

  // ============================================================ SCÈNE 4 — le feu rouge, témoin
  PL("s4p1", "Personnages : le héros, rouge de colère, désigne le feu | Action : « J'étais bloqué… » | Caméra : le formulaire, puis gros plan sur le héros", 3, 0, (c) => st(heros(c, 5.0, 34))),
  PL("s4p2", "Décor : le feu tricolore, au rouge | Action : « …par un feu rouge ! » | Caméra : contre-plongée sur le feu", 3, 4, (c) => st(large([-0.6, 2.6, mel(6.4, 5.8, lisse(c.p))], [FEU.x, 5.75, FEU.z], 40, 0.4))),
  PL("s4p3", "Personnages : l'agent, un sourcil levé | Action : « Pendant quarante minutes ? » | Caméra : gros plan", 3, 7, (c) => st(agent(c, 4.8, 34))),
  PL("s4p4", "Personnages : le héros, sincère, mains ouvertes | Action : « Il était vraiment… » | Caméra : gros plan", 3, 11, (c) => st(heros(c, 4.8, 34))),
  PL("s4p5", "Décor : le feu, d'un rouge éblouissant | Action : « …très rouge. » | Caméra : zoom sur la lampe rouge", 3, 14, (c) => st(large([-1.2, 3.4, mel(4.6, 3.6, lisse(c.p))], [FEU.x, 6.45, FEU.z], mel(34, 28, lisse(c.p)), 0.42))),
  PL("s4p6", "Personnages : l'agent ; le tampon rebondit trois fois | Action : « Retard aggravé par mauvaise foi. » | Caméra : gros plan sur l'agent, puis plongée sur le formulaire : RETARD AGGRAVÉ PAR MAUVAISE FOI", 3, 16, (c) => st(agent(c, 5.6, 38, { dc: -0.15 }))),
  PL("s4p7", "Décor : le feu se penche au-dessus de la voiture et regarde le héros (badge TÉMOIN) | Personnages : le héros lève les yeux | Action : « …le feu comme témoin. » | Caméra : plan large de face", 3, 25, () => st(large([-0.9, 3.4, 11.5], [-1.15, 3.75, -0.8], 50, 0.42))),

  // ============================================================ SCÈNE 5 — tampon géant, classeur vide, rafale
  PL("s5p1", "Personnages : le héros, mains levées, sourire nerveux | Action : « Attendez, je peux tout vous expliquer… » | Caméra : gros plan", 4, 0, (c) => st(heros(c, mel(5.4, 5.0, lisse(c.p)), 36))),
  PL("s5p2", "Décor : la file de voitures qui s'allonge derrière la citadine, un klaxon | Action : « …en fait c'est une longue histoire… » | Caméra : plan large en plongée", 4, 6, (c) => st(large([1.45, mel(6.6, 7.2, lisse(c.p)), 14.5], [0.3, 1.6, -7], 50, 0.52))),
  PL("s5p3", "Personnages : l'agent lève un tampon GÉANT à deux mains | Action : « Tentative de justification sans permis. » | Caméra : plan moyen, puis plongée sur le formulaire : TENTATIVE DE JUSTIFICATION SANS PERMIS", 4, 12, () => st(large([4.6, 1.95, 9.2], [4.8, 3.25, 2.1], 42, 0.47))),
  PL("s5p4", "Personnages : l'agent sort un classeur ASSURANCE EXCUSES | Action : « Vos excuses, elles sont… » | Caméra : plan rapproché sur l'agent et le classeur", 4, 17, () => st(large([5.55, 3.3, 7.8], [5.3, 3.0, 2.3], 40, 0.44))),
  PL("s5p5", "Personnages : l'agent ouvre le classeur : VIDE | Action : « …assurées ? » | Caméra : plan rapproché, le classeur ouvert", 4, 21, () => st(large([5.4, 3.3, 9.3], [5.35, 3.0, 2.3], 48, 0.44))),
  PL("s5p6", "Personnages : le héros, furieux, bras au ciel, vapeur | Action : « Mais personne n'assure ses excuses ! » | Caméra : gros plan", 4, 23, (c) => st(heros(c, 5.4, 38, { sy: 0.47 }))),
  PL("s5p7", "Personnages : l'agent tamponne en rafale, la pile de formulaires dépasse la tête du héros | Action : « Défaut d'assurance. » | Caméra : les deux de face, puis plongée sur le formulaire : DÉFAUT D'ASSURANCE", 4, 29, () => st(large([5.7, 3.7, 9.4], [4.3, 2.75, 2.6], 44, 0.45))),

  // ============================================================ SCÈNE 6 — le craquage
  PL("s6p1", "Personnages : le héros hurle, écarlate, vapeur | Action : « MAIS JE SUIS JUSTE EN RETARD ! » (lettres géantes) | Caméra : très gros plan qui tremble", 5, 0, (c) => {
    const h = tH(c);
    const base = viser(plus([h[0] + 0.25, h[1] + 0.15, h[2] + 3.3], secousse(c.T, 0.06)), [SIEGE_X, 2.48, -0.5], 32, 0.5, 0.56);
    return st(base, { vig: 0.22, lettres: true, sansHud: true });
  }),
  PL("s6p2", "Décor : les oiseaux s'envolent de l'enseigne, les formulaires volent | Personnages : le héros hurle, l'agent ne bouge pas | Action : « VOUS AVEZ UN PROBLÈME AVEC LES… » | Caméra : plan large qui tremble", 5, 7, (c) => st(large(plus([2.7, 4.8, 16.5], secousse(c.T, 0.05)), [3.3, 3.9, 1.0], 52, 0.5))),
  PL("s6p3", "Personnages : l'agent, parfaitement immobile, la casquette à peine de travers ; il la remet d'un doigt | Action : « …EXCUSES OU QUOI ?! », silence | Caméra : gros plan fixe", 5, 13, (c) => st(agent(c, 4.6, 34))),
  PL("s6p4", "Personnages : l'agent tamponne sans regarder, les yeux dans ceux du héros | Action : « Cri non homologué. » | Caméra : les deux de biais, puis plongée sur le formulaire : CRI NON HOMOLOGUÉ", 5, 17, () => st(biais(0))),

  // ============================================================ SCÈNE 7 — innocent
  PL("s7p1", "Décor : l'ordinateur cathodique, visage de pixels, il parle | Action : « Analyse terminée. » | Caméra : gros plan sur l'écran", 6, 0, (c) => st(ecran(mel(4.4, 4.0, lisse(c.p)), 34))),
  PL("s7p2", "Personnages : l'agent et le héros regardent l'écran | Action : « Résultat : » | Caméra : plan large de face", 6, 2, () => st(large([4.5, 3.6, 15.2], [4.5, 2.62, 1.0], 54, 0.42))),
  PL("s7p3", "Décor : l'écran passe au vert INNOCENT ✔, confettis | Action : « …conducteur innocent. » | Caméra : gros plan sur l'écran", 6, 4, () => st(ecran(3.7, 36, 0.42))),
  PL("s7p4", "Personnages : l'agent, un sourcil levé | Action : « Ah. C'est rare. » | Caméra : gros plan", 6, 6, (c) => st(agent(c, 4.8, 34))),
  PL("s7p5", "Personnages : le héros, radieux, les bras levés | Action : « Félicitations. » | Caméra : gros plan", 6, 9, (c) => st(heros(c, 5.8, 38, { sy: 0.47 }))),
  PL("s7p6", "Décor : l'imprimante sort un CERTIFICAT OFFICIEL doré avec ruban | Action : « Voici votre certificat officiel… » | Caméra : plan rapproché sur l'imprimante, le certificat glisse vers l'agent", 6, 10, (c) => {
    const k = k01(c.T, EV(c).certSort + 0.7, EV(c).tCert - 0.55);
    return st(large([mel(7.3, 6.0, k), 3.5, mel(7.0, 8.4, k)], [mel(IMPR.x, 5.25, k), mel(1.9, 2.35, k), 3.2], 42, 0.45));
  }),
  PL("s7p7", "Personnages : l'agent appose le sceau VALIDÉ, puis tend le certificat au héros | Action : « …tamponné par mes soins. » | Caméra : plongée sur le certificat, puis les deux de face", 6, 14, (c) => (c.T < EV(c).donne - 0.02 ? camForm(c, null) : st(duo(0.6)))),
  PL("s7p8", "Personnages : le héros brandit le certificat par la fenêtre, triomphant | Action : « HA ! Je le savais ! » | Caméra : plan rapproché sur le héros et le certificat", 6, 18, (c) => st(herosFeuille(lisse(c.p) * 0.5))),
  PL("s7p9", "Personnages : le héros admire le certificat, puis le retourne | Action : « Je vais l'encadrer ! » | Caméra : plan rapproché", 6, 24, () => st(herosFeuille(0.8))),

  // ============================================================ SCÈNE 8 — la facture
  PL("s8p1", "Décor : le verso du certificat : FACTURE — 4 800 € — frais de contrôle des excuses | Personnages : puis le héros, la mâchoire qui tombe | Action : « Quatre mille huit cents euros ?! » | Caméra : gros plan sur la facture, puis sur le héros", 7, 0, (c) => (c.T < EV(c).euros + 0.06 ? st(feuilleCam(3.45), { vig: 0.14, sansHud: true }) : st(heros(c, 4.4, 34, { dc: -0.1 })))),
  PL("s8p2", "Personnages : le héros, scandalisé, agite la facture | Action : « Pour frais de contrôle des excuses ?! » (4 800 € à l'écran) | Caméra : plan rapproché", 7, 6, (c) => st(heros(c, 5.6, 38, { sy: 0.52, az: 0.2 }), { euros: true, sansHud: true })),
  PL("s8p3", "Personnages : l'agent, serein | Action : « Vous pouvez contester. » | Caméra : gros plan", 7, 15, (c) => st(agent(c, 4.8, 34))),
  PL("s8p4", "Personnages : l'agent, un doigt levé ; le héros bouche bée ; puis le héros regarde la CAMÉRA, silence | Action : « Mais il vous faudra une excuse valable. » | Caméra : les deux de biais, puis gros plan de face sur le héros", 7, 18, (c) => (c.T < EV(c).regard ? st(biais(lisse(c.p))) : st(vis([SIEGE_X, 2.45, -0.5], 4.6, 34, { az: 0 }), { vig: 0.18 }))),

  // ============================================================ SCÈNE 9 — il rentre à pied
  PL("s9p1", "Personnages : le héros, regard caméra, glacial | Action : « Je rentre à pied. » | Caméra : gros plan de face, fixe", 8, 0, () => st(vis([SIEGE_X, 2.45, -0.5], 4.6, 34, { az: 0 }), { vig: 0.18 })),
  PL("s9p2", "Décor : la citadine, portière ouverte, la file derrière | Personnages : le héros s'éloigne à pied, raide ; l'agent le suit des yeux | Action : « Ne me parlez plus jamais. » | Caméra : plan large de face", 8, 4, () => st(large([2.75, 3.5, 4.7], [2.6, 2.3, -2.4], 38, 0.45))),
  PL("s9p3", "Personnages : l'agent ; au fond le héros s'éloigne ; puis l'agent tamponne SON PROPRE dossier | Action : « Fuite à pied sans justification. » | Caméra : gros plan sur l'agent, puis plongée sur son dossier : FUITE À PIED SANS JUSTIFICATION", 8, 9, () => st(vis([4.75, 2.79, 2.0], 5.6, 38, { az: -0.1, sx: 0.66, dh: 0.3 }))),
];
void [BANDEROLE];
