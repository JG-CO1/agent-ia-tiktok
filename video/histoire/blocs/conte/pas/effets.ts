/** « Les pas de mon frère » — ce qui bouge : le bus, la porte bleue, la cloche, le chat, le chariot, les embruns, les larmes, et l'EFFET : les petits pas qui s'allument à côté des grands. PUR. */
import { feuilles, gouttes, nuance, pluie, poussiere, repere } from "../atelier/decors";
import { bx, cy, liste, pq, tube, type ListeO } from "../atelier/dessin";
import { personnage, type ActeurM } from "../atelier/persos";
import { BOTTE, BUS_Z, CHAT_38, CHAT_TOIT, CHAT_VILLE, TETE_L, bottes, busX, enPoche, gens, jusque, lison, petite, ruben } from "./acteurs";
import { CLOCHE, ECOLE, ECOLE_LOIN } from "./lieux";
import { DERNIERS, E, E7, ER, GRANDS, GRANDS_V, MINI, PETITS, PI, PORTE_Z, S_PROFOND, alea, borne, fen, k01, lisse, mel, planDe, pt, tr, type Donnees, type Lieu, type M4, type V3 } from "./histoire";
import { F } from "../atelier/persos";
import { auPas } from "./marche";
import { NON, b0, botte, boule, bus, c0, chat, halo, mouette, tracesEnBlocs } from "./objets";
import { BOUTON, TRACES, relief } from "./sable";
import { FLAQUE, tex38, texBouton, texFlaque } from "./toile";

type CamS = { pos: V3; look: V3; fov: number };
const PLAGES: Lieu[] = ["vague", "plage", "jadis", "matin", "bouton", "finale"];
// ------------------------------------------------------------------ Solides mobiles
export function mobile(d: Donnees, T: number, ou: Lieu): ListeO {
  const L = liste(), e = E(d), pl = planDe(d, T);
  if (ou === "plage" && (T >= e.c("chaussures") || pl === "mini1") && pl !== "mini2") { const B = T >= MINI ? BOTTE : bottes(d, T), pend = pl === "chaussures" ? B.map((b) => lisse(borne(b[1] / 0.3))) : [0, 0]; B.forEach((b, i) => botte(L, tr(null, b, [0.5 * pend[i], PI, 0]))); }
  if (ou === "quai") bus(L, repere([busX(d, T), 0, BUS_Z]), T, busX(d, T) / 0.56);
  if (ou === "ecole") { // la porte bleue, son gond à gauche ; elle s'ouvre vers le couloir
    const { pl: l, ph } = ECOLE, o = pl === "restait" ? 1 : pl === "ferme" ? 1 - k01(T, e.claque - 0.75, e.claque) : 0, M = tr(null, [-l / 2 + 0.03, 0, PORTE_Z - 0.18], [0, o * 1.52, 0]);
    bx(L, [l / 2 - 0.03, ph / 2 - 0.05, 0], [l - 0.08, ph - 0.12, 0.13], "#1F5FAE", "bois", undefined, M, undefined, "porte"); for (const s of [-1, 1]) for (const y of [0.95, 2.55]) for (const x of [-0.46, 0.46]) b0(L, [l / 2 - 0.03 + x, y, s * 0.075], [0.66, 1.2, 0.05], "#3E82D0", "bois", undefined, M); for (const s of [-1, 1]) boule(L, [l - 0.3, 1.66, s * 0.13], 0.15, "#FFD66A", "metal", M);
  }
  if (ou === "entrepot") { const r = gens(d, T).find((a) => a.id === "ruben"); if (r) chariot(L, repere([r.p[0] - 0.95, 0, r.p[2] - 2.35]), r.p[2]); }
  return L;
}
function chariot(L: ListeO, M: M4, z: number): void {
  b0(L, [0, 0.34, 0], [1.5, 0.12, 2.1], "#D8A02E", "metal", undefined, M); for (const x of [-0.6, 0.6]) for (const q of [-0.8, 0.8]) { c0(L, [x, 0.15, q], [0.3, 0.14, 0.3], "#1E2026", "mat", [0, 0, PI / 2], M); b0(L, [x * 1.13, 0.15, q], [0.02, 0.2, 0.05], "#C8CCD4", "metal", [z / 0.15, 0, 0], M); }
  tube(L, pt(M, [0, 0.4, 1.0]), pt(M, [0, 1.36, 1.72]), 0.08, "#D8A02E", "metal"); tube(L, pt(M, [-0.24, 1.36, 1.72]), pt(M, [0.24, 1.36, 1.72]), 0.09, "#2A2A30", "mat");
  const s = 0.012 * Math.sin(z * 16); const C: Array<[number, number, number, V3, string]> = [[-0.34, 0.75, -0.5, [0.76, 0.7, 0.9], "#C89A62"], [0.38, 0.7, -0.45, [0.68, 0.6, 1.0], "#D8AC72"], [0.02, 0.72, 0.5, [1.3, 0.64, 0.86], "#B88850"], [-0.1, 1.42, -0.3, [0.98, 0.62, 0.8], "#D8AC72"], [0.14, 1.36, 0.5, [0.8, 0.6, 0.7], "#C89A62"], [0.04, 1.98, -0.1, [0.7, 0.5, 0.7], "#B88850"]];
  C.forEach(([x, y, q, t, c], i) => { b0(L, [x + s * i, y, q], t, c, "papier", [0, 0.08 * (i % 3 - 1), 0], M); b0(L, [x + s * i, y + t[1] / 2 + 0.004, q], [0.16, 0.01, t[2]], "#EAD8B0", "lisse", [0, 0.08 * (i % 3 - 1), 0], M); });
}
// ------------------------------------------------------------------ L'effet
/** Combien le k-ième petit pas est allumé : un par un, de plus en plus vite, jusqu'à l'école. Jamais deux fois : il monte, il reste. */
export const allumage = (d: Donnees, T: number, k: number): number => { const e = E(d), t0 = e.allume + 2.0 * (k / (PETITS.length - 1)) ** 0.62; return k01(T, t0, t0 + 0.24); };
const OR = ["#FFD67A", "#FFE6A8", "#FFC85A"];
function dore(L: ListeO, a: ActeurM, T: number, k: number): void { const q = liste(); personnage(q, a, T); const f = (x: { c: string; k?: string; lum?: number }, i: number) => { x.c = OR[i % 3]; x.k = "lum"; x.lum = 0.6 + 0.35 * k; }; q.b.forEach(f as never); q.c.forEach(f as never); q.s.forEach(f as never); L.b.push(...q.b); L.c.push(...q.c); L.s.push(...q.s); L.p.push(...q.p); }
/** Le grand et la petite, en lumière : le même pas, la même longueur. */
export function silhouettes(d: Donnees, T: number): { R: ActeurM; P: ActeurM; k: number } | null {
  const e = E(d); if (planDe(d, T) !== "effet" || T < e.marche9) return null; const k = k01(T, e.marche9, e.marche9 + 0.55), f = 3.5 + 1.85 * Math.max(0, T - e.marche9 - 0.35), R = auPas(GRANDS, f, ER, T, { amp: 0.1, leve: 0.1, haut: { tete: [-0.42, 0.3 + 0.07 * Math.sin((f + 0.25) * 2 * PI), 0.04] } }), P = auPas(PETITS, f, E7, T, { amp: 0.8, leve: 0.13, haut: { tete: [0.3, -0.2, 0] } });
  const p = R.p, q = P.p, y = 0.02 * (1 - k); return { k, R: ruben([p[0], y, p[2]], R.ry, enPoche(p, R.ry, ER, R.pose), F("bas", "doux", "sourire", [0.4, 0.5]), { poches: [true, true] }), P: petite([q[0], y, q[2]], P.ry, P.pose, F("joie", "haut", "sourire")) };
}
function etincelles(L: ListeO, T: number, p: V3, r: number, h: number, n: number, k: number): void { for (let i = 0; i < n; i++) { const a = i * 2.4 + T * (0.7 + 0.5 * alea(i)), u = (alea(i * 3) + T * (0.28 + 0.24 * alea(i * 7))) % 1, q = r * (0.35 + 0.7 * alea(i * 5)), s = 0.075 * Math.sin(PI * u) * (0.6 + 0.6 * alea(i * 9)) * k; if (s < 0.012) continue; bx(L, [p[0] + Math.sin(a) * q, p[1] + u * h, p[2] + Math.cos(a) * q], [s, s, s], OR[i % 3], "lum", [a, i, u * 4], null, 1.25, NON); } }
function petitsPasDor(L: ListeO, d: Donnees, T: number, cam: V3): void {
  PETITS.forEach((q, k) => { const a = allumage(d, T, k); if (a < 0.02) return; const M = tr(null, [q.x, relief(q.x, q.z), q.z], [0, q.ry, 0]), g = 1 + 0.35 * Math.sin(PI * borne((a - 0.5) * 2)) * (a < 1 ? 1 : 0), l = (k < 20 ? 0.85 : 1.05) * a; b0(L, [0, 0.02, 0.105], [0.25 * g, 0.03, 0.25 * g], "#FFD67A", "lum", undefined, M, l); b0(L, [0, 0.02, -0.09], [0.19 * g, 0.03, 0.15 * g], "#FFC85A", "lum", undefined, M, l); if (k < 34) halo(L, [q.x, 0.22 + relief(q.x, q.z), q.z], cam, 1.0 + 0.3 * g, 0.5 * a); });
}
// ------------------------------------------------------------------ Le reste de la vie
export function vie(d: Donnees, T: number, cam: CamS, ou: Lieu): ListeO {
  const L = liste(), e = E(d), pl = planDe(d, T), loin = cam.look[2] < cam.pos[2] ? -1 : 1;
  if (PLAGES.includes(ou) || ou === "quai" || ou === "toit") for (let i = 0; i < 5; i++) { const a = T * (0.32 + 0.05 * i) + i * 1.9, z = cam.pos[2] + loin * (15 + 5 * i); mouette(L, [cam.pos[0] + 6 * Math.sin(a) + (i - 2) * 2.4, 6.2 + 1.3 * Math.sin(a * 1.3 + i) + i * 0.5 + (ou === "toit" ? 0 : 0.8), z], a + (Math.cos(a) > 0 ? PI / 2 : -PI / 2) * 0.2 + PI / 2 * Math.sign(Math.cos(a)), T, i, 0.95); }
  if (ou === "vague") { // la vague se fend sur chaque trace : deux gerbes, à gauche et à droite, jamais dessus
    GRANDS_V.forEach((q, k) => { const t0 = (q.z + 1.9) / 8.6; if (k % 2 === 0 || k < 6) for (const s of [-1, 1]) gouttes(L, T, t0 - 0.03, [s * 0.92, 0.36, q.z], { n: 9, v: 2.5, dir: [s * 0.34, 0.95, 0.5], c: "#F4FCFF", e: 0.085, sol: 0.1, g: k * 20 + (s > 0 ? 7 : 0), duree: 0.1 }); });
  }
  if (ou === "ville" || ou === "affiche") { for (const a of gens(d, T)) if (a.p[1] < 0.02 && a.figurant) { /* poussière à la réception */ } feuilles(L, T, { c: [0, 3, -2], s: [11, 6, 8] }, 5, ["#FFFFFF", "#F6E8D8"], 0.4); }
  if (pl === "chat" || pl === "toit" || pl === "demain") {
    const dem = pl === "demain", p: V3 = dem ? CHAT_38 : pl === "toit" ? CHAT_TOIT : CHAT_VILLE, m = pl === "toit" ? k01(T, e.miaou, e.miaou + 0.35) : dem ? 1 : k01(T, e.fc("chat") - 0.85, e.fc("chat") - 0.4), ry = dem ? 0.1 : mel(-0.95, -0.55, m), cl = fen(T, e.miaou + 0.45, e.miaou + 0.6, e.miaou + 0.75, e.miaou + 0.95);
    const H = chat(L, tr(null, p, [0, ry, 0], 0.92), T, { tete: [dem ? 0.12 * Math.sin(T * 1.7) : mel(-0.45, 0.62, m), mel(0.1, -0.05, m)], blase: 0.4 + 0.6 * m, ferme: dem ? fen(T, e.n38 + 0.9, e.n38 + 1.0, e.n38 + 1.1, e.n38 + 1.22) : cl, patte: dem ? k01(T, e.n38 - 0.35, e.n38) : 0 }); void H;
    if (dem) { const s = 0.05 * Math.sin(T * 9) * Math.exp(-Math.max(0, T - e.n38) * 3), M = tr(null, [0.86, 0, -0.62], [0, -0.06, s]); c0(L, [0, 0.9, -0.05], [0.12, 1.9, 0.12], "#6A6E76", "metal", undefined, M); b0(L, [0, 2.36, 0], [1.72, 1.46, 0.09], "#E8E4DA", "tole", undefined, M); pq(L, [0, 2.36, 0.05], [1.64, 1.385], tex38(), { M, rug: 0.5 }); }
    if (pl === "chat") for (let i = 0; i < 3; i++) { const u = (T * 0.9 + i / 3) % 1; boule(L, [-1.7 + 0.2 * i, 0.1 + 0.25 * u, 2.6 + 0.3 * Math.sin(i * 3)], 0.16 * Math.sin(PI * u), "#F0D4A4", "sans"); }
  }
  if (pl === "orteil") { // la peine de la dame, d'un coup : deux fontaines
    const m = gens(d, T).find((a) => a.id === "monsieur"), da = gens(d, T).find((a) => a.id === "dame"), s = fen(T, e.pleure, e.pleure + 0.08, e.sec - 0.15, e.sec + 0.1);
    if (m && s > 0.05) for (const c of [-1, 1]) for (let i = 0; i < 16; i++) { const u = ((T - e.pleure) * 1.9 + i / 16) % 1, q = pt(m.sq.tete, [c * 0.2, 0.46, 0.44]); if ((T - e.pleure) * 1.9 + 0.02 < u) continue; const t = u * 0.62; boule(L, [q[0] + c * 1.25 * t, q[1] - 0.06 + 0.35 * t - 6 * t * t, q[2] + 0.9 * t], 0.1 * s * (0.7 + 0.5 * u), "#8FD4F6", "lisse"); }
    if (da) for (let i = 0; i < 3; i++) { const u = (T * 1.1 + i / 3) % 1, q = pt(da.sq.tete, [0.2, 0.28, 0.42]); boule(L, [q[0], q[1] - 1.9 * u * u, q[2] + 0.02], 0.085, "#8FD4F6", "lisse"); }
  }
  if (pl === "retard") { cloche(L, ECOLE_LOIN, 0.02, 0.62 * Math.sin((T - e.cloche) * 6.4), 1); }
  else if (ou === "jadis" || ou === "plage" || ou === "matin") cloche(L, ECOLE_LOIN, 0.02, 0, 1);
  if (ou === "ecole") {
    const sonne = pl === "restait" || pl === "ferme"; cloche(L, [0, 0, PORTE_Z], 0, sonne ? 0.5 * Math.exp(-Math.max(0, T - e.cloche10) * 0.8) * Math.sin((T - e.cloche10) * 7) : 0, 1);
    DERNIERS.forEach((q, i) => { const z = STOPP(q.z); pq(L, [q.x, -0.075, z], FLAQUE, texFlaque(i ? 1 : -1), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.06, brut: 0.82 }); if (!sonne) { const u = (T * 0.55 + i * 0.5) % 1; for (let k = 0; k < 20; k++) { const a = (k / 20) * 2 * PI; b0(L, [q.x + Math.sin(a) * 0.2 * u, -0.066, z + 0.05 + Math.cos(a) * 0.34 * u], [0.012 + 0.085 * u, 0.004, 0.016 * (1 - u) + 0.002], "#EAF3FA", "lisse", [0, a, 0]); } } });
    if (sonne) { pluie(L, T, { c: [0, 4, 4.2], s: [13, 9, 9] }, 90, "#E4F0FF", 0.1, 11); }
  }
  if (ou === "quai") { const x = busX(d, T), u = T - e.depart; if (u > 0) for (let i = 0; i < 10; i++) { const w = u - i * 0.12; if (w < 0) continue; boule(L, [busX(d, e.depart + i * 0.12) - 5.3 - 0.3 * w, 0.4 + 0.5 * w, BUS_Z - 1 + 0.4 * Math.sin(i)], Math.min(0.5, 0.16 + 0.4 * w) * (1 - borne(w / 1.4)), "#E8E4E0", "sans"); } void x; }
  if (pl === "avance") { const r = gens(d, T).find((a) => a.id === "petite"); if (r && T > e.tire + 0.2) for (let i = 0; i < 7; i++) { const u = ((T - e.tire) * 2.2 + i / 7) % 1; boule(L, [r.p[0] + 0.24 * Math.sin(i * 2.3), 0.05 + 0.22 * u, r.p[2] - 0.2 - 0.35 * u], 0.15 * Math.sin(PI * u), "#F0D4A4", "sans"); } }
  if (pl === "premier" && T > e.contact) { const u = T - e.contact; for (let i = 0; i < 14; i++) { const a = i * 0.449, r = 0.3 + 0.5 * lisse(borne(u / 0.5)); boule(L, [0.38 + Math.sin(a) * r * 0.75, 0.02 + 0.13 * Math.sin(PI * borne(u / 0.5)), 1.5 + Math.cos(a) * r], 0.07 * (1 - borne(u / 0.55)), "#F6DCB0", "sans"); } }
  if (pl === "sommeil") { const n = k01(T, e.nuit, e.nuit + 0.35); if (n > 0.05) for (let i = 0; i < 46; i++) { const s = 0.05 + 0.06 * alea(i * 3); boule(L, [CENTRE[0] + (alea(i) - 0.5) * 22, 4.2 + 7 * alea(i * 5), 17 + 6 * alea(i * 7)], s * n, "#EAF0FF", "lum", null, undefined, 1.1); } }
  if (pl === "effet") {
    petitsPasDor(L, d, T, cam.pos); const s = silhouettes(d, T);
    if (s) { for (const [a, r, h] of [[s.R, 1.1, 3.9], [s.P, 0.6, 1.8]] as Array<[ActeurM, number, number]>) { const b = pt(a.sq.torse, [0, 0.5, 0]); if (s.k > 0.3) dore(L, a, T, s.k); halo(L, b, cam.pos, 2.4 * a.ech + 0.9, 0.55 * s.k); etincelles(L, T, a.p, r, h, 22, 0.4 + s.k); } }
  }
  if (pl === "question" || pl === "petitspas" || pl === "matin" || pl === "souriant") poussiere(L, T, { c: [cam.look[0], 2, cam.look[2] * 0.75 + cam.pos[2] * 0.25], s: [6, 4, 3.4] }, 26, "#FFE8C0", 0.9);
  if (ou === "entrepot") poussiere(L, T, { c: [0, 3.4, 2], s: [7, 5, 7] }, 40, "#D8E8FF", 0.9);
  if (pl === "abonne") { pq(L, [0, 0.075, BOUTON.z], [3.72, 1.356], texBouton(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.9 }); c0(L, [2.42, 0.03, 0.9], [0.09, 1.5, 0.09], "#8A6A46", "bois", [PI / 2, 0, 0.5]); boule(L, [-1.72, 0.09, 1.38], [0.2, 0.12, 0.2], "#F2B8A0", "lisse"); }
  return L;
}
const STOPP = (z: number): number => z - S_PROFOND.av;
const CENTRE = TETE_L;
/** La cloche de l'école (repère de l'école) : elle se balance de `a`. */
function cloche(L: ListeO, p: V3, ry: number, a: number, e: number): void { const M = repere(p, ry, e), Q = tr(M, [CLOCHE[0], CLOCHE[1] + 0.32, CLOCHE[2]], [0, 0, a]); c0(L, [0, -0.3, 0], [0.5, 0.42, 0.5], "#F2C14A", "metal", undefined, Q); c0(L, [0, -0.54, 0], [0.7, 0.14, 0.7], "#F2C14A", "metal", undefined, Q); boule(L, [0, -0.06, 0], 0.34, "#F2C14A", "metal", Q); boule(L, [-Math.sin(a) * 0.16, -0.64, 0], 0.17, "#5A4A3A", "metal", Q); }

// ------------------------------------------------------------------ Croquis : les traces en blocs, là où elles sont déjà faites
export function tracesVues(L: ListeO, d: Donnees, T: number, ou: Lieu): void { const j = jusque(d, T); tracesEnBlocs(L, (TRACES[ou] ?? []).filter(({ e }) => !j || (e.z - j.z) * j.s > 0)); }

// ------------------------------------------------------------------ Le chat compte comme un personnage pour le cadrage
export function sujets(d: Donnees, T: number): Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }> {
  const pl = planDe(d, T); if (pl !== "chat" && pl !== "toit" && pl !== "demain") return []; const p = pl === "demain" ? CHAT_38 : pl === "toit" ? CHAT_TOIT : CHAT_VILLE; return [{ id: "chat", boites: [{ c: [p[0], 1.03, p[2]], h: [0.3, 0.32, 0.26] }, { c: [p[0], 0.36, p[2]], h: [0.3, 0.34, 0.33] }] }];
}
void cy; void nuance; void lison;
