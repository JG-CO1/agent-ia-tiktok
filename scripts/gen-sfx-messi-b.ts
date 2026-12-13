/**
 * Sons des lieux « barcelone » (scène 2 : océan, essai, dirigeant, serviette, La Masia, mal du pays, progression, débuts 2004) et
 * « reconquete » (scène 5 : Maracanã 2021, départ de Barcelone, Paris, Finalissima 2022) de « La vie de Lionel Messi racontée façon Roblox » :
 * 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique, aucun chant de foule articulé, aucun commentateur.
 * Générés dans video/public/sfx/messi/barcelone/ et video/public/sfx/messi/reconquete/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-messi-b.ts`.
 */
import fs from "node:fs";
import { SR, TAU, ajouter, att, avecReverbe, bande, bruit, buf, ecrireSfx, expo, fondu, lisse, rng, sin } from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-a";
import * as Bt from "../src/audio/synth-sportif-b";
import * as S from "../src/audio/synth-sportif-e";

const DB = "video/public/sfx/messi/barcelone";
const DR = "video/public/sfx/messi/reconquete";
fs.mkdirSync(DB, { recursive: true });
fs.mkdirSync(DR, { recursive: true });
const ob = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DB, nom, b, pic);
const or = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DR, nom, b, pic);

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
/** Avion de ligne en croisière : souffle large des réacteurs, grondement grave, léger battement (boucle). */
function reacteurs(L: number, seed = 1101) {
  const xf = 1.4;
  const n = L + xf;
  const souffle = bruit(n, seed, (t) => 700 + 120 * Math.sin(TAU * 0.11 * t), () => 0.55);
  const sifflant = bande(n, seed + 1, () => 2300, 0.6, (t) => 0.08 * (0.8 + 0.2 * Math.sin(TAU * 0.07 * t)));
  const grave = buf(n);
  for (let i = 0; i < grave.length; i++) {
    const t = i / SR;
    grave[i] = 0.18 * (sin(62, t) + 0.5 * sin(93, t, 1)) * (0.85 + 0.15 * Math.sin(TAU * 1.3 * t));
  }
  return A.boucle(somme(souffle, sifflant, grave), L, xf);
}
/** Coup de sifflet d'arbitre (court ou long). */
function sifflet(sec = 0.55, seed = 1111) {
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
  ajouter(b, sifflet(0.3, 1121), 0, 1);
  ajouter(b, sifflet(0.3, 1122), 0.45, 1);
  ajouter(b, sifflet(1.1, 1123), 0.9, 1);
  return b;
}
/** Frappe de ballon : `force` 0 → passe, 1 → tir. */
function frappe(force = 1, seed = 1131) {
  const b = buf(0.6);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(mel(150, 110, force) * (1 + 0.9 * expo(t, 0.008)), t) * expo(t, mel(0.05, 0.08, force)) * att(t, 0.0006);
  }
  ajouter(b, bande(0.05, seed, () => mel(1600, 1100, force), 1.3, (t) => expo(t, 0.008)), 0, mel(0.5, 0.9, force));
  return fondu(avecReverbe(b, 0.22, 0.6, 0.8, 0.5), 0.0003, 0.12);
}
/** Touche de balle au pied (petite, feutrée). */
function touche(seed = 1141) {
  const b = buf(0.25);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(180 * (1 + 0.5 * expo(t, 0.006)), t) * expo(t, 0.03) * att(t, 0.0008);
  }
  ajouter(b, bande(0.03, seed, () => 1300, 1.2, (t) => expo(t, 0.006)), 0, 0.3);
  return fondu(b, 0.0005, 0.05);
}
/** Tic-tac d'horloge : 8 battements (tic aigu, tac plus grave), une par seconde × 0,5. */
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
/** Pages de calendrier qui s'envolent : froissements et souffles. */
function pages(sec = 3.2, seed = 1151) {
  const b = buf(sec);
  const r = rng(seed);
  for (let k = 0; k < 9; k++) {
    const t0 = 0.1 + (k / 9) * (sec - 0.6);
    ajouter(b, A.papier(seed + k), t0, 0.6);
    ajouter(b, A.whoosh(0.4, seed + 20 + k), t0 + 0.05, 0.25 + r() * 0.1);
  }
  return fondu(b, 0.01, 0.2);
}
/** Restaurant feutré : souffle de salle, tintements lointains de couverts et de verres, sans voix (boucle). */
function restaurant(L: number, seed = 1161) {
  const xf = 1.2;
  const n = L + xf;
  const b = bruit(n, seed, () => 320, (t) => 0.3 + 0.08 * Math.sin((TAU * 2 * t) / L));
  const r = rng(seed + 1);
  for (let k = 0; k < L * 2.2; k++) {
    const f = 2600 + r() * 2600;
    const m = buf(0.4);
    for (let i = 0; i < m.length; i++) {
      const t = i / SR;
      m[i] = (sin(f, t) + 0.5 * sin(f * 1.51, t)) * expo(t, 0.06) * att(t, 0.0005) * 0.12;
    }
    ajouter(b, m, r() * (n - 0.5), 0.4 + r() * 0.5);
  }
  return A.boucle(avecReverbe(b, 0.25, 0.8, 0.8, 0.5), L, xf);
}
/** Roulettes de valises sur le gravier (granuleux, régulier). */
function valises(sec = 4, seed = 1171) {
  const b = bruit(sec, seed, () => 900, (t) => 0.4 * (0.7 + 0.3 * Math.sin(TAU * 7 * t)) * lisse(t / 0.3) * lisse((sec - t) / 0.5));
  const r = rng(seed + 1);
  for (let k = 0; k < sec * 26; k++) ajouter(b, bande(0.015, seed + 3 + k, () => 2600 + r() * 2000, 1.4, (t) => expo(t, 0.004)), r() * (sec - 0.05), 0.15);
  return fondu(b, 0.05, 0.3);
}
/** Mer au loin (vagues lentes + brise) — boucle. */
function mer(L: number, seed = 1181) {
  const xf = 1.6;
  const n = L + xf;
  const vagues = bruit(n, seed, (t) => 500 + 380 * Math.max(0, Math.sin(TAU * 0.16 * t)) ** 2, (t) => 0.25 + 0.75 * Math.max(0, Math.sin(TAU * 0.16 * t + 0.4)) ** 3);
  const palmes = bande(n, seed + 1, (t) => 2600 + 600 * Math.sin(TAU * 0.3 * t), 0.7, (t) => 0.1 * (0.6 + 0.4 * Math.sin(TAU * 0.21 * t)));
  return A.boucle(somme(vagues, palmes), L, xf);
}
/** Nuit : grillons, souffle léger (boucle). */
function nuit(L: number, seed = 1191) {
  const xf = 1.0;
  const g = A.grillons(L + xf, seed);
  const v = bruit(L + xf, seed + 1, () => 260, () => 0.12);
  return A.boucle(somme(gain(g, 0.9), v), L, xf);
}
/** Clameur qui monte puis s'éteint (fin de scène, `sec` secondes). */
function clameur(sec = 6, seed = 1201) {
  const f = S.foule(sec, seed, 0.85);
  for (let i = 0; i < f.length; i++) {
    const t = i / SR;
    f[i] *= lisse(t / 1.6) * lisse((sec - t) / 2.4);
  }
  return fondu(f, 0.05, 0.4);
}
/** Grave sourd (impact de titre). */
function boum(seed = 1211) {
  const b = buf(2.2);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(48 * (1 + 0.7 * expo(t, 0.04)), t) * expo(t, 0.45) * att(t, 0.002);
  }
  ajouter(b, bruit(0.5, seed, () => 300, (t) => expo(t, 0.1)), 0, 0.5);
  return fondu(avecReverbe(b, 0.4, 1.2, 0.86, 0.5), 0.001, 0.4);
}
/** Stade vide de jour : vent dans les gradins, oiseaux rares, résonance (boucle). */
function stadeVide(L: number, seed = 1221) {
  const xf = 1.4;
  const n = L + xf;
  const v = bande(n, seed, (t) => 420 + 160 * Math.sin(TAU * 0.09 * t), 0.5, (t) => 0.5 + 0.3 * Math.sin(TAU * 0.13 * t));
  const o = A.oiseaux(L + xf, seed + 1, 6);
  return A.boucle(avecReverbe(somme(v, bruit(n, seed + 2, () => 140, () => 0.3), gain(o, 0.4)), 0.4, 1.4, 0.86, 0.4), L, xf);
}
/** Vestiaire : néon qui bourdonne, souffle (boucle). */
function vestiaire(L: number, seed = 1231) {
  return A.couloir(L, seed);
}
/** Objet posé dans un carton (choc sourd, carton). */
function carton(seed = 1241) {
  const b = buf(0.5);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = sin(210 * (1 + 0.3 * expo(t, 0.01)), t) * expo(t, 0.05) * att(t, 0.001);
  }
  ajouter(b, bruit(0.2, seed, () => 900, (t) => expo(t, 0.03)), 0, 0.6);
  return fondu(avecReverbe(b, 0.12, 0.3, 0.7, 0.5), 0.0005, 0.1);
}

// ====================================================================== BARCELONE (scène 2)
ob("reacteurs", reacteurs(12), 0.5);
ob("vent-haut", A.vent(12, 1301, 300, 1200, 3), 0.35);
ob("oiseaux", A.oiseaux(12, 1303, 22), 0.32);
ob("mer", mer(12), 0.4);
ob("frappe", frappe(1, 1305), 0.85);
ob("passe", frappe(0.25, 1307), 0.6);
ob("touche", touche(1309), 0.45);
ob("filet", S.filet(), 0.6);
ob("sifflet", sifflet(0.55, 1311), 0.5);
ob("pas-a", S.pasCourse(11), 0.5);
ob("pas-b", S.pasCourse(12), 0.5);
ob("gravier-a", Bt.pasTerre(13, 0.8), 0.45);
ob("gravier-b", Bt.pasTerre(14, 0.8), 0.45);
ob("match-jeunes", S.foule(12, 1313, 0.05), 0.22);
ob("tictac", tictac(8, 0.5), 0.45);
ob("pages", pages(3.2), 0.45);
ob("restaurant", restaurant(12), 0.35);
ob("stylo", A.crayon(2.4, 1315), 0.45);
ob("stylo-b", A.crayon(1.6, 1317), 0.45);
ob("valises", valises(4.5), 0.4);
ob("porte", S.porte(), 0.5);
ob("nuit", nuit(12), 0.35);
ob("foule", S.foule(12, 1319, 0.55), 0.5);
ob("foule-calme", S.foule(12, 1321, 0.25), 0.38);
ob("flashs", S.flashs(8, 1323, 12), 0.35);
ob("rugissement", S.rugissement(6, 1325), 0.8);
ob("clameur", clameur(6.5), 0.75);
ob("boum", boum(), 0.75);
ob("whoosh", A.whoosh(0.6, 1327), 0.45);
ob("nappe", S.nappeFin(7), 0.35);

// ====================================================================== RECONQUÊTE (scène 5)
or("foule", S.foule(12, 1401, 0.6), 0.5);
or("foule-calme", S.foule(12, 1403, 0.2), 0.36);
or("rugissement", S.rugissement(6.5, 1405), 0.85);
or("ovation", S.ovation(9, 1407), 0.8);
or("applaudir", S.applaudir(4.5, 1409, 0.8), 0.6);
or("flashs", S.flashs(8, 1411, 12), 0.35);
or("sifflet", sifflet(0.55, 1413), 0.5);
or("sifflet-fin", siffletFin(), 0.55);
or("frappe", frappe(1, 1415), 0.85);
or("passe", frappe(0.25, 1417), 0.6);
or("filet", S.filet(), 0.6);
or("ralenti", S.ralenti(2.2), 0.55);
or("coeur", S.coeur(), 0.5);
or("confettis", S.confettis(5), 0.5);
or("boum", boum(1419), 0.75);
or("stade-vide", stadeVide(12), 0.38);
or("vestiaire", vestiaire(12), 0.3);
or("casier", A.casier(1421), 0.5);
or("carton", carton(), 0.5);
or("porte", S.porte(), 0.5);
or("pas-a", S.pasCourse(21), 0.5);
or("pas-b", S.pasCourse(22), 0.5);
or("ville", A.ville(12, 1423), 0.38);
or("whoosh", A.whoosh(0.6, 1425), 0.45);
or("tintement", S.tintement(880, 2.6), 0.45);
or("nappe", S.nappeFin(7), 0.35);
console.log("sons messi-b écrits :", fs.readdirSync(DB).length, "barcelone,", fs.readdirSync(DR).length, "reconquete");
