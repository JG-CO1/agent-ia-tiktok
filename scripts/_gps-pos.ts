import { readFileSync } from "node:fs";
import { preparer } from "./physique/mondes";
import { acteurs } from "../video/histoire/blocs/conte/gps/acteurs";
import { pt } from "../video/histoire/blocs/conte/fleurs/poses";
const lire = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const d = (await preparer("gps", lire("histoires/recits/humour-gps.json"), lire("histoires/sorties/humour-gps/minutage.json"))) as any;
for (const T of process.argv[2].split(",").map(Number)) for (const a of acteurs(d, T)) { if (process.argv[3] && !new RegExp(process.argv[3]).test(a.id)) continue; const f = (q: number[]) => q.map((x) => x.toFixed(2)).join(","); console.log(T, a.id, "p", f(a.p), "tete", f(pt(a.sq.tete, [0, 0.45, 0])), "epG", f(pt(a.sq.brasG, [0, 0, 0])), "cG", f(pt(a.sq.coudeG, [0, 0, 0])), "mG", f(pt(a.sq.coudeG, [0, -0.5, 0])), "epD", f(pt(a.sq.brasD, [0, 0, 0])), "cD", f(pt(a.sq.coudeD, [0, 0, 0])), "mD", f(pt(a.sq.coudeD, [0, -0.5, 0]))); }
