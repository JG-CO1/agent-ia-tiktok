/**
 * « Dans cet hôpital… » — mise en scène plan par plan (récit : histoires/recits/hopital-bracelet.json). Chaque plan démarre sur un mot [scène, mot] et change d'information.
 * Lieux : couloir des enfants (jour, nuit, or), cantine, chambre du narrateur, archives (rampe + salle de classeurs géants), souvenir (bloc opératoire), aile B, chambre de maman.
 * Images-clés : le bracelet PERSONNE dès l'image 1 (s01p1), la parade DOCTEUR MOREL / PAPA / MAMIE JO (s01p6-p8), les portes qui s'ouvrent et les bracelets qui s'allument (s02p3-p5),
 * le plateau seul (s03p8), le calendrier (s04p2), le dessin sous la porte (s04p3-p4), la clé (s05p2), la descente vers les archives (s05p3), la note manuscrite (s05p5-p7),
 * le souvenir doré (s06p4-p5), la course dans l'aile B (s07p1), le bracelet MON FILS (s08p3), PERSONNE barré puis MAMAN (s09p1-p2), l'or final (s09p5-p6).
 * Les visages et bracelets restent hors de la bande centrale (mot géant, y ≈ 53 % de l'écran) : sujets à 30-36 % de la hauteur d'écran.
 */
import type { CtxGen, PlanGen } from "../../types";
import { P, entre, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { AI, TIROIR, ai, ar, hRampe, ca, cb, co, ma, so } from "./monde";
import { poignetG, visageDe, type ActeurH, type DonneesHopital } from "./histoire";

const PI = Math.PI;
const dd = (c: CtxGen) => c.data as DonneesHopital;
const ev = (c: CtxGen) => dd(c).ev;
const A0: ActeurH = { p: [0, 0, 0], ry: 0, pose: { brasG: { x: 0 }, brasD: { x: 0 }, jambeG: { x: 0 }, jambeD: { x: 0 } }, emotion: "neutre", tenue: {} as never, graine: 0, echelle: 1, fantome: false, sansClin: false, clinRapide: false, rx: 0, id: "?", odo: 0, marche: false, fauteuil: false, maigre: false };
/** Acteur à l'instant du plan (repli : un acteur nul, pour ne jamais planter une caméra). */
const A = (c: CtxGen, id: string): ActeurH => dd(c).acteur(id, c.T) ?? A0;
const pw = (a: ActeurH, v: V3): V3 => {
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (v: V3): V3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const ajoute = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

type Amb = "jour" | "nuit" | "archives" | "souvenir" | "aile" | "chevet" | "or";
const BROUIL: Record<Amb, [string, number, number]> = {
  jour: ["#DCEFF6", 70, 220], nuit: ["#0E1A32", 14, 70], archives: ["#161C24", 14, 60], souvenir: ["#FFE9CC", 10, 46], aile: ["#0A1620", 16, 130], chevet: ["#08101C", 10, 40], or: ["#FFE2A0", 40, 140],
};
const FOND: Record<Amb, string> = { jour: "#CFE9F7", nuit: "#0E1A32", archives: "#161C24", souvenir: "#FFE9CC", aile: "#0A1620", chevet: "#08101C", or: "#FFE2A0" };
function etat(cam: Cam, amb: Amb, o: { vignette?: number; teinte?: [string, number]; flash?: [string, number]; brume?: [number, number] } = {}): EtatConte {
  const b = BROUIL[amb];
  return { cam, ambiance: amb, ciel: FOND[amb], brouillard: [b[0], o.brume?.[0] ?? b[1], o.brume?.[1] ?? b[2]], fx: { vignette: o.vignette ?? 0.3, teinte: o.teinte, flash: o.flash } };
}
/** Caméra sur le bracelet d'un acteur : du côté de `pref` (les deux faces de l'étiquette sont lisibles). */
function surBracelet(c: CtxGen, id: string, dist: [number, number], fov: number, pref: V3, o: { sy?: number; sx?: number; dec?: V3; k?: number } = {}): Cam {
  const a = A(c, id);
  const w = poignetG(a);
  const n0 = dot(w.n, pref) >= 0 ? w.n : ([-w.n[0], -w.n[1], -w.n[2]] as V3);
  // avant-bras levé : la normale plonge vers le sol (la caméra passerait sous le plancher) ; on la redresse à l'horizontale, sauf bras couché
  const n: V3 = Math.abs(n0[1]) > 0.7 ? n0 : norm([n0[0], 0.18, n0[2]]);
  const d = mel(dist[0], dist[1], o.k ?? lisse(c.p));
  const pos = ajoute(ajoute(w.p, n, d), norm(pref), 0.25 * d);
  return viser(plus(pos, o.dec ?? [0, 0, 0]), w.p, fov, o.sx ?? 0.5, o.sy ?? 0.31);
}
const visage = (c: CtxGen, id: string, haut = 0.4): V3 => visageDe(A(c, id), haut);
/** Caméra face à un visage : `dir` = direction (horizontale) depuis le visage, distance, hauteur relative. */
function faceDe(c: CtxGen, id: string, dir: V3, dist: [number, number], dh: number, fov: number, sy = 0.34, sx = 0.5): Cam {
  const v = visage(c, id);
  const d = mel(dist[0], dist[1], lisse(c.p));
  const n = norm(dir);
  return viser([v[0] + n[0] * d, v[1] + dh, v[2] + n[2] * d], v, fov, sx, sy);
}

export const PLANS: PlanGen[] = [
  // ================================================================= 1. La règle (0 – 10,4 s)
  P("s01p1", "Bracelet PERSONNE, image 1", 0, 0, (c) => {
    const a = surBracelet(c, "nar", [2.7, 2.35], 26, [0, 0.1, 1], { sy: 0.3 });
    const s = secousse(c.T, 0.004);
    return etat({ ...a, pos: plus(a.pos, s) }, "jour", { vignette: 0.34 });
  }),
  P("s01p2", "Le couloir des enfants", 0, 3, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-2, -8.5, k), mel(2.2, 1.9, k), -1.0), co(-28, 1.9, -2.2), 60, 0.5, 0.42), "jour");
  }),
  P("s01p3", "Les poignets le long du banc", 0, 7, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-29.4, -23.0, k), 1.9, 0.0), co(mel(-27.0, -23.2, k), 1.6, -3.9), 42, 0.5, 0.31), "jour");
  }),
  P("s01p4", "Moi, de face", 0, 12, (c) => etat(faceDe(c, "nar", [0.15, 0, 1], [2.5, 2.2], 0.1, 40, 0.2, 0.4), "jour")),
  P("s01p5", "Tom roule", 0, 17, (c) => {
    const t = A(c, "tom");
    return etat(viser([t.p[0] - 3.4, 1.5, t.p[2] + 1.9], [t.p[0], 1.7, t.p[2]], 42, 0.5, 0.34), "jour");
  }),
  P("s01p6", "DOCTEUR MOREL", 0, 19, (c) => etat(surBracelet(c, "kA", [3.4, 2.8], 28, [0, 0.2, 1], { sy: 0.3 }), "jour")),
  P("s01p7", "PAPA", 0, 21, (c) => etat(surBracelet(c, "kB", [3.4, 2.8], 28, [0.2, 0.1, 1], { sy: 0.3, dec: [0.2, 0, 0] }), "jour")),
  P("s01p8", "MAMIE JO", 0, 22, (c) => etat(surBracelet(c, "kC", [3.4, 2.8], 28, [-0.2, 0.2, 1], { sy: 0.3 }), "jour")),
  P("s01p9", "Sur mon bracelet", 0, 24, (c) => {
    const n = A(c, "nar");
    const f = visage(c, "nar");
    const w = poignetG(n).p;
    const d = mel(4.8, 4.4, lisse(c.p));
    return etat(viser([f[0] - 0.4 * d * 0.3, f[1] + 0.1, f[2] + d], mel3(f, w, 0.55), 44, 0.5, 0.34), "jour");
  }),
  P("s01p10", "J'approche du bracelet", 0, 27, (c) => etat(surBracelet(c, "nar", [3.6, 2.4], 28, [0, 0.1, 1], { sy: 0.3 }), "jour")),
  P("s01p11", "PERSONNE en noir", 0, 31, (c) => {
    const a = surBracelet(c, "nar", [2.35, 1.95], 24, [0, 0.1, 1], { sy: 0.3 });
    return etat({ ...a, pos: plus(a.pos, secousse(c.T, 0.006)) }, "jour", { vignette: 0.4 });
  }),

  // ================================================================= 2. Les bracelets s'allument (10,4 – 17,5 s)
  P("s02p1", "Le couloir, les portes au fond", 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-9, -13, k), 1.5, 1.8), co(-34, 2.6, -0.8), 60, 0.5, 0.42), "jour");
  }),
  P("s02p2", "Les bracelets attendent", 1, 5, (c) => {
    const k = lisse(c.p);
    const w = A(c, "kB");
    const p = poignetG(w).p;
    return etat(viser([mel(p[0] + 2.0, p[0] - 1.2, k), p[1] + 0.1, p[2] + 2.4], [mel(p[0] + 1.0, p[0] - 1.4, k), p[1], p[2]], 34, 0.5, 0.32), "jour");
  }),
  P("s02p3", "Les portes s'ouvrent", 1, 9, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(-24.2, 1.1, mel(2.6, 2.0, k)), co(-37.5, 2.6, 0.0), 54, 0.5, 0.4), "jour", { vignette: 0.38 });
  }),
  P("s02p4", "Il brille, elle court", 1, 14, (c) => etat(surBracelet(c, "lila", [2.4, 3.6], 30, [0, 0.1, 1], { sy: 0.32 }), "jour")),
  P("s02p5", "Dans les bras de son père", 1, 18, (c) => {
    const l = A(c, "lila");
    const f = A(c, "pereL");
    const k = lisse(c.p);
    const m = mel3(visageDe(l), visageDe(f, 0.4), 0.5);
    return etat(viser([l.p[0] + mel(2.8, 2.2, k), mel(1.4, 1.5, k), l.p[2] - mel(2.6, 2.3, k)], m, mel(44, 34, k), 0.5, 0.34), "jour");
  }),
  P("s02p6", "Le mien reste noir", 1, 20, (c) => {
    const n = A(c, "nar");
    const k = lisse(c.p);
    const f = visageDe(n);
    const w = poignetG(n).p;
    return etat(viser([n.p[0] + mel(0.9, 0.5, k), mel(1.55, 1.3, k), n.p[2] + mel(2.9, 2.6, k)], mel3(f, w, mel(0.4, 0.9, k)), mel(38, 30, k), 0.42, 0.33), "jour", { vignette: mel(0.38, 0.5, k) });
  }),

  // ================================================================= 3. Le rejet (17,5 – 24,8 s)
  P("s03p1", "Les têtes se tournent", 2, 0, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-8, -10, k), 2.2, -1.5), co(-23, 1.6, -3), 48, 0.5, 0.4), "jour");
  }),
  P("s03p2", "Leurs regards", 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-17, -18.5, k), 3.4, mel(2.2, 1.6, k)), co(-25, 1.2, -3.5), 45, 0.5, 0.4), "jour", { vignette: 0.42 });
  }),
  P("s03p3", "Celui qui pointe", 2, 8, (c) => {
    const k = A(c, "k8");
    return etat(viser(co(-20.2, 1.4, 0.4), [k.p[0], 1.7, k.p[2]], 36, 0.5, 0.32), "jour", { vignette: 0.4 });
  }),
  P("s03p4", "Seul face aux autres", 2, 12, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-12.5, -13.5, k), 2.6, mel(1.8, 1.4, k)), co(-24, 1.2, -2.5), 55, 0.5, 0.42), "jour", { vignette: 0.46 });
  }),
  P("s03p5", "Tu as pris la place", 2, 18, (c) => etat(faceDe(c, "nar", [0.35, 0, 1], [3.2, 2.6], 0.3, 34, 0.34), "jour", { vignette: 0.5 })),
  P("s03p6", "La cantine", 2, 20, (c) => {
    const k = lisse(c.p);
    return etat(viser(ca(mel(-21, -19.5, k), 3.4, -10.5), ca(8, 1.3, 0), 52, 0.5, 0.42), "jour");
  }),
  P("s03p7", "Le plateau reste seul", 2, 24, (c) => {
    const k = lisse(c.p);
    return etat(viser(ca(mel(-15.5, -8, k), mel(6.5, 9.5, k), mel(2.4, 6.5, k)), ca(mel(-15.5, -11, k), 1.0, -1.6), 52, 0.5, 0.4), "jour", { vignette: 0.45 });
  }),

  // ================================================================= 4. Maman ne vient plus (24,8 – 32,8 s)
  P("s04p1", "J'attends sur mon lit", 3, 0, (c) => {
    const k = lisse(c.p);
    return etat(faceDe(c, "nar", [0.9, 0, 0.35], [4.4, 3.6], 0.1, 40, 0.35, 0.5 + 0 * k), "jour", { vignette: 0.42 });
  }),
  P("s04p2", "Trois mois s'effeuillent", 3, 4, (c) => {
    const k = lisse(c.p);
    return etat(viser(cb(mel(-0.6, 1.2, k), 3.9, 4.6), cb(8.8, 3.9, 5.4), 38, 0.5, 0.36), "jour");
  }),
  P("s04p3", "Sous la porte", 3, 7, (c) => {
    const k = lisse(c.p);
    return etat(viser(cb(0.3, mel(0.5, 0.6, k), mel(2.0, 3.4, k)), cb(0.2, 0.7, 8.0), 54, 0.5, 0.42), "jour", { vignette: 0.45 });
  }),
  P("s04p4", "Le dessin", 3, 11, (c) => etat(viser(cb(0.6, 3.0, 3.3), cb(0.65, 0.1, 6.2), 36, 0.5, 0.38), "jour")),
  P("s04p5", "Je les épingle", 3, 15, (c) => {
    const k = lisse(c.p);
    return etat(viser(cb(mel(2.5, 3.2, k), 2.3, -1.8), cb(8.8, 2.2, -3.4), 46, 0.5, 0.38), "jour");
  }),
  P("s04p6", "Les infirmières évitent mon regard", 3, 17, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-5.8, -4.6, k), 1.1, -3.4), co(2.4, 1.7, 0.0), 40, 0.5, 0.42), "jour", { vignette: 0.42 });
  }),
  P("s04p7", "Elle est très occupée", 3, 24, (c) => etat(faceDe(c, "inf1", [-0.9, 0, 0.5], [2.9, 2.4], 0.1, 34, 0.35), "jour", { vignette: 0.48, teinte: ["#9FB6C8", 0.12] })),

  // ================================================================= 5. L'archive (32,8 – 40,9 s)
  P("s05p1", "La nuit, le poste", 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(31, 29, k), 1.7, 3.2), co(22, 1.5, 3.9), 50, 0.5, 0.42), "nuit", { vignette: 0.5 });
  }),
  P("s05p2", "La clé", 4, 4, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(27.5, 25, k), 2.6, -0.5), co(23.3, 1.8, 4.5), 44, 0.5, 0.36), "nuit", { vignette: 0.5 });
  }),
  P("s05p3", "La descente", 4, 8, (c) => {
    const k = lisse(c.p);
    return etat(viser(ar(mel(-33.5, -29, k), hRampe(mel(-33.5, -29, k)) + 1.7, 0.2), ar(mel(-20, -15, k), hRampe(mel(-20, -15, k)) + 1.2, 0), 58, 0.5, 0.45), "archives", { vignette: 0.5 });
  }),
  P("s05p4", "Les classeurs géants", 4, 12, (c) => {
    const k = lisse(c.p);
    return etat(viser(ar(mel(9.6, 11.4, k), 1.3, -4.9), ar(13.2, 1.1, -1.6), 52, 0.5, 0.42), "archives", { vignette: 0.52 });
  }),
  P("s05p5", "La note écrite à la main", 4, 17, (c) => {
    const n = A(c, "nar");
    const note = pw(n, [0, 2.0, 0.82]);
    const k = lisse(c.p);
    return etat(viser([note[0] + mel(0.5, 0.2, k), note[1] + 0.1, note[2] + mel(2.3, 1.8, k)], note, 36, 0.5, 0.33), "archives", { vignette: 0.5 });
  }),
  P("s05p6", "Donneuse : la mère", 4, 23, (c) => {
    const n = A(c, "nar");
    const note = pw(n, [0, 2.0, 0.82]);
    const k = lisse(c.p);
    return etat(viser([note[0] - mel(0.2, 0.7, k), note[1] + 0.2, note[2] + 1.7], mel3(note, [note[0], note[1] - 0.1, note[2]], 0.5), 32, 0.5, 0.32), "archives", { vignette: 0.52 });
  }),
  P("s05p7", "Écrire PERSONNE", 4, 26, (c) => {
    const n = A(c, "nar");
    const note = pw(n, [0, 2.0, 0.82]);
    const k = lisse(c.p);
    return etat(viser([note[0] + 0.3, note[1] + 0.15, note[2] + mel(1.6, 1.15, k)], [note[0], note[1] - 0.15, note[2]], 32, 0.5, 0.3), "archives", { vignette: 0.55 });
  }),

  // ================================================================= 6. La phrase de maman (40,9 – 49,1 s)
  P("s06p1", "Au dos de la note", 5, 0, (c) => {
    const n = A(c, "nar");
    const note = pw(n, [0, 2.0, 0.82]);
    const k = lisse(c.p);
    return etat(viser([note[0] - 0.6, note[1] + 0.35, note[2] + mel(2.2, 1.8, k)], note, 36, 0.5, 0.33), "archives", { vignette: 0.5 });
  }),
  P("s06p2", "Il ne me doit rien", 5, 7, (c) => {
    const n = A(c, "nar");
    const note = pw(n, [0, 2.0, 0.82]);
    const k = lisse(c.p);
    return etat(viser([note[0] + mel(0.2, -0.3, k), note[1] + 0.1, note[2] + mel(1.9, 1.5, k)], [note[0], note[1] - 0.05, note[2]], 32, 0.5, 0.32), "archives", { vignette: 0.52 });
  }),
  P("s06p3", "Je comprends", 5, 13, (c) => etat(faceDe(c, "nar", [0.15, 0, 1], [2.0, 1.6], 0.1, 30, 0.34), "archives", { vignette: 0.55 })),
  P("s06p4", "Le souvenir", 5, 24, (c) => {
    const k = lisse(c.p);
    return etat(viser(so(mel(0.8, -0.4, k), mel(5.4, 4.8, k), mel(7.4, 6.2, k)), so(0, 1.7, -1.4), 54, 0.5, 0.42), "souvenir", { vignette: 0.35, teinte: ["#FFC27A", 0.28], flash: ["#FFE9CC", 0.08] });
  }),
  P("s06p5", "La moitié de son foie", 5, 31, (c) => {
    const k = lisse(c.p);
    return etat(viser(so(mel(-1.4, 1.0, k), mel(5.0, 4.5, k), 3.8), so(0, 1.8, -0.9), 42, 0.5, 0.36), "souvenir", { vignette: 0.38, teinte: ["#FFC27A", 0.3], flash: ["#FFE9CC", 0.1] });
  }),
  P("s06p6", "Elle a demandé qu'on me le cache", 5, 35, (c) => etat(faceDe(c, "nar", [0.1, 0, 1], [2.0, 1.6], 0.15, 28, 0.34), "archives", { vignette: 0.58 })),

  // ================================================================= 7. L'aile B (49,1 – 57,4 s)
  P("s07p1", "La course dans le couloir qui s'allonge", 6, 0, (c) => {
    const n = A(c, "nar");
    const k = lisse(c.p);
    const d = mel(3.6, 13, k);
    const fov = 2 * Math.atan(Math.tan((54 * PI) / 360) * (3.6 / d)) * (180 / PI);
    return etat(viser([n.p[0] + d, 1.0, 0.0], [n.p[0], 1.6, 0], fov, 0.5, 0.4), "aile", { vignette: 0.5 });
  }),
  P("s07p2", "La dernière porte", 6, 5, (c) => {
    const n = A(c, "nar");
    return etat(viser(ai(Math.min(AI.X1 - 5.5, n.p[0] - 3.2), 1.3, 0.7), ai(AI.X1, 2.4, 0), 50, 0.5, 0.4), "aile", { vignette: 0.52 });
  }),
  P("s07p3", "Maman dort, branchée", 6, 7, (c) => {
    const k = lisse(c.p);
    return etat(viser(ma(mel(-7.2, -6.2, k), 3.0, 5.2), ma(0.6, 1.8, -5.3), 56, 0.5, 0.42), "chevet", { vignette: 0.48 });
  }),
  P("s07p4", "Plus maigre", 6, 11, (c) => {
    const f = visageDe(A(c, "maman"), 0.4, 0.3);
    const k = lisse(c.p);
    return etat(viser([f[0] + mel(2.6, 2.0, k), f[1] + 1.6, f[2] + mel(2.6, 2.0, k)], f, 32, 0.5, 0.34), "chevet", { vignette: 0.5 });
  }),
  P("s07p5", "Mes souvenirs", 6, 16, (c) => etat(faceDe(c, "nar", [-1, 0, 0.35], [3.3, 2.7], 0.5, 36, 0.35), "chevet", { vignette: 0.5 })),
  P("s07p6", "Elle n'était pas occupée", 6, 17, (c) => {
    const k = lisse(c.p);
    return etat(viser(ma(mel(3.6, 3.2, k), 1.8, -7.0), ma(0, 2.1, 9.6), 50, 0.5, 0.4), "chevet", { vignette: 0.52 });
  }),
  P("s07p7", "Sa main dans la mienne", 6, 21, (c) => {
    const k = lisse(c.p);
    return etat(viser(ma(mel(2.4, 1.6, k), 4.0, -3.4), ma(0.5, 1.9, -5.8), 40, 0.5, 0.38), "chevet", { vignette: 0.5 });
  }),
  P("s07p8", "À deux couloirs de moi", 6, 24, (c) => {
    const k = lisse(c.p);
    const d = mel(2, 16, k);
    const fov = 2 * Math.atan(Math.tan((50 * PI) / 360) * (2 / d)) * (180 / PI) + 12;
    return etat(viser(ai(AI.X1 - 2.5 + d, 1.8, 0.3), ai(AI.X1 - 60, 2.3, 0), fov, 0.5, 0.42), "aile", { vignette: 0.55 });
  }),

  // ================================================================= 8. Son bracelet (57,4 – 64,7 s)
  P("s08p1", "Son poignet", 7, 0, (c) => etat(surBracelet(c, "maman", [2.6, 2.0], 28, [0, 1, 0.6], { sy: 0.32 }), "chevet", { vignette: 0.5 })),
  P("s08p2", "La seule lumière", 7, 4, (c) => {
    const k = lisse(c.p);
    return etat(viser(ma(mel(3.8, 2.6, k), 5.6, mel(-1.6, -2.2, k)), ma(0.4, 1.4, -5.8), 54, 0.5, 0.45), "chevet", { vignette: 0.45 });
  }),
  P("s08p3", "MON FILS", 7, 6, (c) => etat(surBracelet(c, "maman", [2.2, 1.7], 28, [0, 1.2, 0.7], { sy: 0.31 }), "chevet", { vignette: 0.48 })),
  P("s08p4", "Elle ouvre les yeux", 7, 13, (c) => {
    const f = visageDe(A(c, "maman"), 0.4, 0.4);
    const k = lisse(c.p);
    return etat(viser([f[0] + 0.5, f[1] + mel(1.7, 1.4, k), f[2] + mel(2.2, 1.7, k)], f, 28, 0.5, 0.34), "chevet", { vignette: 0.5 });
  }),
  P("s08p5", "Mon visage", 7, 17, (c) => etat(faceDe(c, "nar", [1, 0, 0.5], [3.2, 2.6], 0.4, 34, 0.35), "chevet", { vignette: 0.5 })),
  P("s08p6", "Tu ne me dois rien", 7, 24, (c) => {
    const f = visageDe(A(c, "maman"), 0.4, 0.4);
    const k = lisse(c.p);
    return etat(viser([f[0] - 0.4, f[1] + 1.5, f[2] + mel(2.0, 1.5, k)], f, 26, 0.5, 0.34), "chevet", { vignette: 0.48 });
  }),

  // ================================================================= 9. Le stylo (64,7 – 73,3 s)
  P("s09p1", "PERSONNE barré", 8, 0, (c) => etat(surBracelet(c, "nar", [2.2, 1.7], 26, [-0.5, 1, 0.4], { sy: 0.32 }), "chevet", { vignette: 0.46 })),
  P("s09p2", "MAMAN", 8, 5, (c) => etat(surBracelet(c, "nar", [1.9, 1.5], 24, [-0.5, 1, 0.4], { sy: 0.32, dec: [0.1, 0, 0] }), "chevet", { vignette: 0.44 })),
  P("s09p3", "Aussi fort que le sien", 8, 8, (c) => {
    const a = poignetG(A(c, "nar")).p;
    const b = poignetG(A(c, "maman")).p;
    const m = mel3(a, b, 0.5);
    const k = lisse(c.p);
    return etat(viser(ma(mel(1.2, 2.4, k), mel(3.2, 3.6, k), mel(-3.4, -2.6, k)), m, 42, 0.5, 0.33), "chevet", { vignette: 0.42 });
  }),
  P("s09p4", "L'étreinte", 8, 12, (c) => {
    const k = lisse(c.p);
    return etat(viser(ma(mel(4.4, 3.6, k), 2.6, mel(-2.8, -2.2, k)), ma(0.9, 2.3, -5.8), 44, 0.5, 0.36), "chevet", { vignette: 0.42 });
  }),
  P("s09p5", "Ils me regardent autrement", 8, 17, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-12.5, -13.5, k), 1.5, 3.1), co(-21, 1.8, -0.4), 50, 0.5, 0.38), "or", { vignette: 0.32, flash: ["#FFE2A0", 0.12] });
  }),
  P("s09p6", "Le couloir doré", 8, 22, (c) => {
    const k = lisse(c.p);
    return etat(viser(co(mel(-3.5, -8.5, k), mel(2.3, 2.0, k), mel(3.4, 2.5, k)), co(-20.5, 2.1, 0.0), mel(56, 44, k), 0.5, 0.38), "or", { vignette: 0.3, teinte: ["#FFC24A", 0.12] });
  }),
];
void [entre, TIROIR];
