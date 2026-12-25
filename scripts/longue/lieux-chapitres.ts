/** Lieux utilisés par chaque chapitre d'une longue (pour rendre d'avance les chapitres finis) : npx tsx scripts/longue/lieux-chapitres.ts longuemer */
import fs from "node:fs";
import path from "node:path";
const racine = path.resolve("video/histoire/blocs/conte", process.argv[2], "lieux");
async function main() {
  const c: Record<string, Record<string, number>> = {};
  for (const l of fs.readdirSync(racine)) {
    const f = path.join(racine, l, "plans.ts");
    if (!fs.existsSync(f)) continue;
    for (const p of (await import(f)).PLANS as Array<{ scene: number | string; lieu?: string }>) { const s = (c[String(p.scene)] ??= {}), k = p.lieu ?? l; s[k] = (s[k] ?? 0) + 1; }
  }
  for (const s of Object.keys(c).sort((a, b) => Number(a) - Number(b))) console.log(s, JSON.stringify(c[s]));
}
main();
