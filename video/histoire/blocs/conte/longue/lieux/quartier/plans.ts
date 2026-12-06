/**
 * Plans de caméra du lieu « quartier » — scène 1 : « Règle n°1 : ne jamais fermer sa maison à clé » (module SANS React).
 * 17 plans calés sur les mots : travelling dans la rue, plaque et serrure de la porte rouge, fenêtres ouvertes, le vieux voisin, le flash de la tempête (maison disparue),
 * le terrain vide, la petite fille devant sa porte, la serrure, l'intérieur, toutes les fenêtres qui s'éteignent d'un coup, la porte qui s'ouvre sur la petite fille seule,
 * l'inscription lumineuse, le narrateur qui photographie, l'écran du téléphone (galerie puis vieille photo), cloche au loin.
 * Éclairage : bleu du soir et fenêtres dorées ; tempête sombre à éclairs (le récit du voisin) ; matin gris et or sur le terrain vide.
 * Sujet toujours au-dessus des 20 % du bas (sous-titres).
 */
import { PL } from "../../contrat";
import { D, lisse, mel, mel3, viser } from "../../../cam";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PHONE_P, PORTE, eclair, type Amb, type V3 } from "./repere";

const S = 1;
const BR: Record<Amb, [string, number, number]> = { soir: ["#2A2652", 36, 210], tempete: ["#2A323E", 20, 140], matin: ["#E8D2B0", 46, 230] };
const CIEL: Record<Amb, string> = { soir: "#2A2250", tempete: "#323C48", matin: "#EBD2A8" };
const E = (amb: Amb, cam: EtatConte["cam"], o: { fx?: EtatConte["fx"]; br?: [string, number, number] } = {}): EtatConte => ({ cam, ambiance: amb, brouillard: o.br ?? BR[amb], ciel: CIEL[amb], fx: { vignette: 0.4, ...o.fx } });
const V = (pos: V3, cible: V3, fov = 46, sy = 0.42) => viser(pos, cible, fov, 0.5, sy);
const narP = (c: CtxGen): V3 => D(c).acteur("quartier.nar", c.T)?.p ?? [0, 0, 0];
const ev = (c: CtxGen) => D(c).ev;
const LOCK: V3 = [PORTE.x0 + PORTE.poigneeX, PORTE.serrureY, PORTE.z];
const [PX, , PZ] = PHONE_P;

export const PLANS = [
  // 1 — « La première règle était inscrite sur toutes les portes » : travelling latéral dans la rue, le terrain vide derrière le narrateur
  PL("quartier", "s02p1", "Décor : une rue de petites maisons cubiques de toutes les couleurs, fenêtres dorées, lampadaires, un terrain vide entre deux maisons | Personnages : le narrateur qui marche le long des maisons | Action/expressions : marche tranquille, regard curieux | Caméra : travelling latéral qui accompagne le narrateur, léger mouvement montant | Lumière : bleu du soir, halos dorés des lampadaires, ciel orangé à l'horizon | Effets : poussière lumineuse, vignette | Son : vent doux, grillons, pas", S, 0, (c) => {
    const k = lisse(c.p);
    const p = narP(c);
    return E("soir", V([p[0] - mel(3.2, 1.0, k), mel(2.5, 3.4, k), mel(6.6, 3.4, k)], [p[0] + 5.2, 3.2, -8.5], mel(50, 46, k), 0.45));
  }),
  // 2 — « ne jamais fermer sa maison à clé » : la plaque sur la porte rouge, puis la serrure
  PL("quartier", "s02p2", "Décor : la porte rouge de la maison, une plaque « ne jamais fermer sa maison à clé » (clé barrée de rouge), la serrure en laiton | Personnages : aucun | Action/expressions : — | Caméra : travelling avant de la plaque vers la serrure | Lumière : lampe de porche chaude, bleu du soir | Effets : vignette | Son : pas au loin, vent", S, 10, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([-0.2, 3.1, -3.4], [1.5, 3.0, -6.0], k), mel3([-0.45, 3.5, PORTE.z], [LOCK[0], 2.9, PORTE.z], k), mel(38, 26, k), 0.44), { fx: { vignette: 0.48 } });
  }),
  // 3 — « Les habitants laissaient même leurs fenêtres ouvertes pendant la nuit » : plan large de la rue, grue montante, le narrateur passe devant les maisons
  PL("quartier", "s02p3", "Décor : la rue de nuit, maisons colorées aux fenêtres éclairées et aux volets ouverts, rideaux, lampadaires | Personnages : le narrateur qui traverse le plan en marchant | Action/expressions : il regarde les fenêtres ouvertes | Caméra : grue lente qui monte et avance le long de la rue | Lumière : dorée aux fenêtres, bleu profond dans la rue | Effets : brume basse | Son : grillons, léger vent", S, 17, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([-9.5, 3.2, 3.6], [-1, 6.0, 5.4], k), mel3([-4, 4.6, -9], [8, 4.6, -9], k), mel(54, 52, k), 0.43));
  }),
  // 4 — « Mon voisin m'a expliqué » : par-dessus l'épaule du narrateur, le vieux voisin sous son porche
  PL("quartier", "s02p4", "Décor : le porche du voisin, banc, fauteuil, lampe de porche, la rue derrière | Personnages : le vieux voisin (cardigan, feutre, canne) face au narrateur de dos, carnet à la main | Action/expressions : le voisin raconte, grave | Caméra : par-dessus l'épaule du narrateur, avance lente | Lumière : lampe de porche chaude | Effets : brume | Son : voix étouffée, vent", S, 27, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([7.8, 3.6, -2.6], [9.2, 3.4, -3.4], k), [16.4, 2.7, -7.0], mel(44, 38, k), 0.43));
  }),
  // 5 — « qu'autrefois, une famille avait verrouillé sa porte » : flash de la tempête, la maison qui n'existe plus, porte fermée à clé
  PL("quartier", "s02p5", "Décor : une maison bleue sur le terrain vide, fenêtres sombres, porte fermée, pluie, ciel d'orage | Personnages : aucun | Action/expressions : la maison est fermée à clé | Caméra : travelling avant vers la porte, légère contre-plongée | Lumière : gris-bleu de tempête, une seule fenêtre dorée | Effets : pluie, vignette | Son : pluie, vent, grondement", S, 31, (c) => {
    const k = lisse(c.p);
    return E("tempete", V(mel3([-14.5, 3.0, 4.6], [-17.8, 2.9, -0.6], k), mel3([-19, 3.6, -9], [-19, 2.6, -9], k), mel(48, 38, k), 0.43), { fx: { vignette: 0.55, flash: ["#DDE8FF", eclair(c.T, ev(c)) * 0.4] } });
  }),
  // 6 — « pendant une tempête » : éclair sur la façade et le ciel
  PL("quartier", "s02p6", "Décor : la façade de la maison pendant l'orage, pluie en rideau, lampadaire qui vacille | Personnages : aucun | Action/expressions : l'éclair illumine la maison | Caméra : contre-plongée basse, léger tremblement | Lumière : éclairs blancs, ombres dures | Effets : pluie, flash | Son : tonnerre", S, 38, (c) => {
    const k = lisse(c.p);
    const sh = Math.sin(c.T * 41) * 0.03;
    return E("tempete", V([-24 + 2.0 * k + sh, 1.6, 3.6], [-19, 4.4 + 0.4 * k, -9], mel(52, 46, k), 0.45), { fx: { vignette: 0.6, flash: ["#E8F0FF", eclair(c.T, ev(c)) * 0.7] } });
  }),
  // 7 — « Le lendemain matin, toute la maison avait disparu » : le matin, la maison qui se dissout sur le terrain vide
  PL("quartier", "s02p7", "Décor : le terrain vide entre deux maisons, lumière grise et dorée du matin, la maison bleue qui se dissout en poussière d'or | Personnages : aucun | Action/expressions : la maison s'efface | Caméra : plan large, recul lent | Lumière : matin gris-or, brume | Effets : poussière dorée qui monte | Son : vent, silence", S, 41, (c) => {
    const k = lisse(c.p);
    return E("matin", V(mel3([-20, 3.6, 4.8], [-19, 5.0, 7.4], k), [-19, 3.6, -12], mel(54, 56, k), 0.43), { fx: { vignette: 0.3 } });
  }),
  // 8 — « Pas détruite. Disparue, comme si elle n'avait jamais existé » : grue au-dessus du terrain vide
  PL("quartier", "s02p8", "Décor : l'herbe haute du terrain vide, les flancs nus des deux maisons voisines, le trottoir qui continue | Personnages : aucun | Action/expressions : vide | Caméra : grue qui s'élève au-dessus du terrain | Lumière : matin gris-or | Effets : poussière dorée, brume | Son : vent dans l'herbe", S, 49, (c) => {
    const k = lisse(c.p);
    return E("matin", V(mel3([-19, 2.2, 3.8], [-19, 15, 9.5], k), mel3([-19, 1.0, -13], [-19, 1.0, -12], k), mel(52, 52, k), 0.45), { fx: { vignette: 0.3 } });
  }),
  // 9 — « Un soir, j'ai vu une petite fille essayer de rentrer chez elle » : la rue le soir, la fillette accourt vers la porte rouge
  PL("quartier", "s02p9", "Décor : la maison à la porte rouge de nuit, fenêtres dorées, lampadaires | Personnages : une petite fille en ciré jaune qui court vers la porte et tire sur la poignée | Action/expressions : elle secoue la poignée, inquiète | Caméra : depuis le trottoir d'en face, avance lente | Lumière : bleu du soir, fenêtres chaudes | Effets : brume | Son : course, poignée qui cliquette", S, 58, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([-7.5, 3.2, 6.6], [-3.6, 2.8, 3.4], k), mel3([-0.6, 2.7, -9], [0.7, 2.2, -9], k), mel(46, 36, k), 0.43));
  }),
  // 10 — « Sa porte était verrouillée » : gros plan sur la serrure et la main de la fillette
  PL("quartier", "s02p10", "Décor : la porte rouge de près, serrure en laiton, poignée qui bouge | Personnages : la petite fille, la main sur la poignée, le visage levé | Action/expressions : elle tire, la poignée résiste | Caméra : gros plan de biais sur la serrure | Lumière : lampe de porche, ombres chaudes | Effets : vignette | Son : poignée, clic de serrure", S, 70, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([-1.4, 2.0, -4.6], [-0.4, 2.0, -5.6], k), [PORTE.x0 + PORTE.poigneeX - 0.5, mel(1.9, 2.3, k), PORTE.z], 44, 0.42), { fx: { vignette: 0.5 } });
  }),
  // 11 — « Sa mère avait oublié la règle » : l'intérieur, la mère debout devant la porte, la clé tournée dans la serrure
  PL("quartier", "s02p11", "Décor : le salon de la maison, lampe allumée, canapé, escalier, la porte vue de l'intérieur avec la clé tournée dans la serrure | Personnages : la mère de la petite fille, la main près de la clé, le visage inquiet | Action/expressions : elle a verrouillé, elle hésite | Caméra : plan d'intérieur, travelling avant lent | Lumière : lampes chaudes, la rue bleue visible par les fenêtres | Effets : brume légère | Son : poignée de l'autre côté, silence", S, 74, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([-3.0, 3.6, -16.5], [-2.2, 3.4, -15.0], k), mel3([0.7, 2.7, -9.9], [0.9, 2.8, -9.8], k), mel(50, 44, k), 0.38), { br: ["#2A2652", 60, 240], fx: { vignette: 0.5 } });
  }),
  // 12 — « Soudain, toutes les fenêtres de la maison se sont éteintes en même temps » : la façade, d'un coup tout s'éteint
  PL("quartier", "s02p12", "Décor : la façade de la maison rouge dont toutes les fenêtres s'éteignent d'un coup, les autres maisons restent allumées | Personnages : le narrateur au loin | Action/expressions : sursaut | Caméra : travelling avant sur la façade | Lumière : fenêtres dorées puis noires | Effets : vignette qui se resserre | Son : claquement sourd, chute de ronflement", S, 80, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([-6.5, 3.8, 4.0], [-2.4, 4.4, -1.4], k), [0, 5.0, -9], mel(52, 50, k), 0.4), { fx: { vignette: 0.5 } });
  }),
  // 13 — « Quand la porte s'est finalement ouverte, la petite fille était seule » : la porte s'ouvre sur le salon noir, la fillette seule au fond
  PL("quartier", "s02p13", "Décor : la porte rouge qui s'ouvre sur le salon éteint, silhouette de la petite fille au fond | Personnages : la petite fille, seule, immobile dans le noir | Action/expressions : la clé a tourné, personne derrière | Caméra : travelling avant lent vers l'ouverture de la porte | Lumière : façade éteinte, lueur lointaine | Effets : vignette | Son : clé, grincement de porte", S, 93, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([3.8, 2.8, -2.4], [1.9, 2.5, -5.6], k), mel3([-0.2, 2.6, -9.3], [0.3, 2.2, -14.0], k), mel(38, 30, k), 0.43), { fx: { vignette: 0.55 } });
  }),
  // 14 — « Sur le mur, une phrase était apparue : Quelqu'un doit toujours pouvoir rentrer » : l'inscription lumineuse sur le mur du salon, la fillette de dos
  PL("quartier", "s02p14", "Décor : le salon éteint, le grand mur du fond sur lequel apparaissent, mot à mot, des lettres dorées lumineuses « QUELQU'UN DOIT TOUJOURS POUVOIR RENTRER. » | Personnages : la petite fille, de dos, au premier plan | Action/expressions : elle lit | Caméra : travelling avant très lent dans le salon | Lumière : seules les lettres éclairent la pièce, halo doré | Effets : lueur dorée, vignette | Son : nappe grave, scintillement", S, 104, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([2.4, 3.4, -10.0], [1.4, 3.3, -11.5], k), [0.3, 2.1, -19.7], mel(52, 48, k), 0.42), { br: ["#14122E", 60, 240], fx: { vignette: 0.5 } });
  }),
  // 15 — « J'ai photographié l'inscription » : par-dessus l'épaule du narrateur qui lève son téléphone
  PL("quartier", "s02p15", "Décor : l'entrée de la maison, l'inscription dorée qui brille au fond | Personnages : le narrateur au seuil, de dos, le téléphone levé, la petite fille dans l'ombre | Action/expressions : il photographie | Caméra : par-dessus l'épaule, avance lente | Lumière : lueur dorée du fond, rue bleue | Effets : flash du téléphone | Son : déclencheur", S, 119, (c) => {
    const k = lisse(c.p);
    return E("soir", V(mel3([0.2, 3.3, -2.6], [0.2, 3.2, -3.6], k), mel3([0.2, 2.4, -17], [0.2, 2.4, -18], k), mel(56, 50, k), 0.46), { fx: { vignette: 0.45, flash: ["#FFFFFF", Math.max(0, 1 - Math.abs(c.T - ev(c)["quartier.photo"]) / 0.12) * 0.5] } });
  }),
  // 16 — « Au dos de mon téléphone » : l'écran du téléphone, la galerie défile
  PL("quartier", "s02p16", "Décor : l'écran d'un téléphone tenu par une main, fond sombre à bokeh doré | Personnages : une main | Action/expressions : le pouce fait défiler les photos | Caméra : plan fixe en légère avance sur l'écran | Lumière : écran blanc, bokeh chaud | Effets : vignette | Son : défilement discret", S, 122, (c) => {
    const k = lisse(c.p);
    return E("soir", V([PX + 0.2, 3.1, PZ + mel(12.2, 11.0, k)], [PX, 3.0, PZ], 40, 0.43), { br: ["#0E1430", 80, 300], fx: { vignette: 0.4 } });
  }),
  // 17 — « j'ai retrouvé une vieille photo de moi devant cette même maison » : la vieille photo s'ouvre en plein écran ; cloche au loin
  PL("quartier", "s02p17", "Décor : l'écran du téléphone sur lequel une vieille photo jaunie s'agrandit : un petit garçon (le narrateur enfant) devant la maison à la porte rouge | Personnages : l'enfant de la photo | Action/expressions : la photo se déploie | Caméra : travelling avant jusqu'à la photo plein cadre | Lumière : écran chaud, bokeh | Effets : vignette | Son : cloche au loin", S, 127, (c) => {
    const k = lisse(c.p);
    return E("soir", V([PX + mel(0.2, 0.05, k), mel(3.4, 3.55, k), PZ + mel(11.0, 5.6, k)], [PX, mel(3.0, 3.5, k), PZ], mel(40, 36, k), 0.42), { br: ["#0E1430", 80, 300], fx: { vignette: 0.42 } });
  }),
];
void lisse;
