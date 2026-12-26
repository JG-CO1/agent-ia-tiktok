/** Lieu « bako » : ce qui bouge sans être quelqu'un (linteau, lanterne, tabouret, vent, poussière, cailloux, souvenir, fantôme bleu). PUR, fonctions de T. */
import { bx, cy, liste, sp, type ListeO } from "../../../atelier/dessin";
import { personnage, type ActeurM } from "../../../atelier/persos";
import { PI, alea, borne, k01, lisse, mel, tr, type M4, type V3 } from "../../../fleurs/poses";
import { bille, eclat, lueur, onde, perso, F, v2, type Cam3, type Donnees } from "../../commun";
import { K, deb } from "./coupe";
import { ARCHE, CORNICHE, PIERRE, PILIER, SOMBRE, Z_MUR } from "./decor";
import { LANTERNE, NINO0, TABOURET, jeu, lent } from "./jeu";
import { ETOILE, dalles, lache } from "./sol";

/** Poussière en l'air devant un ciel clair : le grain rapetisse au lieu de s'assombrir (la poussière d'atelier baisse sa lumière : devant ce ciel, elle ferait des points noirs). */
function poussiereClaire(L: ListeO, T: number, z: { c: V3; s: V3 }, n: number, c: string, lum: number): void {
  const b = (x: number) => x - Math.floor(x); for (let i = 0; i < n; i++) { const u = b(alea(i * 3) + T * 0.012 * (0.5 + alea(i))), v = b(alea(i * 5) - T * 0.02 * (0.3 + alea(i * 7))), w = b(alea(i * 11) + T * 0.009), k = Math.sin(Math.PI * u) * Math.sin(Math.PI * v), e = (0.012 + 0.016 * alea(i * 13)) * Math.min(1, 1.6 * k); if (k < 0.1) continue; bx(L, [z.c[0] + (u - 0.5) * z.s[0] + 0.1 * Math.sin(T * 0.7 + i), z.c[1] + (v - 0.5) * z.s[1], z.c[2] + (w - 0.5) * z.s[2]], [e, e, e], c, "lum", [i, i * 2, 0], null, lum, false); }
}
/** Bouffée de poussière : des boules pâles qui s'ouvrent, montent un peu et fondent. `dir` = où elle part ; `u` = temps à donner déjà ralenti si besoin. */
export function bouffee(L: ListeO, p: V3, u: number, o: { n?: number; r?: number; dir?: V3; duree?: number; g?: number; c?: string; e?: number; plat?: boolean } = {}): void {
  const D = o.duree ?? 1.1, k = u / D; if (k <= 0 || k >= 1) return; const n = o.n ?? 14, R = o.r ?? 1.2, dir = o.dir ?? [0, 0, 0], x = 1 - (1 - k) ** 2.6;
  for (let i = 0; i < n; i++) { const g = (o.g ?? 0) + i, a = alea(g * 3) * 2 * PI, q = R * (0.35 + 0.65 * alea(g * 7)) * x, e = (o.e ?? 0.34) * (0.5 + 0.7 * alea(g * 5)) * lisse(k * 7) * (1 - k ** 2.2); if (e < 0.012) continue; sp(L, [p[0] + q * Math.cos(a) + dir[0] * x, p[1] + (o.plat ? 0.1 : 0.25) + (0.2 + 0.75 * alea(g * 11)) * x * (o.plat ? 0.4 : 0.9) * R * 0.6 + dir[1] * x, p[2] + q * Math.sin(a) + dir[2] * x], [e, e * 0.86, e], i % 3 ? o.c ?? "#DEE2EA" : "#CBD2DE", "neige"); L.s[L.s.length - 1].nom = false; }
}
/** Éclats de pierre lancés à `t0`, avec un temps qu'on peut ralentir. */
export function pierres(L: ListeO, p: V3, u: number, o: { n?: number; v?: number; dir?: V3; e?: number; g?: number; sol?: number } = {}): void {
  if (u <= 0) return; const s0 = o.sol ?? 0, G = 13;
  for (let i = 0; i < (o.n ?? 14); i++) { const g = (o.g ?? 0) + i * 3, a = alea(g) * 2 * PI, v = (o.v ?? 3) * (0.4 + 0.8 * alea(g + 1)), d = o.dir ?? [0, 0, 0], vx = v * Math.cos(a) * 0.7 + d[0], vz = v * Math.sin(a) * 0.7 + d[2], vy = v * (0.3 + 0.7 * alea(g + 2)) + d[1], e = (o.e ?? 0.16) * (0.5 + alea(g + 4)), h = p[1] - s0 - e / 2, tc = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, h))) / G, t = Math.min(u, tc), r = Math.max(0, Math.min(u - tc, 0.35)); if (u > tc + 2.6) continue;
    bx(L, [p[0] + vx * (t + 0.35 * r), Math.max(s0 + e / 2, p[1] + vy * t - (G / 2) * t * t), p[2] + vz * (t + 0.35 * r)], [e, e * 0.8, e * 0.9], i % 2 ? PIERRE : SOMBRE, "pierre", [t * 6 * alea(g), a, t * 5], null, undefined, false); }
}
/** Le linteau : trois blocs ; celui du milieu saute quand le front de Bako le rencontre. */
function linteau(L: ListeO, d: Donnees, T: number): void {
  const k = K(d), A = ARCHE, y = A.h + 0.675, z = Z_MUR - 0.45, l = 2.9, c = T - k.linteau, M = 2 * A.l;
  for (const s of [-1, 1]) bx(L, [A.x + s * (l / 2 + (M - l) / 4), y, z], [(M - l) / 2 + 0.02, 1.35, 1.0], CORNICHE, "pierre", undefined, null, undefined, "linteau");
  if (c <= 0) { bx(L, [A.x, y, z], [l, 1.35, 1.02], CORNICHE, "pierre", undefined, null, undefined, "linteau"); return; }
  for (const s of [-1, 1]) { const g = 13, h0 = y, t = Math.min(c, Math.sqrt((2 * (h0 - 0.42)) / g)), r = borne((c - t) / 0.4); bx(L, [A.x + s * (0.75 + 1.75 * Math.min(c, t) / 0.85 + 0.25 * r), h0 - (g / 2) * t * t, z + 0.3 + 1.0 * t], [1.28, 0.8, 0.8], CORNICHE, "pierre", [2.2 * t, 0, -s * 2.6 * t], null, undefined, c > 1.2 ? "gravat" : false); }
  pierres(L, [A.x, y - 0.4, z + 0.5], c, { n: 22, v: 3.4, dir: [0, 0.6, 1.4], e: 0.24, g: 9 }); bouffee(L, [A.x, y - 0.6, z + 0.5], c, { n: 22, r: 2.0, duree: 1.2, g: 5, e: 0.46, dir: [0, -0.5, -0.9] }); bouffee(L, [A.x, 0, z + 1.3], c - 0.75, { n: 12, r: 1.8, duree: 1.0, g: 60, plat: true });
}
/** La lanterne au bout de sa chaîne : elle prend le front de Bako, et s'en va valser. */
function lanterne(L: ListeO, d: Donnees, T: number): void {
  const k = K(d), c = T - k.bosses, a = c > 0 && c < 6 ? 0.55 * Math.exp(-c / 1.5) * Math.sin(c * 3.6) : 0.02 * Math.sin(T * 1.3), h = 9.98 - LANTERNE[1], M = tr(null, [LANTERNE[0], 9.98, LANTERNE[2]], [-a, 0, 0.35 * a]);
  // quand le sol s'ouvre, la chaîne casse : la lanterne part avec les dalles, cinq maillons restent au plafond
  const u = Math.max(0, T - k.ouvre - 0.08), M2 = u > 0 ? tr(M, [0.25 * u, -0.5 * u - 6.5 * u * u, 0], [0.5 * u, 0, 0.8 * u]) : M;
  for (let i = 0; i < 12; i++) { if (i >= 5 && u > 2.2) break; bx(L, [0, -0.2 - i * 0.36, 0], [0.07, 0.3, 0.12], "#5E6A80", "metal", [0, (i % 2) * (PI / 2), 0], i < 5 ? M : M2, undefined, false); } if (u > 2.2) return;
  cy(L, [0, -h + 0.92, 0], [0.62, 0.12, 0.62], "#5E6A80", "metal", undefined, M2, undefined, false); bx(L, [0, -h + 0.46, 0], [0.56, 0.8, 0.56], "#EAF3FF", "lum", undefined, M2, 0.95, u > 0 ? false : "lanterne"); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bx(L, [x * 0.29, -h + 0.46, z * 0.29], [0.07, 0.86, 0.07], "#5E6A80", "metal", undefined, M2, undefined, false); cy(L, [0, -h + 0.03, 0], [0.7, 0.08, 0.7], "#5E6A80", "metal", undefined, M2, undefined, false);
}
function tabouret(L: ListeO, d: Donnees, T: number): void {
  const k = K(d), c = T - (k.cogne + 0.04); if (c < 0) { cy(L, [TABOURET[0], 0.4, TABOURET[2]], [0.95, 0.8, 0.95], "#8E6A4A", "bois", undefined, null, undefined, "tabouret"); return; }
  const t = Math.min(c, 1.6), x = 3.4 * (1 - Math.exp(-t / 0.7)); cy(L, [TABOURET[0] - 0.72 * x, 0.475 + 0.5 * Math.max(0, Math.sin(Math.min(PI, c * 6))), TABOURET[2] - 0.25 * x], [0.95, 0.8, 0.95], "#8E6A4A", "bois", [x * 2.1, 0.98 + 0, PI / 2], null, undefined, false);
}
/** Le vent d'un coup de poing : traits pâles, poussière et petits cailloux qui filent vers −x. `u` = secondes depuis le coup (temps ralenti compris). */
function souffle(L: ListeO, u: number, g: number, T: number, /** cailloux derrière Nino : rien ne passe devant son visage */ fond = false): void {
  if (u < 0 || u > 2.1) return;
  for (let i = 0; i < 34; i++) { const r = alea(g + i * 7), t = u - 0.35 * alea(g + i * 3); if (t < 0 || t > 1.5) continue; const x = -1.8 - 9.5 * (1 - Math.exp(-t * (1.6 + r))), k = Math.sin(PI * borne(t / 1.5)); bx(L, [x, 0.35 + 3.0 * alea(g + i), -3.0 + 5.6 * alea(g + i * 5) + 0.15 * Math.sin(T * 3 + i)], [0.5 + 1.3 * r * (1 - t / 1.5), 0.022, 0.022], "#F2F7FF", "lum", undefined, null, 0.35 + 0.6 * k, false); }
  for (let i = 0; i < 26; i++) { const t = u - 0.2 * alea(g + i * 13); if (t < 0) continue; const x = -1.4 - 8.2 * (1 - Math.exp(-t * (0.9 + alea(g + i * 2)))), e = 0.09 + 0.16 * alea(g + i * 17); bx(L, [x, 0.1 + 2.2 * alea(g + i * 19) * Math.sin(PI * borne(t / 1.9)) + 0.05, fond ? -1.9 - 2.4 * alea(g + i * 23) : -2.6 + 5 * alea(g + i * 23)], [e, e * 0.7, e], i % 2 ? PIERRE : SOMBRE, "pierre", [t * 7 * alea(i), i, t * 5], null, undefined, false); }
  for (let i = 0; i < 5; i++) bouffee(L, [-2.2 - i * 1.7, 0, -0.6 + 0.9 * Math.sin(i * 2)], u - 0.08 - 0.09 * i, { n: 9, r: 1.0, dir: [-1.6, 0.15, 0], duree: 1.35, g: g + i * 40, e: 0.42 });
}
/** Elio en souvenir : la même silhouette, faite de lumière bleue (cheveux plus sombres, visage lisible) ; elle se dessine des pieds à la tête (`k` 0..1). */
export function fantome(L: ListeO, a: ActeurM, T: number, k: number, /** garde la tenue (version 2) */ garde = false): void {
  if (k < 0.03) return; const G = liste(); personnage(G, { ...a, plus: a.id === "elio-souvenir" && garde ? a.plus : undefined, style: { ...a.style, peau: "#E2F3FF" } }, T); const haut = a.p[1] + 3.1 * k;
  const bleu = (c: string): string => { const n = parseInt(c.slice(1), 16), v = (0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255, m = (x: number, y: number) => Math.round(mel(x, y, borne((v - 0.08) * 1.35))).toString(16).padStart(2, "0"); return `#${m(38, 226)}${m(92, 243)}${m(190, 255)}`; };
  const pose = <X extends { m: M4; c: string }>(de: X[], vers: X[]): void => { for (const x of de) if (x.m.elements[13] <= haut) vers.push({ ...x, c: bleu(x.c), k: "lum", lum: 0.96, nom: false }); };
  pose(G.b, L.b); pose(G.c, L.c); pose(G.s, L.s); for (const q of G.p) if (q.m.elements[13] <= haut) L.p.push({ ...q, brut: 0.96 }); // le visage aussi est de lumière
}
/** Petits cailloux qui tombent d'un bord, dans le vide. */
function cailloux(L: ListeO, p: V3, T: number, t0: number, n: number, g: number): void { for (let i = 0; i < n; i++) { const u = T - t0 - 0.22 * i * (0.6 + alea(g + i)); if (u < 0 || u > 2.4) continue; const e = 0.13 + 0.16 * alea(g + i * 3); bx(L, [p[0] + 0.7 * (alea(g + i * 5) - 0.5), p[1] - 0.3 * u - 5 * u * u, p[2] + 0.5 * (alea(g + i * 7) - 0.5) + 0.3 * u], [e, e * 0.8, e], i % 2 ? PIERRE : SOMBRE, "pierre", [u * 5, i, u * 4], null, undefined, false); } }

/** Tout ce qui bouge et qui compte pour la physique. */
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(); if (ou === "pied" || ou === "choc") return L; const D = dalles(d, T); L.b.push(...D.b); L.c.push(...D.c); linteau(L, d, T); lanterne(L, d, T); tabouret(L, d, T); return L;
}
/** Ce qui se voit sans peser : vent, poussière, souvenirs. */
export function vie(L: ListeO, d: Donnees, T: number, cam: Cam3, poing: V3 | null): void {
  const k = K(d), a = deb(d, "COU-1"); poussiereClaire(L, T, { c: [-2, 3.4, 0], s: [17, 6, 11] }, 70, "#FFFFFF", 1.15);
  if (T > a - 0.5 && T < deb(d, "COM-1") && !v2(d)) {
    const u = lent(d, T), u1 = u - lent(d, k.coup1 + 0.04), u2 = u - lent(d, k.bouffee + 0.12), p: V3 = [-1.8, 3.0, 0.75]; souffle(L, u1, 3, T); souffle(L, u2, 500, T, true);
    onde(L, p, -PI / 2, u1, 0, { r: 2.7, duree: 0.6 }); onde(L, p, -PI / 2, u2, 0, { r: 2.7, duree: 0.6 });
    bouffee(L, [-9.6, 0, NINO0[2]], T - k.mur, { n: 20, r: 1.7, dir: [0.7, 0.1, 0], duree: 1.3, g: 700, e: 0.46 }); pierres(L, [-10.2, 1.6, NINO0[2]], T - k.mur, { n: 8, v: 1.6, dir: [1, 0, 0], e: 0.14, g: 60 });
    const f = k01(T, k.frere + 0.35, k.frere + 1.0) * (1 - k01(T, k.regarde + 0.1, k.regarde + 0.6));
    if (f > 0.03) { const p0: V3 = [-5.9, 0.02, -0.1 - 0.2 * f], E = perso("elio", p0, -0.85, { bg: [0.1, 0.12, -0.2], bd: [-1.35 - 0.12 * Math.sin(T * 1.6), 0.55, -0.15], jg: [0], jd: [0], torse: 0.1, tete: [-0.3, 0.1, 0] }, F("joie", "doux", "doux"), { id: "elio-souvenir" }); fantome(L, E, T, f); lueur(L, [-6.0, 1.7, -0.4], cam.pos, 2.6, 0.5 * f); for (let i = 0; i < 16; i++) { const y = (alea(i) * 3 + T * 0.35) % 3.2; sp(L, [-6 + 1.6 * (alea(i * 3) - 0.5), y, 0.1 + 1.2 * (alea(i * 5) - 0.5)], [0.05, 0.05, 0.05], "#CFE6FF", "lum", undefined, null, f); } }
  }
  if (T > k.bosses && T < k.bosses + 1.6) { const u = T - k.bosses; pierres(L, [LANTERNE[0], 5.0, LANTERNE[2]], u, { n: 7, v: 1.8, e: 0.08, g: 200 }); eclat(L, [LANTERNE[0], 4.9, LANTERNE[2] - 0.1], T, k.bosses, { cam, n: 10, force: 0.9, duree: 0.6 }); }
  if (T > k.fichait - 0.05 && T < k.fichait + 2) { const u = T - k.fichait; pierres(L, [-6.8, 4.2, -1.0], u, { n: 16, v: 2.2, dir: [0.8, 0, 0.6], e: 0.17, g: 260 }); bouffee(L, [-6.9, 2.4, -0.9], u, { n: 14, r: 1.3, duree: 1.2, g: 90, e: 0.36, dir: [0.4, -0.6, 0] }); for (let i = 0; i < 3; i++) bouffee(L, [PILIER[0], 9 - i * 2.4, PILIER[2] + 0.4], u - 0.1 * i, { n: 7, r: 0.9, duree: 1.5, g: 300 + i * 20, e: 0.3, dir: [0, -2, 0] }); }
  if (T > k.cogne && T < k.cogne + 1.3) bouffee(L, [TABOURET[0], 0, TABOURET[2]], T - k.cogne - 0.04, { n: 9, r: 1.0, duree: 0.8, g: 130, plat: true });
  if (T > k.donne - 0.4 && T < k.chuteMot + 1.6) { // sa première chute à vélo : le souvenir monte de sa poitrine, et s'éteint
    const u = k01(T, k.donne - 0.3, k.premiere), m = 1 - k01(T, k.chuteMot + 0.02, k.chuteMot + 0.4), p: V3 = [0.1 - 1.5 * u, 2.9 + 1.5 * u, -1.2 + 1.2 * u]; if (m > 0.05) bille(L, p, { T, cam, k: m * u, dedans: "velo", taille: (0.3 + 0.85 * u) * (0.4 + 0.6 * m) }); eclat(L, p, T, k.chuteMot + 0.12, { cam, force: 1.3, n: 18 });
  }
  const c4 = deb(d, "COM-4"); if (T > c4 && T < c4 + 4) cailloux(L, [-2.6, -0.1, 5.65], T, c4 + 0.45, 7, 30);
  const c6 = deb(d, "COM-6"); if (T > c6 && T < c6 + 3) cailloux(L, [5.6, -0.5, 0.2], T, c6 + 0.3, 6, 70);
  // le coup qui ouvre le sol
  if (T > k.charge && T < k.tape && !v2(d)) for (let i = 0; i < 5; i++) { const t0 = k.charge + 0.1 + i * 0.3; bouffee(L, [-2.2 + i * 1.05, 0, 0.3 * (i % 2 ? 1 : -1)], T - t0, { n: 7, r: 0.8, duree: 0.7, g: 800 + i * 9, e: 0.26, plat: true }); }
  if (T > k.tape - 0.02 && T < k.fin) {
    const u = T - k.tape; onde(L, [ETOILE[0], 0.05, ETOILE[2]], 0, T, k.tape, { r: 6.4, duree: 0.7, sol: true }); eclat(L, [ETOILE[0], 0.2, 0], T, k.tape, { cam, force: 1.6, n: 14, duree: 0.6 }); bouffee(L, [ETOILE[0], 0, 0], u, { n: 30, r: 3.4, duree: 1.6, g: 1000, e: 0.52, plat: true }); pierres(L, [ETOILE[0], 0.1, 0], u, { n: 26, v: 5, dir: [0, 2.4, 0], e: 0.22, g: 400 });
    const o = T - k.ouvre; if (o > 0) for (let i = 0; i < 10; i++) { const a = i * 0.68, q = 1.2 + 3.4 * alea(i * 9); bouffee(L, [ETOILE[0] + q * Math.cos(a) * 0.7, -0.5, q * Math.sin(a)], o - 0.09 * i, { n: 8, r: 1.3, duree: 1.7, g: 1200 + i * 30, e: 0.5, dir: [0, -1.6, 0] }); }
    const lb = T - lache(d); if (lb > 0) bouffee(L, [2.2, -1.2, 0], lb, { n: 22, r: 1.8, duree: 1.5, g: 1700, e: 0.5, dir: [0, -1.5, 0] });
  }
  if (T > k.tape && T < k.tape + 1.2 && !v2(d)) for (let i = 0; i < 6; i++) bouffee(L, [4.0 - 4.4 * lisse(i / 5), 0, 2.1 - 0.1 * i], T - k.tape + 0.2 - 0.12 * i, { n: 6, r: 0.6, duree: 0.7, g: 1900 + i * 8, e: 0.24, plat: true }); // la traînée de la glissade
  const a4 = deb(d, "CHU-4"), a7 = deb(d, "PEU-1"); if (T > a4 && T < a7) { cailloux(L, [1.7, -0.3, -0.5], T, a4 + 0.2, 5, 140); cailloux(L, [1.7, -0.2, -0.4], T, k.attrape - 0.3, 9, 180); for (let i = 0; i < 6; i++) bouffee(L, [0.9 - 0.05 * i, 0, -0.55 + 0.25 * (i % 2 ? 1 : -1)], T - k.attrape - 0.05 - 0.22 * i, { n: 5, r: 0.5, duree: 0.8, g: 2000 + i * 7, e: 0.17, plat: true, dir: [0.4, 0, 0] }); }
  // « quelqu'un m'a appris » : derrière Nino, le même geste, en grand et en bleu
  if (T > k.quelquun - 0.3 && T < a7) { const f = k01(T, k.quelquun - 0.2, k.quelquun + 0.35), n = jeu(d, T).nino, E = perso("elio", [n.p[0] - 1.25, 0.01, n.p[2] - 0.15], n.ry, { ...n.pose, tete: [0.25, 0.15, 0], y: (n.pose.y ?? 0) * 0.9 }, F("joie", "doux", "doux"), { id: "elio-souvenir" }); fantome(L, E, T, f); lueur(L, [n.p[0] - 1.2, 1.5, n.p[2] - 0.4], cam.pos, 2.4, 0.5 * f); }
  if (T > k.assis && T < k.assis + 2.2) { const u = T - k.assis; bouffee(L, [0.7, 0, -1.4], u, { n: 18, r: 2.1, duree: 1.2, g: 2300, e: 0.36, plat: true }); cailloux(L, [1.7, -0.3, -1.4], T, k.assis + 0.03, 8, 220); }
  if (T > a7) for (let i = 0; i < 22; i++) { const u = (alea(i * 3) + (T - a7) * (0.05 + 0.05 * alea(i))) % 1; bx(L, [6.5 - 11 * u, -1.5 + 6.5 * alea(i * 7) + 0.35 * Math.sin(T + i), -5 + 10 * alea(i * 11)], [0.55 + 0.7 * alea(i), 0.018, 0.018], "#FFFFFF", "lum", [0, 0.1, 0.05 * Math.sin(T + i)], null, 0.75 * Math.sin(PI * u), false); }
}
void mel;
