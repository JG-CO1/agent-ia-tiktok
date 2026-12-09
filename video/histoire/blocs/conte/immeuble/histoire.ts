/**
 * « Règle n°6 » (immeuble) — personnages et événements calés sur les MOTS du minutage (scène 1 = indice 0).
 * Acteurs : « zero » (le narrateur, un enfant au « 0 » sur la poitrine), maman, papa, la voisine de l'étage 50 (elle soulève des voitures), le cousin de l'étage 80 (il vole),
 * un bébé et sa mère devant la balance du hall (scène 1), dix habitants du hall (f1 à f10).
 * Les mouvements verticaux (la voiture qui flotte, le cousin qui vole puis tombe) sont des FORMULES du temps (voitureV, cousinK) : les caméras et le décor lisent les mêmes.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode, duree } from "../../ville/foule";
import { alea, entre, lisse, mel } from "../../maths";
import { ASC_X, BALANCE_HALL, BY, DOCK, MIEN, TABLE, Y50, Y80 } from "./monde";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
export const LOIN: V3 = [0, 0, -420];
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance) : les téléportations se font exactement là. */
export const coupe = (t: number) => t - AVANCE - 0.004;

// ------------------------------------------------------------------ Tenues
export const E_ZERO = 0.7;
export const E_MAMAN = 1.0;
export const E_PAPA = 1.08;
export const E_VOISINE = 0.92;
export const E_COUSIN = 0.8;
export const T_ZERO: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#EDEAE0", bas: "#3C4A66", chaussures: "#2A211B", cheveux: "#4A3320" };
export const T_MAMAN: Tenue = { genre: "figurant", peau: "#EBC09C", haut: "#C9707A", bas: "#51485D", chaussures: "#4A3A32", cheveux: "#5A3A28", robe: "#C9707A", bas2: "#EBC09C", longs: "#5A3A28" };
export const T_PAPA: Tenue = { genre: "figurant", peau: "#E2B48C", haut: "#27406E", bas: "#2B2F3C", chaussures: "#1E1E22", cheveux: "#2A1D14", lunettes: "#2A2A30", echarpe: "#B8402C" };
export const T_VOISINE: Tenue = { genre: "figurant", peau: "#D4A074", haut: "#E8683A", bas: "#3A2E4A", chaussures: "#1E1E22", cheveux: "#2A1D14", bandeau: "#FFD84A", longs: "#2A1D14" };
export const T_COUSIN: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#3A8CE8", bas: "#2B3C66", chaussures: "#F4F4F4", cheveux: "#C98A3E" };
export const T_BEBE: Tenue = { genre: "figurant", peau: "#F6D0AE", haut: "#F4E2C0", bas: "#F4E2C0", chaussures: "#F4E2C0", cheveux: "#4A3320" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#7ADB9A", bas: "#4A3A2E", chaussures: "#2E241E", cheveux: "#8B5A36", robe: "#7ADB9A", bas2: "#F2C9A5", longs: "#8B5A36" };
const PEAUX = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE", "#A87A52"];
const HAUTS = ["#FF5A7A", "#4AC7E8", "#7ADB6A", "#FF9A3A", "#B58AF0", "#F0705A", "#34C8A0", "#E8E8F0", "#FF7AB8", "#6AA8FF", "#C8E04A", "#E0502C", "#FFD84A"];
const BAS = ["#3C4A66", "#4A3A2E", "#5E4A3A", "#3A3A46", "#6A5A48", "#2E6A5A", "#7A3A4A"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5", "#8A8A92"];
const vil = (i: number, o: Partial<Tenue> = {}): Tenue => {
  const f = i % 3 === 1;
  const haut = HAUTS[(i * 5) % HAUTS.length];
  return { genre: "figurant", peau: PEAUX[(i * 2) % PEAUX.length], haut, bas: BAS[(i + 2) % BAS.length], chaussures: "#2E241E", cheveux: CHEV[(i * 5) % CHEV.length], robe: f ? haut : undefined, bas2: f ? PEAUX[(i * 2) % PEAUX.length] : undefined, longs: f && i % 2 ? CHEV[(i * 5) % CHEV.length] : undefined, ...o };
};

// ------------------------------------------------------------------ Lieux nommés
export const SEAT_Z = TABLE[2] - 2.3;
export const SEAT_ZERO: V3 = [TABLE[0] - 1.9, 0, SEAT_Z];
export const SEAT_MAMAN: V3 = [TABLE[0] + 1.9, 0, SEAT_Z];
export const H_ASSISE = 1.45;
export const FRONT_ASC = (i: number): V3 => [ASC_X[i], 0, -14.6];
export const FRONT_MIEN: V3 = [MIEN.x, 0, -10.4];
/** Le plateau de gauche de la balance géante : debout au bord de l'empreinte. */
export const A_PLATEAU: V3 = [-12.9, BY + 1.4, -7.6];
export const M_PLATEAU: V3 = [-11.4, BY + 1.4, -6.4];
export const BASE_VOISINE: V3 = [-3, Y50, -5.4];
export const CENTRE_VOL: V3 = [0, Y80, -8];

// ------------------------------------------------------------------ Événements (instants des mots)
export function evenements(mot: Mot): Record<string, number> {
  const ev: Record<string, number> = {
    s1: mot(0, 0), s2: mot(1, 0), s3: mot(2, 0), s4: mot(3, 0), s5: mot(4, 0), s6: mot(5, 0), s7: mot(6, 0), s8: mot(7, 0), s9: mot(8, 0), s10: mot(9, 0),
    // scène 1 (indice 0)
    chaque: mot(0, 3), enfant: mot(0, 4), etage: mot(0, 7), naissance: mot(0, 10), selon: mot(0, 11), pouvoir: mot(0, 13), plus: mot(0, 14), fort: mot(0, 17), monte: mot(0, 20), haut: mot(0, 21), interdit: mot(0, 22), changer: mot(0, 24),
    // scène 2 (indice 1)
    voisine: mot(1, 1), cinquante: mot(1, 3), souleve: mot(1, 4), voitures: mot(1, 6), cousin: mot(1, 8), quatreV: mot(1, 10), vole: mot(1, 11), moi: mot(1, 12), balance: mot(1, 15), ecrit: mot(1, 19), zero: mot(1, 21),
    // scène 3 (indice 2)
    vis: mot(2, 1), rdc: mot(2, 3), maman2: mot(2, 5), ascenseurs: mot(2, 7), refusent: mot(2, 8), monter: mot(2, 11), tout: mot(2, 12), rit: mot(2, 14), zeroCri: mot(2, 17), papa: mot(2, 20), cet: mot(2, 23), enfant2: mot(2, 24), connais: mot(2, 29), seule: mot(2, 32), maman3: mot(2, 33), repete: mot(2, 34), tues: mot(2, 37), special: mot(2, 39),
    // scène 4 (indice 3)
    soir: mot(3, 0), tremble: mot(3, 3), murs: mot(3, 5), fissurent: mot(3, 7), pouvoirs: mot(3, 9), eteignent: mot(3, 10), voisine3: mot(3, 13), lache: mot(3, 14), voiture3: mot(3, 16), cousin3: mot(3, 18), tombe: mot(3, 19), ciel: mot(3, 21), ascenseurs3: mot(3, 23), arretent: mot(3, 24), sauf: mot(3, 25), mien: mot(3, 27),
    // scène 5 (indice 4)
    porte: mot(4, 1), souvre: mot(4, 2), bas: mot(4, 5), descends: mot(4, 7), seul: mot(4, 8), sousSol: mot(4, 11), interdit4: mot(4, 12), fond: mot(4, 14), balance4: mot(4, 16), geante: mot(4, 17), eteinte: mot(4, 18), plateau: mot(4, 21), empreinte: mot(4, 23), main4: mot(4, 25), celle: mot(4, 26), maman4: mot(4, 28),
    // scène 6 (indice 5)
    rejoint: mot(5, 2), essoufflee: mot(5, 3), naiss: mot(5, 7), balance5: mot(5, 9), lu: mot(5, 11), pouvoir5: mot(5, 14), trop: mot(5, 15), grand: mot(5, 16), gardes: mot(5, 20), toujours: mot(5, 23), alors: mot(5, 24), donne: mot(5, 26), mien5: mot(5, 28), tout5: mot(5, 29), jetais: mot(5, 30), etage5: mot(5, 31), cent: mot(5, 32),
    // scène 7 (indice 6)
    sourit: mot(6, 1), pouvoir6: mot(6, 5), rendre: mot(6, 8), zero6: mot(6, 9), rien: mot(6, 13), cest: mot(6, 14), donne6: mot(6, 19), pose: mot(6, 22), main6: mot(6, 24), balance6: mot(6, 27), elle6: mot(6, 28), allume: mot(6, 29),
    // scène 8 (indice 7)
    pouvoirs7: mot(7, 1), reviennent: mot(7, 2), etage7: mot(7, 3), apres: mot(7, 4), etage7b: mot(7, 5), immeuble7: mot(7, 6), redresse: mot(7, 8),
    // scène 9 (indice 8)
    maman8: mot(8, 0), videe: mot(8, 1), fragile: mot(8, 2), serre: mot(8, 4), bras: mot(8, 7), honte: mot(8, 13), toi8: mot(8, 15), protegeais: mot(8, 18), jamais: mot(8, 21), zero8: mot(8, 23), etais: mot(8, 25), etage8: mot(8, 27), cent8: mot(8, 28),
    // scène 10 (indice 9)
    abonne: mot(9, 0), oubliera: mot(9, 3), regle: mot(9, 4), sept: mot(9, 6), demain: mot(9, 7), et9: mot(9, 8), toi9: mot(9, 9), donnerais: mot(9, 11), proteger: mot(9, 13), saura: mot(9, 18), jamais9: mot(9, 19),
  };
  // instants dérivés
  ev.je4 = mot(4, 6);
  ev.quake0 = ev.tremble - 0.25;
  ev.noir = ev.pouvoirs + 0.0; // la panne commence : les étages s'éteignent du haut vers le bas
  ev.sombre = ev.noir + 1.5;
  ev.lacheV = ev.lache - 0.05;
  ev.tombeC = ev.tombe - 0.12;
  ev.fin = ev.s10 + 9.9;
  return ev;
}

// ------------------------------------------------------------------ États de l'immeuble en fonction du temps
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));
/** Intensité de la secousse (0 → 1) : monte avec « tout tremble », reste forte jusqu'à la descente, se calme dans le sous-sol, cesse avant la révélation. */
export function secousseNiv(T: number, ev: Record<string, number>): number {
  if (T < ev.quake0) return 0;
  const monte = sm(T, ev.quake0, ev.quake0 + 0.7);
  const baisse = 1 - 0.55 * sm(T, ev.sauf, ev.s5 + 0.6);
  const fin = 1 - sm(T, ev.s5 + 2.5, ev.s6 - 0.2);
  return monte * baisse * fin;
}
/** Lumière d'une tranche de 5 étages (0 = éteinte, 1 = allumée) : panne du haut vers le bas, retour du bas vers le haut (le chiffre est aussi utilisé pour les pouvoirs). */
export function lumTranche(c: number, T: number, ev: Record<string, number>): number {
  const tOff = ev.noir + ((20 - c) / 20) * 1.1;
  const tOn = ev.allume + 0.1 + 2.3 * ((c * 5) / 100);
  let l = 1;
  if (T > tOff - 0.4 && T < tOn) {
    const f = Math.sin(T * 38 + c) * 0.5 + 0.5;
    l = T < tOff ? 1 - 0.7 * f * sm(T, tOff - 0.4, tOff) : 0.04;
  }
  if (T >= tOn) l = 0.04 + 0.96 * sm(T, tOn, tOn + 0.35);
  return Math.min(1, Math.max(0, l));
}
/** Retour des pouvoirs à l'étage n (instant). */
export const tRetour = (n: number, ev: Record<string, number>) => ev.allume + 0.1 + 2.3 * (n / 100);

// ------------------------------------------------------------------ Les portes des ascenseurs : instants d'ouverture et de fermeture
export type PorteT = { o0: number; o1: number; f0: number; f1: number };
export function portes(ev: Record<string, number>): PorteT[] {
  return [
    { o0: ev.monter + 0.05, o1: ev.monter + 0.4, f0: ev.tout + 0.2, f1: ev.tout + 0.55 },
    { o0: ev.ascenseurs + 0.2, o1: ev.ascenseurs + 0.6, f0: ev.refusent + 0.25, f1: ev.refusent + 0.55 },
    { o0: ev.papa - 0.5, o1: ev.papa - 0.1, f0: ev.connais + 1.3, f1: ev.connais + 1.7 },
    { o0: 9999, o1: 9999, f0: 9999, f1: 9999 },
  ];
}
/** Ouverture (0 → 1) de la porte i à l'instant T ; après la panne, les portes restent comme elles sont. */
export function ouvAsc(i: number, T: number, ev: Record<string, number>): number {
  const p = portes(ev)[i];
  let o = sm(T, p.o0, p.o1) * (1 - sm(T, p.f0, p.f1));
  // la panne : l'ascenseur 4 reste coincé entrouvert, l'ascenseur 2 aussi
  if (T >= ev.arretent - 0.2 && T < ev.allume) {
    const k = sm(T, ev.arretent - 0.2, ev.arretent + 0.1);
    const coince = i === 3 ? 0.32 : i === 1 ? 0.18 : 0;
    o = o * (1 - k) + coince * k;
  }
  return o;
}
/** « Le mien » : la porte s'ouvre vers le bas (0 → 1) ; pendant la dernière scène, elle revient s'ouvrir pour maman et le narrateur. */
export function ouvMien(T: number, ev: Record<string, number>): number {
  const a = sm(T, ev.porte + 0.1, ev.bas + 0.15) * (1 - sm(T, ev.seul + 0.05, ev.seul + 0.7));
  const b = sm(T, ev.s8 - 0.55, ev.s8 + 0.25) * (1 - sm(T, ev.maman8 + 4.0, ev.maman8 + 4.8));
  return Math.max(a, b);
}
/** L'ascenseur du quai (sous-sol) : le battant vitré s'abaisse quand la cabine arrive. */
export const ouvQuai = (T: number, ev: Record<string, number>) => sm(T, ev.sousSol - 0.25, ev.sousSol + 0.5);

// ------------------------------------------------------------------ La voiture de la voisine et le cousin qui vole
export type CarV = { p: V3; rz: number; rx: number; ry: number; niv: number; chute: boolean; sol: boolean };
/** La voiture rouge : au sol, puis elle s'élève au-dessus de la voisine, flotte, tombe quand le pouvoir s'éteint, remonte quand il revient. */
export function voitureV(T: number, ev: Record<string, number>): CarV {
  const x = -3;
  const zSol = -10.2;
  const zHaut = -6.6;
  const hHaut = 4.9;
  const lev = (t0: number, t1: number) => lisse(entre(T, t0, t1));
  const t0 = ev.souleve - 0.08;
  const kMont = lev(t0, t0 + 1.1);
  const tR = tRetour(50, ev) - 0.1;
  const kRetour = lev(tR, tR + 1.0);
  const bal = Math.sin(T * 2.3) * 0.05;
  if (T < ev.lacheV) {
    const k = kMont;
    return { p: [x, Y50 + k * (hHaut + 0.2 * Math.sin(T * 2.2)), mel(zSol, zHaut, k)], rz: bal * k + 0.09 * k, rx: 0.03 * k * Math.sin(T * 1.7), ry: 0.4 * k * Math.sin(T * 0.9), niv: k, chute: false, sol: false };
  }
  const dt = T - ev.lacheV;
  if (T < tR) {
    const g = 34;
    const h0 = hHaut;
    const tImp = Math.sqrt((2 * h0) / g);
    if (dt < tImp) return { p: [x, Y50 + h0 - 0.5 * g * dt * dt, zHaut + 0.2 * dt], rz: 0.09 + dt * 0.5, rx: 0.1 * dt, ry: 0.4 + dt * 0.4, niv: 0, chute: true, sol: false };
    const u = dt - tImp;
    const reb = Math.abs(Math.sin(u * 7.5)) * 0.9 * Math.exp(-u * 4.2);
    const calm = 1 - lisse(entre(u, 0, 0.9));
    return { p: [x, Y50 + reb, zHaut + 0.2 * tImp + 0.9 * lisse(entre(u, 0, 0.5))], rz: 0.09 + tImp * 0.5 + 0.12 * calm * Math.sin(u * 14), rx: 0.1 * tImp * calm, ry: 0.4 + tImp * 0.4, niv: 0, chute: false, sol: true };
  }
  const k = kRetour;
  const zS = zHaut + 0.2 * Math.sqrt((2 * hHaut) / 34) + 0.9;
  return { p: [x, Y50 + k * (hHaut + 0.2 * Math.sin(T * 2.2)), mel(zS, zHaut, k)], rz: bal * k + 0.09, rx: 0, ry: 0.4 * k * Math.sin(T * 0.9) + (1 - k) * (0.4 + Math.sqrt((2 * hHaut) / 34) * 0.4), niv: k, chute: false, sol: false };
}

export type CousinK = { p: V3; rx: number; ry: number; mode: "vol" | "chute" | "sol" | "leve" };
const W_VOL = 0.75;
const PH0 = -0.45;
/** Instant du décollage du cousin (il s'élance sur « quatre-vingts ») et de son retour en vol. */
export const tDecolle = (ev: Record<string, number>) => ev.vole - 0.75;
function phaseVol(T: number, tv0: number): { ph: number; rate: number } {
  const u = T - tv0;
  if (u <= 0) return { ph: PH0, rate: 0 };
  const g = u < 0.9 ? (u * u) / 1.8 : u - 0.45;
  return { ph: PH0 + W_VOL * g, rate: W_VOL * (u < 0.9 ? u / 0.9 : 1) };
}
/** Le chemin de vol du cousin : une grande boucle dans la salle des cerceaux, centre du corps et vitesse à l'instant T. */
export function voleChemin(T: number, tv0: number): { c: V3; d: V3 } {
  const { ph, rate } = phaseVol(T, tv0);
  const c: V3 = [23 * Math.cos(ph), Y80 + 7.2 + 2.3 * Math.sin(2 * ph + 0.5), -8 + 6.5 * Math.sin(ph)];
  const d: V3 = [-23 * Math.sin(ph) * rate, 2.3 * 2 * Math.cos(2 * ph + 0.5) * rate, 6.5 * Math.cos(ph) * rate];
  return { c, d };
}
/** Les trois cerceaux d'envol (sur la boucle) : centre et lacet (axe = direction du vol à cet endroit). */
export function cerceaux(): Array<{ p: V3; ry: number }> {
  return [0.35, 0.35 + (2 * PI) / 3, 0.35 + (4 * PI) / 3].map((ph0) => {
    const c: V3 = [23 * Math.cos(ph0), Y80 + 7.2 + 2.3 * Math.sin(2 * ph0 + 0.5), -8 + 6.5 * Math.sin(ph0)];
    return { p: c, ry: Math.atan2(-23 * Math.sin(ph0), 6.5 * Math.cos(ph0)) };
  });
}
const RX_VOL = 1.28;
/** Pose du cousin (pieds) à partir du centre du corps et du cap. */
function piedsDepuisCentre(c: V3, ry: number, rx: number, e: number): V3 {
  const h = 1.45 * e;
  const ly = Math.cos(rx) * h;
  const lz = Math.sin(rx) * h;
  return [c[0] - lz * Math.sin(ry), c[1] - ly, c[2] - lz * Math.cos(ry)];
}
export function cousinK(T: number, ev: Record<string, number>): CousinK {
  const e = E_COUSIN;
  const tv0 = tDecolle(ev);
  const vol = (t: number) => {
    const { c, d } = voleChemin(t, tv0);
    const mv = Math.hypot(d[0], d[2]);
    const ry = mv > 0.5 ? Math.atan2(d[0], d[2]) : 0.35;
    const rx = RX_VOL - 0.25 * Math.max(-1, Math.min(1, d[1] / 3));
    const sol: V3 = [c[0], Y80, c[2]];
    const k = lisse(entre(t, tv0 + 0.1, tv0 + 0.9));
    const air = piedsDepuisCentre(c, ry, rx, e);
    return { p: [mel(sol[0], air[0], k), mel(sol[1], air[1], k), mel(sol[2], air[2], k)] as V3, rx: mel(0.05, rx, k), ry };
  };
  const tombe = ev.tombeC;
  const tR = tRetour(80, ev);
  if (T < tombe) {
    const v = vol(T);
    return { p: v.p, rx: v.rx, ry: v.ry, mode: "vol" };
  }
  const v0 = vol(tombe);
  const dt = T - tombe;
  const g = 26;
  const hAir = Math.max(1.2, v0.p[1] + 1.45 * e * Math.cos(v0.rx) - Y80);
  const tImp = Math.sqrt((2 * hAir) / g);
  const dirx = Math.sin(v0.ry) * 3.2;
  const dirz = Math.cos(v0.ry) * 3.2;
  const tt = Math.min(dt, tImp);
  const px = v0.p[0] + dirx * tt;
  const pz = Math.max(-16, Math.min(3, v0.p[2] + dirz * tt));
  const sol: V3 = [px, Y80 + 0.22, pz];
  if (T < tombe + tImp) {
    const k = dt / tImp;
    return { p: [px, v0.p[1] + 1.45 * e * 0.3 - 0.5 * g * dt * dt, pz], rx: mel(v0.rx, -1.5, lisse(k)), ry: v0.ry + 2.2 * lisse(k), mode: "chute" };
  }
  if (T < tR) return { p: sol, rx: -1.5, ry: v0.ry + 2.2, mode: "sol" };
  // le pouvoir revient : il se relève et reprend son vol (il redécolle de là où il est)
  const k = lisse(entre(T, tR, tR + 1.3));
  const v = vol(T);
  return { p: [mel(sol[0], v.p[0], k), mel(sol[1], v.p[1], k), mel(sol[2], v.p[2], k)], rx: mel(-1.5, v.rx, k), ry: v0.ry + 2.2 + angD(v0.ry + 2.2, v.ry) * k, mode: "leve" };
}
const angD = (a: number, b: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

// ------------------------------------------------------------------ Habitants
const W = (t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}): Etape => ({ t, p, mode, ...o });
const pos = (x: number, z: number, y = 0): V3 => [x, y, z];
const stabilise = (e: Etape[]) => e.forEach((x, i) => { if (i > 0 && x.t <= e[i - 1].t) x.t = e[i - 1].t + 0.01; });
/** Marche de `de` à `vers`, qui finit à `tFin` (départ calculé à la vitesse `v`). */
function va(e: Etape[], de: V3, vers: V3, tFin: number, v = 3.0, ry?: number, mode: Mode = "debout") {
  const d = duree(de, vers, v);
  e.push(W(tFin - d, de, "marche"), W(tFin, vers, mode, ry !== undefined ? { ry } : {}));
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const H: Habitant[] = [];
  const ajoute = (h: Habitant) => {
    stabilise(h.etapes);
    H.push(h);
  };
  const FIN = ev.fin + 5;
  const stay = (e: Etape[], t: number) => {
    const l = e[e.length - 1];
    if (t > l.t) e.push(W(t, l.p, l.mode, l.ry !== undefined ? { ry: l.ry, h: l.h } : {}));
  };
  /** Téléportation à l'instant t (au plan qui démarre à t + 0,06) : on tient la dernière position jusqu'à t - 0,004. */
  const jump = (e: Etape[], t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}) => {
    stay(e, t - 0.004);
    e.push(W(t - 0.002, p, mode, o));
  };
  const BX = BALANCE_HALL.x;
  const cs2 = coupe(ev.s2);
  const cs3 = coupe(ev.s3);
  const casc = coupe(ev.ascenseurs);
  const ctout = coupe(ev.tout);
  const c4 = coupe(ev.s4);
  const c6 = coupe(ev.s6);
  const c8 = coupe(ev.s8);
  const c9 = coupe(ev.maman8);
  const c5b = coupe(ev.je4);
  const cmoi = coupe(ev.moi);

  // ---- le narrateur
  {
    const e: Etape[] = [W(0, LOIN)];
    jump(e, cmoi, pos(BX - 3.6, -1.8), "debout", { ry: 0.55 });
    jump(e, cs3, SEAT_ZERO, "assis", { ry: 0.38, h: H_ASSISE + 0.85 });
    // les ascenseurs : il s'approche du deuxième, qui lui claque la porte au nez
    jump(e, casc, pos(-5.4, -11.6), "debout", { ry: PI });
    e.push(W(casc + 0.77, pos(-4.2, -13.6), "debout", { ry: PI }));
    stay(e, ev.tout - 0.05);
    // la foule rit : il revient vers le hall et reste planté, face à nous
    va(e, pos(-4.2, -13.6), pos(-3.0, -8.4), ev.zeroCri + 0.5, 3.0, 0.45);
    e.push(W(ev.cet - 0.1, pos(-3.0, -8.4), "debout", { ry: 0.45 }), W(ev.cet + 0.6, pos(-2.2, -8.2), "debout", { ry: 0.6 }));
    stay(e, ev.connais + 0.3);
    va(e, pos(-2.2, -8.2), pos(-3.8, -7.2), ev.seule + 0.15, 2.4, -0.7);
    // la secousse : maman le serre contre elle
    jump(e, c4, pos(-13.6, -8.2), "debout", { ry: 0.25 });
    stay(e, ev.eteignent + 0.4);
    va(e, pos(-13.6, -8.2), FRONT_MIEN, ev.sauf + 0.1, 2.0, PI);
    // « sa porte s'ouvre vers le bas » : il attend sur le côté, puis monte sur la rampe
    e.push(W(ev.souvre + 0.5, pos(-16.3, -11.8), "marche"), W(ev.souvre + 0.9, pos(-16.3, -11.8), "debout", { ry: -PI / 2 }));
    e.push(W(ev.je4 - 0.6, pos(-16.3, -11.8), "debout", { ry: -PI / 2 }), W(ev.je4 - 0.1, pos(-18.2, -13.4), "marche"));
    // cabine du quai (sous-sol) : le battant de verre s'abaisse, il sort en courant vers la balance
    jump(e, c5b, pos(DOCK.x, 12.4, BY + 0.4), "debout", { ry: PI });
    stay(e, ev.sousSol + 0.5);
    va(e, pos(DOCK.x, 12.4, BY + 0.4), pos(0, 7.2, BY + 0.55), ev.sousSol + 1.0, 3.0, PI);
    e.push(W(ev.sousSol + 1.9, pos(0, 1.0, BY), "marche"));
    va(e, pos(0, 1.0, BY), A_PLATEAU, ev.empreinte + 0.15, 5.2, -2.42);
    e.push(W(ev.s8 - 0.5, A_PLATEAU, "debout", { ry: -2.42 }));
    // les pouvoirs sont revenus : sortie de « le mien », étreinte, main dans la main
    jump(e, c8, pos(MIEN.x + 0.4, -19.4), "debout", { ry: 0 });
    stay(e, c9 - 0.5);
    va(e, pos(MIEN.x + 0.4, -19.4), pos(-17.4, -8.2), ev.serre - 0.1, 2.2, -1.0);
    e.push(W(ev.et9 - 1.0, pos(-17.4, -8.2), "debout", { ry: -1.0 }));
    va(e, pos(-17.4, -8.2), pos(-15.2, -4.2), ev.et9 + 0.6, 2.4, 0.15);
    e.push(W(FIN, pos(-15.2, -4.2), "debout", { ry: 0.15 }));
    ajoute({ id: "zero", tenue: T_ZERO, etapes: e, graine: 1, echelle: E_ZERO });
  }

  // ---- maman
  {
    const e: Etape[] = [W(0, LOIN)];
    // souvenir : le jour de sa naissance, devant la balance du hall
    jump(e, coupe(ev.balance), pos(BX - 3.3, -3.2), "debout", { ry: 2.0 });
    jump(e, cs3, SEAT_MAMAN, "assis", { ry: -0.38, h: H_ASSISE });
    stay(e, casc - 0.004);
    e.push(W(casc - 0.002, LOIN));
    // elle accourt vers lui et s'agenouille
    e.push(W(ev.papa - 0.3, LOIN));
    jump(e, ev.papa - 0.28, pos(-9.8, -3.6), "marche");
    va(e, pos(-9.8, -3.6), pos(-5.2, -7.0), ev.seule + 0.1, 2.6, 0.7);
    jump(e, c4, pos(-13.6, -9.4), "debout", { ry: 0.25 });
    stay(e, ev.eteignent + 1.2);
    e.push(W(ev.eteignent + 1.25, LOIN));
    // sous-sol : elle arrive en courant
    jump(e, c6, pos(-6.0, -2.0, BY), "course");
    e.push(W(ev.s6 + 1.65, M_PLATEAU, "debout", { ry: -2.24 }));
    e.push(W(ev.s8 - 0.5, M_PLATEAU, "debout", { ry: -2.24 }));
    // la sortie de « le mien » (elle s'appuie sur lui), étreinte, main dans la main
    jump(e, c8, pos(MIEN.x - 0.7, -19.4), "debout", { ry: 0 });
    stay(e, c9 - 0.5);
    va(e, pos(MIEN.x - 0.7, -19.4), pos(-18.9, -8.2), ev.serre - 0.1, 1.9, 1.0);
    e.push(W(ev.et9 - 1.0, pos(-18.9, -8.2), "debout", { ry: 1.0 }));
    va(e, pos(-18.9, -8.2), pos(-17.1, -4.2), ev.et9 + 0.6, 2.4, -0.15);
    e.push(W(FIN, pos(-17.1, -4.2), "debout", { ry: -0.15 }));
    ajoute({ id: "maman", tenue: T_MAMAN, etapes: e, graine: 2, echelle: E_MAMAN });
  }

  // ---- papa : sort de l'ascenseur 3, traverse le hall sans regarder personne
  {
    const e: Etape[] = [W(0, LOIN), W(ev.papa - 0.7, LOIN), W(ev.papa - 0.68, pos(ASC_X[2], -18.8), "marche", { ry: 0 })];
    e.push(W(ev.papa + 0.3, pos(ASC_X[2], -12.0), "marche"), W(ev.cet + 0.2, pos(-0.2, -8.6), "debout", { ry: 0.3 }));
    e.push(W(ev.connais + 0.3, pos(-0.2, -8.6), "debout", { ry: 0.3 }), W(ev.connais + 2.0, pos(8.0, -5.6), "marche"));
    e.push(W(ev.connais + 2.4, LOIN));
    ajoute({ id: "papa", tenue: T_PAPA, etapes: e, graine: 3, echelle: E_PAPA });
  }

  // ---- la voisine (étage 50)
  {
    const e: Etape[] = [W(0, LOIN)];
    jump(e, cs2, pos(-6.0, -5.4, Y50), "debout", { ry: 0.3 });
    va(e, pos(-6.0, -5.4, Y50), BASE_VOISINE, ev.souleve - 0.2, 3.0, 0);
    e.push(W(ev.lacheV, BASE_VOISINE, "debout", { ry: 0 }), W(ev.lacheV + 0.55, pos(BASE_VOISINE[0] - 0.4, -3.9, Y50), "debout", { ry: 0 }));
    e.push(W(tRetour(50, ev) - 0.2, pos(BASE_VOISINE[0] - 0.4, -3.9, Y50), "debout", { ry: 0 }), W(tRetour(50, ev) + 0.4, BASE_VOISINE, "debout", { ry: 0 }));
    e.push(W(FIN, BASE_VOISINE, "debout", { ry: 0 }));
    ajoute({ id: "voisine", tenue: T_VOISINE, etapes: e, graine: 4, echelle: E_VOISINE });
  }

  // ---- le cousin (étage 80) : sa position est une formule (cousinK) ; ici juste l'existence
  ajoute({ id: "cousin", tenue: T_COUSIN, etapes: [W(0, LOIN), W(ev.cousin - 0.3, LOIN), W(ev.cousin - 0.28, pos(0, -8, Y80), "debout"), W(FIN, pos(0, -8, Y80), "debout")], graine: 5, echelle: E_COUSIN });

  // ---- le bébé sur la balance du hall et sa mère (scène 1), puis le bébé du souvenir (scène 2)
  {
    const { x, z } = BALANCE_HALL;
    const tb = ev.naissance - 0.25;
    const tb2 = coupe(ev.balance);
    const sur = pos(x + 0.45, z);
    const lit = (t: number): Etape => W(t, sur, "allonge", { ry: PI / 2, h: 3.9 });
    ajoute({ id: "bebe", tenue: T_BEBE, graine: 6, echelle: 0.4, etapes: [W(0, LOIN), W(tb, LOIN), lit(tb + 0.01), lit(ev.pouvoir + 2.0), W(ev.pouvoir + 2.02, LOIN), W(tb2 - 0.01, LOIN), lit(tb2), lit(ev.s3 - 0.2), W(ev.s3 - 0.18, LOIN)] });
    ajoute({ id: "mere0", tenue: T_MERE, graine: 7, echelle: 1.0, etapes: [W(0, LOIN), W(tb - 0.4, LOIN), W(tb - 0.39, pos(x - 5.0, -1.6), "marche", { ry: 2.0 }), W(tb + 0.3, pos(x - 3.3, -3.2), "debout", { ry: 2.0 }), W(ev.pouvoir + 2.0, pos(x - 3.3, -3.2), "debout", { ry: 2.0 }), W(ev.pouvoir + 2.02, LOIN)] });
  }

  // ---- dix habitants du hall (f1 à f10)
  const EX = [0.98, 1.02, 0.8, 1.0, 1.04, 0.96, 1.0, 0.7, 0.62, 1.05];
  const TX: Tenue[] = [vil(0), vil(1, { bandeau: "#FF5A7A" }), vil(2, { casquette: "#4AC7E8" }), vil(3), vil(4, { tablier: "#FFFFFF" }), vil(5, { casquette: "#E0502C" }), vil(6, { lunettes: "#2A2A30" }), vil(7), vil(8), vil(9, { bandeau: "#7ADB6A" })];
  const push = (i: number, e: Etape[]) => ajoute({ id: `f${i + 1}`, tenue: TX[i], etapes: e, graine: 20 + i, echelle: EX[i] });
  // la foule autour du narrateur (scène 3) : [x, z, lacet], face à nous
  const FOULE: Array<[number, number, number]> = [
    [-12.6, -10.2, 0.5], [0.6, -10.0, -0.5], [-10.2, -11.8, 0.3], [-3.4, -11.0, -0.15], [-1.0, -11.8, -0.35], [-8.0, -10.4, 0.15], [-14.8, -12.2, 0.6], [-6.6, -8.2, 0.0], [-0.4, -7.4, -0.4], [-5.6, -12.8, 0.0],
  ];
  // la secousse : où chacun se cache
  const CACHE: Array<[number, number]> = [[-27, -4], [10, -7], [-2, -2], [18, -9], [-20, -3], [6, -2], [22, -4], [-8, -3], [14, -3], [-14, -2]];
  // le hall à la fin : les habitants regardent (scènes 9-10)
  const FIN_HALL: Array<[number, number, number]> = [
    [-26.0, -12.0, 0.5], [-5.0, -9.0, -0.5], [-24.0, -5.0, 0.7], [-11.0, -10.5, 0.1], [-8.0, -6.5, -0.2], [-2.0, -5.0, -0.5], [-27.5, -8.0, 0.9], [-12.4, -5.0, 0.3], [-9.4, -9.2, 0.0], [-6.4, -12.0, -0.1],
  ];
  const ambiant: Array<[number, number, number, V3]> = [
    [13.0, -0.8, 1.0, [13.0, 0, -0.8]], [15.8, -0.2, 1.0, [15.8, 0, -0.2]], [18.6, 0.4, 1.0, [18.6, 0, 0.4]],
  ];
  for (let i = 0; i < 10; i++) {
    const e: Etape[] = [];
    const [fx, fz, fr] = FOULE[i];
    const [cx, cz] = CACHE[i];
    const [hx, hz, hr] = FIN_HALL[i];
    // scènes 1-2 : vie du hall
    if (i < 3) {
      const [, , r, p] = ambiant[i];
      e.push(W(0, p, "debout", { ry: r }));
    } else if (i === 3) e.push(W(0, pos(8.0, -9.0), "debout", { ry: 0.9 }));
    else if (i === 4) e.push(W(0, pos(10.4, -9.2), "debout", { ry: -0.9 }));
    else if (i === 5) e.push(W(0, pos(-2.0, -12.0), "debout", { ry: 0.3 }));
    else if (i === 6) {
      e.push(W(0, pos(-21.3, -8.2), "marche"));
      va(e, pos(-21.3, -8.2), pos(8.0, -3.6), 8.8, 3.3);
      e.push(W(ev.s2 + 0.1, pos(8.0, -3.6), "debout", { ry: 1.0 }));
    } else if (i === 7) {
      e.push(W(0, pos(30.5, 1.2), "marche"), W(5.6, pos(12.0, -4.0), "debout", { ry: -1.0 }));
    } else if (i === 8) e.push(W(0, pos(-2.0, -14.0), "debout", { ry: PI }));
    else e.push(W(0, pos(14.2, -14.0), "debout", { ry: PI }));
    // scène 3 : ascenseurs (f5, f6 montent dans le premier ; f10 est dans le deuxième), puis la foule
    if (i === 4 || i === 5) {
      jump(e, casc, pos(ASC_X[0] + (i === 4 ? -0.9 : 0.9), -20.2 + (i === 4 ? -0.2 : 0.8)), "debout", { ry: 0 });
      stay(e, ev.tout + 0.6);
      e.push(W(ev.tout + 0.62, LOIN));
      jump(e, ev.tout + 0.8, pos(fx, fz), "debout", { ry: fr });
    } else if (i === 9) {
      jump(e, casc, pos(ASC_X[1], -20.0), "debout", { ry: 0 });
      stay(e, ev.refusent + 0.9);
      e.push(W(ev.refusent + 0.92, LOIN));
      jump(e, ctout, pos(fx, fz), "debout", { ry: fr });
    } else stay(e, ctout - 0.004);
    if (i !== 9 && i !== 4 && i !== 5) jump(e, ctout, pos(fx, fz), "debout", { ry: fr });
    stay(e, c4 - 0.004);
    // secousse : ils s'écartent, se jettent à terre dans le noir, puis disparaissent
    jump(e, c4, pos(cx, cz), "debout", { ry: 0.3 });
    e.push(W(ev.eteignent + 0.4 + (i % 3) * 0.2, pos(cx, cz), "cache"));
    stay(e, ev.arretent + 0.2);
    e.push(W(ev.arretent + 0.22, LOIN));
    // la scène 9 : les voisins regardent, silencieux
    jump(e, c9 + 0.2, pos(hx, hz), "debout", { ry: hr });
    stay(e, FIN);
    push(i, e);
  }
  return H;
}
void [alea, mel];
