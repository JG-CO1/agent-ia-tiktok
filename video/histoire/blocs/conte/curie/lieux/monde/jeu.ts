/** Lieu « monde » — qui joue, plan par plan. Tout est fonction de T ; les objets tenus sont calculés ici et dessinés dans `lieu.ts`. PUR. */
import { ASSISE } from "../../../atelier/decors";
import { bavarde, dit, type Donnees } from "../../../atelier/temps";
import { suit, trajet } from "../../../physique/mouvement";
import { ECH, GENS, MARIE, barbe, femme, point } from "../../commun";
import { FIN, H, K, deb, type Seg } from "./coupe";
import { ACA, BUR, EIN, SAV_X, SOLV } from "./decor-a";
import { GAL, HOP, LAB, STO, TRA, ecranHop } from "./decor-b";
import { DEP } from "./decor-c";
import { F, G, PI, acteur, alea, assis, bx, cligne, fen, jupePlus, k01, lisse, loc, mel, pt, tient, tourne, tr, vers, type ActeurM, type Face, type M4, type Opt, type Style, type V3 } from "./outils";
import { CAB, EQ } from "./voiture";

const E = ECH.adulte;
export type Genre = "courte" | "longue" | "moustache";
/** Un savant d'époque, toujours le même pour un `i` donné : costume, cheveux, barbe. */
export function savant(i: number): { style: Style; genre: Genre | null; poil: string; ech: number } {
  const poil = ["#D8D4CA", "#8E8478", "#5E4630", "#B8B2A8", "#3A2E24", "#A8926E", "#EAE6DC", "#7A5236", "#9A9288"][(i * 5 + 2) % 9], coupe = (["court", "couronne", "degrade", "chauve", "court", "tonsure", "degrade", "couronne", "court", "meche"] as const)[(i * 7) % 10];
  return { poil, ech: 0.98 + 0.06 * alea(i * 3), genre: (["longue", "courte", "longue", "moustache", "courte", "longue", "moustache"] as const)[(i * 3 + 1) % 7], style: { ...GENS.savant, poil, coupe, peau: ["#EBC09A", "#F2D2B4", "#E2B08A", "#F4D6BC"][i % 4], haut: ["#2E2E38", "#4A3E34", "#2C3A50", "#54403A", "#3E4A40", "#5E5346", "#3A3448"][(i * 4) % 7], bas: ["#2A2A32", "#3A322A", "#26303E"][i % 3], c3: ["#7A2A30", "#2A2A32", "#3A4A6A", "#8A6A2A"][i % 4], acc: i % 4 === 1 ? ["noeud", "lunettes"] : i % 3 === 0 ? ["cravate"] : ["noeud"], carrure: i % 3 === 0 ? 1.06 : 1 } };
}
const poilu = (i: number, plus?: ActeurM["plus"]): ActeurM["plus"] => { const s = savant(i); return (L, sq, T) => { if (s.genre) barbe(L, sq as Parameters<typeof barbe>[1], s.poil, s.genre); plus?.(L, sq, T); }; };
const vieux = (i: number): Face["traits"] => (["#D8D4CA", "#EAE6DC", "#B8B2A8"].includes(savant(i).poil) ? ["rides"] : []);
/** Clignement de Marie, sans jamais fermer longtemps. */
const cil = (f: Face, T: number, g = 0): Face => (cligne(T, g) ? { ...f, yeux: "ferme" } : f);
const FX = { digne: F("normal", "plat", "ferme"), triste: F("normal", "triste", "pince"), doux: F("normal", "doux", "doux", [0, 0], ["joues"]), sourit: F("normal", "haut", "sourire", [0, 0], ["joues"]), lit: F("bas", "plat", "ferme"), idee: F("grand", "haut", "o"), decide: F("normal", "colere", "pince"), emue: F("grand", "doux", "doux", [0, 0], ["joues"]) };
export type Jeu = { acts: ActeurM[]; /** repères d'objets tenus */ M: Record<string, M4 | undefined>; v: Record<string, number> };
const J = (acts: ActeurM[], M: Jeu["M"] = {}, v: Jeu["v"] = {}): Jeu => ({ acts, M, v });

// ------------------------------------------------------------------ L'Académie
function academie(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), A: ActeurM[] = [], cible: V3 = [0, 2.3, -4.4];
  // Marie
  if (s === "ACA-01") {
    const j = trajet([[0, -11.2], [0, -5.6]], k.an + 0.35, 2.15, { ry0: 0, ryFin: 0 }), m = suit(j, T, E, undefined, { amp: 0.35 });
    A.push(acteur("marie", m.p, m.ry, E, { ...m.pose, tete: [0.03 * Math.sin(T), 0.0, 0], torse: 0.02 }, MARIE.noire, cil(FX.digne, T, 3), { plus: jupePlus(MARIE.noire.bas) }));
    return J(A);
  }
  const mp: V3 = s === "ACA-06" ? [0.34, 0, -0.95] : [-0.2, 0, -3.9];
  if (s === "ACA-04" || s === "ACA-06") {
    const q = s === "ACA-06" ? k01(T, k.chose - 0.1, k.chose + 0.35) : 0;
    A.push(tient(T, "marie", MARIE.noire, cil(s === "ACA-06" ? (q > 0.5 ? F("normal", "plat", "ferme") : F("bas", "triste", "pince")) : F("normal", "plat", "pince", [T > k.rentrer ? 0.3 : 0, 0]), T, 1), mp, 0, { femme: true, ech: E, regard: s === "ACA-06" ? [mel(0.95, 0.45, q), mel(1.6, 2.45, q), 1.6] : undefined, tete: s === "ACA-04" ? [0.1 * k01(T, k.rentrer - 0.3, k.rentrer + 0.2), -0.03, 0] : undefined, mg: [mp[0] + 0.16, 1.32, mp[2] + 0.5], md: [mp[0] - 0.14, 1.3, mp[2] + 0.52] }));
    if (s === "ACA-04") return J(A);
  }
  // les savants assis derrière la table (tournés vers la porte), ceux de derrière debout
  const agite = s === "ACA-02" ? k01(T, k.vrille - 0.75, k.vrille - 0.15) : s === "ACA-03" ? 0.55 : 0.1;
  SAV_X.forEach((x, i) => {
    if (s === "ACA-06" && i > 1 && i < 7) return; // derrière la caméra
    const S = savant(i + 1), p: V3 = [x, 0, ACA.rang], g = i * 1.9, w = Math.sin(T * (5.2 + 0.8 * alea(i)) + g), chef = s === "ACA-03" && i === 2, par = chef ? dit(d, T, 5, 16, 25) : agite > 0.5 ? bavarde(T, k.vrille - 0.7 + 0.1 * alea(i), k.vrille + 3, i) : 0;
    const type = i % 4, haut = agite * (0.75 + 0.25 * w), z = 2.32, y = 1.3;
    let o: Opt = { ech: S.ech, g, regard: chef ? [-2.4, 2.3, -1.2] : s === "ACA-02" && type === 1 ? [x + 1.5, 2.1, 3.2] : s === "ACA-02" && type === 3 ? [x - 1.5, 2.1, 3.2] : s === "ACA-05" || s === "ACA-06" ? [ACA.tubes[0], 1.9, 1.2] : cible, ouv: par, plus: poilu(i + 1), torse: 0.06 + 0.05 * agite * w };
    if (chef) { const u = Math.sin(T * 6.1) * 0.5 + 0.5, h = k01(T, k.disent - 0.3, k.disent); o = { ...o, md: [x + 0.74, mel(1.35, 1.98 + 0.1 * u, h), mel(2.3, 2.8, h)], mg: [x - 0.42, y, z], torse: 0.12, tete: [-0.34 + 0.04 * u, 0.0, 0.05 * Math.sin(T * 5)] }; }
    else if (type === 0) o = { ...o, mg: [x - 0.42, mel(y, 2.5, haut), mel(z, 2.7, haut)], md: [x + 0.45, y, z] };
    else if (type === 1) o = { ...o, mg: [x - 0.4, mel(y, 1.95, haut), mel(z, 2.4, haut)], md: [x + 0.36, mel(y, 1.8, haut), mel(z, 2.45, haut)] };
    else if (type === 2) o = { ...o, md: [x + 0.4, mel(y, 1.6 + 0.12 * w, agite), z], mg: [x - 0.4, y, z] };
    else o = { ...o, md: [x + 0.55, mel(y, 2.4, haut), mel(z, 2.6, haut)], mg: [x - (s === "ACA-03" ? 0.12 : 0.42), y, z] };
    const f = chef ? F("plisse", "colere", "force", undefined, vieux(i + 1)) : agite > 0.4 ? F(i % 3 ? "normal" : "grand", i % 2 ? "colere" : "haut", par ? "force" : "triste", undefined, vieux(i + 1)) : F("normal", i % 2 ? "plat" : "inquiet", "ferme", undefined, vieux(i + 1));
    A.push(assis(T, `aca${i}`, S.style, f, p, PI, ASSISE(), { ...o, touche: [`aca${i - 1}`, `aca${i + 1}`] }));
  });
  for (let i = 0; i < 8; i++) {
    const S = savant(i + 12), x = -5.95 + i * 1.7, w = Math.sin(T * (4.6 + alea(i)) + i * 2.3), h = agite * (0.7 + 0.3 * w);
    A.push(tient(T, `acb${i}`, S.style, F("normal", i % 2 ? "colere" : "inquiet", agite > 0.5 && i % 2 ? "force" : "ferme", undefined, vieux(i + 12)), [x, 0.24, i % 2 ? 5.42 : 4.86], PI, { ech: S.ech, g: i, figurant: true, touche: [`acb${i - 1}`, `acb${i + 1}`], regard: s === "ACA-02" && i % 3 === 1 ? [x + 1.4, 2.6, 5] : cible, ouv: agite > 0.5 ? bavarde(T, k.vrille - 0.5, k.vrille + 3, i * 3) : 0, bg: i % 2 ? [mel(-0.1, -2.5, h), 0.02, mel(-0.2, -0.5, h)] : undefined, bd: i % 3 === 0 ? [mel(-0.1, -2.2, h), 0.02, mel(-0.2, -0.7, h)] : undefined, plus: poilu(i + 12) }));
  }
  return J(A);
}

// ------------------------------------------------------------------ Solvay et Einstein
export const EIN_P: V3 = [SOLV.X1[SOLV.einstein], SOLV.m1, SOLV.z1];
export const MAR_S: V3 = [SOLV.X0[SOLV.marie], 0, SOLV.assis];
function solvay(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), A: ActeurM[] = [], pose = s === "SOL-02" || s === "SOL-03", cause = s === "SOL-01", ein = s === "EIN-01" || s === "EIN-02", obj: V3 = s === "SOL-03" ? [0, 2.3, 7] : [-0.4, 2.4, 9], mt: V3 = [MAR_S[0], 1.9, -0.7], pap: V3 = SOLV.papier;
  // assis
  SOLV.X0.forEach((x, i) => {
    const p: V3 = [x, 0, SOLV.assis];
    if (i === SOLV.marie) {
      const leve = s === "SOL-03" ? k01(T, k.femme - 0.15, k.elle + 0.12) : 0, sou = s === "SOL-03" && T > k.elle, par = cause || ein ? bavarde(T, deb(d, s) + 0.3, deb(d, s) + 2.6, 4) : 0;
      A.push(assis(T, "marie", MARIE.noire, (leve > 0.3 ? (f: Face) => f : cil)(leve > 0.5 ? (sou ? F("normal", "haut", "doux", [0, 0], ["joues"]) : FX.digne) : F(ein || cause ? "normal" : "bas", "plat", "ferme"), T, 5), p, mel(-0.12, 0, leve), ASSISE(), { femme: true, ech: E, ouv: par, regard: ein ? [pap[0] - 0.7, 1.9, 0.2] : m3l([pap[0] - 0.05, 1.2, pap[2] + 0.2], [x + 0.3, 2.35, 4], leve), roulis: 0, torse: mel(0.16, 0.06, leve), md: [pap[0] + 0.18, 1.27, pap[2] + 0.1], mg: [x + 0.36, 1.27, -0.12], touche: ["sol5", "sol7"] }));
      return;
    }
    if (s === "EIN-01" && (i === 4 || i === 5)) return; // sous le cadre, juste devant l'objectif
    const S = savant(i + 21), vo = i === SOLV.marie - 1, par = cause && i % 2 ? bavarde(T, deb(d, s) + 0.2 * i, deb(d, s) + 3, i) : 0, w = Math.sin(T * 3.2 + i * 2);
    A.push(assis(T, `sol${i}`, S.style, F("normal", i % 3 === 0 ? "haut" : "plat", cause && i % 2 ? "sourire" : "ferme", undefined, vieux(i + 21)), p, vo ? 0.14 : 0, ASSISE(), { ech: S.ech, g: i, ouv: vo && !pose ? bavarde(T, deb(d, s) + 1.2, deb(d, s) + 2.4, 2) : par, regard: vo ? [pap[0] - 0.1, 1.35, 0.75] : pose ? obj : ein ? (i % 2 ? [x + 1.2, 2, 0.8] : [x - 0.8, 2, 1.2]) : [x + (i % 2 ? 1.5 : -1.5), 2.0, 1.1], torse: vo ? 0.18 : 0.06, plus: poilu(i + 21), mg: vo ? [pap[0] - 0.12, 1.27, pap[2] + 0.02] : [x + 0.4, cause && i % 4 === 1 ? 1.62 + 0.12 * w : 1.27, 0.0], md: [x - 0.38, cause && i % 4 === 2 ? 1.7 + 0.12 * w : 1.27, 0.0], touche: [i === SOLV.marie + 1 ? "marie" : `sol${i - 1}`, i === SOLV.marie - 1 ? "marie" : `sol${i + 1}`] }));
  });
  // debout : deux rangs
  SOLV.X1.forEach((x, i) => {
    const p: V3 = [x, SOLV.m1, SOLV.z1];
    if (i === SOLV.einstein) {
      const monte = s === "EIN-01" ? k01(T, k.albert - 0.32, k.albert + 0.12) : 1, bee = k01(T, k.scotche - 0.12, k.scotche + 0.12), lui = s === "EIN-01" ? k01(T, k.einstein - 0.05, k.einstein + 0.3) : 1;
      const face = s === "EIN-02" ? (bee > 0.5 ? F("grand", "haut", "o", [0.18, 0.12]) : F("grand", "haut", "doux", [0.18, 0.1])) : s === "EIN-01" ? F("normal", "haut", "sourire", [0, 0]) : F("normal", "haut", "ferme");
      const ry = ein ? mel(0.05, 0.5, s === "EIN-02" ? 1 : 0) : 0, vm = vers(p, [mt[0], 0, mt[2]]);
      A.push(tient(T, "einstein", GENS.einstein, cil(face, T, 2), [x, p[1], p[2]], ry, { ech: 1.02, g: 2, y: mel(-0.34, 0, monte), tete: s === "EIN-02" ? [vm - ry - 0.12, 0.13, 0.05 * bee] : s === "EIN-01" ? [0.12 * (1 - lui), -0.02, 0.06 * Math.sin(T * 2)] : pose ? [0.05, 0, 0] : undefined, torse: 0.03, plus: (L, sq) => barbe(L, sq as Parameters<typeof barbe>[1], GENS.einstein.poil, "moustache"), mg: ein ? loc([x, p[1], p[2]], ry, [0.36, 1.62, 0.62]) : undefined, md: ein ? loc([x, p[1], p[2]], ry, [-0.02, 1.52, 0.66]) : undefined, touche: ["dea4", "dea6"] }));
      return;
    }
    const S = savant(i + 33); A.push(tient(T, `dea${i}`, S.style, F("normal", i % 2 ? "plat" : "haut", "ferme", undefined, vieux(i + 33)), p, 0, { ech: S.ech, g: i * 2, regard: pose ? obj : ein ? [x + (i < SOLV.einstein ? 1.0 : -1.0), 2.72, 0.7] : [x + (i % 2 ? 1.4 : -1.4), 2.7, -0.7], ouv: cause && i % 3 === 0 ? bavarde(T, deb(d, s), deb(d, s) + 3, i) : 0, touche: [`dea${i - 1}`, `dea${i + 1}`, "einstein"], mg: i % 3 === 1 ? [x + 0.26, p[1] + 1.52, p[2] + 0.46] : undefined, md: i % 4 === 2 ? [x - 0.24, p[1] + 1.4, p[2] + 0.46] : undefined, plus: poilu(i + 33) }));
  });
  SOLV.X2.forEach((x, i) => { const S = savant(i + 47); A.push(tient(T, `deb${i}`, S.style, F("normal", i % 2 ? "haut" : "plat", "ferme", undefined, vieux(i + 47)), [x, SOLV.m2, SOLV.z2], 0, { ech: S.ech, g: i * 3, figurant: true, touche: [`deb${i - 1}`, `deb${i + 1}`], regard: pose ? obj : [x + (i % 2 ? -1.4 : 1.4), 3.1, -1.8], plus: poilu(i + 47) })); });
  // le photographe
  if (s === "SOL-02") { const S = savant(3), p: V3 = [-3.3, 0, 6.7]; A.push(tient(T, "photographe", { ...S.style, haut: "#5E4A3A", acc: ["casquette"] as Style["acc"], c3: "#4A3A2E" }, F("plisse", "haut", "sourire"), p, PI - 0.5, { ech: 1, md: undefined, mg: [-4.1, 3.05, 6.35], figurant: true })); }
  return J(A, {}, {});
}
const m3l = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ Les journaux, la lettre, le télégramme
/** Repère de la lettre tenue à deux mains par Marie. */
export const lettreM = (T: number): M4 => tr(null, [0.02, 1.45 + 0.012 * Math.sin(T * 1.7), -0.36], [-1.0, 0, 0.02 * Math.sin(T * 1.1)]);
function bureau(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), p: V3 = [0, 0, BUR.z];
  if (s === "JOU-01") {
    const l = k01(T, k.acharnent, k.acharnent + 0.5);
    return J([assis(T, "marie", MARIE.noire, cil(F("normal", "triste", "pince", [0, 0.05]), T, 8), p, 0, ASSISE(), { femme: true, ech: E, tete: [0.05 * Math.sin(T * 1.3), mel(0.02, 0.1, l), 0], torse: 0.05, mg: [0.5, 1.27, -0.38], md: [-0.5, 1.27, -0.38] })]);
  }
  if (s === "JOU-03") {
    const M = lettreM(T), v = k01(T, k.lis - 0.15, k.lis + 0.35), f = v > 0.5 ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : F("bas", "doux", "doux", [0, 0], ["joues"]);
    return J([assis(T, "marie", MARIE.noire, cil(f, T, 9), p, 0, ASSISE(), { femme: true, ech: E, tete: [0, mel(0.2, 0.03, v), 0.03], torse: 0.05, mg: pt(M, [0.33, 0.08, -0.02]), md: pt(M, [-0.33, 0.08, -0.02]) })], { lettre: M });
  }
  const v = k01(T, k.nouvelle - 0.1, k.nouvelle + 0.25), w = k01(T, k.tombe, k.tombe + 0.3);
  return J([assis(T, "marie", MARIE.noire, w > 0.5 ? F("grand", "haut", "o", [0, 0.15]) : cil(F(v > 0.5 ? "grand" : "normal", v > 0.5 ? "haut" : "plat", "ferme", [0, v > 0.5 ? -0.3 : 0.1]), T, 4), p, 0, ASSISE(), { femme: true, ech: E, tete: [0, mel(mel(0.12, -0.24, v), 0.26, w), 0], torse: 0.06 + 0.05 * w, mg: [mel(0.62, 0.5, w), 1.27, -0.38], md: [-0.62, 1.27, -0.4] })]);
}
/** Position du porte-plume d'Einstein sur la feuille (monde). */
export const plumeE = (d: Donnees, T: number): V3 => { const u = (T - deb(d, "JOU-02")) / 2.4, l = Math.floor(u * 3), v = u * 3 - l; return [-0.3 + 0.5 * v, EIN.y + 0.03, -0.12 + 0.13 * l + 0.012 * Math.sin(T * 26)]; };
function einstein(d: Donnees, T: number): Jeu {
  const k = K(d), P = plumeE(d, T), up = k01(T, k.lettre + 0.05, k.lettre + 0.35);
  return J([assis(T, "einstein", { ...GENS.einstein, tenue: "chemise", haut: "#D8D0BC", c2: "#F4EEE0", acc: [] }, cil(up > 0.5 ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : F("bas", "colere", "pince"), T, 6), [0, 0, EIN.z], 0, ASSISE(1.02), { ech: 1.02, tete: [mel(-0.06, 0.14, up), mel(0.26, 0.02, up), 0.04], torse: 0.12, md: [P[0] - 0.04, P[1] + 0.14, P[2] - 0.1], mg: [0.56, EIN.y + 0.08, -0.32], plus: (L, sq) => barbe(L, sq as Parameters<typeof barbe>[1], GENS.einstein.poil, "moustache") })]);
}

// ------------------------------------------------------------------ Le deuxième Nobel
export const NOB2: V3 = [0, STO.y, 0.35];
export const medailleM = (d: Donnees, T: number, s: Seg): M4 => { const k = K(d); if (s === "NOB-02") { const u = k01(T, k.deuxieme - 0.05, k.deuxieme + 0.5), r = 0.34 * Math.sin((T - k.deuxieme) * 1.5) * u; return tr(null, [NOB2[0] + 0.02, NOB2[1] + mel(1.35, 1.62, u), NOB2[2] + 0.86], [-0.1, r, 0]); } return tr(null, [NOB2[0], NOB2[1] + 1.5, NOB2[2] + 0.6], [-0.1, 0, 0]); };
function stockholm(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d);
  if (s === "NOB-05") return J([]);
  if (s === "NOB-04") {
    const t = k01(T, k.partage - 0.1, k.honneur + 0.1), par = T < k.partage ? dit(d, T, 5, 129, 130) : 0, p = STO.marie, dos: V3 = [STO.chaise[0] + 0.45, STO.chaise[1] + 1.42, STO.chaise[2] - 0.32], f = T > k.pierre - 0.1 ? F("normal", "doux", "doux", [-0.2, 0.1], ["joues"]) : par ? F("normal", "doux", "doux") : F("normal", "doux", "ferme", [-0.15 * t, 0]);
    return J([tient(T, "marie", MARIE.noire, cil(f, T, 7), [p[0], p[1], p[2]], mel(0, -0.38, t), { femme: true, ech: E, ouv: par, tete: [mel(0, -0.5, t), mel(0.02, 0.1, t), 0], md: m3l([p[0] - 0.36, p[1] + 1.36, 0.42], [dos[0] + 0.95, dos[1] + 0.1, dos[2] + 0.35], t), mg: [p[0] + 0.36, p[1] + 1.4, 0.36] })]);
  }
  const M = medailleM(d, T, s), f = s === "NOB-02" ? (T > k.chimie ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : F("grand", "haut", "doux", [0, 0.1], ["joues"])) : F("normal", "doux", "doux", [0, 0]), e = s === "NOB-02" ? 0.36 : 0.3;
  return J([tient(T, "marie", MARIE.noire, cil(f, T, 5), NOB2, 0, { femme: true, ech: E, tete: s === "NOB-02" ? [0.03, mel(0.24, 0.02, k01(T, k.nobel + 0.2, k.chimie + 0.1)), 0] : [0, 0, 0], mg: pt(M, [e, -0.12, -0.02]), md: pt(M, [-e, -0.12, -0.02]) })], { medaille: M });
}
function galerie(d: Donnees, T: number): Jeu {
  const k = K(d), t = k01(T, k.personne - 0.2, k.personne + 0.4);
  return J([tient(T, "marie", MARIE.noire, cil(t > 0.5 ? F("normal", "haut", "doux", [0, 0], ["joues"]) : F("normal", "plat", "ferme", [0.25, 0.1]), T, 2), [-0.75, 0, 0.35], 0.16, { femme: true, ech: E, tete: [mel(0.42, -0.12, t), mel(0.1, -0.02, t), 0], mg: [GAL.deux[0] - 0.98, GAL.h + 0.1, 0.46], md: [-0.98, 1.32, 0.85] })]);
}

// ------------------------------------------------------------------ 1914 : le labo se vide ; l'idée
export const MAN: Style = { ...MARIE.manteau, haut: "#5E4A3C", bas: "#2E2A30" };
const PARTANTS: Style[] = [{ ...GENS.savant, coupe: "degrade", poil: "#5E4630", tenue: "manteau", haut: "#4A5468", bas: "#2E3440", c2: "#C8C0AC", c3: "#2A2E3A", acc: ["casquette"] }, { ...GENS.savant, coupe: "court", poil: "#C2803E", tenue: "manteau", haut: "#6A5A44", bas: "#3A322A", c2: "#D8CCB0", c3: "#4A3A2A", acc: ["casquette", "echarpe"] }, { ...GENS.savant, coupe: "court", poil: "#3A2E24", tenue: "veste", haut: "#5A3A32", bas: "#2E2A2A", c2: "#E8E0D0", c3: "#3A2A24", acc: ["casquette"] }];
/** Couverture du cahier : 1 = ouvert, 0 = fermé. */
export const cahierK = (d: Donnees, T: number): number => 1 - k01(T, K(d).pause - 0.12, K(d).pause + 0.42);
export const couvertureM = (o: number): V3 => { const a = PI * o; return [LAB.cahier[0] + Math.cos(a) * 0.7, LAB.cahier[1] + 0.14 + Math.sin(a) * 0.7, LAB.cahier[2] + 0.1]; };
function labo(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), p = LAB.marie;
  if (s === "GUE-02") {
    const o = cahierK(d, T), c = couvertureM(o), a = k01(T, k.met, k.pause - 0.2), b = k01(T, k.pause + 0.4, k.pause + 0.8), h = k01(T, k.pause + 0.28, k.pause + 0.52), m = m3l([p[0] - 0.55, LAB.y + 0.06, 0.05], [mel(c[0] - 0.02, p[0] - 0.42, h), mel(c[1] + 0.03, LAB.y + 0.08, h), mel(c[2] - 0.12, 0.02, h)], a);
    return J([tient(T, "marie", MARIE.labo, cil(b > 0.4 ? F("normal", "triste", "pince") : F("bas", "triste", "ferme"), T, 3), p, 0, { femme: true, ech: E, tete: [mel(-0.08, 0.05, b), mel(0.3, 0.06, b), 0], torse: 0.08, md: m, mg: [p[0] + 0.62, LAB.y + 0.07, 0.12] })]);
  }
  if (s === "VOI-01") {
    const u = k01(T, k.idee - 0.18, k.idee + 0.08), tr2 = Math.sin(T * 19) * 0.05 * (1 - u);
    return J([tient(T, "marie", MARIE.labo, u > 0.4 ? F("grand", "haut", T > k.idee + 0.35 ? "sourire" : "o", [0, -0.1], ["joues"]) : F("bas", "colere", "pince"), p, 0, { femme: true, ech: E, tete: [mel(0.02, 0.06, u), mel(0.3, -0.07, u), 0], torse: 0.1 - 0.06 * u, md: m3l([p[0] - 0.12 + tr2, LAB.y + 0.17, 0.2], [p[0] - 0.62, 2.12, 0.02], u), mg: [p[0] + 0.6, LAB.y + 0.07, 0.08] })], {}, { idee: u });
  }
  // GUE-01 : les hommes s'en vont, l'un d'eux salue
  const A: ActeurM[] = [tient(T, "marie", MARIE.labo, cil(F("normal", "triste", "ferme", [-0.25, 0]), T, 6), p, -0.35, { femme: true, ech: E, tete: [-0.42, 0.02, 0], mg: [p[0] + 0.4, LAB.y + 0.07, 0.05], md: [p[0] - 0.42, LAB.y + 0.07, 0.12] })];
  const t0 = k.guerre - 2.4, P: Array<[Array<[number, number]>, number, number]> = [[[[-3.5, 0.4], [-4.5, 2.4], [-6.4, 3.42], [-9.8, 3.42]], t0 - 1.0, 1.75], [[[-1.9, -0.3], [-3.2, 1.6], [-4.9, 3.1], [-9.6, 3.42]], t0 - 0.9, 1.55], [[[-3.6, -1.6], [-3.5, -0.4], [-3.1, 1.3]], t0 - 0.5, 1.5]];
  P.forEach(([pts, a, v], i) => {
    const j = trajet(pts, a, v, { ryFin: i === 2 ? 0.55 : undefined }), m = suit(j, T, 1.02, undefined, { amp: 0.55, g: i, haut: { bd: [0.05, 0.1, -0.12] } }), salut = i === 2 ? k01(T, k.guerre - 0.3, k.guerre + 0.1) : 0;
    A.push(acteur(`part${i}`, m.p, m.ry, 1.02, { ...m.pose, tete: i === 2 ? [mel(0, 0.35, salut), 0.05, 0] : m.pose.tete, bg: salut > 0 ? [mel(m.pose.bg[0], -2.35, salut), mel(m.pose.bg[1] ?? 0, 0.15, salut), mel(m.pose.bg[2] ?? 0, -1.75, salut)] : m.pose.bg }, PARTANTS[i], F("normal", "triste", "ferme"), { plus: (L, sq) => valise(L, sq.coudeD, i) }));
  });
  return J(A);
}
/** Petite valise tenue à bout de bras. */
function valise(L: Parameters<typeof bx>[0], c: M4, i: number): void { const M = tr(c, [0, -0.86, 0.02], [0, 0, 0]), q = ["#7A4C2C", "#5A3A32", "#8A6A44"][i]; bx(L, [0, 0, 0], [0.26, 0.5, 0.74], q, "cuir", undefined, M, undefined, false); for (const z of [-0.22, 0.22]) bx(L, [0, 0, z], [0.28, 0.52, 0.07], "#3A2418", "cuir", undefined, M, undefined, false); bx(L, [0, 0.31, 0], [0.07, 0.12, 0.26], "#3A2418", "cuir", undefined, M, undefined, false); }

// ------------------------------------------------------------------ Le train, le coffre, le chirurgien
export const CAISSE: V3 = [TRA.x[2], 1.3, -0.46];
function train(_d: Donnees, T: number): Jeu {
  const b = 0.02 * Math.sin(T * 11) + 0.012 * Math.sin(T * 17), A: ActeurM[] = [], h = TRA.h, z = TRA.z, X = TRA.x;
  A.push(assis(T, "marie", MAN, cil(F("normal", "plat", "pince", [0.05, 0]), T, 7), [X[2], 0, z], 0, h, { femme: true, ech: E, tete: [0.04 + 0.1 * Math.sin(T * 0.9), 0.04, b], torse: 0.05, mg: [CAISSE[0] + 0.5, CAISSE[1] + 0.12, CAISSE[2] + 0.12], md: [CAISSE[0] - 0.5, CAISSE[1] + 0.12, CAISSE[2] + 0.12], touche: ["v1", "v3"] }));
  A.push(assis(T, "v0", { ...GENS.savant, poil: "#D8D4CA", coupe: "court", tenue: "manteau", haut: "#4E4438", bas: "#3A322A", c2: "#C8BCA0", acc: ["chapeau"] }, F("ferme", "plat", "ferme", undefined, ["rides"]), [X[0], 0, z], 0.05, h, { tete: [0.25, 0.3 + 0.03 * Math.sin(T * 1.4), 0.12 + b], touche: ["v1"], plus: (L, sq) => barbe(L, sq as Parameters<typeof barbe>[1], "#D8D4CA", "longue") }));
  A.push(assis(T, "v1", { ...GENS.bronia, haut: "#7A4A52", bas: "#5E3A42", c3: "#3A2A2E", acc: ["echarpe"] }, F("normal", "inquiet", "ferme", [0.3, 0]), [X[1], 0, z], 0, h, { femme: true, tete: [0.42 + 0.06 * Math.sin(T), 0.12, b], mg: [X[1] + 0.3, 1.15, z + 0.62], md: [X[1] - 0.3, 1.15, z + 0.62], touche: ["marie"] }));
  A.push(assis(T, "v3", { ...GENS.savant, poil: "#5E4630", coupe: "degrade", tenue: "manteau", haut: "#7E93AC", bas: "#6E829A", c2: "#A8B8C8", c3: "#4A5A70", acc: [] }, F("normal", "plat", "ferme", [-0.1, 0]), [X[3], 0, z], -0.03, h, { tete: [-0.2 + 0.05 * Math.sin(T * 0.8), 0.05, b], mg: [X[3] + 0.3, 1.14, z + 0.6], md: [X[3] - 0.3, 1.14, z + 0.6], touche: ["marie"], plus: (L, sq) => barbe(L, sq as Parameters<typeof barbe>[1], "#5E4630", "moustache") }));
  A.push(assis(T, "v4", { ...GENS.maman, haut: "#4E5E72", bas: "#3E4E62", poil: "#8E8478", acc: ["lunettes"] }, F("normal", "doux", "doux", undefined, ["rides"]), [X[4], 0, z], -0.1, h, { femme: true, tete: [-0.3, 0.12, b], touche: ["v3"], mg: [X[4] + 0.26, 1.2, z + 0.6], md: [X[4] - 0.28, 1.2, z + 0.6] }));
  for (const [i, x] of [-4.45, 4.5].entries()) A.push(tient(T, `deb${i}`, { ...savant(i + 5).style, tenue: "manteau", haut: i ? "#6A5440" : "#3E4A5E", acc: ["casquette"] }, F("normal", "plat", "ferme"), [x, 0, 1.05], i ? -1.15 : 1.15, { ech: 1.0, figurant: true, tete: [i ? 0.35 : -0.35, 0.05, b], mg: i ? undefined : [x + 0.5, 3.3, 0.8], md: i ? [x - 0.5, 3.3, 0.8] : undefined, plus: poilu(i + 5) }));
  return J(A);
}
export const COF_M: V3 = [-1.15, 0, -4.7];
function coffre(d: Donnees, T: number): Jeu {
  const k = K(d), t = k01(T, k.banque, k.banque + 0.4);
  return J([tient(T, "marie", MAN, cil(t > 0.5 ? F("normal", "plat", "doux") : F("normal", "plat", "ferme"), T, 3), COF_M, 0.22, { femme: true, ech: E, tete: [0.05, 0.05, 0], mg: [COF_M[0] + 0.24, 1.3, COF_M[2] + 0.52], md: [COF_M[0] - 0.02, 1.28, COF_M[2] + 0.55] })]);
}
export const CHIR_P: V3 = [0.92, 0, -0.35];
export const tacheP = (): V3 => pt(ecranHop(), [0.355, 0.235, 0.09]);
function hopital(d: Donnees, T: number): Jeu {
  const k = K(d), S: Style = { ...GENS.savant, peau: "#EBC09A", poil: "#6A5236", coupe: "degrade", tenue: "blouse", haut: "#D4DAD8", bas: "#4A5058", c2: "#E8ECEA", c3: "#A8B0B0", acc: ["lunettes"] }, u = k01(T, k.voie - 0.35, k.voie + 0.05), q = tacheP(), ry = -0.42, par = dit(d, T, 5, 190, 192);
  const inf: Style = { ...GENS.bronia, poil: "#8A5A34", tenue: "tablier", haut: "#7E8EA2", bas: "#6A7A90", c2: "#D8DCD8", c3: "#D8DCD8", acc: ["bonnet"] };
  return J([
    tient(T, "chirurgien", S, F(u > 0.5 ? "grand" : "plisse", u > 0.5 ? "haut" : "colere", u > 0.6 ? "doux" : "pince", [-0.25, -0.05]), CHIR_P, ry, { ech: 1.02, tete: [-0.45, -0.02 - 0.04 * u, 0], torse: 0.06, ouv: par, md: m3l([CHIR_P[0] - 0.42, 1.5, 0.2], [q[0] + 0.3, q[1] - 0.04, q[2] + 0.13], u), mg: loc(CHIR_P, ry, [0.4, 1.36, 0.5]), plus: (L, sq) => barbe(L, sq as Parameters<typeof barbe>[1], "#6A5236", "moustache") }),
    tient(T, "infirmiere", inf, F("grand", u > 0.5 ? "haut" : "plat", u > 0.5 ? "o" : "ferme", [-0.2, 0]), [2.75, 0, -1.25], -0.5, { femme: true, ech: 0.97, tete: [-0.5, -0.02, 0], mg: [2.9, 1.36, -0.76], md: [2.55, 1.34, -0.84] }),
  ], {}, { point: u });
}

// ------------------------------------------------------------------ La cour, le départ, la route
const FEM: Style[] = [{ ...GENS.irene, poil: "#3A2A20", coupe: "chignon", haut: "#7E8C9E", bas: "#4E5A6A" }, { ...GENS.irene, poil: "#B8783A", coupe: "carre", haut: "#8A7A5E", bas: "#5E5240" }, { ...GENS.irene, poil: "#6A4A2E", coupe: "queue", haut: "#6E7E72", bas: "#4A564E", peau: "#EBC09A" }, { ...GENS.irene, poil: "#2A2420", coupe: "carre", haut: "#8E6A5A", bas: "#5E463C", peau: "#E2B08A" }];
export const femmeV = (i: number): Style => FEM[i % 4];
/** Écart des doigts : la main bouge, la radiographie aussi. */
export const doigts = (T: number): number => 0.5 + 0.5 * Math.sin(T * 4.2);
export const depliage = (d: Donnees, T: number, s: Seg): number => (s === "VOI-03" ? lisse((T - (K(d).alors - 0.02)) / Math.max(0.5, K(d).x - K(d).alors - 0.12)) : 1);
export const allumage = (d: Donnees, T: number, s: Seg): number => (s === "VOI-03" ? 0 : s === "VOI-04" ? (() => { const t = T - (K(d).x - 0.02); return t < 0 ? 0 : t < 0.07 ? 0.8 : t < 0.12 ? 0.25 : k01(t, 0.12, 0.26) * 0.75 + 0.25; })() : 0.9);
function cour(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), A: ActeurM[] = [];
  if (s === "VOL-01") {
    const p: V3 = [1.62, 0, 7.5], par = bavarde(T, k.forme - 0.1, k.femmes + 0.5, 1), rire = k01(T, k.hein - 0.15, k.hein + 0.2), bulbe: V3 = [p[0] + 0.55, 2.05 + 0.04 * Math.sin(T * 3), p[2] + 0.62];
    A.push(tient(T, "marie", { ...MARIE.route, acc: [] }, cil(rire > 0.5 ? F("normal", "haut", "sourire", [0.1, 0], ["joues"]) : F("normal", "doux", "doux", [0.15, 0]), T, 5), p, 0.42, { femme: true, ech: E, ouv: par, tete: [mel(-0.35, 0.2, k01(T, k.hein, k.forme)), 0.02, 0], mg: bulbe, md: [p[0] - 0.05, 1.5, p[2] + 0.72] }));
    ([[3.75, 7.25], [5.2, 6.7], [3.1, 5.35], [4.5, 5.0]] as const).forEach(([x, z], i) => { const q: V3 = [x, 0, z], note = i === 1; A.push(tient(T, `eleve${i}`, FEM[i], cil(F("grand", "haut", i % 2 ? "doux" : "o", [-0.15, 0], ["joues"]), T, i + 2), q, i < 2 ? -0.5 : -0.25, { femme: true, ech: 0.95 + 0.03 * (i % 3), g: i * 2, regard: bulbe, mg: note ? loc(q, -0.5, [0.24, 1.42, 0.56]) : i === 0 ? loc(q, -0.5, [0.18, 1.4, 0.5]) : undefined, md: note ? loc(q, -0.5, [-0.18, 1.46, 0.6]) : i === 0 ? loc(q, -0.5, [-0.1, 1.42, 0.5]) : undefined })); });
    return J(A, { bulbe: tr(null, [bulbe[0], bulbe[1] + 0.3, bulbe[2] + 0.02]) });
  }
  // VOI-03 et VOI-04 : Marie à côté de l'écran, sa main droite derrière
  const on = allumage(d, T, s), p: V3 = [1.98, 0, 5.62], f = s === "VOI-04" ? (T > k.voitures - 0.15 ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : F("grand", "haut", "doux", [-0.3, 0], ["joues"])) : F("normal", "colere", "pince", [-0.2, 0]);
  const tour = s === "VOI-04" ? k01(T, k.voitures - 0.35, k.voitures) : 0;
  A.push(tient(T, "marie", { ...MARIE.route, acc: [] }, cil(f, T, 1), p, -0.12, { femme: true, ech: E, tete: [mel(-0.5, -0.05, tour), 0.0, 0], md: s === "VOI-04" ? [EQ.ecran[0] + 0.98, 2.05, 5.66] : [p[0] - 0.62, 1.7, 6.1], mg: [p[0] + 0.5, 1.5, 6.05] }));
  A.push(tient(T, "aide0", FEM[0], F("grand", "haut", on > 0.5 ? "o" : "doux", [0.2, 0], ["joues"]), [-3.95, 0, 4.85], 0.35, { femme: true, ech: 0.97, tete: [0.42, 0, 0], md: [-4.15, 1.4, 5.35], mg: [EQ.boite[0] - 0.42, 1.36, 5.3] }));
  return J(A);
}
/** Avance d'une voiture du rang `k` au temps T. */
export const avance = (d: Donnees, T: number, k: number): number => { const t = Math.max(0, T - (K(d).vingt + 0.55 + 0.05 * k)); return t < 1 ? 1.7 * t * t : 1.7 + 3.4 * (t - 1); };
export const CHEF: V3 = [0, 0, 10.2];
export const phareA = (d: Donnees, T: number, i: number, k: number): number => k01(T, K(d).plus + 0.0 + 0.11 * Math.abs(i - 2) + 0.16 * k, K(d).plus + 0.07 + 0.11 * Math.abs(i - 2) + 0.16 * k);
function depart(d: Donnees, T: number, s: Seg): Jeu {
  const A: ActeurM[] = [], glisse = { glisse: true } as ActeurM["etat"], monter = (id: string, x: number, z: number, st: Style, f: Face, g: number, fig: boolean): void => { const p: V3 = [x + CAB.conducteur, CAB.y, z + CAB.z], a = assis(T, id, st, f, p, 0, CAB.assise, { femme: true, ech: 0.97, g, tete: [0.05 * Math.sin(T + g), 0.03, 0], mg: [p[0] + 0.33, 2.46, z + CAB.volant[2]], md: [p[0] - 0.33, 2.46, z + CAB.volant[2]], figurant: fig }); A.push({ ...a, etat: { ...a.etat, ...glisse } }); };
  monter("marie", CHEF[0], CHEF[2] + avance(d, T, -1), MARIE.route, cil(F("normal", "plat", "doux"), T, 2), 1, false);
  DEP.z.forEach((z, k) => DEP.x.forEach((x, i) => { if (k < 3) monter(`cond${k}${i}`, x, z + avance(d, T, k), femmeV(i + k), F("normal", "plat", "doux"), i + 5 * k, true); })); void s;
  return J(A);
}
export const cahot = (T: number): number => 0.035 * Math.sin(T * 9.3) + 0.022 * Math.sin(T * 15.7 + 1);
export const carteM = (T: number): M4 => tr(null, [CAB.passager + 0.02, 2.28 + cahot(T), CAB.z + 0.82], [-0.95, 0, 0.02]);
function route(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), b = cahot(T), y = CAB.y + b, vol = 0.1 * Math.sin(T * 1.9), pm: V3 = [CAB.conducteur, y, CAB.z - 0.05], pi: V3 = [CAB.passager, y, CAB.z - 0.05], V = CAB.volant, C = carteM(T);
  const t = s === "VOL-03" ? k01(T, k.irene - 0.1, k.irene + 0.25) : 0, w = s === "VOL-03" ? fen(T, k.fille - 0.1, k.fille + 0.2, k.aider, k.aider + 0.4) : 0;
  const etat = { glisse: true, touche: ["irene", "marie"] } as ActeurM["etat"], m = assis(T, "marie", MARIE.route, cil(s === "VOL-02" ? F("normal", T > k.combats - 0.2 ? "inquiet" : "colere", "pince", [T > k.combats - 0.2 ? -0.25 : 0, 0]) : F("normal", "doux", "doux", [-0.2 * w, 0]), T, 4), pm, 0, CAB.assise, { femme: true, ech: E, tete: [mel(0.03, s === "VOL-02" ? -0.24 * k01(T, k.combats - 0.3, k.combats) : -0.5 * w, 1), 0.03, 0.02 * Math.sin(T * 7)], mg: [V[0] + 0.33, V[1] + 0.05 + 0.12 * vol + b, V[2] - 0.03], md: [V[0] - 0.33, V[1] + 0.05 - 0.12 * vol + b, V[2] - 0.03] });
  const i = assis(T, "irene", GENS.irene, cil(s === "VOL-03" ? (t > 0.5 ? F("normal", "haut", "sourire", [0.1, 0], ["joues"]) : F("bas", "plat", "ferme")) : F("bas", "plat", "ferme"), T, 9), pi, 0, CAB.assise, { femme: true, ech: 0.96, ouv: s === "VOL-03" ? bavarde(T, k.irene + 0.35, k.aider + 0.2, 3) : 0, tete: [mel(0.02, 0.22, t), mel(0.3, 0.02, t), 0.02 * Math.sin(T * 7 + 1)], mg: pt(C, [mel(0.42, 0.18, t), mel(-0.12, 0.05, t), 0.05]), md: pt(C, [-0.44, -0.12, 0.03]) });
  return J([{ ...m, etat: { ...m.etat, ...etat } }, { ...i, etat: { ...i.etat, ...etat } }], { carte: C });
}

// ------------------------------------------------------------------ Un million
export const lampeF = (d: Donnees, T: number): number => k01(T, K(d).estime - 0.25, K(d).estime + 0.05);
export const LAMPE_F: V3 = [0.72, 1.36, -0.42];
function foyer(d: Donnees, T: number): Jeu {
  const k = K(d), l = lampeF(d, T), j = k01(T, k.estime + 0.1, k.estime + 0.5), h: V3 = [-0.12, 0.3, -1.35];
  return J([
    tient(T, "soldat", { ...GENS.savant, poil: "#5E4630", coupe: "court", tenue: "manteau", haut: "#7E93AC", bas: "#6E829A", c2: "#C8D4DE", c3: "#5A6A80", acc: [] }, cil(F("normal", j > 0.5 ? "haut" : "doux", j > 0.5 ? "sourire" : "doux", [0, 0], ["joues"]), T, 3), h, 0, { ech: 1.02, tete: [mel(0.25, 0.02, j), mel(0.2, 0, j), 0], mg: m3l([LAMPE_F[0] - 0.12, LAMPE_F[1] + 0.52, LAMPE_F[2] - 0.12], [0.35, 1.75, -0.85], j), md: [-0.66, 1.86, -0.98], touche: ["epouse", "enfant"], plus: (L, sq) => barbe(L, sq as Parameters<typeof barbe>[1], "#5E4630", "moustache") }),
    tient(T, "epouse", { ...GENS.bronia, poil: "#A8622E", haut: "#B8604A", bas: "#8A4636", c2: "#F2E6D0" }, cil(F("normal", "haut", "sourire", [-0.1, 0], ["joues"]), T, 5), [1.42, 0.3, -1.4], -0.2, { femme: true, ech: 0.96, tete: [mel(-0.45, 0.02, j), 0.02, -0.06], md: [0.82, 1.9, -1.0], mg: [1.62, 1.66, -0.88], touche: ["soldat"] }),
    tient(T, "enfant", { ...GENS.irene, poil: "#A8622E", coupe: "couettes", tenue: "chemise", haut: "#D8A84A", bas: "#A87A34", c2: "#F6F0E0", c3: "#B8483A" }, cil(F("joie", "haut", "rire", [0, 0], ["joues"]), T, 7), [-1.42, 1.0, -1.2], 0.12, { femme: true, ech: 0.64, tete: [mel(0.4, 0.05, j), -0.04, 0.05 * Math.sin(T * 3)], mg: [-0.98, 2.2, -0.9], md: [-1.72, 2.0, -0.78], touche: ["soldat"] }),
  ]);
}
function colline(d: Donnees, T: number): Jeu {
  const k = K(d), v = k01(T, k.sauve - 0.1, k.million + 0.3), m: V3 = [-0.78, 0, 0.35], i: V3 = [0.92, 0, 0.1];
  return J([
    tient(T, "marie", MARIE.route, cil(F(v > 0.6 ? "grand" : "normal", "doux", "doux", [0.05, 0.05], ["joues"]), T, 8), m, 0.12, { femme: true, ech: E, tete: [0.02, mel(0.08, -0.03, v), 0], mg: [m[0] + 0.2, 1.34, m[2] + 0.5], md: [m[0] - 0.08, 1.36, m[2] + 0.52] }),
    tient(T, "irene", GENS.irene, cil(F("grand", "haut", v > 0.5 ? "sourire" : "o", [-0.05, 0.05], ["joues"]), T, 11), i, -0.12, { femme: true, ech: 0.96, tete: [-0.08, mel(0.06, -0.05, v), 0.03], md: [i[0] - 0.22, 1.62, i[2] + 0.5], mg: [i[0] + 0.12, 1.66, i[2] + 0.5] }),
  ]);
}

const VIDE = J([]);
function calcul(d: Donnees, T: number): Jeu {
  const s = H.seg(d, Math.min(T, FIN(d) + 1)) as Seg;
  switch (s.slice(0, 3)) {
    case "ACA": return academie(d, T, s);
    case "SOL": case "EIN": return solvay(d, T, s);
    case "JOU": return s === "JOU-02" ? einstein(d, T) : bureau(d, T, s);
    case "NOB": return s === "NOB-01" ? bureau(d, T, s) : s === "NOB-06" ? galerie(d, T) : stockholm(d, T, s);
    case "GUE": return labo(d, T, s);
    case "BAN": return s === "BAN-01" ? train(d, T) : coffre(d, T);
    case "VOI": return s === "VOI-01" ? labo(d, T, s) : s === "VOI-02" ? hopital(d, T) : s === "VOI-05" || s === "VOI-06" ? depart(d, T, s) : cour(d, T, s);
    case "VOL": return s === "VOL-01" ? cour(d, T, s) : route(d, T, s);
    default: return s === "MIL-01" ? foyer(d, T) : s === "MIL-02" ? colline(d, T) : VIDE;
  }
}
let dernier: { d: Donnees; T: number; j: Jeu } | null = null;
/** Un seul calcul par image, partagé par la scène, les plans et le contrôle physique. */
export function jeu(d: Donnees, T: number): Jeu { if (dernier && dernier.d === d && dernier.T === T) return dernier.j; const j = calcul(d, T); dernier = { d, T, j }; return j; }
export const qui = (j: Jeu, id: string): ActeurM => j.acts.find((a) => a.id === id)!;
void femme; void point; void tourne; void HOP;
