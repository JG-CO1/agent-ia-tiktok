/**
 * Plans du lieu « qatar » (vidéo Messi, module SANS React) — scène 5, mots 108 → 265 (385,0 → 443,5 s), palette OR, nuit dans le désert.
 * Identifiants s05pD01… (D = agent D). Le plan précédent (lieu « reconquete ») finit au mot 107 ; le suivant (scène 6, « miami ») démarre au mot 0.
 * D01 QATAR 2022, le stade doré dans le désert (grue aérienne) · D02 tout commence mal (travelling bas) · D03 « 1 – 2 », penalty de Messi ·
 * D04 l'escalier doré des victoires (travelling latéral) · D05 18 DÉCEMBRE 2022, alignement (grue) · D06 « 1 – 0 » puis « 2 – 0 » ·
 * D07 « 80' », « 2 – 1 », « 2 – 2 » · D08 prolongation, « 3 – 2 » · D09 penalty adverse, « 3 – 3 » · D10 tirs au but : Messi réussit, le gardien arrête ·
 * D11 le dernier tir (RALENTI), « 4 – 2 » · D12 champion du monde : la coupe générique soulevée (contre-plongée, confettis) ·
 * D13 deuxième sphère dorée MEILLEUR JOUEUR · D14 « ×2 », grue de recul, feux d'artifice, fondu de sortie.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, melCam, orbite, secousse, viser, type Cam, type V3 } from "../../../cam";
import { ECRAN_M, ECRAN_P, ESC_X0, MARCHES, MARCHE_L, kT, trajet, type Ev } from "./pos";

const ev = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const S = 5;
const BRUME: [string, number, number] = ["#1A1208", 150, 560];

type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; tremble?: number };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const s = o.tremble ? secousse(c.T, o.tremble) : ([0, 0, 0] as V3);
  const cam2: Cam = o.tremble ? { ...cam, pos: [cam.pos[0] + s[0], cam.pos[1] + s[1], cam.pos[2] + s[2]] } : cam;
  return {
    cam: cam2,
    brouillard: BRUME,
    ciel: "#120C14",
    fx: { vignette: o.vignette ?? 0.32, teinte: o.teinte ?? ["#FFC870", 0.07], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const flashA = (c: CtxGen, T0: number, dur: number, max: number, couleur = "#FFFFFF"): [string, number] => [couleur, c.T < T0 ? 0 : Math.max(0, 1 - (c.T - T0) / dur) * max];
const k2 = (c: CtxGen, a: number, b: number) => lisse(entre(c.p, a, b));
const kTT = (c: CtxGen, a: number, b: number) => lisse(kT(c.T, a, b));

export const PLANS: PlanLongue[] = [
  // D01 · « Puis vient la Coupe du monde 2022, au Qatar. »
  PL("qatar", "s05pD01", "Décor : la nuit dans le désert, dunes, un stade moderne GÉNÉRIQUE à la façade dorée ajourée, toit lumineux, une ville basse au loin | Personnages : aucun (foule minuscule dans les tribunes) | Action : la Coupe du monde 2022 commence | Caméra : grue aérienne qui plonge du ciel vers le stade | Lumière : dorée, chaude, ciel nocturne violet sombre | Effets : légende « QATAR 2022 », feux d'artifice discrets, flash doré d'entrée | Son : vent du désert, clameur qui monte, feux d'artifice lointains", S, 108, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-250, 120, 235], [-118, 46, 104], k), mel3([0, 6, 0], [6, 8, 0], k), mel(46, 42, k), 0.5, 0.5), { flash: flashA(c, c.T - c.t, 0.5, 0.22, "#FFD27A"), vignette: 0.3 });
  }),
  // D02 · « Et tout commence mal : pour son premier match, »
  PL("qatar", "s05pD02", "Décor : la pelouse dorée sous les projecteurs, tribunes ciel et blanc | Personnages : Messi (bandeau de capitaine), mains sur les hanches ; des adversaires verts génériques fêtent un but derrière lui ; deux coéquipiers abattus | Action : tout commence mal | Caméra : travelling latéral bas qui passe devant Messi, adversaires en fond | Lumière : dorée mais froide sur Messi | Effets : aucun | Son : clameur adverse, sifflets", S, 117, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-15, 2.6, 21], [-8.5, 2.5, 21.5], k), mel3([1.5, 1.7, 2.5], [6.5, 1.7, 1], k), 40, 0.5, 0.5), { vignette: 0.38, teinte: ["#C8B890", 0.08] });
  }),
  // D03 · « l'Argentine perd deux à un contre l'Arabie saoudite, malgré un but de Messi sur penalty. »
  PL("qatar", "s05pD03", "Décor : l'écran géant au-dessus du but affiche « 1 – 2 », puis le point de penalty, le but | Personnages : Messi (bandeau) frappe son penalty, gardien jaune générique qui plonge du mauvais côté | Action : malgré un but de Messi sur penalty, défaite | Caméra : part de l'écran, puis descend derrière le tireur | Lumière : dorée | Effets : filet qui gonfle | Son : coup grave sur « 1 – 2 », course, frappe, filet, clameur brève", S, 127, (c) => {
    const a = viser([60, 11.5, -9], ECRAN_P, 38, 0.5, 0.47);
    const b = viser(mel3([33, 3.9, -8.5], [36, 3.6, -7.5], c.p), [62, 2.0, -1], 38, 0.5, 0.5);
    return E(c, melCam(a, b, k2(c, 0.18, 0.46)), { flash: flashA(c, ev(c).qatar_12, 0.5, 0.12, "#FFE6B0") });
  }),
  // D04 · « L'équipe se relève, match après match, jusqu'à la finale »
  PL("qatar", "s05pD04", "Décor : un escalier doré SYMBOLIQUE posé sur la pelouse, cinq marches qui s'allument une à une | Personnages : Messi (bandeau) et quatre coéquipiers ciel et blanc génériques montent ensemble | Action : match après match, jusqu'à la finale | Caméra : travelling latéral qui accompagne la montée en légère contre-plongée | Lumière : dorée, chaque marche s'illumine | Effets : halos dorés sur les marches | Son : pas, accord qui monte d'un ton à chaque marche", S, 141, (c) => {
    const t0 = c.T - c.t;
    const mx = trajet(c.T, t0 + 0.2, t0 + c.d - 0.25, [ESC_X0 - 5, 0, 0], [ESC_X0 + MARCHES * MARCHE_L - 1.2, 0, 0]).p[0];
    const k = lisse(c.p);
    return E(c, viser([mx - 2, mel(3.0, 4.2, k), 22], [mx + 1.5, mel(3.0, 4.6, k), 0], 42, 0.5, 0.5), { vignette: 0.36 });
  }),
  // D05 · « du 18 décembre 2022, face à la France. »
  PL("qatar", "s05pD05", "Décor : le stade doré bondé, la nuit de la finale | Personnages : les deux équipes alignées face à la tribune : ciel et blanc (Messi en tête, bandeau) et bleu foncé génériques | Action : la finale | Caméra : grue qui descend lentement face à l'alignement | Lumière : dorée, projecteurs | Effets : légende « 18 DÉCEMBRE 2022 », lueurs, quelques feux d'artifice | Son : clameur immense, tambours", S, 150, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-12, 13, 46], [-3, 5.6, 28], k), mel3([0, 4, 8], [-1, 2.2, 8], k), mel(44, 40, k), 0.5, 0.48), { vignette: 0.3 });
  }),
  // D06 · « Messi ouvre le score sur penalty. Di María double la mise. »
  PL("qatar", "s05pD06", "Décor : la surface de réparation, le but, l'écran géant au-dessus | Personnages : Messi (bandeau) frappe le penalty ; puis un coéquipier ciel et blanc GÉNÉRIQUE conclut une course ; gardien adverse générique (gants) ; défenseurs bleu foncé | Action : « 1 – 0 », puis « 2 – 0 » | Caméra : de côté à hauteur d'homme, dérive avec l'action, puis remonte vers l'écran | Lumière : dorée | Effets : filet qui gonfle deux fois, éclats sur le score | Son : frappe, filet, explosion de joie ×2", S, 158, (c) => {
    const k = lisse(c.p);
    const a = viser(mel3([38, 5.2, -17], [41, 5.6, -19], k), mel3([60, 2.0, -2], [62, 2.2, -4], k), 40, 0.5, 0.5);
    const b = viser([50, 9.5, -14], ECRAN_P, 36, 0.5, 0.46);
    return E(c, melCam(a, b, kTT(c, ev(c).qatar_tir20 + 0.5, ev(c).qatar_tir20 + 1.2)), { flash: flashA(c, ev(c).qatar_tir10 + 0.34, 0.4, 0.1, "#FFE6B0") });
  }),
  // D07 · « Mais à dix minutes de la fin, Kylian Mbappé marque deux fois en une minute. Deux partout. »
  PL("qatar", "s05pD07", "Décor : l'autre but, l'écran géant au-dessus (« 2 – 0 · 80' ») | Personnages : un attaquant bleu foncé GÉNÉRIQUE (silhouette, jamais ressemblant) marque deux fois ; gardien ciel et blanc (gants) ; coéquipiers abattus | Action : « 2 – 1 », puis « 2 – 2 » | Caméra : descend de l'écran vers l'action, suit, puis remonte à l'écran | Lumière : dorée qui pâlit | Effets : filet qui gonfle, éclats sur le score | Son : silence tendu, frappes, clameur adverse", S, 169, (c) => {
    const e = ev(c);
    const a = viser([-60, 11.5, -9], ECRAN_M, 38, 0.5, 0.47);
    const k = lisse(c.p);
    const b = viser(mel3([-38, 5.2, -17], [-41, 5.6, -18], k), mel3([-60, 2.0, 0], [-62, 2.2, 2], k), 40, 0.5, 0.5);
    const d = viser([-50, 9.5, -14], ECRAN_M, 36, 0.5, 0.46);
    return E(c, melCam(melCam(a, b, k2(c, 0.1, 0.27)), d, kTT(c, e.qatar_tir22 + 0.6, e.qatar_tir22 + 1.3)), { vignette: 0.38 });
  }),
  // D08 · « En prolongation, Messi redonne l'avantage à l'Argentine. »
  PL("qatar", "s05pD08", "Décor : la surface de réparation, l'écran « PROLONGATION » | Personnages : Messi (bandeau) surgit et pousse le ballon au fond ; gardien adverse générique ; défenseurs bleu foncé | Action : « 3 – 2 » | Caméra : travelling qui accompagne la course depuis le côté, puis remonte vers l'écran | Lumière : dorée | Effets : filet, éclat sur « 3 – 2 » | Son : course, frappe, explosion de joie", S, 186, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const a = viser(mel3([42, 3.8, 22], [48, 4.0, 19], k), mel3([58, 1.4, 6], [66, 1.6, 1], k), 40, 0.5, 0.5);
    const b = viser([52, 9.5, 14], ECRAN_P, 36, 0.5, 0.46);
    return E(c, melCam(a, b, kTT(c, e.qatar_tir32 + 0.5, e.qatar_tir32 + 1.3)), { flash: flashA(c, e.qatar_tir32 + 0.3, 0.4, 0.12, "#FFE6B0") });
  }),
  // D09 · « Mbappé égalise encore, sur penalty, et signe un triplé. Trois partout. »
  PL("qatar", "s05pD09", "Décor : le but opposé, l'écran géant au-dessus | Personnages : l'attaquant bleu foncé GÉNÉRIQUE tire le penalty ; gardien ciel et blanc (gants) plonge ; Messi (bandeau) regarde, mains sur les hanches | Action : « 3 – 3 » | Caméra : derrière Messi, lente poussée, puis remontée vers l'écran | Lumière : dorée | Effets : filet, éclat sur « 3 – 3 » | Son : souffle de la foule, frappe, clameur adverse", S, 193, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const a = viser(mel3([-31, 4.0, 19], [-34, 3.8, 17], k), [-58, 1.4, 0], 40, 0.5, 0.5);
    const b = viser([-50, 9.5, 12], ECRAN_M, 36, 0.5, 0.46);
    return E(c, melCam(a, b, kTT(c, e.qatar_tir33 + 0.7, e.qatar_tir33 + 1.6)), { vignette: 0.38 });
  }),
  // D10 · « Tout se joue aux tirs au but. Messi réussit le sien. Le gardien Emiliano Martínez arrête une tentative française. »
  PL("qatar", "s05pD10", "Décor : l'écran géant (tirs au but en pastilles), le point de penalty, le but | Personnages : Messi (bandeau) réussit son tir ; un tireur bleu foncé générique ; le gardien ciel et blanc GÉNÉRIQUE (silhouette, gants clairs) plonge et arrête | Action : pastille verte pour Messi, pastille rouge pour l'adversaire | Caméra : part de l'écran, descend derrière le point de penalty, puis contre-plongée au ras du sol sur le plongeon du gardien | Lumière : dorée | Effets : pastilles, ballon repoussé | Son : silence tendu, frappes, filet, arrêt, explosion de joie", S, 204, (c) => {
    const e = ev(c);
    const a = viser([60, 11.5, -9], ECRAN_P, 38, 0.5, 0.47);
    const k = lisse(c.p);
    const b = viser(mel3([33, 3.9, -8.5], [36, 3.6, -7.5], k), [63, 2.0, -0.5], 38, 0.5, 0.5);
    const d = viser(mel3([57, 1.3, -9.5], [58.5, 1.2, -9], k), [69, 2.4, -1.5], 36, 0.5, 0.42);
    return E(c, melCam(melCam(a, b, k2(c, 0.08, 0.2)), d, kTT(c, e.qatar_tabArret - 1.4, e.qatar_tabArret - 0.6)), { flash: flashA(c, e.qatar_tabArret + 0.45, 0.4, 0.1, "#FFE6B0") });
  }),
  // D11 · « Et Gonzalo Montiel marque le dernier : quatre tirs au but à deux. » (RALENTI)
  PL("qatar", "s05pD11", "Décor : le but, la barre, la tribune ciel et blanc derrière, l'écran géant | Personnages : un tireur ciel et blanc GÉNÉRIQUE (silhouette, jamais ressemblant) ; gardien adverse générique qui plonge du mauvais côté | Action : au RALENTI, le dernier tir entre ; « 4 – 2 » | Caméra : de côté au ras de la pelouse, lente dérive qui suit le ballon, puis remonte à l'écran | Lumière : s'assombrit pendant le ralenti, un faisceau doré sur le tireur ; explosion de lumière sur « 4 – 2 » | Effets : RALENTI, traînée du ballon, éclat doré | Son : ralenti, cœur qui bat, frappe sourde, filet, explosion de la foule", S, 223, (c) => {
    const e = ev(c);
    const k = lisse(c.p);
    const a = viser(mel3([58.5, 1.9, -21.5], [62, 2.4, -19.5], k), mel3([60, 2.4, 0], [68, 2.0, -2], k), 42, 0.5, 0.5);
    const b = viser([52, 9.5, -16], ECRAN_P, 36, 0.5, 0.46);
    const rall = c.T > c.T - c.t + 0.5 && c.T < e.qatar_42 - 0.1;
    return E(c, melCam(a, b, kTT(c, e.qatar_42 - 0.5, e.qatar_42 + 0.1)), { vignette: rall ? 0.52 : 0.34, teinte: rall ? ["#C89A50", 0.12] : undefined, flash: flashA(c, e.qatar_42, 0.6, 0.35, "#FFD27A") });
  }),
  // D12 · « Lionel Messi est champion du monde. »
  PL("qatar", "s05pD12", "Décor : le centre de la pelouse sous une pluie de confettis ciel, blanc et or, feux d'artifice au-dessus du toit | Personnages : Messi (bandeau) soulève une coupe dorée GÉNÉRIQUE (forme stylisée, jamais la vraie) ; coéquipiers ciel et blanc génériques qui sautent autour | Action : champion du monde | Caméra : contre-plongée basse qui tourne lentement autour de lui | Lumière : explosion dorée, faisceau sur la coupe | Effets : confettis, feux d'artifice, lueurs | Son : explosion de joie, feux d'artifice, chant de la foule", S, 236, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([0, 0, 0], mel(11, 9.5, k), mel(-0.35, 0.3, k), 1.1), [0, 3.4, 0], 46, 0.5, 0.5), { flash: flashA(c, c.T - c.t, 0.5, 0.22, "#FFE6B0"), vignette: 0.28 });
  }),
  // D13 · « Il reçoit aussi, pour la deuxième fois, le trophée de meilleur joueur de la Coupe du monde. »
  PL("qatar", "s05pD13", "Décor : deux socles sombres au centre de la pelouse, confettis qui retombent | Personnages : Messi (bandeau) derrière deux sphères dorées GÉNÉRIQUES : celle de 2014 à gauche, la deuxième apparaît à droite | Action : deuxième trophée de meilleur joueur | Caméra : lente poussée frontale, légère contre-plongée | Lumière : dorée, halos sur les sphères | Effets : légende « MEILLEUR JOUEUR », éclat à l'apparition de la deuxième sphère | Son : carillon doré, applaudissements", S, 242, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-3, 3.6, 18], [1.5, 3.2, 13], k), [0, 2.4, 0.8], 40, 0.5, 0.5), { flash: flashA(c, ev(c).qatar_p13 + 0.35, 0.5, 0.18, "#FFE6B0"), vignette: 0.32 });
  }),
  // D14 · « Personne ne l'avait jamais gagné deux fois. » — grue de recul, fondu de sortie
  PL("qatar", "s05pD14", "Décor : le stade doré entier, la nuit, feux d'artifice ciel, blanc et or au-dessus du toit, le désert autour | Personnages : Messi (bandeau), bras écartés, au centre, entre les deux sphères | Action : personne ne l'avait jamais gagné deux fois | Caméra : grue de recul qui s'élève jusqu'au-dessus du toit | Lumière : dorée | Effets : légende « ×2 · MEILLEUR JOUEUR », feux d'artifice, confettis, fondu au noir de sortie | Son : feux d'artifice, clameur qui s'éloigne", S, 259, (c) => {
    const k = lisse(c.p);
    const kl = lisse(Math.min(1, c.p * 1.1));
    return E(c, viser(mel3([0, 3.4, 13], [-55, 62, 120], kl), mel3([0, 2.2, 0], [0, 8, 0], k), mel(40, 50, k), 0.5, 0.5), { sortie: 1.2, vignette: 0.3 });
  }),
];
