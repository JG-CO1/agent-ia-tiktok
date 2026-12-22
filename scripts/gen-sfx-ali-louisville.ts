/**
 * Sons du lieu « louisville » (Muhammad Ali, vidéo longue) : enfance, médaille, centre, cortège, petite salle. 100 % synthétisés, déterministes,
 * AUCUN mot, AUCUNE musique. Écrit video/public/sfx/ali-louisville/. Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-ali-louisville.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import { norm } from "../src/audio/synth-numbers";
import { writeWav } from "../src/audio/synth";
import * as A from "../src/audio/synth-sportif-b";
import * as C from "../src/audio/synth-sportif-c";
import * as D from "../src/audio/synth-sportif-d";
import * as E from "../src/audio/synth-sportif-e";
import * as L from "../src/audio/synth-ali-louisville";

const DOS = "video/public/sfx/ali-louisville";
fs.mkdirSync(DOS, { recursive: true });
const out = (nom: string, b: Float32Array, pic: number) => writeWav(path.join(DOS, `${nom}.wav`), norm(b, pic));
const plus = (a: Float32Array, b: Float32Array, g: number) => { const r = Float32Array.from(a); for (let i = 0; i < r.length; i++) r[i] += b[i % b.length] * g; return r; };

// ------------------------------------------------------------------ ambiances (boucles)
out("vent-hiver", A.vent(10, 31, 140, 520, 3), 0.4);
out("maison", A.chambre(9, 33), 0.32);
out("rue-ete", plus(A.oiseaux(12, 35, 22), A.vent(12, 36, 160, 620, 2), 0.5), 0.36);
out("salle-boxe", C.salleVide(9.5), 0.42);
out("corde", L.cordeSaute(), 0.55);
out("gala-foule", E.foule(10, 63, 0.35), 0.5);
out("classe", A.couloir(9, 37), 0.3);
out("ville", A.ville(12, 45), 0.42);
out("defile-foule", E.foule(10, 71, 0.95), 0.6);
out("resto", plus(L.couverts(9), C.murmure(9), 0.55), 0.42);
out("pluie", A.pluie(8, 29), 0.45);
out("matin", plus(A.oiseaux(12, 47, 30), A.vent(12, 48, 120, 420, 2), 0.35), 0.34);
out("hall", C.salleVide(9), 0.34);
out("soir", A.grillons(12, 13), 0.26);
out("foule-cortege", E.foule(10, 77, 0.6), 0.55);
out("applaudit", C.applaudissements(8, 0.8), 0.5);
out("roses", L.roses(), 0.5);
out("moteur", L.moteur(4, 30), 0.42);
out("moteur-vieux", L.moteur(3, 38), 0.42);
out("eau", L.filetEau(), 0.36);
out("velo", L.veloRoule(), 0.42);
out("aube", C.souffleAube(9), 0.36);
// ------------------------------------------------------------------ gestes
[0, 1, 2].forEach((k) => out(`neige-${k}`, L.pasNeige(k), 0.5));
out("page", E.page(), 0.5);
out("gazouillis", L.gazouillis(), 0.42);
out("montee", C.ventMonte(2.6), 0.5);
[1, 2, 3].forEach((k) => out(`course-${k}`, A.pas("asphalte", k, 1), 0.6));
out("goutte-0", L.goutte(0), 0.5); out("goutte-1", L.goutte(1), 0.5);
out("sonnette", L.sonnette(), 0.5);
out("chaine", L.chaineBrisee(), 0.8);
out("cornet", L.cornetTombe(), 0.5);
out("coeur", E.coeur(), 0.7);
[0, 1, 2].forEach((k) => out(`sac-${k}`, L.sacFrappe(1, k), 0.75));
out("porte", C.porte(), 0.7);
out("lampe-on", C.lampeOn(), 0.6); out("lampe-off", C.lampeOff(), 0.6);
out("clameur", C.clameur(3.2, 1), 0.65);
out("gant", L.gantEnfile(), 0.5);
out("cloche-ring", L.clocheRing(), 0.6);
[1, 2].forEach((k) => out(`coup-${k}`, L.sacFrappe(1.1, 7 + k), 0.8));
out("frole", A.whoosh(0.32, 21), 0.5);
out("carton", E.claque(), 0.5);
out("ovation", D.ovation(4, 73, 0.8), 0.65);
out("confettis", E.confettis(4), 0.4);
out("casier", A.casier(5), 0.4);
out("glisse", L.papierGlisse(), 0.5);
out("main", L.mainPosee(), 0.75);
out("grande-porte", A.claquement(), 0.6);
out("lumiere", C.panneauAllume(), 0.5);
out("klaxon", A.klaxon(0.45), 0.4);
out("medaille", D.medaille(), 0.45);
out("clochette", L.clochette(), 0.5);
[1, 2].forEach((k) => out(`parquet-${k}`, D.pasParquet(k, 1), 0.5));
out("tasse", E.tintement(2400, 0.9), 0.35);
out("essuie", L.essuie(), 0.4);
out("vitre-porte", C.ventMonte(1.4), 0.35);
out("mosaique", L.mosaiqueSon(), 0.6);
out("grave", C.graveSombre(8), 0.45);
out("cris", E.rugissement(3, 81), 0.6);
out("lancer", A.whoosh(0.45, 23), 0.45);
out("scintille", C.scintille(), 0.4);
out("souffle", A.ralenti(3.2), 0.5);
out("gants-poing", L.sacFrappe(0.6, 12), 0.6);
console.log("sfx ali-louisville : ok");
