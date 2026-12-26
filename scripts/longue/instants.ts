/** Écrit les instants nommés d'un combat (secondes du film) pour les musiques synthétisées : npx tsx scripts/longue/instants.ts <id> bako → histoires/sorties/<id>/instants-bako.json */
import "../physique/faux-dom";
import fs from "node:fs";
import { preparer } from "../../video/histoire/blocs/conte/niveau99/temps";
const [id, lieu, duel = "duel"] = process.argv.slice(2), lire = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const m = lire(`histoires/sorties/${id}/minutage.json`), d = preparer({ id, ...lire(`histoires/recits/${id}.json`) }, { ...m, voix: null });
const M = await import(`../../video/histoire/blocs/conte/niveau99/lieux/${lieu}/${duel}.ts`), D = M.D ?? M.D4, { K } = await import(`../../video/histoire/blocs/conte/niveau99/lieux/${lieu}/coupe.ts`);
fs.writeFileSync(`histoires/sorties/${id}/instants-${lieu}.json`, JSON.stringify({ ...K(d), ...D(d) }, null, 1)); console.log(`instants-${lieu}.json écrit`);
