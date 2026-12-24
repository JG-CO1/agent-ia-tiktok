/** Lieu « banc » : dernier chapitre (398,3 → 495,8 s). Décors : `madrid` (adieux, puis les trois coupes), `berlin` (penalty, carton), `couloir`, `salon`, `classe`, `herbe`, `tunnel`, `presse`, `rue`, `aube`. PUR. */
import { bx, cy, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, memoLieu, type Eclairage } from "../../../atelier/Scene";
import { ASSISE, chaise, eclats, gouttes, impacts, pluie, porte, poussiere, rai, repere, table, tasse, vapeur } from "../../../atelier/decors";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { EQ, ballon, but, coupe, eponge, photos, seau, texUneZ } from "./emprunts";
import { confettis, gerbe, haloFront, haloPied, public98, rampes, vague } from "../stade98/stade";
import { H, K, deb, ouDe, type Ou } from "./coupe";
import { HBUR, PORTE_C, PORTE_S, PUPITRE, SOULIERS, construit, tableEcole } from "./decor";
import { publicBlanc, tifo } from "./foule";
import { BLEU, CHOC_T, CX, CZ, EC, ENV, EPONGE, HTAB, NC, PH4, RANGS, SEAU, TAB, VEST, bleuDe, coupes, cupA, eclair, enveloppe, jeu, levee, objets, plot, plots, soulier, tableHaut } from "./jeu";
import { B, BANC, PI, RB, alea, borne, brasSeul, dist, etincelle, fen, halo, k01, lisse, m3, mel, nuance, pt, tr, tube, type M4, type V3, type Vue } from "./outils";
import { texBande, texCahier, texDiplome } from "./toile";

const fixe = memoLieu((ou) => construit(ou as Ou));
const N = false as const;
// ------------------------------------------------------------------ Objets solides propres à un plan
/** Ouverture de la porte du couloir : elle se ferme sur les chaussures, puis se rouvre. */
const porteC = (d: Donnees, T: number): number => { const s = H.seg(d, T); return s === "ROU-04" ? 1 : s === "ROU-05" ? 1 - 0.985 * k01(T, deb(d, s) + 0.02, deb(d, s) + 0.72) : 0.015 + 0.985 * k01(T, K(d).porte - 0.03, K(d).porte + 0.12); };
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), k = K(d);
  if (ou === "couloir") porte(L, [-0.84, 0, -13], 0, 1.62 * porteC(d, T), { l: 1.68, h: 3.26, c: "#3E5684", k: "lisse" });
  if (ou === "salon") {
    if (s === "SEL-05") { table(L, repere(TAB), [3.3, HTAB, 1.35], "#A8743E"); chaise(L, repere([0, 0, 0.5]), ASSISE(1.02), "#8A5E3A"); porte(L, PORTE_S, 0, 0, { l: 1.5, h: 3.26, c: "#7A9A8A" }); }
    else { table(L, repere([1.35, 0, 0.35], 0.06), [2.0, 0.62, 1.0], "#8A5E3A", "bois", "table basse"); const u = T - k.non; porte(L, PORTE_S, 0, s === "COU-03" ? 1.25 * Math.exp(-Math.max(0, u) / 0.4) + 0.12 * Math.sin(u * 14) * Math.exp(-u * 3) + 0.25 : 0, { l: 1.5, h: 3.26, c: "#7A9A8A" }); }
  }
  if (ou === "classe") {
    const h = tableHaut(d, T); tableEcole(L, tr(null, [PUPITRE[0], h.y, PUPITRE[2]], [0.02, 0, h.rz]), 1.24, 0.81, 0.74, "#E0B070");
    const a = s === "LAC-01" ? k01(T, k.ouvre - 0.02, k.ouvre + 0.45) : s === "LAC-02" ? 1 : s === "LAC-03" || s === "LAC-04" ? 0.4 : 0; porte(L, PORTE_C, 0, 1.85 * a, { l: 1.6, h: 3.36, c: "#7A4E2C", vitre: true });
  }
  return L;
}

// ------------------------------------------------------------------ Ce qui ne pèse rien
/** Où se lève le carton : droit devant l'objectif, sur le ciel noir. */
export const CARTON: V3 = [0, 4.65, -2.9];
const HERBE = ["#5E9A3E", "#6CA84E", "#4E7E34"];
const ombreSol = (L: ListeO, p: V3, k: number, e = 1.5, c = "#1E3A1E"): void => { if (k > 0.03) cy(L, [p[0], 0.012, p[2]], [e * (0.35 + 0.65 * k), 0.02, e * (0.35 + 0.65 * k)], "#1E3A1E", "sans", undefined, null, undefined, N); };
function effets(d: Donnees, T: number, cam: Vue, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), k = K(d), a = deb(d, s), u = T - a, j = jeu(d, T);
  if (j.b) { if (j.vieux) ballon(L, j.b, j.rot, j.e ?? 1, "#E8DCC0", "#6A5038"); else ballon(L, j.b, j.rot, j.e ?? 1); }
  j.plus?.(L);
  if (j.zz && j.front) haloFront(L, j.zz.sq, j.front);
  if (j.pt && j.pied) haloPied(L, j.pt.sq, cam, j.pied);
  if (ou === "madrid") madrid(L, d, T, cam, s, u);
  else if (ou === "berlin") berlin(L, d, T, cam, s, u);
  else if (ou === "couloir") {
    const o = porteC(d, T);
    if (s !== "ROU-04") { const l = s === "COU-01" ? levee(d, T) : 0, h = j.zz && l > 0 ? j.zz : null; for (const [i, dx] of [[0, 0], [1, 0.5]] as const) { const P: V3 = h ? [mel(SOULIERS[0] + dx, 0.72 + (i ? 0.1 : -0.08), l), mel(0, 0.98 - 0.06 * i, l), mel(SOULIERS[2] + 0.06 * i, -11.7 + 0.02 * i, l)] : [SOULIERS[0] + dx, 0, SOULIERS[2] + 0.06 * i]; soulier(L, tr(null, P, [1.2 * l, (i ? -0.55 : 0.28) * (1 - l) + 0.4 * l, i && !l ? 0 : 0.1 * l], 0.95)); } }
    // la lumière de la porte sur le carrelage
    const w = Math.max(0.04, o); pq(L, [0.45 + 0.35 * (1 - o), 0.012, -10.6], [2.2 * w + 0.25, 4.6], texBande(), { r: [-PI / 2, 0, -0.12 * (1 - o)], alpha: true, additif: true, opac: Math.round(14 * mel(0.35, 0.8, o)) / 20, brut: 0.9 });
    if (o > 0.1) { rai(L, [0, 3.2, -14], [0.4, 0.2, -9.4], 1.1 * o, cam.pos, 0.3 * o); poussiere(L, T, { c: [0.2, 1.6, -11], s: [2.6, 3, 4] }, Math.round(50 * o), "#FFE0B0", 1.4); halo(L, [0, 1.8, -14.4], cam, 4.6, 0.4 * o); }
  } else if (ou === "salon") salon(L, d, T, cam, s, u);
  else if (ou === "classe") classe(L, d, T, cam, s, u);
  else if (ou === "herbe") herbe(L, d, T, cam, s, u);
  else if (ou === "tunnel") {
    halo(L, [0, 3.4, -45], cam, 15, 0.75); halo(L, [0, 3.6, -44.6], cam, 8, 0.5, false); for (let i = 0; i < 4; i++) rai(L, [-2 + i * 1.4, 5.4, -43], [-3 + i * 2, 0.4, -24], 1.0, cam.pos, 0.22);
    poussiere(L, T, { c: [0, 2.6, cam.pos[2] + (s === "REA-01" ? -10 : 5)], s: [6, 5, 12] }, 90, "#FFF4D8", 1.3); photos(L, T, { c: [0, 7, -66], s: [30, 8, 1] }, 9); photos(L, T + 0.05, { c: [4, 5, -66], s: [30, 8, 1] }, 7);
    for (let i = 0; i < 26; i++) { const f = (alea(i * 3) + T * 0.16) % 1; bx(L, [5 * (alea(i) - 0.5) + 0.3 * Math.sin(T * 2 + i), 6 - 6 * f, -40 - 4 * alea(i * 7)], [0.16, 0.02, 0.11], i % 3 ? "#FBFBF8" : "#E8C860", "papier", [T * 3 + i, i, T * 2], null, undefined, N); }
  } else if (ou === "presse") presse(L, d, T, cam, s);
  else if (ou === "rue") rue(L, d, T);
  else aube(L, d, T, cam, s);
  return L;
}
/** Coupe d'argent claire : laque pâle et anses de métal (le métal pur devient noir la nuit, il n'a que le ciel à refléter). */
function coupeArgent(L: ListeO, M: M4, e: number): void {
  const G = tr(M, [0, 0, 0], undefined, e), c = "#DCE4F0", v = "#F4F7FC";
  bx(L, [0, 0.06, 0], [0.42, 0.12, 0.42], "#2A2E38", "lisse", undefined, G, undefined, false); cy(L, [0, 0.2, 0], [0.12, 0.2, 0.12], c, "lisse", undefined, G, undefined, false); sp(L, [0, 0.3, 0], [0.2, 0.12, 0.2], v, "lisse", undefined, G);
  sp(L, [0, 0.58, 0], [0.5, 0.56, 0.5], c, "lisse", undefined, G); cy(L, [0, 0.62, 0], [0.515, 0.05, 0.515], "#A8B4C8", "metal", undefined, G, undefined, false); cy(L, [0, 0.8, 0], [0.54, 0.16, 0.54], v, "lisse", undefined, G, undefined, false); cy(L, [0, 0.882, 0], [0.45, 0.012, 0.45], "#8C98AE", "lisse", undefined, G, undefined, false);
  for (const s of [-1, 1]) { const A: V3[] = [[s * 0.2, 0.74, 0], [s * 0.42, 0.76, 0], [s * 0.44, 0.56, 0], [s * 0.2, 0.44, 0]]; for (let i = 0; i < 3; i++) tube(L, pt(G, A[i]), pt(G, A[i + 1]), 0.055 * e, c, "lisse"); }
}
function madrid(L: ListeO, d: Donnees, T: number, cam: Vue, s: string, u: number): void {
  const k = K(d), adieu = s.startsWith("ADI");
  const E: (x: number, z: number) => number = s === "ADI-01" ? vague(T, deb(d, s) + 0.1, 9, -48, 0.5, 1.2, 0.95, 40) : s === "ADI-02" ? () => 0.95 : s === "ADI-03" ? vague(T, k.vague, 14, -48, 0.35, 1.2, 1.0, 34) : s === "ADI-04" ? () => 0.62 : s === "ADI-05" ? () => 0.7 : adieu ? vague(T, k.tete + 0.42, 0, 44, 0.75, 1.2, 1.15, 70) : (x, z) => { const t = [k.c1, k.c2, k.c3, k.pied + 0.4].filter((q) => T > q); const b = s === "REA-03" ? 0.4 : 0.7; return t.length ? vague(T, t[t.length - 1], BANC[0], 0, b, 1.2, 1.0, 60)(x, z) : b; };
  publicBlanc(L, T, cam, E, adieu ? 0.95 : s === "REA-04" ? 0.92 : 0.62, s === "ADI-03" ? (x, z) => z < -51.2 && Math.abs(x) < 8 : undefined); rampes(L, cam, adieu ? 0.5 : 1); but(L, T, 40, 1, s === "ADI-06" || s === "ADI-07" || s === "ADI-05" ? CHOC_T(d) : undefined);
  if (s === "ADI-04") tifo(L, T, k.tifo, 0.96);
  if (adieu) photos(L, T, { c: [0, 14, s === "ADI-05" || s === "ADI-04" ? 60 : -58], s: [60, 18, 1] }, 1.6);
  if (s === "ADI-01" || s === "ADI-02") confettis(L, T, deb(d, "ADI-01") - 4, [8, 6, -43], [26, 12, 5], 170, ["#FBFBF8", "#E8C860", "#F2F3F6"]);
  if (s === "ADI-03") confettis(L, T, deb(d, "ADI-01") - 4, [0, 9, -34], [50, 18, 14], 200, ["#FBFBF8", "#E8C860", "#F2F3F6"], 1.5);
  if (s === "ADI-06" || s === "ADI-07") { const q = jeu(d, k.tete).b!; gerbe(L, T - k.tete, q, [0, 0.35, 1], 0.5, 3, 20, 0.9); eclats(L, T, k.tete + 0.36, [-0.6, 0.05, 33.4], { n: 22, v: 1.8, c: HERBE, k: "herbe", e: 0.1 }); if (T > k.tete - 0.02) etincelle(L, q, cam.pos, T - k.tete, 1.3); }
  if (s === "ADI-07") confettis(L, T, k.tete + 0.1, [0, 8, 27], [30, 14, 4], 150, ["#FBFBF8", "#E8C860", "#F2F3F6"], 2.4);
  if (adieu) return;
  // les trois coupes
  const z = jeu(d, T).zz, C = coupes(d, T, z ? z.sq : null), p = B(-0.4, 0, 3.4), t = s === "REA-03" ? k.c1 : s === "REA-04" ? k.c2 : k.c3;
  for (const c of C) { coupeArgent(L, c.M, EC); if (c.vole) { for (let i = 1; i < 7; i++) tube(L, [c.p[0] + 0.12 * (i % 3 - 1), c.p[1] + 0.6 + i * 0.5, c.p[2] + 0.1 * (i % 2)], [c.p[0] + 0.12 * (i % 3 - 1), c.p[1] + 1.05 + i * 0.5, c.p[2] + 0.1 * (i % 2)], 0.035, "#E8F0FF", "lum", 1.1 - 0.14 * i); halo(L, [c.p[0], c.p[1] + 0.4, c.p[2]], cam, 2.6, 0.45, false); } }
  if (s === "REA-03" || s === "REA-04" || s === "REA-05") { ombreSol(L, p, k01(T, t - 0.9, t) * (1 - k01(T, t, t + 0.15))); const n = C[s === "REA-03" ? 0 : s === "REA-04" ? 1 : 2]; if (n && !n.vole) { etincelle(L, [n.p[0] - 0.3, n.p[1] - 0.1, n.p[2]], cam.pos, T - t, 0.95); eclats(L, T, t, [p[0] + 0.35, 1.05, p[2]], { n: 26, v: 2.8, dir: [-0.5, 0.1, 0], c: ["#F2F4F8", "#E8C860", "#C8D4E8"], k: "papier", e: 0.12, g: s.charCodeAt(5) * 9 }); } }
  if (T > k.c1) confettis(L, T, k.c1, B(0, 6, -4.6), [5, 12, 40], 220, ["#FBFBF8", "#E8C860", "#D8E0F0"], 2.0);
  if (s === "REA-06" || s === "REA-07") { const i = Math.floor(u / 0.8), c = C[i % 3]; if (c) etincelle(L, [c.p[0] - 0.25, c.p[1] + 0.25, c.p[2] + 0.1], cam.pos, u - i * 0.8, 0.7); }
  if (s === "REA-07") { ombreSol(L, jeu(d, T).b!, k01(T, k.pied - 0.7, k.pied), 0.8); eclats(L, T, k.pied + 0.28, [jeu(d, k.pied + 0.4).b![0], 0.04, jeu(d, k.pied + 0.4).b![2]], { n: 14, v: 1.2, c: HERBE, k: "herbe", e: 0.08 }); }
  photos(L, T, { c: [44, 12, 0], s: [1, 16, 70] }, 1.6);
}
function berlin(L: ListeO, d: Donnees, T: number, cam: Vue, s: string, u: number): void {
  const k = K(d), pen = s.startsWith("PEN"), b = T > k.barre ? 1.1 : 0.55;
  public98(L, T, cam, { gens: "france", energie: pen ? (s === "PEN-01" ? 0.7 : b) : s === "ROU-03" ? 0.12 : 0.18, lum: pen ? 0.62 : s === "ROU-03" ? 0.3 : 0.2 }); rampes(L, cam, pen ? 1 : 0.35);
  but(L, T, 40, 1); if (pen) photos(L, T, { c: [0, 14, 60], s: [66, 18, 1] }, 1.6);
  if (s === "PEN-02" || s === "PEN-03") { eclats(L, T, k.louche, [0, 0.05, 31.1], { n: 20, v: 1.9, dir: [0, 0.8, 0.7], c: HERBE, k: "herbe", e: 0.09 }); if (s === "PEN-03") { etincelle(L, [0.95, 3.84, 39.86], cam.pos, T - k.barre, 1.2); for (let i = 0; i < 16; i++) { const v = T - k.barre; if (v > 0 && v < 0.7) sp(L, [0.95 + (alea(i) - 0.5) * 2.4, 3.85 - 4.5 * v * v + 0.8 * v * alea(i * 3), 39.9 + (alea(i * 5) - 0.5) * 0.7 * v], [0.05, 0.05, 0.05], "#F4F8FF", "lum", undefined, null, 1); } eclats(L, T, k.ligne, [0.9, 0.05, 40.85], { n: 18, v: 1.4, c: ["#F4F6F0", "#6CA84E"], k: "herbe", e: 0.08 }); } }
  if (s === "ROU-01" || s === "ROU-03") for (let i = 0; i < 34; i++) { const x = ((alea(i * 3) * 24 + T * 1.7 * (0.6 + 0.7 * alea(i))) % 24) - 12, z = (s === "ROU-01" ? 3 : 4) - 8 * alea(i * 7), y = 0.05 + 0.5 * Math.max(0, Math.sin(T * 1.9 + i * 2)) * alea(i * 5); bx(L, [x, y, z], [0.18, 0.02, 0.12], ["#2448B0", "#F2F0EA", "#D8323A"][i % 3], "papier", [T * 2.4 + i, i, T + i], null, undefined, N); }
  if (s === "ROU-02") { // rien d'autre qu'un bras et un carton, sur le ciel noir
    const q = lisse(Math.min(1, (u + 0.16) / 0.4)), c = Math.cos(0.873), n = Math.sin(0.873), haut = mel(-1.7, 0, q), P = (x: number, y: number, z: number): V3 => [x, CARTON[1] + y * c + z * n * -1, CARTON[2] + y * n + z * c]; // repère face à l'objectif : y = haut de l'image, z = vers nous
    brasSeul(L, P(0.42, haut - 1.55, -0.05), P(0.04, haut - 0.42, 0), { haut: "#8A94AC", peau: "#D8A67C", nu: true }, [0, -n, c], 1); const C = tr(null, P(0, haut + 0.16, -0.02), [0.873, 0, 0.1 + 0.03 * Math.sin(T * 5)]); bx(L, [0, 0, 0], [0.78, 1.08, 0.035], "#E8262E", "papier", undefined, C, undefined, N); bx(L, [0, 0, 0.0195], [0.7, 1.0, 0.004], "#F2343C", "papier", undefined, C, undefined, N);
    halo(L, P(0, 0.2, -0.8), cam, 5.4, 0.16 * q);
  }
}
function salon(L: ListeO, d: Donnees, T: number, cam: Vue, s: string, u: number): void {
  poussiere(L, T, { c: [0, 2.4, 0], s: [8, 3, 5] }, 50, "#FFE8B8", 1.1); rai(L, [0.2, 3.8, -3.3], [0.9, 0.2, 0.6], 0.9, cam.pos, 0.2);
  if (s === "SEL-05") {
    for (let i = 0; i < 4; i++) { const q = enveloppe(d, T, i); if (!q) continue; const M = tr(null, q.p, [0, q.ry, 0]); bx(L, [0, 0, 0], [1.02, 0.05, 0.68], ENV[i], "papier", undefined, M, undefined, N); for (const m of [-1, 1]) bx(L, [m * 0.25, 0.03, 0.06], [0.58, 0.012, 0.03], nuance(ENV[i], 0.72), "papier", [0, m * 0.5, 0], M, undefined, N); cy(L, [0, 0.036, 0.02], [0.18, 0.03, 0.18], i === 3 ? "#F2F0EA" : "#E8B83A", "lisse", undefined, M, undefined, N); }
    tasse(L, [-1.25, HTAB, 1.35]); vapeur(L, [-1.25, HTAB + 0.24, 1.35], T, cam.pos, { n: 4, h: 0.7, r: 0.22, force: 0.25 }); bx(L, [1.3, HTAB + 0.03, 1.35], [0.62, 0.05, 0.44], "#2A2E38", "lisse", [0, -0.3, 0], null, undefined, N);
    return;
  }
  // tisane, télécommande, magazine : la vie tranquille
  tasse(L, [1.0, 0.62, 0.3]); vapeur(L, [1.0, 0.86, 0.3], T, cam.pos, { n: 4, h: 0.8, r: 0.22, force: 0.3 }); bx(L, [1.7, 0.65, 0.4], [0.5, 0.05, 0.66], "#D8323A", "papier", [0, 0.3, 0], null, undefined, N); cy(L, [1.45, 0.68, 0.0], [0.5, 0.1, 0.5], "#E8E4DA", "lisse", undefined, null, undefined, N); for (let i = 0; i < 5; i++) sp(L, [1.36 + 0.09 * i, 0.77, 0.04 * Math.sin(i * 2)], [0.13, 0.1, 0.13], ["#C8823A", "#D89A4A"][i % 2], "mat");
  if (s === "COU-03") { // parti : le coussin retombe, la télécommande tourne, les pantoufles restent
    const y = (h: number, v: number) => Math.max(0, h + v * u - 7 * u * u); bx(L, [-0.5, 0.62 + y(0.5, 2.2), -1.5], [0.58, 0.54, 0.2], "#E8B04A", "laine", [u * 7, 0.4, u * 5], null, undefined, N); bx(L, [0.1, 0.55 + y(0.7, 1.4), -1.3], [0.13, 0.08, 0.42], "#2A2E38", "lisse", [u * 11, u * 6, 0.4], null, undefined, N);
    for (const [x, z, r] of [[-0.75, -0.75, 0.3], [-0.2, -0.45, -1.2]] as const) { bx(L, [x, 0.05, z], [0.42, 0.06, 0.8], "#D8C8A8", "mat", [0, r, 0], null, undefined, N); bx(L, [x + 0.12 * Math.sin(r), 0.16, z + 0.12 * Math.cos(r)], [0.42, 0.18, 0.46], "#8A5E3A", "laine", [0, r, 0], null, undefined, N); }
    for (let i = 0; i < 14; i++) { const e = 0.08 * (1 - u); if (e > 0.02) sp(L, [-0.4 + 0.2 * i * (0.5 + u), 0.3 + 0.8 * alea(i) + 0.3 * u, -1.2 + 0.4 * alea(i * 3)], [e, e, e], "#F4E8D0", "sans"); }
  }
}
/** Le bras du formateur et son tampon : trois diplômes validés, un par syllabe. */
function classe(L: ListeO, d: Donnees, T: number, cam: Vue, s: string, u: number): void {
  const k = K(d), h = tableHaut(d, T), y = 0.81 + h.y; rai(L, [-6, 3.6, 0.4], [-1.2, 0.3, 0.9], 1.0, cam.pos, 0.22); poussiere(L, T, { c: [-1.6, 2.2, 1.4], s: [7, 3, 6] }, 60, "#FFF0C8", 1.2);
  const M = tr(null, [PUPITRE[0], y, PUPITRE[2]], [0.02, 0, h.rz]);
  if (s === "COU-06") {
    const P: V3[] = [[0.66, 0.02, 0.0], [0, 0.045, 0.05], [-0.66, 0.03, 0.02]], R0 = [-0.14, 0.03, 0.15];
    P.forEach((p, i) => pq(L, p, [0.94, 0.69], texDiplome(T > k.tampons[i], i), { M, r: [-PI / 2, 0, R0[i]], rug: 0.9 })); for (const [i, p] of P.entries()) bx(L, [p[0], p[1] - 0.012, p[2]], [0.95, 0.012, 0.7], "#E8E0C8", "papier", [0, R0[i], 0], M, undefined, N);
    const w = (i: number): V3 => [P[i][0] + 0.2, 1.08, PUPITRE[2] + P[i][2] + 0.16], t = k.tampons, i = T < (t[0] + t[1]) / 2 ? 0 : T < (t[1] + t[2]) / 2 ? 1 : 2, q = Math.min(1, Math.abs(T - t[i]) / 0.17), prec = i ? w(i - 1) : w(0), g = i ? k01(T, (t[i - 1] + t[i]) / 2 - 0.02, t[i] - 0.05) : 1, c = m3(i ? m3(prec, w(i), 0.5) : prec, w(i), g), fuite = k01(T, t[2] + 0.12, t[2] + 0.42), m: V3 = [c[0] + 2.6 * fuite, c[1] + 0.22 + 0.5 * lisse(q) + 0.4 * fuite, c[2]];
    const bras = brasSeul(L, [m[0] + 1, m[1] + 0.13, m[2] + 0.12], m, { haut: "#7A5A8A", peau: "#C08A60", k: "laine" }, [-0.2, 0.2, 1], 0.7); bx(L, [0, 1.22 + 1.6, 0], [0.3, 3.2, 0.31], "#7A5A8A", "laine", undefined, bras, undefined, N); /* la manche continue hors du cadre : jamais un bras coupé net */ cy(L, [m[0], m[1] - 0.05, m[2]], [0.11, 0.28, 0.11], "#8A4A2A", "bois", undefined, null, undefined, N); cy(L, [m[0], m[1] - 0.18, m[2]], [0.24, 0.08, 0.24], "#2A2420", "lisse", undefined, null, undefined, N);
    t.forEach((q2, n) => { if (T > q2) etincelle(L, [w(n)[0], 1.12, w(n)[2]], cam.pos, T - q2, 0.7); }); return;
  }
  // le cahier, le crayon, la règle ; la trousse trop large déborde
  bx(L, [0, 0.022, -0.02], [0.98, 0.04, 0.64], "#3A6AA8", "papier", [0, 0.04, 0], M, undefined, N); pq(L, [0, 0.046, -0.02], [0.94, 0.62], texCahier(), { M, r: [-PI / 2, 0, 0.04], rug: 0.95 }); if (s !== "LAC-04") cy(L, [0.5, 0.05, 0.24], [0.05, 0.44, 0.05], "#E8B83A", "bois", [PI / 2, 0, 0.7], M, undefined, N);
  if (s === "COU-04") { const v = u - 0.55, f = Math.max(0, v); if (f < 0.42) cy(L, [0.6 + 0.35 * f, y + 0.05 - 7 * f * f, 1.5 + 0.7 * f], [0.05, 0.42, 0.05], "#C8323A", "bois", [f * 14, 0, 1.2], null, undefined, N); else cy(L, [0.75, 0.03, 1.8 + 0.3 * (1 - Math.exp(-(f - 0.42) * 4))], [0.05, 0.42, 0.05], "#C8323A", "bois", [PI / 2, 0, 0.5 + 5 * Math.exp(-(f - 0.42) * 4)], null, undefined, N); }
  if (s === "LAC-03") {
    const o = objets(d, T); seau(L, o.seau, T, 0.95); eponge(L, tr(null, o.ep, [0, 0.2, 0], [1.12, o.e, 1.12]), 1);
    gouttes(L, T, k.seau, [SEAU[0], HBUR + 0.62, SEAU[2]], { n: 30, v: 2.5, dir: [0, 1, -0.15], e: 0.09, sol: HBUR }); gouttes(L, T, k.eponge, [EPONGE[0], HBUR + 0.1, EPONGE[2]], { n: 26, v: 1.9, dir: [0, 0.7, -0.3], e: 0.07, sol: HBUR, g: 60 });
    if (T > k.eponge) cy(L, [EPONGE[0], HBUR + 0.012, EPONGE[2] - 0.02], [0.75 * k01(T, k.eponge, k.eponge + 0.5) + 0.1, 0.02, 0.56 * k01(T, k.eponge, k.eponge + 0.5) + 0.1], "#A8D8F0", "verre", undefined, null, undefined, N);
  }
  if (s === "LAC-04") { eponge(L, tr(M, [0.32, 0.13, 0.02], [0, 0.3, 0]), 1); seau(L, [SEAU[0] - 0.4, HBUR, SEAU[2]], T, 0.95); }
}
function herbe(L: ListeO, d: Donnees, T: number, cam: Vue, s: string, u: number): void {
  if (s !== "ZER-03") {
    for (const q of plots(d, T)) { const e = q.u > 0 && q.u < 0.4 ? 1 - 0.28 * Math.exp(-q.u / 0.08) : 1; plot(L, tr(null, q.p, undefined, [1.1, 1.1 * e, 1.1])); if (q.u > 0) eclats(L, T, T - q.u, [q.p[0], 0.04, q.p[2]], { n: 9, v: 1.2, c: HERBE, k: "herbe", e: 0.08 }); }
    for (let i = 0; i < 7; i++) plot(L, tr(null, [-3.6 + i * 0.9 + (i > 3 ? 2.4 : 0), 0, -5.2 + (i % 2) * 0.4]), i % 2 ? "#F2D23A" : "#F28A2A"); poussiere(L, T, { c: [0, 1.6, 0], s: [12, 3, 8] }, 50, "#FFF4D0", 1.0); for (let i = 0; i < 6; i++) vapeur(L, [-9 + i * 3.6, 0.1, -9 + (i % 2)], T + i, cam.pos, { n: 3, h: 0.8, r: 3.4, force: 0.18, vite: 0.05 });
    return;
  }
  pluie(L, T, { c: [0, 4.4, -4], s: [24, 9, 9] }, 380, "#CFE4FF", 0.16); impacts(L, T, { c: [0, 0.03, 0.4], s: [13, 0, 8] }, 90); for (let i = 0; i < 6; i++) cy(L, [-4 + i * 1.7, 0.006, 1.6 - 1.4 * (i % 3)], [1.5 + 0.5 * alea(i), 0.02, 0.9], "#9AB4C8", "metal", undefined, null, undefined, N);
  gouttes(L, T, deb(d, s) + 0.62, [0.6, 1.9, 1.4], { n: 14, v: 2.2, dir: [0.4, 0.5, 0.5], e: 0.06 }); void u;
}
function presse(L: ListeO, d: Donnees, T: number, cam: Vue, s: string): void {
  const quatre = s === "SEL-04", RG = quatre ? PH4 : RANGS, n = s === "SEL-03" ? 6 : RG.length, fort = s === "SEL-04" ? 1.25 : 1;
  for (let i = 0; i < n; i++) { const f = eclair(T, i), p = RG[i]; if (f > 0) { const q: V3 = [p[0] + (quatre ? (p[0] < 2 ? 0.45 : -0.45) : 0), 2.72 - ((quatre ? i < 2 : i % 3 === 1) ? 0.32 : 0), p[2] - (quatre ? 0.6 : 0.72)]; halo(L, q, cam, 2.8 * fort * (0.6 + 0.4 * f), 0.7 * f, false, 1.1); } }
  poussiere(L, T, { c: [0, 3, 0], s: [10, 3, 6] }, 40, "#DCE6FF", 1.1); if (s === "SEL-04") confettis(L, T, deb(d, s) + 0.3, [0, 5.2, 1.0], [11, 4, 5], 90, ["#2448B0", "#F6F4EE", "#D8323A"], 2.0);
  for (const x of [-6, -2, 2, 6]) halo(L, [x, 5.5, 2.1], cam, 1.9, 0.5);
}
function rue(L: ListeO, d: Donnees, T: number): void { // « la nouvelle tombe » : un paquet de journaux
  const t0 = K(d).journaux, u = T - t0, y = u < 0 ? 13 * u * u + -u * 1.5 : 0, q = u > 0 ? Math.exp(-u / 0.09) * Math.cos(u * 26) : 0, M = tr(null, [0, y, 0], [u < 0 ? 0.35 * u : 0, 0.22 + (u < 0 ? u * 0.8 : 0), u < 0 ? -0.4 * u : 0], [1, 1 - 0.16 * q, 1]);
  for (let i = 0; i < 11; i++) bx(L, [0.02 * Math.sin(i * 3), 0.05 + i * 0.085, 0.015 * Math.cos(i * 5)], [1.72, 0.08, 2.28], i % 2 ? "#EFE8D4" : "#E2D9C0", "papier", [0, 0.015 * Math.sin(i * 7), 0], M, undefined, N);
  pq(L, [0, 0.985, 0], [1.66, 2.21], texUneZ(["SÉLEC-", "TIONNEUR !"], "28 JUILLET 2026"), { M, r: [-PI / 2, 0, 0], rug: 0.9 }); bx(L, [0, 0.99, 0.72], [1.76, 0.03, 0.06], "#C8A24A", "tissu", undefined, M, undefined, N); for (const x of [-1, 1]) bx(L, [x * 0.87, 0.5, 0.72], [0.03, 0.98, 0.06], "#C8A24A", "tissu", undefined, M, undefined, N);
  ombreSol(L, [0, 0, 0], u < 0 ? k01(T, t0 - 0.6, t0) : 0, 2.2, "#6E665A"); eclats(L, T, t0, [0, 0.08, 0], { n: 46, v: 2.7, dir: [0, 0.35, 0], c: ["#C8BCA4", "#A89C8A", "#E0D8C4"], k: "beton", e: 0.09 });
  if (u > 0) for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, r = 1.3 + 2.2 * (1 - Math.exp(-u * 2.6)); bx(L, [r * Math.sin(a), Math.max(0.03, 0.5 + 1.9 * u - 3.1 * u * u - 0.2 * i * u), r * Math.cos(a)], [0.8, 0.02, 1.1], i % 2 ? "#F4EEDC" : "#E8E0CA", "papier", [u * 3 + i, a, u * 2], null, undefined, N); }
}
function aube(L: ListeO, d: Donnees, T: number, cam: Vue, s: string): void {
  const k = K(d), c = cupA(d, T); public98(L, T, cam, { gens: "vide", energie: 0, lum: 0.86 });
  if (c) { coupe(L, c.M, "carton", 0.8); if (s === "SEL-06" || s === "GAM-01") { const t0 = s === "SEL-06" ? k.assis + 0.7 : k.prend - 0.1; if (T > t0 - 0.05) etincelle(L, [c.p[0] - 0.18, c.p[1] + 0.62, c.p[2] + 0.12], cam.pos, T - t0, 0.7); } }
  // brume du matin sur l'herbe, grains dorés, rosée
  for (let i = 0; i < 10; i++) vapeur(L, [18 - 5 * (i % 4), 0.1, -16 + i * 3.6], T * 0.7 + i, cam.pos, { n: 3, h: 1.2, r: 6.5, force: 0.16, vite: 0.035 });
  poussiere(L, T, { c: B(0, 1.8, 3.4), s: [7, 3.2, 12] }, 110, "#FFE2A8", 1.35); for (let i = 0; i < 60; i++) { const p = B(-6 + 12 * alea(i * 3), 0.035, 1.6 + 7 * alea(i * 5)), f = Math.max(0, Math.sin(T * 1.7 + i * 2.1)); if (f > 0.55) sp(L, p, [0.035, 0.035, 0.035], "#FFF2D0", "lum", undefined, null, 2 * f); }
  // le soleil au-dessus de la tribune d'en face : seulement quand on regarde la pelouse
  if (cam.look[0] < cam.pos[0]) { const m = s === "QUE-02" ? k01(T, k.q3, k.fin) : 0.3, q: V3 = [-44, 30.5 + 2.2 * m, 6]; halo(L, q, cam, 30, 0.75); halo(L, q, cam, 11, 0.95, false, 1.3); for (let i = 0; i < 5; i++) rai(L, [-30, 26, 6 - 8 + i * 4], [8, 0, -14 + i * 7], 2.2, cam.pos, 0.18); }
  if (s === "GAM-03") for (let i = 0; i < NC; i++) { const b = bleuDe(d, T, i), p = B(CX[i], 1.35, CZ[i]); if (b > 0.02 && b < 1) halo(L, p, cam, 2.6, 0.7 * Math.sin(PI * b), true, 1.2); const t0 = k.choisit - 0.2 + i * 0.11; if (T > t0) { etincelle(L, [p[0] + 0.4, p[1] + 0.3, p[2]], cam.pos, T - t0, 1.5); eclats(L, T, t0, p, { n: 14, v: 2.4, c: [BLEU, "#F6F4EE", "#D8323A", "#FFD84A"], k: "papier", e: 0.12, g: i * 50, temps: 0.7 }); } }
  if (s === "QUE-01") { const f = jeu(d, k.front).b!; if (T > k.front) { etincelle(L, f, cam.pos, T - k.front, 1.0); } if (T > k.pied2) { const g = jeu(d, k.pied2 - 0.01).b!; etincelle(L, g, cam.pos, T - k.pied2, 0.8); eclats(L, T, k.pied2, [g[0], 0.05, g[2]], { n: 14, v: 1.6, c: HERBE, k: "herbe", e: 0.08 }); } const q = jeu(d, T); if (q.b && T > k.pied2 && T < k.retour) for (let i = 1; i < 12; i++) { const a = jeu(d, T - i * 0.025).b; if (a && T - i * 0.025 > k.pied2) sp(L, a, [0.24 * (1 - i / 12), 0.24 * (1 - i / 12), 0.24 * (1 - i / 12)], "#FFD676", "lum", undefined, null, 1.5 * (1 - i / 13)); } jeu(d, T); }
}

// ------------------------------------------------------------------ Lumière
const C = ECLAIRAGES, avec = (b: Eclairage, o: Partial<Eclairage>): Eclairage => ({ ...b, ...o });
const ADIEU = avec(C.soir, { ciel: { ...C.soir.ciel, zen: "#3E62B8", mil: "#C8A8C0", hor: "#FFD8A0" }, hemi: ["#DCE4FF", "#8AA07A", 0.95], soleil: { dir: [-0.45, 0.7, 0.62], c: "#FFE4BC", i: 2.3, ombre: 0.66 }, appoint: ["#FFF2E4", 0.16] });
const NUITS = avec(C.nuit, { hemi: ["#A8BCF0", "#4A6A54", 0.8], soleil: { dir: [0.4, 0.85, 0.5], c: "#E4ECFF", i: 1.9, ombre: 0.66 }, appoint: ["#F4F4FF", 0.16] });
const NOIR = avec(C.nuit, { ciel: { ...C.nuit.ciel, zen: "#020308", mil: "#07080F", hor: "#0E1018", nuages: 0.75, nuit: 0.2 }, envI: 0.12, hemi: ["#5E6E98", "#1E2A2A", 0.42], soleil: { dir: [-0.5, 0.75, -0.45], c: "#B8CCFF", i: 1.25, ombre: 0.7 }, appoint: ["#A8B8E0", 0.07] });
const AUBE = avec(C.soir, { ciel: { ...C.soir.ciel, zen: "#5E86C8", mil: "#F4B8A0", hor: "#FFE0A8", sol: [-0.86, 0.42, 0.14], solC: "#FFE0A0", halo: 0.7, disque: 0.8, nuages: 0.35 }, envI: 0.42, hemi: ["#F0D4D0", "#8A9A78", 0.72], soleil: { dir: [-0.86, 0.36, 0.3], c: "#FFC788", i: 2.5, ombre: 0.68 }, appoint: ["#FFE8D4", 0.13] });
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = H.seg(d, T), k = K(d);
  if (ou === "madrid") {
    if (s.startsWith("ADI")) return s === "ADI-03" ? avec(ADIEU, { soleil: { dir: [-0.5, 0.75, -0.35], c: "#FFE4BC", i: 2.3, ombre: 0.62 } }) : ADIEU;
    const f: V3 = [-0.75, 0.75, 0.35]; // une lumière par année : nuit bleue, soir doré, nuit blanche
    if (s === "REA-04") return avec(C.soir, { hemi: ["#F0D0C0", "#8A8A6A", 0.85], soleil: { dir: [-0.8, 0.5, -0.4], c: "#FFC88A", i: 2.4, ombre: 0.66 }, appoint: ["#FFE8D8", 0.15] });
    return s === "REA-03" ? avec(NUITS, { hemi: ["#8AA4F0", "#46604E", 0.72], soleil: { dir: f, c: "#D4E0FF", i: 1.8, ombre: 0.66 } }) : avec(NUITS, { hemi: ["#C8CCF4", "#6A7A5E", 0.85], soleil: { dir: f, c: "#FFF4E0", i: 2.1, ombre: 0.62 } });
  }
  if (ou === "berlin") {
    if (s === "ROU-01") return avec(NOIR, { lampes: [{ p: [3.0, 4.6, 2.4], c: "#C8D8FF", i: 16, dd: 14 }, { p: [-2.4, 3.6, 7.2], c: "#8AA0E0", i: 7, dd: 10 }] });
    if (s === "ROU-02") return avec(NOIR, { hemi: ["#7E8CB8", "#2A2A3A", 0.5], soleil: { dir: [0.3, 0.3, 0.85], c: "#FFF0E0", i: 1.7, ombre: 0.4 } });
    if (s === "ROU-03") return avec(NOIR, { hemi: ["#7E90C0", "#2E3E36", 0.6], soleil: { dir: [-0.4, 0.8, -0.3], c: "#C8D8FF", i: 1.5, ombre: 0.7 } });
    return avec(NUITS, { soleil: { dir: [0.35, 0.8, 0.55], c: "#F0F4FF", i: 2.0, ombre: 0.68 } });
  }
  if (ou === "couloir") {
    const o = porteC(d, T), froid = avec(C.interieurNuit, { hemi: ["#7E90B8", "#2E3444", 0.42], soleil: { dir: [0.2, 0.9, 0.5], c: "#A8B8E0", i: 0.35, ombre: 0.4 }, appoint: ["#B8C4E8", 0.07] });
    return avec(froid, { lampes: [{ p: [0.0, 2.7, -14.2], c: "#FFC888", i: 36 * o + 0.5, dd: 16 }, { p: [0.35, 2.4, -12.4], c: "#FFD8A0", i: 7 * o, dd: 7 }, { p: [0, 3.8, -5], c: "#C8D8FF", i: s === "COU-01" ? 6 : 9, dd: 9 }, ...(s === "COU-01" ? [{ p: [1.6, 1.9, -9.6] as V3, c: "#FFE4C4", i: 4.5 * o, dd: 6 }] : [])] });
  }
  if (ou === "salon") return avec(C.interieur, { hemi: ["#FFF0D8", "#A88460", 0.72], soleil: { dir: [0.35, 0.72, 0.62], c: "#FFE4B8", i: 1.7, ombre: 0.62 }, appoint: ["#FFF0E0", 0.13], lampes: [{ p: [-2.7, 3.1, -1.9], c: "#FFD090", i: 8, dd: 9 }, { p: [3.4, 3.2, -2.4], c: "#E0F0FF", i: 6, dd: 9 }, { p: [1.6, 3.0, 3.6], c: "#FFE8C8", i: 4, dd: 8 }] });
  if (ou === "classe") {
    const o = s === "LAC-01" ? k01(T, k.ouvre, k.ouvre + 0.5) : s === "LAC-02" ? 1 : 0.2; return avec(C.interieur, { hemi: ["#FFF6E4", "#A88E68", 0.78], soleil: { dir: [-0.85, 0.62, s === "LAC-03" ? -0.3 : 0.5], c: "#FFE8BC", i: 1.9, ombre: 0.64 }, appoint: ["#FFF2E4", s === "COU-06" ? 0.24 : 0.14], lampes: [{ p: [-4.6, 3.2, 1.6], c: "#FFF0D0", i: 9, dd: 12 }, { p: [3.3, 2.8, -6.0], c: "#FFD8A0", i: 22 * o, dd: 9 }, { p: [1.0, 3.9, s === "LAC-03" ? 2.6 : 3.0], c: "#FFF4E0", i: 6, dd: 9 }, { p: [3.4, 3.8, -1.8], c: "#FFF4E0", i: 4, dd: 8 }] });
  }
  if (ou === "herbe") return s === "ZER-03" ? avec(C.gris, { ciel: { ...C.gris.ciel, zen: "#4E5C6E", mil: "#7E8C9A", hor: "#A8B4BE" }, hemi: ["#B8CCE0", "#6E7A6E", 0.98], soleil: { dir: [0.4, 0.85, 0.5], c: "#DCE8F4", i: 1.05, ombre: 0.4 } }) : avec(C.jour, { ciel: { ...C.jour.ciel, zen: "#5EA0E0", mil: "#BCDCF0", hor: "#FFEBC8" }, hemi: ["#D8E8FF", "#9AB07A", 0.85], soleil: { dir: [0.62, 0.55, 0.6], c: "#FFEAC0", i: 2.6, ombre: 0.7 } });
  if (ou === "tunnel") { const z = jeu(d, T).zz!.p[2]; return avec(C.interieurNuit, { hemi: ["#8A9CD0", "#3E4660", 0.5], soleil: { dir: [0.1, 0.35, -0.95], c: "#FFF0D0", i: s === "REA-01" ? 1.7 : 2.2, ombre: 0.6 }, appoint: ["#E8ECFF", 0.08], lampes: [{ p: [0, 4.6, -41], c: "#FFF4DC", i: 90, dd: 36 }, { p: [2.4, 4.8, z - 2.4], c: "#FFE8C4", i: 11, dd: 9 }, { p: [-2.4, 4.8, z - 2.4], c: "#FFE8C4", i: 11, dd: 9 }, { p: [0, 5.6, z + 3], c: "#C8D8FF", i: 7, dd: 9 }] }); }
  if (ou === "presse") { let f = 0; for (let i = 0; i < 9; i++) f = Math.max(f, eclair(T, i)); return avec(C.interieur, { ciel: C.interieurNuit.ciel, envI: 0.3, hemi: ["#B8C8F4", "#4A4E6A", 0.62], soleil: { dir: [s === "SEL-04" ? 0.35 : -0.35, 0.62, s === "SEL-04" ? 0.5 : 0.7], c: "#FFF4E4", i: 1.45, ombre: 0.55 }, appoint: ["#F4F4FF", 0.12], lampes: [{ p: [VEST[0] - 1.8, 4.4, 0.8], c: "#FFF2DC", i: 9, dd: 9 }, { p: [VEST[0] + 1.9, 3.4, 1.2], c: "#FFFFFF", i: 5 + 4 * f, dd: 9 }, { p: [0, 5.0, 4], c: "#A8BCF0", i: 7, dd: 11 }, { p: [0, 5.4, -4], c: "#4A6AD8", i: 9, dd: 8 }] }); }
  if (ou === "rue") return avec(C.jour, { soleil: { dir: [0.5, 0.75, 0.55], c: "#FFEBC4", i: 2.6, ombre: 0.74 } });
  // l'aube : le soleil monte un peu pendant la dernière respiration
  const m = s === "QUE-02" ? k01(T, k.q1, k.fin - 0.5) : 0; return avec(AUBE, { soleil: { dir: [-0.86, 0.36 + 0.1 * m, s === "GAM-03" ? 0.5 : 0.3], c: "#FFC788", i: 2.4 + 0.35 * m, ombre: 0.66 }, hemi: ["#F0D4D0", "#8A9A78", 0.7 + 0.1 * m], appoint: ["#FFE8D4", s === "QUE-01" ? 0.1 : 0.13] });
}
void EQ; void borne; void dist; void fen; void RB; void CX; void ombreSol;
export const LIEU: LieuAtelier = { id: "banc", ou: ouDe, acteurs: (d, T) => jeu(d, T).A, fixe: (ou) => fixe(ou), mobile: (d, T, ou) => mobile(d, T, ou), effets, lumiere };
