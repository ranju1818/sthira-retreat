// Shared world maths for the hero loop.
//
// The whole film is periodic. The landscape repeats every L metres along the
// path and the camera travels exactly L metres per loop, so the last frame
// meets the first with nothing to hide.

export const L = 96; // metres per landscape tile
export const TAU = Math.PI * 2;
export const KZ = TAU / L;

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const mix = (a, b, t) => a + (b - a) * t;
export const wrap = (v, period = L) => ((((v + period / 2) % period) + period) % period) - period / 2;

/** Deterministic random numbers, so every render is identical. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Centre line of the path. The camera moves toward -z. */
export const pathX = (z) => 5 * Math.sin(KZ * z) + 1.8 * Math.sin(2 * KZ * z + 1.0);
export const pathY = (z) => 0.9 * Math.sin(KZ * z + 2.0) + 0.35 * Math.sin(3 * KZ * z);

/** Terrace walls on the hillside, as lateral offsets from the path. */
export const TERRACES = [15, 27, 41, 58];
export const terraceLine = (w, z) => w - 1.5 * Math.sin(2 * KZ * z + w);

/**
 * The four practices, in the order the camera meets them.
 * `s` is distance along the path, `side` is right (+1) or left, sea side (-1).
 */
export const STATIONS = [
  { key: "yoga", s: 12, side: 1, off: 5.0, r: 3.1 },
  { key: "meditation", s: 36, side: -1, off: 4.6, r: 2.5 },
  { key: "pranayama", s: 60, side: 1, off: 4.4, r: 2.4 },
  { key: "sound", s: 84, side: -1, off: 5.4, r: 3.2 },
].map((st) => {
  const z = -st.s;
  return { ...st, z, x: pathX(z) + st.side * st.off };
});

function baseHeight(x, z) {
  const d = x - pathX(z);
  const a = Math.abs(d);
  let h = pathY(z);
  // Hillside to the right, stepped by rubble-wall terraces.
  h += smooth(8, 75, d) * 15;
  for (const w of TERRACES) h += 1.25 * smooth(0, 0.7, d - terraceLine(w, z));
  // Soft undulation away from the path.
  const und = smooth(3, 10, a);
  h += 0.35 * Math.sin(KZ * 4 * z + x * 0.21) * und + 0.22 * Math.sin(KZ * 7 * z - x * 0.33 + 1.3) * und;
  // The left falls gently, then drops to the sea.
  h -= smooth(4, 28, -d) * 6.5;
  h -= smooth(27, 35, -d) * 14;
  return h;
}

// Clearings on the sea side are built up level with the path so the grass does not hide them.
for (const st of STATIONS) st.y = st.side < 0 ? pathY(st.z) + 0.25 : baseHeight(st.x, st.z) + 0.15;

/** Ground height, with a level clearing under each practice. */
export function height(x, z) {
  let h = baseHeight(x, z);
  for (const st of STATIONS) {
    const dist = Math.hypot(x - st.x, wrap(z - st.z));
    h = mix(h, st.y, 1 - smooth(st.r, st.r + 3, dist));
  }
  return h;
}

const bump = (x) => Math.exp(-x * x);

/** How far the thread of light swings toward the practice it is passing. */
export function swoop(u) {
  let x = 0;
  let lift = 0;
  for (const st of STATIONS) {
    const b = bump(wrap(u - st.s) / 7.5);
    x += st.side * Math.max(st.off - st.r - 0.2, 0.6) * b;
    lift += b;
  }
  return { x, lift };
}

/** Centre of the thread of light at path distance u. */
export function threadCentre(u, out) {
  const z = -u;
  const sw = swoop(u);
  out.x = pathX(z) + sw.x + 0.35 * Math.sin(KZ * 4 * u);
  out.y = pathY(z) + 1.2 + 0.45 * sw.lift + 0.16 * Math.sin(KZ * 3 * u + 0.6);
  out.z = z;
  return out;
}
