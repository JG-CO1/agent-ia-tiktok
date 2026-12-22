/** « Pigeon » — définition du monde : lieu, décor, acteurs, objets mobiles, effets (envol général, plumes, COIN !), lumière. */
import { PI, alea, fen, k01, lisse, mel, pt, sursaut, tr, type M4, type V3 } from "../fleurs/poses";
import { feuilles, poussiere, repere } from "../atelier/decors";
import { bx, cy, liste, pq, repereEcran, sp, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { CANARD, PIGEONS, REPOS, acoup, battement, envol, oiseau, plumes, plumesQuiTombent, surTete, vers, vie, type VieOiseau } from "../atelier/oiseaux";
import { PT, acteurs, becDe, perches } from "./acteurs";
import { BANC6, CAISSE, E, ENZO2, H, lieuDe, tLent, type Donnees } from "./histoire";
import { decor, lumiere } from "./lieux";
import { texCV, texCoin, texTorchon } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const SIX = { ...PIGEONS[0], acc: ["cravate" as const], c3: "#D0303E", t: 1.1 };

/** Bureau, après « Ouh… c'est chaud » : le pigeon en cravate tamponne le CV. */
function bureauVivant(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p = H.seg(d, T);
  if (p !== "s4p4") return;
  const u = T - e.tampon, leve = fen(T, e.tampon - 0.55, e.tampon - 0.2, e.tampon - 0.1, e.tampon), tape = u > -0.02 && u < 0.16 ? 1 : 0;
  const C = tr(null, [-0.16, 1.175, 0.16], [-PI / 2, 0, 0.12]);
  bx(L, [0, 0, 0], [0.62, 0.84, 0.014], "#FFFFFF", "papier", undefined, C, undefined, false); pq(L, [0, 0, 0.01], [0.61, 0.83], texCV(u >= 0), { M: C });
  const M = tr(null, [0.36, 1.165, -0.34], [0, 0.0, 0], 1.0), v0 = vie(T, 4, {}, 0.1);
  const bas = k01(T, e.tampon - 0.1, e.tampon) * (1 - k01(T, e.tampon + 0.12, e.tampon + 0.3));
  const v: VieOiseau = { ...v0, lacet: mel(-0.35, -0.95, Math.max(bas, leve)), tangage: mel(0.1 - 0.35 * leve, 0.82, bas), etire: [-0.34 * bas - 0.1 * leve, 0.12 * leve - 0.3 * bas, 0.22 * bas], paupiere: 0.42, colere: 0.4, bec: 0.45, corps: [-0.35, 0.22 * bas, 0], avance: 0 };
  if (T > e.tampon + 0.34) { const k = k01(T, e.tampon + 0.34, e.tampon + 0.44); v.lacet = mel(v.lacet, -0.2, k); v.tangage = mel(v.tangage, -0.05, k); v.gonfle = 0.8 * k; }
  oiseau(L, M, SIX, v);
  // le tampon, tenu dans le bec
  const B = becDe(M, v, SIX.t ?? 1), q = pt(B, [0, 0, 0.02]), z = Math.max(1.19, q[1] - 0.3);
  const N = tr(null, [q[0], z, q[2]], [0, 0, 0.12 * leve]);
  cy(L, [0, 0.26, 0], [0.1, 0.3, 0.1], "#A8622E", "bois", undefined, N, undefined, false); sp(L, [0, 0.42, 0], [0.17, 0.15, 0.17], "#A8622E", "bois", undefined, N); bx(L, [0, 0.07, 0], [0.42, 0.13, 0.24], "#2A2A34", "mat", undefined, N, undefined, false); bx(L, [0, 0.01, 0], [0.4, 0.03, 0.22], "#D0202E", "mat", undefined, N, undefined, false);
  if (tape) for (let i = 0; i < 9; i++) { const a = (i * 2 * PI) / 9, r = 0.3 + 2.2 * Math.max(0, u); bx(L, [q[0] + Math.sin(a) * r, 1.24, q[2] + Math.cos(a) * r], [0.03, 0.03, 0.16], "#FFFFFF", "lum", [0, a, 0], null, 1.2, false); }
}
/** Table du dîner : bouquet, assiettes, frites, verres. */
function couvert(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p = H.seg(d, T), y = 1.165;
  const vole = p === "s5p3" || (p === "s5p2" && T > e.frite + 0.04);
  const B = repere([0.3, y, -0.36]);
  cy(L, [0, 0.16, 0], [0.24, 0.32, 0.24], "#4AA8D8", "lisse", undefined, B, undefined, false);
  if (p !== "s5p3") for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.09 + 0.17 * alea(i), h = 0.4 + 0.24 * alea(i * 3); bx(L, [Math.sin(a) * r * 0.7, h * 0.72, Math.cos(a) * r * 0.5], [0.03, h * 0.7, 0.03], "#3E8A3A", "mat", [0.3 * Math.cos(a), 0, -0.4 * Math.sin(a)], B, undefined, false); sp(L, [Math.sin(a) * r * 1.3, h + 0.08, Math.cos(a) * r], [0.2, 0.18, 0.2], ["#FF6A8A", "#FFD84A", "#FFFFFF", "#FF9A3C", "#C878E8"][i % 5], "mat", undefined, B); }
  for (const [x, z, k] of [[-0.52, 0.16, 0], [0.52, 0.16, 1], [0, -0.68, 2]] as Array<[number, number, number]>) {
    cy(L, [x, y + 0.02, z], [k === 2 ? 0.36 : 0.52, 0.035, k === 2 ? 0.36 : 0.52], "#FFFFFF", "lisse", undefined, null, undefined, false);
    if (k === 0) for (let i = 0; i < 16; i++) { if (vole && i === 15) continue; const a = alea(i * 3) * PI, r = 0.13 * alea(i * 7); bx(L, [x + Math.sin(i * 2.4) * r, y + 0.07 + 0.012 * i, z + Math.cos(i * 2.4) * r], [0.05, 0.05, 0.3], "#FFC83C", "mat", [0.5 * (alea(i) - 0.5), a, 0], null, undefined, false); }
    if (k === 1) { sp(L, [x, y + 0.1, z], [0.36, 0.2, 0.34], "#6AC05A", "mat"); for (let i = 0; i < 5; i++) sp(L, [x + 0.12 * Math.sin(i * 1.3), y + 0.18, z + 0.12 * Math.cos(i * 1.3)], [0.1, 0.09, 0.1], i % 2 ? "#E8503A" : "#FFF4C8", "mat"); }
    if (k === 2) for (let i = 0; i < 12; i++) sp(L, [x + 0.11 * Math.sin(i * 2.4) * (0.4 + 0.6 * alea(i)), y + 0.05, z + 0.1 * Math.cos(i * 2.4)], [0.05, 0.04, 0.05], ["#F2C23C", "#C8843A", "#8A5A2A"][i % 3], "mat");
  }
  for (const x of [-0.3, 0.3]) { cy(L, [x, y + 0.14, 0.5], [0.17, 0.26, 0.17], x < 0 ? "#FF9A5A" : "#FFD8E0", "verre", undefined, null, undefined, false); }
}
/** La marchandise : un oiseau sous un torchon… bec orange et pattes palmées qui dépassent. */
function marchandise(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p = H.seg(d, T);
  if (p === "s6p1") return;
  const [x, y, z] = CAISSE, s = p === "s6p4" ? 1 : 0;
  const M = tr(null, [x - 0.08, y + 0.01, z - 0.06], [0, PI - 0.35, 0], 0.92), tour = s * k01(T, e.torchon, e.torchon + 0.12) * (1 - k01(T, e.torchon + 0.55, e.torchon + 0.68));
  const v: VieOiseau = { ...REPOS, paupiere: 1, lacet: 0.35 * tour + 0.05 * Math.sin(T * 3), etire: [0, 0.03 * Math.sin(T * 4), 0.02], bec: 0.35 * tour, tasse: 0.2 };
  oiseau(L, M, CANARD, v);
  // torchon à carreaux : une cloche de six pans, courte devant (le bec et les palmes dépassent)
  const t = 1.12, tx = texTorchon(), H0 = tr(M, [v.etire[0] * t, 1.2 * t + v.etire[1], 0.17 * t], [0.04, v.lacet * 0.6, 0]);
  const P = (q: V3, l: [number, number], r: V3, m: M4 = H0) => { bx(L, q, [l[0], l[1], 0.03], "#F6D8D8", "tissu", r, m, undefined, false); const N = tr(m, q, r); pq(L, [0, 0, 0.018], l, tx, { M: N, rug: 0.9 }); };
  bx(L, [0, 0.0, 0], [0.62, 0.05, 0.6], "#F6D8D8", "tissu", undefined, H0, undefined, false); { const N = tr(H0, [0, 0.03, 0], [-PI / 2, 0, 0]); pq(L, [0, 0, 0], [0.62, 0.6], tx, { M: N, rug: 0.9 }); }
  P([0, -0.1, 0.31], [0.64, 0.24], [-0.1, 0, 0]);
  for (const q of [-1, 1]) { P([q * 0.38, -0.42, 0.02], [0.66, 0.92], [0, q * PI / 2, 0]); P([q * 0.36, -0.42, 0.3], [0.3, 0.9], [0, q * 0.72, q * 0.12]); }
  P([0, -0.5, -0.46], [0.84, 1.08], [0.24, PI, 0]);
}

export const DEF: DefMonde<Donnees> = {
  lieu: (d, T) => { const l = lieuDe(d, T); return l === "place" && T >= E(d).c("s9p1") ? "placeSale" : l; },
  fixe: (ou) => decor(ou),
  acteurs,
  effets: (d, T, cam, ou) => {
    const L = liste(), e = E(d), p = H.seg(d, T);
    if (ou === "rue") {
      // pigeons qui passent dans le ciel
      for (let i = 0; i < 4; i++) { const u = (T * 0.11 + alea(i * 5)) % 1, q: V3 = [mel(-9, 9, u), 7.2 + 1.4 * alea(i) + 0.3 * Math.sin(T * 2 + i), -9 - 5 * alea(i * 3)]; oiseau(L, tr(null, q, [0.05, PI / 2, 0], 0.8), PIGEONS[i % 6], { ...REPOS, aileG: 1, aileD: 1, bat: battement(T, 4.5, i), paupiere: 0.1, tasse: 1, etire: [0, 0, 0.08] }); }
      if (p === "s2p3") {
        // la plume se pose sur ses cheveux… puis s'en va avec le courant d'air
        const a = k01(T, e.plumeA - 1.1, e.plumeA), b = Math.max(0, T - e.plumeB), posee: V3 = [ENZO2[0] + 0.12, 2.98, ENZO2[2] + 0.2];
        const q: V3 = b > 0 ? [posee[0] + 5.4 * b * b + 1.2 * b, posee[1] + 1.4 * b + 0.2 * Math.sin(b * 12), posee[2] + 0.6 * b] : [posee[0] - 0.9 * (1 - a) + 0.35 * Math.sin(a * 9) * (1 - a), posee[1] + 1.9 * (1 - a), posee[2]];
        const M = tr(null, q, b > 0 ? [b * 6, 0.6 + b * 5, b * 7] : [0.5 * Math.sin(a * 9) * (1 - a), 0.7, 0.5 * Math.cos(a * 8) * (1 - a)], 0.62);
        bx(L, [0, 0, 0], [0.2, 0.03, 0.6], "#FFFFFF", "mat", undefined, M, undefined, false); bx(L, [0, 0, 0.36], [0.12, 0.026, 0.2], "#DDE4EE", "mat", undefined, M, undefined, false); bx(L, [0, 0.005, -0.12], [0.03, 0.04, 0.95], "#A9B8CB", "mat", undefined, M, undefined, false);
        if (T > e.plumeB - 0.25) feuilles(L, T * 2.2, { c: [0, 1.6, 0.6], s: [6, 3.4, 4] }, 16);
      }
      if (p === "s6p1") {
        // un pigeon sans humain s'approche sur le banc, réfléchit, secoue la tête et s'en va
        const a = e.c("s6p1"), q: V3 = [BANC6[0] + 0.05, 0.475, BANC6[2] - mel(1.32, 1.12, k01(T, a + 0.1, a + 0.4))], f = e.refus + 0.72;
        if (T < f) { const M = tr(null, q, [0, 0.35, 0], 1.0), v = vie(T, 31, {}, 0.1), no = fen(T, e.refus, e.refus + 0.08, e.refus + 0.5, e.refus + 0.6); oiseau(L, M, PIGEONS[4], { ...vers(M, [BANC6[0] + 0.3, 2.3, BANC6[2]], v, k01(T, a + 0.3, a + 0.42)), lacet: vers(M, [BANC6[0] + 0.3, 2.3, BANC6[2]], v, 1).lacet + 0.6 * no * Math.sin((T - e.refus) * 21), paupiere: 0.4, colere: 0.3, tasse: 0.8 * k01(T, f - 0.14, f), avance: 0.7 * acoup(T, 2.2) }); }
        else { envol(L, T, f, q, PIGEONS[4], { cap: 0.5, g: 3, v: 1.25 }); plumes(L, T, f, [q[0], 1.1, q[2]], { n: 7, v: 2, e: 0.32, g: 5 }); }
      }
    }
    if (ou === "bureau") { bureauVivant(L, d, T); poussiere(L, T, { c: [-2.4, 2.4, -1.5], s: [4, 3, 3] }, 36); }
    if (ou === "boulangerie") poussiere(L, T, { c: [0.4, 2.4, -1.8], s: [6, 3, 3] }, 30);
    if (ou === "terrasse") { couvert(L, d, T); if (p === "s5p1" && T > e.trois) plumes(L, T, e.trois, [0.06, 1.95, -0.6], { n: 8, v: 2.2, e: 0.24, g: 9, c: ["#FF6A8A", "#FFD84A", "#5EB04A"] }); }
    if (ou === "ruelle") marchandise(L, d, T);
    if (ou === "place") {
      const co = T >= e.coin ? sursaut(T, e.coin, 24, 0.09) : 0;
      if (T >= e.coin - 0.01 && T < e.coin + 0.95 && p === "s7p2") {
        const u = (T - e.coin) / 0.14, k = u < 1 ? 1.25 * lisse(u) : 1 + 0.25 * co, fin = 1 - k01(T, e.coin + 0.8, e.coin + 0.95);
        L.p.push({ m: repereEcran(cam, 2, 0.5, 0.2, 0.8 * k * fin + 0.001, 1024 / 560), tex: texCoin(), brut: 1, alpha: true, dessus: true });
      }
      if (p === "s8p3") {
        const V = perches(d), P8 = PT(d);
        V.forEach((q, i) => { const t0 = e.panique + 0.02 + 0.14 * alea(i * 5); if (T < t0) return; envol(L, T, t0, q.p, q.s, { cap: q.cap, g: q.g, v: 1.15 }); plumes(L, T, t0, [q.p[0], q.p[1] + 0.4, q.p[2]], { n: 9, v: 4.6, e: 0.5, g: q.g * 3 }); });
        // tous ceux qui étaient par terre, sur les toits et la statue décollent aussi
        for (let i = 0; i < 34; i++) { const g = 200 + i * 2.3, a = alea(g) * 2 * PI, r = 4.6 + 9 * alea(g * 3), q: V3 = [P8[0] + Math.sin(a) * r, i % 3 ? 0.02 : 1.6 + 2 * alea(g * 5), -3 + Math.cos(a) * r * 0.8], t0 = e.panique + 0.05 + 0.3 * alea(g * 7); if (T >= t0) envol(L, T, t0, q, PIGEONS[i % 13], { cap: a + 1.2 * (alea(g * 9) - 0.5), g, v: 1.25 }); }
        // rafale de plumes au ras de l'objectif : l'écran se remplit
        const dx = cam.look[0] - cam.pos[0], dy = cam.look[1] - cam.pos[1], dz = cam.look[2] - cam.pos[2], n = Math.hypot(dx, dy, dz) || 1, dv = 5.2;
        const c0: V3 = [cam.pos[0] + (dx / n) * dv, cam.pos[1] + (dy / n) * dv, cam.pos[2] + (dz / n) * dv];
        plumes(L, T, e.panique, [P8[0], 3.6, P8[2]], { n: 230, v: 13, e: 0.62, g: 41, haut: 2.5, chute: 1.0 });
        plumes(L, T, e.panique + 0.16, c0, { n: 120, v: 6.5, e: 0.5, g: 77, haut: 1.2, chute: 1.2 });
        // chapeaux qui volent
        for (let i = 0; i < 12; i++) { const g = i * 3.1 + 5, u = T - e.panique - 0.08 * alea(g); if (u < 0) continue; const s = V[(i * 2) % V.length].p, a = alea(g * 3) * 2 * PI, v = 2 + 2.4 * alea(g * 5), q: V3 = [s[0] + Math.sin(a) * v * u, s[1] + (6 + 2 * alea(g)) * u - 5.4 * u * u, s[2] + Math.cos(a) * v * u]; if (q[1] < 0.2) q[1] = 0.2; const M = tr(null, q, [u * (5 + 4 * alea(g)), u * 3, u * 6]), c = ["#C8504A", "#3A5AA8", "#F2C23C", "#4A3A34", "#2E9A5A", "#FF8AB0"][i % 6]; if (i % 3 === 2) { sp(L, [0, 0, 0], [0.9, 0.3, 0.9], c, "tissu", undefined, M); continue; } cy(L, [0, 0, 0], [1.1, 0.06, 1.1], c, "tissu", undefined, M, undefined, false); cy(L, [0, 0.22, 0], [0.72, 0.42, 0.72], c, "tissu", undefined, M, undefined, false); cy(L, [0, 0.09, 0], [0.75, 0.1, 0.75], "#FFFFFF", "tissu", undefined, M, undefined, false); }
      }
      if (p === "s7p1") { // confettis de la haie d'honneur
        const TL = tLent(d, T);
        for (let i = 0; i < 90; i++) { const g = i * 1.7, u = (alea(g) + TL * 0.16 * (0.7 + 0.6 * alea(g * 3))) % 1; bx(L, [(alea(g * 5) - 0.5) * 7, 6 * (1 - u), -8 + 12 * alea(g * 7)], [0.1, 0.012, 0.14], ["#FFD43B", "#FF6A8A", "#5AC0E8", "#FFFFFF", "#6AC07A"][i % 5], "papier", [TL * 5 + g, g, TL * 4], null, undefined, false); }
      }
    }
    if (ou === "placeSale") {
      const P8 = PT(d), u = T - e.c("s9p1");
      plumesQuiTombent(L, T, { c: [P8[0], 4.2, P8[2] - 3], s: [15, 9, 13] }, Math.round(mel(120, 60, k01(u, 0, 5))), { e: 0.52, v: 0.95 });
      plumesQuiTombent(L, T, { c: [P8[0], 3.2, P8[2] + 2.4], s: [3.6, 6, 2] }, 9, { e: 0.36, v: 0.8, g: 31 });
    }
    if (ou === "geant") {
      // l'atterrissage du canard
      if (p === "s11p1" && T < e.pose) {
        const en = acteurs(d, T).find((a) => a.id === "enzo");
        if (en) { const M = surTete(en.sq as Parameters<typeof surTete>[0], "degrade"), b = pt(M, [0, 0, 0]), k = k01(T, e.pose - 0.75, e.pose), q: V3 = [b[0] + 2.4 * (1 - k), b[1] + 1.6 * (1 - k) * (1 - k) + 0.25 * Math.sin(PI * k), b[2] + 1.2 * (1 - k)]; oiseau(L, tr(null, q, [-0.35 * (1 - k), -1.9 + 1.9 * k, 0], 0.84, "YXZ"), CANARD, { ...REPOS, paupiere: 0.1, aileG: 1, aileD: 1, bat: battement(T, 7), tasse: 0.2 * (1 - k), etire: [0, 0, 0.1] }); }
      }
      for (let i = 0; i < 5; i++) { const g = i * 3.3 + 2, u = (T * 0.09 + alea(g)) % 1, q: V3 = [mel(-14, 14, i % 2 ? u : 1 - u), 13 + 4 * alea(g * 3), -26 - 9 * alea(g * 5)]; oiseau(L, tr(null, q, [0, i % 2 ? PI / 2 : -PI / 2, 0], 1.1), PIGEONS[i % 6], { ...REPOS, aileG: 1, aileD: 1, bat: battement(T, 4, i), tasse: 1 }); }
    }
    return L;
  },
  lumiere: (_d, _T, ou) => lumiere(ou),
  accroche: ["TOUS UN PIGEON", "SAUF MOI"], jaune: [1], yAccroche: 0.15,
};
