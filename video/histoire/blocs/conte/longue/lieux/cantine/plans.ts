/**
 * Plans du lieu « cantine » — RÈGLE N°4 : NE JAMAIS S'ASSEOIR À UNE TABLE AVEC UNE PLACE VIDE (scène 5, indice 4). Module SANS React.
 * Chaque plan démarre sur un mot [scène 4, mot] (voir `npx tsx scripts/mots.ts longue-dimanche`).
 * Images-clés : la salle vide en plan symétrique (s05p1), le travelling entre les tables (s05p2), la chaise vide (s05p3-p4), la famille qui s'installe (s05p5),
 * les quatre assiettes (s05p6), le père qui retire l'assiette (s05p8), la chaise qui recule (s05p9), l'assiette qui se remplit seule (s05p10),
 * le silence de la famille (s05p11), les quatre assiettes du narrateur (s05p12), la serveuse (s05p13), l'image finale (s05p14, fondu vers la gare).
 */
import { PL, fondu } from "../../contrat";
import type { PlanLongue } from "../../contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, faceA, lisse, mel, mel3, orbite, rel, secousse, viser, type Cam, type V3 } from "../../../cam";
import { ASSIETTES_NAR, S, SIEGE_VIDE } from "./histoire";

type Ev = Record<string, number>;
const evD = (c: CtxGen) => (c.data as { ev: Ev }).ev;

const BRUME: [string, number, number] = ["#16393F", 55, 170];
const CIEL = "#0F2A30";

function E(c: CtxGen, cam: Cam, o: { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; tremble?: number } = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const cam2 = o.tremble ? { ...cam, pos: [cam.pos[0] + secousse(c.T, o.tremble)[0], cam.pos[1] + secousse(c.T, o.tremble)[1], cam.pos[2] + secousse(c.T, o.tremble)[2]] as V3 } : cam;
  return {
    cam: cam2,
    brouillard: BRUME,
    ciel: CIEL,
    ambiance: "salle",
    fx: { vignette: o.vignette ?? 0.34, teinte: o.teinte ?? ["#3FB5A0", 0.1], ...(noir > 0.001 ? { noir } : {}), ...(o.flash && o.flash[1] > 0.01 ? { flash: o.flash } : {}) },
  };
}
const CHAISE: V3 = [SIEGE_VIDE[0], 1.7, SIEGE_VIDE[2]];

export const PLANS: PlanLongue[] = [
  // ============ 1. la salle vide, plan symétrique, poussée lente dans l'axe de l'allée
  PL("cantine", "s05p1", "Décor : cantine municipale vue depuis la grande porte, plan SYMÉTRIQUE : allée centrale carrelée, rangées de longues tables de bois et de chaises, pendeloques chaudes, hautes fenêtres sur la nuit, passe-plat éclairé et panneau de la règle au fond | Personnages : un cuisinier en blanc derrière le passe-plat, deux couples attablés au fond | Action : la règle est énoncée, la salle attend | Caméra : poussée lente dans l'axe | Lumière : vert-bleu froid du carrelage et des fenêtres contre l'ambre des lampes | Effets : poussière dans l'air, fondu d'entrée | Son : brouhaha lointain étouffé, tintement de vaisselle", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0, 5.0, 33], [0, 4.6, 27.5], k), mel3([0, 3.6, -22], [0, 3.4, -22], k), mel(58, 52, k), 0.5, 0.46), { entree: 0.4, vignette: 0.38 });
  }),
  // ============ 2. travelling entre les tables
  PL("cantine", "s05p2", "Décor : allée centrale entre les longues tables, chaises alignées, pendeloques qui défilent | Personnages : aucun au premier plan, convives du fond | Action : la règle : personne ne peut s'asseoir à une table si une chaise reste vide | Caméra : travelling avant rapide à hauteur de chaise, entre les rangées | Lumière : flaques ambrées sur le bois, carrelage froid | Effets : défilement des lampes | Son : pas étouffés, vaisselle", S, 6, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([1.3, 2.5, 28], [-0.6, 2.4, 8], k), mel3([-0.2, 2.4, -6], [-3.0, 2.0, -8], k), mel(56, 50, k), 0.5, 0.45), { vignette: 0.42 });
  }),
  // ============ 3. zoom sur la chaise vide
  PL("cantine", "s05p3", "Décor : la table de gauche, une seule chaise tournée vers l'allée, plateau nu | Personnages : aucun | Action : le regard se resserre sur la chaise vide | Caméra : poussée / zoom vers le dossier de la chaise | Lumière : lampe chaude au-dessus, ombre froide sous le siège | Effets : — | Son : silence qui s'installe", S, 17, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-2.4, 2.6, 15.0], [-6.9, 2.0, 12.6], k), mel3([-9.2, 1.9, 8.6], CHAISE, k), mel(46, 28, k), 0.5, 0.45), { vignette: 0.48 });
  }),
  // ============ 4. orbite lente autour de la chaise vide : quelqu'un qui n'était pas invité
  PL("cantine", "s05p4", "Décor : la chaise vide dans la lumière d'une pendeloque, longues tables et fenêtres bleutées derrière | Personnages : le narrateur entre par la grande porte, au loin | Action : les habitants disaient qu'une place vide attirait quelqu'un qui n'était pas invité ; la lumière vacille à peine | Caméra : orbite basse et lente autour de la chaise | Lumière : cône ambre sur la chaise, bleu-vert froid tout autour | Effets : halo froid discret | Son : souffle grave, vaisselle lointaine", S, 23, (c) => {
    const k = lisse(c.p);
    return E(c, viser(orbite([CHAISE[0], 0, CHAISE[2]], mel(6.0, 4.7, k), mel(0.1, 1.3, k), mel(2.3, 1.8, k)), [CHAISE[0], 1.5, CHAISE[2]], mel(42, 34, k), 0.5, 0.45), { vignette: 0.46, teinte: ["#4FD0C0", 0.13] });
  }),
  // ============ 5. point de vue du narrateur : la famille entre et s'installe
  PL("cantine", "s05p5", "Décor : la salle vue par-dessus l'épaule du narrateur, la table de la famille au fond à gauche | Personnages : narrateur de dos au premier plan, famille de trois personnes (père, mère, enfant) qui entre par la porte de côté et s'assoit | Action : une famille de trois personnes s'installe | Caméra : à l'épaule du narrateur, poussée lente vers la table | Lumière : ambre sur la table, froid autour | Effets : — | Son : chaises qui raclent, murmures", S, 35, (c) => {
    const k = lisse(c.p);
    const pos: V3 = mel3([3.5, 3.8, 16.5], [1.5, 3.4, 14.5], k);
    return E(c, viser(pos, mel3([-10.4, 2.3, 9.2], [-9.8, 1.9, 9.6], k), mel(42, 34, k), 0.5, 0.44), { vignette: 0.4 });
  }),
  // ============ 6. quatre assiettes qui se posent
  PL("cantine", "s05p6", "Décor : la table de la famille vue de haut, quatre places mises : trois en face de convives, la quatrième devant la chaise vide | Personnages : père et mère assis, enfant de dos | Action : ils installent quatre assiettes, couverts et verre | Caméra : plongée douce, glissé le long de la table | Lumière : ambre de la pendeloque, assiettes crème | Effets : les assiettes se posent une à une | Son : assiettes posées, couverts", S, 45, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5.4, 5.6, 15.6], [-9.7, 5.1, 14.4], k), mel3([-8.6, 1.3, 9.8], [-9.7, 1.3, 9.9], k), mel(40, 32, k), 0.5, 0.44), { vignette: 0.44 });
  }),
  // ============ 7. de profil : père, chaise vide, mère
  PL("cantine", "s05p7", "Décor : le côté de la table : père, chaise vide, mère, chacun devant son assiette | Personnages : la famille, immobile | Action : la quatrième chaise était destinée à un enfant disparu depuis dix ans | Caméra : glissé latéral lent depuis le bout de la table | Lumière : ambre chaud sur les visages, froid derrière | Effets : — | Son : nappe grave", S, 51, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-2.0, 4.3, 15.0], [-5.2, 3.9, 14.0], k), mel3([-8.9, 1.7, 8.8], [-10.0, 1.7, 8.7], k), mel(40, 32, k), 0.5, 0.44), { vignette: 0.5 });
  }),
  // ============ 8. le père retire l'assiette
  PL("cantine", "s05p8", "Décor : le père et l'assiette de la place vide | Personnages : père (assis, geste net), mère | Action : un jour, le père a décidé de retirer son assiette : il l'attire à lui et l'emporte | Caméra : plan serré sur le père, poussée lente par-dessus la table | Lumière : ambre contrasté | Effets : l'assiette glisse puis disparaît | Son : porcelaine sur bois", S, 60, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-10.6, 3.2, 14.2], [-10.9, 2.7, 12.9], k), mel3([-11.0, 1.8, 8.9], [-11.2, 1.7, 8.9], k), mel(38, 29, k), 0.5, 0.44), { vignette: 0.5 });
  }),
  // ============ 9. quelqu'un s'assoit : la chaise recule
  PL("cantine", "s05p9", "Décor : la chaise vide, la table, la famille figée | Personnages : père, mère et enfant qui regardent la chaise | Action : pendant le dîner, quelqu'un s'est assis : la chaise recule d'elle-même puis se rapproche de la table | Caméra : glissé bas, légère rotation vers la chaise | Lumière : la lampe vacille, halo froid sur la chaise | Effets : halo discret, aucun visage visible | Son : bois qui racle, silence", S, 70, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5.4, 1.95, 15.0], [-7.4, 1.8, 13.7], k), mel3([-9.6, 1.7, 9.2], [-9.7, 1.9, 9.6], k), mel(40, 33, k), 0.5, 0.44), { vignette: 0.52, teinte: ["#5FE0D0", 0.14], tremble: 0.012 });
  }),
  // ============ 10. l'assiette se remplit seule
  PL("cantine", "s05p10", "Décor : l'assiette de la place vide et la chaise, les trois autres convives hors champ | Personnages : personne ne voit le visage de l'invité | Action : l'assiette se remplit toute seule : la nourriture monte, la vapeur s'élève | Caméra : plongée lente sur l'assiette puis recul | Lumière : halo chaud sur l'assiette, halo froid derrière la chaise | Effets : vapeur, particules de chaleur | Son : tintement de couvert, souffle", S, 79, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-9.2, 4.5, 13.2], [-9.5, 3.5, 12.3], k), mel3([-9.7, 1.5, 9.3], [-9.7, 1.8, 9.2], k), mel(30, 22, k), 0.5, 0.44), { vignette: 0.5, teinte: ["#FFB964", 0.1] });
  }),
  // ============ 11. le silence de la famille
  PL("cantine", "s05p11", "Décor : la salle large, la famille attablée dans son cercle de lumière | Personnages : père, mère, enfant, silencieux ; narrateur au premier plan | Action : la famille n'a plus jamais parlé de cette soirée | Caméra : recul en grue, la salle s'ouvre | Lumière : cercle ambre isolé dans la salle froide | Effets : poussière | Son : nappe qui s'éteint", S, 90, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-5.8, 2.9, 14.0], [-0.2, 6.0, 24.8], k), mel3([-9.4, 1.9, 9.6], [-9.0, 1.6, 8.0], k), mel(40, 50, k), 0.5, 0.44), { vignette: 0.45 });
  }),
  // ============ 12. le narrateur quitte la cantine : les quatre assiettes préparées
  PL("cantine", "s05p12", "Décor : la grande salle près de l'entrée, la table de droite mise pour quatre | Personnages : narrateur qui s'éloigne de la famille et traverse la salle ; serveuse près de la table | Action : en quittant la cantine, il remarque que la serveuse a préparé quatre assiettes pour lui ; la caméra quitte son visage pour les assiettes | Caméra : travelling d'accompagnement puis panoramique vers les assiettes | Lumière : lampes ambre, vapeur des assiettes | Effets : vapeur | Son : pas, vaisselle, vapeur", S, 99, (c) => {
    const k = lisse(c.p);
    const kp = lisse(entre(c.p, 0.45, 1));
    const tete = rel(c, "cantine.nar", [0, 2.2, 0]);
    const pl = ASSIETTES_NAR[1];
    return E(c, viser(mel3([-4.4, 3.4, 11.5], [0.5, 3.1, 15.3], k), mel3(tete, [pl[0], 1.5, pl[2]], kp), mel(40, 34, k), 0.5, 0.44), { vignette: 0.42 });
  }),
  // ============ 13. la serveuse parle
  PL("cantine", "s05p13", "Décor : l'entrée de la salle, la table des quatre assiettes en arrière-plan | Personnages : serveuse (tablier rouge, chemisier crème), narrateur de dos | Action : elle lui dit simplement : « Ta mère venait toujours ici… » | Caméra : à l'épaule du narrateur, poussée vers le visage de la serveuse | Lumière : ambre doux, vapeur derrière elle | Effets : — | Son : voix étouffée, salle qui se tait", S, 114, (c) => {
    return E(c, faceA(c, "cantine.serveuse", [4.6, 3.5], 2.9, 1.4, 34, 2.45, 0.42), { vignette: 0.46 });
  }),
  // ============ 14. image finale : les quatre assiettes, vapeur, fondu vers la gare
  PL("cantine", "s05p14", "Décor : la table du narrateur, quatre assiettes alignées devant quatre chaises, vapeur dans la lumière ambre | Personnages : aucun (la salle derrière) | Action : « …avec une place supplémentaire. » La caméra reste sur les quatre assiettes | Caméra : glissé le long de la rangée d'assiettes, descente lente | Lumière : ambre chaud sur les assiettes, fond froid | Effets : vapeur, fondu au noir vers la gare | Son : couverts qui s'éteignent, nappe grave", S, 123, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([16.9, 3.0, 22.6], [14.7, 1.95, 21.1], k), mel3([7.0, 1.5, 21.5], [6.2, 1.35, 21.45], k), mel(36, 30, k), 0.5, 0.44), { vignette: 0.5, sortie: 0.65, teinte: ["#FFB964", 0.08] });
  }),
];
void evD;
void CHAISE;
