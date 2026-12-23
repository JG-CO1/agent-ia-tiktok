/**
 * « Planétarium » — les deux cents personnes du samedi. Près des caméras (`vip`) : de vrais personnages de l'atelier ; ailleurs : des silhouettes assises en quinze blocs
 * (mêmes couleurs, mêmes gestes, un temps de retard chacune). Tous lèvent la tête, sursautent au « clac », puis allument leur téléphone.
 */
import { bx, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Coupe, type Face, type Style, type Tenue } from "../atelier/persos";
import type { Donnees } from "../atelier/temps";
import { assisSur, type squelette } from "../physique/mouvement";
import { mixM, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { E, EA, EB, GAMIN, H, SIEGES, alea, borne, fen, k01, lisse, mel, quand, type Siege } from "./histoire";
import { HS, INCL } from "./lieux";

type Sq = ReturnType<typeof squelette>;
const PEAU = ["#F2C6A0", "#E3AC80", "#C98A5C", "#8E5A3A", "#F6D3B4", "#6E4430"], POIL = ["#3A261C", "#1E1814", "#8A5A2E", "#D8A850", "#B8461E", "#B8B6BC"];
const HAUT = ["#F0A02E", "#2EA8A0", "#E8587A", "#5AA84A", "#F2E4C8", "#8A5AD0", "#E86A3A", "#3E8AE0", "#D8C23A", "#C84A8A"], BAS = ["#3A4668", "#5A4A3E", "#2E3A50", "#6A6E7E"];
const COUPES: Coupe[] = ["court", "long", "carre", "degrade", "queue", "boucles", "chignon", "afro", "couettes", "meche"], TENUES: Tenue[] = ["pull", "hoodie", "chemise", "tshirt", "veste", "robe"];
const pick = <X,>(a: readonly X[], i: number): X => a[Math.floor(alea(i) * a.length * 0.9999)];
const enfant = (s: Siege) => alea(s.i * 53 + 5) < 0.3;
/** Le petit garçon au bonnet. */
export const GOSSE: Style = { peau: "#F0BE96", poil: "#7A4A26", coupe: "court", iris: "#3E7A4A", tenue: "pull", haut: "#2FA79C", c2: "#F6EDDA", c3: "#E8362E", bas: "#4A5A8A", pied: "#F2A01E", acc: ["bonnet"] };
const gens = SIEGES.map((s) => { const q = s.i * 7; return { peau: pick(PEAU, q + 1), poil: alea(q + 9) < 0.14 ? "#C8C8D0" : pick(POIL, q + 2), haut: pick(HAUT, q + 3), bas: pick(BAS, q + 4), coupe: pick(COUPES, q + 5), tenue: pick(TENUES, q + 6), petit: enfant(s), ech: enfant(s) ? 0.6 + 0.05 * alea(q) : Math.min(0.75, EA + 0.07 * (alea(q + 8) - 0.5)) }; });

/** Hauteur de la main levée 0..1 et téléphone allumé 0..1 du siège s. */
export function tel(d: Donnees, T: number, s: Siege): [number, number] { const q = quand(d, s); return [k01(T, q - 0.42, q - 0.02), k01(T, q - 0.03, q + 0.12)]; }
/** Téléphone levé : dos lumineux (la lampe) tourné vers le haut du dôme. `M` : la main, −y vers le haut quand le bras est levé. */
export function telephone(L: ListeO, M: M4, k: number, c = "#EAF4FF"): void {
  bx(L, [0, 0, 0], [0.26, 0.48, 0.05], "#20263A", "lisse", undefined, M, undefined, false); bx(L, [0, 0, 0.028], [0.22, 0.42, 0.01], "#BFE0FF", "lum", undefined, M, 0.25 + 0.9 * k, false);
  if (k > 0.02) { bx(L, [0, -0.2, -0.03], [0.1, 0.1, 0.04], c, "lum", undefined, M, 4.5 * k, false); }
}
/** Sursaut du « clac » : têtes qui se redressent et se tournent. */
const peur = (d: Donnees, T: number, i: number): number => { const c = E(d).clac + 0.1 + 0.35 * alea(i * 3); return T < c ? 0 : k01(T, c, c + 0.25); };

const figure = (L: ListeO, d: Donnees, T: number, s: Siege): void => {
  const g = gens[s.i], e = g.ech, M = tr(null, s.p, [0, s.ry, 0], e), hs = HS / e, vie = Math.sin(T * 1.1 + s.i) * 0.03, pr = peur(d, T, s.i), [lv, on] = tel(d, T, s), N = false as const;
  const lac = 0.5 * (alea(s.i * 5) - 0.5) * (1 - pr) + pr * (1 - lv) * 0.75 * Math.sin(T * (1.2 + alea(s.i)) + s.i * 2) + lv * 0.2 * (alea(s.i * 11) - 0.5);
  const Tq = tr(M, [0, hs + 0.1, -0.12], [mel(INCL * 0.92, -0.12, pr) + vie * 0.4, 0, 0]);
  bx(L, [0, 0.52, 0], [0.92, 1.02, 0.5], g.haut, "tissu", undefined, Tq, undefined, N);
  const Te = tr(Tq, [0, 1.06, 0.02], [mel(-0.2, -0.3, lv) + pr * (1 - lv) * 0.25 + vie, lac, 0], 1, "YXZ");
  bx(L, [0, 0.38, 0], [0.76, 0.74, 0.74], g.peau, "peau", undefined, Te, undefined, N);
  bx(L, [0, 0.79, -0.04], [0.84, 0.2, 0.84], g.poil, "mat", undefined, Te, undefined, N); bx(L, [0, g.petit ? 0.52 : 0.4, -0.4], [0.84, g.coupe === "long" || g.coupe === "carre" ? 0.9 : 0.5, 0.12], g.poil, "mat", undefined, Te, undefined, N);
  for (const c of [-1, 1]) { bx(L, [c * 0.17, 0.42, 0.375], [0.12, 0.16, 0.02], "#1A1A26", "mat", undefined, Te, undefined, N); bx(L, [c * 0.17 + 0.03, 0.46, 0.388], [0.045, 0.05, 0.01], "#FFFFFF", "lum", undefined, Te, 0.7, N); }
  bx(L, [0, 0.2, 0.376], [0.17, 0.05 + 0.1 * pr * (1 - lv), 0.02], "#7A2E30", "mat", undefined, Te, undefined, N);
  bx(L, [0, hs + 0.12, 0.3], [0.84, 0.34, 0.84], g.bas, "tissu", [-0.06, 0, 0], M, undefined, N); bx(L, [0, (hs + 0.1) / 2, 0.66], [0.8, hs + 0.1, 0.34], g.bas, "tissu", undefined, M, undefined, N); bx(L, [0, 0.08, 0.78], [0.84, 0.16, 0.6], "#E8E4DC", "cuir", undefined, M, undefined, N);
  // bras : sur les accoudoirs, puis un téléphone levé
  const c0 = s.i % 2 ? 1 : -1;
  for (const c of [-1, 1]) { const k = c === c0 ? lv : 0, B = tr(Tq, [c * 0.62, 0.88, 0], [mel(-0.75, -2.75 + 0.06 * Math.sin(T * 1.7 + s.i), lisse(k)), 0, c * 0.08]); bx(L, [0, -0.42, 0], [0.34, 0.9, 0.36], g.haut, "tissu", undefined, B, undefined, N); bx(L, [0, -0.92, 0], [0.3, 0.2, 0.32], g.peau, "peau", undefined, B, undefined, N); if (k > 0.05) telephone(L, tr(B, [0, -1.16, 0.05]), on); }
};
/** Silhouettes (hors `vip`). */
export function foule(L: ListeO, d: Donnees, T: number): void { for (const s of SIEGES) if (!s.vip) figure(L, d, T, s); }

/** Place d'un personnage assis dans un fauteuil incliné. */
export const assisA = (s: Siege, T: number, ech: number, torse = INCL * 0.86, bras?: { bg?: Mb; bd?: Mb }): Pose => ({ ...assisSur(T, HS + 0.02, ech, s.i, bras), torse });
export const placeA = (s: Siege, ech: number, av = 0.02): V3 => [s.p[0] + Math.sin(s.ry) * (av + 0.14 * (ech - 0.8)), 0, s.p[2] + Math.cos(s.ry) * (av + 0.14 * (ech - 0.8))];
const LEVE: Mb = [-2.72, -0.04, -0.16];
/** Le public proche : de vrais personnages. */
export function publicProche(d: Donnees, T: number, sauf: number[] = []): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), R: ActeurM[] = [];
  for (const s of SIEGES) {
    if (!s.vip || sauf.includes(s.i)) continue;
    const g = gens[s.i], gosse = s.i === GAMIN.i, ech = gosse ? EB : g.ech, pr = peur(d, T, s.i), [lv, on] = tel(d, T, s), vie = Math.sin(T * 1.2 + s.i) * 0.03;
    const st: Style = gosse ? GOSSE : { peau: g.peau, poil: g.poil, coupe: g.petit && g.coupe === "chignon" ? "couettes" : g.coupe, tenue: g.tenue, haut: g.haut, bas: g.bas, pied: "#E8E4DC", iris: "#4A5A6A", c3: "#F0A02E" };
    // le petit garçon regarde Maya, puis nous montre sa lumière ; à la fin il lui fait coucou, téléphone à la main
    const coucou = gosse && pl === "tousLa" ? k01(T, e.coucou - 0.5, e.coucou - 0.1) : 0, vers = gosse && pl === "gamin" ? 1 - k01(T, e.sien - 0.05, e.sien + 0.5) : 0;
    const lac = 0.5 * (alea(s.i * 5) - 0.5) * (1 - pr) + pr * (1 - lv) * 0.6 * Math.sin(T * (1.2 + alea(s.i)) + s.i * 2) + (gosse ? 0 : lv * 0.24 * (alea(s.i * 11) - 0.5)) + vers * 0.7;
    const leve = mixM(LEVE, [-2.5 + 0.12 * Math.sin(T * 9), 0.32 + 0.28 * Math.sin(T * 9), -0.2], coucou), dr = s.i % 2 === 0 || gosse, B: Mb = mixM([-0.75, -0.1, -0.55], leve, lv), A: Mb = [-0.75, -0.1, -0.55];
    const pose = { ...assisA(s, T, ech, mel(INCL * 0.86, gosse ? -0.1 : -0.16, Math.max(pr, coucou)) + vie * 0.3, dr ? { bd: B, bg: A } : { bg: B, bd: A }), tete: [lac, mel(-0.16, -0.36, lv) + 0.24 * pr * (1 - lv) + vie, 0.04 * Math.sin(s.i)] as V3 };
    const tq = (T * 0.33 + alea(s.i * 9)) % 1 < 0.03;
    const f: Face = tq ? F("ferme", "doux", "doux") : coucou > 0.4 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : lv > 0.5 ? F(gosse || alea(s.i * 3) > 0.4 ? "haut" : "normal", "haut", "sourire", [0, -0.3], ["joues"]) : pr > 0.4 ? F("grand", "inquiet", alea(s.i * 3) > 0.5 ? "o" : "triste", [Math.sin(T * 2 + s.i) * 0.6, 0]) : F("haut", "haut", alea(s.i * 3) > 0.45 ? "o" : "sourire", [0, -0.5], ["joues"]);
    const heros = gosse && (pl === "gamin" || (pl === "tousLa" && T > e.lache + 0.9));
    R.push(acteur(gosse ? "gamin" : `spect${s.i}`, placeA(s, ech), s.ry, ech, pose, st, f, {
      figurant: !heros, posture: "assis", etat: { saisit: ["fauteuil", "~fauteuil"] },
      plus: (L, sq: Sq) => {
        if (lv > 0.05) telephone(L, tr(dr ? sq.coudeD : sq.coudeG, [0, -0.72, 0.06]), on);
        // le ciel se reflète dans les yeux
        const lum = pl === "samedi" || (pl === "enHaut" && T < e.clac) ? 1.6 : lv * 1.4; if (lum > 0.1 && !tq) for (const c of [-1, 1]) bx(L, [c * 0.154 + 0.045, 0.48, 0.417], [0.04, 0.05, 0.006], "#FFFFFF", "lum", [0, 0, 0.78], sq.tete, lum, false);
      },
    }));
  }
  return R;
}
/** Position de la lampe de chaque téléphone (pour les lueurs). */
export function points(d: Donnees, T: number): Array<{ p: V3; k: number }> {
  const R: Array<{ p: V3; k: number }> = [];
  for (const s of SIEGES) { const [lv, on] = tel(d, T, s); if (on < 0.02) continue; const e = s.i === GAMIN.i ? EB : gens[s.i].ech, c = (s.vip ? (s.i % 2 === 0 || s.i === GAMIN.i ? -1 : 1) : s.i % 2 ? 1 : -1) * 0.66 * e; R.push({ p: [s.p[0] + Math.cos(s.ry) * c - Math.sin(s.ry) * 0.25, HS + 2.05 * e * lv + 0.25, s.p[2] - Math.sin(s.ry) * c - Math.cos(s.ry) * 0.25], k: on * (0.86 + 0.14 * Math.sin(T * 1.4 + s.i * 1.7)) }); }
  return R;
}
export { borne, fen, sp };
