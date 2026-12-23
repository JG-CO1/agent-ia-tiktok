/** « Compliments » — définition du monde : lieux, gens, objets mobiles, effets (mouche, reflet dans le crâne, alarme, piécette, larmes en jets, AVALANCHE, compliment qui brille), lumière. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { eclats, gouttes, poussiere, vapeur } from "../atelier/decors";
import { bx, liste, pq, sp, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { texHalo } from "../atelier/toile";
import { COEUR, RY_C, acteurs, dansCarton, limoA, papierM, pieceA } from "./acteurs";
import { D9, E, H, H_C, MACHINE, POTELET, Y_TR, ZMUR, ZVITRE, dit, lieuDe, type Donnees } from "./histoire";
import { comptoir, decor, hautTas, lumiere, mobile, pigeonNote } from "./lieux";
import { CRANE_C, LIMO, baguette, cartonKevin, compliment, limousine, machine, mite, mouche, note, pain, piece, porteCompliments, surCrane, type SqP } from "./objets";
import { LINA } from "./styles";
import { texCrane, texLoyer } from "./toile";
import { planche, radeau, vague } from "./vague";

type Cam = { pos: V3; look: V3; fov: number };
const de = (d: Donnees, T: number, id: string) => acteurs(d, T).find((a) => a.id === id);
/** plaque tournée vers la caméra */
const face = (p: V3, cam: Cam): M4 => { const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2]; return tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], 1, "YXZ"); };
const vers = (a: V3, b: V3, k: number): V3 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [a[0] + ((b[0] - a[0]) / l) * k, a[1] + ((b[1] - a[1]) / l) * k, a[2] + ((b[2] - a[2]) / l) * k]; };
const halo = (L: ListeO, p: V3, cam: Cam, r: number, opac: number): void => { if (opac > 0.04) pq(L, [0, 0, 0], [2 * r, 2 * r], texHalo(), { M: face(p, cam), alpha: true, additif: true, brut: 1, opac: Math.round(opac * 20) / 20 }); };

/** Le crâne de Dédé brille tant que Lina s'y reflète. */
function reflet(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const a = de(d, T, "dede"); if (!a) return; const p = H.seg(d, T), o = dit(d, T, 0, 0, 8), sq = a.sq as SqP, c = pt(sq.tete, [CRANE_C[0], CRANE_C[1] + 0.03, CRANE_C[2]]), e = E(d), apres = p === "s1p2";
  const v = { peau: LINA.peau, yeux: apres && T > e.c("s1p2") + 0.35 ? "plisse" : "grand", sourcils: apres ? "plat" : "haut", bouche: apres ? "pince" : "force", ouv: o, traits: ["taches"], poil: LINA.poil, iris: LINA.iris } as Parameters<typeof texCrane>[0];
  pq(L, [0, 0, 0], [0.98, 0.98], texCrane(v), { M: tr(face(vers(c, cam.pos, 0.655), cam), [0.02 * Math.sin(T * 7), 0, 0], [0, 0, 0.05 * Math.sin(T * 5)]), alpha: true, brut: 1.02 });
}
/** La mouche se pose, perd l'adhérence, patine en rond et glisse jusqu'à l'oreille. */
function laMouche(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), a = de(d, T, "dede"); if (!a || T < e.mouche - 0.2) return; const sq = a.sq as SqP, u = borne((T - e.mouche) / (e.tombe - e.mouche));
  const ou = (w: number): V3 => { const r = 0.06 + 0.16 * w, an = -1.1 + 9.4 * w ** 1.2, g = k01(w, 0.6, 1); return vers(surCrane(sq, -0.3 + 0.55 * w + 0.85 * g * g + r * Math.sin(an) * 1.3, 1.12 - 0.72 * g ** 1.6 + 0.5 * r * Math.cos(an), 0.012), cam.pos, 0.2); };
  for (let i = 0; i < 26; i++) { const w = u - 0.012 * i; if (w > 0 && u < 1) sp(L, ou(w), [0.026, 0.026, 0.026], "#FFFFFF", "lum", undefined, null, 0.95 * (1 - i / 26)); }
  const q = ou(u), v = T - e.tombe, p: V3 = v > 0 ? [q[0] + 0.5 * v, q[1] + 0.35 * v - 5 * v * v, q[2] + 0.2 * v] : q; mouche(L, tr(face(p, cam), [0, 0, 0], [0.7, T * 16 * Math.sin(PI * Math.min(1, u * 1.1)) * 0.5, 0.35 * Math.sin(T * 31)], 1.75), T);
}
/** Deux jets de larmes : arcs d'eau qui partent des yeux. */
function jets(L: ListeO, d: Donnees, T: number, t0: number, cam: Cam): void {
  const a = de(d, T, "dede"); if (!a || T < t0) return; const M = a.sq.tete, k = k01(T, t0, t0 + 0.15);
  for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const u = ((i / 46 + T * 1.9) % 1) * 0.62; if (T - t0 < u * 0.8) continue; const g = i * 1.7 + s, o = pt(M, [s * 0.16, 0.44, 0.42]), q: V3 = [o[0] + s * (1.55 + 0.25 * (alea(g) - 0.5)) * u, o[1] + (1.5 + 0.3 * alea(g * 3)) * u - 4.6 * u * u, o[2] + (1.0 + 0.2 * alea(g * 5)) * u]; if (Math.hypot(q[0] - cam.pos[0], q[1] - cam.pos[1], q[2] - cam.pos[2]) < 0.7) continue; const r = (0.075 + 0.05 * u) * k; sp(L, q, [r, r * 1.3, r], i % 4 ? "#6CC8F8" : "#E4F8FF", "lisse"); }
}

export const DEF: DefMonde<Donnees> = {
  lieu: lieuDe, fixe: (ou) => decor(ou), acteurs, mobile,
  effets: (d, T, cam, ou) => {
    const L = liste(), e = E(d), p = H.seg(d, T);
    if (ou === "rue") { effetsRue(L, d, T, cam); return L; }
    if (ou === "palier") {
      if (p === "s6p1") { const M = papierM(T); bx(L, [0, 0, -0.006], [0.66, 0.84, 0.012], "#FFFDF2", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.002], [0.65, 0.83], texLoyer(), { M }); }
      poussiere(L, T, { c: [0, 2.4, 1.6], s: [5, 3.4, 4] }, 18, "#FFE8B0", 0.8); return L;
    }
    // la machine : toujours là, sauf dans la vague où elle roule avec le comptoir
    const tremble = p === "s2p1" ? 0.5 * fen(T, e.faux, e.faux + 0.1, e.faux + 1.2, e.faux + 1.7) : p === "s2p3" ? 0.4 * fen(T, e.vrai, e.vrai + 0.05, e.vrai + 0.3, e.vrai + 0.5) : p === "s8p1" && T < e.boum - 0.2 ? 1.7 * k01(T, e.tremble, e.boum - 0.25) ** 1.5 : 0;
    const v: 0 | 1 | 2 = p === "s2p1" ? (T > e.faux ? 2 : 0) : p === "s2p2" ? (T < e.c("s2p2") + 1.2 ? 2 : 0) : p === "s2p3" ? (T > e.vrai ? 1 : 0) : p === "s3p3" ? 2 : p === "s4p1" || p === "s4p2" || p === "s4p3" ? 1 : p === "s7p5" ? (T > e.larme + 0.45 ? 1 : 0) : p === "s8p1" ? (T > e.boum || (T > e.tremble && T < e.boum - 0.2 && Math.sin(T * (18 + 22 * k01(T, e.tremble, e.boum))) > -0.1) ? 1 : 0) : 0;
    const n = p < "s2p3" && p[0] === "s" && !p.startsWith("s1") ? "000 214" : p === "s4p1" || p === "s4p2" || p === "s4p3" ? String(214 + Math.floor(785 * k01(T, e.c("s4p1") + 1.4, e.c("s4p2") + 0.6))).padStart(6, "0").replace(/^(...)/, "$1 ") : p === "s8p1" ? `${100 + Math.floor((T * 6131) % 899)} ${100 + Math.floor((T * 9377) % 899)}` : "000 215";
    if (ou === "boutique") machine(L, tr(null, MACHINE), { v, T, n, tremble, sans: p === "s3p3" });
    if (ou === "boutique" && v === 2) halo(L, [MACHINE[0] + 0.3, H_C + 1.4, 0.05], cam, 0.75, 0.35 + 0.3 * Math.sin(T * 18));
    if (ou === "boutique" && v === 1) halo(L, [MACHINE[0] - 0.3, H_C + 1.4, 0.05], cam, 0.75, 0.55);
    if (ou !== "vague" && p !== "s1p2") poussiere(L, T, { c: [0.3, 2.6, cam.pos[2] < 0 ? 4.4 : 0.2], s: [7, 3.4, cam.pos[2] < 0 ? 5 : 4] }, 26, "#FFEBC0", 0.85);
    if (ou === "boutique" && p !== "s4p3") for (const s of [0, 1.7]) vapeur(L, [-3.4 + 0.3 * s, 2.0, -3.1], T + s, cam.pos, { n: 3, h: 0.8, r: 0.3, force: 0.16 });
    if (p === "s1p1" || p === "s1p2") reflet(L, d, T, cam);
    if (p === "s1p2") laMouche(L, d, T, cam);
    if (p === "s2p3") {
      // le compliment : un petit cœur part de la poitrine du client vers le pavillon ; puis la baguette arrive en vol
      const u = borne((T - e.paye) / (e.vrai - e.paye)); if (T > e.paye && u < 1) { const q: V3 = [mel(0.36, 0.44, u), mel(1.72, 1.92, u) + 0.12 * Math.sin(PI * u), mel(0.9, 0.52, u)]; compliment(L, tr(face(q, cam), [0, 0, 0], [0, 0, 0.2 * Math.sin(T * 9)]), 0.13 * (1 - 0.35 * u), 1.4); }
      if (T > e.vrai) eclats(L, T, e.vrai, [MACHINE[0] - 0.3, H_C + 1.45, 0], { n: 16, v: 1.7, c: ["#6AFF8A", "#FFFFFF", "#B8FFC8"], k: "lum", e: 0.05, sol: H_C, plat: false });
      const w = borne((T - e.donne + 0.42) / 0.42); if (T < e.donne && w > 0) baguette(L, tr(null, [mel(-2.4, 0.36, w), mel(1.4, 1.82, w) + 0.08 * Math.sin(PI * w), mel(-0.6, 0.82, w)], [0, PI / 2 + 0.4 * (1 - w), 0.1 + 9 * (1 - w)]), 3);
    }
    if (p === "s2p4" && T > e.mite) { const u = T - e.mite; mite(L, [0.02 - 0.42 * Math.min(1, u * 3.4) + 0.05 * Math.sin(u * 11), 1.42 + 0.95 * u, 0.86], T, 0.8); }
    if (p === "s3p2" && T > e.degonde) { eclats(L, T, e.degonde, [2.75, 3.1, 7.75], { n: 12, v: 1.6, c: ["#C8A040", "#A83A4A"], k: "metal", e: 0.08 }); for (const s of [0, 1]) vapeur(L, [3.4 + 0.5 * s, 0.1, 7.6], (T - e.degonde) * 1.2, cam.pos, { n: 3, h: 0.7, r: 0.6, force: 0.3 * Math.exp(-(T - e.degonde) / 0.5) }); }
    if (p === "s3p3") { const q = pieceA(d, T); if (T > e.piece - 0.04) piece(L, tr(null, q.p, [0, 0, q.tour], 1), 0.08); }
    if (p === "s4p2") jets(L, d, T, e.pleure, cam); if (p === "s4p3") jets(L, d, T, e.c("s4p3") - 1, cam);
    if (p === "s4p1") for (let i = 0; i < 34; i++) { const g = i * 2.3, u = (alea(g) + T * 0.34) % 1, q: V3 = [mel(-1.6, 3.4, alea(g * 3)), 4.4 * (1 - u), 1.2 + 4.6 * alea(g * 5)]; if (Math.hypot(q[0] - cam.pos[0], q[1] - cam.pos[1], q[2] - cam.pos[2]) > 1.2) bx(L, q, [0.13, 0.014, 0.1], i % 3 ? "#FF8AB8" : "#FFD24A", "tissu", [T * 2 + g, g, Math.sin(T * 3 + g)], null, undefined, false); }
    if (p === "s4p3" && T > e.lunettes + 0.2) { const a = de(d, T, "rose"); if (a) { const q = pt(a.sq.tete, [0.24, 0.56, 0.5]), k = fen(T, e.lunettes + 0.2, e.lunettes + 0.3, e.lunettes + 0.42, e.lunettes + 0.62), M = face(q, cam); for (const r of [0, PI / 2]) bx(L, [0, 0, 0.02], [0.5 * k + 0.001, 0.035 * k + 0.001, 0.01], "#FFFFFF", "lum", [0, 0, r + 0.4], M, 2.2, false); } }
    if (p === "s7p1") { const k = k01(T, e.pose - 0.3, e.pose), a = de(d, T, "lina"); if (a) { const m = pt(a.sq.coudeD, [0, -0.5, 0]), q: V3 = k > 0.98 ? [0.26, H_C, 0.2] : [m[0], m[1] - 0.34, m[2] - 0.05]; porteCompliments(L, tr(null, q, [0, 0.2, 0]), 0); } }
    if (p.startsWith("s7") && p !== "s7p1") porteCompliments(L, tr(null, [0.62, H_C, 0.22], [0, 0.2, 0]), 0);
    if (p === "s7p5" && T > e.larme) { // une larme, une seule
      const a = de(d, T, "dede"); if (a) { const u = T - e.larme, k = lisse(borne(u / 0.35)), y = 0.37 - 0.3 * lisse(borne((u - 0.3) / 0.85)); sp(L, [0.2 + 0.02 * k, y, 0.425], [0.06 * k, (0.075 + 0.02 * fen(u, 0.3, 0.5, 0.9, 1.1)) * k, 0.05 * k], "#8AD4FA", "lisse", undefined, a.sq.tete); sp(L, [0.21, y + 0.012, 0.452], [0.018 * k, 0.022 * k, 0.012], "#FFFFFF", "lum", undefined, a.sq.tete, 1.2); for (let i = 0; i < 6; i++) { const yy = 0.37 - i * 0.05; if (yy > y + 0.04) sp(L, [0.215, yy, 0.412], [0.03, 0.05, 0.012], "#BCE6FA", "lisse", undefined, a.sq.tete); } }
    }
    if (p === "s8p1") {
      const a = de(d, T, "dede"); if (a && T < e.vague) sp(L, [0.22, 0.1, 0.42], [0.05, 0.07, 0.04], "#8AD4FA", "lisse", undefined, a.sq.tete);
      if (T < e.boum) for (let i = 0; T < e.boum - 0.2 && i < 12; i++) { const k = k01(T, e.tremble, e.boum), u = (T * 3 + i / 12) % 1, an = i * 2.4; if (k > 0.2) bx(L, [MACHINE[0] + (0.6 + 0.4 * u) * Math.cos(an), H_C + 0.9 + (0.6 + 0.4 * u) * Math.sin(an), 0.1], [0.18 * k * (1 - u) + 0.01, 0.035 * (1 - u) + 0.004, 0.03], "#8AFFA0", "lum", [0, 0, an], null, 1.5, false); }
      else { for (const [g, n0, vv] of [[0, 60, 6.5], [200, 50, 4]]) eclats(L, T, e.boum, [MACHINE[0], H_C + 1.05, 0.1], { n: n0, v: vv, g, c: ["#4AFF7A", "#FFFFFF", "#A8FFBC", "#FFE46A"], k: "lum", e: 0.09, sol: -2, plat: false }); halo(L, [MACHINE[0], H_C + 1.05, 0.3], cam, 1.5, 0.45 * Math.exp(-(T - e.boum) / 0.09)); }
    }
    if (ou === "vague") { const M = planche(d, T); comptoir(L, M); machine(L, tr(M, [MACHINE[0] - 0.6 + 0.25, H_C, 0]), { v: 1, T, n: "999 999", tremble: 1.2 }); vague(L, d, T, cam.pos, acteurs(d, T).map((a) => pt(a.sq.tete, [0, 0.45, 0]))); if (p === "s9p1") { const r = radeau(d, T); cartonKevin(L, tr(null, r.p, [0, r.ry, r.rz]), true); } }
    if (ou === "pleine") {
      machine(L, tr(null, [MACHINE[0] + 0.35, 1.42, 0.05], [0.12, -0.25, -0.24]), { v: 1, T, n: "999 999" });
      // les derniers pains qui glissent et retombent
      const t0 = e.finVague; for (let i = 0; i < 24; i++) { const g = i * 5.1, u = T - t0 - 1.6 * alea(g), x = -2.6 + 5.2 * alea(g * 3), z = -2.4 + 1.6 * alea(g * 5), y1 = hautTas(x, z); if (u < 0 || Math.abs(x - D9[0]) < 0.75) continue; const y = Math.max(y1 + 0.02, 5 - 7 * u * u), po = y <= y1 + 0.03; pain(L, tr(null, [x, y, z], po ? [0.2, g, 0.1] : [g + u * 6, g, u * 4]), i); }
      if (p === "s9p2" || p === "s9p3") { const a = de(d, T, "dede"); if (a) for (const [q, r, g] of [[[-0.2, 1.52, 0.08], [0.1, 1.2, 0.12], 2]] as Array<[V3, V3, number]>) baguette(L, tr(a.sq.tete, q, r, 0.95), g); }
      if (p === "s10p1") { const k = k01(T, e.serre, e.serre + 0.35), b = 1 + 0.12 * Math.sin(T * 7), M = face(COEUR, cam); compliment(L, tr(M, [0, 0.02, 0], [0, 0, 0.06 * Math.sin(T * 3)]), 0.19 * k * b, 0.62, "#F21E50"); sp(L, pt(M, [-0.1 * k * b, 0.125 * k * b, 0.085]), [0.085 * k, 0.055 * k, 0.03], "#FFD0DC", "lum", [0, 0, 0.6], null, 0.9); halo(L, vers(COEUR, cam.pos, -0.3), cam, 0.55 * k * b, 0.22 * k); for (let i = 0; i < 26; i++) { const u = (alea(i) + T * 0.55) % 1, s = i % 2 ? 1 : -1; sp(L, [COEUR[0] + s * (0.12 + 0.42 * Math.min(1, u * 3) + 0.14 * alea(i * 3) + 0.03 * Math.sin(T * 5 + i)), COEUR[1] + 0.02 + 0.95 * u, COEUR[2] + 0.05 + 0.2 * alea(i * 7)], new Array(3).fill(0.004 + 0.026 * Math.sin(PI * u) * k) as V3, "#FFE07A", "lum", undefined, null, 1.5); } }
    }
    return L;
  },
  lumiere, accroche: ["BEAUX CHEVEUX ?"], jaune: [0], yAccroche: 0.13,
};

function effetsRue(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T);
  if (p === "s4p4") {
    const m = limoA(d, T); limousine(L, tr(null, m.p), T, m.s / 0.28);
    for (let i = 0; i < 26; i++) { const g = i * 3.3, u = (alea(g) + T * 0.8) % 1, q: V3 = [m.p[0] + (alea(g * 3) - 0.5) * 1.6, 1.3 + 1.1 * alea(g * 5), m.p[2] + LIMO.l * (alea(g * 7) - 0.5)]; bx(L, q, new Array(3).fill(0.005 + 0.05 * Math.sin(PI * u)) as V3, "#FFF6C0", "lum", [T * 3, g, 0], null, 1.6, false); }
  }
  if (p === "s5p1") pigeonNote(L, T, [POTELET[0], Y_TR + 1.25, POTELET[2]], 0.75, k01(T, e.colle1 - 0.02, e.colle1 + 0.02));
  if (p === "s5p2") { pigeonNote(L, T, [-1.95, Y_TR, 1.9], 0.4, 1); for (let i = 0; i < 3; i++) { const u = (T * 0.55 + i / 3) % 1, k = k01(T, e.dort, e.dort + 0.3), o = dansCarton(0.35 + 0.3 * u, 2.0 + 0.9 * u, 1.0); vapeur(L, o, T + i, cam.pos, { n: 1, h: 0.1, r: 0.2 * u + 0.1, force: 0.35 * k * Math.sin(PI * u) }); } }
  if (p === "s5p3" && T >= e.colle2 + 0.24) note(L, tr(null, dansCarton(-0.74, 1.72, 0.95), [0, RY_C, 0.06]), "2/10", 0.85);
}
export { gouttes, ZMUR, ZVITRE };
