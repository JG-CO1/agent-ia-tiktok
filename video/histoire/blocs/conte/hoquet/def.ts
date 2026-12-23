/** « Hoquet » — définition du monde : TOUT ce qui suit l'heure du monde `m` se fige, repart, recule ou s'emballe ; Noé et la caméra vivent à l'heure réelle. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { gouttes, poussiere, vapeur } from "../atelier/decors";
import { bx, liste, pq, repereEcran, sp, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { FOND, TOUCHE, acteurs, ballon, ctx, vers, verresPlateau, type Ctx } from "./acteurs";
import { ASSIETTES, E, H, LUSTRE, M0, MARMITE, PLAFOND, SALADIER, TABLE, TON0, TONTON_S, W, modeMonde, touches, type Donnees } from "./histoire";
import { aiguilles, balance, ciels, decor, lumiere, mire } from "./lieux";
import { assiette, crete, feuille, flaque, gerbe, hauteurVague, louche, lustre, marmite, ruban, saladier, vague, volPois, m3 } from "./objets";
import { POIS, SALADE, SAUCE, SAUCE_CLAIR } from "./styles";
import { texBande, texIllimitee, texTouche } from "./toile";
import { chat } from "../sapin/objets";

type Cam = { pos: V3; look: V3; fov: number };
const CHAT = "#7D86A4";
const Y = TABLE.y;
/** Bec de la louche tenue par mamie (calculé sur son bras, donc toujours collé à la louche). */
const oublie = liste();
export function bec(c: Ctx, m: number): { p: V3; t0: number; t1: number; sol: number } | null {
  const un = m < 20;
  const b: V3 = un ? [-0.6, 2.76, -1.1] : [-0.6, 1.92, 0.72], h: V3 = un ? [-0.56, 2.5, -1.74] : [-0.98, 1.68, 0.36], pen = un ? 0.8 * k01(m, W.penche, W.verse) * (1 - k01(m, W.finVerse - 0.1, W.finVerse + 0.3)) : 0.85 * k01(m, c.e.verse2 - 0.35, c.e.verse2);
  oublie.b.length = oublie.c.length = oublie.s.length = 0;
  return { p: louche(oublie, vers(h, b), pen, 0, un ? 1 : -1), t0: un ? W.verse : c.e.verse2, t1: un ? W.finVerse : c.e.mEff + 0.1, sol: Y + 0.07 };
}
/** 64 pois : ils quittent la fourchette de tonton, montent, restent en l'air si le monde se fige, puis pleuvent sur la table. */
const POIS_V = Array.from({ length: 64 }, (_, i) => { const a = alea(i * 3), b = alea(i * 5), g = alea(i * 7); return { a: [0.42 + 0.16 * a, 2.78 + 0.1 * b, -2.0 + 0.14 * g] as V3, v: [mel(-1.7, 1.5, a), mel(1.0, 2.9, b), mel(0.2, 3.2, g)] as V3, r: 0.1 + 0.03 * alea(i * 11) }; });
function lesPois(L: ListeO, m: number, cam: Cam): void {
  if (m < W.pois || m > 20) return;
  const s = 1 - k01(m, 15, 18); if (s < 0.05) return;
  for (const q of POIS_V) { const p = volPois(q.a, q.v, m - W.pois, Y + 0.05), hors = Math.abs(p[0]) > 1.18 || p[2] < TABLE.z0; if (hors && p[1] < Y + 0.12) continue; if (Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]) < 0.75) continue; sp(L, p, [q.r * s, q.r * s, q.r * s], POIS, "lisse"); sp(L, [p[0] - q.r * 0.16, p[1] + q.r * 0.24, p[2] + q.r * 0.36], [q.r * 0.26 * s, q.r * 0.2 * s, q.r * 0.14 * s], "#D8F2A8", "lisse"); }
}
/** Le chat : sur la chaise de tonton, en plein bond, puis dans la salade… où il reste, digne, jusque sur la crête de la vague. */
const E_BOL = 0.85;
function leChat(L: ListeO, c: Ctx): void {
  const { m, e } = c, a: V3 = [TONTON_S[0] - 0.1, 0.5, TONTON_S[2]], b: V3 = [SALADIER[0], Y + 0.3, SALADIER[2]], u = (m - W.saut) / (W.salade - W.saut);
  if (u <= 0) { saladier(L, tr(null, SALADIER, undefined, E_BOL)); chat(L, tr(null, a, [0, -PI / 2 + 0.5, 0], 0.64), { tete: [0.25 * Math.sin(m * 0.9), 0.05 + 0.1 * k01(m, 8.6, 9.1), 0], q: m * 3, oeil: 0.2, regard: [-0.4, 0] }, CHAT); return; }
  if (u < 1) { saladier(L, tr(null, SALADIER, undefined, E_BOL)); const h = 4 * u * (1 - u), p: V3 = [mel(a[0], b[0], u), mel(a[1], b[1], u) + 0.6 * h, mel(a[2], b[2], u) - 0.3 * h]; chat(L, tr(null, p, [-0.55 + 1.0 * u, -0.8, 0.1], 0.6, "YXZ"), { pose: "vol", oeil: 0, bouche: 0.6, q: m * 6, tete: [0.45, -0.15, 0] }, CHAT); return; }
  // dans la salade ; pendant la vague, le saladier devient un bateau
  const v = m - e.mEff, sec = Math.exp(-(m - W.salade) / 0.16) * Math.sin((m - W.salade) * 22) * (m < 13 ? 1 : 0), zb = v > 0 && c.p === "s11p1" ? mel(3.0, SALADIER[2], k01(c.T, e.h6, e.h6 + 0.32)) : v > 0 ? Math.max(SALADIER[2], Math.min(3.05, crete(v) - 0.32)) : SALADIER[2], hv = v > 0 && c.p !== "s11p1" ? Math.max(0, hauteurVague(SALADIER[0], zb, v) - 0.12) : 0;
  const M = tr(null, [SALADIER[0], Y + hv, zb], [hv > 0.05 ? 0.14 * Math.sin(m * 9) - 0.1 : 0.05 * sec, 0.15, hv > 0.05 ? 0.16 * Math.sin(m * 7) : 0.07 * sec], E_BOL); saladier(L, M);
  const bouh = fen(m, e.bouh + 0.03, e.bouh + 0.15, e.p2 + 0.6, e.p2 + 1.2), N = tr(M, [0, 0.32 + 0.05 * sec, 0], [0, 0.05, 0], 0.74 * (1 + 0.06 * sec));
  chat(L, N, { tete: [0.3 * Math.sin(m * 0.8) * (1 - bouh), 0.03 - 0.1 * bouh, 0.04 * Math.sin(m)], q: m * 2, oeil: bouh > 0.5 || v > 0 ? 0 : 0.42, bouche: bouh * 0.5, queueBas: true }, CHAT); feuille(L, [0.03, 1.13, 0.1], [0.15, 0.3, 0.2], 0.95, SALADE, N);
}
/** Feuilles et tomates soulevées par l'atterrissage. */
function salade(L: ListeO, m: number): void {
  const u = m - W.salade; if (u < 0 || m > 13.5) return;
  for (let i = 0; i < 16; i++) { const g = i * 1.9, a = alea(g) * 2 * PI, v = 1.1 + 1.6 * alea(g * 3), p: V3 = volPois([SALADIER[0], Y + 0.4, SALADIER[2]], [Math.sin(a) * v, 2.2 + 1.9 * alea(g * 5), Math.cos(a) * v], u, Y + 0.03); if (Math.abs(p[0]) > 1.2 && p[1] < Y + 0.05) continue; if (i % 4) feuille(L, p, [u * 5 * alea(g), a, u * 4], 0.75, i % 3 ? SALADE : "#A8DC6A"); else sp(L, [p[0], p[1] + 0.05, p[2]], [0.17, 0.16, 0.17], "#E8402E", "lisse"); }
}
/** Tout ce qui est servi. */
function service(L: ListeO, c: Ctx): void {
  const { m, e, T } = c, plein = 1 - k01(m, 15, 24), mange = m < 5 ? 1 - 0.14 * k01(m, W.pique, W.pique + 0.1) : 0.86;
  ASSIETTES.forEach((p, i) => { const s = i === 0 ? borne((m - W.plouf) / 0.9) * 1.7 * plein + (m > 15 ? 0.12 : 0) : 0; assiette(L, p, { puree: plein * (i === 1 ? mange : 1), pois: Math.round(9 * plein), sauce: s, g: i * 1.7 }); });
  // saucière entre mamie et la place libre ; elle déborde
  const n = borne((m - e.verse2 - 0.3) / 2.2), S: V3 = [-0.86, Y, 0.56]; sp(L, [S[0], S[1] + 0.13, S[2]], [0.34, 0.24, 0.52], "#F2EADB", "lisse"); bx(L, [S[0], S[1] + 0.03, S[2]], [0.3, 0.05, 0.38], "#5A86C0", "lisse", undefined, null, undefined, false); sp(L, [S[0], S[1] + 0.2, S[2]], [0.28, 0.06 + 0.12 * n, 0.44], SAUCE, "lisse"); if (n > 0.5) flaque(L, [S[0], S[1] + 0.005, S[2]], 0.75 * (n - 0.5), 3);
  marmite(L, MARMITE, borne((m - e.mEff + 1.0) / 1.0), m); pq(L, [MARMITE[0], MARMITE[1] + 0.24, MARMITE[2] + 0.376], [0.56, 0.262], texIllimitee(), { alpha: true, rug: 0.5 });
  if (m > 5 && (m < 7.6 || (m > 13.4 && m < e.bon + 0.2))) louche(L, vers([MARMITE[0] - 0.58, Y + 0.6, MARMITE[2] - 0.1], [MARMITE[0] + 0.08, Y + 0.44, MARMITE[2] + 0.02]), 0, 0.1);
  void T;
}
function bruitVideo(L: ListeO, c: Ctx, cam: Cam): void {
  // rembobinage et avance rapide : bandes de parasites blanches, fines, hors du visage
  const { mode, T0 } = modeMonde(c.d, c.T); if (mode !== "arriere" && mode !== "avance") return;
  const n = Math.floor(c.T * 15), k = Math.min(1, (c.T - T0) / 0.12), fort = c.p === "s4p2" || c.p === "s4p3" ? 0.35 : 0.75;
  for (let i = 0; i < 3; i++) { const g = n * 3 + i, y = i === 0 ? 0.04 + 0.05 * alea(g) : i === 1 ? 0.86 + 0.1 * alea(g) : 0.2 + 0.7 * alea(g); L.p.push({ m: repereEcran(cam, 1.6, 0.5, y, 1.02, 512 / (i === 2 ? 30 : 64)), tex: texBande(g % 6), brut: 1, alpha: true, dessus: true, opac: Math.round(k * fort * (i === 2 ? 0.4 : 1) * 10) / 10 }); }
}
/** La touche enfoncée, en haut à gauche : elle « claque » à chaque hoquet. */
function symbole(L: ListeO, c: Ctx, cam: Cam): void {
  const { mode, T0 } = modeMonde(c.d, c.T), u = c.T - T0, k = T0 === 0 || (c.T > c.e.boucle - 1e-6) ? 1 : u < 0.07 ? mel(2.1, 0.86, lisse(u / 0.07)) : 1 - 0.14 * Math.exp(-(u - 0.07) / 0.05) * Math.cos((u - 0.07) * 40), bat = mode === "pause" ? 1 : 1 + 0.05 * Math.sin(c.T * (mode === "lecture" ? 6 : 16));
  // miniatures (champ en « ,07 ») : ni touche ni accroche incrustée, la place du titre reste libre
  const mini = Math.abs((cam.fov % 1) - 0.07) < 1e-6; DEF.yAccroche = mini ? 4 : 0.225; if (mini) return;
  const reste = mode === "lecture" ? 1 - k01(u, 1.5, 1.9) : 1; if (reste < 0.05) return;
  L.p.push({ m: repereEcran(cam, 1.5, 0.155, 0.118, 0.23 * k * bat, 1.5), tex: texTouche(mode), brut: 1, alpha: true, dessus: true, opac: Math.round(reste * 10) / 10 });
}
/** Pluie de sauce, pois surfeurs sur leur biscotte, puis éclaboussures sur l'objectif. */
function deluge(L: ListeO, c: Ctx, cam: Cam): void {
  const { m, e, p } = c, u = m - e.mEff; if (u <= -1.1) return;
  if (p === "s10p2") { // ça gonfle : la marmite et la saucière débordent
    const k = borne((u + 0.95) / 0.95), h = 0.62 * k * k; const R = 0.3 + 0.27 * k, H = 0.62 * h + 0.04, o: V3 = [MARMITE[0], Y + 0.47, MARMITE[2]];
    if (k > 0.05) {
      sp(L, [o[0], o[1] + 0.4 * h, o[2]], [2 * R, 2 * H, 2 * R], SAUCE, "lisse"); // un seul dôme qui monte comme un soufflé, bosselé de grosses bulles
      for (let i = 0; i < 26; i++) { const a = i * 2.4, f = Math.sqrt((i + 0.5) / 26), b = (alea(i * 3) + m * 0.9) % 1, t = (0.16 + 0.16 * alea(i * 5)) * (0.5 + 0.5 * Math.sin(PI * b)) * (0.6 + 0.5 * k); sp(L, [o[0] + Math.sin(a) * R * f * 0.95, o[1] + 0.4 * h + H * Math.sqrt(1 - f * f * 0.92) - 0.02, o[2] + Math.cos(a) * R * f * 0.95], [t * 1.25, t, t * 1.25], i % 4 ? SAUCE : SAUCE_CLAIR, "lisse"); }
      for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.2, l = 0.5 * k * (0.5 + 0.5 * alea(i * 7)); if (l > 0.06) sp(L, [o[0] + Math.sin(a) * 0.4, o[1] + 0.02 - l * 0.45, o[2] + Math.cos(a) * 0.4], [0.17, l, 0.12], SAUCE, "lisse", [0, a, 0]); }
    } if (k > 0.3) flaque(L, [MARMITE[0], Y + 0.005, MARMITE[2]], 0.95 * (k - 0.3) + 0.3, 5);
    return;
  }
  if (p === "s10p3") {
    vague(L, u, Y); const zc = crete(u);
    [-0.86, -0.42, 0.55, 0.95].forEach((x, i) => { const z = Math.min(3.3, zc - 0.12 - 0.16 * (i % 2)), h = Math.max(0.1, hauteurVague(x, z, u)), M = tr(null, [x + 0.08 * Math.sin(m * 6 + i), Y + h + 0.06 + 0.05 * Math.abs(Math.sin(m * 8 + i)), z], [-0.3, 0.2 * Math.sin(m * 5 + i), 0.25 * Math.sin(m * 7 + i * 2)]); bx(L, [0, 0, 0], [0.24, 0.05, 0.44], "#E8B468", "mat", undefined, M, undefined, false); bx(L, [0, 0.03, 0], [0.18, 0.02, 0.36], "#F6D698", "mat", undefined, M, undefined, false); sp(L, [0, 0.16, 0], [0.24, 0.24, 0.24], POIS, "lisse", undefined, M); sp(L, [-0.04, 0.22, 0.08], [0.06, 0.05, 0.04], "#D8F2A8", "lisse", undefined, M); for (const s of [-1, 1]) sp(L, [s * 0.14, 0.17 + 0.03 * s * Math.sin(m * 9 + i), 0], [0.12, 0.05, 0.05], POIS, "lisse", [0, 0, s * 0.4], M); });
    for (let i = 0; i < 34; i++) { const g = 40 + i * 1.7, z = Math.min(3.4, zc - 1.7 * alea(g)), x = (alea(g * 3) - 0.5) * 2.3; sp(L, [x, Y + hauteurVague(x, z, u) + 0.05 + 0.1 * Math.abs(Math.sin(m * 7 + i)), z], [0.11, 0.11, 0.11], POIS, "lisse"); }
    // pluie de sauce sur toute la salle
    const f = k01(u, 0.12, 0.45); for (let i = 0; i < 150; i++) { const g = 900 + i * 2.3, v = (alea(g) + u * (0.9 + 0.4 * alea(g * 7))) % 1, q: V3 = [(alea(g * 3) - 0.5) * 6.4, 4.7 - 4.4 * v, -5 + 9.5 * alea(g * 5)]; if (alea(g * 11) > f || Math.hypot(q[0] - cam.pos[0], q[1] - cam.pos[1], q[2] - cam.pos[2]) < 1.1) continue; const r = 0.06 + 0.07 * alea(g * 13); sp(L, q, [r, r * 1.9, r], i % 4 ? SAUCE : SAUCE_CLAIR, "lisse"); }
    // les dernières images : trois grosses gouttes s'écrasent sur l'objectif, en bas
    [[0.14, 0.86, 0.3, 0.82], [0.8, 0.92, 0.36, 0.94], [0.48, 0.97, 0.42, 1.04]].forEach(([x, y, r, t0], i) => { const k = k01(u, t0, t0 + 0.05); if (k > 0) { const M = repereEcran(cam, 0.5, x, y, r * k, 1), o = pt(M, [0, 0, 0]), R = Math.hypot(...([0, 1, 2].map((j) => M.elements[j]) as V3)); sp(L, o, [R * 0.92, R * 1.02, R * 0.14], SAUCE_CLAIR, "lisse"); sp(L, pt(M, [-0.2, 0.24, 0.07]), [R * 0.22, R * 0.14, R * 0.05], "#FFE2B8", "lisse"); // une goutte ronde, son reflet, trois éclats autour
      for (const [a, q, w] of [[0.7 + i, 0.72, 0.2], [2.3 + i, 0.66, 0.13], [1.5 + i, 0.86, 0.1]] as V3[]) sp(L, pt(M, [q * Math.cos(a), q * Math.sin(a), 0]), [R * w, R * w, R * 0.06], SAUCE_CLAIR, "lisse"); void o; } });
    return;
  }
  // après la vague : tout goutte encore
  const f = p === "s11p1" ? 1 - k01(m, e.mQ + 1.2, e.mQ + 2.4) * 0.75 : 0, k = c.T > c.e.h6 ? 1 - k01(c.T, c.e.h6, c.e.h6 + 0.3) : 1; if (k < 0.03 || p !== "s11p1") return;
  for (let i = 0; i < 46; i++) { const g = 300 + i * 2.9, v = (alea(g) + m * 0.55) % 1; if (alea(g * 11) > f) continue; const q: V3 = [(alea(g * 3) - 0.5) * 4.2, 4.4 - 4.2 * v * v, -4.5 + 4.6 * alea(g * 5)]; if (Math.hypot(q[0] - cam.pos[0], q[2] - cam.pos[2]) < 1.2) continue; sp(L, q, [0.07 * k, 0.15 * k, 0.07 * k], i % 4 ? SAUCE : SAUCE_CLAIR, "lisse"); }
  for (let i = 0; i < 9; i++) flaque(L, [(alea(i * 3) - 0.5) * 1.9, Y + 0.004 + 0.002 * i, -1.0 + 3.9 * alea(i * 7 + 2)], (0.22 + 0.24 * alea(i * 5)) * k, i * 2);
  for (let i = 0; i < 18; i++) sp(L, [(alea(i * 3 + 9) - 0.5) * 2.0, Y + 0.06, -1.0 + 3.6 * alea(i * 5 + 3)], [0.1 * k, 0.1 * k, 0.1 * k], POIS, "lisse");
}

export const DEF: DefMonde<Donnees> = {
  lieu: () => "salle", fixe: (ou) => decor(ou), acteurs,
  effets: (d, T, cam) => {
    const L = liste(), c = ctx(d, T), { m, e, p } = c;
    ciels(L, m); aiguilles(L, m); mire(L, m); lustre(L, LUSTRE, PLAFOND, m, balance(d, m));
    service(L, c); leChat(L, c); salade(L, m); if (p !== "s11p1" || m <= 13.4) lesPois(L, m, cam);
    // la sauce : le ruban suspendu, la perle que Noé fait glisser, l'éclaboussure
    const b = m < 20 ? (m > W.verse && m < 13 ? bec(c, m) : null) : m > e.verse2 && p !== "s11p1" ? bec(c, m) : null;
    if (b && !(p === "s10p3" && m > e.mEff + 0.15)) ruban(L, b.p, m, b.t0, b.t1, b.sol, { goutte: p === "s2p2" && T > e.touche ? 0.02 + 0.93 * k01(T, e.touche + 0.02, e.c("s3p1") + 0.05) : undefined });
    if (m > W.plouf && m < 13.4) { gouttes(L, m, W.plouf, [-0.42, Y + 0.12, -0.92], { n: 60, v: 4.2, dir: [0.15, 0.75, 0.1], c: SAUCE, e: 0.13, sol: Y + 0.02, duree: 0.22 }); const s = borne((m - W.plouf) / 0.9); flaque(L, [-0.36, Y + 0.004, -0.86], 0.26 * s, 1); }
    // vapeur de la marmite et du plat, poussière dans la lumière : à l'heure du monde
    for (const x of [-0.12, 0.12]) vapeur(L, [MARMITE[0] + x, Y + 0.6, MARMITE[2]], m + x * 9, cam.pos, { n: 4, h: 0.95, r: 0.3, force: 0.24 }); poussiere(L, m, { c: [0, 3.0, -1], s: [7, 3, 9] }, 26, "#FFE8C0", 0.9);
    // l'eau de tonton, le ballon des petits, les verres de l'oncle
    if (m > e.bouh + 0.02 && m < e.p2 + 1.2) gerbe(L, [TON0[0] + 0.45, 2.42, TON0[2] + 0.72], (m - e.bouh - 0.05) * (m < e.p2 ? Math.min(1, 0.36 / Math.max(0.05, e.p2 - e.bouh - 0.05)) : 1) + Math.max(0, m - e.p2) * 0.9, [-0.35, 1.05, 0.75], 0.1);
    if (!p.startsWith("s9") && !p.startsWith("s10p1")) { const q = ballon(m); sp(L, q, [0.62, 0.7, 0.62], "#FF4E6A", "lisse"); sp(L, [q[0] - 0.12, q[1] + 0.17, q[2] + 0.24], [0.13, 0.16, 0.08], "#FFC8D2", "lisse"); sp(L, [q[0], q[1] - 0.37, q[2]], [0.08, 0.07, 0.08], "#C82E4A", "mat"); for (const v of verresPlateau(m)) { const M = tr(null, v.p, v.r); L.c.push({ m: tr(M, [0, 0.14, 0], undefined, [0.17, 0.26, 0.17]), c: "#D8F0F8", k: "verre", nom: false }, { m: tr(M, [0, 0.09, 0], undefined, [0.14, 0.15, 0.14]), c: "#E8A03A", k: "lisse", nom: false }); } }
    deluge(L, c, cam); bruitVideo(L, c, cam); symbole(L, c, cam);
    // un éclat blanc très bref quand la touche s'enfonce
    void m3; void touches; void M0; void FOND; void TOUCHE;
    return L;
  },
  lumiere, accroche: ["HIC = PAUSE"], jaune: [0], yAccroche: 0.225,
};
