/** Voix du « Dernier Prénom » : une seule prise par réplique, puis histoires/voix/longue-prenom/<n>-<qui>.mp3 (dans le dépôt : ne jamais les refaire) et voix.json (durée et mots de chaque réplique).
 *  ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 ELEVENLABS_TIMEOUT_MS=120000 npx tsx scripts/longue/voix-prenom.ts */
import fs from "node:fs";
import path from "node:path";
import { voixMulti } from "../voix-multi";
(async () => {
  const id = "longue-prenom", spec = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), sortie = path.resolve("histoires/sorties", id), garde = path.resolve("histoires/voix", id);
  fs.mkdirSync(path.join(sortie, "repliques"), { recursive: true }); fs.mkdirSync(garde, { recursive: true });
  for (const f of fs.readdirSync(garde).filter((f) => /^\d\d-/.test(f))) if (!fs.existsSync(path.join(sortie, "repliques", f))) fs.copyFileSync(path.join(garde, f), path.join(sortie, "repliques", f));
  const r = await voixMulti(spec, sortie), textes = spec.scenes.flatMap((s: any) => s.repliques.map((x: any) => x.texte));
  const L = r.repliques.map((x, i) => ({ n: i + 1, episode: x.scene + 1, qui: x.qui, texte: textes[i], duree: +(x.fin - x.debut).toFixed(3), mots: r.mots.slice(x.mot0, x.mot1 + 1).map((m) => [m.texte, +(m.debut - x.debut).toFixed(3), +(m.fin - x.debut).toFixed(3)]) }));
  fs.writeFileSync(path.join(garde, "voix.json"), JSON.stringify(L, null, 0).replace(/\},\{"n"/g, '},\n{"n"') + "\n");
  for (const f of fs.readdirSync(path.join(sortie, "repliques")).filter((f) => /\.(mp3|json)$/.test(f))) fs.copyFileSync(path.join(sortie, "repliques", f), path.join(garde, f));
  L.forEach((l) => console.log(l.n, l.qui, l.duree, l.texte));
})();
