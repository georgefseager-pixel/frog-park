/** Models paint their textures on a canvas. Tests only want the shapes, so any drawing is ignored. */
const ignore: object = new Proxy(function () {}, {
  get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : ignore),
  set: () => true,
  apply: () => ignore,
});

if (!('document' in globalThis)) {
  Object.assign(globalThis, {
    document: { createElement: () => ({ width: 0, height: 0, getContext: () => ignore }) },
  });
}
