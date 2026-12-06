/**
 * Sons des lieux « place » et « quartier » de la vidéo longue « 10 règles de notre ville… » : 100 % synthétisés, déterministes,
 * AUCUNE voix, AUCUNE musique (bruits, ambiances, objets). Générés dans video/public/sfx/longue/place/ et video/public/sfx/longue/quartier/.
 * Lancer : `npx tsx scripts/gen-sfx-longue-a.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import { SR, TAU, aigu, ajouter, att, avecReverbe, bande, bruit, buf, expo, filtreBande, fondu, lisse, norm, passeBas, passeHaut, rng, sat, sin } from "../src/audio/synth-numbers";
import { writeWav } from "../src/audio/synth";

const RACINE = "video/public/sfx/longue";
const sortie = (lieu: string) => {
  const d = path.join(RACINE, lieu);
  fs.mkdirSync(d, { recursive: true });
  return (nom: string, b: Float32Array, pic: number) => writeWav(path.join(d, `${nom}.wav`), norm(b, pic));
};

/** Boucle sans raccord : `b` fait L + xf secondes ; la queue (xf) est fondue (puissance égale) sur le début. */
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
/** Vent : bruit passe-bas dont la coupure respire (cycles entiers sur L secondes). */
function vent(L: number, seed: number, grave: number, aigue: number, rafales = 3) {
  const xf = 1.2;
  const b = bruit(L + xf, seed, (t) => grave + (aigue - grave) * (0.5 + 0.5 * Math.sin((TAU * rafales * t) / L + seed)), (t) => 0.5 + 0.5 * Math.sin((TAU * (rafales + 1) * t) / L + seed * 2) * 0.6);
  return boucle(b, L, xf);
}
const mel = (a: number, b: number, k: number) => a + (b - a) * k;

/** Cloche / bronze : somme de partiels inharmoniques à décroissances différentes. */
function bronze(f0: number, sec: number, vel = 1) {
  const b = buf(sec);
  const P: Array<[number, number, number]> = [[0.5, 0.5, 2.8], [1, 1, 2.4], [1.19, 0.7, 1.7], [1.5, 0.45, 1.3], [2, 0.55, 1.2], [2.5, 0.35, 0.8], [3.2, 0.25, 0.55], [4.1, 0.18, 0.4], [5.4, 0.1, 0.25]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let s = 0;
    for (const [r, a, d] of P) s += a * sin(f0 * r, t, r) * expo(t, d);
    b[i] = s * att(t, 0.002) * vel;
  }
  const c = bande(0.08, 5, () => 2500, 1.2, (t) => expo(t, 0.012));
  ajouter(b, c, 0, 0.5 * vel);
  return b;
}

// ============================================================================ PLACE
function genererPlace() {
  const out = sortie("place");
  // --- ambiances
  out("vent-nuit", ajouter2(vent(12, 3, 160, 520, 3), bourdon(12, 62, 0.07)), 0.5);
  out("vent-aube", vent(12, 11, 120, 360, 2), 0.35);
  // drone sombre : cluster grave, boucle exacte (fréquences multiples de 1/10 Hz)
  {
    const L = 10;
    const b = buf(L);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = 0.5 * sin(55, t) + 0.35 * sin(82.5, t, 1) + 0.25 * sin(110.3, t, 2) + 0.18 * sin(164.9, t, 3) * (0.5 + 0.5 * sin(0.2, t)) + 0.12 * sin(233.1, t) * (0.5 + 0.5 * sin(0.1, t, 1));
    }
    out("drone-nuit", b, 0.4);
  }
  // oiseaux de l'aube (boucle 10 s)
  {
    const L = 10;
    const b = buf(L + 1);
    const r = rng(77);
    for (let g = 0; g < 26; g++) {
      const t0 = r() * (L - 0.5);
      const f0 = 2600 + r() * 2400;
      const n = 2 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) {
        const ts = t0 + k * (0.09 + r() * 0.04);
        const dur = 0.07;
        const s = buf(dur);
        for (let i = 0; i < s.length; i++) {
          const t = i / SR;
          const f = f0 * (1 + 0.35 * (k % 2 ? -1 : 1) * (t / dur));
          s[i] = sin(f, t) * Math.sin((Math.PI * t) / dur) * 0.4;
        }
        ajouter(b, s, ts, 0.8);
      }
    }
    out("oiseaux", boucle(b, L, 1), 0.35);
  }
  // --- panneaux : claquement + bourdonnement
  {
    const b = buf(1.0);
    ajouter(b, bande(0.06, 21, () => 2800, 1.4, (t) => expo(t, 0.012)), 0, 1.0);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += (0.5 * sin(420, t) + 0.3 * sin(1180, t, 1)) * expo(t, 0.16) * att(t, 0.001) + sat(sin(98, t) + 0.5 * sin(196, t), 2) * 0.25 * expo(t, 0.4) * att(t, 0.01);
    }
    out("panneau", fondu(b, 0.001, 0.05), 0.7);
  }
  // --- lampadaires : grésillement, panne, renaissance
  {
    const b = buf(1.8);
    const r = rng(5);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const on = Math.sin(t * 61) + Math.sin(t * 29.3) > -0.6 ? 1 : 0.15;
      b[i] = sat(sin(100, t) + 0.6 * sin(300, t, 1) + 0.3 * sin(500, t), 3) * 0.3 * on;
    }
    for (let k = 0; k < 34; k++) ajouter(b, aigu(0.012, 40 + k, (t) => expo(t, 0.003)), r() * 1.7, 0.9 + r() * 0.6);
    out("gresil", fondu(b, 0.05, 0.2), 0.45);
  }
  {
    const b = buf(2.0);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = mel(160, 38, lisse(t / 1.6));
      b[i] = sat(sin(f, t) + 0.5 * sin(f * 2, t), 2.5) * expo(t, 0.9) * (0.7 + 0.3 * sin(23, t));
    }
    ajouter(b, bande(0.25, 6, () => 700, 1.2, (t) => expo(t, 0.05)), 0, 0.5);
    out("panne", fondu(b, 0.002, 0.3), 0.7);
  }
  {
    const b = buf(1.8);
    const r = rng(9);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = mel(48, 200, lisse(t / 1.2));
      b[i] = sat(sin(f, t) + 0.5 * sin(f * 3, t), 2) * 0.5 * lisse(t / 1.2) * expo(Math.max(0, t - 1.2), 0.3);
    }
    for (let k = 0; k < 16; k++) ajouter(b, aigu(0.014, 80 + k, (t) => expo(t, 0.004)), 0.1 + k * 0.07 + r() * 0.04, 0.6);
    out("rallume", fondu(b, 0.02, 0.2), 0.6);
  }
  // --- plume sur le papier (boucle ~2.4 s) et feuilles
  {
    const b = buf(2.4);
    const r = rng(2);
    for (let g = 0; g < 18; g++) {
      const t0 = g * 0.13 + r() * 0.05;
      const d = 0.06 + r() * 0.06;
      ajouter(b, bande(d, 100 + g, (t) => 3600 + 900 * Math.sin(t * 90 + g), 2.2, (t) => Math.sin((Math.PI * t) / d) * 0.9), t0, 0.7 + r() * 0.3);
    }
    out("plume", fondu(b, 0.03, 0.08), 0.5);
  }
  {
    const b = bande(0.7, 31, (t) => 2200 + 2500 * t, 0.9, (t) => att(t, 0.04) * expo(t, 0.22));
    out("feuille", fondu(b, 0.005, 0.1), 0.5);
  }
  // --- pas sur les pavés, course
  const pas = (seed: number, grave: number) => {
    const b = buf(0.28);
    ajouter(b, bande(0.1, seed, () => 900, 1.1, (t) => expo(t, 0.022)), 0, 0.8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(grave * (1 - 0.35 * t / 0.1), t) * expo(t, 0.035) * att(t, 0.002) * 0.9;
    }
    return fondu(b, 0.001, 0.05);
  };
  out("pas-a", pas(61, 95), 0.7);
  out("pas-b", pas(62, 82), 0.7);
  {
    const b = buf(3.4);
    for (let k = 0; k < 22; k++) ajouter(b, pas(70 + (k % 2), 90 - (k % 2) * 8), 0.05 + k * 0.145, 0.85);
    out("course", b, 0.75);
  }
  // --- horloge : coup de bronze (grave), carillon de fin
  out("coup-horloge", avecReverbe(bronze(98, 3.8), 0.35, 1.2, 0.82, 0.5), 0.8);
  out("coup-horloge-fin", avecReverbe(bronze(110, 3.8, 0.8), 0.45, 1.5, 0.86, 0.5), 0.7);
  {
    // tic-tac sec du cadran (une seconde, deux tics)
    const b = buf(1.0);
    ajouter(b, bande(0.03, 44, () => 3200, 2.5, (t) => expo(t, 0.006)), 0, 0.8);
    ajouter(b, bande(0.03, 45, () => 2400, 2.5, (t) => expo(t, 0.006)), 0.5, 0.6);
    out("tic-tac", b, 0.5);
  }
  // --- volets : cascade de claquements ; rideau de fer
  {
    const b = buf(3.4);
    const r = rng(14);
    for (let k = 0; k < 30; k++) {
      const t0 = Math.pow(r(), 0.8) * 3.0;
      const s = buf(0.18);
      ajouter(s, bande(0.1, 120 + k, () => 700 + r() * 800, 1.5, (t) => expo(t, 0.018)), 0, 0.9);
      for (let i = 0; i < s.length; i++) {
        const t = i / SR;
        s[i] += sin(180 + r() * 0, t) * expo(t, 0.03) * 0.6;
      }
      ajouter(b, s, t0, 0.5 + r() * 0.5);
    }
    out("volets", b, 0.7);
  }
  {
    const b = buf(2.2);
    ajouter(b, bande(2.0, 8, (t) => 1100 + 300 * Math.sin(t * 7), 1.4, (t) => (0.5 + 0.5 * Math.sin(TAU * mel(34, 22, t / 2) * t)) * att(t, 0.05) * (1 - lisse((t - 1.5) / 0.5))), 0, 0.9);
    ajouter(b, bande(0.4, 9, () => 800, 1.2, (t) => expo(t, 0.05)), 1.65, 1.2);
    out("rideau-fer", fondu(b, 0.01, 0.2), 0.7);
  }
  // --- souffle derrière soi (murmure sans voix), battement de cœur, scintillement
  {
    const b = bande(2.8, 17, (t) => 1500 + 700 * Math.sin(t * 2.1), 2.2, (t) => Math.sin((Math.PI * t) / 2.8) ** 2);
    passeHaut(b, 300);
    out("souffle-appel", b, 0.35);
  }
  {
    const b = buf(1.1);
    for (const t0 of [0, 0.3]) {
      const s = buf(0.3);
      for (let i = 0; i < s.length; i++) {
        const t = i / SR;
        s[i] = sin(55 * (1 - 0.3 * t / 0.2), t) * expo(t, 0.07) * att(t, 0.004);
      }
      ajouter(b, s, t0, t0 ? 0.7 : 1);
    }
    out("coeur", b, 0.7);
  }
  {
    const b = buf(3.4);
    const r = rng(33);
    for (let k = 0; k < 18; k++) {
      const f = 1200 + r() * 2200;
      const s = buf(1.4);
      for (let i = 0; i < s.length; i++) {
        const t = i / SR;
        s[i] = (sin(f, t) + 0.4 * sin(f * 2.01, t)) * expo(t, 0.35) * att(t, 0.004);
      }
      ajouter(b, s, r() * 1.8, 0.18);
    }
    out("scintille", avecReverbe(fondu(b, 0.05, 0.4), 0.4, 1.0), 0.45);
  }
  // --- coupe brutale vers le carnet : choc grave
  {
    const b = buf(0.7);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = sin(60 * (1 - 0.5 * t), t) * expo(t, 0.16) * att(t, 0.002);
    }
    ajouter(b, bande(0.2, 51, () => 1300, 0.9, (t) => expo(t, 0.04)), 0, 0.7);
    out("choc-coupe", fondu(b, 0.001, 0.1), 0.85);
  }
}

// ============================================================================ QUARTIER
function genererQuartier() {
  const out = sortie("quartier");
  out("vent-rue", ajouter2(vent(12, 23, 140, 420, 2), bourdon(12, 55, 0.05)), 0.45);
  out("vent-vide", ajouter2(vent(12, 29, 90, 300, 2), sifflement(12)), 0.45);
  // grillons (boucle 12 s)
  {
    const L = 12;
    const b = buf(L + 1);
    const r = rng(8);
    for (let g = 0; g < 7; g++) {
      const f = 4300 + r() * 600;
      const rythme = 15 + r() * 3;
      for (let c = 0; c < 8; c++) {
        const t0 = r() * (L - 1);
        const n = 4 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
          const s = buf(0.03);
          for (let i = 0; i < s.length; i++) s[i] = sin(f, i / SR) * Math.sin((Math.PI * i) / s.length);
          ajouter(b, s, t0 + k / rythme, 0.12);
        }
      }
    }
    out("grillons", boucle(b, L, 1), 0.25);
  }
  // pluie d'orage (boucle 10 s)
  {
    const L = 10;
    const b = buf(L + 1);
    const r = rng(41);
    ajouter(b, bruit(L + 1, 90, () => 5200, () => 0.5), 0, 0.7);
    ajouter(b, vent(L + 1, 91, 120, 700, 2).slice(0, b.length), 0, 0.5);
    for (let k = 0; k < 400; k++) ajouter(b, aigu(0.008, 200 + k, (t) => expo(t, 0.002)), r() * L, 0.05 + r() * 0.07);
    out("pluie", boucle(b, L, 1), 0.5);
  }
  // serrure : clé qui tourne, pêne qui claque
  {
    const b = buf(0.9);
    ajouter(b, bande(0.03, 71, () => 3000, 3, (t) => expo(t, 0.005)), 0, 0.7);
    ajouter(b, bande(0.03, 72, () => 2200, 3, (t) => expo(t, 0.005)), 0.18, 0.5);
    ajouter(b, bande(0.1, 73, () => 900, 1.5, (t) => expo(t, 0.02)), 0.46, 1.0);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      if (t > 0.46) b[i] += sin(150, t - 0.46) * expo(t - 0.46, 0.04) * 0.7;
    }
    out("serrure", fondu(b, 0.001, 0.1), 0.8);
  }
  // poignée qui s'agite (la petite fille essaie d'ouvrir)
  {
    const b = buf(1.6);
    for (const [t0, g] of [[0.05, 1], [0.35, 0.8], [0.62, 1], [0.95, 0.7]] as Array<[number, number]>) {
      ajouter(b, bande(0.09, 300 + t0 * 10, () => 1500, 1.6, (t) => expo(t, 0.018)), t0, g);
      ajouter(b, bande(0.1, 310 + t0 * 10, () => 380, 1.8, (t) => expo(t, 0.03)), t0 + 0.04, 0.8 * g);
    }
    out("poignee", fondu(b, 0.001, 0.15), 0.7);
  }
  // porte qui grince et s'ouvre
  {
    const b = buf(2.4);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const f = mel(210, 420, lisse(t / 2.0)) + 18 * sin(7, t);
      const ph = f * t;
      const x = 2 * (ph - Math.floor(ph)) - 1;
      b[i] = x * Math.sin((Math.PI * t) / 2.4) ** 1.5;
    }
    filtreBande(b, 900, 2).forEach((v, i) => (b[i] = v));
    ajouter(b, bande(0.2, 77, () => 600, 1.3, (t) => expo(t, 0.05)), 2.0, 0.7);
    out("porte-grince", fondu(b, 0.05, 0.2), 0.55);
  }
  // toutes les fenêtres s'éteignent à la fois : claquement sourd + chute de ronflement
  {
    const b = buf(1.8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = sat(sin(mel(180, 45, lisse(t / 1.4)), t), 2) * expo(t, 0.7) * att(t, 0.003) * 0.7 + sin(52 * (1 - 0.4 * t), t) * expo(t, 0.25) * 0.8;
    }
    ajouter(b, bande(0.3, 79, () => 1400, 1.0, (t) => expo(t, 0.04)), 0, 0.9);
    out("coupure", fondu(b, 0.001, 0.3), 0.85);
  }
  // inscription qui apparaît sur le mur : nappe qui gonfle + scintillement de sable
  {
    const b = buf(3.6);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      const e = Math.sin((Math.PI * Math.min(1, t / 3.4)) ** 1) * 0 + lisse(t / 2.0) * expo(Math.max(0, t - 2.0), 0.9);
      b[i] = (sin(73.4, t) + 0.6 * sin(110.1, t, 1) + 0.35 * sin(146.8, t, 2)) * e * 0.35;
    }
    const r = rng(81);
    for (let k = 0; k < 70; k++) ajouter(b, aigu(0.01, 400 + k, (t) => expo(t, 0.003)), 0.2 + r() * 2.6, 0.15);
    out("inscription", fondu(b, 0.05, 0.5), 0.6);
  }
  // téléphone : photo (obturateur), déverrouillage
  {
    const b = buf(0.5);
    ajouter(b, bande(0.025, 90, () => 3800, 3, (t) => expo(t, 0.004)), 0, 0.8);
    ajouter(b, bande(0.03, 91, () => 2600, 3, (t) => expo(t, 0.005)), 0.07, 0.6);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      if (t > 0.12) b[i] += (sin(1500, t) + sin(2250, t)) * 0.12 * expo(t - 0.12, 0.04);
    }
    out("photo-clic", fondu(b, 0.001, 0.05), 0.55);
  }
  {
    const b = buf(0.5);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] = (sin(880, t) * expo(t, 0.05) + (t > 0.1 ? sin(1320, t) * expo(t - 0.1, 0.07) : 0)) * 0.5;
    }
    out("bip", fondu(b, 0.002, 0.05), 0.4);
  }
  // cloche lointaine (étouffée)
  {
    const b = bronze(165, 5.0, 0.8);
    passeBas(b, () => 1400);
    out("cloche-lointaine", avecReverbe(b, 0.5, 2.0, 0.88, 0.55), 0.45);
  }
  // pas sur le trottoir
  const pas = (seed: number, grave: number) => {
    const b = buf(0.26);
    ajouter(b, bande(0.08, seed, () => 1300, 1.2, (t) => expo(t, 0.015)), 0, 0.8);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(grave, t) * expo(t, 0.03) * att(t, 0.002) * 0.7;
    }
    return fondu(b, 0.001, 0.05);
  };
  out("pas-trottoir-a", pas(61, 110), 0.65);
  out("pas-trottoir-b", pas(62, 96), 0.65);
  // souffle sinistre du terrain vide (la maison disparue)
  {
    const b = vent(8, 55, 70, 260, 2);
    out("souffle-vide", b, 0.4);
  }
  // tonnerre : craquement sec puis grondement qui roule
  {
    const b = buf(4.2);
    ajouter(b, bande(0.12, 95, () => 2400, 1.0, (t) => expo(t, 0.03)), 0, 0.8);
    ajouter(b, bruit(4.2, 96, () => 180, () => 0.5).map((v, i) => v * expo(i / SR, 1.1) * att(i / SR, 0.05)) as Float32Array, 0.05, 1.0);
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += sin(48 - 8 * t, t) * expo(t, 0.9) * att(t, 0.08) * 0.8 + sin(31, t, 3) * expo(t, 1.3) * att(t, 0.15) * 0.5;
    }
    out("tonnerre", fondu(b, 0.002, 0.8), 0.85);
  }
}

// ============================================================================ aides propres au script
function ajouter2(a: Float32Array, b: Float32Array) {
  const o = Float32Array.from(a);
  for (let i = 0; i < o.length && i < b.length; i++) o[i] += b[i];
  return o;
}
/** Bourdon grave bouclable (fréquence entière de cycles sur L). */
function bourdon(L: number, f: number, g: number) {
  const b = buf(L);
  const ff = Math.round(f * L) / L;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = g * (sin(ff, t) + 0.4 * sin(ff * 1.5, t, 1)) * (0.7 + 0.3 * sin(1 / L, t));
  }
  return b;
}
/** Sifflement mince du vent (boucle). */
function sifflement(L: number) {
  const b = buf(L);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.025 * sin(Math.round(620 * L) / L + 40 * Math.sin((TAU * 2 * t) / L) * 0 + 20 * sin(2 / L, t), t) * (0.5 + 0.5 * sin(2 / L, t));
  }
  return b;
}

genererPlace();
genererQuartier();
void passeHaut;
void filtreBande;
console.log("sons longue place + quartier générés dans", RACINE);
