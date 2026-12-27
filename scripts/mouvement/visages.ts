/** Voit-on le visage de celui qui encaisse ? Pour chaque coup : cosinus entre son visage et la caméra (1 = plein visage, 0 = profil, < 0 = de dos). `npx tsx scripts/mouvement/visages.ts` */
import { camera, COUPS, FILM, planA, sortieA } from "../../video/histoire/blocs/conte/souple/combat";
import { point, qv, J } from "../../video/histoire/blocs/conte/souple/squelette";
const cosinus = (q: string, T: number): number => { const s = FILM.pose(q, T), c = camera(sortieA(T)).pos, h = point(s, "tete"), v = [c[0] - h[0], c[1] - h[1] - 0.15, c[2] - h[2]], f = qv(s.q[J.tete], [0, 0, 1]); return (f[0] * v[0] + f[1] * v[1] + f[2] * v[2]) / Math.hypot(...(v as [number, number, number])); };
const PAS = [-0.05, 0.02, 0.06, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5];
console.log("coup".padEnd(22), PAS.map((p) => p.toFixed(2).padStart(6)).join(""));
for (const c of COUPS) if (c.touche) console.log(`${c.T.toFixed(2)} ${c.sur} ${c.ou} (plan ${planA(c.T + 0.1)})`.padEnd(22), PAS.map((p) => cosinus(c.sur, c.T + p).toFixed(2).padStart(6)).join(""));
const suite = process.argv[2]; if (suite) for (const x of suite.split(",").map(Number)) console.log(x.toFixed(2), `plan ${planA(x)}`, "mael", cosinus("mael", x).toFixed(2), "iris", cosinus("iris", x).toFixed(2));
