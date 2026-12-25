/**
 * « Règle n°32 » (regle-vu) — la foule des « vus » : où est chacun, ce qu'il regarde, à chaque instant. PUR.
 * Les 46 du père portent les numéros 0 à 45 (0 = le plus vieux, 1 = celui à lunettes) ; ceux des autres habitants commencent à 100.
 * Toute fermeture vient de `paupiere` (histoire.ts) : aucun autre endroit du monde n'écrit `ferme`.
 */
import { E, H, H_BANC, J_DAME, J_FACTEUR, J_VEDETTE, NVUS, PI, alea, borne, fen, k01, lampion, lisse, mel, paupiere, type Donnees, type V3 } from "./histoire";
import { parcouru, suit } from "../physique/mouvement";
import { RV, surSol, vers, type Vu } from "./objets";

type Brut = Omit<Vu, "ferme" | "lampion"> & { cible?: V3 };
/** Il regarde sa cible, mais reste un peu ouvert vers la caméra : on voit toujours où il regarde. */
const ouvert = (p: V3, ry: number, cam?: V3): number => { if (!cam) return ry; const a = vers(p, cam).ry, x = Math.atan2(Math.sin(ry - a), Math.cos(ry - a)); return a + 1.25 * Math.tanh(x / 1.25); };
const fini = (d: Donnees, T: number, v: Brut, cam?: V3): Vu => { const { cible, ...r } = v; const o = cible ? vers(v.p, cible) : undefined; return { ...r, ry: o ? ouvert(v.p, o.ry, cam) : v.ry, rx: v.rx ?? o?.rx, ferme: paupiere(d, T, v.i), lampion: lampion(d, T, v.i) }; };
const hop = (T: number, i: number, a = 0.03) => a * Math.abs(Math.sin(T * (2.1 + 0.9 * alea(i * 3)) + i * 1.7));

// ------------------------------------------------------------------ Le fil électrique : cinq fils, 46 yeux (10 + 9 + 9 + 9 + 9)
export const FILS = { z: 12, y: [8.2, 6.9, 5.6, 4.3, 3.0], n: [10, 9, 9, 9, 9], dx: 0.72, creux: 0.16 };
export const surFil = (i: number): V3 => { let k = i, r = 0; while (k >= FILS.n[r]) k -= FILS.n[r++]; const n = FILS.n[r], x = (k - (n - 1) / 2) * FILS.dx, u = x / 5.6 + 0.5; return [x, FILS.y[r] - FILS.creux * 4 * u * (1 - u) + 0.41, FILS.z]; };
/** L'abribus, le soir : 46 places autour de Samir (toit, fils, dossier, trottoir, poubelle, boîte à lettres). */
const range = (n: number, dx: number) => Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * dx);
const DOS = H_BANC + 1.0;
export const TOIT = 3.62, FIL1 = 5.05, FIL2 = 5.95;
export const PLACE: ReadonlyArray<{ p: V3; e: number }> = (() => {
  const P: Array<[V3, number]> = [
    [[0.22, DOS, -0.6], 0.92], [[0.68, H_BANC, 0.1], 0.86], [[1.7, 0, 0.25], 0.78], [[1.72, 0, 1.05], 0.95],
    [[1.2, H_BANC, 0.08], 0.78], [[0.76, DOS, -0.6], 0.8], [[1.25, DOS, -0.6], 0.86], [[-1.28, DOS, -0.6], 0.82],
    ...range(8, 0.6).map((x, k): [V3, number] => [[x, TOIT, 0.62], 0.78 + 0.12 * alea(k + 3)]),
    ...range(10, 0.6).map((x, k): [V3, number] => [[x, FIL1 - 0.05 * (1 - (x / 2.8) ** 2), -1.5], 0.76 + 0.12 * alea(k + 11)]),
    ...range(9, 0.62).map((x, k): [V3, number] => [[x, FIL2 - 0.05 * (1 - (x / 2.8) ** 2), -1.5], 0.76 + 0.12 * alea(k + 31)]),
    [[-2.42, 0, 0.3], 0.86], [[-1.55, 0, 0.2], 0.78], [[-2.55, 0, 1.25], 0.98], [[2.35, 0, 0.3], 0.86], [[2.55, 0, 1.25], 0.98], [[-1.75, 0, 1.0], 0.95],
    [[-2.3, 1.16, -0.55], 0.84], [[2.95, 1.36, -0.55], 0.84], [[-0.62, 4.32, 0.1], 0.72], [[0, 4.32, 0.1], 0.72], [[0.62, 4.32, 0.1], 0.72],
  ];
  return P.map(([p, e]) => ({ p: [p[0], surSol(p[1], e), p[2]] as V3, e }));
})();
if (PLACE.length !== NVUS) throw new Error(`vu : ${PLACE.length} places au lieu de ${NVUS}`);

/** Où montent les lampions : semés dans le ciel de la rue tel qu'on le voit du trottoir d'en face (`OEIL`), sept colonnes, plus ou moins loin. */
const OEIL: V3 = [0.4, 2.5, 12.2];
/** Le n° 1 passerait devant l'enseigne de l'arrêt : il se range à gauche. */
const CIEL = (i: number): V3 => { if (i === 1) return [-1.95, 4.3, 0.44]; const c = i % 7, r = Math.floor(i / 7), z = mel(-8.5, 0.6, alea(i * 5 + 1)), D = OEIL[2] - z; return [OEIL[0] + mel(-0.225, 0.225, (c + 0.22 + 0.56 * alea(i * 7)) / 7) * D, OEIL[1] + mel(0.12, 0.325, (r + 0.2 + 0.6 * alea(i * 11 + 2)) / 7) * D, z]; };
export const DOTS: ReadonlyArray<V3> = [[0.24, 2.36, 1.75], [0.92, 2.36, 1.75], [1.6, 2.36, 1.75]];
/** Trajectoire d'un lampion depuis sa place : il s'arrache doucement, monte droit, puis dérive. */
export function vol(d: Donnees, T: number, i: number): { p: V3; e: number } {
  const e = E(d), pl = H.seg(d, T), q = PLACE[i], l = lampion(d, T, i), u = Math.max(0, T - depart(d, i)), bob = 0.1 * Math.sin(T * 0.9 + i * 1.3);
  if (l <= 0) return { p: q.p, e: q.e };
  // les trois du trottoir : les trois petits points (jusqu'à la réponse du père), ils montent et descendent l'un après l'autre
  if (i >= 1 && i <= 3 && (pl === "effet" || pl === "points" || pl === "longtemps")) {
    const j = i - 1, D = DOTS[j], k = lisse(borne(u / 1.1)), w = 0.2 * Math.max(0, Math.sin((T - e.e0) * 3.5 - j * 0.95)) * k;
    return { p: [mel(q.p[0], D[0], lisse(borne((u - 0.15) / 1.0))), mel(q.p[1], D[1], k) + w, mel(q.p[2], D[2] + 0.35 * Math.sin(PI * borne(u / 1.1)), k)], e: mel(q.e, 0.66, k) };
  }
  // le plus vieux reste sous l'abri, comme une lampe
  if (i === 0) { const a = lisse(borne(u / 1.0)), b = lisse(borne((u - 0.6) / 1.4)); return { p: [mel(q.p[0], -1.5, b), mel(q.p[1], 2.84, a) + 0.4 * bob * a, mel(q.p[2], 0.3, b)], e: mel(q.e, 0.8, a) }; }
  // ceux du trottoir et du banc sortent d'abord de sous le toit, par le côté
  if (q.p[1] < 3.2) { const G = CIEL(i), W: V3 = [Math.sign(q.p[0]) * 2.72, 2.3, mel(q.p[2], -0.1, 0.6)], a = lisse(borne(u / 1.1)), b = lisse(borne((u - 0.85) / 2.4)); return { p: [mel(mel(q.p[0], W[0], a), G[0], b), mel(mel(q.p[1], W[1], a), G[1], b) + bob * b, mel(mel(q.p[2], W[2], a), G[2], b)], e: mel(q.e, 1.0, a) }; }
  const F = CIEL(i), m = 1 - Math.exp(-u / 1.1), n = lisse(borne((u - 0.3) / 2.6));
  return { p: [mel(q.p[0], F[0], n) + 0.12 * Math.sin(T * 0.6 + i), mel(q.p[1], F[1], m) + bob * m, mel(q.p[2], F[2], n)], e: mel(q.e, 1.0, m) };
}
/** Instant où la paupière n° `i` est close : le lampion se détache. */
const depart = (d: Donnees, i: number): number => departs(d)[i];
const md = new WeakMap<Donnees, number[]>();
function departs(d: Donnees): number[] { let r = md.get(d); if (!r) { r = Array.from({ length: NVUS }, (_, i) => { let a = E(d).e0, b = E(d).e1 + 3; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (paupiere(d, m, i) > 0.995) b = m; else a = m; } return b; }); md.set(d, r); } return r; }

// ------------------------------------------------------------------ La douche, le bus, le calendrier
/** Le tabouret où est posé le cartable. */
export const CART: V3 = [2.62, 0.52, 0.2];
export const TRINGLE = 3.05;
export const DOUCHE: ReadonlyArray<{ p: V3; e: number }> = [...range(7, 0.47).map((x, k) => ({ p: [x, TRINGLE + 0.1 + 0.05 * alea(k), -1.06] as V3, e: 0.68 })), ...range(5, 0.5).map((x, k) => ({ p: [x, TRINGLE + 0.56 + 0.05 * alea(k + 9), -1.5] as V3, e: 0.68 }))];
/** Bus : rangées de sièges (z), un œil ceinturé par siège, deux colonnes ; H_SIEGE = hauteur d'assise. */
export const SIEGES: readonly number[] = [-0.2, -1.3, -2.4, -3.5, -4.6, -5.7], X_SIEGE = 1.2, H_SIEGE = 0.62, MARCHE = 0.34, X_BARRE = -0.74;
export const COLS = 6, PAS_C = 0.86, RANGS = 8;
export const caseCal = (i: number): V3 => [((i % COLS) - (COLS - 1) / 2) * PAS_C, 7.05 - Math.floor(i / COLS) * PAS_C, 0.12];

// ------------------------------------------------------------------ Tous les yeux de l'instant T
/** Tête de Samir à la cuisine : calculée par acteurs.ts et passée ici (l'œil la suit avec un petit retard). */
export type Repere = { tete: (id: string, T: number) => V3 | undefined; cam?: V3 };
export function vus(d: Donnees, T: number, R: Repere): Vu[] {
  const e = E(d), pl = H.seg(d, T), L: Brut[] = [], u = T - e.c(pl), tete = (id: string, x = T): V3 => R.tete(id, x) ?? [0, 1.8, 0];
  switch (pl) {
    case "cereales": case "gauche": case "regarde": {
      // il flotte à dix centimètres du nez : même hauteur, même côté, avec un battement de retard
      const h = tete("samir", T - 0.09), n = k01(T, e.nous, e.nous + 0.22), y = h[1] + 0.02 + 0.03 * Math.sin(T * 3.1);
      const arr = 1 - Math.exp(-(T + 0.1) / 0.09); // image 0 : il finit d'apparaître (« plop »)
      L.push({ i: 0, p: [h[0] - 0.7, y, h[2] + 0.84], ry: PI, rx: 0, rz: 0.1 * Math.sin(T * 2.2), e: 1.0 * mel(0.86, 1, arr), pose: 0, reg: [0, 0.0] });
      // il regarde Samir (un peu ouvert vers nous : on voit toujours l'iris) ; puis il se tourne vers nous
      const q = L[0], a = vers(q.p, h).ry; q.ry = a; if (R.cam) { const v = vers(q.p, R.cam); q.ry = a + mel(mel(0.6, 0.32, k01(T, 0.04, 0.42)), 0.95, n) * Math.atan2(Math.sin(v.ry - a), Math.cos(v.ry - a)); q.rx = v.rx * n; }
      break;
    }
    case "panneau": { const s = tete("samir"); L.push({ i: 0, p: [s[0] + 0.8, s[1] + 0.12 + 0.05 * Math.sin(T * 2.4), s[2] - 0.1], ry: 0, cible: mixV([-6.35, 2.2, 0.25], [-4.7, 1.9, 6], k01(T, e.c("panneau") + 1.3, e.c("panneau") + 1.6)), e: 0.92, pose: 0 }); break; }
    case "reste": { const k = k01(T, e.plop - 0.02, e.plop + 0.16), m = tete("monsieur"), w = lisse(borne((T - e.plop) / 0.42)), a: V3 = [m[0] - 0.42, 1.25, m[2] + 0.42], b: V3 = [m[0] - 0.74, m[1] + 0.1, m[2] + 0.06];
      if (k > 0.01) L.push({ i: 100, p: [mel(a[0], b[0], w), mel(a[1], b[1], w) + 0.55 * Math.sin(PI * w), mel(a[2], b[2], w)], ry: 0, cible: w > 0.9 ? m : [m[0] - 0.2, m[1], 6], e: 0.78 * mel(0.25, 1, k) * (1 + 0.18 * Math.exp(-Math.max(0, T - e.plop - 0.42) / 0.1) * Math.sin((T - e.plop) * 26)), pose: 1, iris: "#3E8A5A" }); break; }
    case "nait": { const s = tete("samir"), sort = k01(T, e.sort, e.sort + 0.3), v = lisse(borne((T - e.part) / 0.5)), h0: V3 = [6.92, 1.72, 0.62], tombe = 1 - (1 - v) ** 2;
      const g: V3 = [Math.max(h0[0], s[0] - 1.02), surSol(0, 0.98), 0.72];
      if (sort > 0.01) L.push({ i: 0, p: [mel(h0[0], g[0], v), mel(mel(1.45, 1.95, sort), g[1], tombe) + (v >= 1 ? 0.06 * Math.abs(Math.sin(T * 13)) : 0), mel(h0[2], g[2], v)], ry: 0, cible: s, e: 0.98 * mel(0.12, 1, sort), pose: v, phase: v > 0.7 ? T * 13 : undefined }); break; }
    case "cligne": { const s = tete("samir"), r = 0.05 * Math.sin(Math.max(0, T - e.agite) * 16) * fen(T, e.agite, e.agite + 0.1, e.agite + 0.5, e.agite + 0.8), so = fen(T, e.souffle, e.souffle + 0.15, e.souffle + 0.5, e.souffle + 0.8); L.push({ i: 0, p: [s[0] + 1.22 + 0.14 * so, s[1] + 0.02 + 0.03 * Math.sin(T * 3), s[2] + 0.12], ry: 0, cible: [s[0], s[1], s[2]], e: 1.05, pose: 0, rz: r + 0.12 * so }); break; }
    case "gens": {
      const F = suit(J_FACTEUR(d), T, 1), D = suit(J_DAME(d), T, 0.98), hd = tete("dame"), hf = tete("facteur");
      void F; L.push({ i: 110, p: [hf[0] - 1.12, surSol(0, 0.9) + 0.06 * Math.abs(Math.sin(T * 12)), 0.75], ry: 0, cible: hf, e: 0.9, phase: T * 12, iris: "#3F7FB8" });
      // la dame : trois, posés sur son chapeau comme des oiseaux
      const by = hd[1] + 0.93; void D; [[-0.34, 0, 0.12, 0.5], [0.34, 0, 0.12, 0.5], [0.0, 0.4, -0.05, 0.56]].forEach(([x, y, z, q], k) => L.push({ i: 120 + k, p: [hd[0] + x, by + y + hop(T, k, 0.04), hd[2] + z], ry: 0, cible: [hd[0] + 0.6 * Math.sin(T * 1.3 + k * 2), by - 0.6, hd[2] + 3], e: q, iris: ["#5A7A3A", "#8A4A8A", "#3F7FB8"][k], lettres: k === 2 ? undefined : false }));
      break;
    }
    case "volets": for (const [i, x, y, z] of [[2, -1.32, 1.18, 0.75], [3, 1.36, 1.18, 0.75]]) L.push({ i, p: [x, surSol(y, 0.8) + hop(T, i), z], ry: 0, cible: tete("samir"), e: 0.8 }); break;
    case "fil": for (let i = 0; i < NVUS; i++) {
      // ils regardent ailleurs… puis se tournent TOUS EN MÊME TEMPS vers la fenêtre
      const p = surFil(i), k = lisse(borne((T - e.tourne) / 0.2)), a = [2.2, -1.9, 1.5, -2.5][Math.floor(alea(i * 5) * 4)] + 0.5 * (alea(i) - 0.5), v = vers(p, [0, 1.95, 0]);
      L.push({ i, p: [p[0], p[1] + (k > 0 && k < 1 ? 0.05 * Math.sin(PI * k) : 0) + 0.012 * Math.sin(T * 2 + i), p[2]], ry: PI + mel(a * 0.55, 0, k) + 0.92 * k * Math.atan2(Math.sin(v.ry - PI), Math.cos(v.ry - PI)), rx: mel(0.1, v.rx, k), rz: 0.05 * Math.sin(T * 1.8 + i * 2), e: 0.92 });
    } break;
    case "claque": for (const [i, x, y, z, q] of [[2, -1.32, 1.18, 0.75, 0.8], [3, 1.36, 1.18, 0.75, 0.8], [5, -0.72, 1.18, 0.78, 0.66], [6, 0.76, 1.18, 0.78, 0.66], [7, -1.62, 3.34, 0.5, 0.78], [8, 1.62, 3.34, 0.5, 0.78], [9, -0.82, 3.42, 0.42, 0.76], [10, 0, 3.46, 0.42, 0.8], [11, 0.82, 3.42, 0.42, 0.76]]) L.push({ i, p: [x, surSol(y, q) + hop(T, i, 0.05), z], ry: 0, cible: [0, 2.0, -0.6], e: q }); break;
    case "douche": DOUCHE.forEach((q, i) => { const m = borne((u + 0.1 - 0.02 * i) / 0.16); L.push({ i, p: [q.p[0], q.p[1] - 0.5 * (1 - lisse(m)) + 0.02 * Math.sin(T * 3 + i), q.p[2]], ry: 0, cible: [tete("samir")[0], 2.3, 2.6], e: q.e, reg: [0, -0.1], lettres: false }); }); break;
    case "cartable": { const k = lisse(borne((T - e.cart) / 0.22)), r = 1 + 0.14 * Math.exp(-Math.max(0, T - e.cart - 0.2) / 0.1) * Math.sin((T - e.cart) * 24); L.push({ i: 1, p: [CART[0], CART[1] + mel(0.35, 0.98, k), CART[2] - 0.03], ry: 0, cible: k > 0.9 ? tete("samir") : [CART[0] - 0.6, 2.2, 5], e: 0.88 * r * mel(0.4, 1, k), pose: 0 }); break; }
    case "bus": { let i = 0; for (const [k, z] of SIEGES.entries()) for (const s of [-1, 1]) { const q = 0.98; L.push({ i, p: [s * X_SIEGE, surSol(H_SIEGE + MARCHE * k, q) - 0.12 + 0.012 * Math.sin(T * 9 + z * 3), z], ry: 0, cible: tete("samir"), e: q, pose: 1 }); i++; } break; }
    case "copine": for (let k = 0; k < 15; k++) { const c = k % 5, r = Math.floor(k / 5), x = -1.35 + 0.66 * c + 0.3 * (r % 2), z = -0.72 - 0.0 * r, y = [0, 0, 0][r]; void y; const lieu: V3 = r === 0 ? [x, 0, z] : r === 1 ? [x - 0.15, 1.28, -1.62] : [x, 2.62, -2.05]; const q = 0.84 + 0.1 * alea(k), w = k01(T, e.col, e.col + 0.2); L.push({ i: k, p: [lieu[0], surSol(lieu[1], q) + hop(T, k, 0.05), lieu[2]], ry: 0, cible: w > 0.5 ? tete("samir") : alea(k * 3 + Math.floor((T + k) * 0.7)) > 0.5 ? tete("copine") : tete("samir"), e: q }); } break;
    case "vedette": { const j = J_VEDETTE(d), x = -12 + parcouru(j, T); for (let k = 0; k < 22; k++) { const c = Math.floor(k / 3), r = k % 3, q = 0.9 + 0.16 * alea(k), X = x - 1.35 - 0.78 * c - 0.3 * alea(k * 5), Z = 0.2 + (r - 1) * 0.98 + 0.35 * (alea(k * 7) - 0.5), v = 11 + 2 * alea(k); L.push({ i: k, p: [X, surSol(0, q) + 0.1 * Math.abs(Math.sin(T * v * 0.5 + k)), Z], ry: 0, cible: [x, 1.9, 0.2], e: q, phase: T * v + k }); } break; }
    case "midis": for (let i = 0; i < NVUS; i++) { const p = caseCal(i), k = lisse(borne((T - e.c("midis") - 0.12 - (i / NVUS) * (e.fc("midis") - e.c("midis")) * 0.62) / 0.2)); L.push({ i, p, ry: 0, rx: 0, e: 1.0 * (1 + 0.14 * Math.sin(PI * k)), fenetre: k, meteo: [0, 0, 1, 0, 3, 1, 0, 2][Math.floor(alea(i * 13 + 5) * 3) + (i > 34 ? 5 : i > 16 ? 2 : 0)] ?? 0, pose: 1, lettres: false }); } break;
    case "soir": case "grille": case "seule": case "moi": case "jamais": case "pasUne": case "ecrit": case "effet": case "points": case "longtemps": case "aussi": case "abonne": case "demain": case "question": {
      const s = tete("samir"), cam = R.cam ?? [0, 2, 12], fe = pl === "grille" || pl === "seule";
      for (let i = 0; i < NVUS; i++) {
        const l = lampion(d, T, i), q = vol(d, T, i);
        let p = q.p, cible: V3 = s, reg: [number, number] | undefined, fenetre = 0;
        if (pl === "question" && i === 0) { p = [0.07, surSol(DOS, 0.92) + 0.22, -0.6]; L.push({ i, p, ry: 0, cible: [0.07, 1.9, 9], e: 0.92 }); continue; }
        if (l <= 0) {
          p = [p[0], p[1] + hop(T, i, 0.025), p[2]];
          // celui qui va être ouvert vient tout près ; les autres se poussent pour voir
          if (pl === "soir" && i === 1) p = [mel(p[0], 0.36, k01(T, e.touche - 0.7, e.touche - 0.2)), p[1] + 0.56 * k01(T, e.touche - 0.7, e.touche - 0.2), mel(p[2], 0.6, k01(T, e.touche - 0.7, e.touche - 0.2))];
          if (fe) { const o = i === 1 ? 0 : 0.1 + 0.85 * (Math.hypot(p[0] + 0.66, p[1] - 1.6) / 5.4); fenetre = k01(T, e.allume + o * (e.compris - e.allume) - 0.22, e.allume + o * (e.compris - e.allume)); cible = fenetre > 0.02 || T > e.allume ? mixV(s, [cam[0], cam[1], cam[2]], k01(T, e.allume - 0.15, e.allume + 0.25)) : s; }
          if (pl === "jamais" || pl === "pasUne") cible = s;
        }
        const larme = pl === "jamais" ? k01(T, e.c("jamais") + 0.7 + 0.5 * alea(i), e.c("jamais") + 1.3 + 0.5 * alea(i)) : pl === "pasUne" ? 1 : 0;
        L.push({ i, p, ry: PI * 0, cible: l > 0.6 ? undefined : cible, e: q.e, reg, fenetre, meteo: [0, 0, 1, 0, 2, 1, 2, 3][Math.floor(alea(i * 17 + 3) * 8)], larme, halo: 1 });
      }
      break;
    }
  }
  return L.map((v) => fini(d, T, v, R.cam));
}

export const mixV = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export { RV };
