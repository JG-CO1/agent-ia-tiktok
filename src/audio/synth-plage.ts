/**
 * Bruitages du conte « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) : 100 % synthétisés (déterministes, aucun échantillon externe,
 * AUCUNE voix — ni enregistrée ni imitée —, aucune imitation d'un morceau ou d'un son existant).
 * Générés par `npx tsx scripts/gen-sfx-plage.ts` dans video/public/sfx/plage/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 * Ressac (boucle), mouettes (sifflets glissés), rumeur de foule effrayée (bruit formé, sans voix), coupure des vagues (inspiration de l'eau puis silence tendu),
 * grincement de la cabane, flamme de la lampe, tempête (boucle), tonnerre, pas dans le sable, retombée douce des vagues.
 */
import { SR, TAU, buf, expo, att, lisse, rng, ajouter, fondu, bande, bruit, reverbe, ecrireSfx, ecrireManifeste } from "./synth-numbers";

function osc(sec: number, f: (t: number) => number, amp: (t: number) => number) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = Math.sin(ph) * amp(t);
  }
  return b;
}
const humide = (b: Float32Array, k: number, queue = 0.6, decay = 0.82) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.45);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * k;
  return x;
};
/** Boucle sans couture : fondu croisé de `f` s entre la fin et le début. */
function boucle(b: Float32Array, f = 0.25) {
  const n = Math.round(f * SR);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b[i] = b[i] * k + b[b.length - n + i] * (1 - k);
  }
  return b.subarray(0, b.length - n).slice();
}

/** Ressac : vagues qui déferlent (toutes les ~4,6 s, comme la mer à l'image) et nappe d'écume ; boucle de 9,2 s. */
function ressac() {
  const dur = 9.2 + 0.25;
  const b = buf(dur);
  // fond : bruit grave continu
  const fond = bruit(dur, 81001, () => 420, () => 0.12);
  ajouter(b, fond, 0);
  for (const [t0, v, s] of [[0.3, 1, 81010], [4.9, 0.85, 81020]] as Array<[number, number, number]>) {
    // montée, fracas, écume qui se retire
    const v1 = bruit(4.3, s, (t) => 300 + 2600 * Math.exp(-Math.pow((t - 1.1) / 0.5, 2)), (t) => lisse(t / 0.9) * (0.25 + 0.75 * expo(Math.max(0, t - 1.0), 0.9)) * lisse((4.3 - t) / 0.8));
    ajouter(b, v1, t0, v);
    const v2 = bande(4.0, s + 3, (t) => 3800 - 1200 * lisse(t / 3), 1.2, (t) => lisse((t - 0.9) / 0.3) * expo(Math.max(0, t - 1.2), 1.1) * 0.35);
    ajouter(b, v2, t0, v);
  }
  return boucle(b, 0.25);
}
/** Mouettes : deux cris (sifflets glissés, rugueux), avec écho de plage. */
function mouettes() {
  const dur = 3.2;
  const b = buf(dur);
  const cri = (t0: number, f0: number, n: number, seed: number) => {
    const r = rng(seed);
    for (let k = 0; k < n; k++) {
      const d = 0.22 + 0.06 * r();
      const f1 = f0 * (1.25 + 0.1 * r());
      const s = osc(d, (t) => f0 + (f1 - f0) * Math.sin((Math.PI * t) / d), (t) => att(t, 0.02) * lisse((d - t) / 0.08) * (0.6 + 0.4 * Math.sin(TAU * 38 * t)));
      ajouter(b, s, t0 + k * 0.27, 0.5);
      const h = osc(d, (t) => 2 * (f0 + (f1 - f0) * Math.sin((Math.PI * t) / d)), (t) => att(t, 0.02) * lisse((d - t) / 0.08) * 0.25);
      ajouter(b, h, t0 + k * 0.27, 0.5);
    }
  };
  cri(0.1, 1150, 3, 82001);
  cri(1.6, 1380, 2, 82002);
  return humide(b, 0.35, 0.6);
}
/** Rumeur d'effroi de la foule : bruit filtré en bandes « voyelles » glissantes (aucune voix synthétisée ni imitée), montée et coupure. */
function foule() {
  const dur = 2.2;
  const b = buf(dur);
  const r = rng(83001);
  for (let k = 0; k < 14; k++) {
    const f0 = 700 + 900 * r();
    const t0 = 0.05 * r();
    const s = bande(dur - t0, 83010 + k, (t) => f0 * (1 + 0.35 * lisse(t / 0.4)) * (1 + 0.04 * Math.sin(TAU * (5 + 3 * r()) * t)), 7, (t) => lisse(t / 0.12) * (0.7 + 0.3 * expo(t, 0.8)) * lisse((dur - t0 - t) / 0.6));
    ajouter(b, s, t0, 0.22);
  }
  ajouter(b, bruit(dur, 83050, () => 1800, (t) => lisse(t / 0.1) * expo(t, 0.7) * 0.25), 0);
  return humide(b, 0.25, 0.5);
}
/** Coupure : l'eau qui « inspire » (bruit montant) puis S'ARRÊTE net ; un ton grave tenu, à peine audible (silence tendu). */
function coupure() {
  const dur = 3.4;
  const b = buf(dur);
  const tc = 1.05;
  ajouter(b, bruit(tc, 84001, (t) => 500 + 5000 * lisse(t / tc), (t) => lisse(t / tc) * lisse(t / tc) * 0.9), 0);
  ajouter(b, bande(tc, 84002, (t) => 1200 + 2600 * lisse(t / tc), 2, (t) => lisse(t / tc) * 0.5), 0);
  // ton tenu (sinus grave + quinte très douce), qui s'éteint lentement
  ajouter(b, osc(dur - tc, () => 55, (t) => att(t, 0.04) * 0.22 * lisse((dur - tc - t) / 1.2)), tc);
  ajouter(b, osc(dur - tc, () => 82.4, (t) => att(t, 0.3) * 0.08 * lisse((dur - tc - t) / 1.2)), tc);
  ajouter(b, osc(dur - tc, () => 1760, (t) => att(t, 0.6) * 0.02 * lisse((dur - tc - t) / 1.0)), tc);
  return b;
}
/** Grincement de la cabane (bois sec : frottement à hauteur glissante). */
function grince() {
  const dur = 1.1;
  const r = rng(85001);
  const b = buf(dur);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 190 + 90 * Math.sin(t * 3.1) + 40 * Math.sin(t * 11);
    ph += (TAU * f) / SR;
    const saw = ((ph / TAU) % 1) * 2 - 1;
    const stick = 0.6 + 0.4 * Math.sin(TAU * 23 * t + r() * 0.2);
    b[i] = saw * stick * lisse(t / 0.08) * lisse((dur - t) / 0.25) * 0.35;
  }
  return humide(b, 0.2, 0.3);
}
/** Flamme de la lampe : allumage (frottement + souffle) puis petit crépitement. */
function flamme() {
  const dur = 1.8;
  const b = buf(dur);
  ajouter(b, bande(0.12, 86001, () => 3400, 2, (t) => att(t, 0.003) * expo(t, 0.04)), 0.02, 0.8);
  ajouter(b, bruit(1.6, 86002, (t) => 900 + 1400 * expo(t, 0.15), (t) => lisse(t / 0.06) * (0.3 + 0.7 * expo(t, 0.25)) * lisse((1.6 - t) / 0.6) * 0.7), 0.08);
  const r = rng(86003);
  for (let k = 0; k < 16; k++) ajouter(b, bande(0.015, 86010 + k, () => 2500 + 2000 * r(), 3, (t) => expo(t, 0.003)), 0.3 + 1.3 * r(), 0.25 * r());
  return b;
}
/** Tempête : vent hurlant, pluie dense, mer qui gronde ; boucle de 6 s. */
function tempete() {
  const dur = 6 + 0.3;
  const b = buf(dur);
  ajouter(b, bruit(dur, 87001, (t) => 220 + 90 * Math.sin(t * 0.9), () => 0.5), 0);
  ajouter(b, bande(dur, 87002, (t) => 700 + 350 * Math.sin(t * 1.3) + 200 * Math.sin(t * 3.7), 6, (t) => 0.3 + 0.15 * Math.sin(t * 1.1)), 0);
  const pl = bruit(dur, 87003, () => 6500, () => 0.18);
  ajouter(b, pl, 0);
  const r = rng(87004);
  for (let k = 0; k < 240; k++) ajouter(b, bande(0.01, 87010 + (k % 13), () => 4000 + 3000 * r(), 2, (t) => expo(t, 0.002)), r() * dur, 0.12 * r());
  return boucle(b, 0.3);
}
/** Tonnerre : craquement puis grondement long. */
function tonnerre() {
  const dur = 3.6;
  const b = buf(dur);
  ajouter(b, bruit(0.25, 88001, () => 5000, (t) => att(t, 0.002) * expo(t, 0.05)), 0, 0.9);
  ajouter(b, bruit(dur, 88002, (t) => 160 + 200 * expo(t, 0.6), (t) => att(t, 0.05) * (0.6 + 0.4 * Math.sin(t * 7) * Math.sin(t * 2.3)) * lisse((dur - t) / 1.6)), 0.03, 1.2);
  return humide(b, 0.4, 0.8);
}
/** Pas dans le sable (crissement mat). */
function pasSable(v: number) {
  const dur = 0.24;
  const b = bruit(dur, 89001 + v, () => 1300 + 300 * v, (t) => att(t, 0.01) * expo(t, 0.06));
  ajouter(b, bande(dur, 89010 + v, () => 3800, 2.5, (t) => att(t, 0.008) * expo(t, 0.04) * 0.4), 0);
  return fondu(b, 0.002, 0.03);
}
/** Les vagues retombent, toutes douces : longue expiration de l'eau, écume qui pétille. */
function retombe() {
  const dur = 4.2;
  const b = buf(dur);
  ajouter(b, bruit(dur, 89501, (t) => 1600 - 1100 * lisse(t / 3.5), (t) => lisse(t / 0.5) * lisse((dur - t) / 2.2) * 0.8), 0);
  const r = rng(89502);
  for (let k = 0; k < 120; k++) ajouter(b, bande(0.012, 89510 + (k % 11), () => 5000 + 2500 * r(), 3, (t) => expo(t, 0.003)), 0.8 + 3 * r(), 0.1 * r());
  return humide(b, 0.3, 0.8);
}

export function genererPlage(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("ressac", ressac());
  w("mouettes", mouettes());
  w("foule", foule());
  w("coupure", coupure());
  w("grince", grince());
  w("flamme", flamme());
  w("tempete", tempete());
  w("tonnerre", tonnerre());
  w("pas-a", pasSable(0));
  w("pas-b", pasSable(1));
  w("retombe", retombe());
  ecrireManifeste(dir);
}
