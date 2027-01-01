// The coats. A shape carries masks instead of colours (art/animal_lib.py), and every coat is mixed from them: low, base and high are the shades of the hair, point is the colour of legs, mane and muzzle, white the second colour.
// The server reads the names from here too, so this file knows nothing of the page.
export const COATS = {
  pony: {
    peat: { low: '#4a2d20', base: '#7d4e33', high: '#a87048', point: '#231b1c', white: '#efe7da' },
    black: { low: '#1b1a20', base: '#2f2d35', high: '#54515c', point: '#17161b', white: '#e9e3da' },
    mist: { low: '#6d7079', base: '#a3a6ab', high: '#cfd0cf', point: '#4c4d57', white: '#f3efe8' },
    dun: { low: '#8a6a43', base: '#bd9862', high: '#dcbd86', point: '#3d2e27', white: '#f1e8d8' },
  },
  stag: {
    russet: { low: '#5b3020', base: '#93522f', high: '#bd7a48', point: '#3b2620', white: '#e9d6b8' },
    ash: { low: '#4c4a4b', base: '#7b7672', high: '#a8a197', point: '#2e2b2e', white: '#ddd5c6' },
    pale: { low: '#a08c74', base: '#cfbd9f', high: '#ece0c8', point: '#6f5a49', white: '#fbf5e8' },
    dark: { low: '#2b2020', base: '#4a3530', high: '#6e5044', point: '#1d1718', white: '#cdb596' },
  },
  hound: {
    brindle: { low: '#54402f', base: '#8a6a4a', high: '#b18f68', point: '#2c2320', white: '#e8dcc8' },
    grey: { low: '#4b4d55', base: '#797c84', high: '#a5a7aa', point: '#33343b', white: '#e4e0d8' },
    fawn: { low: '#94693f', base: '#c79a62', high: '#e3c08c', point: '#4a342a', white: '#f3e8d5' },
    sable: { low: '#211d20', base: '#3a3337', high: '#5c5152', point: '#171418', white: '#c08b56' },
  },
  goat: {
    chalk: { low: '#b3a894', base: '#ddd4c2', high: '#f4eee0', point: '#8d7c68', white: '#fbf8f0' },
    rust: { low: '#6e3f28', base: '#a5643c', high: '#cb8d5c', point: '#33231f', white: '#f0e4cf' },
    magpie: { low: '#1f1d22', base: '#37343b', high: '#5a5660', point: '#1b191e', white: '#efe9de' },
    smoke: { low: '#5d5e66', base: '#8b8b8f', high: '#b5b3b0', point: '#3c3b42', white: '#ebe6dc' },
  },
  raven: {
    black: { low: '#141726', base: '#252f52', high: '#98b8ee', point: '#282932', white: '#2b3354' },
    pied: { low: '#171a24', base: '#283048', high: '#7a8fc0', point: '#1c1b21', white: '#ece8e2' },
    bronze: { low: '#231b18', base: '#3f3027', high: '#7a5c40', point: '#1d1817', white: '#a78659' },
    white: { low: '#b6b6bd', base: '#dfdfe0', high: '#f8f6f1', point: '#8f8078', white: '#ffffff' },
  },
  otter: {
    river: { low: '#3b2a22', base: '#6a4c3a', high: '#93705a', point: '#2c201d', white: '#d9c6a8' },
    slate: { low: '#33343c', base: '#585a63', high: '#83848a', point: '#26262d', white: '#cfcabf' },
    honey: { low: '#7c5631', base: '#b0814c', high: '#d3a972', point: '#4a3222', white: '#f1e3c6' },
    night: { low: '#1b181c', base: '#322b2f', high: '#544a4b', point: '#151317', white: '#a99a86' },
  },
};
export const coatsOf = kind => Object.keys(COATS[kind] || {});
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, enc = c => Math.round(255 * Math.max(0, Math.min(1, c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055))), hex = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), DE = Float32Array.from({ length: 256 }, (_, i) => lin(i / 255));
// the colours of one coat for a shape: col is the list from the file (four bytes for each point), fur says which points carry masks
export function dye(col, fur, coat) {
  const out = new Uint8Array(col), [lo, ba, hi, po, wh] = ['low', 'base', 'high', 'point', 'white'].map(k => hex(coat[k])); for (const [a, b] of fur) for (let i = a * 4; i < b * 4; i += 4) { const r = DE[col[i]], p = DE[col[i + 1]], w = DE[col[i + 2]]; for (let j = 0; j < 3; j++) { let o = r < .5 ? lo[j] + (ba[j] - lo[j]) * r * 2 : ba[j] + (hi[j] - ba[j]) * (r * 2 - 1); o = o * (1 - p) + po[j] * (.72 + .56 * r) * p; o = o * (1 - w) + wh[j] * (.80 + .36 * r) * w; out[i + j] = enc(o); } } return out;
}
