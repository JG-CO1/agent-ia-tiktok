/**
 * Sons des lieux « lycee », « draft » et « paris » de « La vie de LeBron James racontée façon Roblox » (agent B) : 100 % synthétisés en local,
 * déterministes, AUCUNE voix, AUCUNE musique, aucun chant de foule articulé. Réutilise les synthétiseurs existants (src/audio/synth-sportif-*.ts, non modifiés).
 * Écrit dans video/public/sfx/lebron/{lycee,draft,paris}/ ; n'écrit pas le manifeste partagé numbers-durees.json (durées affichées en fin de script).
 * Lancer : flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-b.ts
 */
import fs from "node:fs";
import path from "node:path";
import { SR, ecrireSfx } from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-b";
import * as Cc from "../src/audio/synth-sportif-c";
import * as Dd from "../src/audio/synth-sportif-d";

const durees: Record<string, Record<string, number>> = {};
function ecrire(lieu: "lycee" | "draft" | "paris", nom: string, b: Float32Array, peak: number) {
  const dir = path.join("video/public/sfx/lebron", lieu);
  fs.mkdirSync(dir, { recursive: true });
  ecrireSfx(dir, nom, b, peak);
  (durees[lieu] ??= {})[nom] = Math.round((b.length / SR) * 100) / 100;
}

// ============================================================================ LYCÉE
{
  const w = (n: string, b: Float32Array, p: number) => ecrire("lycee", n, b, p);
  // façade : après-midi puis crépuscule
  w("oiseaux", A.oiseaux(10, 131, 22), 0.32);
  w("brouhaha", A.murmure(12, 141, 0.2), 0.32);
  w("vent-soir", A.vent(12, 151, 130, 420, 2), 0.35);
  w("ville-loin", A.ville(14, 161), 0.3);
  w("pas-allee-a", A.pas("asphalte", 11), 0.5);
  w("pas-allee-b", A.pas("asphalte", 12, 0.9), 0.5);
  w("foule-loin", A.murmure(12, 171, 0.6), 0.4);
  // gymnase
  w("salle-pleine", Dd.rumeurSalle(10, 181, 720), 0.55);
  w("foule-match", A.murmure(12, 191, 0.85), 0.6);
  w("clameur", Cc.clameur(4.6, 1), 0.85);
  w("ovation", Dd.ovation(5, 201, 1), 0.75);
  w("applaudissements", A.applaudir(5, 211, 0.8), 0.6);
  w("rebond-a", A.rebond("parquet", 1, 21), 0.75);
  w("rebond-b", A.rebond("parquet", 0.9, 22), 0.7);
  w("rebond-c", A.rebond("parquet", 1.05, 23), 0.78);
  w("crissement-a", A.crissement(0.26, 24), 0.5);
  w("crissement-b", A.crissement(0.32, 25), 0.5);
  w("pas-parquet-a", A.pas("parquet", 26), 0.5);
  w("pas-parquet-b", A.pas("parquet", 27, 0.9), 0.5);
  w("dunk", Dd.dunk(), 0.85);
  w("filet", A.filet(28), 0.55);
  w("passe", Dd.passe(), 0.65);
  w("flash", Dd.flash(29), 0.45);
  w("ralenti", A.ralenti(3.2), 0.6);
  w("sifflet", A.sifflet(0.6), 0.45);
  w("gong-1", Cc.carillonTrophee(0), 0.6);
  w("gong-2", Cc.carillonTrophee(1), 0.6);
  w("gong-3", Cc.carillonTrophee(2), 0.6);
  w("tintement-1", Dd.tintement(0), 0.55);
  w("tintement-2", Dd.tintement(1), 0.55);
  w("tintement-3", Dd.tintement(2), 0.55);
  w("confettis", Dd.confettis(2.2), 0.5);
  w("salle-vide", Cc.salleVide(), 0.5);
  w("grincement", A.plancher(), 0.45);
  w("whoosh", A.whoosh(0.5, 31), 0.4);
  // football
  w("stade", A.stade(12, 221), 0.5);
  w("pas-herbe-a", A.pas("herbe", 32), 0.5);
  w("pas-herbe-b", A.pas("herbe", 33, 0.9), 0.5);
  w("lancer", A.lancer(), 0.5);
  w("reception", A.priseBalle(), 0.65);
  // studio
  w("studio", A.salle(12, 231, 0.05), 0.3);
  w("declencheur", Dd.flash(34), 0.5);
  w("cadre", Cc.chocTunnel(), 0.6);
  w("titre", Dd.carteOr(), 0.6);
  w("stylos", A.crayon(1.6, 35), 0.35);
}

// ============================================================================ DRAFT
{
  const w = (n: string, b: Float32Array, p: number) => ecrire("draft", n, b, p);
  w("salle", Dd.sallePleine(8, 241), 0.45);
  w("rumeur", Dd.rumeurSalle(8, 251, 640), 0.45);
  w("projecteur", Dd.projecteur(), 0.6);
  w("panneau", Cc.panneauAllume(), 0.55);
  w("flash", Dd.flash(36), 0.45);
  w("ovation", Dd.ovation(5, 261, 0.9), 0.7);
  w("applaudissements", Cc.applaudissements(8, 1), 0.6);
  w("pas-a", Cc.pas(37), 0.5);
  w("pas-b", Cc.pas(38), 0.45);
  w("whoosh", A.whoosh(0.5, 39), 0.4);
}

// ============================================================================ PARIS
{
  const w = (n: string, b: Float32Array, p: number) => ecrire("paris", n, b, p);
  w("salle", Dd.rumeurSalle(8, 271, 800), 0.5);
  w("ovation", Dd.ovation(5.5, 281, 1), 0.75);
  w("buzzer", Dd.buzzer(), 0.55);
  w("medaille", Dd.medaille(), 0.6);
  w("medaille2", Dd.medaille2(), 0.6);
  w("confettis", Dd.confettis(2.2), 0.5);
  w("flash", Dd.flash(40), 0.45);
  w("panneau", Cc.panneauAllume(), 0.55);
  w("trophee", Cc.carillonTrophee(2), 0.6);
  w("whoosh", A.whoosh(0.5, 41), 0.4);
}
console.log(JSON.stringify(durees, null, 1));
