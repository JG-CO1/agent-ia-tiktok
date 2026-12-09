/**
 * « Rococo » (humour) — mise en scène plan par plan (récit : histoires/recits/humour-rococo.json). Chaque plan démarre sur un mot [scène, mot] (scène 0-based, début du plan = mot − 0,06 s).
 * Les visages restent entre 12 et 62 % de la hauteur (sous-titre à 73 %, interface de l'appli au-delà de 80 %) ; pendant un texte à l'écran (9 à 40 %), les visages sont visés à 45-52 %.
 *   1 La rue : le héros arrive en se déhanchant, l'ami l'interroge, il s'arrête net : « d'humeur rococo »
 *   2 Silence gênant, fenêtre 1 (pose de superstar), le Lidl, le héros danse seul, « Il me faut un groupe »
 *   3 Le recrutement : livreur, policier en pause, mec du bus ; fenêtre 2 (la formation) ; la leçon de danse
 *   4 La ville suit : mairie, passage piéton, le colis qui tombe, fenêtre 3 (pose collective), le boys band, le gyrophare
 *   5 « STOP ! » : la voiture de police, le policier, tout le monde figé, le coup d'œil
 *   6 Le policier ouvre son uniforme (TEAM ROCOCO) et prend le centre ; fenêtre 4 (pose spectaculaire) ; toute la ville danse ; « J'aurais dû rester chez moi »
 */
import type { CtxGen, PlanGen } from "../../types";
import { P, entre, lisse, mel, mel3, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { FEN, R } from "./histoire";
import { tetePos, trouve, type Aff } from "./persos";

type C = CtxGen;
const PI = Math.PI;
const EV = (c: C) => R(c).ev;
const AF = (c: C, id: string): Aff | null => trouve(R(c), id, c.T);
const plus = (a: V3, d: V3): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
const tete = (c: C, id: string, fb: V3, dh = 0): V3 => {
  const a = AF(c, id);
  if (!a) return fb;
  const h = tetePos(a);
  return [h[0], h[1] + dh, h[2]];
};
/** Point devant le visage de `id` (à `dist`, dévié de `az`), à `dh` au-dessus de la tête. */
const devant = (c: C, id: string, fb: V3, dist: number, az = 0, dh = 0.2): V3 => {
  const a = AF(c, id);
  if (!a) return fb;
  const h = tetePos(a);
  const r = a.ry + az;
  return [h[0] + Math.sin(r) * dist, h[1] + dh, h[2] + Math.cos(r) * dist];
};
/** Visage de `id` en gros plan : caméra devant lui (ou à l'azimut monde `monde`), visage visé à `sy` de la hauteur. */
function visage(c: C, id: string, fb: V3, dist: number, fov: number, o: { az?: number; dh?: number; dc?: number; sy?: number; tr?: V3; monde?: number } = {}): Cam {
  const h = tete(c, id, fb, o.dc ?? 0);
  const f: V3 = o.monde === undefined ? devant(c, id, fb, dist, o.az ?? 0, o.dh ?? 0.2) : [h[0] + Math.sin(o.monde) * dist, h[1] + (o.dh ?? 0.2), h[2] + Math.cos(o.monde) * dist];
  return viser(o.tr ? plus(f, o.tr) : f, h, fov, 0.5, o.sy ?? 0.42);
}
/** Plan large fixe vers un point : la caméra en `pos`, qui vise `cible` à `sy`. */
const large = (pos: V3, cible: V3, fov: number, sy = 0.5): Cam => viser(pos, cible, fov, 0.5, sy);

type Opts = { vig?: number; flash?: [string, number]; teinte?: [string, number] };
/** État du plan : caméra, brume de plein jour, vignette légère. Coupe BRUTALE à la fin (aucun fondu). */
function st(c: C, cam: Cam, o: Opts = {}): EtatConte {
  const fx: FxConte = { vignette: o.vig ?? 0.1 };
  if (o.flash) fx.flash = o.flash;
  if (o.teinte) fx.teinte = o.teinte;
  void c;
  return { cam, brouillard: ["#E3F2FF", 170, 560], ciel: "#8EC9F5", fx };
}
const tremble = (T: number, a: number): V3 => secousse(T, a);
const [F1, F2, F3, F4] = FEN;

export const PLANS: PlanGen[] = [
  // ============================================================ SCÈNE 1 — la rue : la démarche, l'arrêt net
  P("s1p1", "Décor : la rue, la supérette au fond, une voiture rouge qui passe, des passants | Personnages : le héros arrive en se déhanchant | Action : « Dans cette ville, tout le monde était normal… » | Caméra : plan large, poussée lente", 0, 0, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-47, -43, k), 5.2, mel(23, 22, k)], [-38, 2.6, 11], 56, 0.62));
  }),
  P("s1p2", "Personnages : le héros, démarche de star, lunettes de soleil | Action : « …jusqu'à LUI. » | Caméra : devant lui, gros plan qui recule", 0, 9, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-38, 3, 11.3], mel(5.6, 6.8, k), 36, { az: 0.45, sy: 0.5 }), { vig: 0.16 });
  }),
  P("s1p3", "Personnages : l'ami, perplexe | Action : « Frère, pourquoi tu marches comme ça ? » | Caméra : gros plan sur l'ami", 0, 10, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "ami", [-32, 3, 11.9], mel(5.8, 5.0, k), 34, { az: 0.35, sy: 0.44 }), { vig: 0.16 });
  }),
  P("s1p4", "Personnages : le héros traverse le cadre en se déhanchant, l'ami le suit des yeux | Action : « …comme ça ? » | Caméra : plan moyen de côté, suit le héros", 0, 13, (c) => {
    const h = tete(c, "heros", [-32, 3, 11.3]);
    return st(c, large([h[0] + 1.5, 3.6, 21], [h[0] + 0.3, 2.6, 11.3], 48, 0.45));
  }),
  P("s1p5", "Personnages : le héros figé en pleine enjambée, sourire de star | Action : « Je crois que je suis… » | Caméra : gros plan sur lui, immobile", 0, 17, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-28.5, 3, 11.3], mel(5.6, 4.8, k), 34, { az: 0.3, sy: 0.44 }), { vig: 0.18 });
  }),
  P("s1p6", "Personnages : le héros, regard dans le vide, sûr de lui | Action : « …d'humeur… » | Caméra : zoom serré", 0, 22, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-28.5, 3, 11.3], mel(4.8, 3.8, k), mel(32, 26, k), { az: 0.2, sy: 0.44 }), { vig: 0.22 });
  }),
  P("s1p7", "Personnages : le héros et l'ami côte à côte, l'ami sans voix | Action : « …rococo. » | Caméra : plan moyen de face", 0, 23, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-28, -29, k), 4.4, mel(23, 20, k)], [-30, 2.7, 11.5], 50, 0.46));
  }),

  // ============================================================ SCÈNE 2 — le silence gênant, la pose de superstar, le Lidl, la danse en solo
  P("s2p1", "Personnages : l'ami, grillon, silence | Action : « Silence… » | Caméra : plan large de face, poussée très lente", 1, 0, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-27, -28, k), 4.6, mel(25, 22, k)], [-30, 2.7, 11.5], 52, 0.46));
  }),
  P("s2p2", "Personnages : l'ami, gêné ; puis le héros qui se redresse et prend la pose (fenêtre 1 : IL A CHANGÉ DE PERSONNALITÉ) | Action : « …gênant. » | Caméra : gros plan sur l'ami, puis zoom rapide sur la pose du héros", 1, 1, (c) => {
    const T = c.T;
    if (T < F1[0] - 0.3) return st(c, visage(c, "ami", [-32, 3, 11.9], mel(5.6, 5.0, lisse(c.p)), 34, { az: 0.3, sy: 0.48 }), { vig: 0.18 });
    // zoom rapide du plan large vers le visage du héros, dans la fenêtre 1
    const k = lisse(entre(T, F1[0] - 0.3, F1[1] + 0.05));
    const h = tete(c, "heros", [-27, 3, 11.2]);
    const f = devant(c, "heros", [-27, 3, 22], mel(15, 6.4, k), mel(0.35, 0.15, k), mel(0.4, 0.3, k));
    return st(c, viser(f, [h[0], h[1] - mel(0.5, 0, k), h[2]], mel(46, 34, k), 0.5, mel(0.55, 0.5, k)), { vig: 0.2 });
  }),
  P("s2p3", "Personnages : l'ami, perplexe, désigne la devanture | Action : « Mais frérot, on est devant le Lidl. » | Caméra : gros plan sur l'ami", 1, 2, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "ami", [-32, 3, 11.9], mel(5.8, 5.0, k), 34, { az: 0.4, sy: 0.44 }), { vig: 0.16 });
  }),
  P("s2p4", "Décor : la devanture « SUPÉRETTE », le héros et l'ami devant | Action : « …le Lidl. » | Caméra : plan large, contre-champ sur la supérette", 1, 8, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-32, -30, k), 6.8, mel(25, 22, k)], [-28, 4.4, 6], 58, 0.45));
  }),
  P("s2p5", "Personnages : le héros danse seul, l'ami le regarde | Action : « Un mec seul… » | Caméra : plan large de face, poussée", 1, 9, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-24, -26, k), 4.8, mel(26, 21, k)], [-28, 2.6, 11.2], 54, 0.5));
  }),
  P("s2p6", "Personnages : le héros danse, bras mous | Action : « …qui danse… » | Caméra : plan moyen de côté", 1, 13, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "heros", [-27, 3, 11.2]);
    return st(c, large([h[0] + mel(8, 6, k), 3.2, h[2] + mel(8, 5.5, k)], [h[0], 2.1, h[2]], 46, 0.47));
  }),
  P("s2p7", "Personnages : le héros, mine triste, la tête basse | Action : « …c'est triste. » | Caméra : gros plan, poussée", 1, 15, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-27, 3, 11.2], mel(5.8, 4.6, k), 34, { az: 0.3, sy: 0.44 }), { vig: 0.22 });
  }),
  P("s2p8", "Personnages : le héros relève la tête, déterminé | Action : « Il me faut… » | Caméra : gros plan, léger recul", 1, 16, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-27, 3, 11.2], mel(4.8, 6.0, k), mel(30, 34, k), { az: -0.3, sy: 0.44 }), { vig: 0.2 });
  }),
  P("s2p9", "Personnages : le héros se retourne, balaie la rue du regard | Action : « …un groupe. » | Caméra : plan moyen, il pivote", 1, 20, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-22, -25, k), 4.6, mel(22, 21, k)], [-27, 2.7, 11], 52, 0.46));
  }),

  // ============================================================ SCÈNE 3 — le recrutement, la formation (fenêtre 2), la leçon de danse
  P("s3p1", "Personnages : le héros pointe du doigt | Action : « Toi… » | Caméra : plan moyen, il désigne hors cadre", 2, 0, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-27, 3, 11.2], mel(7.5, 6.5, k), 38, { az: 0.5, sy: 0.46 }));
  }),
  P("s3p2", "Personnages : le livreur, colis dans les bras, casquette | Action : « …le livreur. » | Caméra : gros plan sur le livreur qui sursaute", 2, 2, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "livreur", [-23.4, 3, 11], mel(6.2, 5.2, k), 36, { az: 0.35, sy: 0.46 }), { vig: 0.16 });
  }),
  P("s3p3", "Personnages : le policier en pause, gobelet de café, moustache | Action : « Toi, le policier. » | Caméra : gros plan, gorgée de café", 2, 5, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "polp", [-27, 3, 8.6], mel(6.2, 5.2, k), 36, { az: 0.3, sy: 0.46 }), { vig: 0.16 });
  }),
  P("s3p4", "Personnages : le mec du bus, à l'abri, silencieux | Action : « Et toi, le mec du bus. » | Caméra : gros plan, il se tourne", 2, 11, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "bus", [-30.6, 3, 11], mel(6.2, 5.2, k), 36, { az: 0.3, sy: 0.46 }), { vig: 0.16 });
  }),
  P("s3p5", "Personnages : le policier en pause, imperturbable | Action : « Je suis en pause. » | Caméra : gros plan sur lui et son gobelet", 2, 12, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "polp", [-27, 3, 8.6], mel(6.4, 5.4, k), 36, { az: -0.3, sy: 0.46 }), { vig: 0.18 });
  }),
  P("s3p6", "Personnages : le héros, grand sourire | Action : « Plus maintenant. » | Caméra : gros plan sur le héros, poussée", 2, 16, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-27, 3, 11.2], mel(6.0, 4.8, k), 34, { az: 0.2, sy: 0.44 }), { vig: 0.2 });
  }),
  P("s3p7", "Personnages : le livreur serre son colis | Action : « Mais j'ai un colis ! » | Caméra : gros plan, le colis dans le cadre", 2, 18, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "livreur", [-23.4, 3, 11], mel(6.4, 5.2, k), 36, { az: 0.25, sy: 0.46, dh: -0.2 }), { vig: 0.16 });
  }),
  P("s3p8", "Personnages : le héros, grand sourire ; puis les trois recrues rejoignent la formation (fenêtre 2 : RECRUTEMENT DU GROUPE) | Action : « Garde-le. » | Caméra : gros plan puis plan large de la formation", 2, 23, (c) => {
    const T = c.T;
    if (T < F2[0] - 0.9) return st(c, visage(c, "heros", [-27, 3, 11.2], mel(6.0, 5.0, lisse(c.p)), 34, { az: -0.25, sy: 0.46 }), { vig: 0.18 });
    const k = lisse(entre(T, F2[0] - 0.9, F2[1]));
    return st(c, large([mel(-36, -33, k), mel(5.4, 4.8, k), mel(24, 22, k)], [-27, 2.6, 10.6], mel(60, 56, k), 0.58));
  }),
  P("s3p9", "Personnages : le héros et ses recrues alignés, « deux pas à droite » | Action : « Deux pas… » | Caméra : plan large de dos, comme un jeu à la troisième personne", 2, 24, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-34, -33, k), 6.4, mel(2.6, 4.2, k)], [-27, 3.4, 11.4], 52, 0.5));
  }),
  P("s3p10", "Personnages : les recrues glissent de deux pas à gauche | Action : « …à gauche. » | Caméra : plan moyen de dos, plus bas", 2, 28, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-31, -29, k), 4.8, mel(3.4, 2.6, k)], [-27, 3.0, 11.4], 52, 0.5));
  }),
  P("s3p11", "Personnages : le groupe lève les bras | Action : « Les bras. » | Caméra : plan large de face, légèrement plongeant", 2, 31, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-31, -29, k), 6.4, mel(24, 22, k)], [-27, 2.8, 10.8], 56, 0.5));
  }),
  P("s3p12", "Personnages : le groupe tourne sur lui-même d'un demi-tour | Action : « Demi-tour. » | Caméra : plan moyen, tourne avec eux", 2, 33, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-31, -26, k), 4.6, mel(21, 22, k)], [-27, 2.8, 10.8], 54, 0.5));
  }),
  P("s3p13", "Personnages : la pose finale, les quatre alignés, visages joyeux | Action : « Pose. » | Caméra : plan moyen de face, léger recul", 2, 34, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-27, -27, k), mel(4.2, 5.0, k), mel(20, 24, k)], [-27, 3.0, 10.8], 54, 0.5));
  }),
  P("s3p14", "Personnages : le livreur danse, le colis à bout de bras | Action : « Le livreur a compris le concept. » | Caméra : plan moyen sur le livreur", 2, 36, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "livreur", [-23.4, 3, 11], mel(8.2, 6.6, k), 40, { az: 0.3, sy: 0.46, dc: -0.3 }), { vig: 0.12 });
  }),
  P("s3p15", "Personnages : le colis fait sa petite danse, il saute sur place | Action : « Le colis aussi. » | Caméra : gros plan sur le colis et le livreur", 2, 42, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "livreur", [-23.4, 3, 11], mel(6.0, 5.0, k), 38, { az: 0.2, sy: 0.46, dc: -0.5 }), { vig: 0.12 });
  }),

  // ============================================================ SCÈNE 4 — la ville suit, la pose collective (fenêtre 3), le boys band, le gyrophare
  P("s4p1", "Personnages : tous les habitants rejoignent la chorégraphie, la rue danse | Action : « La ville entière suit. » | Caméra : plan large, en diagonale", 3, 0, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-48, -46, k), 6.4, mel(25, 23, k)], [-29, 2.4, 9.5], 58, 0.5));
  }),
  P("s4p2", "Personnages : un habitant danse sur les marches de la mairie | Action : « Devant la mairie. » | Caméra : plan large frontal, la mairie en fond", 3, 4, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(8, 14, k), 5.8, mel(22, 20, k)], [14, 3.4, 4], 56, 0.5));
  }),
  P("s4p3", "Personnages : un piéton danse au milieu du passage piéton, une voiture bleue klaxonne | Action : « Au passage piéton. » | Caméra : plan moyen depuis le trottoir", 3, 8, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-12, -9, k), 4.4, 12.5], [-6, 2.6, 20], 50, 0.5));
  }),
  P("s4p4", "Personnages : le livreur, colis sous le bras, devant une porte | Action : « Le livreur… » | Caméra : plan moyen de face", 3, 11, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "livreur", [-23.4, 3, 11], mel(9.0, 7.4, k), 42, { az: 0.3, sy: 0.46, dc: -0.2 }));
  }),
  P("s4p5", "Personnages : le livreur, l'air coupable, un colis sous le bras | Action : « …rate sa livraison… » | Caméra : gros plan sur le livreur", 3, 12, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "livreur", [-23.4, 3, 11], mel(6.6, 5.4, k), 36, { az: 0.3, sy: 0.46 }), { vig: 0.16 });
  }),
  P("s4p6", "Personnages : le livreur pose le colis par terre pour faire une pose, le colis tombe (BONK), un habitant sort de chez lui ; fenêtre 3 : pose collective synchronisée (LE NOUVEAU BOYS BAND DE LA VILLE) | Action : « …pour une pose. » | Caméra : plan moyen, puis caméra basse devant le groupe et zoom arrière", 3, 14, (c) => {
    const T = c.T;
    const ev = EV(c);
    if (T < ev.pose3 + 1.5) {
      const k = lisse(c.p);
      return st(c, visage(c, "livreur", [-23.4, 3, 11], mel(8.0, 6.4, k), 42, { az: 0.3, sy: 0.46, dc: -0.3 }), { vig: 0.12 });
    }
    // fenêtre 3 : caméra basse (mais les visages restent dans le cadre) qui recule
    const k = lisse(entre(T, ev.pose3 + 1.5, F3[1]));
    return st(c, large([mel(-29, -27, k), mel(2.4, 3.6, k), mel(18, 29, k)], [-27, mel(3.1, 2.8, k), 10.6], mel(52, 58, k), 0.5), { vig: 0.12 });
  }),
  P("s4p7", "Personnages : les cinq danseurs en ligne, pose de boys band | Action : « Voilà. Un boys band est né. » | Caméra : plan moyen de face, rotation lente", 3, 18, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-31, -23, k), 4.4, mel(20, 21, k)], [-27, 2.8, 10.6], 56, 0.5));
  }),
  P("s4p8", "Personnages : le groupe, effets de scène | Action : « …boys band… » | Caméra : plan large, panoramique", 3, 20, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-22, -33, k), mel(4.6, 5.6, k), mel(24, 22, k)], [-27, 2.8, 10.6], 56, 0.5));
  }),
  P("s4p9", "Personnages : l'ami, dépité, se tient à l'écart | Action : « Personne n'avait rien demandé. » | Caméra : gros plan sur l'ami", 3, 24, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "ami", [-32.4, 3, 13.2], mel(6.0, 5.0, k), 36, { az: 0.3, sy: 0.46 }), { vig: 0.18 });
  }),
  P("s4p10", "Décor : la rue au loin, une voiture de police arrive, gyrophare et sirène | Action : « Et là… » | Caméra : plan large depuis la route, la voiture entre dans le champ", 3, 28, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(8, 4, k), 4.6, 26.5], [mel(-4, -10, k), 2.8, 18.5], 52, 0.5));
  }),
  P("s4p11", "Personnages : la voiture de police s'arrête, gyrophare rouge et bleu | Action : « …un gyrophare. » | Caméra : plan rapproché sur la voiture", 3, 31, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(2.5, 0.5, k), 3.8, 25.5], [-10, 2.6, 18.5], mel(46, 42, k), 0.48), { vig: 0.16 });
  }),

  // ============================================================ SCÈNE 5 — « STOP ! » : l'arrestation
  P("s5p1", "Personnages : le policier descend de la voiture et court vers le groupe, tout le monde se fige en pose | Action : « STOP ! » | Caméra : plan large, le policier traverse la rue", 4, 0, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-14, -22, k), 4.8, 27], [mel(-18, -25, k), 2.8, 13], 56, 0.5));
  }),
  P("s5p2", "Personnages : le policier, lunettes de soleil, mine sévère, doigt pointé | Action : « Vous êtes tous arrêtés… » | Caméra : gros plan sur lui", 4, 2, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "policier", [-23.5, 3, 13.8], mel(6.0, 5.0, k), 36, { monde: 0.1, sy: 0.46 }), { vig: 0.18 });
  }),
  P("s5p3", "Personnages : les danseurs figés en pose, sueur et yeux écarquillés | Action : « …pour excès de chorégraphie ! » | Caméra : plan moyen sur la bande figée", 4, 9, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-30, -25, k), 4.6, mel(21, 20, k)], [-27, 2.9, 10.8], 52, 0.5));
  }),
  P("s5p4", "Personnages : le héros, figé dans sa pose, sourire crispé | Action : « Monsieur, on peut… » | Caméra : gros plan sur le héros", 4, 11, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-27, 3, 11.2], mel(6.0, 4.8, k), 34, { az: 0.2, sy: 0.44 }), { vig: 0.2 });
  }),
  P("s5p5", "Personnages : le héros, mains jointes, supplie | Action : « …finir le refrain ? » | Caméra : gros plan, poussée", 4, 18, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "heros", [-27, 3, 11.2], mel(4.8, 3.9, k), mel(32, 28, k), { az: -0.2, sy: 0.44 }), { vig: 0.24 });
  }),
  P("s5p6", "Personnages : le policier, inflexible | Action : « Non. » | Caméra : gros plan fixe sur le policier", 4, 20, (c) => st(c, visage(c, "policier", [-23.5, 3, 13.8], 4.8, 32, { monde: -0.9, sy: 0.44 }), { vig: 0.26 })),
  P("s5p7", "Personnages : le policier, de face, regarde à gauche | Action : « Le policier… » | Caméra : plan moyen, il tourne la tête", 4, 21, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "policier", [-23.5, 3, 13.8], mel(7.0, 6.0, k), 40, { az: 0.3, sy: 0.46 }), { vig: 0.16 });
  }),
  P("s5p8", "Personnages : le policier regarde à droite, puis à gauche, suspicieux | Action : « …vérifie… » | Caméra : gros plan sur ses lunettes", 4, 23, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "policier", [-23.5, 3, 13.8], mel(5.2, 4.4, k), 32, { az: 0.2, sy: 0.44 }), { vig: 0.22 });
  }),
  P("s5p9", "Personnages : le policier, les yeux qui balaient la rue ; la bande toujours figée | Action : « …que personne ne le regarde. » | Caméra : plan moyen, la bande figée derrière lui", 4, 28, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-18, -19.5, k), 4.2, mel(22, 20, k)], [-23.5, 2.7, 13.8], 50, 0.5));
  }),

  // ============================================================ SCÈNE 6 — le policier prend le centre, la fenêtre 4, toute la ville danse
  P("s6p1", "Personnages : le policier retire ses lunettes de soleil | Action : « Bon. » | Caméra : gros plan, le visage se révèle", 5, 0, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "policier", [-23.5, 3, 13.8], mel(5.2, 4.2, k), 32, { az: 0.2, sy: 0.44 }), { vig: 0.22 });
  }),
  P("s6p2", "Personnages : le policier ouvre son uniforme : t-shirt « TEAM ROCOCO » avec un cœur | Action : « Mais… » | Caméra : plan moyen, tout le haut du corps visible", 5, 1, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "policier", [-23.5, 3, 13.8], mel(6.8, 6.0, k), 40, { az: 0.2, sy: 0.46, dc: -0.5 }), { vig: 0.16 });
  }),
  P("s6p3", "Personnages : le policier fend la bande figée vers le centre | Action : « …je prends le centre. » | Caméra : plan large, il avance vers le centre", 5, 6, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-30, -26, k), 4.8, 22], [-26, 2.8, 12.3], 52, 0.5));
  }),
  P("s6p4", "Personnages : le policier au centre, la bande derrière lui | Action : « Il danse. » | Caméra : plan moyen de face", 5, 7, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "policier", [-27, 3, 12.6], mel(8.0, 7.0, k), 42, { az: 0.2, sy: 0.46, dc: -0.3 }), { vig: 0.12 });
  }),
  P("s6p5", "Personnages : le policier fait un moonwalk | Action : « …danse. » | Caméra : plan moyen de côté qui accompagne le glissement", 5, 8, (c) => {
    const h = tete(c, "policier", [-27, 3, 12.6]);
    return st(c, large([h[0] + 3, 3.4, h[2] + 8.4], [h[0], 2.3, h[2]], 46, 0.48));
  }),
  P("s6p6", "Personnages : le policier saute les bras en l'air | Action : « Mieux… » | Caméra : plan moyen de face, il décolle", 5, 9, (c) => {
    const h = tete(c, "policier", [-27, 3, 12.6]);
    return st(c, large([h[0] - 1, 4.0, h[2] + 9.2], [h[0], h[1] - 0.6, h[2]], 46, 0.46));
  }),
  P("s6p7", "Personnages : deuxième saut puis grand écart, la bande bouche bée | Action : « …que tout le monde. » | Caméra : plan large de face, il enchaîne", 5, 11, (c) => {
    const k = lisse(c.p);
    const h = tete(c, "policier", [-27, 3, 12.6]);
    return st(c, large([h[0] - 1.2, mel(3.6, 4.4, k), h[2] + mel(9.4, 10.4, k)], [h[0], 1.8, h[2]], mel(48, 52, k), 0.52));
  }),
  P("s6p8", "Personnages : le policier en pose de leader, poing levé ; fenêtre 4 : LE PIRE, C'ÉTAIT LE LEADER | Action : « …monde. » | Caméra : plan moyen, puis gros plan sur la pose, zoom brutal", 5, 13, (c) => {
    const T = c.T;
    const ev = EV(c);
    if (T < F4[0] + 0.15) {
      const k = lisse(entre(T, ev.monde - 0.06, F4[0] + 0.15));
      return st(c, visage(c, "policier", [-27, 3, 12.6], mel(9.0, 7.0, k), 42, { az: 0.15, sy: 0.5, dc: -0.2 }), { vig: 0.14 });
    }
    // zoom brutal sur la pose spectaculaire : en 0,2 s, la caméra se rapproche de lui
    const k = lisse(entre(T, F4[0] + 0.15, F4[0] + 0.4));
    const kk = lisse(entre(T, F4[0] + 0.4, F4[1] + 0.1));
    return st(c, visage(c, "policier", [-27, 3, 12.6], mel(mel(7.0, 4.6, k), 4.0, kk), mel(mel(42, 32, k), 28, kk), { az: 0.15, sy: 0.5, dc: -0.1 }), { vig: 0.26 });
  }),
  P("s6p9", "Personnages : toute la ville danse derrière le policier, au centre ; l'ami au premier plan, bras ballants | Action : « La police… » | Caméra : plan large, la rue entière derrière le policier", 5, 14, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-44, -40, k), 6.2, mel(27, 25, k)], [-27, 2.6, 10.5], 62, 0.54));
  }),
  P("s6p10", "Personnages : le policier mène la chorégraphie, deux pas à droite, deux pas à gauche | Action : « …est officiellement… » | Caméra : plan moyen de face sur le leader", 5, 17, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "policier", [-27, 3, 12.6], mel(9.0, 7.6, k), 44, { az: 0.2, sy: 0.5, dc: -0.3 }), { vig: 0.12 });
  }),
  P("s6p11", "Personnages : le policier et le groupe, tout sourire | Action : « …d'humeur rococo. » | Caméra : plan large de trois quarts, légère rotation", 5, 18, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-37, -33, k), 5.6, mel(26, 24, k)], [-27, 2.7, 10.8], 60, 0.54));
  }),
  P("s6p12", "Personnages : l'ami, seul immobile, résigné | Action : « J'aurais dû rester chez moi. » | Caméra : gros plan sur l'ami, la bande danse derrière lui", 5, 20, (c) => {
    const k = lisse(c.p);
    return st(c, visage(c, "ami", [-32.4, 3, 13.2], mel(6.0, 5.2, k), 36, { az: 0.3, sy: 0.46 }), { vig: 0.2 });
  }),
  P("s6p13", "Personnages : toute la ville fait la pose finale derrière l'ami | Action : « …chez moi. » | Caméra : plan moyen, l'ami au premier plan, la pose collective derrière lui ; coupe brutale à la fin", 5, 24, (c) => {
    const k = lisse(c.p);
    return st(c, large([mel(-36, -35, k), 4.6, mel(21, 20, k)], [-31, 2.9, 12.5], 56, 0.5));
  }),
];

void [PI, mel3, tremble];
