/** « La salle d'arcade » (arcade-souvenir) — ce qui bouge : la grosse borne et son pupitre, le tabouret, la planche ; et ce qui ne pèse rien : les boules, le chewing-gum de lumière, les confettis, le reflet au plafond. */
import type { ListeO } from "../atelier/dessin";
import { personnage } from "../atelier/persos";
import { acteurs } from "./acteurs";
import { FENTE_M, borne, etatBorne, pupitre } from "./borne";
import { E, E_RANG, HORLOGE, HEURES, H_TAB, K, MAIN0_, MUR, PI, PLAF, PLANCHE, RANG, RYK, RYS, S, TAB, alea, borne as bornee, fen, k01, lieuDe, mel, planDe, tr, type Donnees, type M4, type V3 } from "./histoire";
import { PLANCHE_C, refleter } from "./lieux";
import { boules, dessineBoule, gomme, type Cam, type Lueur } from "./souvenirs";
import { bx, cy, fondre, liste, pq, sp, touffes } from "./outils";
import { texHorloge } from "./toile";

const arr = (T: number) => Math.round(T * 30) / 30;
/** Plans où le tabouret est là. */
const ASSIS = new Set(["assis", "h1", "h2", "h3", "h4", "tousse", "effet", "poitrine", "nael", "retourne", "connait", "paye"]);
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  T = arr(T); const L = liste(), e = E(d), p = planDe(d, T);
  if (ou === "salle") {
    borne(L, etatBorne(d, T), T); if (p === "mini2") return L;
    const jeu = p === "joue" || p === "score" || p === "oui" ? 1 : p === "demande" ? 1 - k01(T, e.fige3, e.fige3 + 0.2) : 0, q = Math.sin(T * 11) * jeu, main = ["petits", "assis", "h1", "h2", "h3", "h4", "paye"].includes(p) ? 1 : 0.35 + 0.15 * Math.sin(T * 2.2);
    pupitre(L, tr(null, K, [0, RYK, 0]), { vitre: p === "non" ? 0.4 + 0.6 * k01(T, e.nonB - 0.1, e.nonB + 0.25) : main, or: ["assis", "h1", "h2", "h3", "h4", "paye", "oui"].includes(p) ? 1 : 0, boutons: p === "demande" ? k01(T, e.demande, e.demande + 0.12) : p === "doigt" ? 1 : 0.15, appui: p === "doigt" ? k01(T, e.appuie - 0.05, e.appuie + 0.02) : 0, manche: [q, 0.7 * Math.cos(T * 8) * jeu] });
    if (ASSIS.has(p)) tabouret(L, TAB);
  } else if (ou === "rangee") RANG.forEach((r, i) => {
    const a = e.lumieres[i] + 0.42, st = etatBorne(d, T), q = 0.9 * k01(T, a - 0.35, a - 0.12) * (1 - k01(T, a - 0.01, a + 0.06)), av = k01(T, a, a + 0.1);
    st.M = tr(tr(null, r.b, [0, RYS, 0], E_RANG), [0, 0, 0], [0.05 * q, 0, 0], [1 + 0.03 * av, 1 - 0.04 * av * (1 - k01(T, a + 0.1, a + 0.4)), 1]); st.ouv = Math.max(0.04, q); st.joues = av * (1 - k01(T, a + 0.35, a + 0.6)); st.c = ["#2C7AD8", "#8A3EC8", "#1E9A8A"][i]; st.fronton = false; st.oeil = { mode: "oeil", reg: [mel(0.7, 0.2, q), 0.2 * q], paup: av > 0.5 ? 5 : 2, rit: av > 0.5, or: false }; st.sourcil = q; st.lampe = (n) => 0.35 + 0.55 * Math.max(0, Math.sin(T * 3 - n * 0.4 - i)); borne(L, st, T);
    pupitre(L, tr(null, r.k, [0, RYK, 0]), { vitre: 0.4 + 0.6 * k01(T, e.mains[i] - 0.05, e.mains[i] + 0.1), or: 0, boutons: 0.2, appui: 0, manche: [0, 0], c: st.c });
  });
  else if (ou === "jardin") { // la planche de travers : elle tient… puis un côté lâche
    const tb = k01(T, e.tombe12, e.tombe12 + 0.14), reb = T > e.tombe12 ? 0.12 * Math.exp(-(T - e.tombe12) * 4) * Math.sin((T - e.tombe12) * 17) : 0, u = T - e.c("jardin"), m = Math.max(0, Math.sin(u * PI * 2.3)) ** 3;
    const M = tr(tr(null, [PLANCHE[0] - 1.66, PLANCHE[1] - 0.18, PLANCHE[2]], [0, 0, 0.13 - 0.02 * m - (tb * 0.4 + reb)]), [1.66, 0, 0]); bx(L, [0, 0, 0], [3.44, 0.3, 0.09], PLANCHE_C[0], "bois", undefined, M, undefined, "~planche"); bx(L, [0, 0.02, 0.048], [3.3, 0.025, 0.012], PLANCHE_C[1], "bois", undefined, M, undefined, false); for (const x of [-1.62, 1.6]) cy(L, [x, 0.02, 0.06], [0.08, 0.05, 0.08], "#8A94A4", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0.36, 0.2, 0], [0.035, 0.12, 0.035], "#C8CCD8", "metal", undefined, M, undefined, false);
  }
  return L;
}
function tabouret(L: ListeO, p: V3): void { cy(L, [p[0], H_TAB - 0.05, p[2]], [0.5, 0.1, 0.5], "#FF5CA8", "cuir", undefined, null, undefined, "tabouret"); cy(L, [p[0], H_TAB - 0.12, p[2]], [0.54, 0.05, 0.54], "#E8B24A", "metal", undefined, null, undefined, false); cy(L, [p[0], 0.2, p[2]], [0.1, 0.36, 0.1], "#C8CCD8", "metal", undefined, null, undefined, "tabouret"); cy(L, [p[0], 0.03, p[2]], [0.44, 0.06, 0.44], "#C8CCD8", "metal", undefined, null, undefined, false); }

/** Confettis de lumière : ils tombent du plafond en tournant. */
function confettis(L: ListeO, T: number, t0: number, n = 150): void {
  const C = ["#5CFFE0", "#FF7AC8", "#FFD23E", "#9A8AFF", "#FFFFFF", "#7CF08A"];
  for (let i = 0; i < n; i++) { const a = alea(i * 3), t1 = t0 + 0.9 * alea(i * 5), u = T - t1; if (u < 0) continue; const x0 = -3.6 + 7.4 * a, z = -3.4 + 6.6 * alea(i * 7), y = PLAF - 0.1 - 2.0 * u - 0.5 * Math.min(u, 0.6); if (y < 0.04) { bx(L, [x0, 0.03, z], [0.11, 0.02, 0.07], C[i % 6], "lum", [0, i, 0], null, 0.75, false); continue; } bx(L, [x0 + 0.22 * Math.sin(u * 3.1 + i), y, z + 0.14 * Math.cos(u * 2.7 + i)], [0.13, 0.02, 0.085], C[i % 6], "lum", [u * 5 + i, i, u * 3.4], null, 1.05, false); }
}
/** L'horloge : une heure en quatre images (elle tourne toute seule entre deux coupes). */
function horloge(L: ListeO, d: Donnees, T: number): void { const p = planDe(d, T), i = HEURES.indexOf(p as never), m = i >= 0 ? Math.floor(mel([5, 20, 35, 50][i], [12, 28, 44, 60][i], bornee((T - E(d).c(HEURES[i])) / (E(d).fc(HEURES[i]) - E(d).c(HEURES[i]))))) : ["tousse", "effet", "poitrine", "nael", "retourne", "connait", "paye", "sien", "pansements", "tend", "cabanes"].includes(p) ? 60 : 0; cy(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] - 0.05], [1.36, 0.12, 1.36], "#171028", "lisse", [PI / 2, 0, 0], null, undefined, false); pq(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.03], [1.26, 1.26], texHorloge(4 + (m >= 60 ? 1 : 0), m % 60), { brut: 1.0, alpha: true }); }

const memoL = new WeakMap<Donnees, { k: string; l: Lueur[] }>();
/** Toutes les lumières flottantes de l'image (dessinées dans Decor.tsx). */
export function lueurs(d: Donnees, T: number, cam: Cam): Lueur[] { T = arr(T); const k = `${T}|${cam.pos.join()}`, m = memoL.get(d); if (m && m.k === k) return m.l; const L = liste(), G: Lueur[] = []; vie(L, G, d, T, cam); memoL.set(d, { k, l: G }); return G; }
function vie(L: ListeO, G: Lueur[], d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = planDe(d, T), q = boules(d, T, cam); G.push(...q.l); for (const b of q.b) dessineBoule(L, b, T, cam.pos);
  if (p === "gomme" || p === "mini1") { const f = FENTE_M(etatBorne(d, T)), a = p === "mini1" ? ([0.62, 1.52, 2.05] as V3) : MAIN0_, B = q.b[0]; if (p === "mini1" || T < e.clac) { if (B) { const l = Math.hypot(f[0] - a[0], f[1] - a[1], f[2] - a[2]), q = 0.92 * B.r * (B.s?.k ?? 1) / l, bout = (s: number): V3 => [B.p[0] + s * q * (f[0] - a[0]), B.p[1] + s * q * (f[1] - a[1]), B.p[2] + s * q * (f[2] - a[2])]; gomme(L, G, a, bout(-1), T, { mou: 0.02 }); gomme(L, G, bout(1), f, T, { mou: 0.02 }); } } else gomme(L, G, a, [f[0] + 0.5, f[1], f[2] + 0.2], T, { lache: bornee((T - e.clac) / 0.16) }); }
  if (p === "battu" || p === "lumieres" || p === "crie" || p === "inconnu") confettis(L, T, e.battu + 0.05);
  // la lumière qu'avale la borne : petites étincelles qui filent dans la fente
  if (p === "debarras") { const f = FENTE_M(etatBorne(d, T)), u = T - e.rote; for (let i = 0; i < 14; i++) if (u > 0 && u < 0.8) { const a = alea(i) * 6.28, r = (0.4 + 0.8 * alea(i * 3)) * (1 - Math.exp(-u * 4)); sp(L, [f[0] + 0.45 * u + 0.5 * r * Math.sin(a), f[1] + 0.3 * u + 0.6 * r * Math.cos(a), f[2] + 0.9 * r], [0.07, 0.07, 0.07], "#DCEBFF", "lum", undefined, null, 1.3 * (1 - u / 0.8)); } }
}
/** Le plafond est-il dans l'image ? */
const voitPlafond = (c: Cam): boolean => { const h = Math.hypot(c.look[0] - c.pos[0], c.look[2] - c.pos[2]), a = Math.atan2(c.look[1] - c.pos[1], h) + (c.fov * PI) / 360; return c.pos[1] + Math.tan(Math.min(1.4, a)) * (c.pos[2] - MUR.z0) > PLAF - 0.2; };
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  T = arr(T); const L = liste(), p = planDe(d, T), G: Lueur[] = []; vie(L, G, d, T, cam);
  if (ou === "salle") horloge(L, d, T);
  if ((ou === "salle" || ou === "rangee") && voitPlafond(cam)) { const R = liste(); fondre(R, L); fondre(R, mobile(d, T, ou)); for (const a of acteurs(d, T)) personnage(R, a, T); fondre(L, refleter(R)); }
  if (ou === "jardin") touffes(L, 0, 4.4, 8, 1.6, 26, T, "#86B84E", 0, 33);
  void fen; void lieuDe; void S; return L;
}
export type { M4 };
