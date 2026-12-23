/** Lieu « epreuves » : effets et objets mobiles, décor par décor (dossiers qui tombent, tampon, grille, porte géante, feuille déchirée, vasque, globe). PUR. */
import { arbre, eclats, feuilles, neige, poussiere } from "../../../atelier/decors";
import { cable, liste, type ListeO } from "../../../atelier/dessin";
import { PIGEONS, REPOS, battement, oiseau, trajetEnvol, vie } from "../../../atelier/oiseaux";
import type { Donnees } from "../../../atelier/temps";
import { mainDe } from "../../../physique/mouvement";
import { impact, point } from "../../commun";
import { H, K, deb, type Ou, type Seg } from "./coupe";
import { BANCP, CALEND, CARTE, COUR, PORTE, RINGC, SACC, TRIB, marcheY } from "./decor-a";
import { GLOBE, MECHE, PLACES_PAIX, PLACES_REMISE, PLACES_STADE, STADE, TABLEAU, VASQUE, libre, pan } from "./decor-b";
import { angleP, balSac, ceintureM, colombeEtat, coupsChi, feuilleM, frappes, gantsEtat, inclinaison, jeu, phaseCorde, pose3, qui, rubanM, saison, tamponP, torcheM } from "./jeu";
import { PI, alea, bx, ceinture, colombe, corde, cy, disqueOr, dossier, etincelles, flamme, fusee, halo, k01, lampe, lisse, mel, nuage, nuance, paire, pq, pt, public3, rangs, sac, sp, torche, tr, tube, type ActeurM, type Cam3, type Place, type V3 } from "./outils";
import { LARGEUR_BANDE, RANGS, texAnnee, texBande, texBilan, texFeuille, texLicence, texNappe, texTribune, texVolute } from "./toile";

/** Embrasement de la vasque : 0 avant l'allumage, 1 en plein feu. */
export const feuVasque = (d: Donnees, T: number): number => { const u = Math.min(1, Math.max(0, (T - K(d).flamme) / 1.1)); return 1 - (1 - u) ** 3; };

/** Les deux battants de la porte géante : planches, ferrures, clous, anneaux. `angle` 0 = fermée. */
export function battants(L: ListeO, angle: number): void {
  const { l, h, ep } = PORTE, bois = "#7A5034";
  for (const s of [-1, 1] as const) {
    const M = tr(null, [s * l, 0, -0.3], [0, -s * angle, 0]), X = (x: number) => -s * x;
    bx(L, [X(l / 2), h / 2 + 0.02, 0], [l - 0.03, h - 0.06, ep * 0.7], nuance(bois, 0.78), "bois", undefined, M, undefined, "battant");
    for (let i = 0; i < 5; i++) for (const f of [-1, 1]) bx(L, [X(0.42 + i * 0.79), h / 2 + 0.02, f * ep * 0.38], [0.74, h - 0.1, 0.09], nuance(bois, 0.92 + 0.16 * alea(i * 3 + (s > 0 ? 7 : 0))), "bois", undefined, M, undefined, false);
    for (const y of [1.0, 3.7, 6.5, 9.2]) for (const f of [-1, 1]) { bx(L, [X(l / 2 - 0.05), y, f * (ep / 2 - 0.02)], [l - 0.25, 0.42, 0.08], "#3A3E48", "tole", undefined, M, undefined, false); for (let i = 0; i < 6; i++) sp(L, [X(0.3 + i * 0.66), y, f * (ep / 2 + 0.03)], [0.17, 0.17, 0.1], "#6A707C", "metal", undefined, M); }
    for (const f of [-1, 1]) { cy(L, [X(l - 0.5), 2.5, f * (ep / 2 + 0.06)], [0.62, 0.09, 0.62], "#C89A3A", "lisse", [PI / 2, 0, 0], M, undefined, false); cy(L, [X(l - 0.5), 2.5, f * (ep / 2 + 0.09)], [0.4, 0.09, 0.4], "#4A3222", "bois", [PI / 2, 0, 0], M, undefined, false); }
  }
}

// ------------------------------------------------------------------ Petits outils
const VOLUTE = (): ReturnType<typeof texVolute> => texVolute(0);
/** Bras coupé par le bord du cadre : manche, manchette, poing refermé. `a` = coude, `b` = poignet. */
function manche(L: ListeO, a: V3, b: V3, l: number, c: string): void {
  tube(L, a, b, l, c, "tissu"); const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d) || 1, q = (k: number): V3 => [b[0] + (d[0] / n) * k, b[1] + (d[1] / n) * k, b[2] + (d[2] / n) * k];
  tube(L, q(-0.02), q(0.13), l * 0.92, "#F4F0E6", "tissu");
}
/** Hommes assis qui attendent, sur un banc. */
const PLACES_BANC: Place[] = [-4.5, -3.4, -2.6, 2.7, 3.7, 4.5].map((x, i) => ({ p: [x, 0.26, -6.95] as V3, ry: 0, q: 300 + i * 17, n: 0.95 }));
const jambes = (L: ListeO, P: Place[]): void => { for (const s of P) for (const c of [-1, 1]) { bx(L, [s.p[0] + c * 0.16, 0.52, s.p[2] + 0.42], [0.24, 0.22, 0.62], "#4A4E58", "tissu", undefined, null, undefined, false); bx(L, [s.p[0] + c * 0.16, 0.26, s.p[2] + 0.66], [0.2, 0.46, 0.22], "#4A4E58", "tissu", undefined, null, undefined, false); bx(L, [s.p[0] + c * 0.16, 0.06, s.p[2] + 0.76], [0.22, 0.12, 0.4], "#22201E", "cuir", undefined, null, undefined, false); } };
const PLACES_TRIB: Place[] = [...rangs({ c: [-5.4, 0.24, 5.35], ry: PI, rangs: 4, par: 5, prof: 1.5, g: 11, nuit: 0.2 }), ...rangs({ c: [5.4, 0.24, 5.35], ry: PI, rangs: 4, par: 5, prof: 1.5, g: 611, nuit: 0.2 })];
const PLACES_PRESSE: Place[] = [...rangs({ c: [-3.9, -0.1, 3.9], ry: PI, rangs: 2, par: 3, g: 21, nuit: 0.1 }), ...rangs({ c: [3.9, -0.1, 3.9], ry: PI, rangs: 2, par: 3, g: 221, nuit: 0.1 })];

// ------------------------------------------------------------------ 1967
const CHUTES: Array<[V3, V3, string, number]> = [[[-2.75, 0, -3.3], [2.3, 0.95, 1.7], "#7A3A30", 0.22], [[2.85, 0, -3.5], [2.2, 1.1, 1.7], "#3E5648", -0.3], [[-2.95, 0, 1.55], [2.2, 0.8, 1.6], "#8A6A3A", -0.35], [[3.0, 0, 1.7], [2.3, 0.9, 1.6], "#3A4660", 0.3]];
function armee(L: ListeO, d: Donnees, T: number, s: Seg, cam: Cam3): void {
  const k = K(d); poussiere(L, T, { c: [0, 3, 1], s: [20, 5, 9] }, 60, "#F4F2E8", 0.9);
  if (s !== "PER-01") { public3(L, T, PLACES_BANC, cam, { teintes: ["#8E8674", "#7E8E9E", "#9A8E8A", "#8A9A8A"], energie: 0, costume: 0.3 }); jambes(L, PLACES_BANC); return; }
  // tout lui tombe dessus : quatre dossiers énormes s'abattent autour de lui
  CHUTES.forEach(([p, t, c, ry], i) => {
    const t0 = k.tombe[i], u = T - t0, y = u < 0 ? 22 * u * u : 0.16 * Math.exp(-u / 0.14) * Math.abs(Math.sin(u * 17)); if (y > 7) return;
    dossier(L, tr(null, [p[0], y + t[1] / 2 + 0.01, p[2]], [u < 0 ? 0.25 * u * 4 : 0, ry + (u < 0 ? u * 0.8 : 0), 0]), t, c);
    eclats(L, T, t0, [p[0] * 0.92, 0.7, p[2]], { n: 16, v: 3.4, dir: [-p[0] * 0.08, 1.15, 0.1], c: ["#F2ECDC", "#E8DFC8", "#FFFFFF"], k: "papier", e: 0.52, g: i * 40 });
    nuage(L, T, t0, [p[0], 0, p[2] + 0.6], 2.8, VOLUTE(), cam.pos, { n: 7, e: 1.5, op: 0.4, v: 1.5 });
  });
  feuilles(L, T, { c: [0, 3.2, -1.4], s: [7, 6.4, 5] }, T > k.tombe[0] ? 12 : 0, ["#F2ECDC", "#FFFFFF", "#E4DAC0"], 1.6);
}
function bureau(L: ListeO, d: Donnees, T: number): void {
  const k = K(d), tp = T >= k.tampon, p = tamponP(d, T), ch = T > k.tampon ? Math.exp(-(T - k.tampon) / 0.09) : 0;
  bx(L, [CARTE[0], CARTE[1] - 0.018, CARTE[2]], [2.06, 0.02, 1.32], "#C8B88C", "papier", undefined, null, undefined, false); pq(L, [CARTE[0], CARTE[1], CARTE[2]], [2.0, 1.267], texLicence(tp), { r: [-PI / 2, 0, 0], rug: 0.85 });
  // le tampon et la main qui le serre
  const S = tr(null, [p[0], p[1], p[2]], [0, -0.2, 0]); bx(L, [0, 0.03, 0], [1.5, 0.06, 0.42], "#8E141A", "tissu", undefined, S, undefined, false); bx(L, [0, 0.13, 0], [1.56, 0.15, 0.48], "#8A5A34", "bois", undefined, S, undefined, false); cy(L, [0, 0.34, 0], [0.2, 0.34, 0.2], "#6A4024", "lisse", undefined, S, undefined, false); sp(L, [0, 0.62, 0], [0.36, 0.34, 0.36], "#6A4024", "lisse", undefined, S);
  const h = pt(S, [0, 0.42, -0.05]); bx(L, [0, 0.42, -0.02], [0.4, 0.3, 0.42], "#EBC09C", "peau", undefined, S, undefined, false); for (let i = 0; i < 4; i++) bx(L, [-0.15 + i * 0.1, 0.4, 0.2], [0.088, 0.26, 0.12], "#E2B48E", "peau", undefined, S, undefined, false); bx(L, [-0.22, 0.44, 0.08], [0.1, 0.13, 0.3], "#E2B48E", "peau", [0, 0.4, 0], S, undefined, false);
  manche(L, [1.35 + 0.5 * p[0], 2.35, -2.6], [h[0], h[1] + 0.03, h[2] - 0.3], 0.44, "#4A4E58");
  // l'autre main tient la carte
  bx(L, [-0.92, CARTE[1] + 0.09, -0.16 + 0.01 * ch], [0.4, 0.14, 0.4], "#EBC09C", "peau", [0.12, 0.25, 0], null, undefined, false); for (let i = 0; i < 4; i++) bx(L, [-1.02 + i * 0.105, CARTE[1] + 0.055, 0.12 - 0.02 * Math.abs(i - 1.5)], [0.09, 0.09, 0.34], "#E2B48E", "peau", [0.05, 0.25 - 0.06 * i, 0], null, undefined, false);
  manche(L, [-1.75, 1.75, -2.6], [-1.02, CARTE[1] + 0.16, -0.46], 0.44, "#4A4E58");
  eclats(L, T, k.tampon, [CARTE[0], CARTE[1] + 0.05, CARTE[2]], { n: 26, v: 1.5, dir: [0, 0.5, 0], c: ["#C0181E", "#8E141A"], k: "lisse", e: 0.045, sol: CARTE[1] - 0.03, plat: false });
  poussiere(L, T, { c: [0, 2.2, 0.3], s: [5, 1.8, 3] }, 26, "#FFE8C0", 1);
}
function tribunal(L: ListeO, d: Donnees, T: number, s: Seg, cam: Cam3): void {
  const k = K(d), j = qui(jeu(d, T), "juge"), m = pt(mainDe(j.sq as never, "d"), [0, 0.02, 0.02]), leve = k01(m[1], TRIB.banc + 0.3, TRIB.banc + 0.62), M = tr(null, m, [0, 0.35, -0.6 * leve]);
  cy(L, [-0.27, 0, 0], [0.075, 0.62, 0.075], "#8A5A34", "lisse", [0, 0, PI / 2], M, undefined, false); cy(L, [-0.6, 0, 0], [0.3, 0.42, 0.3], "#7A4426", "lisse", undefined, M, undefined, false); for (const y of [-0.16, 0.16]) cy(L, [-0.6, y, 0], [0.33, 0.06, 0.33], "#D8A84A", "lisse", undefined, M, undefined, false);
  cy(L, [-0.36, TRIB.banc + 0.07, -5.76], [0.62, 0.05, 0.62], "#8A5A34", "lisse", undefined, null, undefined, false);
  // la grille : elle descend devant la fenêtre et couvre l'accusé de barreaux d'ombre, puis remonte
  const q = s === "PER-04" ? k01(T, k.cinq - 0.1, k.prison + 0.1) : 1 - k01(T, k.fait - 0.05, k.libre), dy = 6.3 * (1 - q);
  for (let i = 0; i < 10; i++) bx(L, [9.15, 3.9 + dy, -0.5 + i * 0.64], [0.2, 5.7, 0.2], "#34363E", "mat", undefined, null, undefined, false); for (const y of [1.4, 3.9, 6.4]) bx(L, [9.15, y + dy, 2.4], [0.24, 0.26, 6.4], "#34363E", "mat", undefined, null, undefined, false);
  public3(L, T, PLACES_TRIB, cam, { teintes: ["#6A5A54", "#4A5668", "#7A6A58", "#5E4A52", "#8A8074"], energie: 0.05, costume: 0.6, chapeau: 0.12 });
  if (s === "PER-05") { const F = feuilleM(d, T); bx(L, [0, 0, -0.012], [0.94, 1.2, 0.014], "#E4DAC0", "papier", undefined, F, undefined, false); pq(L, [0, 0, 0], [0.92, 1.18], texFeuille("APPEL"), { M: F, rug: 0.9 }); }
  poussiere(L, T, { c: [3.4, 3, 1.8], s: [12, 4.4, 5] }, 90, "#FFE4B4", 1.5);
}

// ------------------------------------------------------------------ La porte
function laPorte(L: ListeO, d: Donnees, T: number, s: Seg, cam: Cam3): void {
  const k = K(d), a = s === "POR-01" ? 1.32 : angleP(d, T), rue = s === "POR-03" || s === "POR-04";
  if (!rue) {
    // les lampes du ring s'éteignent deux par deux, du fond vers l'avant
    for (let i = 0; i < 4; i++) for (const x of [-3.2, 3.2]) { const on = s === "POR-01" ? 1 - k01(T, k.eteint[i] - 0.02, k.eteint[i] + 0.05) : 1, z = -14.7 + i * 1.8; cy(L, [x, 8.68, z], [0.86, 0.44, 0.86], "#3A3E48", "lisse", undefined, null, undefined, false); cy(L, [x, 8.44, z], [0.7, 0.06, 0.7], on > 0.1 ? "#FFE8B4" : "#5A5650", on > 0.1 ? "lum" : "lisse", undefined, null, 0.4 + 1.2 * on, false); }
    // nappe de lumière sur le pavé : elle se referme avec la porte
    const g = 8 * (1 - Math.cos(Math.min(1.45, a))), l = s === "POR-01" ? 1 - 0.22 * k.eteint.filter((t0) => T > t0).length : 1;
    if (g > 0.05) { pq(L, [0, 0.045, 3.6], [Math.max(0.05, g * 1.1), 7.2], texNappe(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: 0.5 * l, brut: 0.7 }); if (g < 0.7) bx(L, [0, PORTE.h / 2, -0.34], [g * 0.9, PORTE.h - 0.2, 0.03], "#FFD090", "lum", undefined, null, 0.95, false); }
    poussiere(L, T, { c: [0, 3.6, -3], s: [7, 6, 9] }, 70, "#FFE2B0", 1.3);
    if (T >= k.claque) { nuage(L, T, k.claque, [0, 0, 0.4], 9, VOLUTE(), cam.pos, { n: 18, e: 2.0, op: 0.5, v: 3.4 }); eclats(L, T, k.claque, [0, 10.0, 0.5], { n: 40, v: 2.2, dir: [0, -0.1, 0.5], c: ["#B0A48E", "#8A7A64", "#9A5A42"], k: "pierre", e: 0.16, plat: false, sol: 0.03 }); for (let i = 0; i < 26; i++) { const u = T - k.claque - 0.1 * alea(i); if (u < 0 || u > 1.6) continue; const e = 0.05 + 0.05 * alea(i * 3); bx(L, [(alea(i * 5) - 0.5) * 8.4, 10.1 - 1.5 * u - 4 * u * u, 0.5 + 0.5 * u * alea(i * 7)], [e, e, e], "#D8CCB4", "platre", [i, u * 5, 0], null, undefined, false); } }
    if (s === "POR-01") feuilles(L, T, { c: [1, 1.6, 5.6], s: [15, 3.4, 5] }, 9, ["#B8743A", "#8E5A34"], 0.5);
    return;
  }
  if (s === "POR-04") { feuilles(L, T, { c: [7, 2.4, 4], s: [14, 5, 4] }, 14, ["#D8893A", "#B8542E", "#E8B84A"], 0.7); return; }
  // le banc : trois saisons passent sur lui
  const v = saison(d, T), hiv = Math.max(0, 1 - Math.abs(v - 1)), X = BANCP[0], Z = BANCP[2];
  arbre(L, [X - 2.9, 0.02, Z - 0.5], 5.6, T, v < 0.5 ? { c: "#D8883A", g: 2 } : v < 1.5 ? { nu: true, g: 2 } : { c: "#F0B4C6", g: 2 });
  if (v < 0.6) feuilles(L, T, { c: [X - 0.6, 2.6, Z + 0.3], s: [8, 5.2, 4] }, 24, undefined, 0.9);
  if (hiv > 0.05) { neige(L, T, { c: [X, 3, Z + 1.2], s: [11, 6.4, 6] }, Math.round(190 * hiv), 1.3); const e = hiv; bx(L, [X, 0.035 + 0.05 * e, Z + 0.4], [16, 0.1 * e, 4.6], "#F2F6FA", "neige", undefined, null, undefined, false); for (const u of [-1.05, 1.15]) bx(L, [X + u, 0.5 + 0.06 * e, Z], [0.72, 0.12 * e, 0.6], "#F6FAFD", "neige", undefined, null, undefined, false); bx(L, [X, 1.12 + 0.05 * e, Z - 0.3], [2.9, 0.1 * e, 0.16], "#F6FAFD", "neige", undefined, null, undefined, false);
    for (let i = 0; i < 4; i++) { const b = i * 1.57 + 2; bx(L, [X - 2.9 + 0.7 * Math.sin(b), 3.2 + 0.4 * i, Z - 0.5 + 0.7 * Math.cos(b)], [0.5, 0.12 * e, 0.4], "#F6FAFD", "neige", undefined, null, undefined, false); }
    const al = qui(jeu(d, T), "ali"); for (const c of [-1, 1]) bx(L, [c * 0.43, 1.0, 0], [0.26, 0.09 * e, 0.36], "#F6FAFD", "neige", undefined, al.sq.torse, undefined, false); }
  if (v > 1.4) { feuilles(L, T, { c: [X - 1, 2.6, Z + 0.3], s: [8, 5.2, 4] }, 22, ["#F6C4D2", "#FBE4EA", "#F0A8BE"], 0.6); for (let i = 0; i < 22; i++) bx(L, [X - 3.6 + 7 * alea(i * 3), 0.05, Z + 0.9 + 1.4 * alea(i * 5)], [0.17, 0.015, 0.12], "#F6C4D2", "mat", [0, i, 0], null, undefined, false); }
}

// ------------------------------------------------------------------ Chicago
function chicago(L: ListeO, d: Donnees, T: number, s: Seg): void {
  const k = K(d), J = jeu(d, T), AN = ["1967", "1968", "1969", "1970"];
  for (let i = 3; i >= 0; i--) {
    const u = i < 3 ? T - k.pages[i] : -1, z = CALEND[2] + 0.02 + (3 - i) * 0.012; if (s !== "POR-02" && i < 3) continue; if (u > 1.3) continue;
    if (u <= 0) { pq(L, [CALEND[0], CALEND[1], z], [1.8, 2.15], texAnnee(AN[i]), { rug: 0.9 }); continue; }
    const M = tr(null, [CALEND[0] + (i % 2 ? 0.5 : -0.45) * u, CALEND[1] + 0.5 * u - 3.4 * u * u, z + 0.9 * u + 0.5 * u * u], [-1.5 * u, (i % 2 ? 0.5 : -0.5) * u, (i % 2 ? -0.7 : 0.8) * u]); pq(L, [0, 0, 0], [1.8, 2.15], texAnnee(AN[i]), { M, rug: 0.9 }); bx(L, [0, 0, -0.008], [1.8, 2.15, 0.006], "#E4DAC4", "papier", undefined, M, undefined, false);
  }
  cy(L, [CALEND[0], CALEND[1] + 1.1, CALEND[2] + 0.06], [0.1, 1.86, 0.1], "#C89A3A", "lisse", [0, 0, PI / 2], null, undefined, false);
  neige(L, T, { c: [1, 3, -8.3], s: [19, 6, 3.4] }, 150, 1.2);
  sac(L, SACC, 0.62, 0.02 * Math.sin(T * 1.1), s === "CHI-01" ? balSac(d, T) : 0.03 * Math.sin(T * 1.7), "#8A3E2C");
  lampe(L, [-2.6, 4.05, 1.4], 5, 1, "#2E5A4A"); lampe(L, [RINGC[0], 4.3, RINGC[2]], 5, 1, "#7A2E2A", 1.15);
  if (s === "CHI-01") k.frappe.forEach((t0, i) => { const p: V3 = [SACC[0] + (i % 2 ? 0.1 : -0.1), 2.05, SACC[2] + 0.42]; impact(L, T, t0, p, 0, 0.45); eclats(L, T, t0, p, { n: 14, v: 1.6, dir: [0, 0.3, 0.5], c: ["#E8D8B8"], k: "platre", e: 0.03, g: i * 30, plat: false }); });
  if (s === "CHI-02") { const a = qui(J, "ali"), g = mainDe(a.sq as never, "g"), dr = mainDe(a.sq as never, "d"), P = pt(g, [0, 0, 0.06]), Q = pt(dr, [0, 0, 0.06]), ph = phaseCorde(d, T), y = (P[1] + Q[1]) / 2; corde(L, P, Q, a.ry, ph, mel(y - 0.03, 3.05 - y, (1 - Math.cos(ph)) / 2)); }
  if (s === "CHI-03" || s === "CHI-04") for (const c of coupsChi(d, s)) { if (c.rate || T < c.t || T > c.t + 0.8) continue; const v = J.acts.find((x) => x.id === c.vers), a = J.acts.find((x) => x.id === c.de); if (v && a) { const p = point(v, "tete"); impact(L, T, c.t, [p[0] - 0.42 * Math.sin(a.ry), p[1] - 0.1, p[2] - 0.42 * Math.cos(a.ry)], a.ry, 0.8); } }
  poussiere(L, T, { c: [0.5, 2.6, 0], s: [13, 4, 9] }, 70, "#FFE2B4", 1.2);
}

// ------------------------------------------------------------------ La Cour suprême : la condamnation géante se déchire de haut en bas
function cour(L: ListeO, d: Donnees, T: number): void {
  const k = K(d), D = COUR.drap, h = D.h / RANGS, w = LARGEUR_BANDE * D.l;
  tube(L, [-D.l / 2 - 0.35, D.y + 0.06, D.z], [D.l / 2 + 0.35, D.y + 0.06, D.z], 0.14, "#8A6A3A", "lisse"); for (const s of [-1, 1]) tube(L, [s * D.l * 0.46, D.y + 0.06, D.z], [s * D.l * 0.46, D.y + 2.2, D.z], 0.05, "#C8B48C", "tissu");
  const TA = k.annule + 0.02, vent = 0.035 * Math.sin(T * 2.1);
  for (let i = 0; i < RANGS; i++) for (const c of [0, 1] as const) {
    const s = c ? 1 : -1, t0 = TA + i * 0.05, u = Math.max(0, T - t0), g = i * 7 + c * 3, x0 = s * (D.l / 2 - w / 2), y0 = D.y - h * (i + 0.5);
    if (u > 2.6) continue;
    const e = lisse(Math.min(1, u / 0.35)), ch = 0.35 * e * 0.4 + 2.1 * Math.max(0, u - 0.12) ** 2, y = Math.max(COUR.y + 0.03, y0 - ch), sol = y <= COUR.y + 0.04;
    const M = tr(null, [x0 + s * (0.55 * e + (1.1 + 0.7 * alea(g)) * u), y, D.z + (vent * (i + 1)) / 3 + (0.5 + 1.2 * alea(g * 3)) * u + 0.02 * i], sol ? [-PI / 2, 0, s * 0.8] : [(-0.4 - 0.9 * alea(g * 5)) * u, s * (0.5 * e + 0.8 * u), -s * (0.22 * e + (0.5 + alea(g * 7)) * u)]);
    pq(L, [0, 0, 0], [w, h * 1.004], texBande(i, c), { M, alpha: true, rug: 0.9 }); if (u > 0) pq(L, [0, 0, -0.01], [w, h], texBande(i, c), { M: tr(M, [0, 0, 0], [0, PI, 0]), alpha: true, rug: 0.95 });
  }
  if (T >= TA) for (let i = 0; i < 5; i++) eclats(L, T, TA + i * 0.09, [0.1 * Math.sin(i * 2), D.y - 0.8 - i * 1.5, D.z + 0.3], { n: 22, v: 2.6, dir: [0, 0.35, 0.75], c: ["#F2ECDC", "#E9DFC6", "#FFFFFF", "#D8A09A"], k: "papier", e: 0.2, g: i * 60, sol: COUR.y, temps: 0.62 });
  // les pigeons des marches s'envolent quand la feuille craque
  ([[-6.2, 4.1, 0.6], [-5.2, 5.0, 1.4], [5.4, 4.2, -0.7], [6.6, 5.6, -1.2], [-7.4, 5.8, 0.9], [7.6, 4.4, -0.4]] as const).forEach(([x, z, ry], i) => {
    const p: V3 = [x, marcheY(z), z], t0 = TA + 0.06 + 0.07 * i, S = PIGEONS[i % 4]; if (T > t0 + 3) return;
    if (T < t0) { oiseau(L, tr(null, p, [0, ry, 0], 0.46), S, vie(T, i * 3)); return; }
    const { M, k: q } = trajetEnvol(T, t0, p, x < 0 ? -1.1 : 1.1, i, 1.15); oiseau(L, tr(M, [0, 0, 0], undefined, 0.55), S, { ...REPOS, paupiere: 0, colere: 0, bec: 0.4, aileG: q, aileD: q, bat: battement(T, 8, i * 1.7), tasse: 0.6 * q, tangage: 0.35 * q });
  });
}

// ------------------------------------------------------------------ 1981, 1984, les enfants
function vestiaire(L: ListeO, d: Donnees, T: number, s: Seg): void {
  const k = K(d), g = gantsEtat(d, T), n = s === "VES-02" ? (T > k.defaites ? 2 : T > k.victoires ? 1 : 0) : 0;
  paire(L, g.p, PI / 2, g.bal, "#9E2226", 1, lisse(Math.min(1, g.k * 1.2))); pq(L, [TABLEAU[0], TABLEAU[1], TABLEAU[2] + 0.06], [3.24, 2.24], texBilan(n), { rug: 0.95, brut: undefined });
  for (const [t0, y] of [[k.victoires, 0.2], [k.defaites, -0.5]] as const) eclats(L, T, t0, [TABLEAU[0], TABLEAU[1] + y, TABLEAU[2] + 0.12], { n: 30, v: 0.9, dir: [0, 0.1, 0.5], c: ["#F2EFE2"], k: "platre", e: 0.035, plat: false, temps: 0.6, g: 5 });
  poussiere(L, T, { c: [-1.5, 2.8, 0.2], s: [10, 3.6, 5] }, 90, "#FFD8A0", 1.4);
}
const NUAGES = Array.from({ length: 22 }, (_, i) => ({ x: (alea(i * 3) - 0.5) * 90, y: -5 - 6 * alea(i * 5), z: -9 - 40 * alea(i * 7), e: 2.4 + 3.4 * alea(i * 11) }));
function avion(L: ListeO, T: number): void {
  NUAGES.forEach((n, i) => { const x = ((((n.x - T * (5 + 60 / -n.z)) % 90) + 135) % 90) - 45; for (let q = 0; q < 5; q++) sp(L, [x + (q - 2) * n.e * 0.55, n.y + 0.3 * n.e * alea(i * 5 + q), n.z + n.e * 0.3 * (alea(i + q * 3) - 0.5)], [n.e * (1.1 + 0.4 * alea(q + i)), n.e * (0.5 + 0.3 * alea(q * 3 + i)), n.e], q % 2 ? "#FFF4E6" : "#FFE8D0", "sans"); });
  for (let i = 0; i < 3; i++) { const x = ((((i * 11 - T * 16) % 34) + 51) % 34) - 17; for (let q = 0; q < 4; q++) sp(L, [x + q * 1.0, -3.4 - 0.5 * i + 0.2 * alea(q), 3.0 + i], [1.8, 0.8, 1.3], "#FFF6EC", "sans"); }
}
function hopital(L: ListeO, d: Donnees, T: number): void {
  // bulles de savon, ballons, étoiles aux petits coups de poing
  for (let i = 0; i < 16; i++) { const x = alea(i * 3) + T * 0.09 * (0.7 + 0.6 * alea(i * 5)), u = x - Math.floor(x), q = Math.floor(x) * 13 + i, e = 0.12 + 0.16 * alea(q * 7); const p: V3 = [-3.6 + 7.2 * alea(q * 3) + 0.3 * Math.sin(T * 1.2 + i), 0.6 + 3.6 * u, -3.35 + 0.4 * alea(q * 5)]; sp(L, p, [e, e, e], "#CFF0FF", "verre"); sp(L, [p[0] - e * 0.22, p[1] + e * 0.24, p[2] + e * 0.3], [e * 0.16, e * 0.16, e * 0.1], "#FFFFFF", "lum", undefined, null, 1.2); }
  ([[-2.05, 3.25, "#E8604A"], [-1.7, 3.55, "#4A9AC8"], [-2.4, 3.65, "#F6C64A"]] as const).forEach(([x, y, c], i) => { const q: V3 = [x + 0.07 * Math.sin(T * 1.1 + i * 2), y + 0.05 * Math.sin(T * 1.4 + i), -3.1 + 0.15 * i]; sp(L, q, [0.62, 0.74, 0.62], c, "lisse"); sp(L, [q[0] - 0.14, q[1] + 0.16, q[2] + 0.24], [0.12, 0.16, 0.06], "#FFFFFF", "lum", undefined, null, 0.9); tube(L, [q[0], q[1] - 0.37, q[2]], [-2.05, 1.0, -3.3], 0.015, "#FFFFFF"); });
  bx(L, [-2.05, 0.5, -3.3], [0.5, 1.0, 0.5], "#6AB47A", "lisse", undefined, null, undefined, false);
  for (const t0 of frappes(d)) { const u = T - t0; if (u < 0 || u > 0.4) continue; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t0 * 3, r = 0.2 + 1.3 * u, e = 0.13 * (1 - u / 0.4); bx(L, [0.16 + Math.cos(a) * r * 0.5, 1.34 + Math.sin(a) * r, 0.24 + Math.sin(a * 2) * r * 0.4], [e, e, e * 0.4], i % 2 ? "#FFE066" : "#FFFFFF", "lum", [0, 0, a + T * 6], null, 1.5, false); } }
}

// ------------------------------------------------------------------ Atlanta 1996
const MECHE_FIN: V3 = [VASQUE[0] + 1.7, VASQUE[1] + 0.1, VASQUE[2] + 1.75];
function stade(L: ListeO, d: Donnees, T: number, s: Seg, cam: Cam3): void {
  const k = K(d), J = jeu(d, T), f = feuVasque(d, T), feu = f > 0;
  for (let e = 0; e < 3; e++) for (let i = 0; i < STADE.n; i++) { if (libre(e, i)) continue; const { M, l } = pan(e, i), q = feu ? ((Math.floor(T * 3.2 + i * 0.37) % 2) + 1) as 1 | 2 : 0; pq(L, [0, 0, 0], [l + 0.1, Math.hypot(STADE.h[e], STADE.prof[e])], texTribune((i * 5 + e * 3) % 4, q), { M, r: [-Math.atan2(STADE.prof[e], STADE.h[e]), 0, 0], brut: mel(0.86, 1.12, f) }); }
  // éclairs d'appareils photo dans les tribunes
  for (let i = 0; i < (feu ? 60 : 34); i++) { const x = T * 1.7 + alea(i * 3) * 9, u = x - Math.floor(x), q = Math.floor(x) * 41 + i * 7; if (u > 0.2) continue; const e = Math.floor(alea(q) * 3), n = Math.floor(alea(q * 3) * STADE.n); if (libre(e, n)) continue; const P = pan(e, n); sp(L, pt(P.M, [(alea(q * 5) - 0.5) * P.l, (alea(q * 7) - 0.5) * STADE.h[e] * 0.8, 1.2]), [0.62, 0.62, 0.62], "#FFFFFF", "lum", undefined, null, 2.6 * (1 - u / 0.2)); }
  public3(L, T, PLACES_STADE, cam, { teintes: ["#C8D0E8", "#8AA0D8", "#D89AA8", "#E8D4A0", "#7A8AC8", "#F0ECE4"], energie: feu ? 0.95 : 0.22, lampes: 0.35, k: mel(0.8, 1.05, f), pres: 12, garde: 3 });
  const rel = J.acts.find((x) => x.id === "relais"), ali = J.acts.find((x) => x.id === "ali");
  const cours = s === "VAS-02" || s === "VAS-03" || (s === "VAS-04" && rel?.pose.bd[0] !== undefined && (rel.pose.bd[0] as number) < -2);
  if (rel && cours) { const M = torcheM(rel, "d", [-0.18, rel.ry, 0.08]), h = pt(M, [0, 0.95, 0]); torche(L, M); flamme(L, T, h, 0.95, 0.42, { n: 24, g: 3 }); etincelles(L, T, h, [0.3, 0.3], 2.2, 12, { v: 0.8, e: 0.06, g: 5 }); }
  if (ali) { const M = torcheM(ali, "d", inclinaison(d, T, s)); torche(L, M); if (s !== "VAS-04") { const h = pt(M, [0, 0.95, 0]), n = s === "VAS-05" ? lisse(Math.min(1, (T - deb(d, s)) / 0.45)) : 1; flamme(L, T, h, 0.92 * n, 0.4 * n, { n: 26, g: 9 }); etincelles(L, T, h, [0.3, 0.3], 1.9, 14, { v: 0.7, e: 0.05, g: 15 }); } }
  // le câble, et la petite flamme qui court vers la vasque
  const P = cable(L, MECHE, MECHE_FIN, 0.9, 0.07, "#D8C48A", 12), t0 = k.vasque - 0.3, u = (T - t0) / (k.flamme - t0);
  if (u > 0 && u < 1.05) { const x = Math.min(0.999, u) * 12, i = Math.floor(x), w = x - i, p: V3 = [mel(P[i][0], P[i + 1][0], w), mel(P[i][1], P[i + 1][1], w), mel(P[i][2], P[i + 1][2], w)]; flamme(L, T, [p[0], p[1] - 0.1, p[2]], 1.9, 0.95, { n: 34, g: 41, vite: 2.6 }); etincelles(L, T, p, [0.6, 0.6], 2.6, 30, { v: 1.3, e: 0.11, g: 60 }); }
  if (feu) {
    const F: V3 = [VASQUE[0], VASQUE[1] + 0.1, VASQUE[2]], souffle = Math.exp(-(T - k.flamme) / 0.5); flamme(L, T, F, 13.5 * f * (1 + 0.3 * souffle), 6.0 * Math.sqrt(f), { n: 130, g: 77, vite: 1.25 }); etincelles(L, T, F, [4, 4], 17, 110, { v: 0.42, e: 0.2, g: 200, vent: 0.12 });
    halo(L, [F[0], F[1] + 4, F[2]], 34, cam.pos, 0.34 * f, true, 0.55);
    if (T < k.flamme + 1.2) for (let i = 0; i < 70; i++) { const v = T - k.flamme, a = alea(i * 3) * 2 * PI, b = 0.2 + 1.1 * alea(i * 5), q = (7 + 9 * alea(i * 7)) * v, e = 0.26 * (1 - v / 1.2); if (e > 0.02) bx(L, [F[0] + Math.cos(a) * Math.cos(b) * q, F[1] + Math.sin(b) * q - 4 * v * v, F[2] + Math.sin(a) * Math.cos(b) * q], [e, e, e], i % 3 ? "#FFC23A" : "#FFF0B0", "lum", [i, v * 6, 0], null, 1.8, false); }
    const C = ["#FFD27A", "#9AC8FF", "#FF9AA8", "#FFF0C8"]; for (let i = 0; i < 9; i++) { const av = i % 3 === 0; fusee(L, T, k.flamme + 0.35 + i * 0.52, av ? [-34 + 30 * alea(i * 3), 44 + 8 * alea(i), 150] : [-46 + 84 * alea(i * 7), 40 + 14 * alea(i * 3), -62 - 12 * alea(i)], av ? 15 : 11, C[i % 4], i * 100); }
  }
  if (s === "VAS-02") { const a = deb(d, s); fusee(L, T, a - 0.2, [-30, 44, -70], 12, "#9AC8FF", 1); fusee(L, T, a + 0.7, [16, 50, -76], 13, "#FFD27A", 300); fusee(L, T, a + 1.5, [-8, 42, -80], 11, "#FF9AA8", 600); }
}
function remise(L: ListeO, d: Donnees, T: number, s: Seg, cam: Cam3): void {
  const k = K(d); if (s === "VAS-10") { poussiere(L, T, { c: [-14, 2.4, 0.4], s: [5, 2.4, 3] }, 46, "#FFE4B8", 1.3); return; }
  const fin = k01(T, k.une - 0.3, k.une + 0.2); public3(L, T, PLACES_REMISE, cam, { teintes: ["#C8963A", "#A8545A", "#4A7AAA", "#E0D4BC", "#6A8A6A", "#B87A9A"], energie: mel(0.35, 0.95, fin), k: 0.95, pres: 11 });
  const a = qui(jeu(d, T), "ali") as ActeurM, q = pose3(d, T);
  if (q <= 0.86) { const M = rubanM(a, q), R = 0.36, c = "#2E5AA8"; let p = pt(M, [R, 0, -0.04]); for (let i = 1; i <= 8; i++) { const b = (i / 8) * PI, n = pt(M, [Math.cos(b) * R, 0, -0.04 - Math.sin(b) * R * 0.8]); tube(L, p, n, 0.07, c, "tissu"); p = n; } const b = mel(0.15, 1.35, lisse(q)), l = 0.72, e: V3 = [0, -Math.sin(b) * l, 0.38 + Math.cos(b) * l]; for (const x of [-1, 1]) { tube(L, pt(M, [x * R, 0, -0.04]), pt(M, [x * R, 0, 0.38]), 0.07, c, "tissu"); tube(L, pt(M, [x * R, 0, 0.38]), pt(M, e), 0.08, c, "tissu"); } disqueOr(L, M, [e[0], e[1] - 0.17, e[2] + 0.01], 0.42); }
  if (T > k.une - 0.35) feuilles(L, T, { c: [0, 4, -0.8], s: [13, 9, 6] }, 80, ["#F2C040", "#FFE08A", "#FFFFFF", "#4A7AC0"], 1.3);
}
function paix(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const k = K(d), M = tr(null, GLOBE, [0.32, T * 0.32, 0]), R = 2.3;
  for (let i = 0; i < 340; i++) { const y = 1 - (2 * (i + 0.5)) / 340, r = Math.sqrt(1 - y * y), a = i * 2.39996, terre = Math.sin(a * 2 + y * 3) + Math.sin(a * 3 - y * 5) * 0.7 + Math.cos(y * 7 + a) * 0.5 > 0.25, e = terre ? 0.13 : 0.05; bx(L, [Math.cos(a) * r * R, y * R, Math.sin(a) * r * R], [e, e, e], terre ? "#FFE6B0" : "#9AD0FF", "lum", undefined, M, terre ? 1.4 : 1.15, false); }
  for (let j = 0; j < 3; j++) { const N = tr(null, GLOBE, [0.32 + j * 1.05, T * 0.2 + j, 0.4 * j]); for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI, b = ((i + 0.55) / 40) * 2 * PI; tube(L, pt(N, [Math.cos(a) * 2.62, 0, Math.sin(a) * 2.62]), pt(N, [Math.cos(b) * 2.62, 0, Math.sin(b) * 2.62]), 0.022, "#CFE8FF", "lum", 1.0); } }
  const c = colombeEtat(d, T); colombe(L, tr(null, c.p, [c.pen, c.ry, 0], 0.78, "YXZ"), c.ph, c.ouv);
  for (let i = 0; i < 6; i++) { const a = T * 0.85 + i * 1.047, r = 3.6 + 0.4 * Math.sin(i * 2), p: V3 = [GLOBE[0] + Math.sin(a) * r, GLOBE[1] - 0.5 + 0.35 * i + 0.3 * Math.sin(T * 1.6 + i), GLOBE[2] + Math.cos(a) * r * 0.8]; colombe(L, tr(null, p, [-0.12, a + PI / 2, 0.3], 0.8, "YXZ"), T * 15 + i * 1.3, 1); }
  public3(L, T, PLACES_PAIX, cam, { teintes: ["#E0D4BC", "#5A7AA0", "#A86A5A", "#4A6A5A", "#C8A04A", "#7A5A8A", "#D8DCE4"], energie: mel(0.1, 0.6, k01(T, k.messager - 0.2, k.messager + 0.3)), costume: 0.5, k: 1.05 });
  poussiere(L, T, { c: [0, 4, -1], s: [14, 7, 9] }, 60, "#E8F4FF", 1.2);
}

export function dessinerEffets(d: Donnees, T: number, cam: Cam3, ou: Ou): ListeO {
  const L = liste(), s = H.seg(d, T);
  switch (ou) {
    case "armee": armee(L, d, T, s, cam); break;
    case "vitrine": ceinture(L, ceintureM(d, T), 1.05); poussiere(L, T, { c: [0, 2.8, 0.6], s: [7, 3.4, 4] }, 60, "#FFE2B0", 1.3); break;
    case "bureau": bureau(L, d, T); break;
    case "tribunal": tribunal(L, d, T, s, cam); break;
    case "porte": laPorte(L, d, T, s, cam); break;
    case "chicago": chicago(L, d, T, s); break;
    case "cour": cour(L, d, T); break;
    case "vestiaire": vestiaire(L, d, T, s); break;
    case "table": poussiere(L, T, { c: [0, 2.8, 0.4], s: [9, 3.6, 4] }, 60, "#FFF0D4", 1.1); if (s === "VES-03") public3(L, T, PLACES_PRESSE, cam, { teintes: ["#6A5E54", "#4A566A", "#7A6A5A", "#5E4E58"], energie: 0, costume: 0.4, garde: 1.2 }); break;
    case "avion": avion(L, T); break;
    case "hopital": hopital(L, d, T); break;
    case "stade": stade(L, d, T, s, cam); break;
    case "remise": remise(L, d, T, s, cam); break;
    default: paix(L, d, T, cam);
  }
  return L;
}
