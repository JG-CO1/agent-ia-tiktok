/**
 * Sons des lieux « lisbonne » (scène 2 : Lisbonne, le tram, le dortoir la nuit, l'entraînement, les débuts du 14 août 2002, la porte de lumière,
 * la soirée face aux rouges, le couloir et la valise) et « madrid » (scène 4 : présentation de 2009, buts, records, sphères dorées, coupes)
 * de « La vie de Cristiano Ronaldo racontée façon Roblox » : 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique, aucun chant de foule
 * articulé, aucun commentateur. Générés dans video/public/sfx/ronaldo/lisbonne/ et video/public/sfx/ronaldo/madrid/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-ronaldo-b.ts`.
 */
import fs from "node:fs";
import { SR, TAU, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, rng, sin } from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-a";
import * as Bt from "../src/audio/synth-sportif-b";
import * as S from "../src/audio/synth-sportif-e";

const DL = "video/public/sfx/ronaldo/lisbonne";
const DM = "video/public/sfx/ronaldo/madrid";
fs.mkdirSync(DL, { recursive: true });
fs.mkdirSync(DM, { recursive: true });
const ol = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DL, nom, b, pic);
const om = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DM, nom, b, pic);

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

// ====================================================================== sons propres
/** Coup de sifflet d'arbitre (court ou long). */
function sifflet(sec = 0.55, seed = 2111) {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 2950 + 60 * Math.sin(TAU * 31 * t);
    ph += (TAU * f) / SR;
    const roule = 0.75 + 0.25 * Math.sin(TAU * 31 * t);
    b[i] = (Math.sin(ph) + 0.18 * Math.sin(2 * ph)) * roule * lisse(t / 0.02) * lisse((sec - t) / 0.06);
  }
  ajouter(b, bande(sec, seed, () => 3000, 1.2, (t) => 0.12 * lisse(t / 0.02) * lisse((sec - t) / 0.06)), 0, 1);
  return fondu(avecReverbe(b, 0.3, 0.9, 0.84, 0.5), 0.002, 0.05);
}
/** Trois coups de sifflet de fin de match (court, court, long). */
function siffletFin() {
  const b = buf(2.6);
  ajouter(b, sifflet(0.3, 2121), 0, 1);
  ajouter(b, sifflet(0.3, 2122), 0.45, 1);
  ajouter(b, sifflet(1.1, 2123), 0.9, 1);
  return b;
}
/** Frappe de ballon : `force` 0 → passe, 1 → tir. */
function frappe(force = 1, seed = 2131) {
  const b = buf(0.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(mel(150, 110, force) * (1 + 0.9 * expo(t, 0.008)), t) * expo(t, mel(0.05, 0.08, force)) * att(t, 0.0006);
  }
  ajouter(b, bande(0.05, seed, () => mel(1600, 1100, force), 1.3, (t) => expo(t, 0.008)), 0, mel(0.5, 0.9, force));
  return fondu(avecReverbe(b, 0.22, 0.6, 0.8, 0.5), 0.0003, 0.12);
}
/** Touche de balle au pied (petite, feutrée). */
function touche(seed = 2141) {
  const b = buf(0.25);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(180 * (1 + 0.5 * expo(t, 0.006)), t) * expo(t, 0.03) * att(t, 0.0008);
  }
  ajouter(b, bande(0.03, seed, () => 1300, 1.2, (t) => expo(t, 0.006)), 0, 0.3);
  return fondu(b, 0.0005, 0.05);
}
/** Mouettes : cris descendants espacés, loin (boucle). */
function mouettes(L: number, seed = 2151) {
  const xf = 1.0;
  const n = L + xf;
  const b = buf(n);
  const r = rng(seed);
  for (let k = 0; k < L * 0.7; k++) {
    const t0 = r() * (n - 1);
    const nb = 1 + Math.floor(r() * 3);
    const f0 = 1500 + r() * 500;
    for (let j = 0; j < nb; j++) {
      const sec = 0.28 + r() * 0.12;
      const c = buf(sec);
      let ph = 0;
      for (let i = 0; i < c.length; i++) {
        const t = i / SR;
        const f = f0 * (1.15 - 0.4 * (t / sec)) + 40 * Math.sin(TAU * 38 * t);
        ph += (TAU * f) / SR;
        c[i] = (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph)) * lisse(t / 0.03) * lisse((sec - t) / 0.12) * 0.25;
      }
      ajouter(b, c, t0 + j * 0.36, 0.5 + r() * 0.5);
    }
  }
  return A.boucle(avecReverbe(b, 0.35, 1.2, 0.85, 0.5), L, xf);
}
/** Tram qui monte la rue : grondement du moteur, crissement métallique des roues, cliquetis des joints de rails (boucle). */
function tram(L: number, seed = 2161) {
  const xf = 1.2;
  const n = L + xf;
  const g = buf(n);
  for (let i = 0; i < g.length; i++) {
    const t = i / SR;
    g[i] = 0.22 * (sin(55, t) + 0.6 * sin(110, t, 0.5) + 0.3 * sin(165, t, 1)) * (0.8 + 0.2 * Math.sin(TAU * 0.7 * t));
  }
  const roul = bruit(n, seed, () => 380, () => 0.35);
  const cris = bande(n, seed + 1, (t) => 3400 + 300 * Math.sin(TAU * 0.13 * t), 0.8, (t) => 0.05 * Math.max(0, Math.sin(TAU * 0.11 * t)) ** 4);
  const b = somme(g, roul, cris);
  const r = rng(seed + 2);
  for (let t0 = 0.2; t0 < n - 0.3; t0 += 0.9 + r() * 0.15)
    for (const d of [0, 0.11]) {
      const c = buf(0.12);
      for (let i = 0; i < c.length; i++) {
        const t = i / SR;
        c[i] = (sin(240, t) + 0.5 * sin(610, t)) * expo(t, 0.02) * att(t, 0.0008);
      }
      ajouter(c, bande(0.05, seed + 3 + Math.floor(t0 * 10), () => 1800, 1.2, (t) => expo(t, 0.01)), 0, 0.4);
      ajouter(b, c, t0 + d, 0.45);
    }
  return A.boucle(b, L, xf);
}
/** Cloche du tram : deux tintements clairs. */
function clocheTram() {
  const b = buf(2.0);
  for (const t0 of [0, 0.32]) ajouter(b, S.tintement(1240, 1.4), t0, 0.8);
  return fondu(b, 0.001, 0.3);
}
/** Nuit au dortoir : souffle, lointain clapotis, un bateau qui passe (boucle). */
function nuitEstuaire(L: number, seed = 2171) {
  const xf = 1.2;
  const n = L + xf;
  const v = bruit(n, seed, () => 240, (t) => 0.18 + 0.05 * Math.sin(TAU * 0.07 * t));
  const eau = bruit(n, seed + 1, (t) => 600 + 220 * Math.max(0, Math.sin(TAU * 0.21 * t)) ** 2, (t) => 0.08 + 0.12 * Math.max(0, Math.sin(TAU * 0.21 * t + 0.5)) ** 3);
  const g = A.grillons(n, seed + 2);
  return A.boucle(somme(v, eau, gain(g, 0.35)), L, xf);
}
/** Tic-tac de réveil (doux). */
function tictac(n = 8, pas = 0.5) {
  const b = buf(n * pas + 0.3);
  for (let k = 0; k < n; k++) {
    const f = k % 2 ? 1500 : 2100;
    const m = buf(0.06);
    for (let i = 0; i < m.length; i++) {
      const t = i / SR;
      m[i] = (sin(f, t) + 0.4 * sin(f * 2.3, t)) * expo(t, 0.008) * att(t, 0.0003);
    }
    ajouter(b, m, k * pas, k % 2 ? 0.75 : 1);
  }
  return fondu(avecReverbe(b, 0.15, 0.4, 0.75, 0.5), 0.001, 0.1);
}
/** Projecteur de stade qui s'allume : claquement électrique sec + montée d'un bourdonnement. */
function projecteur(seed = 2181) {
  const b = buf(1.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(62 * (1 + 0.6 * expo(t, 0.02)), t) * expo(t, 0.12) * att(t, 0.0008) * 0.9;
    b[i] += 0.14 * (sin(100, t) + 0.5 * sin(200, t) + 0.25 * sin(300, t)) * lisse(t / 0.25) * lisse((1.6 - t) / 0.6);
  }
  ajouter(b, bande(0.06, seed, () => 2400, 1.0, (t) => expo(t, 0.01)), 0, 0.8);
  return fondu(avecReverbe(b, 0.4, 1.6, 0.88, 0.5), 0.0005, 0.3);
}
/** Valise qui se ferme : couvercle qui retombe (choc sourd), puis deux fermoirs métalliques (clac clac). */
function valise(seed = 2191) {
  const b = buf(1.2);
  const choc = buf(0.4);
  for (let i = 0; i < choc.length; i++) {
    const t = i / SR;
    choc[i] = sin(130 * (1 + 0.4 * expo(t, 0.01)), t) * expo(t, 0.06) * att(t, 0.001);
  }
  ajouter(choc, bruit(0.12, seed, () => 700, (t) => expo(t, 0.02)), 0, 0.6);
  ajouter(b, choc, 0, 1);
  for (const [t0, f] of [[0.28, 3200], [0.42, 2900]] as Array<[number, number]>) {
    const c = buf(0.08);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = (sin(f, t) + 0.6 * sin(f * 1.7, t)) * expo(t, 0.008) * att(t, 0.0002);
    }
    ajouter(c, bande(0.02, seed + Math.floor(f), () => 5000, 1.2, (t) => expo(t, 0.003)), 0, 0.6);
    ajouter(b, c, t0, 0.7);
  }
  return fondu(avecReverbe(b, 0.12, 0.4, 0.75, 0.5), 0.0005, 0.1);
}
/** Grave sourd (impact de titre). */
function boum(seed = 2201) {
  const b = buf(2.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(48 * (1 + 0.7 * expo(t, 0.04)), t) * expo(t, 0.45) * att(t, 0.002);
  }
  ajouter(b, bruit(0.5, seed, () => 300, (t) => expo(t, 0.1)), 0, 0.5);
  return fondu(avecReverbe(b, 0.4, 1.2, 0.86, 0.5), 0.001, 0.4);
}
/** Clameur qui monte puis s'éteint. */
function clameur(sec = 6, seed = 2211) {
  const f = S.foule(sec, seed, 0.85);
  for (let i = 0; i < f.length; i++) {
    const t = i / SR;
    f[i] *= lisse(t / 1.6) * lisse((sec - t) / 2.4);
  }
  return fondu(f, 0.05, 0.4);
}
/** Foule qui s'éloigne (passage dans la porte de lumière) : rumeur filtrée qui s'efface. */
function fouleLoin(sec = 4.5, seed = 2221) {
  const f = S.foule(sec, seed, 0.4);
  const o = buf(sec);
  let y = 0;
  for (let i = 0; i < f.length && i < o.length; i++) {
    const t = i / SR;
    const k = Math.min(1, t / sec);
    const a = mel(0.35, 0.04, k);
    y += a * (f[i] - y);
    o[i] = y * (1 - k) * 1.6;
  }
  return fondu(o, 0.05, 0.5);
}
/** Montée lumineuse douce (souffle aigu qui grandit, sans note de musique) : la porte de lumière. */
function lumiere(sec = 4, seed = 2231) {
  const b = bande(sec, seed, (t) => 1800 + 2400 * (t / sec), 0.9, (t) => 0.25 * lisse(t / (sec * 0.8)) * lisse((sec - t) / 0.4));
  ajouter(b, bruit(sec, seed + 1, () => 500, (t) => 0.2 * lisse(t / sec)), 0, 1);
  return fondu(avecReverbe(b, 0.5, 2.0, 0.9, 0.5), 0.05, 0.3);
}
/** Compteur qui défile (petits cliquetis rapides de plus en plus lents). */
function defile(sec = 2.4, seed = 2241) {
  const b = buf(sec + 0.2);
  let t0 = 0;
  let k = 0;
  while (t0 < sec) {
    const c = buf(0.03);
    for (let i = 0; i < c.length; i++) {
      const t = i / SR;
      c[i] = sin(2600 + (k % 3) * 220, t) * expo(t, 0.004) * att(t, 0.0002);
    }
    ajouter(b, c, t0, 0.6);
    t0 += mel(0.03, 0.12, (t0 / sec) ** 2);
    k++;
  }
  ajouter(b, bruit(sec, seed, () => 3000, () => 0.03), 0, 1);
  return fondu(b, 0.001, 0.1);
}
/** Fontaine (eau qui retombe, continue) — boucle. */
function fontaine(L: number, seed = 2251) {
  const xf = 1.0;
  const n = L + xf;
  const b = bruit(n, seed, (t) => 1400 + 200 * Math.sin(TAU * 0.3 * t), () => 0.35);
  ajouter(b, bande(n, seed + 1, () => 3800, 0.8, () => 0.12), 0, 1);
  return A.boucle(b, L, xf);
}
/** Feux d'artifice lointains : départs sifflants et éclatements. */
function artifice(sec = 4.5, seed = 2261) {
  const b = buf(sec);
  const r = rng(seed);
  for (let k = 0; k < 7; k++) {
    const t0 = 0.1 + r() * (sec - 1.4);
    ajouter(b, bande(0.6, seed + k, (t) => 1800 + 2000 * t, 0.8, (t) => 0.15 * lisse(t / 0.4)), t0, 1);
    const e = buf(0.9);
    for (let i = 0; i < e.length; i++) {
      const t = i / SR;
      e[i] = sin(70 * (1 + 0.5 * expo(t, 0.03)), t) * expo(t, 0.2) * att(t, 0.001);
    }
    ajouter(e, bruit(0.6, seed + 20 + k, () => 1500, (t) => expo(t, 0.15)), 0, 0.5);
    ajouter(b, e, t0 + 0.6, 0.6 + r() * 0.3);
  }
  return fondu(avecReverbe(b, 0.45, 1.6, 0.88, 0.5), 0.01, 0.4);
}

// ====================================================================== LISBONNE (scène 2)
ol("ville", A.ville(12, 2301), 0.36);
ol("mouettes", mouettes(12), 0.3);
ol("tram", tram(12), 0.42);
ol("cloche", clocheTram(), 0.45);
ol("vent", A.vent(12, 2303, 300, 1200, 3), 0.3);
ol("oiseaux", A.oiseaux(12, 2305, 22), 0.3);
ol("nuit", nuitEstuaire(12), 0.32);
ol("tictac", tictac(8, 0.5), 0.35);
ol("touche", touche(2307), 0.45);
ol("frappe", frappe(1, 2309), 0.85);
ol("passe", frappe(0.25, 2311), 0.6);
ol("filet", S.filet(), 0.6);
ol("sifflet", sifflet(0.4, 2313), 0.5);
ol("sifflet-fin", siffletFin(), 0.55);
ol("pas-a", S.pasCourse(31), 0.5);
ol("pas-b", S.pasCourse(32), 0.5);
ol("marche-a", Bt.pasTerre(33, 0.6), 0.4);
ol("marche-b", Bt.pasTerre(34, 0.6), 0.4);
ol("foule", S.foule(12, 2315, 0.55), 0.5);
ol("foule-calme", S.foule(12, 2317, 0.25), 0.38);
ol("flashs", S.flashs(8, 2319, 12), 0.35);
ol("rugissement", S.rugissement(6, 2321), 0.8);
ol("clameur", clameur(6.5), 0.75);
ol("applaudir", S.applaudir(4.5, 2323, 0.6), 0.55);
ol("foule-loin", fouleLoin(4.5), 0.4);
ol("lumiere", lumiere(4.2), 0.4);
ol("projecteur", projecteur(), 0.6);
ol("ralenti", S.ralenti(2.2), 0.55);
ol("whoosh", A.whoosh(0.6, 2325), 0.45);
ol("boum", boum(), 0.75);
ol("couloir", A.couloir(12, 2327), 0.3);
ol("porte", S.porte(), 0.5);
ol("valise", valise(), 0.6);
ol("casier", A.casier(2329), 0.5);

// ====================================================================== MADRID (scène 4)
om("ville", A.ville(12, 2401), 0.36);
om("fontaine", fontaine(12), 0.3);
om("foule", S.foule(12, 2403, 0.6), 0.5);
om("foule-calme", S.foule(12, 2405, 0.22), 0.36);
om("ovation", S.ovation(9, 2407), 0.8);
om("applaudir", S.applaudir(4.5, 2409, 0.8), 0.6);
om("rugissement", S.rugissement(6.5, 2411), 0.85);
om("flashs", S.flashs(8, 2413, 14), 0.38);
om("frappe", frappe(1, 2415), 0.85);
om("filet", S.filet(), 0.6);
om("sifflet", sifflet(0.4, 2417), 0.5);
om("pas-a", S.pasCourse(41), 0.5);
om("pas-b", S.pasCourse(42), 0.5);
om("ralenti", S.ralenti(2.2), 0.55);
om("whoosh", A.whoosh(0.6, 2419), 0.45);
om("boum", boum(2421), 0.75);
om("defile", defile(2.4), 0.4);
om("defile-court", defile(1.2, 2423), 0.4);
om("confettis", S.confettis(5), 0.5);
om("artifice", artifice(4.5), 0.6);
om("nappe", S.nappeFin(7), 0.35);
[523, 659, 784, 988, 1175].forEach((f, i) => om(`tintement-${i}`, S.tintement(f, 2.6), 0.45));
console.log("sons ronaldo-b écrits :", fs.readdirSync(DL).length, "lisbonne,", fs.readdirSync(DM).length, "madrid");
