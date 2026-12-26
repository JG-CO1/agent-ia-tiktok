/**
 * Assemble les livrables d'une vidéo du lot 2 dans videos/video-0N-<slug>/ :
 *   final.mp4 · script.md · storyboard.md · assets/ (sous-titres, minutage, récit) · audio/ (voix, sons utilisés)
 * Usage : npx tsx scripts/assembler-videos.ts <mot-secret|telephone|messages|prenom-unique|interdit-sortir|hamburger-interdit|ville-interdite|mur-silence|prenom-argent|monstre-porte|objets-trouves|masques|prenom-vivant|bruits-phonk|statue-craque|reggae-remede|ecole-diapason|regle-toise|hotel-chambre31|regle-photo|village-pleurs|regle-statue|danse-miroir|bebes-horloge|faim-memoire|hopital-bracelet|regle-rives|allo-doudou|train-couchette|regle-enchante>
 * Prérequis : voix + rendu faits (histoires/sorties/<id>/<id>.mp4) ; le storyboard est (re)généré ici.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const CIBLES: Record<string, { n: string; slug: string; dossier: string }> = {
  "mot-secret": { n: "01", slug: "mot-secret", dossier: "motsecret" },
  telephone: { n: "02", slug: "telephone", dossier: "telephone" },
  messages: { n: "03", slug: "messages", dossier: "messages" },
  "prenom-unique": { n: "04", slug: "prenom-unique", dossier: "prenomunique" },
  "interdit-sortir": { n: "05", slug: "interdit-sortir", dossier: "interditsortir" },
  "hamburger-interdit": { n: "06", slug: "hamburger-interdit", dossier: "hamburgerinterdit" },
  "ville-interdite": { n: "07", slug: "ville-interdite", dossier: "villeinterdite" },
  "mur-silence": { n: "08", slug: "mur-silence", dossier: "mursilence" },
  "prenom-argent": { n: "09", slug: "prenom-argent", dossier: "prenomargent" },
  "monstre-porte": { n: "10", slug: "monstre-porte", dossier: "monstreporte" },
  "objets-trouves": { n: "11", slug: "objets-trouves", dossier: "objetstrouves" },
  masques: { n: "12", slug: "masques", dossier: "masques" },
  "prenom-vivant": { n: "13", slug: "prenom-vivant", dossier: "prenomvivant" },
  "bruits-phonk": { n: "14", slug: "bruits-phonk", dossier: "bruitsphonk" },
  "statue-craque": { n: "15", slug: "statue-craque", dossier: "statuecraque" },
  "reggae-remede": { n: "19", slug: "reggae-remede", dossier: "reggae" },
  "ecole-diapason": { n: "20", slug: "ecole-diapason", dossier: "ecole" },
  "regle-toise": { n: "21", slug: "regle-toise", dossier: "toise" },
  "hotel-chambre31": { n: "22", slug: "hotel-chambre31", dossier: "hotel" },
  "regle-photo": { n: "23", slug: "regle-photo", dossier: "photo" },
  "village-pleurs": { n: "24", slug: "village-pleurs", dossier: "village" },
  "regle-statue": { n: "25", slug: "regle-statue", dossier: "statue" },
  "danse-miroir": { n: "16", slug: "danse-miroir", dossier: "dansemiroir" },
  "bebes-horloge": { n: "17", slug: "bebes-horloge", dossier: "bebeshorloge" },
  "faim-memoire": { n: "18", slug: "faim-memoire", dossier: "faimmemoire" },
  "hopital-bracelet": { n: "26", slug: "hopital-bracelet", dossier: "hopital" },
  "regle-rives": { n: "27", slug: "regle-rives", dossier: "rives" },
  "allo-doudou": { n: "28", slug: "allo-doudou", dossier: "doudou" },
  "train-couchette": { n: "29", slug: "train-couchette", dossier: "train" },
  "regle-enchante": { n: "30", slug: "regle-enchante", dossier: "enchante" },
  "immeuble-zero": { n: "31", slug: "immeuble-zero", dossier: "immeuble" },
  "regle-ligne": { n: "32", slug: "regle-ligne", dossier: "frontiere" },
  "humour-je-reviens": { n: "33", slug: "humour-je-reviens", dossier: "jereviens" },
  "humour-deja-sur-fivem": { n: "34", slug: "humour-deja-sur-fivem", dossier: "inventeur" },
  "humour-rococo": { n: "35", slug: "humour-rococo", dossier: "rococo" },
  "bibliotheque-mots": { n: "36", slug: "bibliotheque-mots", dossier: "bibliotheque" },
  "regle-route": { n: "37", slug: "regle-route", dossier: "routes" },
  "humour-excuses": { n: "38", slug: "humour-excuses", dossier: "excuses" },
  "humour-bakoutoubo": { n: "39", slug: "humour-bakoutoubo", dossier: "bakoutoubo" },
  "humour-bakoutoubo-son": { n: "40", slug: "humour-bakoutoubo-son", dossier: "bakoutoubo" },
  "regle-nuages": { n: "42", slug: "regle-nuages", dossier: "nuages" },
  "humour-radar": { n: "43", slug: "humour-radar", dossier: "radar" },
  "regle-fleurs": { n: "45", slug: "regle-fleurs", dossier: "fleurs" },
  "cinema-ecran": { n: "41", slug: "cinema-ecran", dossier: "projection" },
  "plage-dos-mer": { n: "44", slug: "plage-dos-mer", dossier: "plage" },
  "humour-commissariat": { n: "46", slug: "humour-commissariat", dossier: "commissariat" },
  "humour-bourg-oui": { n: "47", slug: "humour-bourg-oui", dossier: "bourgoui" },
  "humour-homme-poire": { n: "48", slug: "humour-homme-poire", dossier: "poirville" },
  "regle-prenom-mere": { n: "50", slug: "regle-prenom-mere", dossier: "prenommere" },
  "humour-auto-ecole": { n: "51", slug: "humour-auto-ecole", dossier: "autoecole" },
  "aeroport-annonce": { n: "49", slug: "aeroport-annonce", dossier: "aeroport" },
  "cimetiere-cloches": { n: "52", slug: "cimetiere-cloches", dossier: "cimetiere" },
  "humour-permis-parler": { n: "54", slug: "humour-permis-parler", dossier: "permisparler" },
  "regle-plomb": { n: "53", slug: "regle-plomb", dossier: "plomb" },
  "supermarche-caddie": { n: "55", slug: "supermarche-caddie", dossier: "supermarche" },
  "regle-ombre": { n: "56", slug: "regle-ombre", dossier: "ombres" },
  "humour-lutin": { n: "57", slug: "humour-lutin", dossier: "lutin" },
  "musee-coeur": { n: "58", slug: "musee-coeur", dossier: "musee" },
  "regle-bougie": { n: "59", slug: "regle-bougie", dossier: "bougies" },
  "humour-musique-entree": { n: "60", slug: "humour-musique-entree", dossier: "entree" },
  "piscine-couloir6": { n: "61", slug: "piscine-couloir6", dossier: "piscine" },
  "regle-arbre": { n: "62", slug: "regle-arbre", dossier: "arbres" },
  "humour-poignees": { n: "63", slug: "humour-poignees", dossier: "poignees" },
  "ferry-chien": { n: "64", slug: "ferry-chien", dossier: "ferry" },
  "regle-meches": { n: "65", slug: "regle-meches", dossier: "meches" },
  "humour-dernier-file": { n: "66", slug: "humour-dernier-file", dossier: "file" },
  "foret-chene": { n: "67", slug: "foret-chene", dossier: "foret" },
  "regle-maisons": { n: "68", slug: "regle-maisons", dossier: "maisons" },
  "humour-permis-assis": { n: "69", slug: "humour-permis-assis", dossier: "assise" },
  "ski-telesiege9": { n: "70", slug: "ski-telesiege9", dossier: "telesiege" },
  "regle-parapluie": { n: "71", slug: "regle-parapluie", dossier: "parapluie" },
  "humour-bruitages": { n: "72", slug: "humour-bruitages", dossier: "bruitages" },
  "patinoire-trace": { n: "73", slug: "patinoire-trace", dossier: "patinoire" },
  "regle-chaise": { n: "74", slug: "regle-chaise", dossier: "chaise" },
  "humour-commentateurs": { n: "75", slug: "humour-commentateurs", dossier: "commentateurs" },
  "phare-dix-secondes": { n: "76", slug: "phare-dix-secondes", dossier: "phare" },
  "regle-rires": { n: "77", slug: "regle-rires", dossier: "rires" },
  "regle-cava": { n: "80", slug: "regle-cava", dossier: "cava" },
  "humour-pigeon": { n: "81", slug: "humour-pigeon", dossier: "pigeon" },
  "humour-phrases": { n: "78", slug: "humour-phrases", dossier: "phrases" },
  "laverie-treize": { n: "79", slug: "laverie-treize", dossier: "laverie" },
  "pinces-gaston": { n: "82", slug: "pinces-gaston", dossier: "pinces" },
  "regle-promis": { n: "83", slug: "regle-promis", dossier: "promis" },
  "humour-sapin": { n: "84", slug: "humour-sapin", dossier: "sapin" },
  "regle-fenetre": { n: "86", slug: "regle-fenetre", dossier: "fenetre" },
  "chat-cravate": { n: "85", slug: "chat-cravate", dossier: "cravate" },
  "humour-garantie": { n: "87", slug: "humour-garantie", dossier: "garantie" },
  "cabine-jumeau": { n: "88", slug: "cabine-jumeau", dossier: "cabine" },
  "humour-compliments": { n: "90", slug: "humour-compliments", dossier: "compliments" },
  "metro-petit-dej": { n: "91", slug: "metro-petit-dej", dossier: "metro" },
  "regle-lits": { n: "92", slug: "regle-lits", dossier: "lits" },
  "humour-hoquet": { n: "93", slug: "humour-hoquet", dossier: "hoquet" },
  "mur-ballon": { n: "94", slug: "mur-ballon", dossier: "mur" },
  "regle-mer": { n: "95", slug: "regle-mer", dossier: "maree" },
  "humour-objets": { n: "96", slug: "humour-objets", dossier: "objets" },
  "planetarium-mamie": { n: "97", slug: "planetarium-mamie", dossier: "planetarium" },
  "regle-telephone": { n: "98", slug: "regle-telephone", dossier: "combine" },
  "humour-soustitres": { n: "99", slug: "humour-soustitres", dossier: "soustitres" },
  "bus-fenetre": { n: "100", slug: "bus-fenetre", dossier: "bus" },
  "regle-plustard": { n: "101", slug: "regle-plustard", dossier: "carton" },
  "humour-batterie": { n: "102", slug: "humour-batterie", dossier: "batterie" },
  "coiffeur-papi": { n: "103", slug: "coiffeur-papi", dossier: "coiffeur" },
  "regle-floue": { n: "104", slug: "regle-floue", dossier: "floue" },
  "humour-negocie": { n: "105", slug: "humour-negocie", dossier: "marche" },
  "radio-messages": { n: "106", slug: "radio-messages", dossier: "radio" },
  "regle-retourne": { n: "107", slug: "regle-retourne", dossier: "retourne" },
  "humour-gps": { n: "108", slug: "humour-gps", dossier: "gps" },
  "ascenseur-ages": { n: "109", slug: "ascenseur-ages", dossier: "ascenseur" },
  "regle-dessin": { n: "110", slug: "regle-dessin", dossier: "dessin" },
  "humour-passer": { n: "111", slug: "humour-passer", dossier: "passer" },
  "horlogerie-heures": { n: "112", slug: "horlogerie-heures", dossier: "horlogerie" },
  "regle-masque": { n: "113", slug: "regle-masque", dossier: "masque31" },
  "humour-cache-cache": { n: "114", slug: "humour-cache-cache", dossier: "cachette" },
  "cordonnerie-soeur": { n: "115", slug: "cordonnerie-soeur", dossier: "cordonnerie" },
  "regle-vu": { n: "116", slug: "regle-vu", dossier: "vu" },
  "humour-maman-trouve": { n: "117", slug: "humour-maman-trouve", dossier: "armoire" },
  "veto-une-minute": { n: "118", slug: "veto-une-minute", dossier: "veto" },
  "regle-numero": { n: "119", slug: "regle-numero", dossier: "numero" },
  "humour-on-y-va": { n: "120", slug: "humour-on-y-va", dossier: "onyva" },
  "camping-ombres": { n: "121", slug: "camping-ombres", dossier: "camping" },
  "regle-attendre": { n: "122", slug: "regle-attendre", dossier: "attendre" },
  "humour-wifi": { n: "123", slug: "humour-wifi", dossier: "wifi" },
  "fournil-souvenirs": { n: "124", slug: "fournil-souvenirs", dossier: "fournil" },
  "regle-gant": { n: "125", slug: "regle-gant", dossier: "gant" },
  "humour-avis": { n: "126", slug: "humour-avis", dossier: "avis" },
  "marche-defauts": { n: "127", slug: "marche-defauts", dossier: "defauts" },
  "regle-laisse": { n: "128", slug: "regle-laisse", dossier: "laisse" },
  "humour-demain": { n: "129", slug: "humour-demain", dossier: "demain" },
  "arcade-souvenir": { n: "130", slug: "arcade-souvenir", dossier: "arcade" },
  "regle-pas": { n: "131", slug: "regle-pas", dossier: "pas" },
  "humour-pouce": { n: "132", slug: "humour-pouce", dossier: "pouce" },
  "parking-voiture": { n: "133", slug: "parking-voiture", dossier: "parking" },
  "regle-cle": { n: "134", slug: "regle-cle", dossier: "cle" },
  "humour-expressions": { n: "135", slug: "humour-expressions", dossier: "expressions" },
  "niveau99-ep1": { n: "136", slug: "niveau99-ep1", dossier: "niveau99" },
  "niveau99-ep2": { n: "137", slug: "niveau99-ep2", dossier: "niveau99" },
  "niveau99-ep3": { n: "138", slug: "niveau99-ep3", dossier: "niveau99" },
  "niveau99-ep4": { n: "139", slug: "niveau99-ep4", dossier: "niveau99" },
  "maternite-lumiere": { n: "140", slug: "maternite-lumiere", dossier: "maternite" },
  "humour-cinema-rire": { n: "141", slug: "humour-cinema-rire", dossier: "cinerire" },
  "humour-tas-mange": { n: "142", slug: "humour-tas-mange", dossier: "tasmange" },
  "humour-lionceau": { n: "143", slug: "humour-lionceau", dossier: "lionceau" },
  "niveau99-ep1-v2": { n: "144", slug: "niveau99-ep1-v2", dossier: "niveau99" },
  "niveau99-ep2-v2": { n: "145", slug: "niveau99-ep2-v2", dossier: "niveau99" },
  "niveau99-ep3-v2": { n: "146", slug: "niveau99-ep3-v2", dossier: "niveau99" },
  "niveau99-ep4-v2": { n: "147", slug: "niveau99-ep4-v2", dossier: "niveau99" },
  "regle-pull": { n: "89", slug: "regle-pull", dossier: "pull" },
};
const id = process.argv[2];
const cible = CIBLES[id];
if (!cible) throw new Error("Usage : tsx scripts/assembler-videos.ts <mot-secret|telephone|messages|prenom-unique|interdit-sortir|hamburger-interdit|ville-interdite|mur-silence|prenom-argent|monstre-porte|objets-trouves|masques|prenom-vivant|bruits-phonk|statue-craque|reggae-remede|ecole-diapason|regle-toise|hotel-chambre31|regle-photo|village-pleurs|regle-statue|danse-miroir|bebes-horloge|faim-memoire|hopital-bracelet|regle-rives|allo-doudou|train-couchette|regle-enchante>");
const src = path.resolve("histoires/sorties", id);
const mp4 = path.join(src, `${id}.mp4`);
if (!fs.existsSync(mp4)) throw new Error(`MP4 introuvable (rendre d'abord) : ${mp4}`);

execFileSync("npx", ["tsx", "scripts/histoire.ts", "storyboard2", id], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });

type Recit = { tts?: string; titre: string; scenes: Array<{ titre?: string; texte: string }>; cloture: string; twist?: string; publication: { titre: string; description?: string; bio?: string[]; question?: string; hashtags: string[] } };
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const min = JSON.parse(fs.readFileSync(path.join(src, "minutage.json"), "utf8")) as { duree: number; mots: Array<{ texte: string; debut: number; fin: number }> };
const nh = recit.publication.hashtags.length, okLot32 = nh === 6 && recit.publication.hashtags[0] === "#Shorts"; // lot 32 : #Shorts + 5
if (!okLot32 && nh !== (id === "humour-rococo" ? 9 : 5)) throw new Error(`Il faut exactement ${id === "humour-rococo" ? 9 : 5} hashtags`);

const dir = path.resolve("videos", `video-${cible.n}-${cible.slug}`);
fs.rmSync(dir, { recursive: true, force: true });
for (const d of ["assets", "audio"]) fs.mkdirSync(path.join(dir, d), { recursive: true });

// vidéo : flux vidéo copié, piste audio repassée par un limiteur (consigne permanente du 26/12/2026 : aucune crête au-dessus de −3 dBFS ; 0,66 = −3,6 dBFS,
// la marge couvre le dépassement de l'encodeur AAC et la crête vraie entre deux échantillons)
// L'encodeur AAC crée parfois un claquement d'une milliseconde qui n'est pas dans la source : on mesure la crête et on réencode si besoin.
for (const [i, debit] of ["192k", "256k", "320k"].entries()) {
  const sortie = path.join(dir, "final.mp4");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", mp4, "-c:v", "copy", "-af", "alimiter=limit=0.66:level=disabled", "-c:a", "aac", "-b:a", debit, "-movflags", "+faststart", sortie]);
  const mesure = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", sortie, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const crete = Number(/True peak:\s*Peak:\s*(-?[\d.]+)/.exec(mesure.slice(mesure.lastIndexOf("Summary:")))?.[1] ?? NaN);
  if (Number.isNaN(crete)) throw new Error("Crête sonore non mesurée");
  if (crete <= -3) { if (i) console.log(`Son réencodé en ${debit} (claquement de l'encodeur évité), crête ${crete} dB`); break; }
  if (i === 2) throw new Error(`Crête sonore ${crete} dB même en ${debit}`);
}
const dureeFinale = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(dir, "final.mp4")]).toString().trim());

// script.md
const texte = recit.scenes.map((s) => s.texte).join(" ");
const nb = texte.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length; // les signes isolés (« » : ; ?) ne sont pas des mots
const narration = Math.max(...min.mots.map((m) => m.fin));
const accroche = min.mots.filter((m) => m.debut < 3).map((m) => m.texte).join(" ");
fs.writeFileSync(
  path.join(dir, "script.md"),
  [
    `# ${recit.publication.titre}`,
    "",
    "## Narration complète (première personne)",
    "",
    ...recit.scenes.map((s, i) => `**${i + 1}. ${s.titre ?? ""}** — ${s.texte}`),
    "",
    "## Chiffres",
    "",
    `- Nombre de mots : **${nb}**`,
    `- Durée de la narration (voix réelle) : **${narration.toFixed(1)} s** · durée de la vidéo : **${dureeFinale.toFixed(1)} s** (débit ${(nb / narration).toFixed(2)} mots/s)`,
    "",
    "## Accroche (3 premières secondes)",
    "",
    `« ${accroche} »`,
    "",
    "## Twist final",
    "",
    recit.twist ?? "—",
    "",
    "## Question finale (commentaires)",
    "",
    `« ${recit.cloture} »`,
    "",
    "## Éléments de publication",
    "",
    `- **Titre** : ${recit.publication.titre}`,
    `- **Description** : ${recit.publication.description ?? [...(recit.publication.bio ?? []), recit.publication.question ?? ""].join(" ")}`,
    `- **Hashtags** : ${recit.publication.hashtags.join(" ")}`,
    "",
  ].join("\n"),
);
fs.copyFileSync(path.join(src, "storyboard-detaille.md"), path.join(dir, "storyboard.md"));

// assets : sous-titres, minutage, récit ; audio : voix + sons utilisés par la bande-son
for (const f of ["sous-titres.srt", "sous-titres.json", "minutage.json"]) fs.copyFileSync(path.join(src, f), path.join(dir, "assets", f));
fs.copyFileSync(path.resolve("histoires/recits", `${id}.json`), path.join(dir, "assets", "recit.json"));
const voix = path.join(src, "voix.mp3"); // un Short tiré d'un film n'a que la voix coupée, dans video/public/histoires
fs.copyFileSync(fs.existsSync(voix) ? voix : path.resolve("video/public/histoires", `${id}.mp3`), path.join(dir, "audio", "voix-narration.mp3"));
const sons = path.resolve("video/histoire/blocs/conte", cible.dossier, "sons.ts");
const utilises = new Set<string>();
const dossiersSfx = ["conte", cible.dossier, "blocs"];
if (fs.existsSync(sons)) for (const m of fs.readFileSync(sons, "utf8").matchAll(/["'`]([a-z0-9-]+)["'`]/g)) for (const d of dossiersSfx) if (fs.existsSync(path.resolve("video/public/sfx", d, `${m[1]}.wav`))) utilises.add(`${d}/${m[1]}`);
fs.mkdirSync(path.join(dir, "audio", "sfx"), { recursive: true });
for (const u of utilises) {
  const [d, n] = u.split("/");
  fs.mkdirSync(path.join(dir, "audio", "sfx", d), { recursive: true });
  fs.copyFileSync(path.resolve("video/public/sfx", d, `${n}.wav`), path.join(dir, "audio", "sfx", d, `${n}.wav`));
}
fs.writeFileSync(path.join(dir, "audio", "README.txt"), `Voix : ${recit.tts === "piper" ? "Piper (synthèse locale hors ligne, voix française « siwis », CC-BY 4.0)" : (recit as unknown as { voix_persos?: object }).voix_persos ? `ElevenLabs, une voix par personnage (${Object.keys((recit as unknown as { voix_persos: object }).voix_persos).join(", ")} ; identifiants dans assets/recit.json, champ voix_persos)` : "ElevenLabs (voix d'homme de config/chaine.json)"}.\nSons et nappes : synthétisés par programmation (src/audio/synth-*.ts), aucune source externe.\nUtilisés : ${[...utilises].sort().join(", ")}\n`);
console.log(`livrables -> ${dir} (${dureeFinale.toFixed(1)} s, ${nb} mots, ${utilises.size} sons)`);
