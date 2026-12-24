/**
 * « Tous les soirs, un bus s'arrête devant ma fenêtre » (bus) — PUR : découpage calé sur les mots, dimensions de la chambre, du bus et de la rue, trajet du bus.
 * RUE (lieu « chambre ») : la fenêtre d'Ilyan est dans le plan z = 0, la chambre derrière (z < 0, sol y = 0) ; la rue arrive DROIT sur la fenêtre (+z → 0) puis tourne vers +x :
 * le bus peut donc s'arrêter le nez à un mètre de la vitre… ou tourner et passer. Sol de la rue : y = YR. 1 u ≈ 0,6 m ; le bus fait 20 u = 12 m.
 * BUS (repère local) : nez dans le plan z = 0, tourné vers −z, l'arrière à z = 20 ; plancher y = 0, rue y = −0,95 ; porte avant du côté +x ; conducteur en x = −1,05.
 */
import { PI, alea, borne, fen, k01, mel, tr, vif, type M4, type V3 } from "./outils";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["face", 0, 0], ["museau", 0, 4], ["arret", 1, 0], ["jure", 1, 7], ["douze", 1, 9],
  ["pere", 2, 0], ["conduit", 2, 3], ["leve", 2, 8], ["rentre", 2, 13], ["croise", 2, 17],
  ["horloge", 3, 0], ["gare", 3, 5], ["mains", 3, 9], ["repart", 3, 12],
  ["potes", 4, 0], ["rire", 4, 6], ["crie", 4, 11], ["honte", 4, 20],
  ["lendemain", 5, 0], ["passe", 5, 5], ["decide", 6, 0], ["couru", 6, 1], ["chaussettes", 6, 3], ["effet", 6, 8],
  ["monte", 7, 0], ["dame", 7, 2], ["cestoi", 7, 13], ["gars", 8, 0], ["maths", 8, 10],
  ["prenom", 9, 0], ["feu", 9, 5], ["photos", 9, 11], ["retro", 10, 0], ["assis", 10, 4], ["ligne", 10, 12],
  ["encore", 11, 0], ["tous", 11, 8], ["question", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ Dimensions
/** sol de la rue */ export const YR = -0.9;
/** fenêtre d'Ilyan : largeur, appui, hauteur */ export const FEN = { l: 3.7, y: 0.7, h: 3.15 };
export const CH = { x: 3.3, z0: -8.2, z1: -0.25, h: 4.6 };
/** nez du bus garé, plancher du bus dans la rue */ export const NEZ = 1.7, YB = 0.05;
export const EI = 0.82;
/** Seconde rue (« route ») : trottoir y = 0, chaussée −0,15 ; le bus roule vers +x, porte du côté du trottoir (+z). */
export const RT = { yb: 0.8, zb: -3.6, flaque: 21.4, stop: 42, abri: 39.6 };

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  return {
    c, fin: d.fin,
    essuie: c("pere") + 0.06, dort: t(d, 2, 11), part: t(d, 2, 15), phares: t(d, 3, 4) - 0.35, main: t(d, 3, 7) + 0.25, coucou: t(d, 3, 11), repart: t(d, 3, 14) - 0.2,
    arrive: c("potes") + 0.55, tete: t(d, 4, 3), cri: t(d, 4, 16), cri2: t(d, 4, 20), baisse: t(d, 4, 23) + 0.1,
    loin: t(d, 5, 4) - 0.1, ralenti: t(d, 5, 8), accel: t(d, 5, 9) - 0.05, passe: t(d, 5, 12), noir: f(d, 5, 12) + 0.25,
    detale: c("couru") - 0.42, bond: c("couru") + 0.42, vague: c("effet") + 0.12, ouvre: c("monte") + 0.02,
    oh: t(d, 7, 13), nom: t(d, 7, 17), eh: t(d, 8, 0), but: t(d, 8, 5), maths: t(d, 8, 13), nous: t(d, 8, 16) - 0.1,
    tous: t(d, 9, 1), rouge: t(d, 9, 9), moi: t(d, 9, 14), pas: t(d, 10, 0), honte: t(d, 10, 4), assis: t(d, 10, 8), pose: t(d, 10, 10), ligne: t(d, 10, 16),
    stop: t(d, 11, 6), coucou2: t(d, 11, 11), toi: t(d, 12, 1), recule: t(d, 12, 4), la: t(d, 12, 11),
  };
};
const mem = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = mem.get(d); if (!e) mem.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ Où se passe quoi
/** « bus » : la voiture entière ; « busD » : sans son flanc droit ; « busA » : sans son nez (parois retirées derrière la caméra, jamais visibles). */
export type Lieu = "chambre" | "coupe" | "route" | "bus" | "busD" | "busA";
const LIEU: Partial<Record<Plan, Lieu>> = { conduit: "busA", leve: "coupe", rentre: "coupe", croise: "coupe", chaussettes: "route", effet: "route", monte: "route", dame: "busD", cestoi: "bus", gars: "busA", maths: "busD", prenom: "busA", feu: "bus", photos: "bus", retro: "busD", assis: "busA", ligne: "bus" };
export const lieu = (d: Donnees, T: number): Lieu => LIEU[H.seg(d, T)] ?? "chambre";
/** Plans tournés dans la chambre (la caméra est dedans). */
export const DEDANS: Plan[] = ["face", "jure", "horloge", "gare", "mains", "potes", "rire", "honte", "lendemain", "passe", "decide", "tous", "question", "pere"];
/** Miniatures : un temps hors du film garde la pose du plan qu'on lui donne. */
export const horsGrille = (T: number) => T >= 200;

// ------------------------------------------------------------------ Le bus dans la rue de la chambre
/** Trajet de l'essieu avant : tout droit vers la fenêtre, puis un quart de tour vers +x. `a` = distance après le début du virage. */
const R = 8, ZV = 17, Q = (R * PI) / 2;
const chemin = (a: number): [number, number] => (a <= 0 ? [0, ZV - a] : a < Q ? [R - R * Math.cos(a / R), ZV - R * Math.sin(a / R)] : [R + a - Q, ZV - R]);
export type EtatBus = { M: M4; nez: V3; ry: number; vis: boolean; /** pleins phares 0..1 */ ph: number; gir: "chez" | "sans" | "coucou"; /** buée du pare-brise 0..1 ; trou essuyé 0..1 */ buee: number; trou: number; /** angle des essuie-glaces */ ess: number; porte: number; v: number };
export function bus(d: Donnees, T: number): EtatBus {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), u = T - c;
  let z = NEZ, pit = 0, vis = true, ph = 1, gir: EtatBus["gir"] = "chez", buee = 0, trou = 0, ess = 0, x = 0, ry = 0, v = 0;
  const tangue = (t0: number, k = 0.022) => (T > t0 ? k * Math.exp(-(T - t0) / 0.28) * Math.cos((T - t0) * 11) : 0);
  if (pl === "face") { const k = vif((T + 0.1) / 0.62); z = mel(4.6, NEZ, k); pit = -0.02 * (1 - k) + tangue(0.46); buee = 0.8; ess = 0.5 + 0.5 * Math.sin(T * 5); v = 1 - k; }
  else if (pl === "museau" || pl === "arret" || pl === "jure" || pl === "douze") { buee = 0.8; ess = 0.5 + 0.5 * Math.sin(T * 4.2); pit = pl === "museau" ? tangue(c + 0.1, 0.012) : 0; }
  else if (pl === "pere") { buee = 0.8; trou = k01(T, e.essuie, e.essuie + 0.5); }
  else if (pl === "horloge") { const k = vif((T - e.phares + 0.4) / 1.6); z = mel(62, 15, k); vis = T > e.phares - 0.35; v = 1; }
  else if (pl === "gare") { const k = vif((u + 0.12) / 0.7); z = mel(8, NEZ, k); pit = tangue(c + 0.42); v = 1 - k; }
  else if (pl === "mains") ess = 0.5 + 0.5 * Math.sin((T - c) * 7.5);
  else if (pl === "repart") { const w = Math.max(0, T - e.repart + 0.15); z = NEZ + 5.4 * w * w; v = -1; pit = 0.01 * borne(w * 4); }
  else if (pl === "potes") { const k = vif((T - e.arrive + 0.3) / 0.9); z = mel(24, NEZ, k); vis = T > e.arrive - 0.3; }
  else if (pl === "rire") ess = 0.5 + 0.5 * Math.sin((T - c) * 8);
  else if (pl === "lendemain" || pl === "passe" || pl === "decide" || pl === "couru") {
    const T0 = e.ralenti - 2.15, w = borne((T - T0) / 3.0), q = Math.max(0, T - e.accel);
    const a = -47 + 41 * (1 - (1 - w) ** 2) + 1.1 * Math.max(0, T - e.ralenti - 0.3) + 5.6 * q * q;
    const F = chemin(a), A = chemin(a - 12), l = Math.hypot(F[0] - A[0], F[1] - A[1]), dx = (F[0] - A[0]) / l, dz = (F[1] - A[1]) / l;
    x = F[0] + 3 * dx; z = F[1] + 3 * dz; ry = Math.atan2(-dx, -dz); vis = T > T0 + 0.1 && a < 62; gir = "sans"; v = 1;
  } else if (pl === "encore") { const k = vif((u + 0.25) / 1.35); z = mel(13, NEZ, k); pit = tangue(c + 0.8); gir = "coucou"; v = 1 - k; }
  else if (pl === "tous") { gir = "coucou"; ess = 0.5 + 0.5 * Math.sin((T - c) * 7.5); }
  else if (pl === "question") { const w = Math.max(0, T - e.recule); z = NEZ + 2.1 * w * w; gir = "coucou"; v = w > 0 ? -1 : 0; ess = T < e.recule + 0.6 ? 0.5 + 0.5 * Math.sin((T - c) * 7.5) : 0; }
  ph = vis ? ph : 0;
  const nez: V3 = [x, YB, z];
  return { M: tr(null, nez, [pit, ry, 0], 1, "YXZ"), nez, ry, vis, ph, gir, buee, trou, ess: (ess - 0.5) * 1.1, porte: 0, v };
}
/** Lumière jaune qui entre dans la chambre (0..1), et direction d'où elle vient. */
export function jaune(d: Donnees, T: number): { k: number; dir: V3 } {
  const b = bus(d, T); if (!b.vis) return { k: 0, dir: [0, 0.3, 1] };
  const face = Math.max(0, Math.cos(b.ry)), D = Math.max(1, b.nez[2] - NEZ), k = borne(1.08 / (1 + D / 16)) * (0.12 + 0.88 * face ** 1.5) * (b.nez[0] > 30 ? 0 : 1);
  const dx = b.nez[0] + (b.ry < -0.05 ? -6 : 0), dz = Math.max(3, b.nez[2]);
  return { k, dir: [dx / dz, 0.22 + 0.5 / dz, 1] };
}
// ------------------------------------------------------------------ Le bus sur la route (« chaussettes », « effet », « monte »)
/** Ralenti de l'effet : temps local. */
export const ralenti = (d: Donnees, T: number): number => { const e = E(d), u = T - e.c("effet"); return u < 0.12 ? u : 0.12 + (u - 0.12) * 0.36; };
export function busRoute(d: Donnees, T: number): { M: M4; nez: number; porte: number } {
  const pl = H.seg(d, T), e = E(d); let x = RT.stop;
  if (pl === "chaussettes") { const u = T - e.c(pl); x = 31.2 + 7.2 * u - 0.6 * u * u; }
  else if (pl === "effet") x = 35.6 + 6 * ralenti(d, T);
  return { M: tr(null, [x, RT.yb, RT.zb], [0, -PI / 2, 0]), nez: x, porte: pl === "monte" ? vif((T - e.ouvre) / 0.42) : 0 };
}
/** Vitesse du décor derrière les vitres (0 = arrêté) et distance parcourue, pour les plans dans le bus. */
export function defile(d: Donnees, T: number): { v: number; s: number } {
  const pl = H.seg(d, T), u = T - E(d).c(pl);
  if (pl === "gars") { const a = 1.6; return { v: a * u, s: 0.5 * a * u * u }; }
  if (pl === "maths") return { v: 5, s: 8 + 5 * u };
  if (pl === "conduit" || pl === "prenom") return { v: 8, s: 20 + 8 * u };
  if (pl === "photos") return { v: Math.max(0, 5 - 3 * u), s: 60 + 5 * u - Math.min(1.5 * u * u, 4.2) };
  if (pl === "assis") { const w = Math.max(0, u - 0.9); return { v: 2.6 * w, s: 90 + 1.3 * w * w }; }
  if (pl === "ligne") return { v: 11, s: 120 + 11 * u };
  return { v: 0, s: 4 };
}
export { PI, alea, borne, fen, k01, mel, t, f, type Donnees };
