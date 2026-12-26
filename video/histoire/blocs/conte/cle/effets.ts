/** « Règle n°38 » (regle-cle) — ce qui bouge (portes, maison dépliée, radiateur, couette, panneau) et les effets (la clé au ralenti, l'eau, les petits « toc » et « clac », la main qui sonne). Rien ne clignote. PUR. */
import * as THREE from "three";
import { tr, pt } from "../fleurs/poses";
import { PEAU_E, PLOUF, cleVole, leve, petitFenetre } from "./acteurs";
import { teinte } from "./couleurs";
import { E, EC, H, HN, HR, LITN, LR, MINI, PAN, PI, RAD, alea, clac, k01, mel, planDe, type Donnees, type V3 } from "./histoire";
import { B, S, SONNETTE, TU, Y, cle, fonte, main, maisonBleue, motBruit, panneau, portail, porteBleue, porteToilettes, tube } from "./objets";
import { bx, eclats, gouttes, liste, poussiere, pq, repere, vapeur, type ListeO } from "./outils";
import { fenetrePetit, maisonDe, pointPorte, portes } from "./portes";
import { texEtage } from "./toile";
import { personnage } from "../atelier/persos";

type Cam = { pos: V3; look: V3; fov: number };
/** Une miniature se reconnaît à son ouverture en « ,07 ». */
export const miniature = (cam: Cam): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
const AVEC_PORTE = ["traverse", "seuil", "ecole", "feu", "cantine", "ascenseur", "nuit", "coups", "arret"];
/** La porte est une héroïne sans squelette d'acteur : ses boîtes pour le contrôle du cadrage. */
export function sujets(d: Donnees, T: number): Array<{ id: string; boites: Array<{ c: V3; h: V3 }> }> {
  const pl = planDe(d, T); if (!AVEC_PORTE.includes(pl)) return [];
  return portes(d, T).map((q) => { const p = (y: number): V3 => [q.p[0], q.p[1] + y, q.p[2]], l = 0.82 * Math.abs(Math.cos(q.ry)) + 0.12; return { id: `porte ${q.sorte}`, boites: [{ c: p(3.05), h: [l, 0.5, 0.2] as V3 }, { c: p(1.7), h: [l, 0.8, 0.2] as V3 }, { c: p(0.5), h: [l, 0.42, 0.2] as V3 }] }; });
}

// ------------------------------------------------------------------ Ce qui bouge
export function mobile(d: Donnees, T0: number, ou: string): ListeO {
  const L = liste(), T = Math.round(T0 * 30) / 30, pl = planDe(d, T), e = T >= MINI ? null : E(d);
  for (const q of portes(d, T)) (q.sorte === "bleue" ? porteBleue : q.sorte === "toilettes" ? porteToilettes : portail)(L, q);
  if (ou === "rue" || ou === "ruenuit") panneau(L, PAN, -0.06, e && pl === "demain" ? k01(T, e.retourne, e.retourne + 0.36) : e && T > e.c("demain") ? 1 : 0);
  if (ou === "rue") { // la circulation attend, de part et d'autre du passage
    const V = (x: number, z: number, ry: number, c: string) => voit(L, repere([x, 0, z], ry), c); if (pl === "traverse" || pl === "pieds" || pl === "mini1") { V(-6.6, 1.9, PI / 2, "#E2503A"); V(6.9, -1.9, -PI / 2, "#3FA08E"); }
  }
  const m = maisonDe(d, T); if (m) { maisonBleue(L, m); }
  if (ou === "double") {
    if (pl === "nuit" || pl === "coups") { B(L, [0, 1.75, EC - 0.02], [2.3, 3.5, 0.05], "#8FA9D8", "platre"); B(L, [0, 0.14, EC + 0.04], [2.3, 0.28, 0.08], "#F2F4FA", "bois"); } // le mur est encore plein : elle n'a pas encore ouvert
    fonte(L, repere(RAD), LR, HR, clac(d, T), T);
    if (pl !== "nuit" && pl !== "coups") mobileSuspendu(L, T);
  }
  if (ou === "neuve") { // la couette suit son souffle ; elle se bombe quand il s'assoit
    const r = 0.012 * Math.sin(T * 1.6), h = 0.44 + 0.03 * leve(d, T) + r; bx(L, [LITN[0], HN + h / 2 + 0.02, LITN[2] + 0.92], [2.12, h, 2.55], "#F2B63E", "tissu", undefined, null, undefined, "~couette"); for (const s of [-1, 1]) B(L, [LITN[0] + s * 1.06, HN - 0.12, LITN[2] + 0.92], [0.06, 0.62, 2.55], "#E8A52E", "tissu"); B(L, [LITN[0], HN - 0.12, LITN[2] + 2.21], [2.12, 0.66, 0.06], "#E8A52E", "tissu"); B(L, [LITN[0], HN + h + 0.03, LITN[2] - 0.22], [2.14, 0.1, 0.36], "#FFFDF4", "tissu"); for (let i = 0; i < 12; i++) S(L, [LITN[0] - 0.75 + (i % 4) * 0.5, HN + h + 0.025, LITN[2] + 0.35 + Math.floor(i / 4) * 0.72], [0.2, 0.02, 0.2], i % 2 ? "#FFF1C8" : "#E2703E", "sans");
  }
  if (ou === "cabine" && e) { const q = H.k(d, T), n = 1 + Math.min(4, Math.floor(q * 4.2)); B(L, [0, 4.5, 1.27], [0.92, 0.6, 0.06], "#241414", "mat"); pq(L, [0, 4.5, 1.31], [0.8, 0.5], texEtage(String(n)), { brut: 1.1 }); }
  if (ou === "canal" && e) eau(L, T);
  return L;
}
/** Un mobile de papier (deux étoiles, une lune) accroché très haut dans l'ancienne chambre. */
function mobileSuspendu(L: ListeO, T: number): void { const p: V3 = [-0.7, 3.85, -4.6]; TU(L, null, [p[0], 11, p[2]], [p[0], p[1], p[2]], 0.02, "#A8683A"); const a = T * 0.35; for (const [r, h, c, k] of [[0.62, 0.55, "#F2B03A", 0], [0.62, 0.8, "#5AA6F0", PI]] as Array<[number, number, string, number]>) { const x = p[0] + Math.cos(a + k) * r, z = p[2] + Math.sin(a + k) * r; TU(L, null, p, [x, p[1], z], 0.03, "#A8683A"); TU(L, null, [x, p[1], z], [x, p[1] - h, z], 0.012, "#FFF6E0"); S(L, [x, p[1] - h - 0.1, z], [0.28, 0.28, 0.1], c, "papier", null, [0, a * 2, 0]); } }
function voit(L: ListeO, M: ReturnType<typeof repere>, c: string): void { bx(L, [0, 0.72, 0], [1.75, 0.66, 3.7], c, "lisse", undefined, M, undefined, "voiture"); B(L, [0, 1.3, -0.15], [1.5, 0.62, 1.9], teinte(c, 1.1), "lisse", M); B(L, [0, 1.3, 0.82], [1.36, 0.5, 0.06], "#BFE4F6", "lisse", M, [-0.28, 0, 0]); for (const s of [-1, 1]) { B(L, [s * 0.76, 1.3, -0.15], [0.05, 0.44, 1.6], "#BFE4F6", "lisse", M); S(L, [s * 0.6, 0.76, 1.86], [0.3, 0.26, 0.1], "#FFF6D0", "lisse", M); for (const z of [-1.15, 1.15]) { Y(L, [s * 0.84, 0.36, z], [0.72, 0.24, 0.72], "#22242C", "mat", M, [0, 0, PI / 2]); Y(L, [s * 0.97, 0.36, z], [0.38, 0.04, 0.38], "#D8DEE8", "metal", M, [0, 0, PI / 2]); } } B(L, [0, 0.5, 1.88], [1.7, 0.2, 0.12], "#D8DEE8", "metal", M); B(L, [0, 0.78, 1.87], [0.7, 0.16, 0.05], "#2A2E3A", "mat", M); }
/** L'eau du canal : reflets longs qui glissent. */
function eau(L: ListeO, T: number): void { for (let i = 0; i < 34; i++) { const z = 1.1 + 9 * alea(i * 3), x = -7 + 14 * ((alea(i * 7) + T * 0.012 * (1 + alea(i))) % 1), l = 0.6 + 1.3 * alea(i * 5), a = 0.5 + 0.5 * Math.sin(T * 1.5 + i * 1.9); B(L, [x, -1.142, z], [l * (0.55 + 0.45 * a), 0.012, 0.05 + 0.05 * a], ["#8FD8EC", "#FFC98A", "#FFE6B0"][i % 3], "sans"); } }

// ------------------------------------------------------------------ Les effets
export function effets(d: Donnees, T0: number, cam: Cam, ou: string): ListeO {
  const L = liste(), T = Math.round(T0 * 30) / 30, mini = miniature(cam), pl = planDe(d, T); if (mini || T >= MINI) { if (pl === "mini2") poussiere(L, 3, { c: [0, 1.9, 0.9], s: [1.6, 2.6, 1.6] }, 26, "#FFE0A0", 1.1); return L; }
  const e = E(d);
  if (ou === "canal") {
    const k = cleVole(d, T); if (k) { cle(L, tr(null, k.p, k.r), { s: 1.45 }); if (T > e.lache + 0.1) for (let i = 1; i <= 3; i++) { const q = cleVole(d, T - i * 0.05); if (q) S(L, q.p, [0.07 - 0.015 * i, 0.07 - 0.015 * i, 0.07 - 0.015 * i], "#FFE9A8", "lum", null, undefined, 1.0); } }
    gouttes(L, T, e.plouf, [PLOUF[0], PLOUF[1] + 0.05, PLOUF[2]], { n: 26, v: 3.4, c: "#D8F4FF", e: 0.13, sol: PLOUF[1], duree: 0.9 }); for (let i = 0; i < 3; i++) { const u = (T - e.plouf - i * 0.14) / 0.9; if (u > 0 && u < 1) anneau(L, PLOUF, 0.2 + 1.3 * u, 0.06 * (1 - u), "#E8FAFF"); }
  }
  if (pl === "serrure" || pl === "seuil" || pl === "traverse" || pl === "pieds") { const q = pointPorte(d, T, [1.36 + 0.1, 1.0, 0.24]); for (let i = 0; i < 3; i++) { const u = ((T * 1.1 + i / 3) % 1), y = q[1] - 0.05 - 1.2 * u * u; if (y > 0.03) S(L, [q[0] + 0.05 * (i - 1), y, q[2]], [0.045, 0.08, 0.045], "#CFF0FF", "lisse"); } }
  if (pl === "coups") e.toc.forEach((x, i) => { const q = pointPorte(d, T, [0, 0, 0], false); motBruit(L, T, x, [q[0] + [-1.32, 1.12, -1.22][i], 2.5 + [0, 0.35, 0.95][i], q[2] + 0.4], cam.pos, "TOC", { s: 1.05, duree: 0.85, encre: "#FFE9A8" }); });
  // les bruits du mur
  const R: V3 = ou === "neuve" ? [2.15, 2.15, -4.3] : [RAD[0], 1.75, RAD[2] + 0.1]; if (ou === "double" || ou === "neuve") e.clacs.forEach((x, i) => motBruit(L, T, x, [R[0] + (i === 2 || i === 6 ? 0.42 : i === 1 || i === 5 ? -0.42 : 0), R[1] + (i === 2 || i === 6 ? 0.34 : 0), R[2]], cam.pos, "clac", { s: ou === "neuve" ? 1.2 : 0.95, duree: 0.8 }));
  if (ou === "double" && pl !== "nuit" && pl !== "coups") poussiere(L, T, { c: [0.3, 2.2, -3.6], s: [5, 3.4, 5.6] }, 34, "#FFE2A8", 1.0);
  if (pl === "cantine") for (let i = 0; i < 2; i++) vapeur(L, [-0.9 + i * 1.7, 1.6, -1.8], T + i * 0.7, cam.pos, { n: 4, h: 1.0, r: 0.5, force: 0.22 });
  if (pl === "effet") {
    const m = maisonDe(d, T)!, f = fenetrePetit(d, T)!, u = k01(T, e.complete - 0.12, e.complete + 0.12); if (u > 0) personnage(L, petitFenetre(f.R, f.p, T, u), T);
    if (m.k > 0.9) { const c = pt(f.R, [-1.6, 9.6, -2.3]); vapeur(L, c, T, cam.pos, { n: 5, h: 1.7, r: 0.8, force: 0.4 }); }
    eclats(L, T, e.claque, [m.p[0], 0.15, m.p[2] + 0.4], { n: 14, v: 1.6, c: ["#D8C0A0", "#C8AE94"], k: "sans", e: 0.07, sol: 0 }); poussiere(L, T, { c: [-8.4, 3.4, -1], s: [8, 6, 4] }, 30, "#FFE0A0", 1.1);
  }
  if (pl === "abonne") mainSonne(L, d, T, cam);
  return L;
}
function anneau(L: ListeO, p: V3, r: number, e: number, c: string): void { if (e < 0.004) return; for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI, b = ((i + 1) / 18) * 2 * PI; tube(L, [p[0] + r * Math.cos(a), p[1] + 0.02, p[2] + r * Math.sin(a) * 0.8], [p[0] + r * Math.cos(b), p[1] + 0.02, p[2] + r * Math.sin(b) * 0.8], e, c, "sans"); } }
/** La main d'Elio vient du bord droit du cadre et enfonce la sonnette, tous doigts ensemble (index et majeur devant). */
function mainSonne(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), b = pointPorte(d, T, [SONNETTE[0], SONNETTE[1], SONNETTE[2] + 0.06], false), k = k01(T, e.dring - 0.42, e.dring) * (1 - k01(T, e.dring + 0.36, e.dring + 0.85)), f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(...f), F = f.map((x) => x / l) as V3, rl = Math.hypot(F[0], F[2]), D: V3 = [-F[2] / rl, 0, F[0] / rl];
  // l'avant-bras arrive par la droite, un peu en dessous et devant la porte ; il recule d'un mètre quand il a fini
  const v: V3 = [D[0] * 0.86 - F[0] * 0.42, -0.34, D[2] * 0.86 - F[2] * 0.42], n = Math.hypot(...v), U = v.map((x) => x / n) as V3, rec = mel(1.7, 0, k), bout: V3 = [b[0] + U[0] * rec, b[1] + U[1] * rec, b[2] + U[2] * rec], coude: V3 = [bout[0] + U[0] * 0.75, bout[1] + U[1] * 0.75, bout[2] + U[2] * 0.75], K = versBas(coude, bout, F);
  main(L, K, 1, PEAU_E, { plie: [0.0, 0.05, 0.55, 0.7], ec: 0.02, pouce: 0.7 }); B(L, [0, -0.2, 0], [0.24, 0.42, 0.24], PEAU_E, "peau", K); B(L, [0, 0.55, 0], [0.42, 1.3, 0.42], "#FFC42E", "tissu", K); B(L, [0, -0.09, 0], [0.46, 0.12, 0.46], "#FFF6E4", "tissu", K); B(L, [0, 1.9, 0], [0.46, 1.6, 0.46], "#FFC42E", "tissu", K);
}
/** Repère d'avant-bras : l'axe −y va du coude `a` au bout des doigts `b`, la paume tournée vers la porte. */
function versBas(a: V3, b: V3, F: V3) { const y = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(), z0 = new THREE.Vector3(...F), x = new THREE.Vector3().crossVectors(y, z0).normalize(), z = new THREE.Vector3().crossVectors(x, y); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(a[0], a[1], a[2]); }
