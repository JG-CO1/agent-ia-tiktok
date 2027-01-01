import sys,re; sys.path.insert(0, "/tmp/claude-0/s/658081982936/scratchpad")
from rep import rep
rep("s071/plans.ts", [
("vise: [G, 0.72, -2], fov: 46", "vise: [G, 0.36, -2], fov: 48"), ("pers(\"papi\", [G + 0.05, -1.42, -2.15]", "pers(\"papi\", [G + 0.02, -1.4, -2.0]"),
("bg: [-0.9, -0.3, 0, 1.3], bd: [-0.9, 0.3, 0, 1.3], mine: { bc: 1, ouv: 1.05", "bg: [-0.6, -0.35, 0, 1.0], bd: [-0.6, 0.35, 0, 1.0], mine: { bc: 1, ouv: 1.05"), ('pelle("papi", PI, 1.45, 0)', 'pelle("papi", PI, 1.5, 0)'),
("zoom(u, [G - 0.5, 1.6, -9.0], [G + 0.12, 1.2, -5.2], 42, 0.14)", "zoom(u, [G - 0.4, 1.6, -9.3], [G + 0.02, 1.2, -5.2], 42, 0.12)"),
])
