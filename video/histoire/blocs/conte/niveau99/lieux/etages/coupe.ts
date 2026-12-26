/**
 * Lieu « etages » : la table des plans du film et les instants des gestes. PUR. Tout passe par des REPÈRES nommés (`e…`, écrits par `scripts/serie/temps_niveau99.py`) : quand un Short aura
 * son récit, il suffira de leur donner leur place dans son texte, et les mêmes gestes se rejoueront. Seule la caméra change.
 */
import { dit, f, horloge, ici, r, v2, video, type Donnees, type Repere } from "../../temps";

/** [morceau, repère ou passage, décalage en mots] : un morceau = un état du jeu (jeu.ts), et un plan du film. */
export const COUPE = [
  ["QUA-1", "quarante"], ["QUA-2", "efrappe"], ["QUA-3", "elui"], ["QUA-4", "ealors"], ["QUA-5", "earrete"], ["QUA-6", "etesqui"], ["QUA-7", "eattend"],
  ["SOI-1", "soixante"], ["SOI-2", "epar"], ["SOI-3", "etrois"], ["SOI-4", "eautour"], ["SOI-5", "esonne"], ["SOI-7", "ejamais0"], ["SOI-8", "equelquun"], ["SOI-9", "ealors2"], ["SOI-10", "emaman"], ["SOI-11", "eelle"], ["SOI-12", "etete"],
  ["QUI-1", "qui"], ["QUI-2", "eettoi"], ["QUI-3", "esilence"],
  ["GRA-1", "grand"], ["GRA-2", "ymoi"], ["GRA-3", "egrand", -1],
  ["fin", "porte"],
] as const;
export type Seg = (typeof COUPE)[number][0];
const TABLE = COUPE.map((q) => { const [sc, mot] = ici("film", q[1]); return [q[0], sc, mot + ((q as readonly unknown[])[2] as number | undefined ?? 0)] as const; });
export const H = horloge(TABLE) as { seg: (d: Donnees, T: number) => Seg; bornes: (d: Donnees, s: Seg) => [number, number] };
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => H.bornes(d, s)[1];
/** [scène, mot] d'un morceau, dans le film. */
export const place = (s: Seg): [number, number] => { const q = TABLE.find((x) => x[0] === s)!; return [q[1], q[2]]; };
export type Ou3 = "galerie" | "palier" | "escalier";
/** Trois décors : la galerie du 40, le palier de la 60, l'escalier qui tourne. */
export const ouDe = (s: Seg): Ou3 => (s.startsWith("QUA") ? "galerie" : s.startsWith("GRA") || s === "fin" ? "escalier" : "palier");
/** La bouche de celui qui dit les mots de `a` à `b`. */
export function parle(d: Donnees, T: number, a: Repere, b: Repere): 0 | 1 | 2 { const [s, x] = ici(video(d), a), [, y] = ici(video(d), b); return dit(d, T, s, x, y); }
/** Fin d'un mot. */
const bout = (d: Donnees, n: Repere): number => { const [s, k] = ici(video(d), n); return f(d, s, k); };

/** Les instants des gestes (secondes), tous posés sur des mots. */
function instants(d: Donnees) {
  const m = (n: Repere) => r(d, n);
  return {
    q40: m("e40"), frappe: m("efrappe"), bouge: m("ebouge"), lui: m("elui"), visages: m("evisages"), tous: m("etous"), alors: m("ealors"), decroche: m("edecroche"), miroir: m("emiroir"), mis: m("emis"), devant: m("edevant"),
    arrete: m("earrete"), arrete2: m("earrete2"), demande: m("edemande"), miroir2: m("emiroir2"), tesqui: m("etesqui"), finToi: bout(d, "efintoi"), attend: m("eattend"), reponse: m("ereponse"),
    q60: m("e60"), par: m("epar"), terre: m("eterre"), trois: m("etrois"), autour: m("eautour"), tel: m("etel"), sonne: m("esonne"), sonne2: m("esonne2"), temps: m("etemps"), jamais0: m("ejamais0"), jamais: m("ejamais"),
    cqui: m("ecqui"), finCqui: bout(d, "efincqui"), quelquun: m("equelquun"), numero: m("enumero"), finNumero: bout(d, "enumero"), alors2: m("ealors2"), leve: m("edecroche2"), maman: m("emaman"), quand: m("equand"), finQuand: bout(d, "efinquand"),
    elle: m("eelle"), voix: m("evoix"), mais: m("emais"), tombe: m("etombee"), genoux: m("egenoux"), tete: m("etete"), oublie: m("eoublie"), pasle: m("epasle"), reste: m("ereste"),
    gagne: m("egagne"), monter: m("emonter"), et: m("eet"), ettoi: m("eettoi"), petit: m("epetit"), sappelle: m("esappelle"), celui: m("ecelui"), venges: m("evenges"), silence: m("esilence"), finVenges: bout(d, "evenges"),
    photo: m("ephoto"), deux: m("ydeux"), moi: m("ymoi"), ygrand: m("ygrand"), grand: m("egrand"),
  };
}
export type Instants = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, Instants>();
export function K(d: Donnees): Instants { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
/** Les sonneries : deux « dring » par seconde et demie, du premier « Il sonne » jusqu'à ce que Nino décroche ; muettes pendant les répliques n'est pas utile : elle, elle n'entend plus. */
export function sonneries(d: Donnees): number[] { const k = K(d), S: number[] = []; if (v2(d)) for (let i = 13; i > 0; i--) S.push(k.sonne - 0.05 - 1.62 * i); for (let t = k.sonne - 0.05; t < k.leve - 0.35; t += 1.62) S.push(t); return S; }
/** Force de la sonnerie à T (0..1) : le téléphone tremble, son cadran s'allume. */
export function sonne(d: Donnees, T: number): number { let k = 0; for (const t of sonneries(d)) { const u = T - t; if (u >= 0 && u < 0.95) k = Math.max(k, u < 0.4 ? 1 : u < 0.5 ? 0.15 : u < 0.9 ? 1 : 0.2); } return k; }
