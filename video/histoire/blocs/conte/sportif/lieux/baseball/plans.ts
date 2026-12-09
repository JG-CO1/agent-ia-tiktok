/**
 * Plans du lieu « baseball » (Birmingham, 1994) — scène 6 (indice 5), mots 0 à 39 (324,5 → 342,4 s). Module SANS React.
 * s06bb1 : le petit stade vu d'en haut (grue) · s06bb2 : Jordan sort de l'abri, batte à l'épaule · s06bb3 : il arrive au marbre, le tableau « BIRMINGHAM 1994 » derrière,
 * premier élan d'essai · s06bb4 : les tribunes de bois presque vides, deuxième élan d'essai · s06bb5 : le lancer et la frappe faible · s06bb6 : la balle roulée est
 * ramassée, relance vers la première base, Jordan court (fondu de sortie court).
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, pos, viser, type Cam, type V3 } from "../../../cam";
import { positionBalle } from "./balle";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const BRUME: [string, number, number] = ["#CFE4F4", 170, 600];
const CIEL = "#8FBDE8";

function E(c: CtxGen, cam: Cam, o: { vignette?: number; entree?: number; sortie?: number; flash?: [string, number] } = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return {
    cam,
    brouillard: BRUME,
    ciel: CIEL,
    ambiance: "jour",
    fx: { vignette: o.vignette ?? 0.26, teinte: ["#FFE2A8", 0.1], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const S = 5;

export const PLANS: PlanLongue[] = [
  // ============ 1. le petit stade, grue descendante au-dessus du champ extérieur
  PL("baseball", "s06bb1", "Décor : petit stade de ligue mineure en plein jour, terrain d'herbe rayée, losange de terre, tribunes de bois derrière le marbre, mur vert du champ extérieur et tableau de score, arbres et collines au loin | Personnages : joueurs minuscules en place, abris | Action : après son départ du basketball en 1993 | Caméra : grue descendante depuis le champ extérieur vers le marbre | Lumière : soleil de milieu de matinée, ciel bleu pâle | Effets : poussière dorée dans l'air | Son : vent léger, oiseaux, rumeur lointaine d'un petit public", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-40, 21, 66], [-18, 11, 44], k), mel3([2, 3.5, 6], [1, 4.0, 6], k), mel(54, 44, k), 0.5, 0.46), { entree: 0.4 });
  }),
  // ============ 2. Jordan sort de l'abri, batte à l'épaule
  PL("baseball", "s06bb2", "Décor : abri de l'équipe côté troisième base, ligne de faute, terre battue | Personnages : Michael Jordan (uniforme gris, casquette et ceinture rouges, batte à l'épaule) | Action : il rejoint le baseball professionnel, quitte l'abri et marche vers le marbre | Caméra : travelling d'accompagnement devant lui, à hauteur de visage | Lumière : soleil de face, ombres courtes | Effets : — | Son : crampons sur la terre, petit public", S, 7, (c) => {
    const k = lisse(c.p);
    const j = pos(c, "baseball.mj");
    return E(c, viser([j[0] - mel(7.0, 5.6, k), mel(3.4, 3.0, k), j[2] + mel(-1.0, -4.4, k)], [j[0], 2.4, j[2]], mel(40, 34, k), 0.5, 0.45));
  }),
  // ============ 3. arrivée au marbre, tableau de score derrière, premier élan d'essai
  PL("baseball", "s06bb3", "Décor : derrière le marbre, grillage, terrain d'herbe jusqu'au mur vert, grand tableau de score « BIRMINGHAM 1994 » au fond | Personnages : Jordan dans la boîte du frappeur, réceptionneur et arbitre au premier plan, lanceur au loin | Action : il évolue en 1994 dans un club de ligue mineure ; premier élan d'essai | Caméra : poussée lente depuis l'arrière du marbre | Lumière : plein jour | Effets : — | Son : bruit de la batte dans l'air", S, 16, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([7.4, 3.5, -9.2], [5.6, 3.7, -7.0], k), mel3([3.4, 3.0, 0.1], [2.9, 3.0, 0.1], k), mel(38, 33, k), 0.32, 0.5));
  }),
  // ============ 4. les tribunes de bois, presque vides
  PL("baseball", "s06bb4", "Décor : tribune de bois derrière le marbre avec quelques spectateurs dispersés, fanions, toit vert, abri de joueurs | Personnages : Jordan petit au fond qui enchaîne un second élan d'essai | Action : un club des ligues mineures, ambiance modeste | Caméra : panoramique-travelling latéral depuis le terrain | Lumière : plein jour | Effets : — | Son : applaudissements clairsemés, rumeur", S, 22, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-11, 4.4, 14], [6, 5.0, 12], k), mel3([-2, 5.6, -15], [8, 5.4, -9], k), mel(44, 40, k), 0.5, 0.45));
  }),
  // ============ 5. le lancer, la frappe faible
  PL("baseball", "s06bb5", "Décor : marbre vu du côté de la première base, terre battue, boîte du frappeur | Personnages : Jordan en position, lanceur au loin qui lance, réceptionneur | Action : il y fait honnêtement son travail ; élan, contact modeste | Caméra : plan bas, poussée lente puis léger tremblement au contact | Lumière : plein jour | Effets : poussière de terre | Son : lancer, claquement sec de la batte", S, 31, (c) => {
    const ev = evD(c);
    const k = lisse(c.p);
    const choc = Math.max(0, 1 - Math.abs(c.T - ev.baseball_contact) / 0.18) * 0.1;
    const cam = viser(mel3([-10.5, 3.3, -3.8], [-8.0, 3.3, -3.0], k), mel3([2.6, 2.8, 0.4], [2.9, 2.8, 0.6], k), mel(36, 30, k), 0.5, 0.46);
    return E(c, { ...cam, pos: [cam.pos[0] + choc, cam.pos[1], cam.pos[2]] as V3 }, { vignette: 0.3 });
  }),
  // ============ 6. la balle roulée, la relance, Jordan court
  PL("baseball", "s06bb6", "Décor : avant-champ, la balle roule vers l'arrêt-court, ligne de première base | Personnages : arrêt-court qui ramasse et relance, premier-base qui s'étire, Jordan qui court | Action : un travail honnête, sans éclat spectaculaire : sortie en première base | Caméra : travelling arrière devant le coureur, la balle traverse le champ | Lumière : plein jour | Effets : poussière de course, fondu de sortie court | Son : course sur la terre, claquement du gant", S, 37, (c) => {
    const ev = evD(c);
    const k = lisse(c.p);
    const bal = positionBalle(ev, Math.max(c.T, ev.baseball_contact));
    const j = pos(c, "baseball.mj");
    const cible: V3 = [mel(bal[0] * 0.5 + j[0] * 0.5, j[0], k), mel(2.8, 2.5, k), mel(bal[2] * 0.4 + j[2] * 0.6, j[2], k)];
    return E(c, viser([mel(-3, -14, k), mel(4.5, 3.6, k), mel(-6, 26, k)], cible, mel(46, 38, k), 0.5, 0.46), { sortie: 0.35 });
  }),
];
void entre;
