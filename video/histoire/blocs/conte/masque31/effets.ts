/** « Règle n°31 » (masque31) — ce qui bouge : les casiers qui battent, le masque qui fonce sur nous, les papiers de pensées, les reflets dans la glace (symétriques, puis dorés), le panneau qui pivote, les masques du mur, les bords du masque. PUR. */
import { eclats, poussiere, rai } from "../atelier/decors";
import { bx, cy, liste, pq, repereEcran, type ListeO } from "../atelier/dessin";
import type { ActeurM } from "../atelier/persos";
import { mainDe } from "../physique/mouvement";
import { pt, tr } from "../fleurs/poses";
import { PLB, derriere, linaOr, tMoq } from "./acteurs";
import { BANC, CJ, E, H, oeil, LMIR, LTOUCHE, PANNEAU, PI, PX, PY, VIDE, XM, ZC, ZM, alea, bords, borne, caseMur, battement, dansGlace, fen, forceBat, k01, lisse, mel, or, refl, t, type Donnees, type V3 } from "./histoire";
import { casier, cases, rangee } from "./lieux";
import { M_JADE, M_LINA, N, auSol, bordsMasque, dessine, halo, masque, paillettes, papiers, pluie, reflet, rep, type Cam, type Masque, type Papier, type Sq } from "./objets";
import { texRegle, type Motif } from "./toile";
import { POINT } from "./acteurs";

export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), pl = T >= 200 ? "minute" : H.seg(d, T);
  if (ou === "vest") {
    const F = forceBat(d, T), fuite = pl === "voix" || pl === "dedans" || pl === "nulle" || pl === "vite" ? 1 : 0, jo = pl === "pose" ? 1.7 : pl === "dehors" ? 1.1 : pl === "vestiaire" ? 0.4 : pl === "depasse" ? 0.4 + 0.24 * k01(T, e.sort, e.sort + 0.3) : pl === "minute" || pl === "lareine" ? 0.95 : 0.12;
    rangee(L, (i) => (i === CJ ? jo + 0.3 * fuite : fuite * (0.2 + 0.1 * Math.sin(T * 5 + i * 2)) + 0.05 * F * battement(T)), (i) => F * 0.075 * battement(T - 0.018 * Math.abs(i - 2.5)));
  }
  if (ou === "rueFin") { const a = 0.12 + (pl === "abonne" ? 0 : PI * lisse(borne((T - e.pan) / 0.7))) + (T > e.pan + 0.7 ? 0.12 * Math.exp(-(T - e.pan - 0.7) / 0.25) * Math.sin((T - e.pan - 0.7) * 14) : 0), M = rep(PANNEAU, a); cy(L, [PANNEAU[0], 1.95, PANNEAU[2]], [0.15, 3.9, 0.15], "#6A6E76", "metal", undefined, null, undefined, "poteau"); bx(L, [0, 2.62, 0], [2.04, 2.37, 0.18], "#E8E4DA", "tole", undefined, M, undefined, "panneau"); pq(L, [0, 2.62, 0.101], [1.92, 2.25], texRegle("31"), { M, rug: 0.5 }); pq(L, [0, 2.62, -0.101], [1.92, 2.25], texRegle("32", true), { M, rug: 0.5, r: [0, PI, 0] }); }
  if (ou === "mur") { const p = caseMur(...VIDE), g = k01(T, e.allume - 0.05, e.allume + 0.3); casier(L, tr(null, [p[0], p[1] - PY / 2 + 0.03, p[2]]), PX, PY, 0.8, { k: 0.35 + 1.25 * lisse(k01(T, e.allume - 0.35, e.allume + 0.05)), c: "#45C6B8", solide: false, dedans: "#FFD070", lum: 0.25 + 0.6 * g }); }
  return L;
}

// ------------------------------------------------------------------ Le masque qui arrive
/** Il fonce droit sur l'objectif ; au dernier moment l'image passe par le trou de l'œil. */
function arrivee(L: ListeO, T: number, fin: number, cam: Cam): void {
  if (T >= fin) return; const k = borne(T / fin), D = 0.13 + 2.45 * (1 - k ** 1.25), w = 1 - k, W = 2 * D * Math.tan((cam.fov * PI) / 360) * (9 / 16), z = lisse(k01(k, 0.45, 1));
  const M = tr(repereEcran(cam, D, 0.5 + 0.03 * Math.sin(T * 9) * w, 0.47 + 0.03 * z, 1 / W, 1), [-0.138 * z, -0.037 * z, 0], [0.1 * w * Math.sin(T * 14), 0.24 * w * Math.cos(T * 11), -0.2 * w]); masque(L, M, M_JADE, { flotte: 1, T });
}
const MUR: Masque[] = ([["ovale", "fleur", "#F0803A"], ["rond", "goutte", "#5AC0E8"], ["long", "coeur", "#F0508A"], ["carre", "eclair", "#3E8AE8"], ["ovale", "lune", "#7A8AE8"], ["angle", "carreaux", "#2FA38A"], ["rond", "papillon", "#A66AE0"], ["ovale", "moustache", "#8A6A4A"], ["carre", "soleil", "#E8902A"], ["rond", "feuille", "#5EB04A"]] as Array<[Masque["forme"], Motif, string]>).map(([forme, motif, bord]) => ({ forme, motif, bord }));

export function effets(d: Donnees, T: number, cam: Cam, ou: string, A: ActeurM[]): ListeO {
  const L = liste(); if (T >= 200) return mini(L, T, cam, A);
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), P: Papier[] = [], tetes: Array<[V3, number]> = [];
  if (ou === "vest") glace(L, d, T, cam, A, pl, tetes);
  switch (pl) {
    case "pose": arrivee(L, T, e.entre, cam); P.push(...pluie(T, [-0.2, 2.5, -1.55], [4.6, 4.6, 0.9], 18, { v: 1.5, g: 3 })); break;
    case "dehors": P.push(...pluie(T, [0, 2.5, -1.45], [4.4, 4.6, 0.8], 16, { v: 1.3, g: 3 }), ...pluie(T, [0, 2.4, 0.7], [3.4, 4.8, 0.8], 6, { v: 1.4, g: 40 })); break;
    case "entend": P.push(...pluie(T, [0, 2.6, -1.0], [4.0, 4.6, 1.6], 20, { v: 1.1, g: 8, taille: 0.7 })); break;
    case "vestiaire": case "depasse": { const s = pl === "depasse" ? k01(T, e.sort, e.sort + 0.35) : 0, w = Math.sin(T * 13) * Math.exp(-Math.max(0, T - e.sort - 0.3) / 0.35) * s; masque(L, tr(null, [0.0 + 0.1 * s, 1.98 + 0.03 * Math.sin(T * 3), ZC + 0.02 + 0.24 * s], [0, 0.5, -0.12 + 0.14 * w]), M_JADE, { creux: true }); halo(L, [0.0, 2.0, ZC - 0.25], cam.pos, 1.5 + s, 0.3 + 0.2 * s); if (s > 0) paillettes(L, T, [0.1, 1.6, ZC + 0.25], 0.5, 0.9, 12, s); break; }
    case "lareine": if (T > e.reine) paillettes(L, T, [A[0].p[0], 1.9, A[0].p[2]], 0.75, 1.2, 14, k01(T, e.reine, e.reine + 0.2)); break;
    case "voix": case "dedans": P.push(...pluie(T, [-0.6, 2.6, -1.35], [4.6, 4.8, 0.7], 22, { v: 1.15, t0: e.ecoute - 0.5, g: 11, taille: 0.66 })); break;
    case "nulle": P.push(...pluie(T, [0.1, 2.6, -1.3], [4.4, 4.8, 0.7], 26, { v: 1.7, t0: c - 1.7, g: 21, taille: 0.8, mot: 0 }), ...pluie(T, [0.1, 2.6, 0.7], [3.6, 4.8, 0.6], 8, { v: 1.8, t0: c - 1.7, g: 61, taille: 0.7, mot: 0 })); auSol(L, [0, 0, 0.35], [4, 1.9], 15, 1, 5); break;
    case "vite": { for (let i = 0; i < 24; i++) { const u = i / 24, a = i * 2.4 + (T - c) * (3.6 + 1.2 * alea(i)), r = 1.35 + 0.75 * alea(i * 3); P.push({ p: [0.1 + Math.sin(a) * r, 0.25 + 3.7 * u + 0.15 * Math.sin(T * 4 + i), -0.3 + Math.cos(a) * r * 0.85], r: [0.2 * Math.sin(T * 5 + i), 0.5 * Math.sin(T * 4 + i), 0.35 * Math.sin(T * 6 + i * 2)], s: 0.72, k: i % 3 ? 2 : 4 }); } auSol(L, [0, 0, 0.35], [4, 1.9], 22, 1, 5); break; }
    case "ilsvont": case "blague": P.push(...pluie(T, [0.1, 2.7, -0.6], [4.2, 4.4, 2.6], pl === "blague" ? 14 : 18, { v: 0.95, g: 31, taille: 0.75, mot: pl === "ilsvont" ? 1 : undefined })); break;
    case "peur2": { const u = tMoq(d, T); void u; P.push(...pluie(T, [0.95, 2.4, 1.0], [4.0, 4.4, 1.2], 16, { v: 0.9, g: 71, taille: 0.6, ry: PI })); break; }
    case "journee": { const m = A[0].p; for (let i = 0; i < 9; i++) { const q = i / 9, x = m[0] - 0.9 - 1.9 * q; P.push({ p: [x, Math.max(0.08, 2.35 - 1.9 * q + 0.16 * Math.sin(T * 5 + i)), m[2] - 0.25 + 0.4 * Math.sin(i * 2.2)], r: [0.4 * Math.sin(T * 6 + i), 0.4 * Math.sin(T * 5 + i), 0.5 * Math.sin(T * 4 + i * 2)], s: 0.55, k: i }); } break; }
    case "jours": auSol(L, [BANC[0], 0, BANC[2] + 1.3], [4.2, 1.5], 13, 1, 9); break;
    case "repeter": { const b = A[0], q = pt(b.sq.tete, [0, 0.3, 0.9]); for (let i = 0; i < 26; i++) { const w = (T - e.crie + 0.35) * 0.95 - i * 0.055, u = w - Math.floor(Math.max(0, w)); if (w < 0) continue; const a = -1.5 + 3.0 * alea(i * 3), r = 0.35 + 2.7 * u; P.push({ p: [q[0] + Math.sin(a) * r, q[1] + 1.35 * Math.sin(PI * u * 0.8) - 1.7 * u * u + 0.4 * (alea(i) - 0.4), q[2] - 0.5 + Math.cos(a) * r * 0.55], r: [0.3 * Math.sin(T * 6 + i), 0.5 * Math.sin(T * 4 + i), 0.5 * Math.sin(T * 5 + i * 2)], s: 0.6 * borne(u * 7), k: i }); } break; }
    case "quoi": case "thon": case "bizarre": case "ri": { // les deux masques, accrochés aux deux bouts du dossier ; papiers oubliés, petites paillettes quand elle rit
      masque(L, tr(null, [PLB[0] - 0.7, 0.98, BANC[2] - 0.32], [-0.2, 0.12, 0.1], 0.72), M_LINA, { creux: true }); masque(L, tr(null, [BANC[0] + 1.38, 0.98, BANC[2] - 0.32], [-0.2, -0.12, -0.1], 0.72), M_JADE, { creux: true }); const r = pl === "ri" ? k01(T, e.ri, e.ri + 0.4) : 0; if (r > 0) paillettes(L, T, [BANC[0] + 0.6, 0.7, BANC[2]], 1.0, 2.4, 26, 1.1 * r); break; }
    case "abonne": { const V = liste(); eclats(V, T, c + 0.25, [0, 3.7, -2.9], { n: 70, v: 3.4, c: ["#E2506A", "#FFC61E", "#2FB3A6", "#7A8AE8", "#FFFDF4"], k: "papier", e: 0.13, sol: 0, dir: [0, 0.5, 0.2] }); sansCacher(L, V, cam, A); break; }
    case "question": {
      const pe = lisse(k01(T, e.penchent, e.penchent + 0.35)); cases().forEach(([i, j]) => { if (i === VIDE[0] && j === VIDE[1]) return; const p = caseMur(i, j), g = i * 3 + j * 7, m = MUR[(g + 20) % 10], s = lisse(k01(T, c - 0.3 + 0.05 * alea(g), c + 0.2 + 0.35 * alea(g + 1))), z = 0.02 + 0.3 * s + 0.1 * pe, ax = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]); masque(L, tr(null, [p[0] + 0.1, p[1] + 0.02 + 0.025 * Math.sin(T * 2.4 + g), p[2] + z], [-0.05, mel(0.5, ax, s) + 0.06 * Math.sin(T * 1.7 + g), (0.1 + 0.17 * pe) * (g % 2 ? 1 : -1)], 0.94), m); });
      const p = caseMur(...VIDE), g = k01(T, e.allume, e.allume + 0.3), f = fen(T, e.penchent + 0.2, e.penchent + 0.5, d.fin, d.fin + 1); halo(L, [p[0], p[1], p[2] + 0.12], cam.pos, 1.5 + 0.7 * f, 0.5 * g); if (g > 0) paillettes(L, T, [p[0], p[1] - 0.5, p[2] + 0.25], 0.42, 1.2, 18, g * (0.8 + 0.5 * f)); break;
    }
    default: break;
  }
  if (ou === "vest") { if (pl !== "yeux" && pl !== "vois" && pl !== "derriere" && pl !== "aimerais") rai(L, [-4.4, 5.2, 1.7], [-0.6, 0, 0.2], 0.9, cam.pos, 0.12); poussiere(L, T, { c: [-0.4, 2.2, 0], s: [7, 4, 3.6] }, 30, "#FFE8B8", 1.0); }
  if (P.length) papiers(L, P, cam, A, tetes);
  bordsMasque(L, cam, T, bords(d, T), pl === "vois" ? or(d, T) : pl === "yeux" ? 0.6 * k01(T, c + 0.3, e.or) : 0);
  return L;
}
/** Rien ne passe devant un visage : les confettis qui couperaient la ligne caméra → tête sont retirés. */
function sansCacher(L: ListeO, src: ListeO, cam: Cam, A: ActeurM[]): void {
  const T3 = A.map((a) => [pt(a.sq.tete, [0, 0.42, 0]), 0.66 * (a.ech ?? 1)] as const);
  for (const x of src.b) { const m = x.m.elements, dz = m[14] - cam.pos[2]; if (!T3.some(([q, r]) => { const k = (q[2] - cam.pos[2]) / (Math.abs(dz) < 1e-3 ? 1e-3 : dz); return k > 0.96 && Math.hypot(cam.pos[0] + (m[12] - cam.pos[0]) * k - q[0], cam.pos[1] + (m[13] - cam.pos[1]) * k - q[1]) < r + 0.09 * k; })) L.b.push(x); }
}

// ------------------------------------------------------------------ La glace
/** Lumière d'or derrière la fille du reflet : elle ne touche jamais son visage. */
function dore(L: ListeO, T: number, p: V3, cam: Cam, k: number, vue = 1): void {
  if (k < 0.05) return; const z = p[2] - 0.9; halo(L, [p[0], 1.9, z], [cam.pos[0], 0, 40], 4.6, 0.6 * k * vue); halo(L, [p[0], 2.3, z - 0.3], [cam.pos[0], 0, 40], 7.5, 0.4 * k * vue);
  for (let i = 0; i < 5; i++) { const a = -0.9 + 0.45 * i + 0.05 * Math.sin(T * 0.8 + i); rai(L, [p[0] + Math.sin(a) * 4.2, 2.1 + Math.cos(a) * 3.6, z - 0.4], [p[0], 1.9, z - 0.4], 0.5, cam.pos, 0.2 * k); }
  paillettes(L, T, [p[0], 0.2, p[2] - 1.15], 0.85, 3.4, 34, 1.15 * k); for (const s of [-1, 1]) { const w = Math.max(0, Math.sin(T * 3.1 + s * 1.4)); halo(L, [p[0] + 0.24 * s, 0.2, p[2] + 0.5], cam.pos, 0.35 + 0.25 * w, (0.25 + 0.4 * w) * k); }
}
function glace(L: ListeO, d: Donnees, T: number, cam: Cam, A: ActeurM[], pl: string, tetes: Array<[V3, number]>): void {
  const e = E(d), k = or(d, T), va = (a: ActeurM) => { dessine(L, a, T); tetes.push([pt(a.sq.tete, [0, 0.46, 0]), 0.6]); };
  if (pl === "yeux" || pl === "vois") { // vu de l'intérieur du masque : le reflet se tient juste en face, à la même distance que nous
    const p = dansGlace(d, T), nu = pl === "vois" && T >= e.or + 0.02; dore(L, T, p, cam, k); if (nu) va(linaOr(p, 0, T)); else va(masquee(p, T));
    if (nu) { const V = liste(); eclats(V, T, e.or + 0.02, [p[0], 1.9, p[2] - 0.75], { n: 46, v: 3.2, c: ["#FFE08A", "#FFF6D0", "#F2BC34"], k: "lum", e: 0.07, sol: 0, dir: [0, 0.4, -0.2], g: 7, temps: 0.8 }); L.b.push(...V.b.map((q) => ({ ...q, lum: 1.2 }))); }
    return;
  }
  if (pl === "elle" || pl === "aimerais") { const p = refl(LMIR); dore(L, T, p, cam, 1, pl === "elle" ? 0.5 : 0.8); va(linaOr(p, 0.05, T)); return; }
  if (pl === "copine") { const p = refl(LTOUCHE), g = lisse(k01(T, e.touche - 0.2, e.touche + 0.3)); dore(L, T, p, cam, 1, 0.5); va(linaOr(p, -0.1, T, g > 0.02 ? { main: refl(POINT).map((x, i) => mel([p[0] - 0.5, 1.1, p[2] + 0.35][i], x, g)) as V3, doux: 0 } : {})); halo(L, [POINT[0], POINT[1], ZM + 0.02], cam.pos, 0.9, 0.5 * k01(T, e.touche + 0.25, e.touche + 0.5)); return; }
  if (pl === "enleve" && T < e.baisse + 0.3) { const p = refl(LMIR); dore(L, T, p, cam, k, 0.5); va(linaOr(p, 0.1, T)); return; }
  if (pl === "enleve") dore(L, T, refl(LMIR), cam, k, 0.5);
  if (pl === "derriere") { const o = oeil(d, T); for (const a of derriere(d, T, [o[0], 0, o[2]])) va(reflet(a)); return; }
  for (const a of A) va(reflet(a));
}
/** Le reflet ordinaire de Lina, masquée, vu de ses propres yeux. */
const masquee = (p: V3, T: number): ActeurM => refletMasque(p, T);
import { face2glace } from "./acteurs";
function refletMasque(p: V3, T: number): ActeurM { const a = reflet(face2glace(T)); const { sq: _s, ...r } = a; void _s; return remettre(r as ActeurM, p); }
import { squelette } from "../physique/mouvement";
const remettre = (a: ActeurM, p: V3): ActeurM => ({ ...a, p, ry: 0, sq: squelette(p, 0, a.pose, a.ech ?? 1) });

// ------------------------------------------------------------------ Miniatures
function mini(L: ListeO, T: number, cam: Cam, A: ActeurM[]): ListeO {
  if (T >= 210) { const p = refl(LMIR); dore(L, T, p, cam, 1); dessine(L, linaOr(p, 0.02, T), T); }
  else papiers(L, pluie(T, [-0.4, 2.6, -1.5], [4.2, 4.6, 0.7], 26, { v: 0.6, g: 3, taille: 0.7 }), cam, A);
  return L;
}
export { ZC, XM, mainDe, t, type Sq, N };
