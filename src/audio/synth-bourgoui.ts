/**
 * Bruitages du Short humoristique « Bourg-les-Oui » : 100 % synthétisés (déterministes, aucun échantillon externe, AUCUNE voix intelligible — ni
 * enregistrée ni imitée —, aucune imitation d'un morceau ou d'un son existant) : clochette de porte de boutique, sac en papier des croissants,
 * « boum » de la pile de livres, tiroir-caisse « kaching », billets qui voltigent, battements d'ailes du portefeuille, canon à confettis « pop »,
 * « ooooh » et murmure de foule (grappes de voyelles synthétiques sans parole), bêlement mignon (synthèse à formants), disque rayé, « ding »
 * étincelant du sourire, coup de tampon officiel, pas sur les pavés, gâteau qui s'écrase, croc de la chèvre, vent doux, bascule du panneau.
 * Générés par `npx tsx scripts/gen-sfx-bourgoui.ts` dans video/public/sfx/bourgoui/ (crête ≈ −3 dBFS, fondus de 2-5 ms).
 */
import { SR, TAU, ajouter, att, bande, buf, chant, ecrireManifeste, ecrireSfx, expo, fondu, lisse, mf, reverbe, rng, sat, sin } from "./synth-numbers";

/** Plein air (place pavée) : réverbération courte, claire et lointaine. */
const dehors = (b: Float32Array, humide: number, decay = 0.55, queue = 0.25) => {
  const x = new Float32Array(b.length + Math.round(queue * SR));
  x.set(b);
  const r = reverbe(x, decay, 0.45);
  for (let i = 0; i < x.length; i++) x[i] += r[i] * humide;
  return x;
};
function osc(sec: number, f: (t: number) => number, amp: (t: number) => number, forme: (ph: number) => number = Math.sin) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * f(t)) / SR;
    b[i] = forme(ph) * amp(t);
  }
  return b;
}
/** Petite cloche (partiels [rapport, amplitude, déclin]). */
function cl(f: number, dur: number, P: Array<[number, number, number]>, vol = 0.5) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [r, a, d] of P) b[i] += sin(f * r, t) * a * expo(t, d) * att(t, 0.001) * vol;
  }
  return b;
}
const eclat = (dur: number, seed: number, f: number, q: number, tau: number) => bande(dur, seed, () => f, q, (t) => expo(t, tau));
const coup = (dur: number, f0: number, f1: number, tauF: number, tauA: number, vol = 0.9) => osc(dur, (t) => f1 + (f0 - f1) * expo(t, tauF), (t) => att(t, 0.0008) * expo(t, tauA) * vol);
const souffle = (dur: number, seed: number, h = 3000, bas = 450) => fondu(bande(dur, seed, (t) => bas + h * Math.sin(Math.PI * Math.min(1, t / dur) * 0.9), 1.1, (t) => att(t, 0.14 * dur) * (1 - lisse((t - 0.5 * dur) / (0.5 * dur))) * 0.9), 0.004, 0.06);

/** Clochette de porte de boutique : trois tintements d'une clochette suspendue qui balance. */
function clochette() {
  const b = buf(1.6);
  const P: Array<[number, number, number]> = [[1, 0.55, 0.35], [2.32, 0.25, 0.22], [3.73, 0.12, 0.14], [5.1, 0.05, 0.08]];
  ajouter(b, cl(2093, 1.0, P, 0.6), 0);
  ajouter(b, cl(2349, 0.9, P, 0.42), 0.16);
  ajouter(b, cl(2093, 0.8, P, 0.3), 0.34);
  ajouter(b, cl(2349, 0.7, P, 0.16), 0.55);
  return fondu(dehors(b, 0.12, 0.5, 0.2), 0.002, 0.2);
}
/** Sac en papier (croissants) : froissements secs et rapides. */
function sac() {
  const dur = 0.7;
  const b = buf(dur);
  const r = rng(61011);
  for (let k = 0; k < 16; k++) ajouter(b, bande(0.06, 61020 + k, () => 1400 + 3200 * r(), 1.2, (t) => att(t, 0.004) * expo(t, 0.018)), 0.55 * Math.pow(r(), 0.9), 0.3 + 0.4 * r());
  ajouter(b, souffle(0.5, 61013, 2400, 700), 0, 0.25);
  return fondu(b, 0.002, 0.06);
}
/** « Boum » de la pile de livres posée : choc sourd de papier épais, petit glissement. */
function boumLivres() {
  const b = buf(0.9);
  ajouter(b, coup(0.35, 120, 55, 0.02, 0.08, 1.0), 0);
  ajouter(b, eclat(0.08, 61031, 700, 0.8, 0.02), 0, 0.8);
  ajouter(b, eclat(0.05, 61033, 2200, 1.2, 0.012), 0.004, 0.35);
  ajouter(b, coup(0.15, 110, 60, 0.015, 0.04, 0.4), 0.16);
  ajouter(b, souffle(0.3, 61035, 1500, 400), 0.18, 0.15);
  return fondu(dehors(b, 0.08), 0.001, 0.08);
}
/** Tiroir-caisse : clac du tiroir qui jaillit, puis cloche claire « kaching ». */
function kaching() {
  const b = buf(1.5);
  ajouter(b, coup(0.12, 520, 210, 0.01, 0.02, 0.6), 0);
  ajouter(b, eclat(0.04, 61041, 3000, 1.6, 0.008), 0, 0.7);
  ajouter(b, osc(0.12, (t) => 300 - 600 * t, (t) => att(t, 0.004) * expo(t, 0.04) * 0.25, (ph) => sat(Math.sin(ph), 2)), 0.03);
  ajouter(b, coup(0.12, 380, 160, 0.01, 0.03, 0.6), 0.13);
  ajouter(b, cl(2637, 1.2, [[1, 0.55, 0.45], [2.0, 0.22, 0.3], [2.76, 0.18, 0.25], [5.4, 0.06, 0.1]], 0.7), 0.15);
  ajouter(b, cl(3520, 1.0, [[1, 0.35, 0.35], [2.0, 0.12, 0.2]], 0.5), 0.17);
  return fondu(dehors(b, 0.1, 0.5, 0.25), 0.001, 0.25);
}
/** Billets qui voltigent : froissements fins et irréguliers qui s'éloignent (≈ 2 s). */
function billets() {
  const dur = 2.0;
  const b = buf(dur);
  const r = rng(61051);
  for (let k = 0; k < 40; k++) {
    const t0 = 1.8 * Math.pow(r(), 1.1);
    ajouter(b, bande(0.07, 61060 + k, () => 2200 + 3500 * r(), 1.6, (t) => att(t, 0.006) * expo(t, 0.022)), t0, (0.25 + 0.3 * r()) * (1 - 0.6 * (t0 / dur)));
  }
  ajouter(b, souffle(1.8, 61053, 2600, 900), 0, 0.2);
  return fondu(b, 0.003, 0.2);
}
/** Battements d'ailes du portefeuille (cuir) : « flap flap flap » qui s'éloignent. */
function flap() {
  const b = buf(1.6);
  for (let k = 0; k < 9; k++) {
    const g = 0.75 * Math.pow(0.83, k);
    ajouter(b, bande(0.09, 61071 + k, (t) => 600 + 1800 * t * 8, 1.0, (t) => att(t, 0.008) * expo(t, 0.03) * g), k * 0.13);
    ajouter(b, coup(0.06, 180, 110, 0.01, 0.015, 0.25 * g), k * 0.13 + 0.01);
  }
  return fondu(dehors(b, 0.08), 0.002, 0.1);
}
/** Canon à confettis : « POP » rond, souffle, pluie de papier qui retombe. */
function pop() {
  const b = buf(2.0);
  ajouter(b, coup(0.2, 300, 70, 0.008, 0.05, 1.0), 0);
  ajouter(b, eclat(0.05, 61081, 1500, 0.7, 0.012), 0, 1.0);
  ajouter(b, souffle(0.35, 61083, 3800, 800), 0.01, 0.6);
  const r = rng(61085);
  for (let k = 0; k < 30; k++) ajouter(b, bande(0.05, 61090 + k, () => 3000 + 4000 * r(), 1.8, (t) => att(t, 0.004) * expo(t, 0.015)), 0.25 + 1.5 * Math.pow(r(), 0.8), 0.12 + 0.12 * r());
  return fondu(dehors(b, 0.14, 0.6, 0.3), 0.001, 0.2);
}
/**
 * Foule : grappe de voyelles synthétiques (aucun mot), chaque « voix » décalée en hauteur, en temps et en vibrato.
 * `courbe` : contour de hauteur commun (demi-tons en fonction de t/dur). Aucune parole : uniquement « oh », « ah », « mm ».
 */
function foule(dur: number, voyelle: string, courbe: (u: number) => number, graine: number, n = 9, env?: (t: number) => number) {
  const b = buf(dur + 0.1);
  const r = rng(graine);
  for (let k = 0; k < n; k++) {
    const base = 52 + 14 * r() + (k % 3 === 0 ? 10 : 0);
    const dt = 0.08 * r();
    const vib = 0.01 + 0.012 * r();
    const v = chant((t) => mf(base + courbe(Math.min(1, t / dur))), dur, voyelle, { vib, vibHz: 4 + 2 * r(), souffle: 0.08, amp: (t) => (env ? env(t) : att(t, 0.12) * (1 - lisse((t - dur * 0.7) / (dur * 0.3)))) });
    ajouter(b, v, dt, 0.45 + 0.25 * r());
  }
  return b;
}
/** « Ooooh » de foule admirative/étonnée (glissando montant puis descendant). */
function fouleOh() {
  const dur = 1.6;
  const b = foule(dur, "oh", (u) => 5 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - 3 * u, 61101, 10);
  return fondu(dehors(b, 0.2, 0.6, 0.35), 0.01, 0.25);
}
/** Clameur joyeuse (chœur sans paroles, « ah » montant) sous « Merci Malo ! » et « Il a dit non ! ». */
function clameur() {
  const dur = 1.5;
  const b = foule(dur, "ah", (u) => 6 * Math.min(1, u * 3) - 2 * u, 61121, 12);
  const r = rng(61123);
  for (let k = 0; k < 14; k++) ajouter(b, bande(0.03, 61130 + k, () => 1800 + 1200 * r(), 1.2, (t) => att(t, 0.002) * expo(t, 0.012)), 0.2 + 1.1 * r(), 0.3);
  return fondu(dehors(b, 0.22, 0.6, 0.35), 0.01, 0.25);
}
/** Murmure de foule (fond, ≈ 3 s), sans aucune parole : bourdonnement de voyelles graves qui ondule. */
function murmure() {
  const dur = 3.0;
  const r = rng(61141);
  const b = buf(dur + 0.2);
  for (let k = 0; k < 8; k++) {
    const t0 = 0.4 * r();
    const d = 1.4 + 1.2 * r();
    const v = chant((t) => mf(48 + 8 * r() + 2 * Math.sin(TAU * (0.7 + 0.6 * r()) * t)), d, k % 2 ? "mm" : "oh", { vib: 0.02, vibHz: 5, souffle: 0.12, amp: (t) => att(t, 0.3) * (1 - lisse((t - d * 0.6) / (d * 0.4))) * (0.6 + 0.4 * Math.sin(TAU * 2.3 * t + k)) });
    ajouter(b, v, t0 + (k * dur) / 10, 0.35);
  }
  return fondu(dehors(b, 0.25, 0.6, 0.2), 0.2, 0.5);
}
/** Bêlement mignon de petite chèvre : voix aiguë chevrotante (trémolo rapide), formants « è », glissando descendant. */
function bele() {
  const dur = 0.75;
  const b = buf(dur);
  let ph = 0;
  const F: Array<[number, number, number]> = [[700, 1, 120], [1900, 0.7, 200], [2900, 0.25, 280]];
  const gain = (fr: number) => {
    let g = 0.02;
    for (const [fc, a, bw] of F) g += a / (1 + ((fr - fc) / bw) ** 2);
    return g;
  };
  const r = rng(61151);
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 560 + 90 * Math.exp(-t / 0.12) - 60 * t;
    const trem = 0.55 + 0.45 * Math.sin(TAU * 22 * t);
    ph += (TAU * f * (1 + 0.025 * Math.sin(TAU * 22 * t))) / SR;
    let s = 0;
    for (let k = 1; k <= 8; k++) s += (gain(k * f) * Math.sin(k * ph)) / Math.pow(k, 0.9);
    y += 0.4 * (r() * 2 - 1 - y);
    const env = att(t, 0.03) * (1 - lisse((t - 0.5) / 0.25));
    b[i] = (s + 0.05 * y * gain(1800)) * trem * env;
  }
  return fondu(dehors(b, 0.1, 0.5, 0.2), 0.003, 0.08);
}
/** Croc de la chèvre dans le costume (mousse et tissu) : « crunch » + mâchouillement. */
function croque() {
  const b = buf(1.0);
  ajouter(b, eclat(0.06, 61161, 1800, 1.0, 0.015), 0, 0.9);
  ajouter(b, eclat(0.04, 61163, 3200, 1.4, 0.01), 0.02, 0.6);
  for (let k = 0; k < 4; k++) ajouter(b, bande(0.1, 61170 + k, () => 900 + 300 * k, 1.0, (t) => att(t, 0.02) * expo(t, 0.04)), 0.22 + k * 0.17, 0.5 * Math.pow(0.8, k));
  return fondu(b, 0.001, 0.08);
}
/** Disque rayé : le saphir qui dérape sur le vinyle (« scriiitch »), puis bruit de sillon qui s'arrête. */
function disqueRaye() {
  const dur = 0.7;
  const b = bande(0.32, 61181, (t) => 800 + 5200 * Math.sin(Math.PI * Math.min(1, t / 0.3)), 2.2, (t) => att(t, 0.01) * (1 - lisse((t - 0.22) / 0.1)) * 0.9);
  const o = osc(0.32, (t) => 1400 - 3800 * t + 900 * Math.sin(TAU * 31 * t), (t) => att(t, 0.01) * (1 - lisse((t - 0.2) / 0.12)) * 0.25, (ph) => sat(Math.sin(ph), 3));
  ajouter(b, o, 0);
  const x = buf(dur);
  ajouter(x, b, 0);
  const r = rng(61183);
  for (let k = 0; k < 6; k++) ajouter(x, eclat(0.01, 61190 + k, 3000, 2, 0.002), 0.34 + 0.05 * k + 0.01 * r(), 0.2 * Math.pow(0.7, k));
  return fondu(x, 0.002, 0.08);
}
/** « Ding » étincelant du sourire : cloche cristalline + scintillement aigu. */
function ding() {
  const b = buf(1.4);
  ajouter(b, cl(3136, 1.2, [[1, 0.55, 0.5], [2.0, 0.18, 0.3], [3.0, 0.08, 0.2]], 0.6), 0);
  ajouter(b, cl(4699, 1.0, [[1, 0.3, 0.35]], 0.5), 0.03);
  const r = rng(61201);
  for (let k = 0; k < 10; k++) ajouter(b, cl(5000 + 3000 * r(), 0.25, [[1, 0.2, 0.05]], 0.4), 0.05 + 0.5 * r());
  return fondu(dehors(b, 0.12, 0.6, 0.3), 0.001, 0.25);
}
/** Coup de tampon officiel : bois sur papier, net, avec un petit « ploc » d'encre. */
function tampon() {
  const b = coup(0.25, 210, 90, 0.012, 0.045, 0.95);
  ajouter(b, eclat(0.05, 61211, 1600, 1.1, 0.012), 0, 0.9);
  ajouter(b, coup(0.1, 640, 300, 0.01, 0.02, 0.25), 0.002);
  ajouter(b, coup(0.1, 180, 100, 0.01, 0.02, 0.3), 0.12);
  return fondu(dehors(b, 0.1), 0.001, 0.05);
}
/** Pas sur les pavés (deux variantes). */
function pas(v: number) {
  const b = coup(0.1, 170 + 20 * v, 90, 0.012, 0.025, 0.7);
  ajouter(b, eclat(0.04, 61221 + v, 1900 + 300 * v, 1.3, 0.01), 0, 0.7);
  ajouter(b, eclat(0.02, 61225 + v, 4200, 1.6, 0.004), 0.004, 0.25);
  return fondu(dehors(b, 0.06), 0.001, 0.04);
}
/** Le gâteau qui s'écrase : « splotch » de crème + éclaboussures. */
function splat() {
  const b = buf(0.9);
  ajouter(b, coup(0.25, 160, 60, 0.02, 0.05, 0.9), 0);
  ajouter(b, bande(0.25, 61231, (t) => 900 - 1800 * t, 0.9, (t) => att(t, 0.003) * expo(t, 0.06)), 0, 0.9);
  const r = rng(61233);
  for (let k = 0; k < 8; k++) ajouter(b, bande(0.06, 61240 + k, () => 600 + 1400 * r(), 1.2, (t) => att(t, 0.004) * expo(t, 0.02)), 0.06 + 0.35 * r(), 0.3 * r() + 0.1);
  return fondu(dehors(b, 0.08), 0.001, 0.08);
}
/** Cascade de livres qui s'écroulent (≈ 1,2 s). */
function cascade() {
  const b = buf(1.4);
  const r = rng(61251);
  for (let k = 0; k < 16; k++) {
    const t0 = 0.05 + 0.9 * Math.pow(r(), 1.2);
    ajouter(b, coup(0.18, 140 + 80 * r(), 60, 0.015, 0.035, 0.7 * (1 - 0.4 * t0)), t0);
    ajouter(b, eclat(0.04, 61260 + k, 900 + 1200 * r(), 1.0, 0.012), t0, 0.5);
  }
  return fondu(dehors(b, 0.1), 0.002, 0.12);
}
/** Vent doux sur la place (≈ 4 s, le silence figé) : souffle large qui ondule, sans aigu agressif. */
function vent() {
  const dur = 4.0;
  const b = bande(dur, 61271, (t) => 380 + 220 * Math.sin(TAU * 0.33 * t) + 120 * Math.sin(TAU * 0.71 * t), 0.9, (t) => att(t, 0.6) * (1 - lisse((t - 3.2) / 0.8)) * (0.7 + 0.3 * Math.sin(TAU * 0.5 * t)));
  ajouter(b, bande(dur, 61273, (t) => 1200 + 400 * Math.sin(TAU * 0.4 * t), 1.4, (t) => att(t, 1.0) * (1 - lisse((t - 3.0) / 1.0)) * 0.25), 0);
  return fondu(b, 0.2, 0.5);
}
/** Bascule du panneau (bois qui pivote) : grincement + « clonk ». */
function bascule() {
  const b = buf(0.9);
  ajouter(b, osc(0.45, (t) => 320 + 200 * t + 25 * Math.sin(TAU * 41 * t), (t) => att(t, 0.04) * (1 - lisse((t - 0.32) / 0.12)) * 0.12, (ph) => sat(Math.sin(ph), 1.6)), 0);
  ajouter(b, coup(0.25, 150, 70, 0.015, 0.05, 0.8), 0.45);
  ajouter(b, eclat(0.05, 61281, 1100, 0.9, 0.015), 0.45, 0.6);
  return fondu(dehors(b, 0.1), 0.002, 0.06);
}
/** Écharpe (tissu) qui glisse : froissement doux. */
function tissu() {
  return fondu(bande(0.5, 61291, (t) => 1500 + 1200 * Math.sin(Math.PI * t / 0.5), 1.0, (t) => att(t, 0.08) * (1 - lisse((t - 0.3) / 0.2)) * 0.6), 0.004, 0.06);
}

export function genererBourgoui(dir: string) {
  const P = 0.7; // crête ≈ −3 dBFS
  const w = (n: string, b: Float32Array) => ecrireSfx(dir, n, b, P);
  w("clochette", clochette());
  w("sac", sac());
  w("boum-livres", boumLivres());
  w("kaching", kaching());
  w("billets", billets());
  w("flap", flap());
  w("pop", pop());
  w("foule-oh", fouleOh());
  w("clameur", clameur());
  w("murmure", murmure());
  w("bele", bele());
  w("croque", croque());
  w("disque-raye", disqueRaye());
  w("ding", ding());
  w("tampon", tampon());
  w("pas-a", pas(0));
  w("pas-b", pas(1));
  w("splat", splat());
  w("cascade", cascade());
  w("vent", vent());
  w("bascule", bascule());
  w("tissu", tissu());
  ecrireManifeste(dir);
}
