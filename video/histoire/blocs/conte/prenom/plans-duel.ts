/** LE DERNIER PRÉNOM — ESSAI DU DUEL : les plans (16:9, 20 s). Les jours 30 et 99 reprennent les mêmes cadrages : on compare sans qu'on nous l'explique. Personnages entiers, un gros plan sur quatre au plus. PUR. */
import type { Cam } from "../../maths";
import { PL, vise, type PlanLong } from "../atelier/longue";
import { borne, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { add, entre } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { vue } from "../niveau99/commun";
import type { CalqueVu } from "./Calque";
import { C, I, iris, jour, mael, ombreMael } from "./duel";
import { DUEL0, tremble } from "./duel-decor";

type Rg = { flou?: number; vig?: number; sat?: number; expo?: number; tr?: number; calque?: CalqueVu; focus?: number };
/** Un plan, daté dans l'essai qui commence à `D0` et secoué par ses propres chocs. */
export const fabrique = (D0: number, tremble: (T: number) => V3) => (id: string, titre: string, t0: number, f: (T: number, t: number, p: number) => [Cam, V3, Rg?]): PlanLong => ({ ...PL("rue", id, titre, 0, 0, (c) => { const T = Math.round((c.T - D0) * 30) / 30, [cam, s, o = {}] = f(T, c.t, c.p), k = tremble(T), q = o.tr ?? 1, K: Cam = { ...cam, pos: add(cam.pos as V3, k, 0.55 * q), look: add(cam.look as V3, k, 0.35 * q) }, e = vue(K, s, { flou: o.flou ?? 0.2, vig: o.vig ?? 0.2, sat: o.sat ?? 1.12, expo: o.expo, focus: o.focus }); return { ...e, cine: { ...e.cine, bloom: 0.2, seuil: 1.55 }, ...(o.calque ? { calque: o.calque } : {}) } as never; }), dt: D0 + t0 + 0.06, vif: true }) as PlanLong;
const P = fabrique(DUEL0, tremble);
export const metres = (m: number): string => (m >= 1 ? `OMBRE : ${m.toFixed(1).replace(".", ",").replace(",0", "")} M` : `OMBRE : ${Math.round(m * 100)} CM`);
const V = entre;
const J = (T: number, t0: number, D: number, o: Partial<NonNullable<CalqueVu["jour"]>> = {}): CalqueVu | undefined => (T >= t0 && T < t0 + D ? { jour: { n: jour(T), k: T - t0, D, m: metres(ombreMael(T)), ...o } } : undefined);
/** Les trois cadrages repris au jour 99. */
const course = (T: number, t0: number): Cam => { const k = k01(T, t0, t0 + 1.0); return vise([mel(-1.2, 1.7, k), mel(2.5, 2.1, k), mel(7.8, 7.0, k)], [mel(-4.7, -1.1, k), 1.35, -0.2], 50, 0.5, 0.52); };
const cote = (p: number): Cam => vise(V([-0.55, 1.45, 6.3], [-0.75, 1.4, 5.8], p), [-0.5, 1.6, -0.1], 46, 0.5, 0.52);
const bas = (T: number, t0: number): Cam => vise(V([-3.4, 0.6, 5.3], [-3.0, 0.55, 5.0], borne((T - t0) / 0.9)), [-0.6, mel(2.35, 1.85, k01(T, t0 + 0.35, t0 + 0.55)), -0.1], 54, 0.5, 0.5);
export const PLANS_DUEL: PlanLong[] = [
  P("D1", "jour 30 : il fonce", 0, (T) => [course(T, 0), mael(T).p, { flou: 0.12, calque: J(T, 0.02, 1.0, { grand: true }) }]),
  P("D2", "poignet, coude, balayage", 0.98, (_T, _t, p) => [cote(p), [-0.6, 1.5, 0]]),
  P("D3", "le talon", 2.32, (T) => [bas(T, 2.32), [-1.4, 1.2, 0]]),
  P("D4", "par terre", 3.26, (T, _t, p) => [vise(V([-0.6, 4.6, 7.4], [-0.4, 5.2, 7.2], p), [-0.6, 0.95, 0.3], 47, 0.5, 0.5), [-1, 0.5, 0], { flou: 0.1 }]),
  P("D5", "soixante-neuf jours", I.jours, (T, _t, p) => [vise(V([-3.2, 3.7, 8.2], [-2.2, 2.6, 6.2], lisse(p)), V([-2.6, 0.9, 1.0], [-1.8, 1.15, 0.4], lisse(p)), 46, 0.5, 0.52), [-1.8, 1.2, 0.4], { flou: 0.1, calque: J(T, I.jours, I.face - I.jours, { regle: "PLUS TON OMBRE EST PETITE, PLUS T'ES FORT", grand: true }) }]),
  P("D6", "jour 99 : la même course", I.face, (T) => [T < I.court - 0.02 ? vise([-3.6, 0.55, 8.6], [-3.6, 1.75, -0.2], 54, 0.5, 0.52) : course(T, I.court), T < I.court ? [-3.6, 1.4, 0] : mael(T).p, { flou: 0.12, calque: J(T, I.face, 1.45, { grand: true }) }]),
  P("D7", "poignet, coude, balayage : arrêtés", I.court + 0.98, (_T, _t, p) => [cote(p), [-0.6, 1.5, 0]]),
  P("D8", "le talon, attrapé", 8.47, (T) => [bas(T, 8.47), [-1.0, 1.8, 0]]),
  P("D9", "son regard sous la semelle", 9.2, (_T, _t, p) => [vise(V([1.5, 1.5, 1.95], [1.25, 1.55, 1.8], p), [-0.62, 2.32, -0.05], 44, 0.5, 0.5), [-0.8, 2.2, 0], { flou: 0.5 }]),
  P("D10", "il la renvoie, crochet au corps", 9.57, (_T, _t, p) => [vise(V([0.0, 1.35, 5.9], [0.3, 1.3, 5.3], p), [0.2, 1.7, 0], 48, 0.5, 0.52), [0.3, 1.5, 0]]),
  P("D11", "la paume", I.r2 - 0.2, (_T, _t, p) => [vise(V([-1.7, 0.75, 3.9], [-1.4, 0.65, 3.6], p), [0.72, 1.85, 0], 50, 0.5, 0.52), [0.8, 2.0, 0], { flou: 0.3 }]),
  P("D12", "le genou", I.r3 - 0.2, (_T, _t, p) => [vise(V([2.5, 1.2, 4.8], [2.3, 1.15, 4.5], p), [1.15, 1.6, 0], 48, 0.5, 0.52), [1.2, 1.5, 0]]),
  P("D13", "le pied : six mètres", I.r4 - 0.22, (T) => { const x = iris(T)?.p[0] ?? 3; return [vise([mel(1.6, x - 1.6, 0.75), 1.15, 6.2], [mel(1.7, x - 1.1, k01(T, I.r4, I.r4 + 0.35)), 1.4, 0], 50, 0.5, 0.52), [x, 1.2, 0], { flou: 0.15 }]; }),
  P("D14", "elle sourit", I.stop - 0.12, (T, _t, p) => { const h = ou(iris(T)!, "tete"); return [vise([h[0] - 2.3 + 0.2 * p, 1.2, h[2] + 1.35 - 0.12 * p], add(h, [0.05, -0.08, 0]), 38, 0.5, 0.48), h, { flou: 0.55 }]; }),
  P("D15", "l'échange", I.dash - 0.03, (T) => { const k = borne((T - I.dash) / (I.lent - I.dash)), a = mel(0.55, -0.5, lisse(k)), x = 3.2; return [vise([x + 6.1 * Math.sin(a), mel(1.0, 1.7, k), 6.1 * Math.cos(a)], [x, 1.75, 0], 48, 0.5, 0.52), [x, 1.7, 0]]; }),
  P("D16", "le direct, au ralenti", I.lent - 0.03, (T) => { const k = borne((T - I.lent) / (I.direct - I.lent)), a = mel(-0.42, 0.25, lisse(k)), R = mel(6.7, 5.4, k); return [vise([3.0 + R * Math.sin(a), mel(0.7, 0.95, k), R * Math.cos(a)], [3.05, mel(2.45, 1.95, k), 0], 54, 0.5, 0.5), [3.1, 1.7, 0], { flou: 0.2, calque: T >= I.page ? { page: { k: T - I.page, v: "crac" } } : T > I.lent + 0.5 && T < I.direct - 0.08 ? { titre: { txt: "LE DIRECT", k: T - I.lent - 0.5, D: I.direct - 0.08 - I.lent - 0.5, c: "#FF8A2A", haut: true } } : undefined }]; }),
  P("D17", "à travers la citerne", I.vol, (T, _t, p) => [vise(V([4.4, 1.3, 8.8], [5.4, 1.5, 8.4], p), [mel(6.6, 8.6, k01(T, I.vol, I.mur)), 2.3, -0.4], 54, 0.5, 0.52), [8.5, 2, 0], { flou: 0.1 }]),
  P("D18", "l'eau arrive à ses pieds", I.eau, (_T, _t, p) => [vise(V([-0.6, 0.55, 3.9], [-0.4, 0.6, 3.6], p), [2.6, 1.3, 0], 48, 0.46, 0.55), [2.4, 1, 0], { flou: 0.25 }]),
  P("D19", "elle rit, il n'a presque plus d'ombre", 19.15, (_T, _t, p) => [vise(V([-0.5, 2.6, 5.9], [-0.7, 2.75, 6.2], p), [5.0, 1.15, -0.9], 50, 0.5, 0.52), [4, 1.4, 0], { flou: 0.08 }]),
]; void C; void pt;
