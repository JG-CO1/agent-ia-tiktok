/** « Sous-titres » — définition du monde : lieux, gens, et surtout ce qui est ÉCRIT sous chaque tête (barres, barre géante), l'écharpe qui tombe, le chat roi, les effets. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { eclats, poussiere, vapeur } from "../atelier/decors";
import { bx, liste, pq, repereEcran, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import type { ActeurM } from "../atelier/persos";
import { texHalo, texture } from "../atelier/toile";
import { PIGEONS, envol, oiseau, vie } from "../atelier/oiseaux";
import { ASSIS, avec, chat, monde, souffleC, versC, type PoseC, type VieC } from "../cravate/chat";
import { E_V, acteurs, bosse, decale, tours, voitureA } from "./acteurs";
import { E, ECH, E_CHAT, H, H_TRONE, MOMO0, S9, TRONE, barreDe, deroule, lieuDe, ouvre, scene, type Donnees } from "./histoire";
import { barre, barreGeante, bn, couronne, enseigne, m3, poussiereCourse, ressort, so, sousTitre, spirale, voiture, type Cam, type SqP } from "./objets";
import { PANNEAU_BUS, decor, lumiere, mobile } from "./lieux";

const face = (p: V3, cam: Cam): M4 => { const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2]; return tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], 1, "YXZ"); };
const halo = (L: ListeO, p: V3, cam: Cam, r: number, opac: number): void => { if (opac > 0.04) pq(L, [0, 0, 0], [2 * r, 2 * r], texHalo(), { M: face(p, cam), alpha: true, additif: true, brut: 1, opac: Math.round(opac * 20) / 20 }); };
/** Cadre du miroir : bois clair, coins ronds, un reflet, un peu de buée ; on est DANS la glace. */
const texMiroir = () => texture("st-miroir", 1080, 1920, (c) => {
  c.clearRect(0, 0, 1080, 1920); const b = 34, R = 70, r = (x: number, y: number, w: number, h: number, q: number) => { c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); };
  for (const [k, e] of [["#7A3A1E", 0], ["#E89A4A", 5], ["#C87430", 24]] as Array<[string, number]>) { c.fillStyle = k; c.beginPath(); c.rect(0, 0, 1080, 1920); r(b - e, b - e, 1080 - 2 * (b - e), 1920 - 2 * (b - e), R); c.fill("evenodd"); }
  c.save(); c.beginPath(); r(b, b, 1080 - 2 * b, 1920 - 2 * b, R); c.clip(); c.fillStyle = "rgba(255,255,255,0.10)"; for (const [x, w] of [[-150, 130], [30, 44]]) { c.beginPath(); c.moveTo(x + 420, 0); c.lineTo(x + 420 + w, 0); c.lineTo(x + w - 260, 1000); c.lineTo(x - 260, 1000); c.fill(); }
  for (const [x, y, q] of [[0, 1920, 420], [1080, 1920, 380], [1080, 0, 300]]) { const g = c.createRadialGradient(x, y, 20, x, y, q); g.addColorStop(0, "rgba(255,255,255,0.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); } c.restore();
});

// ------------------------------------------------------------------ Le chat roi
const P_CHAT: V3 = [TRONE[0], H_TRONE, TRONE[2] + 0.02], RY_CH = 0.22;
function leChat(d: Donnees, T: number): { q: PoseC; v: VieC } | null {
  const p = H.seg(d, T); if (scene(p) !== "s7" && p !== "s8p1") return null; const e = E(d), mia = fen(T, e.c("s7p2") + 0.08, e.c("s7p2") + 0.25, e.chef - 0.35, e.chef - 0.15), roi = p === "s7p2" ? k01(T, e.chef - 0.15, e.chef + 0.1) : 0;
  let q = souffleC(ASSIS, T); const rt: V3 = p === "s8p1" ? versC(P_CHAT, RY_CH, E_CHAT, q, [0.9 + 0.5 * Math.sin(2 * PI * tours(d, T)), 2.4, 0.4]) : [0.06 * Math.sin(T * 1.3), -0.1 * mia - 0.06 * roi, 0.05 * Math.sin(T * 1.1)];
  q = avec(q, { rt }); return { q, v: { paup: roi ? 0.42 : mia > 0.4 ? 0.55 : 0.3, pup: 0.4, sour: 0.4 + 0.4 * roi, bouche: mia, cravate: false, ph: T * 2.2, reg: [0, 0] } };
}
function dessineChat(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const a = leChat(d, T); if (!a) return; const w = barreDe(d, T, "chat"), k = ouvre(w, T), M = tr(null, P_CHAT, [0, RY_CH, 0], E_CHAT), Hc = tr(M, a.q.tete, [a.q.rt[1], a.q.rt[0], a.q.rt[2]], 1, "YXZ");
  chat(L, P_CHAT, RY_CH, E_CHAT, a.q, a.v, T); couronne(L, tr(Hc, [0.03, 0.3, -0.02], [0.04, 0.2, -0.1], 0.92));
  // sous le menton : repère équivalent à une tête (menton y = 0, visage à z = 0,4)
  sousTitre(L, tr(Hc, [0, -0.27, 0.0]), 1, w, k, T, cam, { avant: 0.2, vers: 0.9 });
}

// ------------------------------------------------------------------ Les barres de tout le monde
/** Acteurs sans barre à cet instant : écharpe serrée, barre géante en l'air, barre partagée, élèves du fond. */
function sansBarre(d: Donnees, T: number, a: ActeurM): boolean {
  const e = E(d), p = H.seg(d, T); if (a.id === "serre1" || a.id === "serre2") return true;
  if (a.id === "sacha") return p.startsWith("s8") || p.startsWith("s9") || p.startsWith("s10") || (p.startsWith("s11") && T < e.degonfle + 0.52);
  if (a.id === "momo") return T >= e.file; return false;
}
function barres(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), A = acteurs(d, T);
  for (const a of A) {
    if (sansBarre(d, T, a) || (a.figurant && Math.hypot(a.p[0] - cam.pos[0], a.p[2] - cam.pos[2]) < 1.8)) continue;
    const w = barreDe(d, T, a.id), p = H.seg(d, T), fin = a.id === "sacha" && T >= e.boucle ? 1 : ouvre(w, T), conduit = a.id === "passager" || a.id === "soeur";
    const o = a.id === "sacha" ? { haut: decale(d, T), avant: p === "s13p2" ? 0.2 : undefined } : a.id === "prof" && p === "s4p3" ? { vers: 0.5 } : conduit ? { avant: 1.28, haut: 0.12, vers: 0.6, cote: a.id === "passager" ? -0.12 : 0.34 } : {};
    sousTitre(L, a.sq.tete, a.ech, w ? (a.id === "passager" ? { ...w, cap: 0.2 } : w) : null, a.id === "sacha" && scene(p) === "s1" ? 1 : fin, T, cam, { ...o, g: a.id.length * 1.7 });
  }
  // une seule barre pour deux : ils se serrent la main, aucun ne sait comment l'autre s'appelle
  const u = A.find((a) => a.id === "serre1"), v = A.find((a) => a.id === "serre2");
  if (u && v) { const a = pt(u.sq.tete, [0, 0.02, 0.4]), b = pt(v.sq.tete, [0, 0.02, 0.4]), c = m3(a, b, 0.5), M = tr(null, [c[0] - 0.02, c[1] - 0.56, c[2] + 0.5], [0, 0.4 * Math.atan2(cam.pos[0] - c[0], cam.pos[2] - c[2]), 0.02 * Math.sin(T * 3)], 1, "YXZ"), [W, Hh] = barre(L, M, { l: ["J'AI OUBLIÉ", "SON PRÉNOM"], t0: -9, cap: 0.265 }, 1); for (const [q, s] of [[a, -1], [b, 1]] as Array<[V3, number]>) for (const j of [0, 0.2]) ressort(L, [[q[0] + s * j * 0.4, q[1], q[2]], pt(M, [s * (W * 0.42 - j), Hh / 2, 0])], 0.045, 4, 0.02); }
}
/** Momo est parti ; sa barre, elle, est restée à l'arrêt de bus. */
function barreDeMomo(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T); if (scene(p) !== "s6" || T < e.file) return; const w = { l: ["J'SUIS", "DÉJÀ PARTI"], t0: e.parti, cap: 0.19 }, k = ouvre(w, T), u = T - e.file, bal = 0.3 * Math.exp(-u / 0.55) * Math.sin(u * 9) + 0.035 * Math.sin(T * 2.6), c: V3 = [MOMO0[0] + 0.12, 1.72, MOMO0[2] + 0.42];
  const ry = Math.atan2(cam.pos[0] - c[0], cam.pos[2] - c[2]) * 0.8, M = tr(null, [c[0] - 0.45 * Math.sin(bal), c[1] - 0.42 + 0.05 * Math.sin(T * 3.1) - 0.08 * Math.exp(-u / 0.3) * Math.cos(u * 14), c[2]], [0, ry, bal * 0.6], 1, "YXZ"), [W, Hh] = barre(L, M, w, k, { T });
  for (const s of [-1, 1]) { const b = pt(M, [s * Math.min(0.32, W * 0.34), Hh / 2, 0]); ressort(L, [b, [b[0] + s * 0.05 + 0.12 * Math.sin(T * 7 + s), b[1] + 0.27 + 0.05 * Math.sin(T * 9 + s * 2), b[2] + 0.02]], 0.05, 4, 0.02); }
}

export const DEF: DefMonde<Donnees> = {
  lieu: lieuDe, fixe: (ou) => decor(ou), mobile, acteurs,
  sujets: (d, T) => { const a = leChat(d, T); if (!a) return []; const m = (v: V3) => monde(P_CHAT, RY_CH, E_CHAT, v), h = (x: number): V3 => [x * E_CHAT, x * E_CHAT, x * E_CHAT]; return [{ id: "chat", parle: (a.v.bouche ?? 0) > 0.3, boites: [{ c: m([a.q.tete[0], a.q.tete[1] + 0.12, a.q.tete[2]]), h: h(0.46) }, { c: m(a.q.B), h: h(0.28) }, { c: m(a.q.C), h: h(0.26) }, ...a.q.g.map((g) => ({ c: m([g[0], g[1] + 0.06, g[2]]), h: h(0.09) }))] }]; },
  effets: (d, T, cam, ou) => {
    const L = liste(), e = E(d), p = H.seg(d, T), s = scene(p); barres(L, d, T, cam);
    if (ou === "sdb") {
      for (const x of [-2.1, -1.5]) vapeur(L, [x, 1.0, -1.1], T + x * 3, cam.pos, { n: 3, h: 1.5, r: 0.42, force: 0.2 });
      if (p === "s1p1" || p === "s2p1" || s === "s13") { DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.16; L.p.push({ m: repereEcran(cam, 1.2, 0.5, 0.5, 1.0, 9 / 16), tex: texMiroir(), brut: 1, alpha: true, dessus: true }); }
      if (p === "s1p2" && T > e.remonte) eclats(L, T, e.remonte, [0, 1.62, 0.62], { n: 14, v: 1.9, c: ["#FFE21E", "#FFFFFF"], k: "lum", e: 0.045, sol: 0, plat: false });
    }
    if (ou === "salon" || ou === "classe" || ou === "boutique" || ou === "chambre") poussiere(L, T, { c: [0, 2.5, 0.6], s: [6, 3.4, 4] }, 22, "#FFEBC0", 0.85);
    // chaque vérité claque : quelques étincelles jaunes
    for (const [id, t0] of [["tata", e.tapis], ["prof", e.celle], ["vendeuse", e.envers]] as Array<[string, number]>) if (T > t0 && T < t0 + 0.7) { const a = acteurs(d, T).find((x) => x.id === id); if (a) { const q = pt(a.sq.tete, [0, -0.35, 0.75]); eclats(L, T, t0, q, { n: 12, v: 2.1, c: ["#FFE21E", "#FFFFFF"], k: "lum", e: 0.05, sol: 0, plat: false }); } }
    if (ou === "seuil") { oiseau(L, tr(null, [-1.95, 0, 0.75], [0, 0.9, 0], 0.62), PIGEONS[0], vie(T, 2, {}, 0.8)); oiseau(L, tr(null, [-2.5, 0, 0.35], [0, 0.4, 0], 0.6), PIGEONS[1], vie(T, 5, {}, 0.8)); }
    if (ou === "arret") {
      const q = PANNEAU_BUS, M = tr(null, [q[0], 3.42, q[2]], [0, -0.1, 0]); L.c.push({ m: tr(null, [q[0], 1.88, q[2] - 0.1], undefined, [0.1, 3.76, 0.1]), c: "#2E5A78", k: "metal", nom: false }); enseigne(L, M, "BUS", [1.0, 0.52], "#2E7AE8", "#FFFFFF", ["DANS", "LONGTEMPS"], 0.15, T, 2); barreDeMomo(L, d, T, cam);
      poussiereCourse(L, T, e.file + 0.02, [MOMO0[0], 0, MOMO0[2] - 0.1], [-0.25, 0, -1]); if (T > e.file) for (let i = 0; i < 9; i++) { const g = i * 2.3, u = T - e.file, x = MOMO0[0] - 0.4 + 1.6 * (alea(g) - 0.5) + 0.8 * Math.sin(u * 2 + g) * Math.exp(-u * 0.4), y = 0.1 + 1.5 * alea(g * 3) * lisse(borne(u / 0.35)) * Math.exp(-u / 1.1); bn(L, [x, y + 0.03, MOMO0[2] - 0.6 - 2.4 * alea(g * 5) * lisse(borne(u / 0.6))], [0.16, 0.012, 0.11], i % 2 ? "#FFFFFF" : "#FFD42A", "papier", [u * 5 * alea(g), g, u * 4]); }
    }
    if (ou === "chambre") { dessineChat(L, d, T, cam); if (p === "s7p2" && T > e.chef - 0.2) { const k = k01(T, e.chef - 0.2, e.chef + 0.3); halo(L, [P_CHAT[0], P_CHAT[1] + 1.35, P_CHAT[2] - 0.75], cam, 1.7, 0.4 * k); poussiere(L, T, { c: [P_CHAT[0], 2.6, 0.5], s: [2.4, 2.4, 1.6] }, 30, "#FFE07A", 1.5); } }
    if (ou === "rue") laRue(L, d, T, cam);
    return L;
  },
  lumiere, accroche: ["JE VAIS BIEN !"], jaune: [], yAccroche: 0.16,
};
function laRue(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T), s = scene(p), A = acteurs(d, T), sac = A.find((a) => a.id === "sacha"), fuite = s === "s10" || s === "s11";
  // pigeons : ils picorent… puis tout s'envole
  const PG: Array<[V3, number]> = [[[2.0, 0, -2.6], 0.4], [[-2.3, 0, -1.9], -0.6], [[1.7, 0, -3.5], 1.8], [[-1.9, 0, -4.2], 2.6], [[2.7, 0, -4.8], -1.2]];
  if (s !== "s8" && s !== "s2") PG.forEach(([q, r], i) => { const t0 = e.eff + 0.06 + 0.05 * i; if (T < t0 || s === "s9") oiseau(L, tr(null, [q[0] + 0.12 * Math.sin(T * 0.8 + i), 0, q[2]], [0, r + 0.5 * Math.sin(T * 0.6 + i), 0], 0.62), PIGEONS[i % PIGEONS.length], vie(T, i * 3, {}, 0.9)); else if (T < t0 + 2.2 && fuite) envol(L, T, t0, q, PIGEONS[i % PIGEONS.length], { cap: PI + (q[0] > 0 ? -0.9 : 0.9) + 0.2 * (i - 2), ry0: r, g: i + 3, v: 0.85 }); });
  if (s === "s2" || s === "s12") [0, 1, 2].forEach((i) => oiseau(L, tr(null, [[-3.4, 0, -5.2], [3.2, 0, -6.0], [-3.0, 0, -1.6]][i] as V3, [0, i * 1.7, 0], 0.62), PIGEONS[i], vie(T, i * 5, {}, 0.8)));
  // la sœur au volant
  if (s === "s8" || p === "s10p3" || p === "s11p1" || p === "s11p2") { const v = voitureA(d, T), f = p === "s10p3" ? k01(T, e.eff + 0.1, e.eff + 0.2) : 0; voiture(L, tr(null, v.p, [0, v.ry, 0], E_V), "#E8283A", v.s, v.pique, f); if (p === "s10p3" && T > e.eff + 0.12) for (const q of [-1, 1]) for (let i = 0; i < 8; i++) { const u = T - e.eff - 0.14 - 0.035 * i; if (u < 0) continue; const r = (0.16 + 0.4 * k01(u, 0, 0.5)) * Math.exp(-u / 0.8); so(L, [v.p[0] + q * 0.92 + 0.3 * (alea(i * 3) - 0.5), 0.14 + 0.5 * u, v.p[2] - 1.2 - 0.16 * i], [r, r * 0.8, r], "#F4F0EA", "laine"); } }
  // paillettes de soleil d'hiver autour de Lise
  if (s === "s9" || s === "s12") poussiere(L, T * 0.45, { c: [0.3, 1.9, 0.6], s: [4.2, 3.0, 3.0] }, 46, "#FFE28A", 1.35);
  if (!sac) return;
  if (p === "s10p2" || p === "s10p3" || s === "s11" || p === "s12p1" || p === "s12p2" || p === "s12p3") { const u = p === "s10p2" ? deroule(d, T) : p === "s10p3" ? deroule(d, T) : 1; if (u >= 0.02) spirale(L, S9, 1.95 * ECH.sacha, ECH.sacha, u, T); }
  if (p === "s10p3" || p === "s11p1" || p === "s11p2" || (p === "s11p3" && T < e.degonfle + 0.52)) {
    const u = (T - e.eff) / 0.24, k = p === "s11p3" ? 1 - k01(T, e.degonfle, e.degonfle + 0.52) : u < 1 ? 1.06 * lisse(borne(u)) : 1 + 0.06 * Math.exp(-(u - 1) / 0.9) * Math.cos((u - 1) * 3.2), fl = p === "s11p2" ? 1.06 * k01(T, e.corrige, e.corrige + 0.34) - 0.06 * k01(T, e.corrige + 0.3, e.corrige + 0.5) : p === "s11p3" ? 1 : 0;
    barreGeante(L, sac.sq as SqP, k, fl, T, p === "s11p3" ? 1 : 0); halo(L, [0, 6.0, -3.6], cam, 6.5, 0.3 * borne(k)); if (p === "s10p3") { eclats(L, T, e.eff + 0.02, [S9[0] + 0.3, 3.1, S9[2] - 0.4], { n: 40, v: 6, c: ["#FFE21E", "#FFFFFF", "#FFB03A"], k: "lum", e: 0.08, sol: 0, plat: false }); }
    if (p === "s11p3") for (let i = 0; i < 12; i++) { const u2 = (T - e.degonfle) * 1.6 - i * 0.05; if (u2 > 0 && u2 < 0.9) so(L, [S9[0] + 0.5 + 0.9 * u2 + 0.2 * alea(i), 2.2 + 1.6 * (1 - u2) + 0.4 * alea(i * 3), -0.4], [0.24 * (1 - u2) + 0.02, 0.2 * (1 - u2) + 0.02, 0.24 * (1 - u2) + 0.02], "#FFFFFF", "laine"); }
  }
}
void bx; void mel; void bosse;
