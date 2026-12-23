/**
 * Bruitages du lieu « voyage » : une ambiance par décor (limitée à ses plans, avec fondus), les gestes calés sur les mots et sur la mise en scène,
 * le papillon, l'abeille, les lettres du nom qui tombent puis s'allument. Aucun mot. La musique est posée au mixage : jamais ici.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { bornes } from "../../temps";
import { COUPE, K, deb, type Seg } from "./coupe";
import { AFF, AVANT_NOM } from "./decor-presse";
import DUREES from "./durees.json";
import { SAUTS, TOMBE, coupsDe, decroche } from "./jeu";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/ali-voyage/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), i0 = (s: Seg) => COUPE.findIndex((x) => x[0] === s);
  const FINS: number[] = [bornes(d, "village")[1], bornes(d, "presse")[1], bornes(d, "annonce")[1]];
  /** Fin d'un plan : début du suivant, ou fin du passage. */
  const z = (s: Seg) => { const n = COUPE[i0(s) + 1], t = n ? deb(d, n[0]) : 1e9; return Math.min(t, ...FINS.filter((f) => f > a(s) + 0.05)); };
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number; bord?: number } = {}) => {
    const bord = Math.min(o.bord ?? 1e9, ...FINS.filter((f) => f > t).map((f) => f + 0.25)), dur = Math.min(o.duree ?? DUREES[n], DUREES[n], bord - t);
    if (dur < 0.08) return;
    c.hit(src(n), t, Math.min(vol, 0.68), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  /** Ambiance en boucle, du plan `de` à la fin du plan `au`, au gain `g`. */
  const amb = (n: Nom, de: Seg, au: Seg, g: number, entree = 0.12, sortie = 0.12) => { const t0 = a(de), t1 = z(au), pts: Pt[] = [[t0 - 0.04, 0], [t0 + entree, g], [Math.max(t0 + entree + 0.02, t1 - sortie), g], [t1 + 0.04, 0]]; c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[3][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[3][0] }); };
  amb("amb-maison", "VOY-01", "VOY-03", 0.5, 0.3); amb("amb-piste", "VOY-04", "VOY-04", 0.6); amb("amb-piste", "VOY-06", "VOY-06", 0.5); amb("amb-orage", "VOY-07", "VOY-07", 1, 0.03, 0.05); amb("amb-piste", "VOY-08", "VOY-10", 0.5); amb("amb-surplus", "VOY-11", "VOY-12", 0.55); amb("amb-cabine", "VOY-13", "VOY-13", 0.55); amb("amb-village", "VOY-14", "VOY-16", 0.6, 0.12, 0.3);
  amb("amb-rue", "VOY-20", "VOY-20", 0.5, 0.2); amb("amb-presse", "VOY-22", "VOY-25", 0.6); amb("amb-reve", "VOY-26", "VOY-27", 0.6, 0.5); amb("amb-calme", "VOY-30", "VOY-31", 0.6, 0.3); amb("amb-calme", "VOY-32", "VOY-35", 0.35, 0.1, 0.4);

  // ------------------------------------------------------------------ 1960
  S("fente", a("VOY-01") + 0.02, 0.44); S("paillasson", a("VOY-01") + 0.84, 0.4);
  S("deplie", a("VOY-02") + 0.35, 0.36); S("tape", a("VOY-02") + 1.75, 0.2);
  S("deplie", a("VOY-03") + 0.05, 0.2, { duree: 0.6 });
  S("rafale", k.souci - 0.5, 0.36); S("valise", k.gros + 0.42, 0.34); S("helice", k.souci - 0.1, 0.3, { bord: z("VOY-04") });
  for (const s of ["VOY-21"] as Seg[]) coupsDe(d, s).forEach((x, i) => S(i % 2 ? "direct-2" : "direct", x.t - 0.01, 0.26 + 0.14 * (x.force ?? 1)));
  S("clameur", a("VOY-05") + 0.05, 0.24, { bord: z("VOY-05") }); for (let t = a("VOY-05") + 1 / SAUTS; t < z("VOY-05") - 0.08; t += 1 / SAUTS) S("pas", t - 0.01, 0.34); S("pas", k.personne + 0.22, 0.16);
  S("helice", a("VOY-06") + 0.02, 0.34, { bord: z("VOY-06") }); S("coeur", k.bleue - 0.2, 0.46, { bord: z("VOY-06") }); S("grelotte", k.bleue - 0.1, 0.26, { bord: z("VOY-06") });
  S("tonnerre", a("VOY-07") + 0.1, 0.5, { bord: z("VOY-07") + 0.35, duck: 0.2 }); S("tasses", a("VOY-07"), 0.46, { bord: z("VOY-07") + 0.1, duck: 0.2 }); S("valise", a("VOY-07") + 0.78, 0.4); S("oh", a("VOY-07") + 0.2, 0.26, { bord: z("VOY-07") });
  for (let i = 0; i < 4; i++) S("pas", a("VOY-08") + 0.15 + i * 0.52, 0.3); S("rafale", a("VOY-08") + 0.3, 0.22);
  S("billet", k.lacher + 0.02, 0.4); S("corbeille", k.lacher + 0.62, 0.42);
  S("pas", a("VOY-10") + 0.08, 0.28); S("pas", a("VOY-10") + 0.42, 0.28); S("tape", k.arrive - 0.02, 0.38); S("oiseaux", k.arrive + 0.35, 0.16);
  S("sonnette", a("VOY-11") + 0.06, 0.4); for (let i = 0; i < 4; i++) S("pas", a("VOY-11") + 0.4 + i * 0.42, 0.28); S("craquement", k.surplus + 0.1, 0.22);
  S("parachute", a("VOY-12") + 0.16, 0.6, { duck: 0.2 }); S("tape", a("VOY-12") + 0.62, 0.34);
  S("sangle", a("VOY-13") + 0.3, 0.36); S("cuillere", a("VOY-13") + 0.1, 0.2); S("sangle", k.avec, 0.3);
  S("poignee", k.serre - 0.03, 0.42); S("poignee", k.mains - 0.02, 0.36); S("bravos", a("VOY-14") + 0.1, 0.14, { duree: 1.6 });
  S("epingle", k.pins - 0.42, 0.34); S("epingle", k.pins - 0.02, 0.44); S("oiseaux", k.parle + 0.4, 0.14);
  S("bravos", a("VOY-16") + 0.05, 0.3); S("clameur", k.maire - 0.1, 0.36); S("feuilles", k.maire, 0.18);

  // ------------------------------------------------------------------ Le gamin qui parlait trop
  S("course", a("VOY-20"), 0.24, { bord: z("VOY-20") });
  for (let i = 0; i < AFF.n; i++) { const t = a("VOY-20") - 0.75 + i * 0.4; if (t > a("VOY-20") - 0.05 && t < z("VOY-20") - 0.1) { S("affiche", t, 0.42); if (t + 0.3 < z("VOY-20")) S("tampon", t + 0.3, 0.34); } }
  S("chute", TOMBE(d) + 0.68, 0.5, { bord: z("VOY-21") + 0.25 }); S("clameur", TOMBE(d) + 0.1, 0.34, { bord: z("VOY-21") + 0.2 });
  S("micros", a("VOY-22"), 0.4); for (const t of [0.15, 0.8, 1.25]) S("flash", a("VOY-22") + t, 0.26);
  S("feuilles", a("VOY-23") + 0.02, 0.42); S("crayon", a("VOY-23") + 0.1, 0.26); for (const t of [0.4, 1.1, 1.9]) S("flash", a("VOY-23") + t, 0.2); S("micros", a("VOY-23") + 1.0, 0.26);
  S("crayon", a("VOY-24"), 0.5); S("flash", k.vante - 0.05, 0.3);
  S("montee", k.grand - 1.05, 0.32); S("tape", k.lui - 0.06, 0.4); S("flash", k.lui + 0.05, 0.28);
  S("eclosion", k.flotte - 0.6, 0.5, { duck: 0.25 }); S("ailes", k.flotte + 0.2, 0.4, { bord: z("VOY-26") + 0.2 }); S("oh", k.flotte + 0.1, 0.22);
  S("abeille", a("VOY-27"), 0.2, { duree: 0.5 }); S("rate", a("VOY-27") + 0.05, 0.34); S("piqure", k.pique, 0.5, { duck: 0.2 }); S("abeille", k.abeille - 0.62, 0.24, { duree: 0.68 }); S("piqure", k.abeille + 0.02, 0.62, { duck: 0.15, fade: 0.2 });

  // ------------------------------------------------------------------ Le lendemain
  S("tictac", a("VOY-30") + 0.1, 0.26); S("flash", a("VOY-30") + 1.2, 0.14); S("crayon-doux", a("VOY-31") + 0.15, 0.32); S("craquement", a("VOY-31") + 1.7, 0.14);
  S("craquement", a("VOY-32") + 0.5, 0.2); S("pas", a("VOY-32") + 1.2, 0.18);
  for (const l of AVANT_NOM) { const t0 = decroche(d, l.i), tf = Math.sqrt((2 * (l.y - 0.62)) / 11); S("decroche", t0 - 0.1, 0.24); S((["lettre", "lettre-2", "lettre-3"] as const)[l.i % 3], t0 + tf, l.i < 10 ? 0.26 : 0.42, { bord: z("VOY-33") + (l.i < 10 ? 0.3 : 0.6) }); }
  S("accroche", k.maintenant + 0.2, 0.46); S("lumieres", k.muhammad - 0.02, 0.44, { duck: 0.2 }); S("montee", k.muhammad - 0.9, 0.16);
  return valides(c.sons);
}
