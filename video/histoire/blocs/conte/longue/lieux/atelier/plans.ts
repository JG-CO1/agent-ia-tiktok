/**
 * Plans du lieu « atelier » — RÈGLE N°3 : NE JAMAIS JETER UN VERRE CASSÉ (scène 4, indice 3). Module SANS React.
 * Chaque plan démarre sur un mot [scène 3, mot] (voir `npx tsx scripts/mots.ts longue-dimanche`).
 * Images-clés : la place commerçante au soir (s04p1), le verre qui éclate au ralenti (s04p2), la vitrine de verres fêlés (s04p3), l'entrée dans l'atelier (s04p4),
 * le garçon qui jette le verre préféré de son père (s04p5), le portrait du père qui s'efface (s04p6-p7), la réparatrice et ses souvenirs (s04p8), le morceau
 * de verre tendu (s04p10), la cuisine DANS le verre et la mère (s04p11-p12), le reflet et la sortie vers l'école (s04p13).
 */
import { PL, fondu } from "../../contrat";
import type { PlanLongue } from "../../contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, faceA, lisse, mel, mel3, orbite, rel, secousse, viser, type Cam, type V3 } from "../../../cam";
import { eclats1, eclats2, impact, posVerre, S, VIEILLE_P } from "./histoire";
import { KX } from "./monde";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const PI = Math.PI;
const bosse = (t: number, t0: number, dur: number) => Math.max(0, 1 - Math.abs(t - t0) / dur);

type Zone = "place" | "atelier" | "verre";
const BRUME: Record<Zone, [string, number, number]> = {
  place: ["#2B6470", 70, 250],
  atelier: ["#3A2312", 40, 125],
  verre: ["#7A5028", 70, 190],
};
const CIEL: Record<Zone, string> = { place: "#0A2A38", atelier: "#1A0F08", verre: "#2A1A0E" };
const TEINTE: Record<Zone, [string, number]> = { place: ["#2FA6B0", 0.12], atelier: ["#FF9A3A", 0.14], verre: ["#6FE8DF", 0.2] };

function E(c: CtxGen, cam: Cam, zone: Zone, o: { vignette?: number; amb?: string; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; tremble?: number } = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const cam2 = o.tremble ? { ...cam, pos: [cam.pos[0] + secousse(c.T, o.tremble)[0], cam.pos[1] + secousse(c.T, o.tremble)[1], cam.pos[2] + secousse(c.T, o.tremble)[2]] as V3 } : cam;
  return {
    cam: cam2,
    brouillard: BRUME[zone],
    ciel: CIEL[zone],
    ambiance: o.amb ?? zone,
    fx: { vignette: o.vignette ?? 0.34, teinte: o.teinte ?? TEINTE[zone], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const ptNar = (c: CtxGen, dy = 2.4): V3 => rel(c, "atelier.nar", [0, dy, 0]);

export const PLANS: PlanLongue[] = [
  // ============ 1. la place commerçante au soir (grue descendante vers le narrateur)
  PL("atelier", "s04p1", "Décor : petite place commerçante au crépuscule, façade teal de l'atelier de verre (vitrines ambrées), fontaine, étal à auvent turquoise, lampadaires, guirlande de fanions | Personnages : narrateur devant l'atelier, passants et marchand d'agrumes | Action : le narrateur lit un panneau de règle, carnet rouge à la main | Caméra : grue descendante, large puis plus serrée | Lumière : ambre des lampadaires contre turquoise du soir | Effets : fondu d'entrée | Son : ambiance de place, fontaine, murmures", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([16, 30, 64], [5.5, 6.8, 27], k), mel3([0, 6, 0], [2.4, 3.4, 11], k), mel(54, 42, k), 0.5, 0.46), "place", { entree: 0.4, vignette: 0.36 });
  }),
  // ============ 2. macro : le verre tombe de la table et éclate au ralenti
  PL("atelier", "s04p2", "Décor : pavés bleus devant l'atelier, petite table de café | Personnages : aucun (le verre est le sujet) | Action : un verre glisse de la table et éclate au ralenti, éclats cubiques qui retombent lentement | Caméra : macro au ras du sol, orbite lente autour de l'impact | Lumière : halo ambre d'un lampadaire, éclats turquoise scintillants | Effets : éclair d'impact, poussière de verre | Son : verre qui se brise puis tintements", S, 8, (c) => {
    const e1 = eclats1(evD(c));
    const ip = posVerre(e1, impact(e1) + 1);
    const g = posVerre(e1, c.T);
    const k = lisse(c.p);
    const pos = orbite([ip[0], 0, ip[2]], mel(3.4, 2.4, k), mel(0.35, 1.25, k), mel(1.5, 0.6, k));
    const look: V3 = [ip[0], Math.max(0.45, g[1] * 0.75 + 0.15), ip[2]];
    return E(c, viser(pos, look, mel(36, 30, k), 0.5, 0.46), "place", { vignette: 0.45 });
  }),
  // ============ 3. la vitrine remplie de verres fêlés (travelling latéral)
  PL("atelier", "s04p3", "Décor : vitrine et gradins de verres fissurés, auvent turquoise rayé, enseigne VERRES · RÉPARATIONS | Personnages : narrateur qui longe la vitrine | Action : chaque morceau est gardé, chaque verre étiqueté | Caméra : travelling latéral le long de la vitrine | Lumière : lueur ambre de l'intérieur sur les pavés | Effets : reflets en biais dans les vitres | Son : cloche de porte lointaine", S, 16, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-17, 3.2, 10], [-2.5, 3.6, 8.5], k), mel3([-13, 3.8, -1.5], [-6, 3.8, -1.5], k), mel(46, 40, k), 0.5, 0.44), "place", { vignette: 0.38 });
  }),
  // ============ 4. entrée dans l'atelier (travelling avant derrière le narrateur)
  PL("atelier", "s04p4", "Décor : seuil, porte ouverte, grande salle de bois chaud aux étagères de verres du sol au plafond, lustre de tessons, établis, poêle | Personnages : narrateur qui entre, vieille réparatrice à l'établi | Action : le narrateur franchit la porte, la réparatrice travaille au chalumeau | Caméra : travelling avant continu du dehors vers le fond | Lumière : passage du turquoise du soir à l'ambre de l'atelier | Effets : poussière d'or, flamme du chalumeau | Son : porte, grésillement du chalumeau, ambiance chaude", S, 21, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([3.8, 4.1, 10.5], [1.6, 3.7, -2.0], k), mel3([0.2, 2.8, 1.0], [-1.5, 2.9, -13.0], k), mel(58, 50, k), 0.5, 0.45), k < 0.35 ? "place" : "atelier", { vignette: 0.4 });
  }),
  // ============ 5. la réparatrice explique ; le garçon jette le verre préféré de son père
  PL("atelier", "s04p5", "Décor : établi chargé de tessons, étagères turquoise, comptoir | Personnages : narrateur de dos, réparatrice qui raconte, le garçon du récit (souvenir translucide) | Action : le garçon lève son verre préféré puis le jette ; il éclate au sol et il se prend la tête dans les mains | Caméra : plan à l'épaule puis panoramique vers le garçon, descente sur les éclats | Lumière : ambre, souvenir bleuté | Effets : fantôme turquoise, éclats cubiques | Son : verre qui se brise, silence", S, 33, (c) => {
    const k1 = lisse(entre(c.t, 0.7, 1.9));
    const k2 = lisse(entre(c.t, 2.1, 3.6));
    const pos = mel3(mel3([-0.7, 3.5, -7.0], [1.9, 3.3, -2.6], k1), [3.6, 2.9, -2.0], k2);
    const look = mel3(mel3([-2.2, 2.6, -15.7], [6.3, 2.5, -7.4], k1), [5.2, 0.9, -5.0], k2);
    return E(c, viser(pos, look, mel(44, 38, k2), 0.5, 0.45), "atelier", { vignette: 0.42 });
  }),
  // ============ 6. le portrait du père
  PL("atelier", "s04p6", "Décor : mur du fond, portrait de famille (le père et son fils) sur la console aux bougies, étagères de verres de part et d'autre | Personnages : réparatrice à gauche en amorce | Action : le visage du père, net au début, s'efface | Caméra : travelling avant lent vers le portrait | Lumière : bougies ambre, halo chaud | Effets : le visage se vide | Son : souffle, bourdon grave", S, 48, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([2.4, 3.9, -9.0], [0.7, 4.6, -17.5], k), mel3([0.2, 4.6, -26.2], [0, 4.9, -26.2], k), mel(46, 34, k), 0.5, 0.45), "atelier", { vignette: 0.46 });
  }),
  // ============ 7. le portrait se vide complètement ; recul sur le cadre vide
  PL("atelier", "s04p7", "Décor : portrait au fond de l'atelier, console aux bougies | Personnages : réparatrice | Action : la voix, les habitudes, l'existence du père s'effacent jusqu'au cadre presque vide | Caméra : gros plan sur le portrait puis recul lent | Lumière : bougies qui vacillent, teinte de plus en plus froide | Effets : fondu du portrait en quatre temps | Son : tenue grave qui s'éteint", S, 57, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0.3, 4.8, -20.8], [0.9, 4.0, -13.6], k), mel3([0, 4.9, -26.2], [0, 4.2, -26.2], k), mel(32, 46, k), 0.5, 0.44), "atelier", { vignette: 0.5, teinte: ["#5FD2CC", 0.1 + 0.12 * k] });
  }),
  // ============ 8. les objets brisés retiennent les souvenirs (orbite autour de la réparatrice)
  PL("atelier", "s04p8", "Décor : établi, loupe, chalumeau, étagères de verres fêlés | Personnages : réparatrice qui lève un verre à la lumière, narrateur | Action : elle explique que les objets brisés retiennent les souvenirs ; des points turquoise montent des verres | Caméra : orbite lente autour de la réparatrice | Lumière : ambre sur son visage, turquoise des étagères | Effets : souvenirs qui montent comme des lucioles | Son : tintements cristallins, nappe douce", S, 69, (c) => {
    const k = lisse(c.p);
    const centre: V3 = [VIEILLE_P[0], 2.5, VIEILLE_P[2]];
    return E(c, viser(orbite(centre, mel(5.4, 4.5, k), mel(0.55, 1.5, k), mel(3.1, 2.8, k)), centre, mel(40, 36, k), 0.5, 0.44), "atelier", { vignette: 0.42 });
  }),
  // ============ 9. le narrateur sceptique
  PL("atelier", "s04p9", "Décor : établi vu de l'autre côté, étagères en fond flou | Personnages : narrateur | Action : le narrateur doute, carnet à la main | Caméra : plan moyen, poussée lente | Lumière : ambre doux | Effets : — | Son : respiration, crépitement du poêle", S, 87, (c) => {
    return E(c, faceA(c, "atelier.nar", [3.6, 2.7], 2.75, 1.1, 38, 2.45, 0.42), "atelier", { vignette: 0.44 });
  }),
  // ============ 10. la main tend le morceau de verre
  PL("atelier", "s04p10", "Décor : établi, lampe d'établi | Personnages : réparatrice (bras tendu), narrateur en amorce | Action : elle lui tend un petit morceau de verre qui capte la lumière | Caméra : plan subjectif à l'épaule du narrateur, poussée vers la main | Lumière : éclat turquoise du morceau | Effets : scintillement | Son : tintement cristallin", S, 97, (c) => {
    const k = lisse(c.p);
    const h = rel(c, "atelier.vieille", [-0.68, 1.75, 1.2]);
    const pos: V3 = mel3([-1.1, 2.7, -10.6], [h[0] + 0.7, h[1] + 0.55, h[2] + 2.3], k);
    return E(c, viser(pos, h, mel(40, 27, k), 0.5, 0.45), "atelier", { vignette: 0.46 });
  }),
  // ============ 11. dans le verre : la cuisine, la table, la femme qui tient un bébé
  PL("atelier", "s04p11", "Décor : le morceau de verre puis, à l'intérieur, une cuisine dorée (table à carreaux, fenêtre, rideaux verts, buffet, poêle) | Personnages : mère (cardigan vert) qui tient le narrateur bébé | Action : le regard plonge dans l'éclat ; la cuisine apparaît, la table, puis la femme et l'enfant | Caméra : macro sur l'éclat, flash turquoise, puis travelling dans la cuisine vers la mère | Lumière : or chaud de la fenêtre, voile turquoise du verre | Effets : fissures et arêtes de verre à l'écran | Son : onde cristalline, ambiance de cuisine lointaine", S, 104, (c) => {
    const ev = evD(c);
    const TA = 1.0;
    if (c.t < TA) {
      const k = lisse(c.t / TA);
      const h = rel(c, "atelier.vieille", [-0.68, 1.75, 1.2]);
      const pos: V3 = [h[0] + mel(0.5, 0.05, k), h[1] + mel(0.3, 0.05, k), h[2] + mel(1.4, 0.55, k)];
      return E(c, viser(pos, h, mel(28, 20, k), 0.5, 0.45), "atelier", { vignette: 0.5, flash: ["#C8FFFA", 0.9 * Math.pow(entre(c.t, 0.6, TA), 2)] });
    }
    const u = c.t - TA;
    const dur = c.d - TA;
    const k = lisse(u / dur);
    const kt = lisse(entre(c.t, 2.0, 3.2));
    const km = lisse(entre(c.t, 3.4, c.d));
    const pos = mel3(mel3([KX - 5.8, 4.2, 4.0], [KX - 3.6, 3.4, 2.4], kt), [KX - 0.8, 3.0, 2.0], km);
    const look = mel3(mel3([KX - 0.3, 3.0, -5.5], [KX + 0.2, 2.5, -3.9], kt), [KX + 1.4, 2.4, -1.6], km);
    void ev;
    void k;
    return E(c, viser(pos, look, mel(mel(52, 46, kt), 36, km), 0.5, 0.45), "verre", { vignette: 0.5, flash: ["#C8FFFA", 0.8 * (1 - entre(u, 0, 0.35))] });
  }),
  // ============ 12. la mère : visage puis cardigan vert
  PL("atelier", "s04p12", "Décor : cuisine dorée, fenêtre en contre-jour | Personnages : la mère (cardigan vert forêt, tablier, tresse brune) qui serre le narrateur bébé | Action : elle sourit à l'enfant ; le regard descend sur le cardigan | Caméra : gros plan sur le visage puis glissé vers le pull vert | Lumière : contre-jour doré, halo | Effets : fissures de verre, voile turquoise | Son : berceuse lointaine", S, 120, (c) => {
    const k = lisse(c.p);
    const kb = lisse(entre(c.p, 0.55, 1));
    const pos = rel(c, "atelier.mere", [mel(0.55, 0.4, k), mel(2.55, 1.9, kb), mel(4.9, 3.0, k)]);
    const look = rel(c, "atelier.mere", [0, mel(2.35, 1.7, kb), 0]);
    return E(c, viser(pos, look, mel(34, 38, kb), 0.5, 0.42), "verre", { vignette: 0.5 });
  }),
  // ============ 13. retour : le reflet de la cuisine dans le verre, fondu vers l'école
  PL("atelier", "s04p13", "Décor : l'établi, le morceau de verre dans la main de la réparatrice | Personnages : réparatrice (bras tendu) | Action : la cuisine se reflète dans l'éclat, qui s'éloigne ; l'image se dissout | Caméra : recul lent depuis la main | Lumière : turquoise du verre, reflet doré | Effets : reflet de la cuisine dans l'éclat, fondu au noir vers l'ancienne école | Son : cristal qui s'éteint", S, 131, (c) => {
    const k = lisse(c.p);
    const h = rel(c, "atelier.vieille", [-0.68, 1.75, 1.2]);
    const pos: V3 = [h[0] + mel(0.15, 0.55, k), h[1] + mel(0.25, 0.5, k), h[2] + mel(1.25, 2.4, k)];
    const kr = lisse(entre(c.t, 0.25, 1.1));
    return E(c, viser(pos, h, mel(26, 32, k), 0.5, 0.45), "atelier", { vignette: 0.5, sortie: 0.55, amb: `reflet@${kr.toFixed(3)}`, flash: ["#C8FFFA", 0.7 * (1 - entre(c.t, 0, 0.35))] });
  }),
];
void eclats2;
void PI;
void ptNar;
