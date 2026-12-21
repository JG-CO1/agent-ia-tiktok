/**
 * Sons des lieux « portugal » (scène 4 : 2014, finale de l'Euro 2016, Ligue des nations 2019 ; scène 6 : 2026, six globes, adieux, records) et
 * « riyad » (scène 5 : Arabie saoudite ; scène 6 : 900 buts, capitaine, doublé du 16 décembre 2026, 990 · 991) de
 * « La vie de Cristiano Ronaldo racontée façon Roblox » : 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique, aucun chant de foule
 * articulé, aucun commentateur. Générés dans video/public/sfx/ronaldo/portugal/ et video/public/sfx/ronaldo/riyad/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-ronaldo-d.ts`.
 */
import fs from "node:fs";
import { SR, TAU, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, rng, sin } from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-a";
import * as S from "../src/audio/synth-sportif-e";

const DP = "video/public/sfx/ronaldo/portugal";
const DR = "video/public/sfx/ronaldo/riyad";
fs.mkdirSync(DP, { recursive: true });
fs.mkdirSync(DR, { recursive: true });
const op = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DP, nom, b, pic);
const or = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DR, nom, b, pic);

const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const somme = (...bs: Float32Array[]) => {
  const n = Math.max(...bs.map((b) => b.length));
  const o = new Float32Array(n);
  for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i];
  return o;
};

// ====================================================================== sons propres
/** Coup de sifflet d'arbitre (roulé). */
function sifflet(sec = 0.55, seed = 4011) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2950 + 60 * Math.sin(TAU * 31 * t);
    ph += (TAU * f) / SR;
    b[i] = (Math.sin(ph) + 0.18 * Math.sin(2 * ph)) * (0.75 + 0.25 * Math.sin(TAU * 31 * t)) * lisse(t / 0.02) * lisse((sec - t) / 0.06);
  }
  ajouter(b, bande(sec, seed, () => 3000, 1.2, (t) => 0.12 * lisse(t / 0.02) * lisse((sec - t) / 0.06)), 0, 1);
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.002, 0.05);
}
function siffletFin() {
  const b = buf(2.6);
  ajouter(b, sifflet(0.3, 4021), 0, 1);
  ajouter(b, sifflet(0.3, 4022), 0.45, 1);
  ajouter(b, sifflet(1.1, 4023), 0.9, 1);
  return b;
}
/** Frappe de ballon : `force` 0 → touche, 1 → tir. */
function frappe(force = 1, seed = 4031) {
  const b = buf(0.7);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(mel(170, 110, force) * (1 + 0.9 * expo(t, 0.008)), t) * expo(t, mel(0.03, 0.08, force)) * att(t, 0.0006);
  }
  ajouter(b, bande(0.05, seed, () => mel(1700, 1100, force), 1.3, (t) => expo(t, 0.008)), 0, mel(0.4, 0.9, force));
  return fondu(avecReverbe(b, 0.22, 0.6, 0.8, 0.5), 0.0003, 0.12);
}
/** Tête : choc mat plus sourd qu'une frappe. */
function tete(seed = 4041) {
  const b = buf(0.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(140 * (1 + 0.5 * expo(t, 0.01)), t) * expo(t, 0.05) * att(t, 0.001);
  }
  ajouter(b, bande(0.04, seed, () => 900, 1.1, (t) => expo(t, 0.01)), 0, 0.6);
  return fondu(avecReverbe(b, 0.22, 0.6, 0.8, 0.5), 0.0005, 0.1);
}
/** Coup grave feutré (score, transition). */
function boum(seed = 4051) {
  const b = buf(3);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.9 * sin(48 * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.7) * att(t, 0.002);
  }
  ajouter(b, bruit(0.6, seed, () => 180, (t) => expo(t, 0.12)), 0, 0.5);
  return fondu(avecReverbe(b, 0.35, 1.6, 0.88, 0.4), 0.001, 0.4);
}
/** Feu d'artifice : sifflement, détonation grave, crépitements. */
function artifice(seed = 4061) {
  const b = buf(2.6);
  ajouter(b, bande(0.5, seed, (t) => mel(1800, 3400, t / 0.5), 6, (t) => 0.15 * lisse(t / 0.1) * lisse((0.5 - t) / 0.05)), 0, 1);
  const e0 = 0.55;
  for (let i = Math.round(e0 * SR); i < b.length; i++) {
    const t = i / SR - e0;
    b[i] += 0.9 * sin(55 * (1 + 0.6 * expo(t, 0.02)), t) * expo(t, 0.25) * att(t, 0.001);
  }
  ajouter(b, bruit(1.2, seed + 1, () => 900, (t) => expo(t, 0.18)), e0, 0.7);
  const r = rng(seed + 2);
  for (let k = 0; k < 40; k++) ajouter(b, bande(0.02, seed + 10 + k, () => 2500 + r() * 3000, 1.5, (t) => expo(t, 0.004)), e0 + 0.25 + r() * 1.4, 0.2 + r() * 0.3);
  return fondu(avecReverbe(b, 0.45, 1.5, 0.88, 0.45), 0.002, 0.3);
}
/** Carillon doré (trophée, record). */
function carillon(base = 783.99) {
  const b = buf(3.2);
  [1, 1.26, 1.5, 2].forEach((m, k) => {
    const f = base * m;
    const t0 = k * 0.09;
    for (let i = Math.round(t0 * SR); i < b.length; i++) {
      const t = i / SR - t0;
      b[i] += 0.25 * (sin(f, t) + 0.3 * sin(f * 2.76, t)) * expo(t, 0.9) * att(t, 0.002);
    }
  });
  return fondu(avecReverbe(b, 0.4, 1.4, 0.88, 0.5), 0.001, 0.4);
}
/** Tic de compteur qui défile (clic métallique doux). */
function compteur(f = 2400) {
  const b = buf(0.12);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (sin(f, t) + 0.4 * sin(f * 1.5, t)) * expo(t, 0.012) * att(t, 0.0004);
  }
  ajouter(b, bande(0.02, 4071, () => 5000, 1.5, (t) => expo(t, 0.003)), 0, 0.4);
  return fondu(b, 0.0003, 0.02);
}
/** Glaçons dans une poche (cliquetis froid). */
function glace(seed = 4081) {
  const b = buf(1.2);
  const r = rng(seed);
  for (let k = 0; k < 26; k++) {
    const f = 2600 + r() * 2600;
    const t0 = r() * 0.8;
    for (let i = Math.round(t0 * SR); i < Math.min(b.length, Math.round((t0 + 0.08) * SR)); i++) {
      const t = i / SR - t0;
      b[i] += 0.3 * sin(f, t) * expo(t, 0.01) * att(t, 0.0005);
    }
  }
  ajouter(b, bruit(1.0, seed + 1, () => 3000, (t) => 0.25 * lisse(t / 0.1) * expo(t, 0.4)), 0, 1);
  return fondu(avecReverbe(b, 0.15, 0.4, 0.78, 0.5), 0.001, 0.15);
}
/** Bande auto-agrippante / bandage qu'on serre (frottement déchirant). */
function velcro(seed = 4091) {
  const b = bande(0.8, seed, (t) => 2400 + 800 * Math.sin(TAU * 40 * t), 1.4, (t) => lisse(t / 0.05) * lisse((0.75 - t) / 0.2) * (0.6 + 0.4 * Math.sin(TAU * 55 * t)));
  return fondu(avecReverbe(b, 0.12, 0.3, 0.76, 0.5), 0.002, 0.1);
}
/** Tissu qui glisse (bandeau retiré). */
function glisse(seed = 4101) {
  const b = bande(1.1, seed, (t) => 1800 + 900 * t, 0.9, (t) => Math.sin((Math.PI * t) / 1.1) ** 2 * 0.6);
  return fondu(b, 0.01, 0.1);
}
/** Objet léger posé sur un socle (toc doux). */
function pose(seed = 4111) {
  const b = buf(0.8);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(230 * (1 + 0.2 * expo(t, 0.01)), t) * expo(t, 0.06) * att(t, 0.001) * 0.7;
  }
  ajouter(b, bruit(0.15, seed, () => 1400, (t) => expo(t, 0.02)), 0, 0.4);
  return fondu(avecReverbe(b, 0.35, 1.0, 0.86, 0.5), 0.0005, 0.2);
}
/** Souffle grave (nappe de tension sans note). */
function souffle(sec = 6, seed = 4121) {
  const a = bruit(sec, seed, () => 140, (t) => Math.sin((Math.PI * t) / sec) ** 1.2 * 0.7);
  const h = buf(sec);
  for (let i = 0; i < h.length; i++) h[i] = 0.25 * sin(55, i / SR) * Math.sin((Math.PI * (i / SR)) / sec) ** 1.5;
  return fondu(avecReverbe(somme(a, h), 0.3, 1.5, 0.86, 0.4), 0.2, 0.6);
}
/** Vent dans un stade vide (sifflement doux sous le toit). */
function ventVide(L: number, seed = 4131) {
  const xf = 1.4;
  const n = L + xf;
  const s = somme(bande(n, seed, (t) => 520 + 200 * Math.sin(TAU * 0.07 * t), 2.2, (t) => 0.4 + 0.2 * Math.sin(TAU * 0.11 * t)), bruit(n, seed + 1, () => 200, () => 0.3));
  return A.boucle(avecReverbe(s, 0.4, 1.6, 0.88, 0.4), L, xf);
}
/** Vent du désert, sable qui glisse (boucle). */
function ventDesert(L: number, seed = 4141) {
  const xf = 1.4;
  const n = L + xf;
  const v = bande(n, seed, (t) => 420 + 160 * Math.sin(TAU * 0.09 * t), 0.5, (t) => 0.5 + 0.3 * Math.sin(TAU * 0.13 * t));
  const sable = bande(n, seed + 1, (t) => 4200 + 600 * Math.sin(TAU * 0.2 * t), 0.9, (t) => 0.12 + 0.08 * Math.sin(TAU * 0.17 * t + 1));
  return A.boucle(somme(v, bruit(n, seed + 2, () => 160, () => 0.35), sable), L, xf);
}
/** Avion de ligne qui passe (grondement filtré qui monte puis s'éloigne, léger Doppler). */
function avion(sec = 7, seed = 4151) {
  const env = (t: number) => Math.pow(Math.sin(Math.PI * Math.min(1, t / sec)), 1.6);
  const g = bruit(sec, seed, (t) => 260 + 520 * env(t), (t) => 0.9 * env(t));
  const h = bande(sec, seed + 1, (t) => 900 - 260 * (t / sec), 6, (t) => 0.25 * env(t));
  const b = buf(sec);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = g[i] + h[i] + 0.18 * env(t) * sin(118 - 14 * (t / sec), t);
  }
  return fondu(b, 0.05, 0.3);
}
/** Ville moderne de nuit : rumeur, trafic lointain, climatisations (boucle, sans voix). */
function villeModerne(L: number, seed = 4161) {
  const xf = 1.5;
  const base = A.ville(L, seed);
  const h = buf(L + xf);
  for (let i = 0; i < h.length; i++) h[i] = 0.05 * (sin(60, i / SR) + 0.5 * sin(120, i / SR, 1));
  const b = new Float32Array(Math.round((L + xf) * SR));
  for (let i = 0; i < b.length; i++) b[i] = base[i % base.length] + h[i];
  return A.boucle(b, L, xf);
}
/** Tambours lointains de tribune (battements sourds réguliers, sans voix). */
function tambours(L: number, seed = 4171) {
  const b = buf(L);
  const pas = 0.46;
  for (let k = 0; k * pas < L - 0.3; k++) {
    const t0 = k * pas;
    const fort = k % 4 === 0 ? 1 : 0.6;
    for (let i = 0; i < 0.3 * SR && Math.round(t0 * SR) + i < b.length; i++) {
      const t = i / SR;
      b[Math.round(t0 * SR) + i] += fort * sin(70 * (1 + 0.4 * expo(t, 0.02)), t) * expo(t, 0.09) * att(t, 0.002);
    }
  }
  ajouter(b, bruit(L, seed, () => 300, () => 0.05), 0, 1);
  return fondu(avecReverbe(b, 0.45, 1.5, 0.86, 0.45), 0.01, 0.3);
}
/** Porte de vestiaire qui s'ouvre (grincement court, battant). */
function porte(seed = 4181) {
  const b = bande(1.0, seed, (t) => 900 + 500 * Math.sin(TAU * 1.5 * t), 3, (t) => lisse(t / 0.1) * expo(t, 0.35) * 0.4);
  ajouter(b, A.choc(0.6), 0.55, 0.35);
  return fondu(avecReverbe(b, 0.3, 0.7, 0.84, 0.5), 0.005, 0.2);
}
/** Six tintements dorés montants (globes). */
const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

// ====================================================================== PORTUGAL
op("stade-nuit", S.foule(12, 4201, 0.25), 0.36);
op("foule", S.foule(12, 4203, 0.75), 0.5);
op("foule-tendue", S.foule(12, 4205, 0.35), 0.42);
op("foule-ete", S.foule(12, 4207, 0.6), 0.46);
op("rugissement", S.rugissement(6.5, 4209), 0.85);
op("ovation", S.ovation(9, 4211), 0.85);
op("applaudir", S.applaudir(5, 4213, 0.8), 0.6);
op("applaudir-doux", S.applaudir(4, 4215, 0.35), 0.45);
op("cri", A.cri(1.4, 4217), 0.55);
op("sifflet", sifflet(0.55, 4219), 0.55);
op("sifflet-fin", siffletFin(), 0.6);
op("frappe", frappe(1, 4221), 0.85);
op("touche", frappe(0.15, 4223), 0.45);
op("tete", tete(4225), 0.75);
op("filet", S.filet(), 0.6);
op("choc", A.choc(0.9), 0.75);
op("pas-a", S.pasCourse(61), 0.55);
op("pas-b", S.pasCourse(62), 0.55);
op("pas-c", A.pas("herbe", 63, 0.8), 0.45);
op("pas-d", A.pas("herbe", 64, 0.8), 0.45);
op("coeur", S.coeur(), 0.75);
op("ralenti", S.ralenti(1.8), 0.6);
op("tension", S.tension(8), 0.5);
op("boum", boum(4231), 0.85);
op("confettis", S.confettis(5), 0.55);
op("artifice", artifice(4233), 0.6);
op("artifice-b", artifice(4235), 0.55);
op("carillon", carillon(783.99), 0.6);
op("flashs", S.flashs(6, 4237, 14), 0.4);
op("whoosh", A.whoosh(1.0, 4239), 0.45);
op("vestiaire", A.couloir(12, 4241), 0.35);
op("porte", porte(4243), 0.5);
op("glace", glace(4245), 0.5);
op("velcro", velcro(4247), 0.45);
op("glisse", glisse(4249), 0.4);
op("pose", pose(4251), 0.55);
op("souffle", souffle(6, 4253), 0.45);
op("vent-vide", ventVide(12, 4255), 0.35);
op("compteur", compteur(2400), 0.4);
op("nappe-fin", S.nappeFin(7), 0.4);
NOTES.forEach((f, i) => op(`tinte-${i}`, S.tintement(f, 2.4), 0.5));

// ====================================================================== RIYAD
or("vent-desert", ventDesert(12, 4301), 0.36);
or("avion", avion(7, 4303), 0.6);
or("ville", villeModerne(12, 4305), 0.34);
or("foule", S.foule(12, 4307, 0.75), 0.5);
or("foule-ardente", S.foule(12, 4309, 0.95), 0.52);
or("tambours", tambours(12, 4311), 0.4);
or("rugissement", S.rugissement(6.5, 4313), 0.85);
or("ovation", S.ovation(9, 4315), 0.85);
or("applaudir", S.applaudir(5, 4317, 0.8), 0.6);
or("sifflet", sifflet(0.55, 4319), 0.55);
or("sifflet-fin", siffletFin(), 0.6);
or("frappe", frappe(1, 4321), 0.85);
or("touche", frappe(0.15, 4323), 0.45);
or("tete", tete(4325), 0.75);
or("filet", S.filet(), 0.6);
or("pas-a", S.pasCourse(71), 0.55);
or("pas-b", S.pasCourse(72), 0.55);
or("pas-c", A.pas("carrelage", 73, 0.8), 0.45);
or("pas-d", A.pas("carrelage", 74, 0.8), 0.45);
or("boum", boum(4331), 0.85);
or("artifice", artifice(4333), 0.6);
or("artifice-b", artifice(4335), 0.55);
or("confettis", S.confettis(5), 0.55);
or("carillon", carillon(880), 0.6);
or("carillon-grave", carillon(587.33), 0.6);
or("compteur", compteur(2600), 0.4);
or("whoosh", A.whoosh(1.0, 4337), 0.45);
or("whoosh-long", A.whoosh(2.2, 4339), 0.45);
or("tension", S.tension(8), 0.5);
or("flashs", S.flashs(6, 4341, 16), 0.4);
or("souffle", souffle(6, 4343), 0.45);
or("nappe-fin", S.nappeFin(7), 0.4);
or("coeur", S.coeur(), 0.75);
console.log("sfx ronaldo D : ok");
