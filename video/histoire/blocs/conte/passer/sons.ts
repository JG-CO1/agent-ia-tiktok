/**
 * « J'passe TOUT » (passer) — bande son. Règle : le bouton est en VERRE (il tinte, il décompte), le saut est toujours LE MÊME son : la paume, la bande qui
 * file, tout se repose d'un cran. Chez Papy, la musique de marque s'éteint presque et il ne reste que l'horloge ; après le saut, plus rien. Sur la scène,
 * silence complet : un grelot, une seule paire de mains. Un seul appel de musique (version rapide). Bruitages synthétisés (video/public/sfx/passer/,
 * src/audio/synth-passer.ts), aucun mot.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/passer/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const MAXI: Record<string, number> = { rideau: 0.62, projo: 0.62, confettis: 0.46, "foule-oh": 0.32, salve: 0.32, bravo: 0.28, cris: 0.24, chute: 0.46, camion: 0.36, rebond: 0.5, hennit: 0.26, douche: 0.2, tele: 0.2, bise: 0.32, lama: 0.4, grelot: 0.5, clap: 0.5, saut: 0.5, "saut-b": 0.5, "saut-c": 0.5, grillons: 0.2, tremble: 0.24, souvenir: 0.26, "souvenir-b": 0.3 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsPasser(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, MAXI[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** décompte 3, 2, 1, prêt (mêmes instants que le chiffre dans le bouton) */
  const compte = (prete: number, pas: number, v = 0.3, des = 3) => { for (let k = des; k >= 1; k--) J(`bip-${k}`, prete - k * pas, v); J("pret", prete, v * 0.9); };
  /** LE saut : la paume, la bande, tout se repose (saut = appui + 4 images) */
  const passe = (a: number, n: "saut" | "saut-b" | "saut-c", v = 0.5) => { J("fouet", a - 0.28, 0.2); J("appui", a - 0.01, 0.42, { duck: 0.3 }); J(n, a - 0.03, v, { duck: 0.3 }); };
  const eff = e.rideau; // le rideau

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.quoi - 0.2, q.s6p1], [e.rideau, e.rideau + 0.9], [e.jette, e.rebond + 0.6], [e.lama - 0.1, e.lama + 1.2], [e.arrive, fin]]);
  const entree = (x: number) => (x < 1.2 ? Math.max(0.55, base(x)) : base(x));
  /** silences : la scène après le tambourin, puis Papy (presque rien : 5 %), rien du tout entre le saut et sa réponse */
  const seuil = (x: number, a: number, b: number, bas: number, da = 0.35, db = 0.5) => (x < a - da ? 1 : x < a ? 1 - (1 - bas) * (1 - (a - x) / da) : x < b ? bas : Math.min(1, bas + ((1 - bas) * (x - b)) / db));
  const coupe = (x: number) => (x < eff - 0.3 ? 1 : x < eff - 0.02 ? 0 : 1);
  musiqueMarque(c, "rapide", (x) => entree(x) * coupe(x) * Math.min(seuil(x, e.grelot + 0.36, q.s7p1, 0, 0.12, 0.1), seuil(x, q.s7p1, q.s9p1, 0.08, 0.1, 0.6), seuil(x, e.saut6 - 0.05, q.s8p2 + 0.4, 0, 0.1, 0.8), seuil(x, e.saut7, e.saut7 + 0.7, 0.15, 0.1, 0.5)), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= eff - 0.3 && x < eff ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("repas", 0.5, fenetres([[-1, e.appui1, 0.34], [e.saut1 + 0.1, q.s4p1, 0.3], [q.s10p3, q.s10p6, 0.24]], fin));
  boucle("rue", 0.5, fenetres([[q.s4p1, e.appui4, 0.32], [q.s5p1, e.quoi, 0.3], [q.s10p1, q.s10p3, 0.26], [q.s11p1, e.appui7, 0.2]], fin));
  boucle("papy", 0.5, fenetres([[q.s7p1, e.appui6, 0.42], [e.saut6 + 0.25, q.s9p1, 0.5], [q.s9p1, q.s10p1, 0.3], [q.s12p1, fin + 1, 0.3]], fin));
  boucle("theatre", 0.5, fenetres([[eff + 0.3, q.s7p1, 0.34]], fin));

  // ---------------------------------------------------------------- 1 Le bouton
  J("ding", 0, 0.5); J("fouet-b", 0.04, 0.26); J("bip-2", 1.34, 0.32); J("fouet", 1.3, 0.22); J("tabouret", e.pop + 0.02, 0.36); J("ding", e.pop, 0.34); J("bip-1", 2.6, 0.3); J("fouet", q.s1p3 - 0.04, 0.2); J("pret", 4.1, 0.3); J("fouet-b", q.s1p4 + 0.05, 0.2); J("assiette", q.s1p4 + 0.9, 0.12); J("album", q.s1p5 + 0.02, 0.34); J("page", q.s1p5 + 0.95, 0.24); J("bailler", e.reveil + 0.05, 0.2);
  // ---------------------------------------------------------------- 2 Comme sur les pubs
  J("fouet", q.s2p1 - 0.04, 0.16); J("laine", q.s2p1 + 0.12, 0.26); J("fouet", e.penche1 - 0.02, 0.24); J("ding", e.penche1 + 0.14, 0.2); J("fouet-b", e.penche2 - 0.02, 0.26); J("ding", e.penche2 + 0.18, 0.22); compte(e.appui1 - 0.28, 0.42, 0.34); passe(e.appui1, "saut");
  // ---------------------------------------------------------------- 3 Le dessert
  J("assiette", e.saut1 + 0.42, 0.24); J("creme", e.saut1 + 0.7, 0.2); J("fouet", q.s3p2 - 0.04, 0.16); J("creme", e.nez + 0.2, 0.34); J("tabouret", e.nez + 0.95, 0.18);
  // ---------------------------------------------------------------- 4 J'passe TOUT
  for (let k = 0; k < 5; k++) J(k % 2 ? "pas-b" : "pas-a", q.s4p1 + 0.12 + 0.36 * k, 0.2); J("roucoule", q.s4p1 + 0.25, 0.12); J("tout", e.tout - 0.1, 0.4);
  J("clochette", q.s4p2 + 0.02, 0.28); compte(e.appui2 - 0.2, 0.36, 0.22, 2); passe(e.appui2, "saut-b"); J("baguettes", e.saut2 + 0.1, 0.4); J("lacet", q.s4p3 + 0.12, 0.2); compte(e.appui3 - 0.2, 0.3, 0.2, 2); passe(e.appui3, "saut-c"); J("lacet", e.saut3 + 0.04, 0.3); J("chute", e.chute - 0.04, 0.46, { duck: 0.35 });
  J("ding", q.s4p4 + 0.05, 0.18); J("ressort", q.s4p4 + 0.3, 0.16); J("galop", e.cheval - 0.05, 0.36); J("hennit", e.cheval + 0.35, 0.2, { duree: 0.7 }); J("pret", e.appui4 - 0.3, 0.24); passe(e.appui4, "saut"); J("bonnet", e.saut4 + 0.16, 0.3); J("grillons", e.saut4 + 0.12, 0.2, { duree: Math.max(0.4, q.s5p1 - e.saut4 - 0.1) });
  // ---------------------------------------------------------------- 5 C'est oui
  J("ding", q.s5p1 + 0.02, 0.2); compte(e.appui5 - 0.2, 0.34, 0.24); passe(e.appui5, "saut-b"); J("affiche", e.saut5 + 0.14, 0.28); J("cris", e.saut5 + 0.2, 0.22); J("bravo", e.saut5 + 0.3, 0.26); J("bravo", q.s5p2 + 0.1, 0.18); J("fouet", q.s5p3 - 0.04, 0.2); J("retour", e.quoi + 0.02, 0.3); J("fouet-b", eff - 0.62, 0.22, { duree: 0.3 });
  // ---------------------------------------------------------------- 6 La scène : le rideau, le projecteur, la salle… puis rien
  J("rideau", eff, 0.62, { duck: 0.2 }); J("projo", e.projo - 0.02, 0.6, { duck: 0.25 }); J("confettis", e.projo + 0.02, 0.44, { duck: 0.3 }); J("salve", e.projo + 0.12, 0.3); J("foule-oh", q.s6p2 + 0.02, 0.3); J("tremble", q.s6p2 + 0.25, 0.22); J("fouet", q.s6p3 - 0.02, 0.2); J("goutte", q.s6p3 + 0.55, 0.32); J("goutte", q.s6p3 + 0.95, 0.24); J("tambourin", q.s6p4 + 0.06, 0.38);
  J("grelot", e.grelot + 0.45, 0.5, { duck: 0.1, duree: 0.75 }); J("clap", e.clap - 0.01, 0.48, { duck: 0.1 });
  // ---------------------------------------------------------------- 7 Papy
  J("souvenir", q.s7p1 + 0.1, 0.24); J("tasse", q.s7p1 + 0.5, 0.12); J("ressort", e.tourne + 0.1, 0.14); J("laine", e.pose - 0.05, 0.3); J("ding", e.pose + 0.4, 0.09); J("coeur", q.s7p2 + 0.2, 0.26); J("coeur", q.s7p2 + 1.15, 0.24); J("fouet", e.part + 0.1, 0.12); J("coeur", e.part + 0.3, 0.3);
  J("appui", e.appui6 - 0.01, 0.4, { duck: 0.3 }); J("saut-c", e.appui6 - 0.03, 0.36, { duck: 0.3 }); J("souvenir-b", e.saut6 + 0.14, 0.28); J("tele", e.saut6 + 0.3, 0.12); J("tac", e.saut6 + 0.8, 0.26);
  // ---------------------------------------------------------------- 8 Qu'une fois
  J("tele", q.s8p1 + 0.3, 0.07, { duree: 1.6 }); J("ressort", q.s8p1 + 0.1, 0.12); J("tic", q.s8p2 + 0.1, 0.2); J("laine", e.epaule - 0.03, 0.32); J("tac", q.s8p4 + 0.1, 0.22); J("coeur", q.s8p4 + 0.3, 0.3);
  // ---------------------------------------------------------------- 9 Y'en a PAS
  J("fouet", e.derriere - 0.1, 0.26); J("canape", e.derriere + 0.06, 0.36); J("fouet", e.cote2 - 0.2, 0.24); J("canape", e.cote2 + 0.2, 0.32); J("plaid", e.souleve - 0.04, 0.42); J("ding", q.s9p3 + 0.12, 0.26); J("retour", t(d, 8, 9) + 0.05, 0.22); J("attrape", e.attrape - 0.01, 0.42, { duck: 0.3 });
  // ---------------------------------------------------------------- 10 Balancé ; il écoute ; le lama
  J("fenetre", q.s10p1 + 0.02, 0.3); J("jet", e.jette - 0.06, 0.42); J("camion", q.s10p2 - 0.25, 0.34); J("rebond", e.rebond - 0.01, 0.48, { duck: 0.3 }); J("bip-2", e.rebond + 0.42, 0.24); J("page", q.s10p3 + 0.05, 0.28); J("assiette", q.s10p3 + 0.7, 0.12); for (const k of [0, 1, 2]) J("page", q.s10p4 + 0.1 + 0.7 * k, 0.26 - 0.03 * k); J("laine", e.photo - 0.2, 0.22);
  J("photo", q.s10p6 - 0.03, 0.4, { duck: 0.35 }); J("anneaux", q.s10p6 + 0.06, 0.28); J("douche", q.s10p6 + 0.05, 0.18, { duree: q.s11p1 - q.s10p6 - 0.05 }); J("lama", e.lama + 0.1, 0.36); J("mache", e.macher - 0.05, 0.34);
  // ---------------------------------------------------------------- 11 À mon tour
  J("roucoule", q.s11p1 + 0.35, 0.16); J("laine", q.s11p1 + 0.12, 0.2); J("fouet", q.s11p1 + 1.5, 0.12); J("ding", e.sien - 0.01, 0.44); J("bip-3", e.sien + 0.4, 0.26); J("bip-2", e.appui7 - 1.05 - 0.75, 0.26); J("bip-1", e.appui7 - 1.05, 0.28); J("pret", e.appui7 - 0.3, 0.3); passe(e.appui7, "saut-b"); J("bise", e.saut7 + 0.06, 0.32); J("rire", e.rit + 0.02, 0.26);
  // ---------------------------------------------------------------- 12 Et toi, frérot ?
  J("fouet", q.s12p1 - 0.04, 0.16); J("tasse", q.s12p1 + 0.4, 0.14); J("fouet", e.arrive - 0.04, 0.22); J("ding", e.arrive + 0.1, 0.3); compte(e.pousse - 0.22, 0.4, 0.28); J("pousse", e.pousse - 0.05, 0.44, { duck: 0.3 }); J("fin", fin - 0.95, 0.26);
  return valides(c.sons);
}
