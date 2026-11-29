/**
 * Compose le dossier de sortie du lot 5 : videos/lot5/VIDEO_0N_<NOM>/{video_finale.mp4, script.txt, storyboard.txt, publication.txt}.
 * À lancer APRÈS `scripts/assembler-videos.ts <id>` (qui produit videos/video-NN-<slug>/ : final.mp4, script.md, storyboard.md).
 * Usage : npx tsx scripts/sortie-lot5.ts <monstre-porte|objets-trouves|masques>
 */
import fs from "node:fs";
import path from "node:path";

const CIBLES: Record<string, { dossier: string; source: string }> = {
  "monstre-porte": { dossier: "VIDEO_01_MONSTRE", source: "video-10-monstre-porte" },
  "objets-trouves": { dossier: "VIDEO_02_OBJETS", source: "video-11-objets-trouves" },
  masques: { dossier: "VIDEO_03_MASQUES", source: "video-12-masques" },
};
const id = process.argv[2];
const c = CIBLES[id];
if (!c) throw new Error("Usage : tsx scripts/sortie-lot5.ts <monstre-porte|objets-trouves|masques>");
const src = path.resolve("videos", c.source);
if (!fs.existsSync(path.join(src, "final.mp4"))) throw new Error(`Assembler d'abord : npx tsx scripts/assembler-videos.ts ${id}`);

type Recit = { titre: string; scenes: Array<{ titre?: string; texte: string }>; cloture: string; twist?: string; publication: { titre: string; description: string; hashtags: string[] } };
const recit = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as Recit;
const min = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8")) as { scenes: Array<{ debut: number; fin: number }> };
const sansMd = (t: string) => t.replace(/\*\*/g, "").replace(/^#+ /gm, "").replace(/^> /gm, "");

const out = path.resolve("videos", "lot5", c.dossier);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(src, "final.mp4"), path.join(out, "video_finale.mp4"));

// script.txt : narration complète, découpage scène par scène avec timing (durées réelles de la voix)
const tc = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const lignes = [`SCRIPT — ${recit.publication.titre}`, "", "NARRATION INTÉGRALE", "", recit.scenes.map((s) => s.texte).join(" "), "", "DÉCOUPAGE SCÈNE PAR SCÈNE"];
recit.scenes.forEach((s, i) => lignes.push("", `Scène ${i + 1} — ${s.titre ?? ""} (${tc(min.scenes[i].debut)} → ${tc(min.scenes[i].fin)}, ${(min.scenes[i].fin - min.scenes[i].debut).toFixed(1)} s)`, s.texte));
lignes.push("", "TWIST", recit.twist ?? "", "", "QUESTION FINALE", recit.cloture, "");
fs.writeFileSync(path.join(out, "script.txt"), lignes.join("\n"));
fs.writeFileSync(path.join(out, "storyboard.txt"), sansMd(fs.readFileSync(path.join(src, "storyboard.md"), "utf8")));
fs.writeFileSync(path.join(out, "publication.txt"), [`TITRE : ${recit.publication.titre}`, "", `DESCRIPTION : ${recit.publication.description}`, "", `HASHTAGS : ${recit.publication.hashtags.join(" ")}`, ""].join("\n"));
console.log(`sortie -> ${out}`);
