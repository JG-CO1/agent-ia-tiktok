import re
p="s063/plans.ts"; s=open(p).read()
i=s.index('    plan("17", 8,'); j=s.index('\n',i)
s=s[:i]+'''    plan("17", 8, 0.05, { ...DEDANS, expo: 0.82 }, (s, u) => { const x = C + 2.1, k = doux(borne((s - 0.35) / 0.5)); lum([C + 1.2, 2.0, 0.6], 5, [1, 0.84, 0.6]); pers("noe", [x, 0.3, 2.75], PI + 0.12, { g: "Sitting_Idle_Loop", bg: [-0.5, -0.3, 0, 0.7], bd: [mel(-0.5, -1.75, k), mel(0.3, 0.42, k), 0, mel(0.7, 1.35, k)], tete: [0.04, 0, 0.1 * k], mine: { ouv: 1.2, ry: -0.75 * k, rx: 0, bc: mel(0, 1, k), triste: 0.3 } }); farine("noe", 0.88); M.ob.b([x, 0.66, 2.3], [1.06, 0.3, 1.1], "#e8654a", { r: 0.12, m: 5 }); M.ob.b([x, 0.79, 2.68], [1.08, 0.1, 0.3], "#ffffff", { r: 0.04 }); for (let i = 0; i < 18; i++) { const g = (T * 0.14 + i * 0.618) % 1; M.os.b([x + 1.0 * Math.sin(i * 2.4), 0.7 + 1.5 * g, 2.5 + 0.5 * Math.cos(i * 2.4)], [0.035, 0.035, 0.035], "#ffe9a0", { e: 1.2 * Math.sin(PI * g) }); } return zoom(u, [x - 0.55, 1.5, -0.5], [x - 0.04, 1.08, 2.7], 42, 0.16); });'''+s[j:]
s=s.replace('fen: "#1c2c5a", mur: "#5f86b8"','fen: "#ffd9a0", mur: "#5f86b8"')
open(p,"w").write(s)
