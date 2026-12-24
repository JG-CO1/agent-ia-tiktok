import "./physique/faux-dom";
import fs from "node:fs";
import { preparer } from "./physique/mondes";
import { decouper } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { sonsGps } from "../video/histoire/blocs/conte/gps/sons";
import { E } from "../video/histoire/blocs/conte/gps/histoire";
(async () => {
  const r = JSON.parse(fs.readFileSync("histoires/recits/humour-gps.json", "utf8")), m = JSON.parse(fs.readFileSync("histoires/sorties/humour-gps/minutage.json", "utf8"));
  const d: any = await preparer("gps", r, m), pl = decouper(r, m, plansDe("gps", "humour-gps") as any) as any, S = sonsGps(r, m, pl, d) as any[], e = E(d);
  fs.writeFileSync("/tmp/monde-gps/sons.json", JSON.stringify(S)); console.log(S.length, Object.keys(S[0]).join(","), "manquants:", S.map((s) => s.src ?? s.fichier).filter((f: string) => f && !fs.existsSync("video/public/" + f)));
  const hits = S.filter((s) => /sfx\/gps/.test(s.src ?? s.fichier ?? "")); console.log("bruitages gps", hits.length, "distincts", new Set(hits.map((s) => s.src ?? s.fichier)).size);
  console.log(JSON.stringify(S.slice(0, 3)).slice(0, 500));
  const q = (k: string) => Math.round((e as any)[k] * 100) / 100; console.log(["plouf", "retombe", "appuie", "vide", "livre", "surgit", "voit", "plonge", "laser"].map((k) => `${k} ${q(k)}`).join(" | "));
  const deb = hits.map((s) => s.debut ?? s.t0 ?? s.t ?? s.at).filter((x) => typeof x === "number").sort((a, b) => a - b); let g = 0, a = 0; for (let i = 1; i < deb.length; i++) if (deb[i] - deb[i - 1] > g) { g = deb[i] - deb[i - 1]; a = deb[i - 1]; } console.log("plus grand trou", g.toFixed(2), "à", a);
})();
