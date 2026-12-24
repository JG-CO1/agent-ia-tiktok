/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — ce qui vit : battants, boutons, aiguilles, miroir, lumière dorée, lettres qui tombent, plumes, lasso, appliques, cabine qui monte. PUR. */
import { fen, k01 } from "../fleurs/poses";
import { acteur, personnage, type ActeurM } from "../atelier/persos";
import { bx, cable, cy, devant, eclats, fondre, gouttes, liste, poussiere, pq, sp, tube, type ListeO } from "./outils";
import { PI, add, borne, h, lisse, mel, mv, pt, tr, vif, type M4, type V3 } from "./gestes";
import { PAPPUI, acteurs, teteDe } from "./acteurs";
import { AGES, CAB, E, H, MIR, echAge, PEFFET, PLANTE, PORTES_Z, TAB, affiche, age, alea, battants, lieuDe, plan, soir, type Donnees, type Gag, type Plan } from "./histoire";
import { APPLIQUES, CHAT, LETTRES, lettreP, reflet, TOUR } from "./lieux";
import { BLEU, CUIVRE, LAITON, N, PEAU, ROUGE, aiguille, anneau, battant, boutons, bouton, lentille, op, plume } from "./objets";
import { texGros, texHalo, texHaloChaud, texLettre, texReflet } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
/** Les deux battants, solides. */
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), l = ou.replace("!", ""); if (["cab", "lasso", "hall", "chateau", "fond"].includes(l)) { const o = battants(d, T); battant(L, -1, o); battant(L, 1, o); } return L;
}
const halo = (L: ListeO, p: V3, cam: Cam, l: number, o: number, chaud = true): void => { if (o < 0.04) return; L.p.push({ m: tr(null, p, [-Math.asin((cam.pos[1] - p[1]) / (Math.hypot(cam.pos[0] - p[0], cam.pos[1] - p[1], cam.pos[2] - p[2]) || 1)), Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [l, l, 1], "YXZ"), tex: chaud ? texHaloChaud() : texHalo(), alpha: true, additif: true, opac: op(o), brut: 1 }); };
/** Le même personnage, retourné par le miroir du fond (gauche et droite échangées). */
function image(a: ActeurM): ActeurM {
  const q = a.pose, z = 2 * CAB.z - a.p[2], b = acteur(`${a.id}-reflet`, [a.p[0], a.p[1], z], PI - a.ry, a.ech, { ...q, roulis: -(q.roulis ?? 0), tete: [-(q.tete?.[0] ?? 0), q.tete?.[1] ?? 0, -(q.tete?.[2] ?? 0)], bg: q.bd, bd: q.bg, jg: q.jd, jd: q.jg, pg: q.pd, pd: q.pg }, a.style, a.face, { ouv: a.ouv, posture: a.posture });
  b.plus = a.plus && ((L, s, T) => a.plus!(L, { ...s, brasG: s.brasD, brasD: s.brasG, coudeG: s.coudeD, coudeD: s.coudeG, jambeG: s.jambeD, jambeD: s.jambeG, genouG: s.genouD, genouD: s.genouG, piedG: s.piedD, piedD: s.piedG }, T)); return b;
}
/** Point de la lumière dorée qui fait le tour de la cabine (0..1 = un tour, départ au bouton 10). */
export function tour(k: number): V3 {
  const x = CAB.x - 0.15, z0 = CAB.z + 0.25, z1 = -0.4, l = 2 * x, p = z1 - z0, P = 2 * (l + p); let s = ((((k % 1) + 1) % 1) * P);
  if (s < l) return [x - s, 1.6, z0]; s -= l; if (s < p) return [-x, 1.6, z0 + s]; s -= p; if (s < l) return [-x + s, 1.6, z1]; return [x, 1.6, z1 - (s - l)];
}
export const TOURS = 2.2, DUREE_TOUR = 1.5;

/** Quel bouton brille ? */
function lumiereBoutons(d: Donnees, T: number, p: Plan): (n: number) => number {
  const e = E(d), un = (m: number) => (n: number) => (n === m ? 1 : 0);
  if (p === "s2p2" || p === "s2p3" || p === "s2p4" || p === "s4p1" || p === "s4p2") return un(42);
  if (p === "s4p3") return (n) => (n === 10 ? k01(T, e.appuie, e.appuie + 0.04) : n === 42 ? 1 - k01(T, e.appuie, e.appuie + 0.05) : 0);
  if (p === "s5p1") { const v = T - e.ding, a = age(d, T); return (n) => Math.max(n === 10 ? 1 : 0, fen(v, 0.02 + 0.012 * (100 - n), 0.06 + 0.012 * (100 - n), 0.2 + 0.012 * (100 - n), 0.55 + 0.012 * (100 - n)), v < 1.4 && Math.abs(n - a) < 2.2 ? 1 : 0); }
  if (p === "s3p3" || p === "s3p4" || p === "s3p5") return un(AGES[p as Gag][T - e.c(p) < 0.6 ? 0 : 1]);
  if (p === "s10p2") return (n) => (n === 42 ? k01(T, e.appuie42, e.appuie42 + 0.04) : n === 10 ? 1 - k01(T, e.appuie42, e.appuie42 + 0.04) : 0);
  if (p === "s10p3" || p.startsWith("s11")) return un(42);
  if (p === "s12p1") { const v = T - e.c(p); return (n) => k01(v, 0.05 + 0.011 * n, 0.2 + 0.011 * n) * (0.72 + 0.28 * Math.sin(T * 3 + n * 0.7)); }
  return un(10);
}
/** Niveau d'une applique du couloir : le rire les allume porte après porte. */
export function applique(d: Donnees, T: number, i: number): number {
  const e = E(d), p = plan(d, T); if (p === "s8p1") { const t0 = e.rit + 0.32 + i * 0.27; return 0.12 + 0.88 * k01(T, t0, t0 + 0.09) * (1 + 0.25 * fen(T, t0, t0 + 0.05, t0 + 0.1, t0 + 0.4)); } return soir(d, T) ? 0.9 : p === "s8p2" ? 1 : 0.75;
}
function enseigne(L: ListeO, d: Donnees, T: number, p: Plan): void {
  const e = E(d), avant = ["s1p1", "s1p2", "s2p1", "s2p2", "s2p3", "s2p4"].includes(p), tombe = p === "s3p2";
  for (let i = 0; i < 6; i++) {
    let q = lettreP(i), r: V3 = [0, 0, 0]; const f = i < 2 && !avant;
    if (f && !tombe) continue;
    if (f && tombe) { const v = T - e.lettres - i * 0.16, s = i ? 1 : -1; if (v > 0) { const tc = Math.sqrt((q[1] - 0.24) / 7), w = v - tc; q = w < 0 ? [q[0] + s * 0.25 * v, q[1] - 7 * v * v, q[2] + 0.62 * v] : [q[0] + s * 0.25 * tc + s * 0.3 * Math.min(w, 0.5), 0.06 + 0.42 * Math.abs(Math.sin(Math.min(w, 0.5) * 6.3)) * (1 - Math.min(w, 0.5) * 2), q[2] + 0.62 * tc + 0.9 * Math.min(w, 0.5)]; r = [w < 0 ? -1.2 * v : mel(-1.2 * tc, -PI / 2, k01(w, 0, 0.5)), 0, s * 2.2 * Math.min(v, tc + 0.4)]; } else if (T > e.lettres - 0.3) r = [0, 0, 0.12 * h(T, 40) * k01(T, e.lettres - 0.3, e.lettres)]; }
    const M = tr(null, q, r); bx(L, [0, 0, 0], [0.42, 0.5, 0.07], LAITON, "metal", undefined, M, undefined, N); pq(L, [0, 0, 0.041], [0.38, 0.46], texLettre(i === 2 && !avant && T > e.lettres + 0.74 ? "Â" : LETTRES[i]), { M, brut: 0.95 });
  }
  if (tombe) { const k = k01(T, e.lettres + 0.62, e.lettres + 0.74); if (k > 0 && k < 1) for (const s of [-1, 1]) bx(L, [lettreP(2)[0] + s * 0.065, 4.18 + 0.5 * (1 - k), 0.13], [0.18, 0.06, 0.05], ROUGE, "lisse", [0, 0, -s * 0.6], null, undefined, N); }
}
/** Plumes au ralenti autour d'un choc. */
function plumes(L: ListeO, T: number, t0: number, c: V3, n: number): void { const v = Math.max(0, T - t0), f = 1 - Math.exp(-v * 3.2); for (let i = 0; i < n; i++) { const a = alea(i) * 2 * PI, r = (0.75 + 1.7 * alea(i * 3)) * f, y = c[1] + (0.2 + 1.7 * alea(i * 5)) * f - 0.32 * v * v * (0.4 + alea(i * 7)); if (v <= 0 && i > 5) continue; plume(L, [c[0] + Math.cos(a) * r, Math.max(0.06, y + (v <= 0 ? 0.6 * alea(i) : 0)), c[2] + Math.sin(a) * r * 0.6 - 0.75], [0.5 * h(T, 2.6, i), 0.7 * h(T, 1.7, i * 3), i * 2.4 + 0.9 * h(T, 2.1, i * 2)], 0.8 + 0.5 * alea(i * 11)); } }

/** Image de miniature : champ en « ,07 ». */
const estMini = (cam: Cam): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
/** Le gros bouton dix de la miniature 2 ; papa est à côté, hors du champ du plan filmé (voir acteurs.ts). */
const DIX_MINI: V3 = [1.17, 1.68, -2.3];

export function effets(d: Donnees, T: number, cam: Cam, ouN: string): ListeO {
  const L = liste(), e = E(d), p = plan(d, T), ou = lieuDe(d, T), u = T - e.c(p), a = affiche(d, T); void ouN;
  if (ou === "cab" || ou === "devant" || ou === "hall" || ou === "chateau" || ou === "lasso") {
    const loin = ou === "chateau" || ["s7p1", "s7p2", "s7p3", "s7p5"].includes(p), dos = ["s8p1", "s8p2"].includes(p);
    if (!dos) {
      const o = ou === "devant" ? 1 : battants(d, T);
      if (o > 0.02) { boutons(L, lumiereBoutons(d, T, p), p === "s4p3" ? 10 : p === "s10p2" ? 42 : 0, p === "s10p2" ? k01(T, e.appuie42 - 0.05, e.appuie42) : k01(T, e.appuie - 0.04, e.appuie + 0.02)); if (p !== "s4p3" || !estMini(cam)) aiguille(L, a.aiguille, [TAB.c[0], 3.66, -4.5], 0.92); fondre(L, reflet()); if (!loin) { for (const x of acteurs(d, T)) if (x.p[2] < 0.1 && !x.id.endsWith("bebe")) personnage(L, image(x), T); } L.p.push({ m: tr(null, [(MIR.x0 + MIR.x1) / 2, (MIR.y0 + MIR.y1) / 2, CAB.z + 0.02], undefined, [MIR.x1 - MIR.x0, MIR.y1 - MIR.y0, 1]), tex: texReflet(), alpha: true, opac: loin ? 0.5 : 0.2, brut: 1 }); }
      if (ou !== "devant") { lentille(L, a.n, a.bat); aiguille(L, a.aiguille); enseigne(L, d, T, p); if (a.bat > 0.05) halo(L, [2.12, 2.42, 0.3], cam, 2.4, 0.8 * a.bat); }
    }
    if (!["s2p3", "s4p2", "s4p3"].includes(p)) poussiere(L, T, { c: [0, 2.2, -2.2], s: [4.4, 4, 4] }, 22, "#FFE0A0", 1.2);
  }
  if (ou === "fond") aiguille(L, a.aiguille);
  if (["cab", "lasso", "fond", "chateau"].includes(ou)) for (const q of APPLIQUES) {
    const k = applique(d, T, q.i), M = tr(null, q.p, undefined); cy(L, [-q.s * 0.14, 0.02, 0], [0.42, 0.4, 0.42], k > 0.4 ? "#FFE09A" : "#C8A878", k > 0.4 ? "lum" : "tissu", undefined, M, 0.75 + 0.5 * k, N); cy(L, [-q.s * 0.14, 0.24, 0], [0.24, 0.05, 0.24], LAITON, "metal", undefined, M, undefined, N); if (k > 0.4) halo(L, [q.p[0] - q.s * 0.3, q.p[1], q.p[2]], cam, 2.1 + 0.6 * k, 0.34 * k);
  }
  switch (p) {
    case "s1p1": {
      // premier plan : le montant de laiton près de la porte, le 10 allumé, énorme ; la caméra s'en éloigne
      const mini = estMini(cam), M = tr(null, mini ? [0.045, 1.25, -0.9] : [0.0, 1.2, 0.5], [0, -0.35, 0], 0.35); bx(L, [0.36, 0, -0.05], [1.5, 3.6, 0.12], "#8A4A26", "bois", undefined, M, undefined, N); bx(L, [0.0, 0, 0.02], [0.66, 3.4, 0.06], "#F2D28A", "tole", undefined, M, undefined, N);
      [12, 11, 10, 9, 8].forEach((n, i) => { if (mini && n === 12) return; const y = 0.92 - i * 0.5, on = n === 10; cy(L, [-0.07, y, 0.06], [0.45, 0.06, 0.45], CUIVRE, "metal", [PI / 2, 0, 0], M, undefined, N); pq(L, [-0.07, y, 0.1], [0.4, 0.4], texGros(n, on), { M, alpha: true, brut: on ? 1.2 : 0.75 }); if (on) L.p.push({ m: tr(M, [-0.07, y, 0.13], undefined, [1.0, 1.0, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: op(0.55 + 0.15 * h(T, 7)), brut: 1 }); });
      const t = teteDe(d, T, "petit"); for (let i = 0; i < 4; i++) gouttes(L, T, 0.02 + i * 0.36, add(t, [i % 2 ? 0.14 : -0.14, -0.08, 0.3]), { n: 5, v: 1.1, dir: [i % 2 ? 0.5 : -0.5, 0.6, 1], c: "#BFE6FF", e: 0.075, g: i * 9 }); break;
    }
    case "s2p2": case "s2p4": { const t = teteDe(d, T, "papa"); halo(L, [t[0], t[1] - 0.45, t[2] + 0.65], cam, 1.3, 0.12 + 0.03 * h(T, 9), false); break; }
    case "s3p1": case "s10p1": {
      const n = p === "s10p1", y = n ? 27 - 5.5 * lisse(u / 1.3) : mel(5.5, 24, lisse(u / 1.35)); bx(L, [0, y, 0.1], [1.5, 2.3, 0.3], "#FFE6A0", "lum", undefined, null, 1.5, N); bx(L, [0, y, 0.28], [0.08, 2.3, 0.06], CUIVRE, "metal", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [0, y + s * 1.2, 0.2], [1.7, 0.16, 0.5], LAITON, "metal", undefined, null, undefined, N);
      halo(L, [0, y, 0.8], cam, 9, 0.75); for (let i = 1; i < 9; i++) { const q = y - (n ? -1 : 1) * i * 0.85; if (u > 0.1) halo(L, [0.2 * h(T, 9, i), q, 0.6], cam, 2.6 - 0.2 * i, 0.5 - 0.05 * i); } void TOUR; break;
    }
    case "s4p3": {
      if (estMini(cam)) {
        // miniature (champ en « ,07 ») : papa, les yeux sur son écran, appuie du doigt sur un dix énorme ; au-dessus, l'aiguille s'affole : on la voit partout à la fois
        const [x, y, z] = DIX_MINI, dy = 2.23, r = 0.5, D = tr(null, [x, dy, z], undefined, r), A = acteurs(d, T).find((q) => q.id === "papa");
        bx(L, [x, 1.6, z - 0.12], [1.06, 3.2, 0.12], "#8A4A26", "bois", undefined, null, undefined, N); bx(L, [x, 1.6, z - 0.05], [0.94, 3.1, 0.06], "#F2D28A", "tole", undefined, null, undefined, N);
        aiguille(L, 0.09, [x, dy, z], r); [0.28, 0.5, 0.72, 0.93].forEach((w, i) => bx(L, [0, 0.29, 0], [0.07, 0.56, 0.03], i % 2 ? "#FF6A4A" : "#FFA23A", "lum", undefined, tr(D, [0, 0.04, 0.06], [0, 0, PI / 2 - PI * w]), 0.8, N));
        [10, 9].forEach((n, i) => { const on = n === 10, Y = y - i * 0.66; cy(L, [x, Y, z], [0.6, 0.07, 0.6], CUIVRE, "metal", [PI / 2, 0, 0], null, undefined, N); pq(L, [x, Y, z + 0.04], [0.53, 0.53], texGros(n, on), { alpha: true, brut: on ? 1.2 : 0.75 }); });
        halo(L, [x, y, z + 0.1], cam, 1.4, 0.5);
        if (A) { const m = pt(A.sq.coudeG, [0, -0.5, 0.02]), o: V3 = [m[0] + 0.02, m[1] + 0.06, m[2] - 0.02], q: V3 = [x - 0.17, y - 0.01, z + 0.09], c: V3 = [mel(o[0], q[0], 0.55), mel(o[1], q[1], 0.55) + 0.04, mel(o[2], q[2], 0.55)]; tube(L, o, c, 0.15, PEAU, "peau"); tube(L, c, q, 0.13, PEAU, "peau"); }
        break;
      }
      // la main entière, qui sort du bord du cadre : le pouce glisse le long du rang du bas et s'enfonce sur le dix
      const k = lisse((T - e.glisse) / Math.max(0.1, e.appuie - e.glisse - 0.06)), a = k01(T, e.appuie - 0.06, e.appuie), b = bouton(10), M = tr(null, [TAB.c[0] + mel(b[0] - 0.72, b[0], k) - 0.09, b[1] + 0.05 * Math.sin(PI * k), TAB.c[2] + b[2] + mel(0.15, 0.03, a)], [0, 0.1, -0.34]);
      const B = (q: V3, t: V3, c: string, r?: V3, f: "peau" | "tissu" = "peau") => bx(L, q, t, c, f, r, M, undefined, N); B([-0.075, 0, 0.045], [0.19, 0.1, 0.1], PEAU, [0, 0.12, 0]); B([-0.23, 0.02, 0.085], [0.2, 0.125, 0.125], PEAU, [0, 0.25, 0]); B([-0.47, -0.03, 0.16], [0.36, 0.36, 0.2], PEAU);
      for (let i = 0; i < 4; i++) B([-0.33 - 0.012 * i, -0.055 - i * 0.082 + 0.03, 0.2], [0.21, 0.074, 0.2 - 0.012 * i], PEAU, [0, 0.12, 0]); B([-0.71, -0.02, 0.16], [0.14, 0.42, 0.34], "#F6F4EE", undefined, "tissu"); B([-1.55, -0.02, 0.17], [1.62, 0.46, 0.42], BLEU, undefined, "tissu"); for (let i = 0; i < 2; i++) sp(L, [-0.85 - i * 0.12, 0.06, 0.39], [0.055, 0.055, 0.03], LAITON, "metal", undefined, M);
      break;
    }
    case "s5p1": {
      const v = T - e.ding, k = borne(v / DUREE_TOUR), s = lisse(k) * TOURS, fo = fen(v, 0, 0.08, DUREE_TOUR - 0.1, DUREE_TOUR + 0.3);
      for (let i = 0; i < 28; i++) { const q = tour(s - i * 0.017), f = fo * (1 - i / 28); if (f > 0.05 && q[2] < -0.6) { if (i % 2) L.p.push({ m: tr(null, [q[0] * 0.98, 2.2, q[2] + 0.05], [0, Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]), 0], [0.62, 6.4, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: op(0.95 * f), brut: 1 }); if (i % 4 === 0) halo(L, [q[0] * 0.95, 1.4 + 0.35 * (i % 4), mel(q[2], -2.4, 0.06)], cam, 2.6 * (0.6 + 0.4 * f), 0.7 * f); } }
      // l'anneau de lumière descend du torse aux pieds, un passage par palier : il le laisse plus petit
      const ec = echAge(age(d, T)), ya = 0.12 + 1.15 * ec * (0.5 + 0.5 * Math.cos(v * 9)), ra = 0.62 + 0.42 * ec; if (fo > 0.05) for (let i = 0; i < 30; i++) { const g = (i / 30) * 2 * PI + v * 4; bx(L, [PEFFET[0] + ra * Math.cos(g), ya, PEFFET[2] + ra * Math.sin(g)], [0.035, 0.04, 0.22 * ra], i % 5 ? "#FFBE2E" : "#FFF0B0", "lum", [0, -g, 0], null, 1.1 + 0.5 * fo, N); } if (fo > 0.05) L.p.push({ m: tr(null, [PEFFET[0], ya + 0.01, PEFFET[2]], [-PI / 2, 0, 0], [3.4 * ra, 3.4 * ra, 1]), tex: texHaloChaud(), alpha: true, additif: true, opac: op(0.55 * fo), brut: 1 });
      // son âge, en lettres de lumière dans le miroir : 42, 30, 20, 15, 10
      { const S = [0.16, 0.52, 0.86, 1.18], n = S.filter((x) => v >= x + 0.06).length, b = n ? fen(v, S[n - 1], S[n - 1] + 0.08, S[n - 1] + 0.12, S[n - 1] + 0.3) : 0, l = 0.86 * (1 + 0.28 * b); if (v > 0.02) { L.p.push({ m: tr(null, [-0.95, 3.3, CAB.z + 0.34], undefined, [l, l, 1]), tex: texGros([42, 30, 20, 15, 10][n], true), alpha: true, brut: 1.1 + 0.3 * b }); halo(L, [-0.95, 3.3, CAB.z + 0.36], cam, 1.7, 0.4 + 0.5 * b); } }
      for (let i = 0; i < 46; i++) { const w = (v * (0.7 + 0.5 * alea(i)) + alea(i * 3)) % 1, r = 0.7 + 0.75 * alea(i * 5), g = alea(i * 7) * 6.3 + v * 5.5; if (v > 0.05 && v < 2.0) sp(L, [PEFFET[0] + r * Math.cos(g), 0.1 + 3.4 * w, PEFFET[2] + r * Math.sin(g)], [0.055, 0.055, 0.055], i % 3 ? "#FFE48A" : "#FFFFFF", "lum", undefined, null, 1.3 * Math.sin(PI * w) + 0.2); }
      halo(L, [PEFFET[0], 0.95, PEFFET[2] - 0.7], cam, 4.6, 0.42 * fo); break;
    }
    case "s7p2": plumes(L, T, e.bataille, [-0.05, 1.45, 6.2], 46); break;
    case "s7p3": { const x = -0.42; for (let i = 0; i < 6; i++) { const q = teteDe(d, T, "petit"); bx(L, [x + (i - 2.5) * 0.24, 0.1 + 0.05 * i, q[2] - 2.2 - 0.5 * alea(i + Math.floor(T * 15))], [0.03, 0.03, 0.9], "#FFFFFF", "lum", undefined, null, 0.55, N); } break; }
    case "s7p4": {
      const [x, , z] = CHAT, y = 4.62; tube(L, [x + 0.05, 3.8, z - 0.4], [x + 0.05, 5.15, z - 0.4], 0.06, "#8A5A34", "bois"); const b = 0.16 * h(T, 6); // le drapeau : une chaussette rayée
      for (let i = 0; i < 4; i++) bx(L, [x + 0.22 + i * 0.2, y + 0.28 + 0.05 * h(T, 7, -i), z - 0.4 + b * 0.3 * i], [0.21, 0.27, 0.11], i % 2 ? "#FFFFFF" : "#E8486A", "laine", [0, 0.3 * h(T, 6, -i), 0], null, undefined, N); bx(L, [x + 0.86, y + 0.1 + 0.05 * h(T, 7, -4), z - 0.4 + b * 0.9], [0.24, 0.42, 0.11], "#FFC928", "laine", [0, 0.2, 0.25], null, undefined, N);
      eclats(L, T, e.c("s7p4") + 0.3, [0, 3.7, z + 0.4], { n: 40, v: 4.2, dir: [0, 1, 0.35], c: ["#FFC928", "#E8486A", "#3AA8D8", "#FFFFFF", "#7AC858"], k: "papier", e: 0.1, plat: true, temps: 0.8 }); break;
    }
    case "s7p5": {
      const A = acteurs(d, T).find((q) => q.id === "petit"); if (!A) break; const m = pt(A.sq.coudeG, [0, -0.5, 0.02]), w = T * 15, v = T - e.lache, k = lisse(v / 0.42), rr = 0.62, C0: V3 = [m[0] + 0.4 * Math.cos(w), m[1] + 0.56, m[2] + 0.4 * Math.sin(w)], C1: V3 = [PLANTE[0], 1.15, PLANTE[2]], q = mv(C0, C1, borne(k)), c: V3 = [q[0], q[1] + 1.25 * Math.sin(PI * borne(k)) * (v > 0 ? 1 : 0), q[2]];
      anneau(L, c, mel(rr, 0.46, borne(k)), T * 9, [0.18 * Math.cos(w) * (1 - borne(k)), 0, 0.18 * Math.sin(w) * (1 - borne(k))]); cable(L, m, add(c, [-0.4 * borne(k), 0, 0]), v > 0 ? 0.22 : 0.02, 0.12, ROUGE, 6);
      if (v > 0.42) for (let i = 0; i < 9; i++) { const r = v - 0.42; bx(L, [PLANTE[0] + 1.3 * (alea(i) - 0.5) * (0.5 + r), Math.max(0.05, 1.9 + 1.2 * r - 4 * r * r * (0.6 + alea(i * 3))), PLANTE[2] + 0.9 * (alea(i * 5) - 0.5)], [0.16, 0.03, 0.26], "#5AAE4E", "mat", [T * 4 + i, i, 0], null, undefined, N); } break;
    }
    case "s8p1": { const t = teteDe(d, T, "petit"); for (let i = 0; i < 4; i++) { const w = ((T - e.fort) * 1.3 + i / 4) % 1; if (T > e.fort) halo(L, [t[0], t[1], t[2] + 0.5], cam, 1 + 7 * w, 0.22 * (1 - w)); } break; }
    case "s9p1": case "s9p2": case "s9p3": case "s9p4": {
      const M = tr(null, [0.02, 0.17, p === "s9p1" || p === "s9p2" ? 0.95 : 1.0], [-0.95, 0.15, 0]); cy(L, [0, 0, 0], [0.17, 0.46, 0.17], "#E8483A", "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 0, 0.27], [0.27, 0.14, 0.27], "#2A2E3A", "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 0, 0.345], [0.23, 0.02, 0.23], "#FFF6D0", "lum", [PI / 2, 0, 0], M, 1.6, N); halo(L, pt(M, [0, 0, 0.42]), cam, 1.3, 0.75);
      poussiere(L, T, { c: [0, 1.6, 0.2], s: [3.6, 2.6, 2] }, 34, "#FFE8B0", 1.3); for (const [x, y] of [[-1.05, 2.9], [0.9, 3.05], [2.1, 2.95]]) sp(L, [x, y, -1.4], [0.09, 0.09, 0.03], "#FFE8B0", "lum", undefined, null, 1.4);
      if (p === "s9p3") { const t = teteDe(d, T, "petit"); gouttes(L, T, e.crache, add(t, [0.24, -0.18, 0.2]), { n: 7, v: 1.6, dir: [0.7, 0.05, 0.5], c: "#D8F0FF", e: 0.05, sol: 0.9 }); } break;
    }
    case "s11p3": case "s11p4": { const A = acteurs(d, T).find((q) => q.id === "papa"); if (A && T < e.range - 0.05 && T > e.sonne - 0.2) { const m = pt(A.sq.coudeD, [0, -0.5, 0.25]); for (const s of [-1]) for (let i = 0; i < 3; i++) if (Math.floor(T * 9 + i) % 3) bx(L, add(m, [s * (0.34 + 0.12 * i), 0.12, 0.05]), [0.045, 0.3 - 0.06 * i, 0.03], "#FFFFFF", "lum", [0, 0, -s * 0.35], null, 0.9, N); halo(L, add(m, [0, 0.15, 0.1]), cam, 1.1, 0.3, false); } break; }
    case "s12p1": halo(L, [TAB.c[0], TAB.y0 - 1, -4.2], cam, 4.8, 0.32 * k01(u, 0.6, 1.4)); break;
  }
  return L;
}
void H; void PAPPUI; void PORTES_Z; void bouton; void devant; void vif; void ({} as M4);
