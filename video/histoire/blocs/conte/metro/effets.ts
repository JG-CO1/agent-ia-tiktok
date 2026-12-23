/** « Le p'tit déj » (metro) — ce qui n'est pas solide : tunnel qui file, traînées de lumière, reflets, buée, étincelles, poussière d'or, guirlandes, vapeur. PUR. */
import { eclats, poussiere, rai, vapeur } from "../atelier/decors";
import { bx, liste, pq, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, personnage } from "../atelier/persos";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { cleM, gens, jade, sqDe } from "./acteurs";
import { BANQ, E, HORLOGE_0, JADE_F, TAB, VIT, chemin, eveil, gare, rameX, seg, vague, vitesse, type Donnees, type Plan } from "./histoire";
import { TABLE_C, H_TC, devantRails, rond } from "./lieux";
import { N, add, main, mv, op, sombre } from "./outils";
import { reflets, tunnel } from "./rame";
import { H_TAB, LAMPE_D, NEONS, aiguilles, bol, gobelet, guirlandes, neon } from "./station";
import { texBuee, texFile, texRond, texRuban } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
const vers = (p: V3, cam: V3): number => Math.atan2(cam[0] - p[0], cam[2] - p[2]);
const halo = (L: ListeO, p: V3, cam: V3, r: number, k: number, c = "255,214,140"): void => { if (k > 0.03) pq(L, p, [r * 2, r * 2], texRond(c), { r: [0, vers(p, cam), 0], alpha: true, additif: true, opac: op(k), brut: 0.9 }); };
/** Halo de la lampe de papa. */
const lampeT = (L: ListeO, c: V3, cam: V3, k = 1): void => halo(L, [c[0] + LAMPE_D[0], H_TAB + 0.6, c[2] + LAMPE_D[2]], cam, 1.0, 0.4 * k * Math.min(1, Math.hypot(c[0] - cam[0], c[2] - cam[2]) / 9));
/** Éclats de lampes du tunnel qui glissent sur la vitre. */
function glissent(L: ListeO, x: number, z: number, k: number): void { for (let i = -1; i <= 1; i++) { const X = i * 10.8 - (((x % 10.8) + 10.8) % 10.8) + 4; pq(L, [X, 2.75, z], [3.2, 0.3], texRuban("255,220,170"), { alpha: true, additif: true, opac: op(0.5 * k), brut: 0.9 }); pq(L, [X + 3, 1.6, z], [4.2, 0.12], texRuban("160,200,255"), { alpha: true, additif: true, opac: op(0.35 * k), brut: 0.8 }); } }

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), s: Plan = seg(d, T), e = E(d), c = cam.pos, X = chemin(d, T), v = vitesse(d, T), g = gare(d, T);
  if (ou === "rame" || ou === "roue") {
    const dehors = c[2] > 2.6; // la caméra est du côté du quai
    if (ou === "rame" && g === null) tunnel(L, X, v, dehors ? [-1] : c[2] < -2.2 ? [1] : [1, -1]);
    if (ou === "rame" && dehors) { reflets(L, true, s === "front" ? 0.18 : 0.26, [0]); if (g === null) glissent(L, X, 2.42, 0.8); }
    if (ou === "rame" && !dehors) { reflets(L, false, 0.16, [0]); if (g === null) glissent(L, X, 2.14, 0.35); }
  }
  switch (s) {
    case "trinque": case "part": {
      if (s === "trinque") {
        const x = rameX(d, T), ph = Math.floor(T * 30) % 6;
        for (const q of [-1, 1]) for (let i = 0; i < 2; i++) pq(L, [x + q * (2.42 + 4 + i * 8), 1.78, 2.5], [8, 4.4], texFile(ph + i), { brut: 0.85 });
        for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const y = 0.1 + 0.52 * i, u = ((T * 2.6 + i * 0.37) % 1) * 6; pq(L, [x + q * 2.5 + (u - 3) * 0.55, y, 2.56], [3.2, 0.1 + 0.1 * alea(i)], texRuban(i % 2 ? "255,236,190" : "255,150,110"), { alpha: true, additif: true, opac: op(0.5 * (Math.abs(u - 3) > 2.4 ? 0.4 : 1)), brut: 0.9 }); }
        for (let i = -3; i <= 3; i++) { const u = i * 3.6 - ((T * 15) % 3.6), a = T < 0.55 ? 0.5 : 0.5 * Math.max(0.3, 1 - (T - 0.55) / 0.4); pq(L, [u, 0.03, 5.6], [2.5, 5.4], texRond("255,206,140"), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: op(a), brut: 0.8 }); } // les fenêtres éclairées balaient le quai
        const w = main(sqDe(d, T, "jade")!, "d"); halo(L, [w[0], w[1] + 0.1, 2.3], c, 0.5, 0.35 * fen(T, 0.25, 0.42, 0.6, 1.1)); if (T < 1.3) eclats(L, T, e.tinte, [w[0] - 0.05, w[1] + 0.15, 2.35], { n: 14, v: 1.6, c: ["#FFE9A0", "#FFFFFF", "#FFC23A"], k: "lum", e: 0.045, sol: 0.5 });
      } else for (let i = 0; i < 4; i++) { const u = (T - e.c.part) * 13 - 3 - i * 3.6; if (u > -7 && u < 7) pq(L, [u, 0.05, 4.0], [2.6, 3.0], texRond("255,214,150"), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: 0.35, brut: 0.7 }); }
      lampeT(L, TAB.pres, c); poussiere(L, T, { c: [0.4, 1.9, 4.6], s: [4, 3, 4] }, 34, "#FFDCA0", 1.0); vapeur(L, main(sqDe(d, T, "papa")!, "d", [0, -0.6, 0.2]), T, c, { n: 3, h: 0.5, r: 0.16, force: 0.22 });
      aiguilles(L, HORLOGE_0); break;
    }
    case "nuit": for (const t0 of e.cle) { eclats(L, T, t0 + 0.12, [1.25, 0.25, 1.05], { n: 16, v: 2.6, dir: [0.1, 0.8, 0.5], c: ["#FFD27A", "#FF9A3A", "#FFF3C8"], k: "lum", e: 0.045, sol: -0.05 }); halo(L, [1.25, 0.35, 1.1], c, 0.55, 0.7 * fen(T, t0 + 0.1, t0 + 0.13, t0 + 0.18, t0 + 0.4)); }
      { const h = sqDe(d, T, "papa")!.tete, a = pt(h, [0, 0.94, 0.66]), b = pt(h, [0, -0.7, 3.2]); halo(L, a, c, 0.4, 0.5); rai(L, a, b, 0.45, c, 0.16); } poussiere(L, T, { c: [0.2, 1.6, 0.6], s: [5, 3.4, 5] }, 40, "#FFE0B0", 0.9); break;
    case "leve": case "croise": poussiere(L, T, { c: [0, 4, 0], s: [5, 7, 2] }, 18, "#FFF0D0", 0.7); if (s === "leve" && T > e.dort) for (let i = 0; i < 3; i++) { const u = ((T * 0.45 + i / 3) % 1), M = tr(null, [0.1 + 0.5 * u + 0.1 * Math.sin(u * 7), 1.7 + 1.3 * u, 0.0], [0, 0, 0.12], 0.5 + 0.6 * u); for (const [p, q, r] of [[[0, 0.16, 0], 0.3, 0], [[0, 0, 0], 0.38, 0.72], [[0, -0.16, 0], 0.3, 0]] as Array<[V3, number, number]>) bx(L, p, [q, 0.075, 0.06], "#E4ECFF", "lum", [0, 0, r], M, 0.9 * Math.sin(PI * u), N); } break;
    case "lit": { const h = sqDe(d, T, "papa")!.tete; if (T < e.visage + 0.05) { const u = k01(T, e.arret - 0.55, e.arret), y = mel(1.1, 1.98, u) + 0.05 * Math.sin(T * 3) * (1 - u), x = mel(0.72, 1.2, u); rond(L, x, y, 0.62, 1); rai(L, pt(h, [0, 0.94, 0.7]), [x, y, -1.2], 0.3, c, 0.14); } else halo(L, pt(h, [0, 0.94, 0.66]), c, 0.34, 0.45); break; }
    case "noire": { // son reflet dans la vitre noire
      const a = gens(d, T).find((q) => q.id === "jade"); if (a) { const R = liste(), p: V3 = [JADE_F[0], 0, 2 * VIT.z - a.p[2]], po = a.pose, w = acteur("reflet", p, PI - a.ry, a.ech, { ...po, roulis: -(po.roulis ?? 0), tete: [-(po.tete?.[0] ?? 0), po.tete?.[1] ?? 0, -(po.tete?.[2] ?? 0)], bg: po.bd, bd: po.bg }, a.style, a.face, {}); const j = jade(T, p, PI - a.ry, w.pose, a.face, { tenu: (l, sq) => { const m = main(sq, "g"); gobelet(l, tr(null, [m[0], m[1] - 0.08, m[2] - 0.16], undefined, 0.86), "etoile"); } }); personnage(R, j, T); const S = sombre(R, 0.62); for (const q of S.p) q.brut = 0.42; for (const k of ["b", "c", "s"] as const) L[k].push(...S[k]); L.p.push(...S.p); }
      const u = k01(T, e.lueur, e.lueur + 0.6), x = mel(-3.2, -0.55, k01(T, e.lueur, e.c.lampe)); halo(L, [x, 1.9, 3.3], c, 1.5, 0.55 * u, "255,190,100"); halo(L, [x, 1.75, 3.25], c, 0.5, 0.9 * u, "255,226,160"); break; } // la lueur d'or arrive derrière son reflet
    case "vitre": case "lampe": case "pere": case "matins": case "wagon": {
      const t0 = s === "matins" ? TAB.mid : s === "wagon" || s === "vitre" ? TAB.pres : TAB.loin, w = add(t0, [g ?? 0, 0, 0]); lampeT(L, w, c, s === "lampe" ? 0.8 : 1); poussiere(L, T, { c: [w[0], 1.8, w[2]], s: [5, 3, 4] }, 30, "#FFDCA0", 1.0);
      if (s === "pere") { const m = main(sqDe(d, T, "papa")!, "d"); eclats(L, T, e.sante, [m[0], m[1] + 0.25, m[2] - 0.2], { n: 12, v: 1.4, c: ["#FFE9A0", "#FFFFFF"], k: "lum", e: 0.045, sol: 0.5 }); if (T > e.pfiou - 0.5) glissent(L, (T - e.pfiou) * 30, 2.12, 1.4 * k01(T, e.pfiou - 0.45, e.pfiou - 0.1)); }
      if (s === "vitre") { vapeur(L, main(sqDe(d, T, "papa")!, "d", [0, -0.6, 0.2]), T, c, { n: 3, h: 0.5, r: 0.16, force: 0.22 }); if (T > e.file - 0.05) glissent(L, (T - e.file) * 30, 2.12, 1.4 * k01(T, e.file - 0.05, e.file + 0.25)); }
      if (s === "wagon") for (const a of gens(d, T)) if (a.id !== "papa" && a.id !== "bebe") { const m = main(a.sq as never, "d"); eclats(L, T, e.hourra + 0.03 * a.id.length, [m[0], m[1] + 0.2, m[2] + 0.2], { n: 6, v: 1.3, c: ["#FFE9A0", "#FFC23A", "#FFFFFF"], k: "lum", e: 0.04, sol: 0.5 }); }
      if (s === "matins") for (let i = 0; i < 3; i++) { const u = (T * 0.8 + i / 3) % 1; note(L, [w[0] - 1.5 + 0.5 * i + 0.2 * Math.sin(u * 6), 2.2 + 0.9 * u, w[2] - 0.2], 0.7, ["#FFC23A", "#F0614A", "#7AD0F0"][i], 1 - u); }
      aiguilles(L, HORLOGE_0); break;
    }
    case "duo": case "cafe": if (s === "cafe") lampeT(L, TAB.mid, c); { const q = sqDe(d, T, s === "duo" ? "jade" : "papa")!, m = main(q, "d", [0, -0.7, 0.2]); vapeur(L, m, T, c, { n: 4, h: 0.6, r: 0.18, force: 0.3 }); } break;
    case "nappe": case "moustache": if (s === "nappe") halo(L, [TAB.mid[0] + 1.42, 1.25, TAB.mid[2] - 0.1], c, 1.2, 0.4); else lampeT(L, TAB.mid, c); poussiere(L, T, { c: [0.4, 1.9, 5.0], s: [4, 3, 4] }, 26, "#FFDCA0", 1.0); if (s === "nappe") { for (let i = 0; i < 12; i++) { const u = T - e.posee, a = alea(i) * 2 * PI; if (u > 0 && u < 0.7) pq(L, [TAB.mid[0] + Math.cos(a) * (0.8 + 1.1 * u), 1.0 + 0.3 * u, TAB.mid[2] + Math.sin(a) * (0.6 + 1.1 * u)], [0.3 + u, 0.3 + u], texBuee(), { r: [0, vers(TAB.mid, c), 0], alpha: true, opac: op(0.5 * (1 - u / 0.7)), brut: 0.7 }); } }
      if (s === "moustache") eclats(L, T, e.moust + 0.05, add(pt(sqDe(d, T, "papa")!.tete, [0, 0.2, 0.5]), [0, 0, 0]), { n: 7, v: 0.9, c: ["#FFFDF4"], k: "lisse", e: 0.05, sol: 1.1 }); break;
    case "fermee": { const x = rameX(d, T); for (let i = 0; i < 3; i++) pq(L, [x - 1 + i * 0.3, 0.1, 3.0], [5, 5], texRond("255,230,180"), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: 0.25, brut: 0.6 }); for (const z of [-1.5, 1.5]) halo(L, [x + 12.7, 0.75, z], c, 1.6, 0.9, "255,240,200"); if (x > -13 && x < 14) for (let i = 0; i < 10; i++) pq(L, [x + (alea(i + Math.floor(T * 30)) - 0.5) * 20, 0.2 + 0.36 * i, 2.52], [6, 0.12], texRuban(i % 2 ? "255,236,190" : "255,170,120"), { alpha: true, additif: true, opac: 0.5, brut: 0.9 }); const w = k01(x, -14, -4); for (let i = 0; i < 26; i++) { const u = (alea(i) + T * 0.5) % 1; bx(L, [-6 + 14 * u, 0.3 + 2.2 * alea(i * 3) * w, 3.6 + 3 * alea(i * 7)], [0.16 * w, 0.02, 0.2 * w], "#D8CDB0", "papier", [T * 4 + i, i, T * 3], null, undefined, N); } poussiere(L, T, { c: [0, 2, 6], s: [9, 4, 5] }, 60, "#DCE6FF", 0.8); aiguilles(L, HORLOGE_0); break; }
    case "front": { const u = k01(T, e.front + 0.3, e.front + 0.9), p = (T * 0.55) % 1; pq(L, [0.02, 1.4, VIT.z - 0.03], [0.62, 0.42], texBuee(), { r: [0, 0, 0], alpha: true, opac: op(0.5 * u * (0.75 + 0.25 * Math.sin(p * 2 * PI))), brut: 0.75 }); break; }
    case "lundi": aiguilles(L, HORLOGE_0); poussiere(L, T, { c: [0, 2, 4.6], s: [5, 3, 4] }, 24, "#B8C8F0", 0.7); break;
    case "roue": { const f = borne((T - e.c.roue) / 0.12); for (const x of [-1.85, 1.85]) for (let i = 0; i < 46; i++) { const u = (T * 3.1 + alea(i * 3 + (x > 0 ? 90 : 0))) % 1, a = 0.12 + 0.75 * alea(i * 5), w = 3.4 + 3.6 * alea(i * 7), q: V3 = [x - 0.15 - Math.cos(a) * w * u * 0.62, -0.86 + Math.sin(a) * w * u * 0.55 - 1.7 * u * u, 0.25 + (alea(i * 11) - 0.35) * 1.8 * u]; if (q[1] < -1.2) continue; const l = 0.26 * (1 - u) + 0.04; bx(L, q, [l * f, 0.05 * f, 0.05 * f], ["#FFF3C8", "#FFC23A", "#FF7A2A"][i % 3], "lum", [0, 0, -a + 2.2 * u], null, 3 * (1 - u) + 0.6, N); }
      for (const x of [-1.85, 1.85]) { halo(L, [x - 0.1, -0.85, 0.45], c, 0.95, 0.75 * f, "255,190,90"); vapeur(L, [x - 0.7, -0.8, 0.3], T, c, { n: 5, h: 1.6, r: 0.6, force: 0.28 }); } }
      break;
    case "arret": case "voix": poussiere(L, T, { c: [3.6, 1.8, 4.6], s: [5, 3, 4] }, 40, "#C8D4F4", 0.8); if (s === "arret") for (let i = 0; i < 6; i++) { const u = (T - e.ouvre) * 0.8 - 0.08 * i; if (u > 0 && u < 1) pq(L, [2.8 + 0.32 * i, 0.4 + 0.3 * u, 2.9 - 0.9 * u], [1.0 + 1.2 * u, 0.8 + 0.8 * u], texBuee(), { r: [0, vers([3.6, 0, 2.6], c), 0], alpha: true, opac: op(0.55 * (1 - u)), brut: 0.6 }); } aiguilles(L, HORLOGE_0); break;
    case "reveil": case "lui": case "question": fete(L, d, T, c, s); break;
    case "rails": devantRails(L, X, (e.jour - T) * 13 + 1.5); break;
    case "bols": for (const x of [-1.42, -0.8]) vapeur(L, [x, H_TC + 0.42, TABLE_C[2] + 0.24], T, c, { n: 4, h: 0.75, r: 0.2, force: 0.26 }); break;
    default: break;
  }
  return L;
}
function note(L: ListeO, p: V3, e: number, c: string, k: number): void { if (k < 0.08) return; const M = tr(null, p, [0, 0, 0.15], e); sp(L, [-0.09, -0.16, 0], [0.2, 0.15, 0.1], c, "lum", [0, 0, 0.4], M, 1.2 * k); bx(L, [0, 0.06, 0], [0.05, 0.44, 0.05], c, "lum", undefined, M, 1.2 * k, N); bx(L, [0.09, 0.22, 0], [0.2, 0.07, 0.05], c, "lum", [0, 0, -0.5], M, 1.2 * k, N); }
/** La station réveillée : néons en cascade, ampoules, horloge qui repart, poussière d'or. */
function fete(L: ListeO, d: Donnees, T: number, c: V3, s: Plan): void {
  const e = E(d), vx = vague(d, T), u = eveil(d, T);
  NEONS.forEach((x, i) => { const a = (vx - x) / 17, on = a < 0 ? 0 : a > 0.32 ? 1 : (Math.floor(a * 30) + i) % 3 === 0 ? 0.25 : 1; neon(L, x, s === "question" ? on * 0.35 : s === "reveil" ? on * 0.65 : on); if (a > 0 && a < 0.5) halo(L, [x, 5.4, 5.7], c, 2.2, 0.5 * (1 - a / 0.5), "255,240,205"); });
  guirlandes(L, T, vx);
  const mn = s === "reveil" ? HORLOGE_0 + 260 * lisse(borne((T - e.reveil - 0.55) / 2.0)) : HORLOGE_0 + 260 + Math.floor(T - e.reveil) * 1.0; aiguilles(L, mn);
  if (s === "reveil") { // l'or s'envole avec la vague
    for (let i = 0; i < 120; i++) { const x = -12 + 24 * alea(i * 3), a = (vx - x) / 17; if (a < 0) continue; const z = 3.2 + 6.6 * alea(i * 7), y = 0.15 + (1.2 + 3.4 * alea(i * 11)) * (1 - Math.exp(-a * 1.4)) + 0.12 * Math.sin(T * 2 + i), q = 0.03 + 0.045 * alea(i * 13); if (Math.hypot(x - c[0], y - c[1], z - c[2]) < 1.6) continue; bx(L, [x + 0.3 * Math.sin(T + i), y, z], [q, q, q], i % 3 ? "#FFD873" : "#FFF2C0", "lum", [T * 2 + i, i, T], null, 1.7, N); }
  } else poussiere(L, T, { c: [mel(c[0], s === "question" ? 6 : 8, 0.7), 2.6, 5.4], s: [9, 4, 6] }, 60, "#FFE09A", 1.5);
  if (s === "question") { const q = sqDe(d, T, "jade")!, m = mv(main(q, "g"), main(q, "d"), 0.5); vapeur(L, [m[0] + 0.2, m[1] + 0.3, m[2]], T, c, { n: 4, h: 0.6, r: 0.18, force: 0.26 }); }
  for (let i = 0; i < 5; i++) vapeur(L, [BANQ.x0 + 1.4 + i * 3.1, BANQ.h + 0.4, BANQ.z], T + i, c, { n: 2, h: 0.7, r: 0.2, force: 0.16 * u });
}
void cleM; void bol; void VIT;
