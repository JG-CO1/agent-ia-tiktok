/**
 * « Règle n°18 : la chaise vide » (chaise) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : lu par les plans, le dessin
 * et les sons. Tout est calé sur les MOTS (`npx tsx scripts/mots.ts regle-chaise`) : `t(d, s, k)` = début réel du mot k de la scène s
 * (minutage + 0,13 s, cf. `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan qui démarre sur ce mot. Seules les durées internes
 * d'une action (une chaise qui bascule, un éclat qui vole) sont en secondes.
 *
 * LA RÈGLE VISIBLE : à chaque table, une chaise BLEUE vide ; dès que quelqu'un s'y assoit, son prénom S'ÉCRIT TOUT SEUL, en doré, sur la
 * boîte aux lettres. Chez Basile, deux chaises MARRON ; celle de Sacha porte une étoile gravée… et du bleu sous sa peinture (S6).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { BAS, BLEUE_L, CB, CHAISE_NUIT, CHAISE_PLACE, CHAISE_SOL, C3, COUR, CS, FACT, FAC_N, FAUTEUIL, H_ASSISE, MAISONS, PEINTES, SIEGES_L, SOL_B, SOL_S, TB, VOY, solY, type Siege, type V3 } from "./monde";
import { H, PI, acclame, aGenoux, alea, bras, debout, k01, lacet, lisse, marche, mel, mixP, parTerre, pointe, pt, squelette, surChaise, tete, tr, vers, type M4, type Pose } from "./poses";

export type DonneesC = DonneesConte & { mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>> };
export const N = (c: { data: unknown }) => c.data as DonneesC;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesC {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesC["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesC, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesC, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesC, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}

// ------------------------------------------------------------------ Instants clés
export function ev(d: DonneesC) {
  const choc = t(d, 5, 10);
  return {
    // 1 la règle
    gardeP: cut(d, 0, 6), siP: cut(d, 0, 14), assoit1: t(d, 0, 17) - 0.2, devientP: cut(d, 0, 18), joie1: t(d, 0, 19) - 0.05, pourP: cut(d, 0, 23), nom1: t(d, 0, 23) - 0.12,
    // 2 le lacet, les dix Noëls
    s2: cut(d, 1, 0), boulP: cut(d, 1, 6), assise2: t(d, 1, 9) + 0.1, justeP: cut(d, 1, 13), noelP: cut(d, 1, 18), dixP: cut(d, 1, 22),
    // 3 on la peint en bleu
    s3: cut(d, 2, 0), pourP3: cut(d, 2, 7), saute3: t(d, 2, 9) + 0.05, ilYP: cut(d, 2, 12), saufP: cut(d, 2, 20),
    // 4 la cuisine-atelier
    s4: cut(d, 3, 0), ilP: cut(d, 3, 7), tableP: cut(d, 3, 14), sienneP: cut(d, 3, 19), mienne: t(d, 3, 21), elleP: cut(d, 3, 24), q0: t(d, 3, 24), q1: f(d, 3, 29), priseP: cut(d, 3, 31), r0: t(d, 3, 31), r1: f(d, 3, 33),
    // 5 l'école, la dispute
    s5: cut(d, 4, 0), croireP: cut(d, 4, 10), hierP: cut(d, 4, 15), crie: t(d, 4, 18), memeP: cut(d, 4, 19), crie0: t(d, 4, 20), crie1: f(d, 4, 26),
    // 6 la chute, l'éclat, le bleu
    s6: cut(d, 5, 0), leve: t(d, 5, 3) - 0.28, chaiseP: cut(d, 5, 7), bascule: t(d, 5, 5) - 0.1, choc, eclatP: cut(d, 5, 11), pose6: choc + 1.75, dessousP: cut(d, 5, 17), bleuP: cut(d, 5, 19), bleu: t(d, 5, 20),
    // 7 bleue
    s7: cut(d, 6, 0), assisP: cut(d, 6, 6), avaisP: cut(d, 6, 11), b0: t(d, 6, 11), b1: f(d, 6, 27), neigeP: cut(d, 6, 14), entreP: cut(d, 6, 16), tuP: cut(d, 6, 18), assis7: t(d, 6, 20), etP: cut(d, 6, 21), demande: t(d, 6, 24), ceP: cut(d, 6, 27), nom7: t(d, 6, 27),
    // 8 un invité
    s8: cut(d, 7, 0), repeintP: cut(d, 7, 5), pourP8: cut(d, 7, 12), jamais: t(d, 7, 18),
    // 9 la troisième
    s9: cut(d, 8, 0), bleueP: cut(d, 8, 10), peinteP: cut(d, 8, 13),
    // 10 appel, fin
    s10: cut(d, 9, 0), r19P: cut(d, 9, 7), etToiP: cut(d, 9, 10), droitP: cut(d, 9, 15),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesC, Ev>();
export const E = (d: DonneesC): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Périodes
export type Periode = "matin" | "noel" | "cuisine" | "ecole" | "soir" | "souvenir" | "clair" | "crepuscule";
export function periode(d: DonneesC, T: number): Periode {
  const e = E(d);
  const x = T + 1e-6;
  if (x < e.noelP) return "matin";
  if (x < e.s3) return "noel";
  if (x < e.s4) return "matin";
  if (x < e.s5) return "cuisine";
  if (x < e.hierP) return "ecole";
  if (x < e.neigeP) return "soir";
  if (x < e.pourP8) return "souvenir";
  if (x < e.s9) return "soir";
  if (x < e.s10) return "clair";
  return "crepuscule";
}
/** S8 : la nuit du souvenir où Basile repeint la chaise (l'enfant dort). */
export const nuitPeinture = (d: DonneesC, T: number) => T + 1e-6 >= E(d).s8 && T + 1e-6 < E(d).pourP8;
/** Noël affiché (0 à 9) : le premier reste un instant, puis ils défilent. */
export function noel(d: DonneesC, T: number): number {
  const e = E(d);
  const pas = (e.s3 - 0.25 - e.dixP) / 8;
  return T < e.dixP ? (T < e.noelP + 0.62 ? 0 : 1) : Math.min(9, 2 + Math.floor((T - e.dixP) / pas));
}

// ------------------------------------------------------------------ Types
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "sacha" | "basile" | "petit" | "boul" | "facteur" | "voy" | "hab" | "habF" | "enfant" | "eleve";
export type Objet = "valise" | "louche" | "cuillere" | "pinceauB" | "pinceauM" | "tournevis" | "sac";
export type Act = { id: string; role: Role; v: number; p: V3; ry: number; ech: number; pose: Pose; face: Face; ouv: number; mainD?: Objet; mainG?: Objet; noel?: number; bleuNez?: boolean; jeune?: boolean; bonnet?: boolean; ferme?: boolean };
export type Teinte = "bleu" | "marron" | "bois";
/** Une chaise : `rx` < 0 = basculée en arrière autour des pieds arrière ; `vers` + `peint` = peinture en cours ; `eclat` 0..4 = bleu découvert ; -1 = écaille sombre (le bleu n'est pas encore révélé). */
export type ChaiseS = { id: string; p: V3; ry: number; rx?: number; c: Teinte; vers?: Teinte; peint?: number; eclat?: number; etoile?: boolean; lueur?: number };
export type Scene = { acts: Act[]; chaises: ChaiseS[] };

export const ECH = { sacha: 0.86, basile: 1.06, petit: 0.52, boul: 0.96, facteur: 0.98, voy: 0.98, enfant: 0.66 };
const sqDe = (a: Act) => squelette(a.p, a.ry, a.pose, a.ech, 0);
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
const act = (id: string, role: Role, p: V3, ry: number, ech: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, v: 0, p, ry, ech, pose, face, ouv: 0, ...o });

// ------------------------------------------------------------------ Chaises : repères
/** Demi-profondeur de l'assise : la charnière de la chute est aux pieds arrière. */
export const Z_AR = 0.44;
export function repereChaise(c: ChaiseS): M4 {
  const M = tr(null, c.p, [0, c.ry, 0]);
  if (!c.rx) return M;
  const h = tr(M, [0, 0, -Z_AR - 0.06], [c.rx, 0, 0]);
  return tr(h, [0, 0, Z_AR + 0.06]);
}
/** Lattes du dossier : hauteur du centre ; la plus haute porte l'éclat, celle du milieu l'étoile. */
export const LATTES = [0.8, 1.18, 1.58];
/** Centre de la latte haute, face avant (là où saute l'éclat). */
export const pointEclat = (c: ChaiseS): V3 => pt(repereChaise(c), [0, LATTES[2], -Z_AR + 0.05]);

/** S6 : la chaise de Sacha qui recule, pivote et tombe en arrière, au ralenti. */
export function chute(d: DonneesC, T: number): ChaiseS {
  const e = E(d);
  const rec = k01(T, e.leve, e.bascule + 0.25);
  const u = Math.min(1, Math.max(0, (T - e.bascule) / (e.choc - e.bascule)));
  const a = -(PI / 2) * Math.pow(u, 2.1);
  const v = T - e.choc;
  // petit rebond après le choc
  const reb = v > 0 && v < 0.5 ? 0.16 * Math.abs(Math.sin((v / 0.25) * PI)) * Math.exp(-v / 0.16) : 0;
  const ry = mel(CS.ry, -PI + 0.42, lisse(u));
  return { id: "sacha", p: [CS.x + 0.55 * rec, 0.02 * u, CS.z - 0.15 * rec], ry, rx: a + reb, c: "marron", etoile: true, eclat: T < e.choc ? 0 : T + 1e-6 < e.bleuP ? -1 : T < e.s7 ? 1 : mel(1, 3, k01(T, e.s7 + 0.1, e.assisP - 0.1)) };
}
/** L'éclat de peinture qui vole (ralenti), rebondit et se pose : position, rotation, ou null. */
export function eclatVol(d: DonneesC, T: number): { p: V3; r: V3 } | null {
  const e = E(d);
  if (T < e.choc || T > e.assisP) return null;
  const p0 = pointEclat(chute(d, e.choc + 0.02));
  const fin: V3 = [p0[0] - 0.95, 0.03, p0[2] + 0.75];
  const D1 = 1.15;
  const v = T - e.choc;
  if (v < D1) {
    const u = v / D1;
    return { p: [mel(p0[0], mel(p0[0], fin[0], 0.8), u), 0.12 + 4 * 1.75 * u * (1 - u), mel(p0[2], mel(p0[2], fin[2], 0.8), u)], r: [v * 7, v * 4, v * 5] };
  }
  const D2 = e.pose6 - e.choc - D1;
  if (v < D1 + D2) {
    const u = (v - D1) / D2;
    return { p: [mel(p0[0], fin[0], 0.8 + 0.2 * u), 0.05 + 4 * 0.28 * u * (1 - u), mel(p0[2], fin[2], 0.8 + 0.2 * u)], r: [D1 * 7 + (1 - (1 - u) ** 2) * 1.37, D1 * 4, D1 * 5 * (1 - u)] };
  }
  return { p: fin, r: [0, 0.7, 0] };
}

// ------------------------------------------------------------------ Trajets
type Chemin = { p: V3; ry: number; vit: number; phase: number };
export function trajet(pts: Array<[number, number, number]>, T: number, pas = 2.4): Chemin {
  const dir = (a: [number, number, number], b: [number, number, number]) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  if (T <= pts[0][2]) return { p: [pts[0][0], 0, pts[0][1]], ry: dir(pts[0], pts[1]), vit: 0, phase: 0 };
  let dist = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0, t0] = pts[i - 1];
    const [x1, z1, t1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-3, t1 - t0);
      return { p: [mel(x0, x1, u), 0, mel(z0, z1, u)], ry: l > 0.01 ? dir(pts[i - 1], pts[i]) : i > 1 ? dir(pts[i - 2], pts[i - 1]) : 0, vit: l > 0.01 ? l / Math.max(1e-3, t1 - t0) : 0, phase: (dist + l * u) * pas };
    }
    dist += l;
  }
  const n = pts.length;
  return { p: [pts[n - 1][0], 0, pts[n - 1][1]], ry: dir(pts[n - 2], pts[n - 1]), vit: 0, phase: dist * pas };
}
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : marche(c.phase, Math.min(1, 0.55 + 0.2 * c.vit)));
const surSol = (p: V3): V3 => [p[0], solY(p[0], p[2]), p[2]];
function promeneur(id: string, role: Role, v: number, a: [number, number], b: [number, number], T: number, per: number, g: number, ech: number): Act {
  const u = (((T / per + g) % 1) + 1) % 1;
  const k = u < 0.5 ? u * 2 : (1 - u) * 2;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const s = u < 0.5 ? 1 : -1;
  const p = surSol([mel(a[0], b[0], k), 0, mel(a[1], b[1], k)]);
  return act(id, role, p, Math.atan2((b[0] - a[0]) * s, (b[1] - a[1]) * s), ech, tete(marche(u * 2 * l * 2.4, 0.75), -0.5 * s, 0), F("normal", "doux", "sourire", [0.3, 0]), { v, bonnet: v % 2 === 0 });
}

// ------------------------------------------------------------------ Les familles attablées
const siege = (cx: number, s: Siege): Siege => ({ x: cx + s.x, z: s.z, ry: s.ry });
const vS = (s: Siege): V3 => [s.x, 0, s.z];
export const bleueDe = (i: number): Siege => siege(MAISONS[i].cx, BLEUE_L);
const assisSur = (id: string, role: Role, s: Siege, T: number, ech: number, g: number, face: Face, o: Partial<Act> = {}): Act => act(id, role, vS(s), s.ry, ech, surChaise(T, H_ASSISE, ech, g), face, o);

function famille(sc: Scene, i: number, T: number, o: { fige?: number; joie?: number } = {}): void {
  const m = MAISONS[i];
  const roles: Array<[Role, number]> = i === FACT ? [["facteur", ECH.facteur]] : [[i % 2 ? "habF" : "hab", 0.95], [i % 2 ? "hab" : "habF", 0.98], ["enfant", ECH.enfant]];
  roles.forEach(([role, ech], k) => {
    const s = siege(m.cx, SIEGES_L[k]);
    const fig = o.fige !== undefined && T > o.fige;
    const joie = o.joie !== undefined ? k01(T, o.joie + 0.08 * k, o.joie + 0.35 + 0.08 * k) : 0;
    const mange = 0.5 + 0.5 * Math.sin(T * 2.6 + k * 2 + i);
    let p = surChaise(fig ? (o.fige ?? 0) : T, H_ASSISE, ech, k + i);
    p = bras(p, fig ? [-1.2, 0.05, -1.3] : [mel(-0.8, -1.05, mange), -0.1, mel(-0.7, -1.7, mange)]);
    // ils se figent : têtes tournées vers la chaise bleue (à leur droite pour ceux du fond, en face pour l'enfant)
    const lac = k < 2 ? -0.75 : -0.25;
    if (fig) p = tete(p, lac, 0);
    let face: Face = i % 2 === k % 2 ? F("normal", "doux", "sourire", [0.2, 0.1]) : F("normal", "doux", "rire", [-0.3, 0]);
    if (fig) face = F("grand", "haut", "o", [-0.5, 0]);
    if (joie > 0) {
      p = mixP(p, { ...acclame(T, k * 2), tete: [lac * 0.7, 0, 0] }, joie);
      if (joie > 0.4) face = F("joie", "haut", "rire", [0, 0], ["joues"]);
    }
    // debout pour acclamer : on se lève un peu en arrière de la table
    sc.acts.push(act(`f${i}-${k}`, role, [s.x, 0, s.z - 0.12 * joie], s.ry, ech, p, face, { v: i * 3 + k, mainD: fig || joie > 0 || role === "facteur" ? undefined : "cuillere" }));
    sc.chaises.push({ id: `c${i}-${k}`, p: [s.x, 0, s.z - 0.25 * joie], ry: s.ry, c: "bois" });
  });
}
function rue(d: DonneesC, sc: Scene, T: number, sauf: number[] = []): void {
  MAISONS.forEach((m, i) => {
    if (!sauf.includes(i)) famille(sc, i, T);
    const s = bleueDe(i);
    sc.chaises.push({ id: `b${i}`, p: vS(s), ry: s.ry, c: "bleu", lueur: 1 });
    void m;
  });
  void d;
}
const chaisesBasile = (sc: Scene, o: Partial<ChaiseS> = {}): void => {
  sc.chaises.push({ id: "basile", p: vS(CB), ry: CB.ry, c: "marron" });
  sc.chaises.push({ id: "sacha", p: vS(CS), ry: CS.ry, c: "marron", etoile: true, ...o });
};

// ------------------------------------------------------------------ Basile et Sacha
const FB = (o: Partial<Face> = {}): Face => ({ yeux: "normal", sourcils: "plat", bouche: "ferme", traits: ["rides"], ...o });
const FS = (o: Partial<Face> = {}): Face => ({ yeux: "normal", sourcils: "doux", bouche: "ferme", traits: ["taches"], ...o });
const basile = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}) => act("basile", "basile", p, ry, ECH.basile, pose, face, o);
const sacha = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}) => act("sacha", "sacha", p, ry, ECH.sacha, pose, face, o);
/** Basile à l'établi (tourné vers le mur ouest, de trois quarts) : il visse. */
function aEtabli(T: number): Act {
  const m = Math.sin(T * 6);
  return basile([21.45, 0, -10.0], -PI / 2 + 0.75, { ...debout(T), torse: 0.18, tete: [0.05, 0.28, 0], bg: [-1.05, -0.2, -0.7], bd: [-1.15 + 0.06 * m, -0.25, -0.75 + 0.08 * m] }, FB({ yeux: "bas" }), { mainD: "tournevis" });
}
/** Basile à table, penché sur une petite horloge. `stop` = ses mains s'arrêtent. */
function aTable(T: number, o: { stop?: number; face?: Face; ouv?: number } = {}): Act {
  const x = o.stop ?? 0;
  const m = Math.sin(T * 7) * (1 - x);
  const p = surChaise(T, H_ASSISE, ECH.basile, 1);
  return basile(vS(CB), CB.ry, { ...p, torse: 0.14, tete: [0.12, 0.24, 0], bg: [-1.05, -0.28, -0.5], bd: [-1.1 + 0.05 * m, -0.3, -0.55 + 0.1 * m] }, o.face ?? FB({ yeux: "bas" }), { mainD: "tournevis", ouv: o.ouv ?? 0 });
}

function souvenirScene(d: DonneesC, sc: Scene, T: number): void {
  const e = E(d);
  rue(d, sc, T);
  // (nuit de la peinture : sa chaise est rangée de l'autre côté de la table, hors de la ligne de vue du fauteuil)
  sc.chaises.push(nuitPeinture(d, T) ? { id: "basile", p: [25.5, 0, -10.5], ry: -1.1, c: "marron" } : { id: "basile", p: vS(CB), ry: CB.ry, c: "marron" });
  if (nuitPeinture(d, T)) {
    // l'enfant dort dans le fauteuil ; Basile le regarde (S8a), puis repeint la chaise bleue en marron (S8b)
    const dort: Act = act("petit", "petit", [FAUTEUIL.x, 0.28, FAUTEUIL.z + 0.1], FAUTEUIL.ry, ECH.petit, { ...surChaise(T * 0.7, 0.4, ECH.petit), torse: -0.12, roulis: -0.1, tete: [0.1, 0.2, 0.35] }, F("ferme", "doux", "doux", [0, 0], ["joues"]), { ferme: true, bonnet: false });
    sc.acts.push(dort);
    if (T + 1e-6 < e.repeintP) {
      const c = CHAISE_NUIT;
      sc.chaises.push({ id: "sacha", p: vS(c), ry: c.ry, c: "bleu", etoile: true, lueur: 0.6 });
      sc.acts.push(basile([23.3, 0, -12.1], -0.6, { ...tete(debout(T), -0.6, 0.2), bg: [0.05, 0.1, -0.25], bd: [-0.1, 0.08, -0.25] }, FB({ yeux: "bas", sourcils: "doux", bouche: "doux" }), { jeune: true }));
    } else {
      const c = CHAISE_NUIT;
      const k = mel(0.12, 0.86, (T - e.repeintP) / (e.pourP8 - e.repeintP));
      sc.chaises.push({ id: "sacha", p: vS(c), ry: c.ry, c: "bleu", vers: "marron", peint: k, etoile: true });
      sc.acts.push(basile([c.x + 1.35, 0, c.z + 0.1], -PI / 2 + 0.45, aGenoux(T, Math.sin(T * 6.5), 0.12), FB({ yeux: "normal", sourcils: "doux", bouche: "doux", regard: [0.2, 0.2] }), { jeune: true, mainD: "pinceauM" }));
    }
    return;
  }
  // l'enfant : dehors dans la neige, la porte ouverte, la chaise bleue
  const xP = BAS.cx + (BAS.porte[0] + BAS.porte[1]) / 2;
  const assis = k01(T, e.tuP + 0.2, e.assis7 + 0.05);
  const ch = trajet([[xP - 0.9, 0.6, e.neigeP - 0.4], [xP, FAC_N + 0.9, e.entreP - 0.1], [xP - 0.1, -6.4, e.entreP + 0.75], [CS.x + 0.75, CS.z + 0.85, e.tuP + 0.25]], T, 4.2);
  const pChaise: V3 = [CS.x - 0.06, 0, CS.z + 0.04];
  const h = Math.sin(PI * Math.min(1, assis)) * 0.28;
  const pp: V3 = [mel(ch.p[0], pChaise[0], assis), mel(solY(ch.p[0], ch.p[2]), 0, assis) + h, mel(ch.p[2], pChaise[2], assis)];
  const pose = mixP(allure(ch, T), surChaise(T, H_ASSISE, ECH.petit), assis);
  const jambes = T > e.assis7 ? 0.3 * Math.sin(T * 9) : 0;
  const parle = T > e.demande - 0.3 && T < e.nom7 ? bavarde(T, e.demande - 0.3, e.nom7) : 0;
  sc.chaises.push({ id: "sacha", p: vS(CS), ry: CS.ry, c: "bleu", etoile: true, lueur: 1 });
  sc.acts.push(
    act("petit", "petit", pp, assis > 0.5 ? CS.ry + 0.3 : ch.ry, ECH.petit, { ...pose, jg: assis > 0.8 ? [-1.35 + jambes, 0.05, 1.0] : pose.jg, jd: assis > 0.8 ? [-1.35 - jambes, 0.05, 1.0] : pose.jd, tete: assis > 0.8 ? [-0.55, -0.32, 0] : [0, -0.1, 0] }, F("grand", "haut", assis > 0.8 ? "sourire" : "o", [0, -0.2], ["joues"]), { ouv: parle, bonnet: true }),
  );
  // Basile, louche à la main, près du poêle : il se retourne, stupéfait
  const vu = k01(T, e.entreP + 0.35, e.entreP + 0.75);
  const pB: V3 = [27.35, 0, -11.55];
  const versP = vers(pB, pp);
  sc.acts.push(basile(pB, mel(PI * 0.86, versP, vu), { ...tete(debout(T), 0, 0.14 * vu), bg: mixP(debout(T), bras(debout(T), undefined, H.quoi()), vu).bg, bd: [-1.25, 0.1, -0.7 + 0.3 * (1 - vu) * Math.sin(T * 8)] }, vu > 0.5 ? FB({ yeux: "grand", sourcils: "haut", bouche: "o", regard: [0, 0.4] }) : FB({ yeux: "bas" }), { jeune: true, mainD: "louche" }));
}

function soirScene(d: DonneesC, sc: Scene, T: number): void {
  const e = E(d);
  rue(d, sc, T);
  sc.chaises.push({ id: "basile", p: vS(CB), ry: CB.ry, c: "marron" });
  if (T + 1e-6 >= e.pourP8) {
    // présent : assis par terre, côte à côte, devant la chaise ; la main sur l'épaule
    const m = k01(T, e.pourP8 + 0.35, e.pourP8 + 0.95);
    sc.chaises.push({ id: "sacha", p: vS(CHAISE_SOL), ry: CHAISE_SOL.ry, c: "marron", etoile: true, eclat: 4 });
    const pb = parTerre(T, 1);
    sc.acts.push(basile(SOL_B, 0.12, { ...tete(pb, 0.6, 0.1), bg: [mel(-0.55, -0.12, m), mel(0.1, 1.42, m), mel(-0.6, -0.25, m)] }, FB({ yeux: m > 0.6 ? "joie" : "normal", sourcils: "doux", bouche: "doux", regard: [0.3, 0] })));
    sc.acts.push(sacha(SOL_S, -0.12, { ...tete(parTerre(T, 2), -0.6, -0.12), roulis: 0.1 * m }, FS({ yeux: m > 0.6 ? "joie" : "grand", sourcils: "triste", bouche: m > 0.5 ? "sourire" : "doux", regard: [-0.4, -0.2], traits: ["taches", "larmes"] })));
    return;
  }
  if (T + 1e-6 >= e.assisP) {
    // Basile vient s'asseoir par terre à côté de Sacha
    const k = k01(T, e.assisP + 0.15, e.assisP + 1.1);
    sc.chaises.push({ id: "sacha", p: vS(CHAISE_SOL), ry: CHAISE_SOL.ry, c: "marron", etoile: true, eclat: 4 });
    const parle = bavarde(T, e.b0, f(d, 6, 13), 1);
    sc.acts.push(basile(SOL_B, mel(0.5, 0.18, k), tete(mixP({ ...debout(T), torse: 0.2 }, parTerre(T, 1), k), mel(0.3, 0.45, k), 0.08), FB({ yeux: T > e.avaisP && T < e.b0 + 0.5 ? "bas" : "normal", sourcils: "triste", bouche: "doux", regard: [0.4, 0] }), { ouv: parle }));
    const ecoute = k01(T, e.avaisP - 0.2, e.avaisP + 0.2);
    sc.acts.push(sacha(SOL_S, -0.15, tete(parTerre(T, 2), mel(0.35, -0.6, ecoute), mel(-0.05, -0.15, ecoute)), FS({ yeux: "grand", sourcils: "inquiet", bouche: "o", regard: [mel(0.3, -0.5, ecoute), 0], traits: ["taches", "larme"] })));
    return;
  }
  // la dispute, la chute, l'éclat
  const debS = k01(T, e.leve, e.leve + 0.32);
  const crie = T > e.crie - 0.15;
  const parle = bavarde(T, e.crie0, e.crie1, 2) || (T > e.crie && T < e.memeP ? bavarde(T, e.crie, e.memeP) : 0);
  if (T < e.bascule - 0.4) sc.chaises.push({ id: "sacha", p: vS(CS), ry: CS.ry, c: "marron", etoile: true });
  else sc.chaises.push(chute(d, T));
  // Basile : immobile, blessé ; il lève enfin les yeux ; à « dessous », il se lève lentement
  const lb = k01(T, e.dessousP + 0.1, e.dessousP + 0.9);
  const assisB = surChaise(T, H_ASSISE, ECH.basile, 1);
  const pB: V3 = [mel(CB.x, 24.15, lb), 0, mel(CB.z, -7.9, lb)];
  const blesse = k01(T, e.crie, e.crie + 0.5);
  sc.acts.push(
    T + 1e-6 >= e.bleuP
      ? basile([24.6, 0, -7.9], vers([24.6, 0, -7.9], [26.6, 0, -8.6]), tete(bras(debout(T), H.bouche()), 0, 0.3), FB({ yeux: "bas", sourcils: "triste", bouche: "triste", traits: ["rides", "larme"] }))
      : basile(pB, mel(CB.ry, 1.7, lb), mixP({ ...assisB, tete: [0.1, mel(0.25, 0.02, blesse), 0], bg: [-0.95, -0.15, -0.6], bd: [-0.95, -0.15, -0.6] }, tete(debout(T), 0, 0.2), lb), FB({ yeux: T > e.choc ? "grand" : blesse > 0.5 ? "normal" : "bas", sourcils: blesse > 0.4 ? "triste" : "plat", bouche: T > e.choc && T < e.dessousP ? "o" : blesse > 0.4 ? "triste" : "ferme", regard: [0.2, 0] })),
  );
  // Sacha : assis penché, poings sur la table ; il se lève d'un bond ; puis s'agenouille près de la chaise
  const poing = Math.sin(T * 13) * 0.05 * (crie ? 1 : 0);
  const pencheS: Pose = { ...surChaise(T, H_ASSISE, ECH.sacha, 2), torse: crie ? 0.32 + poing : 0.12, tete: [0, crie ? -0.2 + poing : 0.1, 0], bg: [-1.15, 0.15, -0.35], bd: crie ? [-1.7 + poing * 4, 0.05, -0.15] : [-1.05, 0.15, -0.4] };
  const kg = k01(T, e.dessousP + 0.15, e.dessousP + 0.75);
  const pDeb: V3 = [CS.x - 0.02, 0, CS.z - 0.05];
  const pGen: V3 = [27.6, 0, -8.95];
  const tourne = k01(T, e.choc, e.choc + 0.45);
  const grat = T + 1e-6 >= e.s7;
  if (T + 1e-6 < e.dessousP) {
    const pose = mixP(pencheS, { ...debout(T), torse: 0.1 * (1 - tourne), bg: mixP(debout(T), bras(debout(T), undefined, [-0.6, 0.7, -0.4]), 1).bg, bd: [-0.5, 0.75, -0.5], tete: [0, 0.32 * tourne, 0] }, debS);
    sc.acts.push(sacha([mel(CS.x, pDeb[0], debS), 0, mel(CS.z, pDeb[2], debS)], mel(CS.ry, 0.35, tourne), pose, T < e.choc ? FS({ yeux: "plisse", sourcils: "colere", bouche: "grimace", traits: ["taches", "rougeur", "larme"] }) : FS({ yeux: "grand", sourcils: "haut", bouche: "o", regard: [0.2, 0.5], traits: ["taches", "larme"] }), { ouv: parle as 0 | 1 | 2 }));
  } else {
    const m = grat ? Math.sin(T * 15) : 0;
    const leve = grat ? k01(T, e.s7 + 1.25, e.s7 + 1.6) : 0;
    const g = aGenoux(T, m * (1 - leve), 0.42);
    const pose = mixP(tete(debout(T), 0, 0.35), { ...g, tete: [mel(0, 0.25, leve), mel(0.2, -0.28, leve), 0] }, kg);
    sc.acts.push(sacha([mel(pGen[0] - 0.7, pGen[0], kg), 0, mel(pGen[2] - 0.9, pGen[2], kg)], -0.95 + 0.25 * leve, pose, leve > 0.5 ? FS({ yeux: "grand", sourcils: "triste", bouche: "o", regard: [0.2, -0.2], traits: ["taches", "larmes"] }) : FS({ yeux: "bas", sourcils: "inquiet", bouche: "o", traits: ["taches", "larme"] })));
  }
}

// ------------------------------------------------------------------ Toute la scène à l'instant T
export function scene(d: DonneesC, T: number, mini = false): Scene {
  const e = E(d);
  const sc: Scene = { acts: [], chaises: [] };
  if (mini) return miniature();
  const per = periode(d, T);
  if (per === "matin" && T < e.s2 - 1e-6) {
    // S1 : le voyageur
    rue(d, sc, T, [VOY]);
    chaisesBasile(sc);
    famille(sc, VOY, T, { fige: e.assoit1, joie: e.joie1 });
    const cx = MAISONS[VOY].cx;
    const xp = cx - 2.45;
    const b = bleueDe(VOY);
    const ch = trajet([[-1.0, 0.6, -0.15], [xp - 0.05, -3.5, e.gardeP - 0.05], [xp + 0.1, -6.3, e.gardeP + 1.0], [b.x - 0.1, b.z + 1.0, e.gardeP + 1.6], [b.x + 0.15, b.z + 0.95, e.siP + 0.1]], T);
    const as = k01(T, e.assoit1 - 0.38, e.assoit1);
    const h = 0.0;
    const joie = k01(T, e.joie1 + 0.25, e.joie1 + 0.6);
    let pose = mixP(allure(ch, T), surChaise(T, H_ASSISE, ECH.voy), as);
    if (joie > 0) pose = { ...pose, bg: [mel(-0.85, -2.6, joie), 0.35, -0.3], bd: [mel(-0.85, -2.6, joie), 0.35, -0.3 + 0.2 * Math.sin(T * 10)] };
    const regarde = T > e.gardeP + 1.3 && as < 0.2;
    if (regarde) pose = tete(pose, 0, 0.35);
    sc.acts.push(act("voy", "voy", [mel(ch.p[0], b.x, as), h, mel(ch.p[2], b.z, as)], as > 0.02 ? mel(vers(ch.p, [cx + 1, 0, -8.3]), b.ry, as) : regarde ? 2.4 : ch.ry, ECH.voy, pose, joie > 0.4 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : T > e.assoit1 ? F("grand", "haut", "pince", [0.4, 0]) : F("normal", "doux", "sourire"), { mainG: T < e.gardeP + 1.5 ? "valise" : undefined }));
    sc.acts.push(promeneur("pr1", "habF", 5, [17, 2.6], [4, 2.6], T, 22, 0.05, 0.96), promeneur("pr2", "hab", 8, [-26, 4.2], [-9, 4.2], T, 26, 0.2, 0.97));
    return sc;
  }
  if (per === "matin" && T < e.s3 - 1e-6) {
    // S2 : tout le monde fait attention ; la boulangère s'assoit chez le facteur
    rue(d, sc, T, [FACT]);
    chaisesBasile(sc);
    const cx = MAISONS[FACT].cx;
    const b = bleueDe(FACT);
    const c = CHAISE_PLACE;
    sc.chaises.push({ id: "place", p: vS(c), ry: c.ry, c: "bleu", lueur: 0.8 });
    if (T + 1e-6 < e.boulP) {
      // la place : on contourne la chaise bleue sur la pointe des pieds
      const w1 = trajet([[37.3, -4.0, e.s2 - 0.5], [37.1, -1.9, e.s2 + 0.8], [36.6, -0.7, e.s2 + 1.9]], T);
      const w2 = trajet([[32.2, -1.6, e.s2 - 0.7], [34.2, -1.3, e.s2 + 1.9]], T);
      const pr = (id: string, role: Role, v: number, w: Chemin, ech: number, lac: number): Act => act(id, role, w.p, w.ry + (lac > 0 ? 0.35 : -0.35), ech, tete(pointe(w.phase), lac, 0.15), F("grand", "inquiet", "pince", [lac > 0 ? 0.6 : -0.6, 0.3], ["sueur"]), { v, bonnet: true });
      sc.acts.push(pr("w1", "hab", 4, w1, 0.98, -0.5), pr("w2", "habF", 7, w2, 0.96, 0.1));
      sc.acts.push(act("w3", "enfant", [33.7, 0, -3.3], 0.9, ECH.enfant, bras(debout(T), H.pointe()), F("grand", "haut", "o", [0.3, 0]), { v: 3 }));
    }
    const ch = trajet([[cx - 2.4, -4.2, e.boulP - 0.5], [cx - 2.2, -6.0, e.boulP + 0.25], [b.x - 0.1, b.z + 0.95, e.assise2 - 0.35]], T);
    const as = k01(T, e.assise2 - 0.35, e.assise2);
    const lac = k01(T, e.assise2 + 0.15, e.justeP + 0.05);
    const pose = mixP(mixP(allure(ch, T), surChaise(T, H_ASSISE, ECH.boul), as), lacet(T, H_ASSISE, ECH.boul), lac);
    sc.acts.push(act("boul", "boul", [mel(ch.p[0], b.x, as), 0, mel(ch.p[2], b.z, as)], as > 0.02 ? mel(1.6, b.ry, as) : ch.ry, ECH.boul, pose, F(lac > 0.5 ? "bas" : "normal", "doux", "sourire", [0, 0.2], ["joues", "cils"])));
    const vu = k01(T, e.assise2 + 0.05, e.assise2 + 0.25);
    const s = siege(cx, SIEGES_L[1]);
    const deb = k01(T, e.justeP - 0.1, e.justeP + 0.35);
    const mange = 0.5 + 0.5 * Math.sin(T * 3);
    const pf = mixP(bras(surChaise(T, H_ASSISE, ECH.facteur), [mel(-0.8, -1.05, mange * (1 - vu)), -0.1, mel(-0.7, -1.7, mange * (1 - vu))]), bras(debout(T), [-0.9, 0.2, -1.2], [-1.0, 0.2, -1.3]), deb);
    sc.acts.push(act("facteur", "facteur", vS(s), mel(s.ry, -0.35, vu), ECH.facteur, tete(pf, -0.5 * vu, 0.05), vu > 0.5 ? F("grand", "haut", "o", [-0.4, 0.2], ["moustache"]) : F("normal", "doux", "ferme", [0, 0.2], ["moustache"]), { ouv: vu > 0.5 ? 2 : 0, mainD: T < e.justeP + 0.2 ? "cuillere" : undefined }));
    sc.chaises.push({ id: "cf", p: vS(s), ry: 0, c: "bois" });
    return sc;
  }
  if (per === "noel") {
    // dix Noëls : même table, même place, un pull assorti différent à chaque fois
    const n = noel(d, T);
    const cx = MAISONS[FACT].cx;
    const b = bleueDe(FACT);
    const s2 = siege(cx, SIEGES_L[2]);
    sc.chaises.push({ id: "b2", p: vS(b), ry: b.ry, c: "bleu", lueur: 0.6 }, { id: "cf", p: vS(s2), ry: s2.ry, c: "bois" });
    const g = n * 1.7;
    const gestes: Array<[Pose["bg"], Pose["bd"]]> = [[[-1.0, 0.1, -1.0], H.salue(0.5)], [H.leve(), H.leve()], [[-1.1, -0.1, -0.7], [-1.9, -0.1, -0.9]], [H.quoi(), H.quoi()], [H.croise(), H.croise()]];
    const p = (T0: number, e2: number, k: number): Pose => {
      const [bg, bd] = gestes[(n + k) % gestes.length];
      return { ...surChaise(T0, H_ASSISE, e2, g), bg, bd: [bd[0] + 0.1 * Math.sin(T * 9 + k), bd[1] ?? 0, bd[2] ?? 0] };
    };
    const fc = (k: number): Face => ([F("joie", "haut", "rire", [0, 0], ["joues"]), F("normal", "doux", "rire", [0, 0], ["joues"]), F("clin", "haut", "sourire", [0, 0], ["joues"])] as const)[(n + k) % 3];
    sc.acts.push(act("boul", "boul", vS(b), b.ry - 0.35, ECH.boul, tete(p(T, ECH.boul, 0), -0.35, 0), { ...fc(0), traits: ["joues", "cils"] }, { noel: n }));
    sc.acts.push(act("facteur", "facteur", vS(s2), s2.ry + 0.35, ECH.facteur, tete(p(T, ECH.facteur, 1), 0.35, 0), { ...fc(1), traits: ["joues", "moustache"] }, { noel: n }));
    return sc;
  }
  if (per === "matin") {
    // S3 : on peint des chaises en bleu ; un distrait manque de s'asseoir ; les baies ; chez Basile, pas de bleu
    rue(d, sc, T);
    chaisesBasile(sc);
    const [c1, c2] = PEINTES;
    const long = T + 1e-6 >= e.ilYP; // travelling le long des baies : plus personne ne peint au milieu de la rue
    if (!long) {
      const y1 = solY(c1.x, c1.z);
      const k1 = k01(T, e.s3 - 0.2, e.pourP3 + 0.3);
      sc.chaises.push({ id: "p1", p: [c1.x, y1, c1.z], ry: c1.ry, c: "bois", vers: "bleu", peint: 0.25 + 0.7 * k1 });
      sc.chaises.push({ id: "p2", p: [c2.x, y1, c2.z], ry: c2.ry, c: "bois", vers: "bleu", peint: 1, lueur: 0.6 });
      sc.acts.push(act("peint1", "habF", [c1.x - 1.35, y1, c1.z + 0.15], PI / 2 - 0.35, 0.95, aGenoux(T, Math.sin(T * 6.5), 0.15), F("normal", "doux", "sourire", [0.2, 0.1], ["joues"]), { v: 1, mainD: "pinceauB" }));
      sc.acts.push(act("peint2", "enfant", [c1.x + 1.15, y1, c1.z - 0.35], -PI / 2 + 0.6, ECH.enfant, { ...debout(T), bd: [-1.4 + 0.2 * Math.sin(T * 7), -0.1, -0.3], bg: H.leve() }, F("joie", "haut", "rire", [0, 0], ["joues"]), { v: 4, mainD: "pinceauB", bleuNez: true }));
      // le distrait : il s'apprête à s'asseoir, voit le bleu, et bondit
      const va = trajet([[c2.x + 2.8, c2.z + 1.3, e.s3], [c2.x + 0.25, c2.z + 0.85, e.pourP3 - 0.25]], T);
      const des = k01(T, e.pourP3 - 0.2, e.saute3 - 0.12) * (1 - k01(T, e.saute3, e.saute3 + 0.12));
      const sau = T > e.saute3 ? k01(T, e.saute3, e.saute3 + 0.15) : 0;
      const us = Math.min(1, Math.max(0, (T - e.saute3) / 0.5));
      const base = mixP(mixP(allure(va, T), { ...surChaise(T, 0.72, 0.98), torse: 0.35 }, des), { ...debout(T), bg: [-2.6, 0.6, -0.4], bd: [-2.6, 0.6, -0.4], tete: [-0.5, 0.1, 0] }, sau);
      sc.acts.push(act("distrait", "hab", [va.p[0] + 0.35 * us, y1 + 1.3 * us * (1 - us) * 1.6, va.p[2] + 0.3 * us], va.vit > 0.1 ? va.ry : c2.ry + 0.1, 0.98, base, sau > 0.3 ? F("grand", "haut", "o", [-0.4, 0.3], ["sueur"]) : F("ferme", "doux", "sourire"), { v: 2, ouv: sau > 0.3 ? 2 : 0 }));
    }
    if (T + 1e-6 >= e.saufP) {
      const kk = k01(T, e.saufP + 0.15, e.saufP + 0.5);
      sc.acts.push(sacha([25.3, 0, -3.3], -0.15, { ...tete(debout(T), 0, 0), bg: mixP(debout(T), bras(debout(T), undefined, H.quoi()), kk).bg, bd: mixP(debout(T), bras(debout(T), H.quoi()), kk).bd }, FS({ sourcils: "inquiet", bouche: "pince" })));
      sc.acts.push(aEtabli(T));
    } else sc.acts.push(promeneur("pr3", "habF", 9, [-22, 1.6], [-6, 1.6], T, 18, 0.1, 0.96));
    return sc;
  }
  if (per === "cuisine") {
    rue(d, sc, T);
    chaisesBasile(sc);
    if (T + 1e-6 < e.tableP) {
      sc.acts.push(aEtabli(T));
      // Sacha met la table
      const w = trajet([[27.4, -8.2, e.s4 - 0.3], [25.35, -8.35, e.s4 + 1.0], [25.3, -8.4, e.s4 + 1.1]], T);
      const pose = w.vit > 0.05 ? bras(allure(w, T), [-1.0, -0.15, -0.6], [-1.0, -0.15, -0.6]) : bras(tete(debout(T), 0.1, 0.15), [-1.15, -0.05, -0.35], [-1.1, -0.05, -0.4]);
      sc.acts.push(sacha(w.p, w.vit > 0.05 ? w.ry + 0.35 : -1.9 + 0.7 * k01(T, e.s4 + 1.3, e.s4 + 1.7), pose, FS({ bouche: "sourire", regard: [-0.3, 0] })));
      return sc;
    }
    if (T + 1e-6 < e.elleP) {
      // les deux chaises : chacun rejoint la sienne ; Sacha passe la main sur le dossier
      const wb = trajet([[21.4, -8.0, e.tableP - 0.4], [21.3, -9.1, e.tableP + 0.9], [22.0, -9.0, e.tableP + 1.35]], T);
      const kb = k01(T, e.sienneP - 0.35, e.sienneP + 0.15);
      sc.acts.push(basile([mel(wb.p[0], CB.x, kb), 0, mel(wb.p[2], CB.z, kb)], mel(wb.ry, CB.ry, k01(T, e.tableP + 1.2, e.sienneP)), mixP(allure(wb, T), surChaise(T, H_ASSISE, ECH.basile, 1), kb), FB({ yeux: "bas" })));
      const ws = trajet([[28.3, -7.6, e.tableP - 0.3], [27.15, -9.0, e.tableP + 0.8], [27.0, -9.2, e.tableP + 0.95]], T);
      const main = k01(T, e.tableP + 0.9, e.tableP + 1.3);
      const p = allure(ws, T);
      sc.acts.push(sacha(ws.p, ws.vit > 0.05 ? ws.ry : -PI / 2 - 0.1, { ...tete(p, 0.1, 0.2 * main), bd: mixP(p, bras(p, [-1.05, 0.15, -0.35]), main).bd }, FS({ bouche: "sourire", regard: [0, 0.3] })));
      return sc;
    }
    const stop = k01(T, e.r0 - 0.25, e.r0 - 0.05) * (1 - k01(T, e.r1 + 0.2, e.r1 + 0.5));
    sc.acts.push(aTable(T, { stop, ouv: bavarde(T, e.r0, e.r1) }));
    const p = surChaise(T, H_ASSISE, ECH.sacha, 2);
    const q = k01(T, e.q0 - 0.1, e.q0 + 0.3) * (1 - k01(T, e.q1, e.q1 + 0.4));
    sc.acts.push(sacha(vS(CS), CS.ry, { ...tete(p, 0.05, -0.12), bd: mixP(p, bras(p, H.quoi()), q).bd }, FS({ yeux: "normal", sourcils: T > e.q1 ? "inquiet" : "haut", bouche: T > e.r1 ? "triste" : "ferme" }), { ouv: bavarde(T, e.q0, e.q1, 1) }));
    return sc;
  }
  if (per === "ecole") {
    // moqueries sans un mot ; Sacha encaisse, puis s'en va
    chaisesBasile(sc);
    rue(d, sc, T);
    const part = T + 1e-6 >= e.croireP;
    const w = trajet([[COUR[0] - 1.0, COUR[2], e.croireP - 0.1], [COUR[0] - 5.4, COUR[2] + 0.6, e.hierP + 0.2]], T);
    sc.acts.push(sacha(part ? w.p : [COUR[0] - 1, 0, COUR[2]], part ? w.ry : -PI / 2 + 0.15, part ? tete(allure(w, T), 0, 0.38) : tete(bras(debout(T), [0.1, 0.12, -0.5], [0.1, 0.12, -0.5]), 0.2 * Math.sin(T * 1.2), 0.22), FS({ yeux: "bas", sourcils: "triste", bouche: "triste" }), { mainG: "sac" }));
    const el: Array<[number, number, number]> = [[47.2, -1.5, 0], [48.0, 0.0, 1], [47.4, 2.0, 2], [49.0, 1.2, 3]];
    el.forEach(([x, z, i]) => {
      const vs = vers([x, 0, z], [COUR[0] - 1, 0, COUR[2]]);
      const chuch = i === 3;
      sc.acts.push(act(`e${i}`, "eleve", [x, 0, z], vs + (chuch ? 0.8 : 0), 0.82, { ...bras(debout(T, i), i === 1 ? H.bouche() : H.moque(T, i), i === 2 ? H.quoi() : undefined), y: 0.05 * Math.abs(Math.sin(T * 7 + i)), torse: 0.08 }, F(i % 2 ? "joie" : "plisse", "haut", "rire", [0, 0]), { v: i }));
    });
    return sc;
  }
  if (per === "soir") {
    soirScene(d, sc, T);
    return sc;
  }
  if (per === "souvenir") {
    souvenirScene(d, sc, T);
    return sc;
  }
  if (per === "clair") {
    rue(d, sc, T);
    if (T + 1e-6 < e.peinteP) {
      chaisesBasile(sc, { eclat: 2 });
      sc.chaises.push({ id: "c3", p: vS(C3), ry: C3.ry, c: "bleu", lueur: 1 });
      sc.acts.push(basile([22.7, 0, -8.0], 0.4, tete(bras(debout(T), H.hanche(), H.hanche()), 0.35, 0.12), FB({ yeux: "joie", sourcils: "doux", bouche: "sourire" }), { bleuNez: true }));
      const s = Math.max(0, Math.sin(T * 6));
      sc.acts.push(sacha([25.3, 0, -7.85], -0.45, { ...tete(debout(T), -0.3, 0.05), y: 0.05 * s, bd: H.pointe(0.35), bg: [-2.6, 0.4, -0.2] }, FS({ yeux: "joie", bouche: "rire", traits: ["taches", "joues"] }), { bleuNez: true }));
    } else {
      // on la peint tous les deux
      chaisesBasile(sc, { eclat: 2 });
      const c: Siege = { x: 24.1, z: -7.3, ry: 0.1 };
      sc.chaises.push({ id: "c3", p: vS(c), ry: c.ry, c: "bois", vers: "bleu", peint: mel(0.45, 0.9, k01(T, e.peinteP, e.s10)) });
      sc.acts.push(basile([c.x - 1.45, 0, c.z + 0.1], PI / 2 - 0.8, tete(aGenoux(T, Math.sin(T * 6), 0.08), 0.25, 0.02), FB({ yeux: "joie", sourcils: "doux", bouche: "rire" }), { mainD: "pinceauB", bleuNez: true }));
      sc.acts.push(sacha([c.x + 1.35, 0, c.z + 0.1], -PI / 2 + 0.6, tete(aGenoux(T, Math.sin(T * 7 + 2), 0.08), -0.05, -0.12), FS({ yeux: "joie", bouche: "rire", traits: ["taches", "joues"] }), { mainD: "pinceauB", bleuNez: true }));
    }
    return sc;
  }
  // crépuscule : la rue illuminée ; chez Basile, trois chaises, dont une bleue, vide
  rue(d, sc, T);
  chaisesBasile(sc, { eclat: 2 });
  sc.chaises.push({ id: "c3", p: vS(C3), ry: C3.ry, c: "bleu", lueur: 1 });
  if (T + 1e-6 < e.r19P) {
    const s = Math.sin(T * 9);
    sc.acts.push(basile([22.6, 0, -2.6], 0.05, bras(debout(T), H.salue(s)), FB({ yeux: "joie", sourcils: "doux", bouche: "sourire" })));
    sc.acts.push(sacha([24.7, 0, -2.4], -0.1, bras(debout(T, 1), H.salue(-s), H.leve(0.2)), FS({ yeux: "joie", bouche: "rire", traits: ["taches", "joues"] })));
  } else {
    const p = surChaise(T, H_ASSISE, ECH.sacha, 2);
    sc.acts.push(basile(vS(CB), CB.ry, bras(surChaise(T, H_ASSISE, ECH.basile, 1), [-0.9, -0.1, -0.9 - 0.3 * Math.sin(T * 2.4)]), FB({ yeux: "joie", sourcils: "doux", bouche: "sourire" })));
    sc.acts.push(sacha(vS(CS), CS.ry, bras(p, [-0.95, -0.1, -1.0 - 0.4 * Math.sin(T * 2.9 + 1)]), FS({ yeux: "joie", bouche: "rire", traits: ["taches", "joues"] })));
  }
  sc.acts.push(promeneur("q1", "habF", 5, [16, 1.8], [-4, 1.8], T, 30, 0.1, 0.96), promeneur("q2", "hab", 8, [-24, 3.4], [8, 3.4], T, 44, 0.3, 0.97), promeneur("q3", "enfant", 3, [15, 2.8], [-3, 2.8], T, 30, 0.1, ECH.enfant));
  return sc;
}

/** Miniature : Sacha seul, face à nous, qui tient devant lui le haut de la chaise (grand éclat bleu). */
export const MINI: { p: V3; chaise: ChaiseS } = { p: [24.6, 0, -8.2], chaise: { id: "sacha", p: [24.6, -0.37, -7.0], ry: 0.12, rx: -0.1, c: "marron", etoile: true, eclat: 1.4 } };
function miniature(): Scene {
  const p: Pose = { ...debout(0), torse: 0.05, tete: [0.1, 0.05, 0.05], bg: [-1.42, -0.12, 0], bd: [-1.42, -0.12, 0] };
  return { acts: [sacha(MINI.p, 0, p, FS({ yeux: "grand", sourcils: "triste", bouche: "o", regard: [0, 0.2], traits: ["taches", "larmes"] }), { ouv: 2 })], chaises: [MINI.chaise, { id: "basile", p: vS(CB), ry: CB.ry, c: "marron" }] };
}

// ------------------------------------------------------------------ Boîtes aux lettres
/** Noms affichés et écriture du dernier (0..1) pour la maison `i` (-1 = Basile). */
export function boite(d: DonneesC, T: number, i: number): { noms: string[]; k: number } {
  const e = E(d);
  if (i < 0) {
    if (periode(d, T) === "souvenir") return { noms: BAS.noms, k: T + 1e-6 >= e.s8 ? 1 : k01(T, e.nom7 - 0.25, e.nom7 + 0.45) };
    return { noms: BAS.noms, k: 1 };
  }
  const m = MAISONS[i];
  if (i === VOY) return T < e.nom1 ? { noms: m.noms, k: 1 } : { noms: [...m.noms, "ÉLIO"], k: k01(T, e.nom1, e.nom1 + 0.55) };
  if (i === FACT && T >= e.assise2) return { noms: [...m.noms, "MARGOT"], k: k01(T, e.assise2 + 0.2, e.assise2 + 0.8) };
  return { noms: m.noms, k: 1 };
}
/** Balancement de la lampe au-dessus de la table (après le choc de la chaise). */
export function balance(d: DonneesC, T: number): number {
  const v = T - E(d).choc;
  return v > 0 && v < 8 ? 0.13 * Math.exp(-v / 2.4) * Math.sin(v * 3.1) : 0;
}
/** Les horloges s'arrêtent entre le choc et « bleu » (silence). */
export function heure(d: DonneesC, T: number): number {
  const e = E(d);
  const gel = Math.min(Math.max(T, e.choc), e.bleu) - e.choc;
  return T - (T > e.choc ? gel : 0);
}
export const interieur = (d: DonneesC, T: number): boolean => ["cuisine", "soir", "souvenir", "clair"].includes(periode(d, T));
export const xTable: V3 = TB;
void alea;
