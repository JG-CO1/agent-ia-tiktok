/** Paquet Webpack d'UNE vidéo : seul le monde du récit est chargé (voir un-seul-monde.cjs). `outDir` : dossier partagé par les tranches d'un même rendu. */
import path from "node:path";
import { bundle } from "@remotion/bundler";

const REGISTRES = ["video/histoire/blocs/scenes.tsx", "video/histoire/blocs/plans-registre.ts", "video/histoire/Longue.tsx", "video/histoire/blocs/conte/atelier/mondes-longs.ts"];

export function empaqueter(monde: string | undefined, outDir?: string | null): Promise<string> {
  return bundle({
    entryPoint: path.resolve("video/index.ts"),
    publicDir: path.resolve("video/public"),
    symlinkPublicDir: true,
    ...(outDir ? { outDir } : {}),
    rspack: true,
    rspackOverride: (c) => !monde ? c : {
      ...c,
      module: { ...c.module, rules: [...(c.module?.rules ?? []), { test: REGISTRES.map((f) => path.resolve(f)), enforce: "pre" as const, use: [{ loader: path.resolve("scripts/un-seul-monde.cjs"), options: { monde } }] }] },
    },
  });
}
