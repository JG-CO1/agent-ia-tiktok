/**
 * Plans du lieu « miami » (vidéo Messi, module SANS React) — scène 6 (indice 6), mots 0 → 153 (443,5 → 499,4 s). Identifiants s06pC01…
 * C01 huit sphères « 2023 » « 8 » · C02 Miami au couchant, vue aérienne vers le stade rose · C03 « LEAGUES CUP » · C04 « 2024 » le bouclier
 * « SUPPORTERS' SHIELD » · C05 « COPA AMÉRICA 2024 » deux coupes · C06 deux trophées « MVP » « 2024 · 2025 » · C07 seul entre les deux ·
 * C08 « 6 DÉCEMBRE 2025 » deux passes décisives « 3 – 1 » · C09 « MLS CUP » · C10 « 2026 » « 39 ANS » « 6E COUPE DU MONDE » ·
 * C11 la finale perdue (sobre) · C12 les adieux « 208 MATCHS · 126 BUTS » · C13 il continue, au couchant (court fondu doré vers Rosario).
 * Chaque plan a un mouvement de caméra visible ; sujets et textes au-dessus de la zone des sous-titres.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { DonneesConte, EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { tps } from "./histoire";

const L = "miami";
const S = 6;
const D = (c: CtxGen) => c.data as DonneesConte;
const T = (c: CtxGen) => tps(D(c).mot);
const pos = (c: CtxGen, id: string, dt = 0): V3 => {
  const a = D(c).acteur(id, c.T + dt);
  return a ? a.p : [0, 0, 0];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Ambiance = "couchant" | "nuit" | "adieux";
const BRUME: Record<Ambiance, [string, number, number]> = { couchant: ["#C46A86", 170, 680], nuit: ["#0A1330", 150, 560], adieux: ["#3A2A50", 150, 600] };
const FOND: Record<Ambiance, string> = { couchant: "#E07A80", nuit: "#0A1330", adieux: "#3A2A50" };
type Opt = { vignette?: number; entree?: number; sortie?: number; teinte?: [string, number]; flash?: [string, number]; amb?: Ambiance };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const amb = o.amb ?? "couchant";
  return {
    cam,
    brouillard: BRUME[amb],
    ciel: FOND[amb],
    fx: {
      vignette: o.vignette ?? 0.3,
      teinte: o.teinte ?? (amb === "couchant" ? ["#FF9A7A", 0.06] : amb === "nuit" ? ["#7FA0FF", 0.05] : ["#FFB890", 0.05]),
      ...(noir > 0.001 ? { noir } : {}),
      ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}),
    },
  };
}

export const PLANS: PlanLongue[] = [
  // C01 · « En 2023, Messi reçoit son huitième Ballon d'Or, un record. »
  PL(L, "s06pC01", "Décor : la pelouse du stade rose et noir au couchant, ciel rose, orange et violet | Personnages : Messi en costume bleu nuit au bout de la rangée | Action : huit sphères dorées génériques alignées s'allument une à une, la huitième plus grande et plus éclatante ; il applaudit puis salue | Caméra : travelling latéral le long de la rangée jusqu'à la huitième sphère | Lumière : couchant, faisceau doré | Effets : éclats ; cartons « 2023 » puis « 8 » | Son : tintements, nappe, applaudissements", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-24, 3.0, 10], [9, 3.6, 11], k), mel3([-9, 2.2, 0], [16.5, 2.4, 0.8], k), mel(46, 42, k), 0.5, 0.5), { entree: 0.4, vignette: 0.38 });
  }),
  // C02 · « Cette même année, il rejoint l'Inter Miami, aux États-Unis. »
  PL(L, "s06pC02", "Décor : Miami en blocs au couchant : l'océan, la plage, les tours pastel aux néons roses, les palmiers, et le stade générique rose et noir en fer à cheval | Personnages : Messi (maillot rose, short noir) entre sur la pelouse et salue | Action : arrivée à Miami | Caméra : vue aérienne depuis l'océan qui plonge vers le stade | Lumière : soleil bas à l'horizon, néons | Effets : reflets sur l'océan | Son : vent, mer, survol, rumeur du stade", S, 10, (c) => {
    const k = lisse(c.p);
    const ka = lisse(entre(c.p, 0.25, 1));
    return E(c, viser(mel3([235, 138, 150], [92, 40, 66], k), mel3([16, 0, 0], [3, 2, 5], ka), mel(52, 44, k), 0.5, mel(0.5, 0.55, k)));
  }),
  // C03 · « Dès son premier été, le club remporte la Leagues Cup. »
  PL(L, "s06pC03", "Décor : le centre de la pelouse rose et noire, tribunes pleines au couchant | Personnages : Messi et ses coéquipiers génériques (rose et noir) | Action : il soulève une coupe dorée générique, les autres sautent autour de lui | Caméra : orbite basse autour du groupe | Lumière : couchant, faisceau rose | Effets : confettis roses, blancs et dorés ; carton « LEAGUES CUP » | Son : clameur, confettis", S, 19, (c) => {
    const a = mel(0.45, 1.15, lisse(c.p));
    return E(c, viser(orbite([0, 0, 0], mel(13, 11, lisse(c.p)), a, 3.0), [0, 2.4, 0.5], 44, 0.5, 0.5));
  }),
  // C04 · « En 2024, Miami termine en tête de la saison régulière et gagne le Supporters' Shield. »
  PL(L, "s06pC04", "Décor : la pelouse au couchant, un bouclier doré générique uni (sans inscription) sur un socle | Personnages : l'équipe (rose et noir) avance en ligne et se place derrière le bouclier, Messi au centre | Action : le bouclier s'allume, l'équipe célèbre | Caméra : lente poussée depuis un plan large | Lumière : couchant, faisceau doré | Effets : éclat, confettis ; cartons « 2024 » puis « SUPPORTERS' SHIELD » | Son : coup grave, clameur", S, 29, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3, 7.5, 28], [1.5, 4.0, 15], k), [0, 3.0, -2], mel(44, 40, k), 0.5, 0.5));
  }),
  // C05 · « La même année, l'Argentine remporte une deuxième Copa América consécutive. »
  PL(L, "s06pC05", "Décor : la pelouse, faisceau bleu ciel, deux coupes dorées génériques sur socles | Personnages : Messi capitaine (maillot bleu ciel et blanc, brassard) et ses coéquipiers argentins génériques | Action : la première coupe est là, la deuxième apparaît ; ils lèvent les bras | Caméra : travelling circulaire autour du capitaine | Lumière : bleu ciel et or | Effets : confettis bleu ciel, blancs et dorés ; carton « COPA AMÉRICA 2024 » | Son : tintements, rugissement", S, 44, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-9, 3.0, 13], [7, 3.4, 12.5], k), [0, 2.6, -0.4], 42, 0.5, 0.5), { teinte: ["#9FD6FF", 0.04] });
  }),
  // C06 · « En 2024 puis en 2025, il est élu meilleur joueur de la saison de MLS : »
  PL(L, "s06pC06", "Décor : la pelouse dans la pénombre du soir, deux statuettes dorées génériques sur socles, plaques « 2024 » et « 2025 » | Personnages : Messi (rose et noir) avance entre les deux trophées | Action : les trophées apparaissent l'un après l'autre | Caméra : lente poussée frontale | Lumière : deux faisceaux dorés | Effets : éclats ; carton « MVP » « 2024 · 2025 » | Son : deux tintements, nappe", S, 54, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0, 4.4, 23], [0.6, 3.4, 15.5], k), [0, 2.8, 0], mel(44, 40, k), 0.5, 0.5), { vignette: 0.42 });
  }),
  // C07 · « personne avant lui ne l'avait été deux fois de suite. »
  PL(L, "s06pC07", "Décor : les deux trophées dorés de part et d'autre | Personnages : Messi seul entre les deux | Action : il les regarde, puis ouvre les bras ; les deux trophées brillent ensemble | Caméra : léger travelling latéral, plan moyen | Lumière : faisceaux dorés, ciel violet | Effets : éclat double | Son : tintement double, foule", S, 70, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-6, 2.4, 11], [-2.2, 2.3, 11.5], k), [0, 2.4, 1.5], 40, 0.5, 0.52), { vignette: 0.45 });
  }),
  // C08 · « Le 6 décembre 2025, Miami bat Vancouver trois à un »
  PL(L, "s06pC08", "Décor : le stade rose et noir plein au couchant, l'écran géant affiche « 3 – 1 » | Personnages : Messi conduit le ballon ; deux coéquipiers (rose et noir) ; adversaires génériques bleu et blanc, gardien | Action : deux passes décisives de Messi, deux ballons au fond du filet | Caméra : travelling latéral en hauteur qui suit l'action jusqu'au but | Lumière : projecteurs et couchant | Effets : filet qui ondule, flashs ; cartons « 6 DÉCEMBRE 2025 » puis « 3 – 1 » | Son : passes, frappes, filets, clameurs", S, 80, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([18, 9.5, 24], [31, 8, 21], k), mel3([18, 1.6, -6], [37, 1.6, -0.5], k), 48, 0.5, 0.5));
  }),
  // C09 · « et remporte la Coupe de la MLS, avec deux passes décisives de Messi. »
  PL(L, "s06pC09", "Décor : le centre de la pelouse, tribunes debout, feux d'artifice au-dessus du rebord | Personnages : Messi soulève une coupe dorée générique, ses coéquipiers sautent autour | Action : le titre | Caméra : contre-plongée qui tourne autour du groupe | Lumière : couchant, projecteurs | Effets : confettis roses et dorés, feux d'artifice ; carton « MLS CUP » | Son : rugissement, confettis, artifices", S, 91, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([7, 1.5, 9.5], [-6, 2.0, 10], k), [0, 3.2, 1], 46, 0.5, 0.52));
  }),
  // C10 · « En 2026, à trente-neuf ans, il dispute sa sixième Coupe du monde. »
  PL(L, "s06pC10", "Décor : un grand stade générique de nuit (tribunes gris bleuté, foule bleu ciel, blanche, rouge et jaune), projecteurs blancs | Personnages : Messi capitaine (bleu ciel et blanc, brassard) entre sur la pelouse en tête de ses coéquipiers ; adversaires génériques rouge et jaune en file | Action : l'entrée des équipes | Caméra : travelling arrière devant lui | Lumière : nuit, projecteurs | Effets : flashs ; cartons « 2026 » « 39 ANS » puis « 6E COUPE DU MONDE » | Son : rumeur, pas", S, 103, (c) => {
    const m = pos(c, "miami.lma");
    const k = lisse(c.p);
    return E(c, viser(add(m, [mel(2.6, 1.4, k), 2.5, mel(-9.5, -6.5, k)]), add(m, [0, 1.9, 0]), 44, 0.5, 0.5), { amb: "nuit" });
  }),
  // C11 · « L'Argentine atteint encore la finale, mais la perd face à l'Espagne. »
  PL(L, "s06pC11", "Décor : la finale, le stade de nuit | Personnages : Messi capitaine conduit le ballon ; adversaires génériques rouge et jaune ; au coup de sifflet ils célèbrent au loin, lui s'arrête, tête basse | Action : la défaite, sobre | Caméra : lente poussée vers lui | Lumière : les projecteurs baissent, lumière froide | Effets : vignette | Son : foule qui retombe, sifflet de fin", S, 115, (c) => {
    const k = lisse(c.p);
    const m = pos(c, "miami.lma");
    const kc = lisse(entre(c.p, 0, 0.6));
    return E(c, viser(mel3([-4, 3.2, 14], [2.6, 2.5, 9.0], k), mel3([m[0] - 2, 1.8, m[2]], [m[0], 1.9, m[2]], kc), mel(44, 38, k), 0.5, 0.5), { amb: "nuit", vignette: mel(0.32, 0.5, k), teinte: ["#7FA0FF", 0.08] });
  }),
  // C12 · « Quelques mois plus tard, il fait ses adieux à la sélection argentine, après deux cent huit matchs et cent vingt-six buts. »
  PL(L, "s06pC12", "Décor : le stade générique plein, lumière douce du soir | Personnages : Messi capitaine seul au centre, il lève le bras et salue chaque tribune | Action : les adieux à la sélection | Caméra : grue qui descend lentement des tribunes vers lui | Lumière : douce et chaude, faisceau | Effets : flashs, confettis bleu ciel et blancs ; compteurs « 208 MATCHS » et « 126 BUTS » | Son : ovation, applaudissements, compteurs", S, 126, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0, 30, 60], [3.5, 4.2, 15.5], k), [0, 2.4, 0], mel(48, 40, k), 0.5, mel(0.55, 0.58, k)), { amb: "adieux", vignette: 0.36 });
  }),
  // C13 · « Avec l'Inter Miami, il continue de jouer. »
  PL(L, "s06pC13", "Décor : le stade rose et noir ouvert sur le soleil couchant | Personnages : Messi (rose et noir) court avec le ballon vers le soleil | Action : il continue | Caméra : travelling latéral qui l'accompagne | Lumière : couchant doré, contre-jour | Effets : halo du soleil, court fondu doré final vers le lieu suivant | Son : pas de course, ballon, foule douce", S, 147, (c) => {
    const m = pos(c, "miami.lm");
    const dore = Math.max(0, Math.min(1, (c.t - (c.d - 0.45)) / 0.4));
    return E(c, viser([m[0] + 4.5, 2.1, m[2] + 8.5], [m[0] - 5.5, 2.4, m[2] - 0.5], 46, 0.5, 0.52), { flash: ["#FFD890", 0.6 * dore], vignette: 0.34, teinte: ["#FFB060", 0.08] });
  }),
];
