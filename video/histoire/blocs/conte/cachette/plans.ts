/** Humour-cache-cache — les plans : coupes sur les mots, les gens ENTIERS avec leur cachette, chaque plan bouge. Aucune seconde en dur : tout part des bornes et des mots. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { VAGUE } from "./acteurs";
import { ARBRE, E, PIANO, STATUE, Z_MUR } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; /** composition basse (place pour l'accroche) */ bas?: boolean };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.12, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.54, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy + 0.04), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.06): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));
const L = (c: { p: number }): number => lisse(c.p);

/** Plan qui suit un plan bref : jamais absorbé par le garde-fou des 0,7 s, sinon la caméra resterait dans le lieu d'avant. */
const B = { continu: true };

export const PLANS_CACHETTE: PlanGen[] = [
  // 1. UN MONSIEUR DANS LE FRIGO
  P("frigo", "la porte part d'un coup, la buée roule : un monsieur assis entre les yaourts, « chut » ; Naya bondit, son carton sous le bras", 0, 0, (c) => { const T = c.T, e = E(N(c)), k = lisse((T - e.c("frigo") + 0.1) / 0.56); return v(m3([0.75, 1.85, 5.0], [0.4, 1.95, 9.9], k), m3([-0.75, 1.75, -0.3], [0.16, 1.55, 0.3], k), 50, 0.5, mel(0.5, 0.56, k), { flou: 0.15, texte: 1, bas: true }); }),
  P("naya", "vue du frigo, entre les yaourts : Naya saute en arrière, entière", 0, 3, (c) => { const e = E(N(c)); return v(m3([-0.55, 2.0, -3.7], [-0.65, 1.95, -4.3], L(c)), [-0.62, 1.45, 3.0], 50, 0.5, 0.56, { flou: 0.3, texte: 1 - k01(c.T, mel(e.c("naya"), e.fc("naya"), 0.28), mel(e.c("naya"), e.fc("naya"), 0.42)), bas: true }); }, B),
  P("geste", "« Il fait chut » : l'index devant le menton, la laitue bien droite", 0, 6, (c) => { const e = E(N(c)); return v(plus(m3([-0.2, 2.05, 6.9], [-0.35, 2.05, 6.2], L(c)), coup(c.T, e.chut, 0.03)), [-0.55, 1.75, -0.4], 50, 0.5, 0.52, { flou: 0.4 }); }),
  P("compte", "« Il compte encore ! » : il montre la rue, puis la porte du frigo se referme toute seule", 0, 11, (c) => { const e = E(N(c)); return v(plus(m3([0.6, 1.95, 10.0], [0.35, 1.95, 9.7], L(c)), coup(c.T, e.ferme + 0.3, 0.07)), [0.16, 1.55, 0.3], 50, 0.5, 0.55, { flou: 0.2 }); }),
  // 2. LA VILLE EST VIDE
  P("emmenage", "elle descend la grande rue ; dans son dos, tout le monde est mal caché", 1, 0, (c) => v(m3([0.5, 1.7, 7.6], [0.2, 1.85, 7.8], L(c)), m3([0.2, 1.6, -3.4], [0.25, 1.5, -1.2], L(c)), 50, 0.5, 0.55, { flou: 0.05 })),
  P("vide", "« La ville est vide » : elle tourne la tête, les couvercles se baissent ; un sac roule", 1, 3, (c) => v(m3([-0.55, 2.7, 9.4], [0.25, 2.35, 8.7], L(c)), [0.15, 1.6, -1.2], 50, 0.5, 0.53, { flou: 0 })),
  P("chat", "« Enfin si » : deux yeux verts dans la boîte aux lettres, le volet se referme", 1, 10, (c) => { const e = E(N(c)); return v(plus(m3([-0.3, 1.9, 8.4], [-0.05, 1.8, 7.7], L(c)), coup(c.T, e.volet + 0.08, 0.04)), [-0.06, 1.5, 0.5], 50, 0.5, 0.55, { flou: 0.3 }); }),
  // 3. LE PLACARD ET LA CHORALE
  P("placard", "la porte du placard : la boulangère, droite comme un balai, pleine de farine", 2, 0, (c) => v(m3([0.5, 1.95, 8.3], [0.3, 1.9, 8.1], L(c)), [0.36, 1.5, -0.4], 50, 0.5, 0.55, { flou: 0.25 })),
  P("pris", "« C'est pris ! » : elle claque la porte, les macarons de Naya s'envolent", 2, 3, (c) => { const e = E(N(c)); return v(plus(m3([-0.15, 1.9, 7.5], [0.25, 1.9, 8.2], L(c)), coup(c.T, e.claque + 0.07, 0.1)), [0.36, 1.5, -0.4], 50, 0.5, 0.55, { flou: 0.25 }); }),
  P("rideau", "elle tire le rideau de douche", 2, 6, (c) => v(m3([1.3, 1.8, 9.4], [0.7, 1.95, 11.0], L(c)), m3([1.0, 1.6, 0.4], [0.6, 1.75, 0.2], L(c)), 50, 0.5, 0.55, { flou: 0.15 })),
  P("chorale", "douze personnes en pyjama carrelage, douze bouches en rond", 2, 12, (c) => v(m3([0.4, 2.3, 9.0], [0.05, 2.3, 8.3], L(c)), [0.02, 2.2, -1.4], 50, 0.5, 0.5, { flou: 0 })),
  P("chut", "« CHUT ! » : douze index d'un seul coup, le rideau tremble", 2, 16, (c) => { const e = E(N(c)); return v(plus(m3([0, 2.25, 8.3], [0, 2.25, 7.7], k01(c.T, e.CHUT - 0.05, e.CHUT + 0.1)), coup(c.T, e.CHUT, 0.13)), [0.02, 2.2, -1.4], 50, 0.5, 0.5, { flou: 0 }); }),
  // 4. ON JOUE À QUOI
  P("quoi", "« Mais vous jouez à QUOI ?! » ; derrière elle, un carton traverse la cuisine", 3, 0, (c) => { const e = E(N(c)); return v(plus(m3([-1.0, 1.95, -4.6], [-0.65, 1.95, -4.3], L(c)), coup(c.T, e.quoi, 0.06)), [-0.6, 1.45, 2.6], 50, 0.5, 0.55, { flou: 0.15 }); }, B),
  P("partie", "« À cache-cache. » Il déguste son yaourt, très digne", 3, 6, (c) => v(m3([-0.1, 1.95, 9.8], [0.35, 1.95, 10.0], L(c)), [0.16, 1.55, 0.3], 50, 0.5, 0.55, { flou: 0.2 })),
  // 5. LE BAC DE LAMPADAIRE
  P("douze", "« DOUZE ANS ! »", 4, 0, (c) => v(m3([-0.3, 1.9, -5.0], [-0.55, 1.95, -5.0], L(c)), [-0.6, 1.5, 2.2], 50, 0.5, 0.56, { flou: 0.15 })),
  P("lampe", "elle montre l'homme-lampadaire, raide sur son socle", 4, 3, (c) => v(m3([-0.7, 1.75, 9.6], [-0.1, 1.85, 9.2], L(c)), [0.0, 2.05, 0.4], 50, 0.5, 0.54, { flou: 0.1 }), B),
  P("bac", "souvenir sous la pluie : on lui passe son diplôme autour du cou", 4, 10, (c) => v(m3([0.7, 2.1, 9.7], [0.3, 2.05, 9.2], L(c)), [0.05, 2.05, 0.4], 50, 0.5, 0.54, { flou: 0.1 })),
  P("mention", "« Mention bien » : il s'allume de joie, le buisson applaudit", 4, 17, (c) => { const e = E(N(c)); return v(plus(m3([0.2, 1.95, 8.9], [0.1, 2.05, 9.5], L(c)), coup(c.T, e.allume, 0.05)), [0.05, 2.05, 0.4], 50, 0.5, 0.54, { flou: 0.05 }); }),
  // 6. LES MARIÉS
  P("mariee", "deux rideaux, quatre souliers ; celui de gauche s'ouvre sur la mariée", 5, 0, (c) => v(m3([-0.55, 1.9, 9.4], [-0.15, 1.95, 9.0], L(c)), [0, 1.75, 0.2], 50, 0.5, 0.54, { flou: 0.15 })),
  P("marie", "celui de droite, sur le marié ; l'alliance passe de main en main", 5, 9, (c) => { const e = E(N(c)); return v(plus(m3([0.5, 1.95, 9.2], [0.0, 1.95, 8.5], L(c)), coup(c.T, e.bague + 0.35, 0.03)), [0, 1.75, 0.2], 50, 0.5, 0.54, { flou: 0.15 }); }),
  // 7. CELUI QUI COMPTE
  P("bout", "la rue s'ouvre jusqu'au mur : Gégé, tout petit, et des bâtons jusqu'au ciel", 6, 0, (c) => { const k = L(c); return v(m3([0.4, 1.75, 16.8], [0.1, 1.7, 14.4], k), m3([-0.3, 2.6, Z_MUR], [-0.1, 4.7, Z_MUR], k), mel(48, 52, k), 0.5, mel(0.52, 0.46, k), { flou: 0 }); }),
  P("gege", "Gégé de dos, le front contre la brique ; la caméra monte le long des bâtons", 6, 9, (c) => { const k = L(c); return v(m3([2.6, 1.7, 4.6], [1.7, 0.9, 6.0], k), m3([0, 1.55, Z_MUR + 0.9], [0, 4.8, Z_MUR], k), mel(50, 66, k), 0.5, mel(0.55, 0.46, k), { flou: 0 }); }),
  P("trait", "« Trois cent soixante-dix-huit millions deux… » : encore un bâton", 6, 15, (c) => v(m3([4.3, 1.9, 3.3], [4.1, 1.95, 2.9], L(c)), [0.15, 1.65, Z_MUR + 0.8], 50, 0.5, 0.54, { flou: 0.1 })),
  P("trait2", "vu depuis le mur : dans son dos, toute la rue change de cachette", 6, 20, (c) => v(m3([0.35, 1.85, -7.9], [0.0, 1.85, -7.5], L(c)), [0, 1.6, 0.2], 50, 0.5, 0.55, { flou: 0 })),
  // 8. PERSONNE M'A DIT
  P("combien", "« Monsieur ? Vous comptez jusqu'à combien ? »", 7, 0, (c) => v(m3([-0.6, 1.9, 6.7], [-0.25, 1.85, 6.3], L(c)), [0.98, 1.5, Z_MUR + 1.2], 50, 0.5, 0.55, { flou: 0.15 })),
  P("personne", "il tourne la tête, le front marqué par la brique : « Ben… personne m'a dit. » Un corbeau tombe", 7, 7, (c) => v(m3([0.9, 1.85, 6.4], [0.85, 1.85, 5.9], L(c)), [0.92, 1.5, Z_MUR + 1.3], 50, 0.5, 0.55, { flou: 0.15 })),
  // 9. J'ARRIVE
  P("tomber", "elle vacille au milieu de la rue", 8, 0, (c) => v(m3([0.5, 2.0, 8.7], [-0.3, 1.8, 8.2], L(c)), [0.02, 1.5, 0.4], 50, 0.5, 0.55, { flou: 0.05 })),
  P("allez", "« C'est bon, Gégé. Allez-y. » Son sourire revient", 8, 5, (c) => v(m3([0.35, 1.85, 6.4], [0.6, 1.85, 6.0], L(c)), [0.72, 1.5, Z_MUR + 1.3], 50, 0.5, 0.55, { flou: 0.15 })),
  P("pret", "il se retourne, il prend son souffle", 8, 12, (c) => v(m3([0.5, 1.6, 6.6], [0.62, 1.55, 5.9], L(c)), [0.84, 1.6, Z_MUR + 1.4], 50, 0.5, 0.55, { flou: 0.1 })),
  P("jarrive", "« J'ARRIVE ! » : le cri descend la rue, tout tremble", 8, 15, (c) => { const e = E(N(c)); return v(plus(m3([-0.2, 2.6, 9.3], [0.1, 2.0, 8.5], L(c)), coup(c.T, e.arrive + 0.15, 0.14)), [0.02, 1.6, 0.2], 50, 0.5, 0.54, { flou: 0 }); }, B),
  // 10. TOUTE LA VILLE SORT
  P("vague", "la vague : la ville entière court vers nous, la caméra recule, Naya au milieu", 9, 0, (c) => { const d = N(c), z = VAGUE({ d, T: c.T, e: E(d), p: "vague" }) + 1.1; return v([mel(-0.5, 0.45, L(c)), mel(2.5, 3.1, L(c)), z + mel(8.6, 10.4, L(c))], [0, 1.75, z - 0.6], 52, 0.5, 0.62, { flou: 0 }); }),
  P("arbres", "l'arbre ouvre sa porte, son feuillage est plein de monde", 9, 10, (c) => v(m3([ARBRE[0] - 0.55, 1.7, 11.5], [ARBRE[0] - 0.1, 2.2, 12.2], L(c)), [ARBRE[0] - 0.22, 2.5, ARBRE[2] + 1.0], 50, 0.5, 0.55, { flou: 0.05 })),
  P("piano", "le piano se déplie", 9, 15, (c) => v(m3([PIANO[0] + 0.6, 1.8, 11.3], [PIANO[0] + 0.05, 2.0, 11.9], L(c)), [PIANO[0] + 0.02, 2.05, PIANO[2] + 1.0], 50, 0.5, 0.59, { flou: 0.05 })),
  P("sous", "sous la statue : le socle s'ouvre", 9, 18, (c) => v(m3([STATUE[0] - 0.4, 1.7, 12.4], [STATUE[0] + 0.05, 1.95, 13.0], L(c)), [STATUE[0] + 0.15, 2.6, STATUE[2] + 1.2], 50, 0.5, 0.56, { flou: 0.05 }), B),
  P("dedans", "DANS la statue : elle s'ouvre comme une armoire", 9, 21, (c) => { const e = E(N(c)); return v(plus(m3([STATUE[0] + 0.6, 1.9, 12.2], [STATUE[0] + 0.0, 2.3, 12.9], L(c)), coup(c.T, e.dedans, 0.08)), [STATUE[0] + 0.05, 3.0, STATUE[2] + 1.0], 50, 0.5, 0.54, { flou: 0.05 }); }, B),
  // 11. TROUVÉE
  P("seule", "la poussière retombe : il n'y a plus qu'elle", 10, 0, (c) => v(m3([0.2, 2.9, 10.6], [0.05, 2.3, 9.4], L(c)), [0, 1.5, 0.4], 50, 0.5, 0.54, { flou: 0 })),
  P("cachee", "« J'étais la seule pas cachée. »", 10, 4, (c) => v(m3([0.3, 1.9, 7.9], [0.1, 1.85, 7.4], L(c)), [0, 1.5, 0.4], 50, 0.5, 0.55, { flou: 0.2 })),
  P("trouvee", "« TROUVÉE ! » : le bras tendu de Gégé, la main sur son épaule, des étoiles partout", 10, 9, (c) => { const e = E(N(c)); return v(plus(m3([0.55, 1.9, 8.8], [0.5, 1.9, 9.0], L(c)), coup(c.T, e.trouvee, 0.09)), [0.52, 1.55, 0.3], 50, 0.5, 0.55, { flou: 0.15 }); }),
  // 12. C'EST LUI QUI COMPTE
  P("craie", "il lui tend la craie, ravi", 11, 0, (c) => v(m3([0.95, 1.9, 9.6], [0.6, 1.9, 9.2], L(c)), [0.3, 1.55, 0.7], 50, 0.5, 0.55, { flou: 0.2 })),
  P("untrois", "« Un. Deux. Trois… » ; Gégé file se cacher sur la pointe des pieds", 11, 8, (c) => v(m3([0.75, 1.9, 8.6], [0.45, 1.9, 9.1], L(c)), [0.38, 1.55, 0.4], 50, 0.5, 0.55, { flou: 0.1 })),
  // 13. ET TOI ?
  P("question", "Naya au mur, qui nous regarde ; derrière elle, la ville entière recachée très mal ; du mur sort une fausse barbe", 12, 0, (c) => v(m3([1.0, 1.95, 9.6], [0.55, 1.9, 9.0], L(c)), [0.27, 1.6, 0.4], 50, 0.5, 0.58, { flou: 0.1 })),
];
