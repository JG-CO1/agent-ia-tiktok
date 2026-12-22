/** Faux `document` pour exécuter les décors dans Node : les textures dessinées ne servent pas au contrôle, seules comptent les positions. */
const muet = (): any =>
  new Proxy(function () {}, {
    get: (_c, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" || k === "height" || k === "length" ? 64 : k === "data" ? new Uint8ClampedArray(4) : k === "then" ? undefined : muet()),
    apply: () => muet(),
    set: () => true,
  });
const g = globalThis as any;
if (!g.document) {
  const toile = () => ({ width: 64, height: 64, style: {}, getContext: () => muet(), addEventListener() {}, setAttribute() {} });
  g.document = { createElement: toile, createElementNS: toile, fonts: { load: async () => [], add() {}, ready: Promise.resolve() }, addEventListener() {}, body: { appendChild() {} }, head: { appendChild() {} } };
  g.window = g.window ?? g;
  g.FontFace = g.FontFace ?? class { load() { return Promise.resolve(this); } };
}
export {};
