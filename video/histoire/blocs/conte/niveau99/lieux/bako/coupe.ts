/**
 * Lieu « bako » : la table des plans du film et les instants des gestes. PUR. Tout passe par des REPÈRES nommés (`b…`, écrits par `scripts/serie/temps_niveau99.py`) : quand le Short n°2 aura
 * son récit, il suffira de leur donner leur place dans son texte, et les mêmes gestes se rejoueront. Seule la caméra change.
 */
import { dit, f, horloge, ici, r, v2, video, type Donnees, type Repere } from "../../temps";

/** [morceau, repère ou passage] : un morceau = un état du jeu (jeu.ts), et un plan du film. */
export const COUPE = [
  ["TOU-1", "tour"], ["TOU-2", "bpanneau"], ["TOU-3", "bjamais"], ["TOU-4", "bneuf"],
  ["COU-1", "coups"], ["COU-2", "breleve"], ["COU-3", "bdansmatete"], ["COU-4", "bregarde"],
  ["COM-1", "compris"], ["COM-2", "bcognait"], ["COM-3", "bjaicompris"], ["COM-4", "bsavait"], ["COM-5", "balors"], ["COM-6", "bfissure"], ["COM-7", "bvasy"],
  ["CHU-1", "chute"], ["CHU-2", "bsol"], ["CHU-3", "bdansses"], ["CHU-4", "bjaurais"], ["CHU-5", "bluiai"], ["CHU-6", "bpourquoi"], ["CHU-7", "bjsaispas"],
  ["PEU-1", "peur"], ["PEU-2", "btremblaient"], ["PEU-3", "bpremierefois"], ["PEU-4", "btusais"], ["PEU-5", "bcommetoi"], ["PEU-6", "bqui"], ["PEU-7", "bsonpetit"],
  ["fin", "mere"],
] as const;
export type Seg = (typeof COUPE)[number][0];
const TABLE = COUPE.map(([s, n]) => [s, ...ici("film", n)] as const);
export const H = horloge(TABLE) as { seg: (d: Donnees, T: number) => Seg; bornes: (d: Donnees, s: Seg) => [number, number] };
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];
/** [scène, mot] d'un morceau, dans le film. */
export const place = (s: Seg): [number, number] => { const q = TABLE.find((x) => x[0] === s)!; return [q[1], q[2]]; };
/** Deux décors : le pied de la tour (premier plan seulement), puis la halle du premier étage. */
export const ouDe = (s: Seg): "pied" | "halle" => (s === "TOU-1" ? "pied" : "halle");
/** La bouche de celui qui dit les mots de `a` à `b`. */
export function parle(d: Donnees, T: number, a: Repere, b: Repere): 0 | 1 | 2 { const [s, x] = ici(video(d), a), [, y] = ici(video(d), b); return dit(d, T, s, x, y); }
/** Fin d'un mot. */
const bout = (d: Donnees, n: Repere): number => { const [s, k] = ici(video(d), n); return f(d, s, k); };

/** Les instants des gestes (secondes), tous posés sur des mots. */
function instants(d: Donnees) {
  const m = (n: Repere) => r(d, n);
  return {
    haut: m("btouche"), panneau: m("bpanneau"), bako: m("bbako"), vingt: m("bvingt"), rit: m("bjamais"), neuf: m("bneuf"), envoient: m("benvoient"),
    /** le front contre le linteau */ linteau: m("bbako") + 0.42,
    coup1: m("bcoup1"), vole: m("bvole"), mur: m("bmur"), releve: m("breleve"), coup2: m("bcoup2"), /** le vent du second coup */ bouffee: m("bcoup2") + 0.05,
    frere: m("bdansmatete"), entendu: m("bentendu"), regarde: m("bregarde"), perdu: m("bperdu"), finVoix: bout(d, "bperdu"),
    bosses: m("bbosses"), cogne: m("bcogne"), tout: m("btout"), fichait: m("bfichait"), compris: m("bcompris2"), donne: m("bdonne"), premiere: m("bpremiere"), chuteMot: m("bchute1"),
    tomber: m("btomber"), couru: m("bcouru"), bord: m("bbord"), fissure: m("bfissure2"), vasy: m("bvasy"), fort: m("bfort"), finFort: bout(d, "bfort"), /** Bako charge */ charge: m("btapeplus"),
    /** version 2 : il retombe après « Il a tapé », dans le silence */ tape: m("btape2") + (v2(d) ? 0.7 : 0), ouvre: m("bouvert") - 0.24, yeux: m("byeux"), lachait: m("bjaivu"), comprenait: m("bcomprenait"), laisser: m("blaisser"), attrape: m("battrape"), main: m("bmain"),
    pourquoi: m("bpourquoi"), jsaispas: m("bjsaispas"), quelquun: m("bquelquun"), appris: m("bappris"), finAppris: bout(d, "bappris"),
    assis: m("bassis"), mains: m("bsesmains"), tremblent: m("btremblent"), peur: m("bpeur"), finPeur: bout(d, "bpeur"), tusais: m("btusais"), toi: m("btoi"), petit: m("bpetit"), finPetit: bout(d, "bpetit"),
    venger: m("bvenger"), qui: m("bqui"), frere2: m("bsonpetit"), fin: m("bfrere"), finFrere: bout(d, "bfrere"),
  };
}
export type Instants = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, Instants>();
export function K(d: Donnees): Instants { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
