/**
 * « Bruits phonk » — horloge rythmique commune aux images et aux sons (aucune dépendance : fonctions pures).
 *  - grille 1 : le groove tombe sur « tout » (mot 0,19) à 140 BPM, ralentit en rampe (140 → 70 BPM sur 4 temps) à « plus la musique
 *    devenait lente », puis tient à 70 BPM ;
 *  - grille 2 : le groove revient à 140 BPM sur « explosé » (mot 5,13) ;
 *  - bips : un « bip » tous les 0,6 s, du premier cowbell (« revenait toujours ») jusqu'à « repart » où il s'emballe.
 * Les motifs (en temps, dans une mesure de 4 temps ; groove = 2 mesures) sont dupliqués dans src/audio/synth-bruitsphonk.ts : à
 * garder identiques. Les instants viennent des mots (`mot(scène, k)`), jamais de temps fixes.
 */
export const BPM0 = 140;
export const BPM1 = 70;
/** temps de la rampe de ralentissement : de B0 (inclus) à B1 */
export const B_RAMP0 = 24;
export const B_RAMP1 = 28;
export const D_RAMP = ((B_RAMP1 - B_RAMP0) * 60) / ((BPM0 + BPM1) / 2);

export const KICK_A = [0, 1.5, 2.5];
export const KICK_B = [0, 1.5, 2.5, 3.5];
export const CLAP = [1, 3];
export const COW_FORT = [0, 1.5, 2.5, 3.5];
export const COW_FAIBLE = [0.5, 1, 2, 3];
export const PERIODE_BIP = 0.6;

export type Grille = { tg: number; rampe: boolean };
const sp0 = 60 / BPM0;
const sp1 = 60 / BPM1;

/** instant (s) du temps `b` (battements depuis la chute) */
export function tBeat(b: number, g: Grille): number {
  if (!g.rampe) return g.tg + b * sp0;
  const t0 = g.tg + B_RAMP0 * sp0;
  if (b <= B_RAMP0) return g.tg + b * sp0;
  if (b >= B_RAMP1) return t0 + D_RAMP + (b - B_RAMP1) * sp1;
  const bp = b - B_RAMP0; // battements écoulés dans la rampe : (140 τ - 35 τ²/D) / 60
  const a = 35 / D_RAMP;
  const tau = (BPM0 - Math.sqrt(BPM0 * BPM0 - 4 * a * 60 * bp)) / (2 * a);
  return t0 + tau;
}
/** temps (fractionnaire) à l'instant T */
export function beatAt(T: number, g: Grille): number {
  if (!g.rampe) return (T - g.tg) / sp0;
  const t0 = g.tg + B_RAMP0 * sp0;
  if (T <= t0) return (T - g.tg) / sp0;
  const t1 = t0 + D_RAMP;
  if (T >= t1) return B_RAMP1 + (T - t1) / sp1;
  const tau = T - t0;
  return B_RAMP0 + (BPM0 * tau - (35 * tau * tau) / D_RAMP) / 60;
}
/** tempo (BPM) à l'instant T */
export function bpmAt(T: number, g: Grille): number {
  if (!g.rampe) return BPM0;
  const t0 = g.tg + B_RAMP0 * sp0;
  if (T <= t0) return BPM0;
  if (T >= t0 + D_RAMP) return BPM1;
  return BPM0 - ((BPM0 - BPM1) * (T - t0)) / D_RAMP;
}

export type Frappe = { t: number; v: number; k: "kick" | "bass" | "cow" | "clap" | "hat" | "bip" };

/** frappes du groove entre les temps `b0` (inclus) et `b1` (exclu) de la grille. */
export function groove(g: Grille, b0: number, b1: number, v = 1, soloA = false): Frappe[] {
  const out: Frappe[] = [];
  const nMes = Math.ceil(b1 / 4);
  for (let m = Math.floor(b0 / 4); m < nMes; m++) {
    const noyau = soloA || m % 2 === 0 ? KICK_A : KICK_B;
    const ajoute = (offs: number[], k: Frappe["k"], vol: number) => {
      for (const o of offs) {
        const b = m * 4 + o;
        if (b >= b0 && b < b1) out.push({ t: tBeat(b, g), v: vol * v, k });
      }
    };
    ajoute(noyau, "kick", 1);
    ajoute(noyau, "bass", 1);
    ajoute(CLAP, "clap", 0.8);
    ajoute(COW_FORT, "cow", 0.9);
    ajoute(COW_FAIBLE, "cow", 0.4);
  }
  return out.sort((a, b) => a.t - b.t);
}

/** enveloppe d'une série de frappes : exp(-(T - t)/tau) de la plus récente (déjà commencée), en tenant compte de l'amplitude. */
export function enveloppe(liste: Frappe[], T: number, tau: number, fenetre = 6): number {
  let m = 0;
  // la liste est triée : on remonte depuis la dernière frappe passée
  let lo = 0;
  let hi = liste.length - 1;
  let idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (liste[mid].t <= T) {
      idx = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  for (let i = idx; i >= 0 && i > idx - fenetre; i--) {
    const d = T - liste[i].t;
    if (d > tau * 6) break;
    m = Math.max(m, liste[i].v * Math.exp(-d / tau));
  }
  return m;
}

/** bips du « cœur » : tous les PERIODE_BIP depuis `t0` jusqu'à `tAccelere`, puis de plus en plus rapprochés (réveil du cœur). */
export function bips(t0: number, tAccelere: number, tFin: number): number[] {
  const out: number[] = [];
  let t = t0;
  while (t < tAccelere) {
    out.push(t);
    t += PERIODE_BIP;
  }
  // accélération : intervalles qui se resserrent de 0,6 à 0,46 s
  let it = PERIODE_BIP;
  while (t < tFin) {
    out.push(t);
    it = Math.max(0.46, it * 0.9);
    t += it;
  }
  return out;
}

// ------------------------------------------------------------------ Frappes de toute la vidéo (images et sons)
export type Rythme = { g1: Grille; g2: Grille; kicks: Frappe[]; bass: Frappe[]; cows: Frappe[]; bipsF: Frappe[]; bips: number[]; tMuffled: number; bMuffled: number };
const cacheR = new WeakMap<object, Rythme>();
export function rythmeDe(ev: Record<string, number>): Rythme {
  const hit = cacheR.get(ev);
  if (hit) return hit;
  const g1: Grille = { tg: ev.tg, rampe: true };
  const g2: Grille = { tg: ev.explose, rampe: false };
  const b1 = beatAt(ev.fin1, g1);
  const pts: Frappe[] = [
    { t: ev.hook, v: 1.4, k: "kick" },
    { t: ev.teaser1, v: 0.8, k: "bass" },
    { t: ev.teaser2, v: 0.8, k: "cow" },
    { t: ev.teaser2 + 0.3, v: 0.6, k: "cow" },
    { t: ev.pas, v: 1, k: "bass" },
    { t: ev.claque, v: 1.3, k: "kick" },
    { t: ev.klaxon, v: 1.1, k: "cow" },
  ];
  pts.push(...groove(g1, 0, b1));
  pts.push({ t: ev.kick, v: 2, k: "kick" }, { t: ev.kick, v: 1.5, k: "bass" });
  const bMuffled = Math.floor(beatAt(ev.suit - 0.1, g1) / 4) * 4;
  const bEnd = beatAt(ev.vague1 + 0.4, g1);
  pts.push(...groove(g1, bMuffled, bEnd, 0.55, true));
  pts.push({ t: ev.explose, v: 2.2, k: "kick" }, { t: ev.explose, v: 2, k: "bass" });
  pts.push(...groove(g2, 0, beatAt(ev.reveiller + 0.6, g2)));
  const b = bips(ev.bip0, ev.repart, ev.reveiller + 3);
  const bipsF: Frappe[] = b.map((t) => ({ t, v: 1, k: "bip" as const }));
  const tri = (k: Frappe["k"]) => pts.filter((p) => p.k === k).sort((u, v) => u.t - v.t);
  const R: Rythme = { g1, g2, kicks: tri("kick"), bass: tri("bass"), cows: tri("cow"), bipsF, bips: b, tMuffled: tBeat(bMuffled, g1), bMuffled };
  cacheR.set(ev, R);
  return R;
}

