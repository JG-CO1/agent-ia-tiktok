/**
 * Sons des lieux « terrain », « quartier » et « lycee » de « La vie de Michael Jordan racontée façon Roblox » : 100 % synthétisés, déterministes,
 * AUCUNE voix, AUCUNE musique. Générés dans video/public/sfx/sportif/{terrain,quartier,lycee}/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-sportif-a.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import { norm } from "../src/audio/synth-numbers";
import { writeWav } from "../src/audio/synth";
import * as S from "../src/audio/synth-sportif-a";

const RACINE = "video/public/sfx/sportif";
const sortie = (lieu: string) => {
  const d = path.join(RACINE, lieu);
  fs.mkdirSync(d, { recursive: true });
  return (nom: string, b: Float32Array, pic: number) => writeWav(path.join(d, `${nom}.wav`), norm(b, pic));
};

// ============================================================================ TERRAIN
{
  const out = sortie("terrain");
  out("vent-nuit", S.vent(12, 3, 150, 480, 3), 0.5);
  out("grillons", S.grillons(12, 5), 0.3);
  out("ronflement-lampe", S.ronflement(4, 100), 0.22);
  out("pluie", S.pluie(8, 21), 0.5);
  out("oiseaux-aube", S.oiseaux(10, 77), 0.35);
  out("vent-aube", S.vent(12, 11, 120, 360, 2), 0.35);
  [523.25, 587.33, 659.25, 783.99, 880, 1046.5].forEach((f, i) => out(`carillon-${i}`, S.carillon(f, 2.4), 0.6));
  out("cadenas", S.cadenas(), 0.75);
  out("chaine", S.chaine(), 0.7);
  out("choc", S.choc(0.9), 0.85);
  out("lampe-eteinte", S.lampeS(), 0.75);
  out("pas-asphalte-a", S.pas("asphalte", 1), 0.6);
  out("pas-asphalte-b", S.pas("asphalte", 2, 0.9), 0.6);
  out("rebond-a", S.rebond("asphalte", 1, 1), 0.75);
  out("rebond-b", S.rebond("asphalte", 0.9, 2), 0.7);
  out("rebond-c", S.rebond("asphalte", 1.05, 3), 0.78);
  out("filet", S.filet(3), 0.55);
  out("cercle", S.cercle(), 0.7);
  out("balle-roule", S.roule(1.6), 0.4);
  out("whoosh", S.whoosh(0.45, 2), 0.5);
}

// ============================================================================ QUARTIER
{
  const out = sortie("quartier");
  out("ville", S.ville(14, 31), 0.45);
  out("klaxon", S.klaxon(0.5), 0.45);
  out("oiseaux-matin", S.oiseaux(10, 88, 20), 0.35);
  out("vent-feuilles", S.vent(12, 17, 140, 520, 2), 0.3);
  out("carillon-doux", S.carillon(659.25, 3.0), 0.4);
  out("batte", S.batte(), 0.9);
  out("gant", S.gant(), 0.8);
  out("elan", S.elan(), 0.4);
  out("lancer", S.lancer(), 0.4);
  out("rebond-dalle-a", S.rebond("dalle", 1, 4), 0.72);
  out("rebond-dalle-b", S.rebond("dalle", 0.9, 5), 0.68);
  out("rebond-dalle-c", S.rebond("dalle", 1.05, 6), 0.75);
  out("rebond-herbe", S.rebond("herbe", 1, 7), 0.5);
  out("filet", S.filet(5), 0.5);
  out("cercle", S.cercle(0.9), 0.6);
  out("pas-herbe-a", S.pas("herbe", 3), 0.45);
  out("pas-herbe-b", S.pas("herbe", 4, 0.9), 0.45);
  out("pas-course-a", S.pas("asphalte", 5, 1.0), 0.5);
  out("pas-course-b", S.pas("asphalte", 6, 0.9), 0.5);
  out("crissement", S.crissement(0.22, 5), 0.4);
  out("whoosh", S.whoosh(0.5, 4), 0.4);
}

// ============================================================================ LYCÉE
{
  const out = sortie("lycee");
  out("salle-vide", S.salle(12, 41, 0.08), 0.4);
  out("foule-calme", S.murmure(12, 51, 0.25), 0.5);
  out("foule-match", S.murmure(12, 61, 0.8), 0.6);
  out("couloir", S.couloir(12, 71), 0.4);
  out("chambre", S.chambre(12, 81), 0.3);
  out("casier-a", S.casier(3), 0.8);
  out("casier-b", S.casier(8), 0.7);
  out("pas-carrelage-a", S.pas("carrelage", 1), 0.55);
  out("pas-carrelage-b", S.pas("carrelage", 2, 0.9), 0.55);
  out("pas-parquet-a", S.pas("parquet", 3), 0.5);
  out("pas-parquet-b", S.pas("parquet", 4, 0.9), 0.5);
  out("crissement-a", S.crissement(0.28, 2), 0.5);
  out("crissement-b", S.crissement(0.22, 5), 0.45);
  out("crissement-c", S.crissement(0.34, 9), 0.5);
  out("rebond-parquet-a", S.rebond("parquet", 1, 11), 0.75);
  out("rebond-parquet-b", S.rebond("parquet", 0.9, 12), 0.7);
  out("rebond-parquet-c", S.rebond("parquet", 1.05, 13), 0.78);
  out("filet", S.filet(9), 0.5);
  out("cercle", S.cercle(0.9), 0.6);
  out("sifflet", S.sifflet(0.9), 0.5);
  out("sifflet-court", S.sifflet(0.4), 0.5);
  out("buzzer", S.buzzer(), 0.5);
  out("crayon", S.crayon(1.6, 4), 0.45);
  out("crayon-court", S.crayon(0.55, 6), 0.5);
  out("papier", S.papier(2), 0.4);
  out("plancher", S.plancher(), 0.35);
  out("claquement", S.claquement(), 0.55);
  out("applaudissements", S.applaudir(5, 91, 0.8), 0.6);
  out("ovation", S.ovation(4, 101), 0.7);
  out("cri", S.cri(1.1, 8), 0.6);
  out("whoosh", S.whoosh(0.5, 6), 0.4);
}
console.log("sons sportif (terrain, quartier, lycee) générés dans", RACINE);
