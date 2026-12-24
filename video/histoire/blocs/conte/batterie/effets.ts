/** Humour-batterie — ce qui vit autour : les batteries au-dessus des têtes, la foule, les câbles, les confettis, le chien, l'araignée, les chiffres du décompte, l'écran éteint. PUR. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cable, cadre, cy, devant, eclats, liste, neige, plante, porte, pq, poussiere, sp, tube, vapeur, type ListeO } from "./outils";
import { DOS, acteurs, dos, trouve } from "./acteurs";
import { E, FAUTEUIL, FOND, HORLOGE, JADE6, LAMPE5, MONSIEUR, PORTE, POT, SAPIN, TATA9, fete, jaugeJade, pctBaille, pctJade, pctLina, phase10, planDe, type Donnees } from "./histoire";
import { GUIRL, LAMP_R, PRISE3, TIROIR, fichesSapin } from "./lieux";
import { batterie, couleurPct, miseAJour, surTete, versCam, type Cam } from "./piles";
import { texChiffre, texHalo, texPorte, texSigne, texZzz } from "./toile";

const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Parameters<typeof bx>[4], M: M4 | null = null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, false);

// ------------------------------------------------------------------ Les batteries
const PCT: Record<string, number> = { serveur: 74, tata: 100, pa: 88, pb: 64, pc: 37, inv0: 92, inv1: 86, inv2: 71, inv3: 97, inv4: 83, inv5: 78, inv6: 66, inv7: 95, dort0: 41, dort1: 18, dort2: 9, dort3: 26, dort4: 14, dort5: 33, dort6: 7 };
/** Clignotement doux (moins de deux par seconde). */
const clin = (T: number, f = 1.6): number => 0.5 + 0.5 * Math.cos(T * f * 2 * PI);
function batteries(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T);
  for (const a of acteurs(d, T)) {
    const w = 2 * PI * 1.03, fig = a.id.startsWith("inv") || a.id.startsWith("dort"), ht = a.id === "monsieur" ? 0.62 : a.id === "dort2" ? 0.86 : 0.6, c0 = surTete(a.sq.tete as M4, T, a.id.length * 3 + a.p[0], ht, a.ech);
    if (Math.hypot(a.p[0] - cam.pos[0], a.p[2] - cam.pos[2]) < 1.8) continue;
    if (a.id === "papi") {
      const jour = p === "s10p4" || p === "s11p1" || p === "s12p1", q: V3 = [c0[0], c0[1] + (jour ? 0.1 : 0.5), c0[2]];
      if (jour) miseAJour(L, q, cam, T, { haut: p === "s10p4" ? "À JOUR ✓" : T > e.danse ? "MODE DANSE" : "À JOUR ✓", bas: p === "s10p4" ? "100 %" : T > e.danse ? "♪ ♫ ♪" : "100 %", j: 1, c: "#36C94E", k: p === "s12p1" ? 0.8 : 0.86 }); else miseAJour(L, q, cam, T, { bas: "12 %", j: 0.12 + 0.004 * h(T, 2), roue: 1, k: 0.92 });
      continue;
    }
    if (a.id === "jade") {
      const n = pctJade(d, T), rouge = n < 20, r1 = T < 0.75 ? 0.3 * borne(1 - Math.abs(T - e.rattrape) / 0.5) + 0.22 * h(T, 9) * Math.exp(-Math.max(0, T - e.rattrape) * 4) : 0;
      let pen = (rouge ? 0.09 * h(T, 4.3) : 0.03 * h(T, 2)) + r1 - 0.35 * fen(T, e.c("s2p4") + 0.1, e.c("s2p4") + 0.5, e.c("s3p1") - 0.02, e.c("s3p1")), k = 0.98, q = c0; if (T >= 200) { pen = -0.1; k = 1.0; }
      const saute = fen(T, e.baisse - 0.02, e.baisse + 0.08, e.baisse + 0.16, e.baisse + 0.5) + fen(T, e.un - 0.02, e.un + 0.08, e.un + 0.16, e.un + 0.5) + (p === "s4p3" ? 0.6 * fen(T, e.jamais, e.jamais + 0.08, e.jamais + 0.2, e.jamais + 0.5) : 0); k *= 1 + 0.24 * saute; if (p === "s4p3") q = [q[0], q[1] + 0.35 * fen(T, e.jamais - 0.05, e.jamais + 0.1, 90, 91), q[2]];
      if (p === "s8p3") q = [q[0], q[1] + 0.52 * k01(T, e.chapeau - 0.35, e.chapeau - 0.05), q[2]];
      const eteint = p === "s10p1" && phase10(d, T) === 0 ? k01(T, e.eteint - 0.4, e.eteint - 0.1) : 0;
      batterie(L, q, cam, n, T, { j: jaugeJade(d, T), pen: pen + 0.5 * eteint, k, lum: rouge ? (T >= 200 ? 1.1 : mel(0.55, 1.2, clin(T, p.startsWith("s9") ? 1.9 : 1.6))) : 0.95, feuille: p.startsWith("s8") && T > e.gris + 0.4, c: p.startsWith("s8") && T > e.gris + 0.4 ? "#D8A02E" : undefined, txt: eteint > 0.5 ? "0 %" : undefined });
      if (rouge && !eteint) pq(L, [q[0], q[1], q[2] - 0.35], [2.5, 1.9], texHalo(), { alpha: true, additif: true, opac: Math.round(10 * (T >= 200 ? 0.2 : 0.16 * clin(T))) / 10, brut: 0.5, r: [0, Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]), 0] });
      if (saute > 0.05 && T < 60) for (let i = 0; i < 8; i++) { const an = (i / 8) * 2 * PI, M = versCam(q, cam), l = 0.95 + 0.25 * (1 - saute); B0(L, [l * 1.05 * Math.cos(an), l * 0.72 * Math.sin(an), 0], [0.2 * saute, 0.06, 0.05], "#FF4A5A", "lum", M, [0, 0, an], 1.1); }
      continue;
    }
    if (a.id === "monsieur") { batterie(L, c0, cam, pctBaille(d, T), T, { pen: 0.16 * k01(T, e.baille + 0.3, e.baille + 1.1) + 0.04 * h(T, 3), k: 0.92, lum: pctBaille(d, T) < 20 ? mel(0.6, 1.15, clin(T)) : 0.95 }); continue; }
    if (a.id === "tata") { batterie(L, [c0[0], c0[1] + 0.06, c0[2]], cam, 100, T, { deborde: 1, k: 1.02, pen: 0.08 * h(fete(d, T), w), lum: 1.1 }); continue; }
    if (a.id === "pote") { const n = pctLina(d, T); batterie(L, [c0[0], c0[1] + (p === "s6p2" ? 0.0 : 0), c0[2]], cam, n, T, { k: 0.92, pen: 0.03 * h(T, 2.4) }); if (p.startsWith("s6") && T < e.debranche) { const u = (T * 1.8) % 1; B0(L, [0, 0.52 + 0.12 * u, 0], [0.09, 0.26, 0.06], "#8CFF8A", "lum", versCam(c0, cam), [0, 0, 0.35], 1.1); B0(L, [0.08, 0.4 + 0.12 * u, 0], [0.09, 0.26, 0.06], "#8CFF8A", "lum", versCam(c0, cam), [0, 0, 0.35], 1.1); } continue; }
    const n = PCT[a.id] ?? 80; batterie(L, c0, cam, n, T, { k: fig ? (a.id.startsWith("dort") ? 0.76 : 0.8) : 0.84, pen: a.id.startsWith("dort") ? 0.16 * (a.p[0] % 1 > 0 ? 1 : -1) + 0.03 * h(T, 1.6, a.p[2]) : 0.05 * h(fete(d, T), w, a.p[0]), j: a.id.startsWith("dort") && a.id !== "dort0" ? n / 100 : undefined, lum: 0.85 });
  }
}

// ------------------------------------------------------------------ La foule (cinquante invités, version légère)
const PEAUX = ["#F0C8A4", "#C98E62", "#8A5638", "#E8B48A", "#6E4228", "#D8A078"], HAB = ["#E8483A", "#F2B832", "#2EA8A0", "#E0407A", "#3A8AE0", "#8A5AC8", "#F28A2A", "#4AB86A"], POIL = ["#2A1A1E", "#5A3420", "#C8762E", "#E8B24A", "#1A1214", "#B8361E"];
const RANGEES: V3[] = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const i = r * 7 + c, x = -4.75 + c * 1.36 + 0.68 * (r % 2) + 0.16 * (alea(i) - 0.5), z = -3.95 - r * 1.25 + 0.2 * (alea(i * 3) - 0.5); if (x < 3.6) RANGEES.push([x, 0, z]); }
/** Un invité : corps en blocs, visage simple, sa batterie. `B` = temps de la fête, `k` = il se retourne vers `vers`. */
function foule(L: ListeO, B: number, T: number, cam: Cam, o: { vers?: V3; k?: number; places?: V3[]; fige?: number } = {}): void {
  const w = 2 * PI * 1.03, k = o.k ?? 0;
  (o.places ?? RANGEES).forEach((p, i) => {
    const g = i * 1.37, s = Math.sin(B * w + g), a = Math.abs(s) * (1 - k), y = 0.36 * Math.max(0, Math.sin(B * w * 2 + g * 2)) * (1 - k) * (i % 3 ? 1 : 0.4), ry0 = 0.5 * Math.sin(i * 2.1), ry = o.vers ? mel(ry0, Math.atan2(o.vers[0] - p[0], o.vers[2] - p[2]), k) : ry0, ech = 0.92 + 0.14 * alea(i * 5), M = tr(null, [p[0], y, p[2]], [0, ry, 0.05 * s * (1 - k)], ech), pe = PEAUX[i % 6], ha = HAB[(i * 3 + (i >> 2)) % 8], po = POIL[(i * 5) % 6];
    for (const c of [-1, 1]) { B0(L, [c * 0.23, 0.48, 0], [0.4, 0.94, 0.42], i % 2 ? "#2A3048" : "#3A2A44", "tissu", M); const h0 = mel(2.75 + 0.35 * (c > 0 ? a : 1 - a), 0.3, k * (c > 0 ? 1 : 0.8)), A = tr(M, [c * 0.62, 1.84, 0], [-h0, 0, c * 0.2]); B0(L, [0, -0.4, 0], [0.34, 0.8, 0.36], ha, "tissu", A); B0(L, [0, -0.86, 0], [0.28, 0.2, 0.3], pe, "peau", A); }
    B0(L, [0, 1.44, 0], [0.92, 1.02, 0.52], ha, "tissu", M); B0(L, [0, 1.44, 0.265], [0.2, 0.9, 0.02], i % 2 ? "#FFF0D0" : "#FFD23A", "tissu", M);
    const H = tr(M, [0, 1.98, 0], [0, 0.16 * s * (1 - k), 0.07 * s * (1 - k)]); B0(L, [0, 0.38, 0], [0.76, 0.76, 0.74], pe, "peau", H); B0(L, [0, 0.72, -0.05], [0.84, 0.24, 0.84], po, "tissu", H); if (i % 3 === 0) B0(L, [0, 0.4, -0.36], [0.86, 0.8, 0.2], po, "tissu", H);
    for (const c of [-1, 1]) B0(L, [c * 0.17, 0.43, 0.375], [0.1, k > 0.5 ? 0.15 : 0.12, 0.02], "#1E1418", "mat", H); B0(L, [0, 0.2, 0.375], k > 0.5 ? [0.13, 0.13, 0.02] : [0.3, 0.12, 0.02], "#7A1E2A", "mat", H);
    const n = [92, 71, 86, 97, 78, 64, 100, 83][i % 8]; batterie(L, [p[0], y + 3.5 * ech + 0.12 + 0.03 * h(T, 2, g), p[2]], cam, n, T, { k: 0.74, pen: 0.06 * s * (1 - k), txt: p[2] < -6 ? "" : undefined, lum: 0.8 });
  });
}
const CONF = ["#FF4A5A", "#FFD23A", "#3AD8E8", "#7CF06A", "#FF7AD0", "#FFFFFF"];
/** Pluie de confettis réglée sur le temps de la fête : quand il s'arrête, ils restent suspendus. */
function confettis(L: ListeO, B: number, c: V3, s: V3, n: number, cam: Cam): void { for (let i = 0; i < n; i++) { const v = 0.7 + 0.7 * alea(i * 3), y = s[1] - ((B * v + alea(i) * s[1]) % s[1]), p: V3 = [c[0] + (alea(i * 7) - 0.5) * s[0] + 0.16 * h(B, 2, i), c[1] + y, c[2] + (alea(i * 11) - 0.5) * s[2]]; if (Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]) < 1.6) continue; B0(L, p, [0.1, 0.07, 0.014], CONF[i % 6], "papier", null, [B * 3 + i, B * 2 + i * 2, i]); } }
/** Guirlandes d'ampoules qui courent d'un mur à l'autre. */
function ampoules(L: ListeO, T: number, z: number, y: number, l = 11, n = 22, g = 0): void { let a: V3 | null = null; for (let i = 0; i <= n; i++) { const u = i / n, q: V3 = [-l / 2 + u * l, y - 0.75 * Math.sin(PI * ((u * 2) % 1)), z]; if (a) tube(L, a, q, 0.05, "#1E3A34", "mat"); a = q; const on = 0.45 + 0.6 * clin(T + (i % 3) / 3 / 1.1 + g, 1.1); sp(L, [q[0], q[1] - 0.12, q[2]], [0.18, 0.24, 0.18], GUIRL[(i + g) % 5], "lum", undefined, null, on); } }
function boule(L: ListeO, B: number, p: V3): void { sp(L, p, [1.0, 1.0, 1.0], "#9AA8B8", "metal"); for (let j = -3; j <= 3; j++) { const a = j * 0.42, r = 0.5 * Math.cos(a), n = Math.max(5, Math.round(12 * Math.cos(a))); for (let i = 0; i < n; i++) { const b = (i / n) * 2 * PI + B * 0.9, q: V3 = [p[0] + r * Math.sin(b), p[1] + 0.5 * Math.sin(a), p[2] + r * Math.cos(b)]; if (Math.cos(b) < -0.1) continue; B0(L, q, [0.15, 0.15, 0.05], ["#FFFFFF", "#FFE27A", "#FF9AE0", "#8AE8FF"][(i * 3 + j + 9 + Math.floor(B * 2)) % 4], (i + j) % 3 ? "lisse" : "lum", null, [-a, b, 0], 0.9); } } }
/** Taches de lumière qui tournent sur les murs. */
function taches(L: ListeO, B: number, z: number, k = 1): void { for (let i = 0; i < 12; i++) { const a = B * 0.55 + i * 0.55, x = 5.2 * Math.sin(a), y = 2.4 + 2.6 * (0.5 + 0.5 * Math.sin(i * 2.7 + B * 0.3)); pq(L, [x, y, z], [1.1, 1.1], texHalo(), { alpha: true, additif: true, opac: Math.round(10 * 0.5 * k) / 10, brut: 0.55 }); } }
/** Aiguilles de l'horloge : `s` = secondes depuis minuit (négatif avant). */
function aiguilles(L: ListeO, s: number, sec = true): void { const [x, y, z] = HORLOGE, A = (u: number, l: number, e: number, c: string, dz: number) => { const a = -u * 2 * PI, M = tr(null, [x, y, z + dz], [0, 0, a]); B0(L, [0, l / 2 - 0.08, 0], [e, l, 0.035], c, "lisse", M); }; A(s / 43200, 0.56, 0.11, "#2A2430", 0.09); A(s / 3600, 0.86, 0.08, "#2A2430", 0.13); if (sec) A(Math.floor(s) / 60 + 0.004 * Math.sin(Math.min(1, (s % 1 + 1) % 1 / 0.2) * PI), 0.95, 0.04, "#E8283A", 0.17); cy(L, [x, y, z + 0.16], [0.17, 0.1, 0.17], "#E8283A", "lisse", [PI / 2, 0, 0], null, undefined, false); }
/** Le chien de la maison : 100 %, content. */
function chien(L: ListeO, p: V3, ry: number, T: number, cam: Cam): void {
  const t = T * 13, y = 0.05 * Math.abs(Math.sin(t)), M = tr(null, [p[0], y, p[2]], [0, ry, 0], 0.84), c = "#D8924A", b = "#FFF0DC"; B0(L, [0, 0.62, 0], [0.42, 0.42, 0.92], c, "laine", M); B0(L, [0, 0.44, 0.02], [0.36, 0.1, 0.8], b, "laine", M); for (const s of [-1, 1]) for (const z of [-0.32, 0.32]) B0(L, [s * 0.13, 0.22, z], [0.14, 0.46, 0.15], z > 0 ? b : c, "laine", M, [0.6 * Math.sin(t + (s * z > 0 ? 0 : PI)), 0, 0]);
  const H = tr(M, [0, 0.98, 0.52], [0.06 * Math.sin(t), 0, 0]); B0(L, [0, 0, 0], [0.48, 0.44, 0.42], c, "laine", H); B0(L, [0, -0.08, 0.28], [0.26, 0.2, 0.24], b, "laine", H); B0(L, [0, 0.0, 0.41], [0.12, 0.09, 0.06], "#2A1A1E", "lisse", H); B0(L, [0, -0.2, 0.34], [0.13, 0.05, 0.2], "#FF6A7A", "lisse", H, [0.4, 0, 0]); for (const s of [-1, 1]) { B0(L, [s * 0.13, 0.08, 0.215], [0.08, 0.1, 0.02], "#1E1418", "mat", H); B0(L, [s * 0.27, 0.05 + 0.04 * Math.sin(t), -0.02], [0.1, 0.34, 0.24], "#8A5226", "laine", H, [0, 0, s * 0.2]); } B0(L, [0, -0.24, -0.06], [0.5, 0.08, 0.4], "#E8283A", "cuir", H); B0(L, [0, 0.92, -0.5], [0.12, 0.42, 0.12], c, "laine", M, [-0.5, 0, 0.5 * Math.sin(t * 1.5)]);
  const q = pt(M, [0, 1.6, 0.42]); batterie(L, q, cam, 100, T, { k: 0.46, pen: 0.08 * Math.sin(t) });
}
/** Fiche au bout d'un câble. `M` : +z = les broches. */
function fiche(L: ListeO, M: M4, c = "#F6F4EE", fourchette = false): void { B0(L, [0, 0, 0], [0.2, 0.17, 0.3], c, "lisse", M); B0(L, [0, 0, -0.2], [0.1, 0.1, 0.14], "#2A2E38", "mat", M); if (fourchette) { B0(L, [0, 0, 0.24], [0.07, 0.05, 0.22], "#DCE4EA", "metal", M); B0(L, [0, 0, 0.37], [0.24, 0.05, 0.07], "#DCE4EA", "metal", M); for (let i = 0; i < 4; i++) B0(L, [-0.1 + i * 0.066, 0, 0.5], [0.035, 0.045, 0.24], "#DCE4EA", "metal", M); } else for (const s of [-1, 1]) B0(L, [s * 0.055, 0, 0.2], [0.045, 0.045, 0.14], "#DCE4EA", "metal", M); }
const etincelles = (L: ListeO, T: number, t0: number, p: V3, n = 12): void => eclats(L, T, t0, p, { n, v: 2.6, c: ["#FFF0A0", "#FFD23A", "#FFFFFF"], k: "lum", e: 0.07, g: 7 });
/** Zzz qui montent. */
function zzz(L: ListeO, T: number, p: V3, cam: Cam, g = 0): void { for (let i = 0; i < 3; i++) { const u = (T * 0.45 + i / 3 + g) % 1, e = 0.16 + 0.26 * u; pq(L, [p[0] + 0.3 + 0.35 * u + 0.08 * h(T, 3, i), p[1] + 0.15 + 0.75 * u, p[2] + 0.3], [e, e], texZzz(), { alpha: true, opac: Math.round(10 * Math.min(1, 3 * u, 3 * (1 - u))) / 10, brut: 0.95, r: [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0.2] }); } }

// ------------------------------------------------------------------ Lieu par lieu
function vieSalon(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T), B = fete(d, T), table = p.startsWith("s9") || p === "s10p1", k = p === "s2p4" ? k01(T, e.rouge, e.rouge + 0.35) : 0, eco = p.startsWith("s8");
  foule(L, B, T, cam, { vers: [-0.1, 2, 1.15], k }); ampoules(L, B, -8.2, 6.9, 12, 24, 0); ampoules(L, B, -5.2, 6.55, 12, 24, 2); ampoules(L, B, -2.0, 6.4, 12, 22, 1); boule(L, B, [1.75, 6.6, -4.4]); taches(L, B, FOND + 0.32); confettis(L, B, [0, 0, -2.2], [8, 7, 8], table ? 170 : 90, cam);
  if (table) { const s = T < e.n5 ? -5 - (e.n5 - T) : T < e.n1 ? -5 + 4 * borne((T - e.n5) / (e.n1 - e.n5)) + 0 : -1 + borne((T - e.n1) / 0.4); aiguilles(L, s); } else aiguilles(L, -720 + T);
  if (p === "s2p3") { const u = (T - e.c("s2p3") - 0.5) / 2.1; if (u > -0.1 && u < 1.2) chien(L, [mel(2.7, -3.1, u), 0, 2.15], -PI / 2, T, cam); }
  if (p.startsWith("s7")) { const a = trouve(d, T, "tata"); if (a) { const q = pt(a.sq.torse as M4, [0, 0.5, 0]), M = versCam([q[0], q[1], q[2] - 0.7], cam); pq(L, [0, 0.4, 0], [6.2, 6.6], texHalo(), { M, alpha: true, additif: true, opac: 0.4, brut: 0.62 }); for (let i = 0; i < 18; i++) { const an = i * 0.7 + B * 1.3, r = 0.95 + 0.35 * h(B, 2, i), y = 0.3 + ((B * 0.8 + i / 18) % 1) * 2.9, sz = 0.1 * Math.abs(Math.sin(B * 6 + i)); B0(L, [a.p[0] + r * Math.sin(an), y, a.p[2] + r * Math.cos(an)], [sz, sz, 0.03], "#FFF0A0", "lum", null, [0, an, PI / 4], 1.15); } } }
  if (eco) {
    const j = trouve(d, T, "jade")!, C = j.sq.coudeD as M4, vol = (t0: number, de: V3, but: V3) => m3(de, but, borne((T - t0 + 0.45) / 0.45)), hab = (t0: number, c: string, c2: string, dx: number, l: number) => { if (T < t0 - 0.45) return; const f = borne((T - t0 + 0.45) / 0.45), but = pt(C, [0, dx, 0]), q = vol(t0, [-3.6, 3.4, 1.6], but), y = f < 1 ? 0.9 * Math.sin(PI * f) : 0, bal = f < 1 ? 2.4 * (1 - f) : 0.12 * h(T - t0, 6) * Math.exp(-(T - t0) * 2.2), M = tr(null, [q[0], q[1] + y, q[2]], [0.05, 0, bal]); B0(L, [0, 0.1, 0], [0.42, 0.16, 0.56], c, "laine", M); for (const s of [-1, 1]) { B0(L, [0, -l / 2, s * 0.27], [0.4, l, 0.13], c, "laine", M, [s * -0.03, 0, 0]); B0(L, [0, -l + 0.06, s * 0.28], [0.42, 0.12, 0.16], c2, "laine", M); } for (let i = 0; i < 3; i++) sp(L, [0, -0.2 - i * 0.24, 0.35], [0.08, 0.08, 0.05], c2, "lisse", undefined, M); };
    if (p !== "s8p1") { hab(e.manteau1, "#E8A02A", "#FFF0C8", -0.42, 0.95); hab(e.manteau2, "#2E8AC8", "#D8F0FF", -0.02, 0.86); }
    if (p === "s8p1") { const u = borne((T - e.gris) / 0.75); if (u > 0 && u < 1) for (let i = 0; i < 14; i++) { const a = i * 1.9, y = mel(0.1, 2.5, u); B0(L, [j.p[0] + 0.62 * Math.sin(a), y + 0.12 * h(i, 5), j.p[2] + 0.45 * Math.cos(a)], [0.09, 0.09, 0.09], CONF[i % 5], "lisse", null, [a, a, 0]); } }
  }
  if (table) {
    const n = T < e.n5 ? 0 : T < e.n4 ? 5 : T < e.n3 ? 4 : T < e.n2 ? 3 : T < e.n1 ? 2 : 0;
    if (n) { const t0 = [0, 0, e.n2, e.n3, e.n4, e.n5][n], u = T - t0, s = 1.75 * (u < 0.12 ? mel(0.4, 1.18, u / 0.12) : mel(1.18, 1, k01(u, 0.12, 0.3))), q: V3 = [-0.85, 4.15, -0.4]; pq(L, q, [s, s], texChiffre(String(n)), { alpha: true, brut: 0.96, r: [0, Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]), 0.06 * h(T, 3)] }); pq(L, [q[0], q[1], q[2] - 0.2], [s * 1.9, s * 1.9], texHalo(), { alpha: true, additif: true, opac: 0.3, brut: 0.6 }); }
    // sur la table : verres, bouteille ; les bouchons sautent et restent suspendus
    const cols = ["#FF4A5A", "#3AD8E8", "#FFD23A"]; [[-1.2, 1.3], [-0.95, 1.5], [-1.3, 1.02]].forEach(([x, z], i) => cy(L, [x, 1.11 + 0.01 * Math.abs(h(T, 25 + i)), z], [0.17, 0.22, 0.17], cols[i], "papier", undefined, null, undefined, false));
    for (let i = 0; i < 7; i++) { const u = B - e.n3 + 0.32 - i * 0.045; if (u <= 0) continue; const x = -2.6 + i * 0.85, q: V3 = [x + 0.4 * u, 1.9 + 5.4 * u - 5 * u * u, -1.9 - 0.3 * i]; if (q[1] < 0.1) continue; cy(L, q, [0.17, 0.22, 0.17], "#D8A86A", "bois", [u * 9 + i, 0, i], null, undefined, false); for (let j = 0; j < 7; j++) { const v = u * (0.35 + 0.09 * j); sp(L, [q[0] - 0.05 * j, 1.8 + 5.4 * v - 4 * v * v, q[2] + 0.08 * h(i + j, 7)], [0.1, 0.1, 0.1], "#FFF4D8", "lisse"); } }
    const jd = trouve(d, T, "jade"); for (const [t0, s] of [[e.n3 + 0.35, -1], [e.n2 + 0.05, 1]] as const) if (T > t0 && jd) { const u = (T - t0) * 0.7, o = pt(jd.sq.tete as M4, [s * 0.2, 0.7, 0.5]); B0(L, [o[0] + s * 1.1 * u, o[1] + 1.8 * u - 3.4 * u * u, o[2] + 0.8 * u], [0.075, 0.26, 0.12], "#E8B86A", "bois", null, [u * 10, u * 6, s * u * 12]); }
    // projecteur de Tata et marches lumineuses
    for (let i = 0; i < 6; i++) sp(L, [TATA9[0] - 0.7 + i * 0.28, 0.32, TATA9[2] + 0.68], [0.14, 0.14, 0.1], GUIRL[(i + Math.floor(B * 2)) % 5], "lum", undefined, null, 1.0);
  }
}
function vieMulti(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), a = trouve(d, T, "jade")!; foule(L, T, T, cam, { places: [[-3.3, 0, -5.4], [-0.6, 0, -6.4], [-2.5, 0, -7.2], [-0.1, 0, -4.9]] }); ampoules(L, T, -2.1, 5.9, 10, 22, 1); confettis(L, T, [0, 0, -1], [7, 6, 5], 50, cam);
  // la fiche au bout de son câble : elle tape contre une prise déjà prise
  const M = tr(a.sq.coudeG as M4, [0, -0.66, 0.05], [PI / 2, 0, 0]), m = pt(M, [0, 0, -0.26]); fiche(L, M); cable(L, dos(a), [a.p[0] - 0.35, 0.08, a.p[2] - 0.45], 0.0, 0.055, "#F6F4EE", 5); cable(L, [a.p[0] - 0.35, 0.08, a.p[2] - 0.45], m, 0.1, 0.055, "#F6F4EE", 7);
  etincelles(L, T, e.complet, [SAPIN[0] - 0.62, 1.8, SAPIN[2] + 0.7], 16); etincelles(L, T, e.complet + 0.5, [SAPIN[0] + 0.4, 1.4, SAPIN[2] + 0.6], 8);
  // le panneau surgit : COMPLET
  const k = k01(T, e.complet, e.complet + 0.13), r = 1 + 0.25 * Math.exp(-Math.max(0, T - e.complet - 0.1) * 7) * h(T - e.complet, 26), P: V3 = [SAPIN[0] - 0.02, mel(1.5, 2.72, k), SAPIN[2] + 0.72]; if (k > 0.02) { const N = tr(null, P, [0, -0.08, -0.07 * r], k * r); B0(L, [0, 0, -0.05], [1.9, 0.72, 0.08], "#FFFFFF", "bois", N); pq(L, [0, 0, 0], [1.8, 0.64], texSigne(["COMPLET"], "#E8283A", "#FFFFFF", 0.355), { M: N, brut: 0.92 }); tube(L, [P[0], 0.9, P[2] - 0.1], [P[0], P[1] - 0.3, P[2] - 0.08], 0.07, "#C8D0D8", "metal"); }
  fichesSapin.forEach((f, i) => { if (i % 4 === 0) sp(L, [f.p[0], f.p[1] + 0.12, f.p[2] - 0.05], [0.06, 0.06, 0.06], "#8CFF8A", "lum", undefined, null, 0.5 + 0.7 * clin(T + i * 0.13, 1.4)); });
}
function vieRue(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d); neige(L, T, { c: [0, 3.4, -4], s: [9, 7, 15] }, 190, 1.0); pq(L, [LAMP_R[0], 4.7, LAMP_R[2]], [2.6, 2.6], texHalo(), { alpha: true, additif: true, opac: 0.4, brut: 0.6 });
  // guirlande au-dessus de la rue
  for (const [z, g] of [[-3.4, 0], [-9.5, 2]] as const) ampoules(L, T, z, 6.9, 7.4, 16, g);
  // un pigeon sur le panneau, avec sa mini-batterie
  const b = 0.08 * Math.max(0, h(T, 5)), P: V3 = [0.95, 6.42 + b * 0.2, -6.45], M = tr(null, P, [0, -0.7 + 0.5 * h(T, 1.4), 0], 1.3); sp(L, [0, 0.16, 0], [0.32, 0.3, 0.46], "#8A92A8", "laine", undefined, M); B0(L, [0, 0.2, -0.28], [0.2, 0.07, 0.24], "#5A6278", "laine", M); sp(L, [0, 0.4 + b * 0.5, 0.18 + b], [0.22, 0.24, 0.22], "#5AA08A", "laine", undefined, M); B0(L, [0, 0.39 + b * 0.5, 0.32 + b], [0.05, 0.05, 0.1], "#F2A83A", "lisse", M); batterie(L, [P[0], P[1] + 1.15, P[2]], cam, 55, T, { k: 0.55, pen: 0.1 * h(T, 5) });
  if (T > e.baille && T < e.baille + 1.4) vapeur(L, [MONSIEUR[0] + 0.2, 2.1, 0.85], T, cam.pos, { n: 6, h: 0.8, r: 0.2, force: 0.3 });
}
function vieCafe(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T), A = acteurs(d, T), j = trouve(d, T, "jade")!;
  // les câbles des dormeurs, de prise en dos : un seul est branché au mur
  const D = [0, 1, 2, 3, 4, 5, 6].map((i) => dos(A.find((a) => a.id === `dort${i}`)!)); cable(L, D[0], [-0.82, 0.07, 0.5], 0, 0.055, "#FFD23A", 5); cable(L, [-0.82, 0.07, 0.5], [-0.7, 0.07, 2.1], 0, 0.055, "#FFD23A", 4); cable(L, [-0.7, 0.07, 2.1], [-0.8, 0.07, 2.72], 0, 0.055, "#FFD23A", 3); cable(L, [-0.8, 0.07, 2.72], [PRISE3[0], PRISE3[1], PRISE3[2] + 0.06], 0.16, 0.055, "#FFD23A", 6); fiche(L, tr(null, [PRISE3[0], PRISE3[1], PRISE3[2] + 0.02], [0, PI, 0]), "#FFD23A");
  for (let i = 1; i < 7; i++) { const b: V3 = [D[i][0] + 0.75, 0.06, D[i][2] - 0.1]; cable(L, D[i], b, 0.05, 0.05, GUIRL[i % 5], 5); const M = tr(null, b, [0, 0.8 + i, 0], 0.9); fiche(L, M); } [0, 1, 2, 4].forEach((i) => { const a = A.find((x) => x.id === `dort${i}`)!; const q = pt(a.sq.tete as M4, [0.2, 0.7, 0.2]); zzz(L, T, q, cam, i * 0.21); });
  vapeur(L, [2.95, 2.3, -1.9], T, cam.pos, { n: 7, h: 1.2, r: 0.3, force: 0.25 });
  if (p.startsWith("s3") || p === "s4p1") { const a = pt(j.sq.coudeG as M4, [0, -0.62, 0.1]); if (p !== "s3p3") { fiche(L, tr(null, a, [0.2, 0.9, 0])); cable(L, dos(j), a, 0.55, 0.055, "#F6F4EE", 9); } else { const s: V3 = [j.p[0] + 0.5, 0.08, j.p[2] - 0.5]; cable(L, dos(j), s, 0.05, 0.055, "#F6F4EE", 6); fiche(L, tr(null, s, [0, 1.2, 0])); } }
  if (p === "s4p2" || p === "s4p3") {
    // le tiroir : deux cents embouts, aucun pareil
    const s = p === "s4p2" ? k01(T, e.tiroir, e.tiroir + 0.35) : 1, ba = p === "s4p3" ? fen(T, e.jamais - 0.03, e.jamais + 0.05, e.jamais + 0.1, e.jamais + 0.4) : 0, M = tr(null, [TIROIR[0] + 0.12, TIROIR[1] + 0.12 + 0.2 * ba, mel(-0.75, TIROIR[2], s)], [0.16 + 0.2 * ba, -0.1, 0.05 * ba]), c = "#8A5A34"; B0(L, [0, -0.02, 0], [1.3, 0.06, 0.72], c, "bois", M); for (const z of [-1, 1]) B0(L, [0, 0.09, z * 0.35], [1.3, 0.24, 0.06], "#A06A3E", "bois", M); for (const x of [-1, 1]) B0(L, [x * 0.65, 0.09, 0], [0.06, 0.24, 0.72], "#A06A3E", "bois", M);
    const vide = p === "s4p3" && T > e.jamais ? 26 : 84; for (let i = 0; i < vide; i++) { const x = -0.56 + (i % 14) * 0.086, z = -0.26 + Math.floor((i % 42) / 14) * 0.24, y = 0.1 + 0.1 * Math.floor(i / 42), q = tr(M, [x, y, z], [alea(i) * 0.8, alea(i * 3) * 3, alea(i * 5) * 0.8]); if (i % 3 === 0) cy(L, [0, 0, 0], [0.09, 0.17, 0.09], GUIRL[i % 5], "lisse", undefined, q, undefined, false); else B0(L, [0, 0, 0], [0.12, 0.08, 0.17], ["#F6F4EE", "#2A2E38", ...GUIRL][i % 7], "lisse", q); if (i % 4 === 1) B0(L, [0, 0, 0.12], [0.05, 0.04, 0.1], "#DCE4EA", "metal", q); }
    const a = pt(j.sq.coudeG as M4, [0, -0.62, 0.1]), sv = trouve(d, T, "serveur")!, cr = p === "s4p3" && T > e.jamais;
    if (!cr) { const S = tr(null, a, [0, 2.2, 0]); B0(L, [0, 0, 0.02], [0.2, 0.2, 0.26], "#F6F4EE", "lisse", S); B0(L, [0, 0, 0.155], [0.12, 0.12, 0.02], "#1A1E28", "mat", S); cable(L, dos(j), a, 0.55, 0.055, "#F6F4EE", 9); fiche(L, tr(sv.sq.coudeD as M4, [0, -0.7, 0.08], [PI / 2 - 0.35, 0, 0]), "#FF8A2A", p === "s4p2"); etincelles(L, T, e.saute, [a[0] + 0.15, a[1] + 0.05, a[2] - 0.05], 14); }
    else { eclats(L, T, e.jamais, [TIROIR[0], 1.55, 0.1], { n: 46, v: 4.6, dir: [-0.12, 1, 0.12], c: ["#F6F4EE", ...GUIRL, "#2A2E38"], k: "lisse", e: 0.13, g: 7.5, sol: 0.06 }); const s: V3 = [j.p[0] - 0.55, 0.08, j.p[2] + 0.5]; cable(L, dos(j), s, 0.05, 0.055, "#F6F4EE", 6); fiche(L, tr(null, s, [0, -0.6, 0])); }
  }
}
export const anglePorte = (d: Donnees, T: number): number => { const e = E(d); return 0.5 * k01(T, e.ouvre, e.ouvre + 0.5); };
function viePorte(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), M = porte(liste(), [PORTE[0] - 0.8, 0, PORTE[2] - 0.05], 0, anglePorte(d, T), { l: 1.6, h: 3.4 }); B0(L, [0.8, 2.42, 0.11], [1.12, 1.0, 0.03], "#FFFFFF", "papier", M, [0, 0, 0.03]); pq(L, [0.8, 2.42, 0.135], [1.06, 0.94], texPorte(), { M, r: [0, 0, 0.03], rug: 0.9 });
  // la lumière bleue de la mise à jour, dans l'entrebâillement
  const k = k01(T, e.ouvre + 0.05, e.ouvre + 0.4); if (k > 0) { pq(L, [0.15, 1.9, -2.6], [2.4, 3.6], texHalo(), { alpha: true, additif: true, opac: Math.round(5 * k) / 10, brut: 0.6 }); B0(L, [0.15, 1.6, -5.1], [2.6, 3.2, 0.05], "#3A6AC8", "lum", null, undefined, 0.45); }
  plante(L, [-2.6, 0, 0.0], 1.9, T, "#E8A92E", 2); poussiere(L, T, { c: [0, 2.2, 1], s: [5, 4, 3] }, 26); const j = trouve(d, T, "jade")!; const s: V3 = [j.p[0] + 0.55, 0.07, j.p[2] - 0.25]; cable(L, dos(j), s, 0.05, 0.055, "#F6F4EE", 6); fiche(L, tr(null, s, [0, 1.9, 0])); void cam;
}
function viePapi(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const a = trouve(d, T, "papi")!, O = pt(a.sq.tete as M4, [0.44, 0.52, 0]), W: V3 = [LAMPE5[0] - 0.3, 2.66, LAMPE5[2]], C = m3(O, W, 0.5), n = 9, M = tr(null, C, [0, -0.1, Math.atan2(W[1] - O[1], W[0] - O[0])]), l = Math.hypot(W[0] - O[0], W[1] - O[1]) / 2, bal = 0.02 * h(T, 1.8);
  // la toile, de son oreille à la lampe
  const P = (i: number, r: number): V3 => { const an = (i / n) * 2 * PI + 0.2, ex = l * r * (1 + 0.1 * h(i, 5)), ey = 0.58 * r; return pt(M, [ex * Math.cos(an), ey * Math.sin(an), bal * r]); };
  for (let i = 0; i < n; i++) { tube(L, pt(M, [0, 0, bal]), P(i, 1), 0.022, "#F0F4FA", "lisse"); for (const r of [0.3, 0.52, 0.74, 0.95]) tube(L, P(i, r), P(i + 1, r), 0.02, "#E4EAF2", "lisse"); } tube(L, O, pt(M, [-l, 0, 0]), 0.022, "#F0F4FA", "lisse"); tube(L, pt(M, [l, 0, 0]), W, 0.022, "#F0F4FA", "lisse");
  // l'araignée descend sur son fil : elle, elle est à 100 %
  const y = 0.62 + 0.3 * h(T, 1.3), q = pt(M, [0.1, 0, 0.05]), s: V3 = [q[0], q[1] - y, q[2] + 0.12]; tube(L, q, [s[0], s[1] + 0.08, s[2]], 0.02, "#F0F4FA", "lisse"); sp(L, s, [0.2, 0.18, 0.18], "#2A2430", "laine"); sp(L, [s[0], s[1] - 0.11, s[2] + 0.04], [0.13, 0.12, 0.13], "#2A2430", "laine"); for (const c of [-1, 1]) { sp(L, [s[0] + c * 0.03, s[1] - 0.12, s[2] + 0.1], [0.04, 0.04, 0.02], "#FFFFFF", "lisse"); for (let i = 0; i < 3; i++) tube(L, [s[0] + c * 0.07, s[1], s[2]], [s[0] + c * (0.2 + 0.02 * i), s[1] + 0.1 - i * 0.1 + 0.03 * h(T, 9, i + c), s[2] + 0.02], 0.022, "#2A2430", "mat"); } if (T < 200) batterie(L, [s[0] + 0.02, s[1] - 0.42, s[2] + 0.05], cam, 100, T, { k: 0.3 });
  // poussière posée sur la tête et les épaules : il n'a pas bougé depuis mardi
  for (let i = 0; i < 12; i++) sp(L, pt(a.sq.tete as M4, [-0.3 + 0.055 * i, 0.83 + 0.02 * h(i, 3), 0.12 * h(i, 5)]), [0.14, 0.06, 0.14], "#D8D4CC", "laine");
  poussiere(L, T, { c: [0.4, 2.4, 0.4], s: [5, 4, 3] }, 44); tube(L, [LAMPE5[0], 0.05, LAMPE5[2]], [FAUTEUIL[0] + 0.7, 0.05, FAUTEUIL[2] - 0.7], 0.05, "#F6F4EE", "mat");
  const j = trouve(d, T, "jade"); if (j) { const e2: V3 = [j.p[0] - 0.5, 0.07, j.p[2] + 0.1]; cable(L, dos(j), e2, 0.05, 0.055, "#F6F4EE", 6); fiche(L, tr(null, e2, [0, -1.9, 0])); }
}
function viePlante(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T), j = trouve(d, T, "jade")!, li = trouve(d, T, "pote")!, u = k01(T, e.debranche, e.debranche + 0.3); foule(L, T, T, cam, { places: [[-3.2, 0, -4.4], [2.1, 0, -4.8], [3.3, 0, -4.2]] }); ampoules(L, T, -4.9, 6.2, 10, 20, 0); ampoules(L, T, -2.2, 6.1, 10, 20, 2); confettis(L, T, [0, 0, -1.5], [7, 6, 5], 60, cam);
  plante(L, [POT[0], 0.62, POT[2]], 1.75, T, "#F2C04A", 3); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.2 + 0.32 * alea(i), y = 1.05 + 1.05 * alea(i * 3), b = p === "s6p2" ? 0.1 * fen(T, e.voit6, e.voit6 + 0.08, e.voit6 + 0.2, e.voit6 + 0.6) * h(T, 40, i) : 0.02 * h(T, 2, i); B0(L, [POT[0] + r * Math.sin(a) + b, y, POT[2] + 0.75 * r * Math.cos(a)], [0.36, 0.1, 0.2], ["#3E9A4A", "#57B85A", "#2E7A3E"][i % 3], "tissu", null, [0.5 * h(i, 2), a, 0.6 * h(i, 3)]); }
  // LE câble : du dos de Jade, bien visible sur le tapis, derrière le pot, jusqu'au dos de Lina ; elle tire dessus, puis il claque
  const A = dos(j), Z = dos(li), k = k01(T, e.tire, e.tire + 0.35) * (1 - u), n = p === "s6p1" ? 0.45 + 0.55 * clin(T, 1.5) : 1, ma = pt(j.sq.coudeG as M4, [0, -0.52, 0.05]), a1 = m3([-0.36, 0.09, 0.2], ma, k), a2 = m3([-0.12, 0.09, 1.12], [0.12, 0.09, 1.2], k), pts: V3[] = [A, a1, a2, [0.62, 0.09, 1.3], [1.72, 0.09, 1.0], [2.0, 0.09, 0.1]], c = "#FFE03A";
  if (u < 0.5) pts.push([1.75, 0.09, -0.95], Z); else pts.push([1.45, 0.09, -0.35]); for (let i = 0; i < pts.length - 1; i++) cable(L, pts[i], pts[i + 1], 0.0, 0.1, c, 6);
  if (u >= 0.5) fiche(L, tr(null, [1.38, 0.11, -0.4], [0, -2.0, 0]), "#FFE03A"); else { // l'énergie file de Jade vers Lina
    const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2])), tot = seg.reduce((s, x) => s + x, 0); for (let b = 0; b < 6; b++) { let s = (((T * 1.5 + b / 6) % 1) * tot), i = 0; while (i < seg.length - 1 && s > seg[i]) s -= seg[i++]; const q = m3(pts[i], pts[i + 1], s / seg[i]); sp(L, [q[0], q[1] + 0.03, q[2]], [0.24, 0.24, 0.24], "#8CFF8A", "lum", undefined, null, 1.15 * n); } }
  if (p !== "s6p1") for (let i = 0; i < 5; i++) { const v = (T * 1.3 + i / 5) % 1; B0(L, [li.p[0] - 0.12 + 0.1 * i, 1.75 - 1.2 * v, li.p[2] + 0.5 + 0.1 * v], [0.05, 0.05, 0.05], "#C88A4A", "mat", null, [v * 5, i, 0]); } void JADE6; void DOS;
}
function viePhotos(L: ListeO, d: Donnees, T: number, cam: Cam): void { ampoules(L, T, -1.55, 6.1, 10, 20, 0); confettis(L, T, [0, 0, -0.2], [6, 6, 3], 40, cam); const a = trouve(d, T, "tata"); if (a) { const M = versCam([a.p[0], 1.9, a.p[2] - 0.5], cam); pq(L, [0, 0, 0], [5.4, 5.8], texHalo(), { M, alpha: true, additif: true, opac: 0.4, brut: 0.6 }); for (let i = 0; i < 12; i++) { const u = (T * 1.2 + i / 12) % 1, sz = 0.12 * Math.sin(PI * u); B0(L, [a.p[0] + 0.3 + 1.6 * u, 0.6 + 2.2 * alea(i) + 0.2 * u, a.p[2] + 0.4 * h(i, 4)], [sz, sz, 0.03], "#FFF0A0", "lum", null, [0, 0, PI / 4], 1.1); } } }
function vieJour(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T), da = p === "s11p1" ? k01(T, e.danse, e.danse + 0.2) : p === "s12p1" ? 0.5 : 0; aiguilles(L, 16 * 3600 + 8 + (T - e.jour), true); poussiere(L, T, { c: [0.5, 2.6, 0], s: [6, 5, 5] }, 34, "#F4F0E8", 0.8); boule(L, da > 0 ? T : 3, [1.75, 6.6, -4.4]);
  const j = trouve(d, T, "jade"); if (j) { const D = dos(j), m: V3 = [2.4, 0.08, -1.7]; cable(L, D, [mel(D[0], 2.2, 0.75), 0.08, -1.6], 0.05, 0.055, "#F6F4EE", 7); cable(L, [mel(D[0], 2.2, 0.75), 0.08, -1.6], m, 0, 0.055, "#F6F4EE", 3); cable(L, m, [2.75, 0.5, -3.4], 0, 0.055, "#F6F4EE", 5); }
  if (p === "s10p1") { if (j) { const q = pt(j.sq.tete as M4, [0, 0.4, 0.2]); zzz(L, T, [q[0] + 0.6, q[1] - 0.1, q[2]], cam); } }
  if (p === "s10p2") eclats(L, T, e.reveil + 0.04, [0.5, 1.3, 0.1], { n: 34, v: 3.4, dir: [0, 1, 0.1], c: CONF, k: "papier", e: 0.11, g: 5, sol: 0.03, plat: true });
  if (da > 0) { taches(L, T * 2.2, FOND + 0.32, da); for (let i = 0; i < 9; i++) { const a = T * 1.6 + i * 0.7, x = 2.6 * Math.sin(a), z = 0.2 + 2.0 * Math.cos(a * 0.8 + i); pq(L, [x, 0.03, z], [0.8, 0.8], texHalo(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: Math.round(6 * da) / 10, brut: 0.7 }); } }
  if (p === "s12p1") { // NOTRE batterie, accrochée en haut de l'écran
    const k = k01(T, e.compte - 0.15, e.compte + 0.15), q = devant(cam, 0, mel(1.3, 0.69, k) + 0.008 * h(T, 3), 4.2); if (k > 0.01) batterie(L, q, cam, 50, T, { k: 0.72 * (1 + 0.12 * fen(T, e.hoche, e.hoche + 0.1, e.hoche + 0.15, e.hoche + 0.5)), txt: "? %", j: 0.16 + 0.68 * (0.5 + 0.5 * h(T, 2.6)), c: couleurPct(50 + 45 * h(T, 2.6)), pen: 0.05 * h(T, 3) }); }
}
/** L'écran éteint : une batterie vide, au milieu ; son liseré rouge reste allumé. */
function vieNoir(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), q = devant(cam, 0, 0.12, 6), f = devant(cam, 0, 0, 9), M = versCam(f, cam); bx(L, [0, 0, 0], [30, 40, 0.1], "#000000", "lum", undefined, M, 0, false); const b = Math.max(fen(T, e.bip1, e.bip1 + 0.03, e.bip1 + 0.13, e.bip1 + 0.24), fen(T, e.bip2, e.bip2 + 0.03, e.bip2 + 0.13, e.bip2 + 0.24)), K = versCam(q, cam, 0, 1.45), c = "#FF2434", l = 0.75 + 0.45 * b;
  for (const y of [-1, 1]) B0(L, [0, y * 0.4, 0], [1.42, 0.09, 0.05], c, "lum", K, undefined, l); for (const x of [-1, 1]) B0(L, [x * 0.71, 0, 0], [0.09, 0.89, 0.05], c, "lum", K, undefined, l); B0(L, [0.83, 0, 0], [0.13, 0.32, 0.05], c, "lum", K, undefined, l); B0(L, [-0.52, 0, 0], [0.17, 0.52, 0.05], c, "lum", K, undefined, mel(0.35, 1.25, b));
  pq(L, [0, 0, -0.1], [4.6, 3.4], texHalo(), { M: K, alpha: true, additif: true, opac: Math.round(10 * (0.1 + 0.2 * b)) / 10, brut: 0.5 });
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(); batteries(L, d, T, cam);
  if (ou === "salon" || ou === "table") vieSalon(L, d, T, cam); else if (ou === "multi") vieMulti(L, d, T, cam); else if (ou === "rue") vieRue(L, d, T, cam); else if (ou === "cafe") vieCafe(L, d, T, cam); else if (ou === "porte") viePorte(L, d, T, cam); else if (ou === "papi") viePapi(L, d, T, cam); else if (ou === "plante") viePlante(L, d, T, cam); else if (ou === "photos") viePhotos(L, d, T, cam); else if (ou === "noir") vieNoir(L, d, T, cam); else vieJour(L, d, T, cam);
  return L;
}
/** Ce qui bouge et qui est solide : la porte de Papi. */
export function mobile(d: Donnees, T: number, ou: string): ListeO { const L = liste(); if (ou === "porte") porte(L, [PORTE[0] - 0.8, 0, PORTE[2] - 0.05], 0, anglePorte(d, T), { l: 1.6, h: 3.4, c: "#C8503E" }); return L; }
void lisse; void cadre;
