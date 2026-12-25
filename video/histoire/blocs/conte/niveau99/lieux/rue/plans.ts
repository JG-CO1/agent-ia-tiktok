/** Lieu « rue » : les caméras. `EP1` = Short n°1 (vertical), `FILM` = film 16:9. Mêmes gestes, mêmes instants : seule la caméra change. PUR. */
import type { CtxGen } from "../../../../types";
import { lisse, mel, pt, type V3 } from "../../../fleurs/poses";
import { N, PE, TEMPS, PF, ou, viser, vise, vue, type EtatA, type PlanLong } from "../../commun";
import { jeu } from "./lieu";
import { P_VIDE, qui } from "./jeu";

const im = (T: number) => Math.round(T * 30) / 30;
const de = (c: CtxGen, id: string) => qui(jeu(N(c), im(c.T)), id);
const m = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Brume douce de la rue : le bout s'éclaircit, la tour reste lisible. */
const air = (e: EtatA, c = "#DDE7F0", a = 26, b = 330): EtatA => ({ ...e, brouillard: [c, a, b] });

export const EP1: PlanLong[] = [
  PE("rue", "v-rue-four", "Le boulanger, il porte son four sur le dos : il descend la rue, le four fume, son 30 au-dessus", "boulanger", (c) => {
    const b = de(c, "boulanger"), k = lisse(c.p), q = lisse((c.p - 0.45) / 0.55), s = plus(b.p, [-0.75 * q, 2.05, mel(-0.35, 0.3, q)]);
    return air(vue(viser(plus(b.p, m([5.9, 2.5, 4.9], [7.3, 2.3, 4.0], k)), s, 44, 0.48, 0.47), s, { flou: 0.2 }));
  }),
  PE("rue", "v-rue-pain", "Mais il sait plus pourquoi il aimait le pain : il sent sa miche, il la croque, rien ; Nino, lui, sent", "saitplus", (c) => {
    const k = lisse(c.p), s: V3 = plus(m(ou(de(c, "boulanger"), "pieds"), ou(de(c, "nino"), "pieds"), 0.5), [0, 1.95, 0]);
    return air(vue(viser(plus(s, m([1.5, 1.0, 9.8], [0.7, 0.7, 8.9], k)), s, 40, 0.5, 0.45), s, { flou: 0.3 }));
  }),
  PE("rue", "v-rue-zero", "Moi, j'suis niveau zéro. J'arrive pas à oublier : Nino, seul jaune, les forts passent, pâles", "vide", (c) => {
    const k = lisse(c.p), s: V3 = plus(P_VIDE, [0, mel(1.72, 2.0, k), 0]);
    return air(vue(viser(plus(P_VIDE, m([0.55, 1.9, 6.7], [-0.05, 3.3, 9.2], k)), s, 42, 0.5, mel(0.46, 0.5, k)), s, { flou: 0.28 }));
  }),
];
export const FILM: PlanLong[] = TEMPS.film.filter((x) => x[1] === "rue").map(([nom]) => PF("rue", `rue-${nom}`, `En chantier : ${nom}`, nom, (c) => { const s: V3 = plus(P_VIDE, [0, 1.8, 0]); return air(vue(vise(plus(P_VIDE, [1.2 - c.p, 2.4, 9]), s, 42, 0.5, 0.5), s)); }));
void pt;
