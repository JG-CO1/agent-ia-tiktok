/**
 * Chargeur Webpack des contrôles et des rendus : dans les registres (scenes.tsx, plans-registre.ts, Longue.tsx, mondes-longs.ts), les imports des mondes
 * que la vidéo n'utilise pas deviennent `undefined`. Webpack ne lit donc que le monde demandé, au lieu des quatre-vingts du projet (≈ 90 s et 3 Go à chaque planche).
 * Une vidéo n'utilise qu'une mise en scène : l'image produite est la même. Options : { monde } = `mise_en_scene` du récit.
 */
module.exports = function (source) {
  const garde = new Set([this.getOptions().monde, this.getOptions().monde.replace(/v\d+$/, ""), "atelier"]); // « niveau99v2 » : le même monde que « niveau99 »
  return source.replace(/^import\s*\{([^}]*)\}\s*from\s*"(?:[^"]*conte\/|\.\.\/)([a-z0-9]+)\/[^"]*";/gm, (ligne, noms, monde) => {
    if (garde.has(monde)) return ligne;
    const l = noms.split(",").map((n) => n.trim()).filter((n) => n && !n.startsWith("type ")).map((n) => n.split(/\s+as\s+/).pop());
    return l.length ? `const ${l.map((n) => `${n}: any = undefined`).join(", ")};` : "";
  });
};
