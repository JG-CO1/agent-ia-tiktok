/** « Sapin » — définition du monde : lieux, gens, objets mobiles, effets (court-circuit, cadeaux, eau, ÉTERNUEMENT au ralenti, éphéméride, boule qui tombe), lumière. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { eclats, gouttes, poussiere, vapeur } from "../atelier/decors";
import { bx, liste, pq, repereEcran, sp, tube, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { CHAT6, acteurs, cadeauChat, cadeaux, chapeauM, chat4 } from "./acteurs";
import { E, H, K, K11, Y_TROTTOIR, lieuDe, tBoum, type Donnees } from "./histoire";
import { BUCHE, CAL, HORLOGE, LUSTRE, PLAFOND, aiguilles, decor, feux, lumiere, mobile } from "./lieux";
import { ARGENT, BLEU, OR, ROSE, ROUGE, VIOLET, boule, boules, cadeau, chapeau, chat, etoile, vole, type SqP } from "./objets";
import { KENZA, MAMIE, PAPA, TATA, TONTON, YANIS } from "./styles";
import { texAtchoum, texJour, texReflet, texTicket } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const PAL = [ROUGE, OR, BLEU, ROSE, ARGENT, VIOLET];
const de = (d: Donnees, T: number, id: string) => acteurs(d, T).find((a) => a.id === id);
/** plaque tournée vers la caméra */
const face = (p: V3, cam: Cam): M4 => { const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2]; return tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], 1, "YXZ"); };
/** éclairs du court-circuit : zigzags autour du corps */
function eclairs(L: ListeO, T: number, k: number): void {
  const n0 = Math.floor(T * 15);
  for (let i = 0; i < 9; i++) { const g = n0 * 7 + i * 3.3, a = alea(g) * 2 * PI, y0 = 0.9 + 2.1 * alea(g * 3); let q: V3 = [Math.sin(a) * 0.7, y0, K[2] + Math.cos(a) * 0.6]; for (let s = 1; s <= 4; s++) { const r: V3 = [q[0] + 0.26 * Math.sin(a) + 0.34 * (alea(g + s) - 0.5), q[1] + 0.34 * (alea(g * 2 + s) - 0.42), q[2] + 0.24 * Math.cos(a) + 0.3 * (alea(g * 3 + s) - 0.5)]; tube(L, q, r, 0.035 * k * (1.2 - s * 0.2), s % 2 ? "#FFFFFF" : "#8AE0FF", undefined, 2.6); q = r; } }
}
/** Tous les visages reflétés dans les boules qui passent près de l'objectif. */
const REFLETS = [
  { s: { peau: MAMIE.peau, yeux: "grand", sourcils: "haut", bouche: "o", ouv: 2, traits: ["lunettes", "rides"], poil: MAMIE.poil, iris: MAMIE.iris }, c: ROUGE, de: [-0.5, 2.0, 0.1], v: [-2.5, 0.15, 9.2], r: 0.4 },
  { s: { peau: YANIS.peau, yeux: "grand", sourcils: "haut", bouche: "rire", ouv: 2, traits: ["taches"], poil: YANIS.poil, iris: YANIS.iris }, c: BLEU, de: [0.5, 1.7, 0.1], v: [2.7, -1.5, 9.8], r: 0.38 },
  { s: { peau: TONTON.peau, yeux: "grand", sourcils: "inquiet", bouche: "o", ouv: 2, traits: ["moustache"], poil: TONTON.poil, iris: TONTON.iris }, c: OR, de: [0.45, 2.5, 0.1], v: [2.6, 3.4, 8.4], r: 0.36 },
  { s: { peau: TATA.peau, yeux: "ferme", sourcils: "haut", bouche: "rire", ouv: 2, traits: ["cils"], poil: TATA.poil }, c: ROSE, de: [-0.5, 2.7, 0.1], v: [-3.0, 4.3, 7.8], r: 0.34 },
  { s: { peau: PAPA.peau, yeux: "grand", sourcils: "haut", bouche: "force", ouv: 0, traits: ["barbe"], poil: PAPA.poil }, c: VIOLET, de: [-0.35, 1.3, 0.1], v: [-2.6, -3.0, 8.8], r: 0.33 },
] as const;
function boum(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), s = tBoum(d, T), kz = de(d, e.boum - 0.02, "kenza"); if (!kz || T < e.boum) return;
  const sq = kz.sq as SqP, B = boules(sq, e.boum - 0.02, 0.25);
  B.forEach((q, i) => boule(L, vole(q.p, i, s, { v: 9.5 }), q.r * 1.12, q.c));
  for (let i = 0; i < 58; i++) { const g = 60 + i * 1.7, a = alea(g) * 2 * PI, y = 1.0 + 1.8 * alea(g * 3), p: V3 = [Math.sin(a) * 0.55, y, K[2] + Math.cos(a) * 0.5]; boule(L, vole(p, g, s, { v: 11 }), 0.055 + 0.07 * alea(g * 5), PAL[i % 6]); }
  // aiguilles et morceaux de guirlande : une étoile de fils derrière chaque boule
  for (let i = 0; i < 170; i++) { const g = 400 + i * 1.3, a = alea(g) * 2 * PI, p: V3 = [Math.sin(a) * 0.5, 0.95 + 1.9 * alea(g * 3), K[2] + Math.cos(a) * 0.45], q = vole(p, g, s, { v: 7.5 }); bx(L, q, [0.045, 0.045, 0.24 + 0.12 * alea(g)], i % 3 ? "#1F8A46" : "#5AD07A", "herbe", [g + s * 9, g * 2 + s * 7, 0], null, undefined, false); }
  for (let i = 0; i < 46; i++) { const g = 800 + i * 2.1, a = (i / 46) * 2 * PI, l = 0.9 + 1.4 * alea(g), r = 0.6 + 7.5 * s * (0.6 + 0.5 * alea(g * 3)), f = 1 - k01(T, e.boum + 0.18, e.boum + 0.62); if (f < 0.03) break; const M = tr(null, [Math.cos(a) * r, 2.2 + Math.sin(a) * r, 0.2], [0, 0, a]); bx(L, [0, 0, 0], [l, 0.035 * f, 0.035 * f], i % 2 ? "#FFF2B0" : "#FFFFFF", "lum", undefined, M, 2.2 * f, false); }
  // l'étoile file se planter au plafond
  { const k = lisse(borne((T - e.boum) / 0.42)), q: V3 = [mel(0, 0.5, k), mel(4.35, PLAFOND - 0.3, k) - 0.2 * Math.sin(PI * k), mel(-0.5, 0.75, k)]; etoile(L, tr(null, q, [0.5 * k, 0.35 * k + 9 * (1 - k), 2.75 * k]), 0.5, { lum: 1.2 }); }
  // le chat plane, digne, jusqu'au lustre
  { const k = borne((T - e.boum - 0.04) / (e.finBoum - e.boum - 0.04)), q: V3 = [mel(0.1, LUSTRE[0], k), mel(3.1, LUSTRE[1] + 0.3, k) + 1.0 * 4 * k * (1 - k) * 0.7, mel(-0.5, LUSTRE[2], k) + 1.7 * Math.sin(PI * k)]; chat(L, tr(null, q, [0, 1.05, 0.12 * Math.sin(T * 5)], 0.86, "YXZ"), { pose: "vol", oeil: 0, bouche: 0.5, q: T * 7, tete: [-0.5, 0, 0] }); }
  if (T < e.coupeFamille) REFLETS.forEach((q, i) => { const p: V3 = [q.de[0] + q.v[0] * s * 0.72, q.de[1] + q.v[1] * s * 0.6, q.de[2] + q.v[2] * s]; pq(L, [0, 0, 0], [2 * q.r, 2 * q.r], texReflet(q.s as unknown as Parameters<typeof texReflet>[0], q.c), { M: tr(face(p, cam), [0, 0, 0], [0, 0, 0.25 * Math.sin(i * 2 + s * 5)]), alpha: true, brut: 1.05 }); });
  else if (T < e.buche) { const u = (T - e.coupeFamille) / (e.buche - e.coupeFamille); [[-0.75, 2.75, 0.62, 0.5, -0.1, 0.2, 0.24], [0.62, 1.5, 0.9, -0.42, 0.35, 0.28, 0.2]].forEach(([x, y, z, vx, vy, vz, r], i) => { const p: V3 = [x + vx * u, y + vy * u, z + vz * u]; pq(L, [0, 0, 0], [2 * r, 2 * r], texReflet({ peau: KENZA.peau, yeux: "ferme", sourcils: "colere", bouche: "rire", ouv: 2, poil: KENZA.poil } as Parameters<typeof texReflet>[0], i ? ROSE : ROUGE), { M: face(p, cam), alpha: true, brut: 1.05 }); }); }
  // celle de tonton
  if (T < e.nez) { const t = de(d, T, "tonton"); if (t) { const b = pt(t.sq.tete, [0, 0.33, 0.57]), k = borne((T - e.boum) / (e.nez - e.boum)); boule(L, [mel(0.5, b[0], k), mel(2.4, b[1], k) + 0.5 * Math.sin(PI * k), mel(0, b[2], k)], 0.17, ROUGE); } }
  const u = T - e.boum; if (u < 0.6) { const k = u < 0.09 ? 1.18 * lisse(u / 0.09) : 1 + 0.18 * Math.exp(-(u - 0.09) / 0.06), f = 1 - k01(T, e.boum + 0.44, e.boum + 0.6); L.p.push({ m: repereEcran(cam, 2, 0.5, 0.155, 0.9 * k * f + 0.001, 1024 / 420), tex: texAtchoum(), brut: 1, alpha: true, dessus: true }); }
}
/** La boule rouge plonge dans la bûche. */
function plongeon(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), t0 = e.buche + 0.1, k = borne((T - e.buche + 0.05) / 0.15), y = BUCHE[1] + mel(1.7, 0.42, k * k); boule(L, [BUCHE[0], y, BUCHE[2]], 0.17, ROUGE);
  if (T >= t0) { eclats(L, T, t0, [BUCHE[0], BUCHE[1] + 0.38, BUCHE[2]], { n: 30, v: 3.4, c: ["#6A3A20", "#FFFFFF", "#8A5230"], k: "mat", e: 0.11, sol: BUCHE[1] + 0.03, g: 9 }); gouttes(L, T, t0, [BUCHE[0], BUCHE[1] + 0.4, BUCHE[2]], { n: 18, v: 3.2, c: "#FFF6E4", e: 0.07, sol: BUCHE[1] }); }
}
function ephemeride(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), J: Array<[string, string, boolean]> = [["25", "DÉC", true], ["26", "DÉC", false], ["27", "DÉC", false], ["28", "DÉC", false], ["29", "DÉC", false], ["30", "DÉC", false], ["31", "DÉC", false], ["1", "JANVIER", true], ["2", "JANVIER", false], ["3", "JANVIER", false], ["4", "JANVIER", false], ["5", "JANVIER", false], ["6", "JANVIER", true]];
  const du = 0.075, n = H.seg(d, T) === "s10p2" ? borne((T - e.feuilles) / du, 0, 12) : 0, i = Math.floor(n);
  bx(L, [CAL[0], CAL[1], CAL[2] - 0.02], [0.72, 0.94, 0.06], "#8A4A22", "bois", undefined, null, undefined, false);
  pq(L, [CAL[0], CAL[1] - 0.02, CAL[2] + 0.015], [0.64, 0.8], texJour(...J[i]), {});
  for (let k = Math.max(0, i - 6); k < i; k++) { const u = T - e.feuilles - (k + 0.9) * du; if (u < 0) continue; const s = k % 2 ? 1 : -1, M = tr(null, [CAL[0] + s * 1.5 * u, CAL[1] + 1.3 * u - 2.6 * u * u + 0.1, CAL[2] + 0.1 + 1.9 * u], [-2.2 * u - 0.4, s * 2.5 * u, s * 3 * u]); bx(L, [0, 0, -0.004], [0.64, 0.8, 0.004], "#FFFDF4", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.002], [0.64, 0.8], texJour(...J[k]), { M }); }
}

export const DEF: DefMonde<Donnees> = {
  lieu: lieuDe, fixe: (ou) => decor(ou), acteurs, mobile,
  effets: (d, T, cam, ou) => {
    const L = liste(), e = E(d), p = H.seg(d, T);
    if (ou === "rue") { effetsRue(L, d, T, cam); return L; }
    // ce qui vit toujours dans le salon : feu, bougies, horloge, neige derrière la vitre
    feux(L, T, cam.pos);
    if (p.startsWith("s8")) { const s = T - e.c("s8p1") + 47; aiguilles(L, T, 11 + 59 / 60, 59 + Math.min(1, s / 60) * 0.9, s); } else if (p.startsWith("s9")) aiguilles(L, T, 0.02, 0.6, T % 60); else if (p.startsWith("s10")) aiguilles(L, T, 2.4, 24, T % 60); else aiguilles(L, T, ou === "salonJour" ? 3.2 : 8 + Number(p[1]) * 0.45, (Number(p[1]) * 27) % 60, T % 60);
    for (let i = 0; i < 24; i++) { const u = (alea(i * 3) + T * (0.13 + 0.07 * alea(i))) % 1; sp(L, [3.25 + 1.9 * (alea(i * 5) - 0.5) + 0.05 * Math.sin(T * 2 + i), 3.85 - 1.9 * u, -4.37], [0.05, 0.05, 0.02], "#FFFFFF", "sans"); }
    if (ou !== "salonJour") poussiere(L, T, { c: [0, 3.0, -2.2], s: [8, 3.4, 2.6] }, 20, "#FFE2A0", 0.8);
    if (ou === "salonJour") { chapeau(L, chapeauM(d, T), T, { plein: p === "s2p1" ? 0.75 : 1, fou: p === "s2p2" ? k01(T, e.triche - 0.02, e.triche + 0.2) : 0.3 }); if (p === "s2p2" && T > e.triche) for (let i = 0; i < 6; i++) { const u = T - e.triche - 0.05 * i; if (u < 0) continue; const s = i % 2 ? 1 : -1, q: V3 = [s * (0.15 + 0.62 * u * (1 + 0.3 * i % 1)), Math.max(0.95, 1.55 + 1.7 * u - 2.6 * u * u), -0.45 + 0.3 * u + 0.05 * i]; const M = tr(null, q, q[1] < 0.96 ? [-PI / 2, 0, i] : [-0.6 + 2 * u, s * u, s * 2.4 * u]); pq(L, [0, 0, 0.006], [0.4, 0.176], texTicketK(i), { M }); pq(L, [0, 0, -0.006], [0.4, 0.176], texTicketK(i), { M, r: [0, PI, 0] }); } }
    if (p === "s3p3" && T >= e.zap && T < e.zap + 0.75) { const k = 1 - k01(T, e.zap + 0.5, e.zap + 0.75); eclairs(L, T, k); eclats(L, T, e.zap, [1.18, 1.95, 1.3], { n: 16, v: 3, c: ["#FFF6B0", "#FFFFFF"], k: "lum", e: 0.05 }); }
    if (p === "s3p4") for (const s of [-1, 0, 1]) vapeur(L, [s * 0.3, 3.05, -0.62], T + s, cam.pos, { n: 5, h: 1.0, r: 0.34, force: 0.4 * (1 - 0.6 * k01(T, e.c("s3p4") + 0.8, e.c("s3p4") + 1.8)), vite: 1.4 });
    if (p.startsWith("s4")) {
      const m = chat4(d, T); if (m) chat(L, m.M, m.v);
      if (p === "s4p2" && T > e.pousse) { const u = T - e.pousse, q: V3 = [-0.45 - 1.5 * u, 3.5 + 0.7 * u - 4.5 * u * u, -0.5 + 0.7 * u]; if (q[1] > 0.3) etoile(L, tr(null, q, [u * 3, u * 4, 0.9 + u * 7]), 0.44); for (let i = 0; i < 10; i++) { const v = u - 0.03 * i; if (v > 0 && v < 0.5) sp(L, [-0.4 - 1.5 * v, 3.5 + 0.7 * v - 4.5 * v * v + 0.1, -0.5 + 0.7 * v], [0.05, 0.05, 0.05], "#FFE58A", "lum", undefined, null, 1.6 * (1 - 2 * v)); } }
      const g = p === "s4p1" ? e.saut + 0.35 : e.griffe; if (T > g) eclats(L, T, g, p === "s4p1" ? [0.45, 1.5, 0.4] : [0.2, 3.1, -0.4], { n: 22, v: 1.7, c: ["#1F8A46", "#4CC46A", "#F0953A"], k: "herbe", e: 0.07, g: 3 });
    }
    if (p.startsWith("s5")) eau(L, d, T);
    if (p.startsWith("s6")) {
      cadeaux(d).forEach((q, i) => { const u = T - q.t0; if (u < -0.32) return; const tb = -u / 0.32, y = u < 0 ? 2.6 * tb * tb + 0.0 : 0.13 * Math.exp(-u / 0.12) * Math.abs(Math.sin(u * 17)), ec = 1 - 0.1 * Math.exp(-Math.max(0, u) / 0.09) * (u > 0 ? 1 : 0); cadeau(L, tr(null, [q.p[0], q.p[1] + y, q.p[2]], [0, q.ry + (u < 0 ? tb * 0.5 * (i % 2 ? 1 : -1) : 0), 0], [1, ec, 1]), q.s, q.c, q.r, q.nom); });
      if (p === "s6p3" || p === "s6p4") { const q = cadeauChat(d, T), pr = T > e.lancer + 0.42, w = pr ? 1 : 0; if (q) cadeau(L, tr(null, q, [0, 0.1 + (T < e.lancer || pr ? 0 : (T - e.lancer) * 5), 0], 0.95), [0.62, 0.42, 0.5], "#FF8A1E", "#FFFFFF", "LE CHAT"); chat(L, tr(null, CHAT6, [0, pr ? 0.05 : 0.9, 0], 0.86), { tete: [pr ? -0.15 : 0.35, pr ? 0.22 : -0.3, 0.1], oeil: pr ? 0.1 : 0.45, q: T * (2 + 4 * w), patte: w * (0.4 + 0.4 * Math.sin(T * 11)), bouche: fen(T, e.lancer + 0.5, e.lancer + 0.6, e.lancer + 0.8, e.lancer + 0.9) }); }
    }
    if (p === "s7p2" && T > e.bondit) eclats(L, T, e.bondit, [0, 0.95, -0.4], { n: 40, v: 3.6, c: ["#3E2818", "#5E3E24", "#4A301C"], k: "beton", e: 0.12, sol: 0.05, g: 11 });
    if (p === "s8p5" && ou === "salonNuit") { if (T < e.buche) boum(L, d, T, cam); else plongeon(L, d, T); }
    if (p === "s8p5" && T > e.silence - 0.5 && T < e.boum) for (let i = 0; i < 26; i++) { const g = i * 2.7, u = (alea(g) + T * 2.2) % 1, a = alea(g * 3) * 2 * PI, r = 1.6 * (1 - u); bx(L, [Math.cos(a) * r, 2.45 + Math.sin(a) * r * 0.7, 0.1 + 0.9 * (1 - u)], [0.007, 0.007, 0.2 * (1 - u) + 0.03], "#FFFFFF", "lum", [Math.sin(a), Math.cos(a), 0], null, 0.7 * u, false); }
    if (ou === "apres") {
      ephemeride(L, d, T);
      // le chat, là-haut, sur le lustre
      chat(L, tr(null, [LUSTRE[0], LUSTRE[1] + 0.3, LUSTRE[2]], [0, -1.15, (p.startsWith("s10") ? 0.02 : 0.1) * Math.sin(T * 3.1)], 0.86), { oeil: p.startsWith("s10") ? 1 : 0.02, tete: [0.1, 0.12, 0], q: T * 3 });
      // la dernière boule roule
      const u = k01(T, e.finBoum - 0.2, e.finBoum + 3.6), x = mel(1.75, -0.9, u); boule(L, [0, 0, 0], 0.17, BLEU, tr(null, [x, 0.21, 1.0 + 0.25 * u], [0, 0.1, -(x - 1.75) / 0.17]));
      // les dernières aiguilles tombent
      for (let i = 0; i < 40; i++) { const g = i * 3.7, v = (alea(g) + (T - e.finBoum) * 0.32) % 1; if (Math.hypot((alea(g * 3) - 0.5) * 6 - cam.pos[0], 4.4 * (1 - v) - cam.pos[1], -1.5 + 6 * alea(g * 5) - cam.pos[2]) < 1.5) continue; bx(L, [(alea(g * 3) - 0.5) * 6, 4.4 * (1 - v), -1.5 + 6 * alea(g * 5)], [0.03, 0.03, 0.17], i % 4 ? "#1F8A46" : "#F2C23A", i % 4 ? "herbe" : "lisse", [T * 3 + g, g, T * 2], null, undefined, false); }
    }
    return L;
  },
  lumiere, accroche: ["SAPIN HUMAIN"], jaune: [0], yAccroche: 0.125,
};
const texTicketK = (i: number) => texTicket("KENZA", i);

/** L'arrosoir verse, puis Kenza rend tout en petit jet. */
function eau(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), kz = de(d, T, "kenza"); if (!kz) return;
  const b = pt(kz.sq.tete, [0, 0.18, 0.44]), v = fen(T, e.verse, e.verse + 0.08, e.jet - 0.32, e.jet - 0.2);
  if (v > 0.05) { for (let i = 0; i < 26; i++) { const u = (i / 26 + T * 5) % 1, g = i * 1.9; sp(L, [b[0] + 0.05 * (1 - u) + 0.07 * (alea(g) - 0.5), b[1] + 0.2 * (1 - u), b[2] + 0.1 * (1 - u) + 0.05 * (alea(g * 3) - 0.5)], [0.045, 0.1, 0.045], i % 3 ? "#7AD0FF" : "#E8FAFF", "lisse"); } gouttes(L, T, e.verse + 0.15, [b[0], b[1] - 0.05, b[2] + 0.05], { n: 14, v: 1.4, c: "#7AD0FF", e: 0.05, duree: 0.7 }); }
  const j = T - e.jet; if (j > 0 && j < 0.85) for (let i = 0; i < 70; i++) { const t0 = (i / 70) * 0.5, u = j - t0; if (u < 0 || u > 0.5) continue; const w = 4.4 * (1 - 0.25 * alea(i)), s = 0.12 * (alea(i * 3) - 0.5); sp(L, [b[0] + (0.28 + s) * w * u, b[1] + (1.4 + 0.5 * alea(i * 5)) * u - 5.5 * u * u, b[2] + w * u], [0.07 + 0.1 * u, 0.07 + 0.05 * u, 0.16], i % 3 ? "#7AD0FF" : "#E8FAFF", "lisse", [0.5 - 2 * u, 0.3, 0]); }
}
function effetsRue(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T);
  for (const id of ["kenza", "voisin"]) { const a = de(d, T, id); if (a) { const b = pt(a.sq.tete, [0, 0.0, 0.85]); vapeur(L, b, T + (id === "voisin" ? 1.3 : 0), cam.pos, { n: 3, h: 0.22, r: 0.15, force: 0.2 * (0.5 + 0.5 * Math.sin(T * 2.4 + b[2])) }); } }
  // quelques flocons gris, un sac plastique et des aiguilles que le vent pousse
  for (let i = 0; i < 70; i++) { const g = i * 2.3, u = (alea(g) + T * (0.09 + 0.05 * alea(g * 3))) % 1; sp(L, [(alea(g * 5) - 0.5) * 11 + 0.3 * Math.sin(T + g), 6 * (1 - u), 4.5 - 16 * alea(g * 7)], [0.05, 0.05, 0.05], "#FFFFFF", "sans"); }
  for (let i = 0; i < 26; i++) { const g = i * 4.1, u = (alea(g) + T * 0.16) % 1; bx(L, [mel(-2.6, 2.6, u), 0.05 + 0.18 * Math.abs(Math.sin(u * 20 + g)), 4 - 13 * alea(g * 3)], [0.03, 0.02, 0.2], "#5A7A3A", "herbe", [T * 4 + g, g, 0], null, undefined, false); }
  if (p !== "s12p1" || T < e.chute) return;
  const kz = de(d, e.chute - 0.02, "kenza"); if (!kz) return;
  const a = pt(kz.sq.tete, [0.53, 0.0, 0.05]), g = 17, h1 = Y_TROTTOIR + 0.92 + 0.13, t1 = Math.sqrt((2 * (a[1] - h1)) / g), u = T - e.chute, dir: V3 = [0.78, 0, 0.62], sol = Y_TROTTOIR + 0.13;
  let q: V3, tour = 0; const v0 = 3.2, t2 = (v0 + Math.sqrt(v0 * v0 + 2 * g * (h1 - sol))) / g;
  if (u < t1) q = [a[0], a[1] - 0.5 * g * u * u, a[2]]; else if (u < t1 + t2) { const w = u - t1; q = [a[0] + dir[0] * 1.5 * w, h1 + v0 * w - 0.5 * g * w * w, a[2] + dir[2] * 1.5 * w]; tour = w * 5; } else { const w = u - t1 - t2, x = 1.5 * t2 + 0.5 * (1 - Math.exp(-w / 0.4)); q = [a[0] + dir[0] * x, sol + 0.22 * Math.exp(-w / 0.14) * Math.abs(Math.sin(w * 12)), a[2] + dir[2] * x]; tour = x * 6; }
  boule(L, [0, 0, 0], 0.13, ROUGE, tr(null, q, [tour, 0, 0]));
}
export { HORLOGE, K11 };
