/**
 * « Le contrôle technique des excuses » (humour) — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts), très discrète : un coussin majeur léger, des « ticks » d'administration,
 * un rien de tension pendant le craquage, un arpège joyeux pour « innocent », puis plus rien de sucré dès la facture.
 * Bruitages synthétisés (video/public/sfx/excuses/, src/audio/synth-excuses.ts) calés sur les événements de l'histoire (eux-mêmes calés sur les MOTS de la voix, jamais sur des temps fixes).
 * La vedette est le tampon « KA-TCHONK » : il grossit d'infraction en infraction, le 5e est géant, le 6e est une rafale ; le compteur fait « di-ding » à chaque fois, l'imprimante sort une copie.
 * Les sons soutenus (sifflet, klaxons) restent à 0,35 de volume au plus.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { STEM, chef, duree, lire, valides, type Pt } from "../numbers";
import { E, arriveesFile, gags, impression } from "./histoire";

const O = (n: string) => `sfx/excuses/${n}.wav`;
/** Avance du « ka » sur le « tchonk » dans les fichiers tampon-1/2/3 (cf. AVANCE_TAMPON de synth-excuses.ts). */
const AVANCE = 0.075;
const PLAFOND: Record<string, number> = { [O("sifflet")]: 0.35, [O("klaxon")]: 0.35, [O("klaxon-long")]: 0.35, [O("frein")]: 0.4 };

export function sonsExcuses(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = E({ data });
  const c = chef(m, d);
  const ev = d.ev;
  const fin = d.fin;
  const H = (n: string, t: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t < 0 || t >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t);
    c.hit(src, t, Math.min(vol, PLAFOND[src] ?? 1), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };

  // ---------------------------------------------------------------- Ambiance et musique (très discrètes)
  c.piste(O("ville"), 0.8, 0.55, () => 0.16, { periode: 8 });
  const NIV: Pt[] = [[0, 0.36]];
  const P = (stem: string, gain: number, pts: Pt[]) => c.piste(STEM(stem), gain, 0.6, (t) => lire(pts, t), { niveau: NIV });
  // coussin majeur : présent, s'efface pendant le craquage, revient pour « innocent », se coupe NET sur la facture
  P("pad-majeur", 0.9, [[0, 0], [1.2, 0.5], [ev.s5 - 0.5, 0.5], [ev.s5, 0.12], [ev.s6 - 0.3, 0.12], [ev.vert, 0.7], [ev.retourne, 0.6], [ev.verso + 0.02, 0], [ev.s8, 0], [ev.s8 + 0.6, 0.35], [fin - 0.4, 0.35], [fin, 0.2]]);
  // les « ticks » de l'administration : dès le compteur, plus serrés à chaque infraction
  P("ticks", 0.8, [[ev.compteur - 0.2, 0], [ev.compteur + 0.3, 0.35], [ev.t3, 0.45], [ev.t5, 0.6], [ev.s5 - 0.2, 0.7], [ev.s5 + 0.1, 0], [ev.s6, 0], [ev.s6 + 0.2, 0.55], [ev.vert - 0.05, 0.55], [ev.vert + 0.05, 0], [ev.s7, 0], [ev.verso + 0.3, 0.4], [ev.sort, 0.4], [ev.sort + 0.4, 0]]);
  // la colère monte
  P("tension", 0.8, [[ev.s4, 0], [ev.t6, 0.3], [ev.s5, 0.55], [ev.finCri, 0.6], [ev.finCri + 0.25, 0], [ev.verso, 0], [ev.machoire, 0.4], [ev.regard, 0.4], [ev.regard + 0.4, 0]]);
  // « conducteur innocent » : arpège joyeux, coupé net quand il retourne la feuille
  P("arpege-majeur", 0.85, [[ev.vert - 0.05, 0], [ev.vert + 0.2, 0.75], [ev.retourne, 0.6], [ev.verso + 0.02, 0]]);

  // ---------------------------------------------------------------- 1 Le contrôle : sifflet, barrière, frein, moteur
  H("sifflet", 0.06, 0.35, { duck: 0.3 });
  H("barriere", 0.12, 0.6);
  H("frein", Math.max(0, ev.arret - 0.62), 0.4);
  H("moteur", ev.moteur - 1.95, 0.5, { duck: 0.5 });
  H("compteur", ev.compteur, 0.5);
  H("whoosh", ev.compteur - 0.12, 0.25);

  // ---------------------------------------------------------------- Les 8 tampons (+ le sceau du certificat)
  for (const g of gags(ev)) {
    if (g.doux) {
      H("tampon-doux", g.t - 0.01, 0.75);
      continue;
    }
    // coups d'élan (rebonds du 4e, rafale du 6e)
    g.coups.slice(0, -1).forEach((t, i) => H("tampon-leger", t - 0.005, 0.5 + 0.05 * i));
    const niv = g.geant ? 3 : g.k <= 2 ? 1 : 2;
    const vol = g.geant ? 1 : Math.min(1, 0.72 + 0.04 * g.k);
    if (g.geant) H("souffle", g.t - 0.75, 0.45);
    else H("whoosh", g.t - 0.3, 0.22, { duree: 0.3 });
    H(`tampon-${niv}`, g.t - AVANCE, vol);
    // le compteur s'incrémente, l'imprimante sort la copie
    H("compteur", g.t + 0.16, 0.5);
    const t0 = g.k === 2 ? ev.depuis - 0.05 : g.d1 + 0.05;
    if (g.k >= 2 && g.k <= 7) H("imprimante", t0, 0.32, { duck: 0.55 });
  }
  void impression;

  // ---------------------------------------------------------------- 2 « Article douze » : la banderole tombe
  H("article", ev.article - 0.3, 0.6);
  // ---------------------------------------------------------------- 3 Le chien, le téléphone
  H("bulle", ev.bulle, 0.5);
  H("bulle-eclate", ev.bullePop, 0.6);
  H("couic", ev.telephone, 0.4);
  // ---------------------------------------------------------------- 4 Le feu rouge, témoin
  H("lueur", ev.tres - 0.15, 0.3, { duck: 0.4 });
  H("feu-grince", ev.penche, 0.5);
  // ---------------------------------------------------------------- 5 La file s'impatiente ; le classeur des assurances (vide)
  for (const t of arriveesFile) if (t > 1 && t < fin - 4) H("frein", t + 2.35, 0.12, { duree: 0.7, duck: 0.4 });
  H("klaxon", ev.klaxon1, 0.35);
  H("papier", ev.classeur, 0.35);
  H("classeur", ev.ouvre, 0.6);
  // ---------------------------------------------------------------- 6 Le craquage : la pile s'envole, les oiseaux aussi
  H("souffle", ev.souffle - 0.1, 0.5, { duck: 0.3 });
  H("papiers", ev.souffle, 0.55, { duck: 0.3 });
  H("oiseaux", ev.souffle + 0.12, 0.5, { duck: 0.3 });
  // ---------------------------------------------------------------- 7 L'ordinateur : analyse, « innocent », certificat
  H("bip", ev.s6 - 0.42, 0.25);
  H("analyse", ev.s6 - 0.22, 0.3, { duck: 0.5 });
  H("clavier", ev.resultat - 0.5, 0.3, { duck: 0.5 });
  H("jingle-innocent", ev.vert, 0.6, { duck: 0.35 });
  H("confettis", ev.vert + 0.04, 0.55, { duck: 0.3 });
  H("imprimante", ev.certSort, 0.4, { duck: 0.5 });
  H("papier", ev.donne, 0.4);
  H("papier", ev.pris - 0.1, 0.35);
  // ---------------------------------------------------------------- 8 Le verso : la facture
  H("papier", ev.retourne, 0.5);
  H("caisse", ev.verso - 0.05, 0.7);
  H("machoire", ev.machoire - 0.05, 0.6, { duck: 0.3 });
  H("klaxon-long", ev.klaxon2, 0.3);
  H("pop", ev.regard, 0.25);
  // ---------------------------------------------------------------- 9 Il rentre à pied
  H("portiere", ev.sort, 0.55);
  H("portiere", ev.dehors + 0.35, 0.6);
  // deux pas, il s'arrête et se retourne (« Ne me parlez plus jamais. »), puis il repart pour de bon (cf. marche() de histoire.ts)
  H("pas-a", ev.dehors + 0.14, 0.5);
  H("pas-b", ev.dehors + 0.46, 0.5);
  const repart = ev.dehors + Math.max(1.1, ev.fuite - 0.72 - ev.dehors);
  for (let i = 0; i < 12; i++) {
    const t = repart + 0.12 + i * 0.35;
    if (t > fin - 0.3) break;
    H(i % 2 ? "pas-b" : "pas-a", t, Math.max(0.1, 0.45 - 0.035 * i));
  }

  return valides(c.sons);
}
