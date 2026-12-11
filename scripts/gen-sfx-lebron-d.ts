/**
 * Sons des lieux « miami » (scène 4 : The Decision, Cleveland la nuit, Miami, 2011, 2012, 2013) et « finale » (scène 5 : finale 2016) de
 * « La vie de LeBron James racontée façon Roblox » : 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique, aucun chant de foule.
 * Générés dans video/public/sfx/lebron/miami/ et video/public/sfx/lebron/finale/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-d.ts`.
 */
import { SR, TAU, aigu, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, passeBas, passeHaut, rng, sin } from "../src/audio/synth-numbers";
import * as S from "../src/audio/synth-sportif-e";

const DM = "video/public/sfx/lebron/miami";
const DF = "video/public/sfx/lebron/finale";
const om = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DM, nom, b, pic);
const of = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DF, nom, b, pic);

const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (...bs: Float32Array[]) => {
  const n = Math.max(...bs.map((b) => b.length));
  const o = new Float32Array(n);
  for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i];
  return o;
};
const gain = (b: Float32Array, g: number) => {
  for (let i = 0; i < b.length; i++) b[i] *= g;
  return b;
};
/** Boucle sans raccord (queue de `xf` secondes fondue sur le début). */
function boucle(b: Float32Array, L: number, xf = 1.2) {
  const n = Math.round(L * SR);
  const x = Math.round(xf * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = b[i];
  for (let i = 0; i < x; i++) {
    const w = i / x;
    o[i] = b[i] * Math.sin((w * Math.PI) / 2) + b[n + i] * Math.cos((w * Math.PI) / 2);
  }
  return o;
}

// ====================================================================== sons propres à ces deux lieux
/** Plateau de télévision : climatisation, bourdon électrique des projecteurs, grésillement très discret (boucle). */
function plateau(L: number, seed = 301) {
  const xf = 1.2;
  const n = L + xf;
  const s = somme(bruit(n, seed, () => 260, () => 0.45), bande(n, seed + 1, () => 900, 0.6, () => 0.05));
  for (let i = 0; i < s.length; i++) {
    const t = i / SR;
    s[i] += 0.06 * (sin(120, t) + 0.5 * sin(240, t, 1) + 0.25 * sin(360, t, 2));
  }
  return boucle(s, L, xf);
}
/** Projecteurs de plateau qui s'allument : « clac » métallique + montée du bourdon. */
function projecteur() {
  const b = buf(1.2);
  ajouter(b, bande(0.06, 311, () => 2400, 1.5, (t) => expo(t, 0.012)), 0, 0.9);
  ajouter(b, bruit(0.3, 312, () => 300, (t) => expo(t, 0.06)), 0, 0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += 0.25 * (sin(120, t) + 0.4 * sin(240, t)) * lisse(t / 0.3) * lisse((1.2 - t) / 0.5);
  }
  return fondu(avecReverbe(b, 0.3, 0.8, 0.82, 0.5), 0.001, 0.2);
}
/** Ville la nuit (Cleveland, été) : rumeur lointaine, insectes, une voiture qui passe au loin (boucle). */
function rueNuit(L: number, seed = 321) {
  const xf = 1.4;
  const n = L + xf;
  const rumeur = bruit(n, seed, (t) => 110 + 30 * Math.sin(TAU * 0.07 * t), () => 0.6);
  const insectes = bande(n, seed + 1, () => 4300, 4, (t) => 0.05 * (0.6 + 0.4 * Math.sin(TAU * 7.5 * t)));
  const s = somme(rumeur, insectes);
  ajouter(s, bande(4, seed + 2, (t) => mel(500, 300, t / 4), 0.7, (t) => Math.sin((Math.PI * t) / 4) ** 2 * 0.35), 2.5, 1);
  return boucle(s, L, xf);
}
/** Murmure grave de supporters déçus (SANS mot) : houle sourde qui s'affaisse. */
function deception(sec: number, seed = 331) {
  const e = (t: number) => lisse(t / 0.6) * Math.exp(-Math.max(0, t - sec * 0.35) / (sec * 0.35));
  const a = bande(sec, seed, (t) => mel(520, 330, t / sec), 0.7, (t) => e(t));
  const g = bruit(sec, seed + 1, () => 200, (t) => e(t) * 0.6);
  return fondu(avecReverbe(somme(a, g), 0.3, 1.0, 0.84, 0.5), 0.05, 0.5);
}
/** Feu de poubelle : crépitements irréguliers + souffle de flamme (boucle). */
function feu(L: number, seed = 341) {
  const xf = 1.0;
  const n = L + xf;
  const s = bruit(n, seed, (t) => 380 + 120 * Math.sin(TAU * 0.6 * t), (t) => 0.5 + 0.2 * Math.sin(TAU * 1.3 * t));
  const r = rng(seed + 1);
  const nb = Math.round(n * 26);
  for (let k = 0; k < nb; k++) {
    const t0 = r() * (n - 0.05);
    const f = 1800 + r() * 4200;
    ajouter(s, bande(0.03, seed + 10 + k, () => f, 1.6, (t) => att(t, 0.0004) * expo(t, 0.004 + r() * 0.006)), t0, 0.4 + r() * 1.1);
  }
  return boucle(s, L, xf);
}
/** Embrasement : « vouf » grave qui monte. */
function embrase() {
  const d = 1.6;
  const b = bruit(d, 351, (t) => mel(160, 900, Math.min(1, t / 0.5)), (t) => lisse(t / 0.25) * Math.exp(-Math.max(0, t - 0.4) / 0.5));
  for (let i = 0; i < b.length; i++) b[i] += 0.4 * sin(mel(70, 45, i / b.length), i / SR) * lisse((i / SR) / 0.2) * expo(i / SR, 0.5);
  return fondu(avecReverbe(b, 0.25, 0.8, 0.82, 0.5), 0.01, 0.3);
}
/** Bord de mer à Miami la nuit : vagues lentes, brise dans les palmes, ville au loin (boucle). */
function mer(L: number, seed = 361) {
  const xf = 1.6;
  const n = L + xf;
  const vagues = bruit(n, seed, (t) => 500 + 380 * Math.max(0, Math.sin(TAU * 0.16 * t)) ** 2, (t) => 0.25 + 0.75 * Math.max(0, Math.sin(TAU * 0.16 * t + 0.4)) ** 3);
  const palmes = bande(n, seed + 1, (t) => 2600 + 600 * Math.sin(TAU * 0.3 * t), 0.7, (t) => 0.1 * (0.6 + 0.4 * Math.sin(TAU * 0.21 * t)));
  const ville = bruit(n, seed + 2, () => 90, () => 0.35);
  return boucle(somme(vagues, palmes, ville), L, xf);
}
/** Néon qui grésille (boucle courte, 2 s). */
function neon(L = 4, seed = 371) {
  const xf = 0.5;
  const n = L + xf;
  const b = buf(n);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (0.5 * sin(120, t) + 0.3 * sin(240, t, 1) + 0.15 * sin(360, t, 2)) * (0.8 + 0.2 * Math.sin(TAU * 0.9 * t));
  }
  ajouter(b, bande(n, seed, () => 3800, 2, () => 0.06), 0, 1);
  return boucle(b, L, xf);
}
/** Passage aérien (caméra qui file au-dessus de la ville) : souffle large qui se déplace. */
function survol(sec = 3.2, seed = 381) {
  const b = bande(sec, seed, (t) => mel(380, 1400, Math.sin((Math.PI * t) / sec)), 0.6, (t) => Math.sin((Math.PI * t) / sec) ** 1.5);
  ajouter(b, bruit(sec, seed + 1, () => 160, (t) => Math.sin((Math.PI * t) / sec) * 0.6), 0, 1);
  return fondu(b, 0.05, 0.3);
}
/** Journaux : froissements et claquements de papier (critiques). */
function journaux(sec = 2.6, seed = 391) {
  const b = buf(sec);
  const r = rng(seed);
  for (let k = 0; k < 14; k++) {
    const t0 = r() * (sec - 0.4);
    const d = 0.2 + r() * 0.3;
    ajouter(b, bande(d, seed + k, (t) => mel(2600, 5200, t / d), 0.8, (t) => lisse(t / 0.02) * lisse((d - t) / 0.1) * (0.6 + 0.4 * Math.sin(TAU * 23 * t))), t0, 0.3 + r() * 0.5);
  }
  return fondu(avecReverbe(b, 0.2, 0.6, 0.8, 0.5), 0.01, 0.2);
}
/** Arène vide : réverbération immense, ventilation (boucle). */
function areneVide(L: number, seed = 401) {
  const xf = 1.2;
  const n = L + xf;
  const s = somme(bruit(n, seed, () => 120, () => 0.5), bande(n, seed + 1, (t) => 420 + 80 * Math.sin(TAU * 0.11 * t), 0.6, () => 0.07));
  return boucle(s, L, xf);
}
/** Lumières d'arène qui s'éteignent : gros contacteur grave + écho. */
function extinction(seed = 411) {
  const b = buf(1.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(62 * (1 + 0.6 * expo(t, 0.02)), t) * expo(t, 0.16) * att(t, 0.001);
  }
  ajouter(b, bande(0.05, seed, () => 1600, 1.4, (t) => expo(t, 0.01)), 0, 0.7);
  ajouter(b, bruit(0.4, seed + 1, () => 400, (t) => expo(t, 0.08)), 0, 0.6);
  return fondu(avecReverbe(b, 0.55, 1.6, 0.88, 0.45), 0.0005, 0.3);
}
/** Voiture de nuit sur l'autoroute : moteur qui s'éloigne. */
function voiture(sec = 5, seed = 421) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = mel(78, 62, t / sec);
    ph += (TAU * f) / SR;
    b[i] = (Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph)) * 0.25 * lisse(t / 0.6) * Math.exp(-t / (sec * 0.6));
  }
  ajouter(b, bruit(sec, seed, (t) => mel(900, 300, t / sec), (t) => lisse(t / 0.6) * Math.exp(-t / (sec * 0.55)) * 0.5), 0, 1);
  return fondu(b, 0.05, 0.6);
}
/** Contre décisif : impact sec de la main sur le ballon, claquement contre la planche. */
function contre(seed = 431) {
  const b = aigu(0.3, seed, (t) => expo(t, 0.01) * att(t, 0.0003));
  for (let i = 0; i < b.length; i++) b[i] += 0.9 * sin(140 * (1 + 0.8 * expo(i / SR, 0.01)), i / SR) * expo(i / SR, 0.07);
  ajouter(b, bande(0.2, seed + 1, () => 820, 1.4, (t) => expo(t, 0.04)), 0.02, 0.9);
  // planche : résonance de plexiglas
  const p = buf(0.9);
  for (let i = 0; i < p.length; i++) {
    const t = i / SR;
    p[i] = (sin(330, t) * 0.5 + sin(517, t, 1) * 0.3 + sin(842, t, 2) * 0.2) * expo(t, 0.18) * att(t, 0.001);
  }
  ajouter(b, p, 0.03, 0.55);
  return fondu(avecReverbe(b, 0.4, 1.4, 0.86, 0.45), 0.0003, 0.3);
}
/** Coup grave (révélation d'un score) : « boum » sourd. */
function boum(seed = 441) {
  const b = buf(2.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(48 * (1 + 0.7 * expo(t, 0.04)), t) * expo(t, 0.45) * att(t, 0.002);
  }
  ajouter(b, bruit(0.5, seed, () => 300, (t) => expo(t, 0.1)), 0, 0.5);
  return fondu(avecReverbe(b, 0.4, 1.2, 0.86, 0.5), 0.001, 0.4);
}
/** Montée du ralenti (souffle étiré + grave qui gonfle). */
function montee(sec = 3.4, seed = 451) {
  const b = bande(sec, seed, (t) => mel(200, 1800, (t / sec) ** 2), 0.8, (t) => lisse(t / sec) ** 1.4 * lisse((sec - t) / 0.08));
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] += 0.5 * sin(mel(45, 70, t / sec), t) * lisse(t / sec) * lisse((sec - t) / 0.08);
  }
  return fondu(b, 0.05, 0.02);
}
/** Pastille de série qui s'allume : « tock » électronique. */
function pastille(f = 880) {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) + 0.4 * sin(f * 2, t, 1)) * expo(t, 0.07) * att(t, 0.001);
  }
  ajouter(b, bruit(0.05, 461, () => 2500, (t) => expo(t, 0.008)), 0, 0.3);
  return fondu(avecReverbe(b, 0.25, 0.5, 0.8, 0.5), 0.0005, 0.1);
}
/** Foule adverse qui se tait d'un coup (souffle coupé), puis rumeur. */
function silenceFoule(seed = 471) {
  const d = 3;
  const b = bande(d, seed, () => 700, 0.6, (t) => (t < 0.35 ? 1 : Math.exp(-(t - 0.35) / 0.25)) * 0.9);
  ajouter(b, bruit(d, seed + 1, () => 200, (t) => (t < 0.35 ? 1 : 0.25) * 0.6), 0, 1);
  return fondu(passeBas(b, () => 4000), 0.01, 0.6);
}

// ====================================================================== MIAMI (scène 4)
om("plateau", plateau(10), 0.3);
om("projecteur", projecteur(), 0.6);
om("rue-nuit", rueNuit(12), 0.4);
om("deception", deception(4), 0.6);
om("feu", feu(8), 0.5);
om("embrase", embrase(), 0.7);
om("mer", mer(12), 0.45);
om("neon", neon(4), 0.25);
om("survol", survol(3.4), 0.55);
om("foule-miami", S.foule(12, 501, 0.75), 0.5);
om("foule-calme", S.foule(12, 503, 0.15), 0.38);
om("rugissement", S.rugissement(6.5, 507), 0.85);
om("ovation", S.ovation(8, 509), 0.8);
om("applaudir", S.applaudir(4.5, 511, 0.8), 0.6);
om("flashs", S.flashs(8, 513, 14), 0.35);
om("buzzer", S.buzzer(), 0.8);
om("confettis", S.confettis(5), 0.5);
om("journaux", journaux(2.8), 0.5);
om("arene-vide", areneVide(10), 0.35);
om("extinction", extinction(), 0.7);
om("voiture", voiture(5), 0.5);
om("rebond-a", S.rebond(1, 21), 0.75);
om("rebond-b", S.rebond(0.9, 22), 0.7);
om("filet", S.filet(), 0.6);
om("crisse", S.crisse(23), 0.5);
om("saut", S.saut(), 0.7);
om("pas-a", S.pasCourse(3), 0.6);
om("pas-b", S.pasCourse(4), 0.6);
om("coeur", S.coeur(), 0.7);
om("pastille", pastille(880), 0.5);
om("boum", boum(), 0.8);
[523.25, 659.25, 783.99, 880, 1046.5].forEach((f, i) => om(`tintement-${i}`, S.tintement(f, 2.6), 0.55));
om("nappe-fin", S.nappeFin(6), 0.4);

// ====================================================================== FINALE 2016 (scène 5)
of("foule-adverse", S.foule(12, 601, 0.85), 0.55);
of("foule-tendue", S.foule(12, 603, 0.4), 0.48);
of("silence", silenceFoule(), 0.7);
of("rugissement", S.rugissement(6.5, 607), 0.9);
of("ovation", S.ovation(9, 609), 0.8);
of("buzzer", S.buzzer(), 0.8);
of("confettis", S.confettis(5), 0.55);
of("flashs", S.flashs(8, 613, 16), 0.35);
of("tension", S.tension(9), 0.55);
of("coeur", S.coeur(), 0.75);
of("ralenti", S.ralenti(1.8), 0.6);
of("montee", montee(3.0), 0.55);
of("contre", contre(), 0.9);
of("boum", boum(641), 0.85);
of("pastille", pastille(880), 0.5);
of("pastille-grave", pastille(587.33), 0.5);
of("rebond-a", S.rebond(1, 31), 0.75);
of("rebond-b", S.rebond(0.9, 32), 0.7);
of("crisse-a", S.crisse(33), 0.5);
of("crisse-b", S.crisse(34, 0.2), 0.45);
of("pas-a", S.pasCourse(5), 0.65);
of("pas-b", S.pasCourse(6), 0.65);
of("saut", S.saut(), 0.7);
of("applaudir", S.applaudir(5, 619, 0.8), 0.6);
console.log("sons des lieux « miami » et « finale » (LeBron) écrits dans", DM, "et", DF);
void passeHaut;
