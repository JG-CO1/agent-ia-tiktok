/**
 * Sons du lieu « akron » de « La vie de LeBron James racontée façon Roblox » (agent A) : 100 % synthétisés en local, déterministes,
 * AUCUNE voix, AUCUNE musique, aucune foule articulée (rumeurs = bruit filtré). Réutilise les synthétiseurs existants (src/audio/synth-*.ts, non modifiés).
 * Écrit dans video/public/sfx/lebron/akron/ ; n'écrit pas le manifeste partagé numbers-durees.json (durées affichées en fin de script).
 * Lancer : flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-akron.ts
 */
import fs from "node:fs";
import path from "node:path";
import { SR, ajouter, bande, bruit, buf, ecrireSfx, expo, att, fondu, sin } from "../src/audio/synth-numbers";
import * as A from "../src/audio/synth-sportif-b";
import * as Cc from "../src/audio/synth-sportif-c";
import * as Dd from "../src/audio/synth-sportif-d";

const DIR = "video/public/sfx/lebron/akron";
fs.mkdirSync(DIR, { recursive: true });
const durees: Record<string, number> = {};
function w(nom: string, b: Float32Array, peak: number) {
  ecrireSfx(DIR, nom, b, peak);
  durees[nom] = Math.round((b.length / SR) * 100) / 100;
}
/** Ralenti : étire le son d'un facteur f (le grave descend, comme un ralenti de film). */
function ralentir(b: Float32Array, f: number) {
  const o = new Float32Array(Math.ceil(b.length * f));
  for (let i = 0; i < o.length; i++) {
    const x = i / f;
    const k = Math.floor(x);
    const u = x - k;
    o[i] = (b[k] ?? 0) * (1 - u) + (b[k + 1] ?? 0) * u;
  }
  return fondu(o, 0.002, 0.08);
}

// ---------------------------------------------------------------- ambiances (boucles)
w("vent-hiver", A.vent(12, 1101, 120, 420, 2), 0.35);
w("neige", A.neige(12, 1111), 0.3);
w("oiseaux", A.oiseaux(12, 1121, 22), 0.3);
w("feuilles", A.feuilles(12, 1131), 0.3);
w("ville-loin", A.ville(14, 1141), 0.3);
w("classe", A.salle(10, 1151, 0.03), 0.3);
w("table", A.murmure(12, 1161, 0.3), 0.35);
w("couloir", A.couloir(10, 1171), 0.35);
w("cour", A.murmure(12, 1181, 0.55), 0.4);
w("pluie", A.pluie(12, 1191), 0.45);
w("vent-nuit", A.vent(12, 1201, 90, 300, 2), 0.32);
w("grillons", A.grillons(12, 1211), 0.3);
w("moteur-bus", A.ronflement(8, 52), 0.4);
w("gymnase", Cc.salleVide(), 0.45);

// ---------------------------------------------------------------- ponctuels
w("carillon-date", A.carillon(784, 3.2), 0.5);
w("carillon-titre", A.carillon(523, 4.5), 0.5);
// freins pneumatiques du bus : souffle aigu qui retombe
w("freins", fondu(bruit(1.1, 1301, (t) => 5200 - 2400 * t, (t) => att(t, 0.01) * expo(t, 0.35)), 0.004, 0.15), 0.4);
w("pas-a", A.pas("asphalte", 1311), 0.5);
w("pas-b", A.pas("asphalte", 1312, 0.9), 0.5);
w("pas-plancher", A.pas("plancher", 1313), 0.5);
w("pas-herbe-a", A.pas("herbe", 1314), 0.5);
w("pas-herbe-b", A.pas("herbe", 1315, 0.9), 0.5);
w("pas-carrelage-a", A.pas("carrelage", 1316), 0.5);
w("pas-carrelage-b", A.pas("carrelage", 1317, 0.9), 0.5);
w("carton", A.choc(0.5), 0.45);
// trousseau de clés : petites frappes métalliques aiguës
{
  const b = buf(0.9);
  const notes = [[0, 3150], [0.05, 4210], [0.11, 3620], [0.19, 4880], [0.26, 3900], [0.4, 4400]] as const;
  for (const [t0, f] of notes) {
    const n = buf(0.5);
    for (let i = 0; i < n.length; i++) {
      const t = i / SR;
      n[i] = (sin(f, t) + 0.5 * sin(f * 2.76, t, 1)) * expo(t, 0.06) * att(t, 0.0008);
    }
    ajouter(b, n, t0, 0.5);
  }
  w("cles", fondu(b, 0.002, 0.1), 0.4);
}
w("serrure", A.cadenas(), 0.45);
w("porte", Cc.porte(), 0.5);
w("craie", A.crayon(1.4, 1321), 0.35);
w("page", A.papier(1322), 0.4);
w("sonnerie", A.cloche(660, 3), 0.4);
w("balle-roule", Cc.balleRoule(), 0.5);
w("rebond-a", A.rebond("asphalte", 1, 1331), 0.75);
w("rebond-b", A.rebond("asphalte", 0.9, 1332), 0.7);
w("rebond-c", A.rebond("asphalte", 1.05, 1333), 0.75);
w("filet", A.filet(1334), 0.55);
w("cercle", A.cercle(0.8), 0.5);
w("crissement-a", A.crissement(0.26, 1335), 0.45);
w("crissement-b", A.crissement(0.32, 1336), 0.45);
w("mousse", A.rebond("herbe", 0.5, 1337), 0.5);
w("plastique", A.claquement(), 0.35);
w("lancer", A.lancer(), 0.5);
w("reception", A.priseBalle(), 0.6);
w("portes-gym", Cc.porte(), 0.5);
w("portes-coulissent", fondu(bande(1.4, 1341, (t) => 420 + 260 * Math.sin(Math.PI * t / 1.4), 1.2, (t) => Math.sin(Math.PI * t / 1.4) ** 2), 0.01, 0.1), 0.35);
w("whoosh", A.whoosh(0.6, 1351), 0.4);
w("scintille", Cc.scintille(), 0.4);
w("tintement", Dd.tintement(1), 0.45);
// rebonds de la balle cubique au ralenti (graves, étirés)
w("rebond-lent-a", ralentir(A.rebond("asphalte", 1, 1361), 1.8), 0.75);
w("rebond-lent-b", ralentir(A.rebond("asphalte", 0.8, 1362), 1.8), 0.7);
w("ralenti", A.ralenti(3.2), 0.5);
w("prise-cube", A.priseBalle(), 0.55);

console.log(JSON.stringify(durees, null, 1));
