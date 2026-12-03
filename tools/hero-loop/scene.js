// The hero loop: a low, wide-angle glide along a limestone path above the sea
// at first light, following a thread of light (anāhata, the unstruck sound)
// past four practices: yoga, meditation, pranayama and sound.
//
// Three techniques carry the look:
//   1. Fisheye dolly zoom  - the lens pass and updateCamera()
//   2. Endless parallax    - the tiled, periodic world in world.js and buildTile()
//   3. Particles and sky   - motes, sparks, breath, and the marched cloud decks
//
// renderFrame(i, n) draws frame i of an n-frame loop. Nothing depends on wall
// clock time, so the result is identical on every run.

import * as THREE from "three";
import * as S from "./shaders.js";
import { Figure, POSES, blend, ease } from "./figures.js";
import {
  L,
  TAU,
  KZ,
  STATIONS,
  TERRACES,
  terraceLine,
  height,
  pathX,
  pathY,
  rng,
  smooth,
  mix,
  wrap,
  threadCentre,
} from "./world.js";

const params = new URLSearchParams(location.search);
const W = Number(params.get("w") ?? 1920);
const H = Number(params.get("h") ?? 1080);
const QUALITY = Number(params.get("q") ?? 1); // grass density multiplier
const SS = Number(params.get("ss") ?? 1.25); // supersampling of the scene buffer

const LOOP_SECONDS = 20;
// Where in the loop the film opens: the yoga clearing coming into view, which is also the poster.
const START = 0.035;
// Portrait renders use a wider lens so the practices stay in frame.
const FOV_SCALE = W < H ? 1.45 : 1;
const SPEED = L / LOOP_SECONDS;
const TILES_FULL = 3; // tiles that carry figures and grass
const TILES_ALL = 5; // tiles that carry ground, walls and trees

const canvas = document.getElementById("c");
canvas.width = W;
canvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.autoClear = true;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(80, W / H, 0.15, 6000);

/* ----------------------------------------------------------------- shared */

const sunDir = new THREE.Vector3(-0.46, 0.15, -0.88).normalize();
const shadowDir = new THREE.Vector2(-sunDir.x, -sunDir.z).normalize();
const NCAST = 24;
const casters = Array.from({ length: NCAST }, () => new THREE.Vector4(0, 0, 0, 0));
let casterCount = 0;
const addCaster = (x, z, h, r) => {
  if (casterCount < NCAST) casters[casterCount++].set(x, z, h, r);
};

const shared = {
  uSunDir: { value: sunDir },
  uSunCol: { value: new THREE.Vector3(1.0, 0.56, 0.28).multiplyScalar(3.0) },
  uPhase: { value: 0 },
  uFog: { value: 0.003 },
  uCasters: { value: casters },
  uShadowDir: { value: shadowDir },
  uShadowLen: { value: Math.hypot(sunDir.x, sunDir.z) / sunDir.y },
  uStations: { value: STATIONS.map((st) => new THREE.Vector3(st.x, st.z, st.r)) },
  uHead: { value: new THREE.Vector3() },
  uSound: { value: new THREE.Vector3() },
};

const lin = (hex) => new THREE.Color(hex);
const litCache = new Map();
/** Shared lit material. Options: spec, emit, vcol, side. */
function lit(hex, opts = {}) {
  const key = `${hex}|${opts.spec ?? 0}|${opts.vcol ? 1 : 0}|${opts.side ?? 0}|${opts.emit ?? 0}`;
  if (litCache.has(key)) return litCache.get(key);
  const c = lin(hex);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uColor: { value: new THREE.Vector3(c.r, c.g, c.b) },
      uSpec: { value: opts.spec ?? 0 },
      uEmit: { value: new THREE.Vector3(c.r, c.g, c.b).multiplyScalar(opts.emit ?? 0) },
    },
    defines: opts.vcol ? { VCOL: 1 } : {},
    vertexShader: S.LIT_VERT,
    fragmentShader: S.LIT_FRAG,
    side: opts.side ?? THREE.FrontSide,
  });
  litCache.set(key, material);
  return material;
}

function glow(fragmentShader, hex, strength = 1) {
  const c = lin(hex);
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Vector3(c.r, c.g, c.b).multiplyScalar(strength) }, uAlpha: { value: 1 } },
    vertexShader: S.GLOW_VERT,
    fragmentShader,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/* -------------------------------------------------------------- landscape */

function groundGeometry() {
  const cols = [];
  for (let d = 0; d < 150; d += 0.5 + d * 0.07) cols.push(d);
  const offsets = [...cols.filter((d) => d > 0 && d < 64).map((d) => -d).reverse(), ...cols];
  const rows = 97;
  const pos = new Float32Array(offsets.length * rows * 3);
  const nor = new Float32Array(offsets.length * rows * 3);
  const idx = [];
  const n = new THREE.Vector3();
  for (let r = 0; r < rows; r++) {
    const z = -r;
    for (let c = 0; c < offsets.length; c++) {
      const x = pathX(z) + offsets[c];
      const i = (r * offsets.length + c) * 3;
      pos[i] = x;
      pos[i + 1] = height(x, z);
      pos[i + 2] = z;
      const e = 0.35;
      n.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize();
      nor[i] = n.x;
      nor[i + 1] = n.y;
      nor[i + 2] = n.z;
      if (r < rows - 1 && c < offsets.length - 1) {
        const a = r * offsets.length + c;
        const b = a + offsets.length;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

const nearStation = (x, z, pad) =>
  STATIONS.some((st) => Math.hypot(x - st.x, wrap(z - st.z)) < st.r + pad);

function grassGeometry() {
  const rand = rng(11);
  const target = Math.round(230000 * QUALITY);
  const offset = new Float32Array(target * 3);
  const prm = new Float32Array(target * 4);
  let n = 0;
  let guard = 0;
  while (n < target && guard++ < target * 12) {
    const z = -rand() * L;
    // Bias samples toward the path, where the camera is.
    const side = rand() < 0.5 ? -1 : 1;
    const a = 0.55 + Math.pow(rand(), 1.9) * (side < 0 ? 28 : 56);
    const x = pathX(z) + side * a;
    const jitter = rand();
    if (a < 0.6 + jitter * 0.55) continue;
    if (nearStation(x, z, -0.15 + jitter * 0.5)) continue;
    const far = smooth(5, 40, a);
    offset[n * 3] = x;
    offset[n * 3 + 1] = height(x, z) - 0.02;
    offset[n * 3 + 2] = z;
    prm[n * 4] = (0.26 + 0.36 * rand() * rand() + 0.12 * rand()) * (1 + far * 0.9);
    prm[n * 4 + 1] = rand() * TAU;
    prm[n * 4 + 2] = (rand() - 0.5) * 0.5;
    prm[n * 4 + 3] = rand();
    n++;
  }
  const g = new THREE.InstancedBufferGeometry();
  // One blade: three stacked segments tapering to a point.
  g.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.42, 0.4, 0, 0.42, 0.4, 0, -0.27, 0.75, 0, 0.27, 0.75, 0, 0, 1, 0]),
      3,
    ),
  );
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  g.setAttribute("offset", new THREE.InstancedBufferAttribute(offset.subarray(0, n * 3), 3));
  g.setAttribute("params", new THREE.InstancedBufferAttribute(prm.subarray(0, n * 4), 4));
  g.instanceCount = n;
  return g;
}

function flowerGeometry() {
  const rand = rng(23);
  const count = 5200;
  const offset = new Float32Array(count * 3);
  const tint = new Float32Array(count * 4);
  // Maltese spring: red poppies, crown daisies, and white chamomile.
  const kinds = [
    [lin(0xc8442c), 0.05],
    [lin(0xe6b93a), 0.04],
    [lin(0xeee6d6), 0.032],
    [lin(0xb776a4), 0.03],
  ];
  let n = 0;
  while (n < count) {
    const z = -rand() * L;
    const side = rand() < 0.5 ? -1 : 1;
    const a = 0.9 + Math.pow(rand(), 1.6) * (side < 0 ? 26 : 50);
    const x = pathX(z) + side * a;
    if (nearStation(x, z, 0.1)) continue;
    // Flowers grow in drifts rather than evenly.
    const drift = Math.sin(x * 0.35 + z * KZ * 3) * Math.sin(x * 0.11 - z * KZ * 5 + 1.7);
    if (drift < rand() * 1.2 - 0.6) continue;
    const kind = kinds[Math.floor(Math.pow(rand(), 1.4) * kinds.length)];
    const far = smooth(5, 40, a);
    offset[n * 3] = x;
    offset[n * 3 + 1] = height(x, z) + (0.3 + rand() * 0.3) * (1 + far * 0.8);
    offset[n * 3 + 2] = z;
    const v = 0.8 + rand() * 0.4;
    tint[n * 4] = kind[0].r * v;
    tint[n * 4 + 1] = kind[0].g * v;
    tint[n * 4 + 2] = kind[0].b * v;
    tint[n * 4 + 3] = kind[1] * (0.8 + rand() * 0.5);
    n++;
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("offset", new THREE.InstancedBufferAttribute(offset, 3));
  g.setAttribute("tint", new THREE.InstancedBufferAttribute(tint, 4));
  g.instanceCount = count;
  return g;
}

/** Merge simple geometries, painting each with a flat colour attribute. */
function mergeColoured(parts) {
  let count = 0;
  for (const [g] of parts) count += g.index ? g.index.count : g.attributes.position.count;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  let o = 0;
  for (const [src, colour, shadeBelow] of parts) {
    const g = src.index ? src.toNonIndexed() : src;
    g.computeVertexNormals();
    if (src.userData.smooth) {
      g.attributes.normal.copy(src.index ? src.toNonIndexed().attributes.normal : src.attributes.normal);
    }
    const p = g.attributes.position;
    const nn = g.attributes.normal;
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    for (let i = 0; i < p.count; i++, o++) {
      pos.set([p.getX(i), p.getY(i), p.getZ(i)], o * 3);
      nor.set([nn.getX(i), nn.getY(i), nn.getZ(i)], o * 3);
      const k = shadeBelow ? 0.55 + 0.45 * ((p.getY(i) - min.y) / (max.y - min.y || 1)) : 1;
      col.set([colour.r * k, colour.g * k, colour.b * k], o * 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("acol", new THREE.BufferAttribute(col, 3));
  return g;
}

function oliveGeometry(seed) {
  const rand = rng(seed);
  const parts = [];
  const bark = lin(0x4a3a2c);
  const trunk = new THREE.CylinderGeometry(0.13, 0.26, 1.7, 7).translate(0, 0.85, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setX(i, tp.getX(i) + Math.sin(tp.getY(i) * 2.1) * 0.14);
  parts.push([trunk, bark, false]);
  for (let i = 0; i < 7; i++) {
    const r = 0.75 + rand() * 0.7;
    const blob = new THREE.IcosahedronGeometry(r, 1);
    blob.scale(1, 0.72, 1);
    blob.translate((rand() - 0.5) * 2.4, 2.0 + rand() * 1.2, (rand() - 0.5) * 2.4);
    const leaf = lin(0x7c8f6a).lerp(lin(0x4f6a45), rand() * 0.8);
    parts.push([blob, leaf, true]);
  }
  return mergeColoured(parts);
}

function cypressGeometry() {
  const cone = new THREE.ConeGeometry(0.62, 6.2, 9, 5).translate(0, 3.6, 0);
  const p = cone.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const bulge = 1 + 0.35 * Math.sin(Math.min(1, (y - 0.5) / 6.2) * Math.PI);
    p.setX(i, p.getX(i) * bulge);
    p.setZ(i, p.getZ(i) * bulge);
  }
  const trunk = new THREE.CylinderGeometry(0.09, 0.12, 0.7, 6).translate(0, 0.35, 0);
  return mergeColoured([
    [cone, lin(0x23402c), true],
    [trunk, lin(0x3a2c20), false],
  ]);
}

function wallGeometry() {
  // Dry-stone rubble walls holding each terrace, as they do across Malta.
  const rand = rng(41);
  const parts = [];
  for (const w of TERRACES) {
    let z = 0;
    while (z > -L) {
      const len = 0.55 + rand() * 0.6;
      const zc = z - len / 2;
      const x = pathX(zc) + terraceLine(w, zc) + 0.2;
      const base = height(x - 0.8, zc);
      const top = height(x + 0.9, zc) + 0.12 + rand() * 0.3;
      const courses = Math.max(2, Math.round((top - base + 0.4) / 0.3));
      const rise = (top - base + 0.4) / courses;
      for (let course = 0; course < courses; course++) {
        const stone = new THREE.BoxGeometry(0.7 + rand() * 0.3, rise * 1.05, len * (0.9 + rand() * 0.14));
        stone.translate(x + (rand() - 0.5) * 0.14, base - 0.4 + rise * (course + 0.5), zc + (course % 2 ? len * 0.5 : 0) + (rand() - 0.5) * 0.1);
        const tone = lin(0xa8997c).lerp(lin(0x5f5443), Math.pow(rand(), 1.5));
        parts.push([stone, tone, false]);
      }
      z -= len;
    }
  }
  return mergeColoured(parts);
}

/* --------------------------------------------------------------- practices */

const SKIN = [0xc98f6b, 0x8f5d40, 0xe2b594, 0x6d4631, 0xb57a55];
const HAIR = [0x1c1512, 0x3a2416, 0x15110f, 0xb8b2a8, 0x5b3a22];
const CLOTH = {
  terracotta: 0xb9603f,
  ivory: 0xf1e7d4,
  sage: 0x8fa285,
  olive: 0x3f5c49,
  sand: 0xd8c09a,
  ochre: 0xd9982f,
  plum: 0x7a4458,
  indigo: 0x35476b,
};

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitSphere = new THREE.SphereGeometry(1, 16, 12);
const quad = new THREE.PlaneGeometry(1, 1);

function add(group, geo, material, pos, scale, rot) {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(...pos);
  if (scale) mesh.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]));
  if (rot) mesh.rotation.set(...rot);
  group.add(mesh);
  return mesh;
}

const mat = (group, x, z, yaw, hex) => add(group, unitBox, lit(hex), [x, 0.015, z], [0.66, 0.03, 1.86], [0, yaw, 0]);
const cushion = (group, x, z, hex, y = 0) => add(group, unitSphere, lit(hex), [x, y + 0.07, z], [0.34, 0.09, 0.34]);

function figure(group, look, x, z, yaw, y = 0) {
  const f = new Figure(lit, look);
  f.position.set(x, y, z);
  f.rotation.y = yaw;
  group.add(f);
  return f;
}

function bowlGeometry() {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push(new THREE.Vector2(0.35 + 0.65 * Math.sin(t * Math.PI * 0.5), t * 0.62));
  }
  for (let i = 10; i >= 0; i--) {
    const t = i / 10;
    pts.push(new THREE.Vector2((0.35 + 0.65 * Math.sin(t * Math.PI * 0.5)) * 0.93, 0.04 + t * 0.58));
  }
  return new THREE.LatheGeometry(pts, 28);
}
const bowlGeo = bowlGeometry();

function pointCloud(count, vertexShader, uniforms) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute("look", new THREE.BufferAttribute(new Float32Array(count * 4), 4));
  const m = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: H * 0.9 }, ...uniforms },
    vertexShader,
    fragmentShader: S.POINTS_FRAG,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  return pts;
}

/**
 * Each builder fills a group in station-local space (z toward the oncoming
 * camera) and returns update(phase). `cast` registers a long shadow.
 */
const BUILDERS = {
  // Three people in a slow flow: warrior to reverse warrior, tree, and salute.
  yoga(g, cast) {
    mat(g, -1.75, 0.5, Math.PI / 2, CLOTH.terracotta);
    mat(g, 0.15, -0.75, 0, CLOTH.sage);
    mat(g, 1.75, 0.55, 0, CLOTH.indigo);
    const a = figure(g, { skin: SKIN[1], top: CLOTH.ivory, bottom: CLOTH.olive, hair: HAIR[0] }, -1.85, 0.5, 0);
    const b = figure(g, { skin: SKIN[0], top: CLOTH.terracotta, bottom: CLOTH.sand, hair: HAIR[1] }, 0.15, -0.75, 0.15);
    const c = figure(g, { skin: SKIN[2], top: CLOTH.ochre, bottom: CLOTH.ivory, hair: HAIR[4], sleeves: true }, 1.75, 0.55, -0.2);
    cast(-1.85, 0.5, 1.5, 0.42);
    cast(0.15, -0.75, 1.8, 0.26);
    cast(1.75, 0.55, 1.8, 0.26);
    return (phase) => {
      const breath = Math.sin(TAU * phase * 4);
      a.setPose(blend(POSES.warrior, POSES.reverseWarrior, ease(0.5 - 0.5 * Math.cos(TAU * (phase * 4 + 0.1)))), breath);
      b.setPose(blend(POSES.treePrayer, POSES.treeReach, ease(0.5 - 0.5 * Math.cos(TAU * (phase * 4 + 0.35)))), breath);
      c.setPose(blend(POSES.mountain, POSES.salute, ease(0.5 - 0.5 * Math.cos(TAU * (phase * 4 + 0.6)))), breath);
    };
  },

  // Two people sitting above the sea. A halo that breathes, petals turning.
  meditation(g, cast) {
    const rock = add(g, new THREE.IcosahedronGeometry(1, 1), lit(0xb9a37f), [-0.5, 0.12, -0.2], [1.05, 0.32, 0.95]);
    rock.rotation.y = 0.6;
    cushion(g, -0.5, -0.2, CLOTH.plum, 0.4);
    cushion(g, 1.25, 0.6, CLOTH.sage);
    const a = figure(g, { skin: SKIN[3], top: CLOTH.ivory, bottom: CLOTH.ivory, hair: HAIR[2], sleeves: true }, -0.5, -0.2, 0.1, 0.42);
    const b = figure(g, { skin: SKIN[2], top: CLOTH.sage, bottom: CLOTH.sand, hair: HAIR[3] }, 1.25, 0.6, -0.25, 0.02);
    cast(-0.5, -0.2, 1.3, 0.5);
    cast(1.25, 0.6, 0.9, 0.42);
    // Cairn.
    [0.2, 0.15, 0.11, 0.075, 0.05].reduce((y, r, i) => {
      add(g, unitSphere, lit(i % 2 ? 0xa8936f : 0xcbb894), [-1.9 + (i % 2) * 0.02, y + r * 0.6, 0.9], [r, r * 0.6, r * 0.9]);
      return y + r * 1.15;
    }, 0);
    const halo = add(g, quad, glow(S.HALO_FRAG, 0xffd9a0, 1.0), [-0.5, 1.2, -0.45], 3.2);
    const rand = rng(5);
    const petals = Array.from({ length: 22 }, () => ({
      r: 0.9 + rand() * 0.9,
      y: 0.5 + rand() * 1.4,
      a: rand() * TAU,
      turns: 1 + Math.floor(rand() * 2),
      mesh: add(g, quad, lit(rand() < 0.5 ? 0xf2d9c8 : 0xe9a58f, { side: THREE.DoubleSide }), [0, 0, 0], [0.07, 0.045, 1]),
    }));
    return (phase, cam) => {
      const breath = Math.sin(TAU * phase * 4 + 1);
      a.setPose(POSES.dhyana, breath);
      b.setPose(POSES.seated, -breath);
      halo.material.uniforms.uAlpha.value = 0.3 + 0.12 * breath;
      halo.quaternion.copy(g.quaternion).invert().multiply(cam.quaternion);
      for (const p of petals) {
        const ang = p.a + TAU * phase * p.turns;
        p.mesh.position.set(-0.5 + Math.cos(ang) * p.r, p.y + 0.15 * Math.sin(ang * 2 + p.a), -0.2 + Math.sin(ang) * p.r);
        p.mesh.rotation.set(ang * 3, ang, p.a);
      }
    };
  },

  // Alternate-nostril breathing. The breath is drawn as two rising spirals,
  // ida and pingala, and a shell that fills and empties.
  pranayama(g, cast) {
    cushion(g, -0.75, 0.2, CLOTH.ochre);
    cushion(g, 1.0, -0.4, CLOTH.terracotta);
    mat(g, -0.75, 0.35, 0, CLOTH.sand);
    mat(g, 1.0, -0.25, 0, CLOTH.olive);
    const a = figure(g, { skin: SKIN[4], top: CLOTH.indigo, bottom: CLOTH.ivory, hair: HAIR[0] }, -0.75, 0.2, 0.2, 0.02);
    const b = figure(g, { skin: SKIN[0], top: CLOTH.ivory, bottom: CLOTH.terracotta, hair: HAIR[1], sleeves: true }, 1.0, -0.4, -0.15, 0.02);
    cast(-0.75, 0.2, 0.9, 0.42);
    cast(1.0, -0.4, 0.9, 0.42);
    const N = 420;
    const pts = pointCloud(N, S.POINTS_VERT, {});
    g.add(pts);
    const rand = rng(9);
    const seeds = Array.from({ length: N }, () => [rand(), rand(), rand()]);
    const pos = pts.geometry.attributes.position;
    const look = pts.geometry.attributes.look;
    const centres = [
      [-0.75, 0.2],
      [1.0, -0.4],
    ];
    return (phase) => {
      const breath = Math.sin(TAU * phase * 4);
      a.setPose(POSES.nadi, breath);
      b.setPose(POSES.seated, breath);
      for (let i = 0; i < N; i++) {
        const [r0, r1, r2] = seeds[i];
        const who = i % 2;
        const [cx, cz] = centres[who];
        if (i < N * 0.6) {
          // Spirals climbing the spine, one warm, one cool.
          const strand = (i >> 1) % 2;
          const f = (r0 + phase * 6) % 1;
          const ang = f * TAU * 2.5 * (strand ? 1 : -1) + strand * Math.PI;
          const rad = 0.42 * Math.sin(f * Math.PI) * (1 + 0.25 * breath) + 0.05;
          pos.setXYZ(i, cx + Math.cos(ang) * rad, 0.15 + f * 1.55, cz + Math.sin(ang) * rad);
          const fade = Math.sin(f * Math.PI) * (0.6 + 0.4 * r1);
          const c = strand ? [1.0, 0.72, 0.36] : [0.62, 0.82, 1.0];
          look.setXYZW(i, c[0] * fade * 2.4, c[1] * fade * 2.4, c[2] * fade * 2.4, 0.05 + r2 * 0.04);
        } else {
          // A shell of motes that swells on the in-breath.
          const th = r0 * TAU;
          const ph = Math.acos(2 * r1 - 1);
          const rad = 0.85 + 0.42 * breath + 0.1 * r2;
          pos.setXYZ(i, cx + Math.sin(ph) * Math.cos(th) * rad, 0.75 + Math.cos(ph) * rad * 0.8, cz + Math.sin(ph) * Math.sin(th) * rad);
          const fade = 0.6 + 0.45 * breath;
          look.setXYZW(i, fade, fade * 0.86, fade * 0.62, 0.04);
        }
      }
      pos.needsUpdate = true;
      look.needsUpdate = true;
    };
  },

  // Singing bowls, a gong, and someone lying back to receive them. Rings of
  // sound leave the bowls and move out through the meadow.
  sound(g, cast) {
    const brass = lit(0xc99a3e, { spec: 1.6, side: THREE.DoubleSide, emit: 0.12 });
    const wood = lit(0x5a3c26);
    add(g, unitBox, lit(CLOTH.plum), [0, 0.012, 0.85], [1.7, 0.024, 0.95]);
    [
      [-0.62, 0.7, 0.15],
      [-0.3, 0.98, 0.2],
      [0.06, 1.06, 0.24],
      [0.42, 0.95, 0.18],
      [0.68, 0.66, 0.13],
    ].forEach(([x, z, r]) => add(g, bowlGeo, brass, [x, 0.03, z], r));
    cushion(g, 0, 0.15, CLOTH.ochre);
    const player = figure(g, { skin: SKIN[1], top: CLOTH.ivory, bottom: CLOTH.ivory, hair: HAIR[3], sleeves: true }, 0, 0.15, 0, 0.02);
    const mallet = add(g, new THREE.CylinderGeometry(0.014, 0.02, 0.24, 6), wood, [0, 0, 0]);
    cast(0, 0.15, 0.9, 0.45);

    // Gong on its frame, set a little behind.
    const frame = new THREE.Group();
    frame.position.set(-1.9, 0, -0.9);
    frame.rotation.y = 0.5;
    g.add(frame);
    add(frame, unitBox, wood, [-0.78, 0.95, 0], [0.07, 1.9, 0.07]);
    add(frame, unitBox, wood, [0.78, 0.95, 0], [0.07, 1.9, 0.07]);
    add(frame, unitBox, wood, [0, 1.9, 0], [1.75, 0.08, 0.08]);
    add(frame, unitBox, wood, [-0.78, 0.03, 0], [0.09, 0.06, 0.7]);
    add(frame, unitBox, wood, [0.78, 0.03, 0], [0.09, 0.06, 0.7]);
    const gong = new THREE.Group();
    gong.position.set(0, 1.86, 0);
    frame.add(gong);
    add(gong, new THREE.CylinderGeometry(0.62, 0.62, 0.025, 40), brass, [0, -0.82, 0], null, [Math.PI / 2, 0, 0]);
    add(gong, new THREE.TorusGeometry(0.61, 0.028, 8, 40), lit(0x8a6524, { spec: 0.8 }), [0, -0.82, 0]);
    add(gong, unitSphere, lit(0xe0b352, { spec: 2.2 }), [0, -0.82, 0.01], [0.17, 0.17, 0.04]);
    const gongGlow = add(gong, quad, glow(S.HALO_FRAG, 0xffc978, 1), [0, -0.82, 0.06], 2.6);
    const striker = figure(g, { skin: SKIN[2], top: CLOTH.terracotta, bottom: CLOTH.olive, hair: HAIR[0] }, -1.15, -0.05, -1.9);
    cast(-1.9, -0.9, 1.9, 0.6);
    cast(-1.15, -0.05, 1.8, 0.26);

    // Someone resting on a mat beside the bowls.
    mat(g, 1.75, 0.2, 0, CLOTH.sage);
    const resting = figure(g, { skin: SKIN[0], top: CLOTH.sand, bottom: CLOTH.indigo, hair: HAIR[1] }, 1.75, 0.0, 0, 0.03);

    const ringGeo = new THREE.RingGeometry(0.96, 1, 96, 1);
    {
      // Give the ring a v coordinate across its width.
      const uv = ringGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, 0, i < 97 ? 0 : 1);
    }
    const rings = Array.from({ length: 3 }, () => add(g, ringGeo, glow(S.RING_FRAG, 0xffd596, 3.0), [0, 0.55, 0.9], 1, [-Math.PI / 2, 0, 0]));

    return (phase) => {
      const breath = Math.sin(TAU * phase * 4 + 2);
      // The mallet circles the rim of the middle bowl.
      const ang = TAU * phase * 8;
      const hx = 0.06 + Math.cos(ang) * 0.24;
      const hz = 1.06 - 0.5 + Math.sin(ang) * 0.1;
      const p = { ...POSES.bowlPlayer };
      p.handR = [hx - 0.06, 0.42, hz + 0.02];
      p.handL = [0.3, 0.3, 0.42];
      player.setPose(p, breath);
      mallet.position.set(hx - 0.02, 0.36, hz + 0.19);
      mallet.rotation.set(0.9, 0, 0.2);

      // Four strikes of the gong per loop, each ringing on.
      const beat = (phase * 4 + 0.5) % 1;
      const swing = Math.pow(Math.max(0, Math.cos(TAU * (beat - 0.0))), 6);
      const ringing = Math.exp(-beat * 3.2);
      const sp = { ...POSES.gongPlayer };
      sp.handR = [-0.2 + 0.1 * swing, 1.1 - 0.1 * swing, 0.28 + 0.27 * swing];
      striker.setPose(sp, breath);
      gong.rotation.x = 0.06 * ringing * Math.sin(TAU * beat * 5);
      gongGlow.material.uniforms.uAlpha.value = 0.1 + 0.55 * ringing;
      resting.setPose(POSES.resting, breath);

      rings.forEach((ring, i) => {
        const f = (phase * 4 + i / 3) % 1;
        const r = 0.35 + 7 * f;
        ring.scale.set(r, r, 1);
        ring.material.uniforms.uAlpha.value = Math.pow(1 - f, 1.6) * smooth(0, 0.06, f) * 0.9;
      });
    };
  },
};

/* -------------------------------------------------------------------- tiles */

const groundGeo = groundGeometry();
const grassGeo = grassGeometry();
const flowerGeo = flowerGeometry();
const wallGeo = wallGeometry();
const oliveGeos = [oliveGeometry(1), oliveGeometry(2), oliveGeometry(3)];
const cypressGeo = cypressGeometry();

const groundMat = new THREE.ShaderMaterial({ uniforms: { ...shared }, vertexShader: S.GROUND_VERT, fragmentShader: S.GROUND_FRAG });
const grassUniforms = (keep) => ({ ...shared, uWidth: { value: 0.034 }, uKeep: { value: keep } });
const grassMats = [1, 1, 0.42].map(
  (keep) =>
    new THREE.ShaderMaterial({
      uniforms: grassUniforms(keep),
      vertexShader: S.GRASS_VERT,
      fragmentShader: S.GRASS_FRAG,
      side: THREE.DoubleSide,
    }),
);
const flowerMat = new THREE.ShaderMaterial({ uniforms: { ...shared }, vertexShader: S.FLOWER_VERT, fragmentShader: S.FLOWER_FRAG });
const treeMat = lit(0xffffff, { vcol: true });

// Tree placement is the same in every tile.
const trees = (() => {
  const rand = rng(77);
  const olives = [[], [], []];
  const cypress = [];
  const m = new THREE.Matrix4();
  const place = (list, x, z, s) => {
    m.compose(new THREE.Vector3(x, height(x, z) - 0.1, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * TAU), new THREE.Vector3(s, s * (0.85 + rand() * 0.3), s));
    list.push(m.clone());
  };
  let tries = 0;
  while (olives.flat().length < 46 && tries++ < 2000) {
    const z = -rand() * L;
    const right = rand() < 0.82;
    const a = right ? 11 + rand() * 110 : 12 + rand() * 13;
    const x = pathX(z) + (right ? a : -a);
    if (nearStation(x, z, 5)) continue;
    place(olives[Math.floor(rand() * 3)], x, z, 0.9 + rand() * 0.7);
    if (a < 22) addCaster(x, z, 3.2, 1.5);
  }
  for (const st of STATIONS) {
    if (st.side < 0) continue;
    for (let i = 0; i < 3; i++) {
      const x = st.x + 4.6 + i * 1.5 + rand();
      const z = st.z - 2.5 + i * 2.6 + rand();
      place(cypress, x, z, 0.8 + rand() * 0.5);
    }
  }
  return { olives, cypress };
})();

function instanced(geo, material, matrices) {
  const mesh = new THREE.InstancedMesh(geo, material, matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.frustumCulled = false;
  return mesh;
}

const tiles = [];
const stationUpdaters = [];
for (let j = 0; j < TILES_ALL; j++) {
  const tile = new THREE.Group();
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.frustumCulled = false;
  tile.add(ground);
  tile.add(new THREE.Mesh(wallGeo, treeMat));
  trees.olives.forEach((list, i) => tile.add(instanced(oliveGeos[i], treeMat, list)));
  tile.add(instanced(cypressGeo, treeMat, trees.cypress));
  if (j < TILES_FULL) {
    const grass = new THREE.Mesh(grassGeo, grassMats[j]);
    grass.frustumCulled = false;
    tile.add(grass);
    const flowers = new THREE.Mesh(flowerGeo, flowerMat);
    flowers.frustumCulled = false;
    tile.add(flowers);
    for (const st of STATIONS) {
      const g = new THREE.Group();
      g.position.set(st.x, st.y, st.z);
      const yaw = -st.side * 0.5;
      g.rotation.y = yaw;
      g.updateMatrix();
      const cast = (x, z, h, r) => {
        if (j > 0) return;
        const c = Math.cos(yaw);
        const s = Math.sin(yaw);
        addCaster(st.x + x * c + z * s, st.z - x * s + z * c, h, r);
      };
      stationUpdaters.push({ group: g, update: BUILDERS[st.key](g, cast) });
      tile.add(g);
    }
  }
  scene.add(tile);
  tiles.push(tile);
}

/* ---------------------------------------------------------- sky, sea, far */

const sky = new THREE.Mesh(
  new THREE.SphereGeometry(10, 48, 24),
  new THREE.ShaderMaterial({ uniforms: { ...shared }, vertexShader: S.SKY_VERT, fragmentShader: S.SKY_FRAG, side: THREE.BackSide, depthWrite: false }),
);
sky.frustumCulled = false;
sky.renderOrder = -10;
scene.add(sky);

const SEA_LEVEL = -13.5;
const sea = new THREE.Mesh(
  new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({ uniforms: { ...shared }, vertexShader: S.SEA_VERT, fragmentShader: S.SEA_FRAG }),
);
sea.position.y = SEA_LEVEL;
sea.frustumCulled = false;
scene.add(sea);

/**
 * A painted backdrop: a strip around the camera whose top edge is a skyline.
 * theta 0 is straight ahead, positive to the right. Elevations are in degrees.
 */
function skyline(radius, profile, hex, haze) {
  const steps = 2880;
  const pos = new Float32Array((steps + 1) * 2 * 3);
  const uv = new Float32Array((steps + 1) * 2 * 2);
  const idx = [];
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * TAU - Math.PI;
    const deg = (theta * 180) / Math.PI;
    const x = Math.sin(theta) * radius;
    const z = -Math.cos(theta) * radius;
    const top = radius * Math.tan((profile(deg) * Math.PI) / 180);
    pos.set([x, SEA_LEVEL - 4, z, x, top, z], i * 6);
    uv.set([0, 0, 0, 1], i * 4);
    if (i < steps) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const c = lin(hex);
  const mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uColor: { value: new THREE.Vector3(c.r, c.g, c.b) }, uHaze: { value: haze } },
      vertexShader: S.FAR_VERT,
      fragmentShader: S.FAR_FRAG,
      side: THREE.DoubleSide,
    }),
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}

const hills = (deg, seed) =>
  0.5 + 0.5 * Math.sin(deg * 0.071 + seed) * Math.sin(deg * 0.19 + seed * 2.1) + 0.25 * Math.sin(deg * 0.53 + seed * 3.3) + 0.08 * Math.sin(deg * 2.9 + seed);

// Far range: low over the sea, rising inland to the right.
skyline(2600, (deg) => {
  const inland = smooth(-10, 60, deg) * (1 - smooth(150, 180, deg));
  return -0.2 + 0.9 * hills(deg, 1.3) + inland * (2.2 + 2.2 * hills(deg, 4.1));
}, 0x6f7ea6, 0.72);

// The citadel across the bay: bastions, a great dome, bell towers, in the
// manner of Mdina and Valletta. It sits where the path is heading.
{
  const rand = rng(303);
  const blocks = Array.from({ length: 140 }, () => rand());
  skyline(1500, (deg) => {
    const c = -6; // centre bearing
    const a = deg - c;
    const land = smooth(-34, -16, a) * (1 - smooth(22, 40, a));
    let h = -0.5 + land * (1.9 + 0.5 * hills(deg, 7.7));
    const town = smooth(-17, -13, a) * (1 - smooth(13, 17, a));
    if (town > 0) {
      const cell = Math.floor((a + 20) / 0.42);
      const stepped = 0.55 + 1.5 * blocks[cell % 140] * (0.4 + 0.6 * Math.exp(-(a * a) / 90));
      // Sloped bastion walls at the foot, houses stacked above.
      h += town * stepped;
      const dome = (centre, w, base, rise) => {
        const t = (a - centre) / w;
        if (Math.abs(t) < 1) h = Math.max(h, base + rise * Math.sqrt(1 - t * t));
        if (Math.abs(t) < 1.15) h = Math.max(h, base);
        if (Math.abs(t) < 0.09) h = Math.max(h, base + rise * 1.42);
      };
      const tower = (centre, w, top) => {
        const t = Math.abs(a - centre) / w;
        if (t < 1) h = Math.max(h, top);
        if (t < 0.45) h = Math.max(h, top + 0.42 * (1 - t / 0.45));
      };
      dome(0.6, 2.1, 4.3, 2.3);
      tower(-2.6, 0.36, 5.5);
      tower(3.8, 0.36, 5.5);
      dome(-8.2, 1.0, 3.3, 1.1);
      tower(8.9, 0.3, 4.3);
      tower(-11.6, 0.42, 3.6);
    }
    return h;
  }, 0x4d5c8a, 0.5);
}

// Near headlands to the right, behind the terraces.
skyline(900, (deg) => {
  const inland = smooth(18, 70, deg) * (1 - smooth(150, 178, deg));
  return -1 + inland * (3.5 + 3.0 * hills(deg, 9.2));
}, 0x3d4f52, 0.42);

/* ------------------------------------------------------ thread and motes */

const THREAD_SEGMENTS = 220;
const THREAD_LENGTH = 6.5;
const threadGoldMat = glow(S.THREAD_FRAG, 0xffb84a, 2.6);
const threadPaleMat = glow(S.THREAD_FRAG, 0xffe9c4, 2.0);
const strands = [threadGoldMat, threadPaleMat].map((material) => {
  const g = new THREE.BufferGeometry();
  const count = (THREAD_SEGMENTS + 1) * 2;
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  g.setAttribute("fade", new THREE.BufferAttribute(new Float32Array(count), 1));
  const idx = [];
  for (let i = 0; i < THREAD_SEGMENTS; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  scene.add(mesh);
  return mesh;
});
const headGlow = new THREE.Mesh(quad, glow(S.HALO_FRAG, 0xffd08a, 2.4));
headGlow.renderOrder = 6;
scene.add(headGlow);

const centre = new THREE.Vector3();
const ahead = new THREE.Vector3();
const tangent = new THREE.Vector3();
const sideV = new THREE.Vector3();
const upV = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/** Position of one of the two strands that twist round each other. */
function strandPoint(u, strand, out) {
  threadCentre(u, centre);
  threadCentre(u + 0.3, ahead);
  tangent.copy(ahead).sub(centre).normalize();
  sideV.crossVectors(tangent, UP).normalize();
  upV.crossVectors(sideV, tangent);
  const ang = KZ * 16 * u + strand * Math.PI;
  const rad = 0.17;
  return out.copy(centre).addScaledVector(sideV, Math.cos(ang) * rad).addScaledVector(upV, Math.sin(ang) * rad);
}

const SPARKS = 900;
const sparks = pointCloud(SPARKS, S.POINTS_VERT, {});
sparks.renderOrder = 6;
scene.add(sparks);
const sparkSeeds = (() => {
  const rand = rng(61);
  return Array.from({ length: SPARKS }, (_, i) => ({
    u: ((i + rand()) / SPARKS) * L,
    dir: new THREE.Vector3(rand() - 0.5, rand() - 0.2, rand() - 0.5).normalize(),
    v: 0.25 + rand() * 0.7,
    size: 0.03 + rand() * 0.05,
    strand: i % 2,
  }));
})();

const MOTE_BOX = new THREE.Vector3(36, 9, 24);
const motes = pointCloud(1400, S.MOTES_VERT, { uPhase: shared.uPhase, uBox: { value: MOTE_BOX } });
{
  const rand = rng(88);
  const pos = motes.geometry.attributes.position;
  const look = motes.geometry.attributes.look;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(i, rand() * MOTE_BOX.x, rand() * MOTE_BOX.y, rand() * MOTE_BOX.z);
    look.setXYZW(i, rand() < 0.7 ? 1 : 0, Math.floor(rand() * 3), rand() < 0.5 ? 0 : 1, 0.012 + rand() * 0.02);
  }
}
scene.add(motes);

/* ------------------------------------------------------------------ camera */

const FOV_NARROW = 58;
const FOV_WIDE = 90;
const LEAD = 7; // metres between camera and the head of the thread at mid zoom

const camPos = new THREE.Vector3();
const camTarget = new THREE.Vector3();
const headPos = new THREE.Vector3();
const lookM = new THREE.Matrix4();
const rollQ = new THREE.Quaternion();
const tanHalf = (deg) => Math.tan((deg * Math.PI) / 360);

/**
 * Dolly zoom. The lens widens as each practice goes by and tightens between
 * them, while the camera closes and opens the gap to the thread so that the
 * thread stays the same size and the world stretches around it.
 */
function updateCamera(phase) {
  const uHead = phase * L + LEAD + 2;
  // Widest as a practice passes the camera, four times a loop.
  const passing = 0.5 + 0.5 * Math.cos(TAU * (phase * 4 - 0.47));
  const zoom = ease(passing);
  const baseFov = mix(FOV_NARROW, FOV_WIDE, zoom);
  const fov = (Math.atan(tanHalf(baseFov) * FOV_SCALE) * 360) / Math.PI;
  const gap = (LEAD * tanHalf((FOV_NARROW + FOV_WIDE) / 2)) / tanHalf(baseFov);
  const u = uHead - gap;
  const z = -u;
  const x = pathX(z) + 0.45 * Math.sin(TAU * phase * 2 + 0.6);
  camPos.set(x, height(x, z) + 1.12 + 0.1 * Math.sin(TAU * phase * 4 + 1.0) - 0.22 * zoom, z);

  threadCentre(uHead, headPos);
  const za = -(u + 16);
  camTarget.set(pathX(za), pathY(za) + 2.0, za).lerp(headPos, 0.5);
  camTarget.y += 1.1;

  camera.position.copy(camPos);
  lookM.lookAt(camPos, camTarget, UP);
  camera.quaternion.setFromRotationMatrix(lookM);
  // Bank into the bends.
  const bend = (pathX(z - 3) - pathX(z + 3)) / 6;
  rollQ.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -bend * 0.22 + 0.025 * Math.sin(TAU * phase * 3));
  camera.quaternion.multiply(rollQ);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  return { u, uHead, zoom, gap };
}

function updateThread(uHead, gap) {
  // The tail stops short of the lens, however close the camera comes.
  const length = Math.min(THREAD_LENGTH, gap - 2.4);
  const toCam = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const across = new THREE.Vector3();
  strands.forEach((mesh, strand) => {
    const pos = mesh.geometry.attributes.position;
    const uv = mesh.geometry.attributes.uv;
    const fade = mesh.geometry.attributes.fade;
    for (let i = 0; i <= THREAD_SEGMENTS; i++) {
      const f = i / THREAD_SEGMENTS; // 0 at the head
      const u = uHead - f * length;
      strandPoint(u, strand, a);
      strandPoint(u + 0.12, strand, b);
      toCam.copy(camera.position).sub(a);
      across.crossVectors(b.sub(a), toCam).normalize();
      const width = (0.01 + 0.055 * Math.pow(Math.sin(Math.PI * Math.pow(1 - f, 1.6)), 0.7)) * (1 + toCam.length() * 0.035);
      pos.setXYZ(i * 2, a.x + across.x * width, a.y + across.y * width, a.z + across.z * width);
      pos.setXYZ(i * 2 + 1, a.x - across.x * width, a.y - across.y * width, a.z - across.z * width);
      uv.setXY(i * 2, f, 0);
      uv.setXY(i * 2 + 1, f, 1);
      const alpha = Math.pow(1 - f, 2.2) * smooth(0, 0.03, f);
      fade.setX(i * 2, alpha);
      fade.setX(i * 2 + 1, alpha);
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;
    fade.needsUpdate = true;
  });

  threadCentre(uHead, headPos);
  headGlow.position.copy(headPos);
  headGlow.quaternion.copy(camera.quaternion);
  headGlow.scale.setScalar(1.3);
  headGlow.material.uniforms.uAlpha.value = 0.7;
  shared.uHead.value.copy(headPos);

  // Sparks shed along the way, hanging in the air for a few seconds.
  const pos = sparks.geometry.attributes.position;
  const look = sparks.geometry.attributes.look;
  const life = 3.2;
  const p = new THREE.Vector3();
  for (let i = 0; i < SPARKS; i++) {
    const s = sparkSeeds[i];
    const age = ((((uHead - s.u) % L) + L) % L) / SPEED;
    if (age > life) {
      look.setXYZW(i, 0, 0, 0, 0);
      continue;
    }
    // Nearest copy of this spark behind the head.
    const u = uHead - age * SPEED;
    strandPoint(u, s.strand, p);
    p.addScaledVector(s.dir, s.v * Math.sqrt(age) * 0.9);
    p.y -= 0.05 * age * age;
    pos.setXYZ(i, p.x, p.y, p.z);
    const k = Math.pow(1 - age / life, 1.5) * 1.6;
    look.setXYZW(i, 1.0 * k, 0.74 * k, 0.4 * k, s.size);
  }
  pos.needsUpdate = true;
  look.needsUpdate = true;
}

/* -------------------------------------------------------------------- post */

const floatType = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float") ? THREE.HalfFloatType : THREE.UnsignedByteType;
const sceneRT = new THREE.WebGLRenderTarget(Math.round(W * SS), Math.round(H * SS), {
  type: floatType,
  samples: 4,
  minFilter: THREE.LinearFilter,
  magFilter: THREE.LinearFilter,
});
const smallRT = (div) =>
  new THREE.WebGLRenderTarget(Math.round(W / div), Math.round(H / div), { type: floatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const bloomA = [smallRT(4), smallRT(4)];
const bloomB = [smallRT(12), smallRT(12)];

const postScene = new THREE.Scene();
const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
postQuad.frustumCulled = false;
postScene.add(postQuad);
const postMat = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: S.POST_VERT, fragmentShader, depthTest: false, depthWrite: false });
const brightMat = postMat(S.BRIGHT_FRAG, { tMap: { value: null } });
const blurMat = postMat(S.BLUR_FRAG, { tMap: { value: null }, uStep: { value: new THREE.Vector2() } });
const lensMat = postMat(S.LENS_FRAG, {
  tMap: { value: sceneRT.texture },
  tBloomA: { value: bloomA[0].texture },
  tBloomB: { value: bloomB[0].texture },
  uBarrel: { value: 0.3 },
  uAspect: { value: W / H },
  uSpeed: { value: 0.05 },
});

function pass(material, target) {
  postQuad.material = material;
  renderer.setRenderTarget(target);
  renderer.render(postScene, postCamera);
}

function blur(source, pair, passes) {
  let input = source;
  for (let i = 0; i < passes; i++) {
    blurMat.uniforms.tMap.value = input;
    blurMat.uniforms.uStep.value.set(1 / pair[1].width, 0);
    pass(blurMat, pair[1]);
    blurMat.uniforms.tMap.value = pair[1].texture;
    blurMat.uniforms.uStep.value.set(0, 1 / pair[0].height);
    pass(blurMat, pair[0]);
    input = pair[0].texture;
  }
}

/* ------------------------------------------------------------------- frame */

function renderFrame(index, total) {
  const phase = ((((index % total) + total) % total) / total + START) % 1;
  shared.uPhase.value = phase;

  const { u, uHead, zoom, gap } = updateCamera(phase);
  const baseTile = Math.floor(u / L);
  tiles.forEach((tile, j) => {
    tile.position.z = -(baseTile + j) * L;
    tile.updateMatrixWorld(true);
  });
  const soundStation = STATIONS[3];
  shared.uSound.value.set(soundStation.x, 0, soundStation.z);

  for (const st of stationUpdaters) st.update(phase, camera);
  updateThread(uHead, gap);

  renderer.setRenderTarget(sceneRT);
  renderer.render(scene, camera);

  brightMat.uniforms.tMap.value = sceneRT.texture;
  pass(brightMat, bloomA[0]);
  blur(bloomA[0].texture, bloomA, 2);
  blur(bloomA[0].texture, bloomB, 2);

  // More barrel and more edge smear as the lens widens.
  lensMat.uniforms.uBarrel.value = mix(0.2, 0.62, zoom);
  lensMat.uniforms.uSpeed.value = mix(0.012, 0.045, zoom);
  pass(lensMat, null);
  renderer.getContext().finish();
}

window.renderFrame = renderFrame;
window.LOOP_SECONDS = LOOP_SECONDS;
window.ready = true;

if (params.has("f")) renderFrame(Number(params.get("f")), Number(params.get("n") ?? 600));
if (params.has("play")) {
  const start = performance.now();
  const tick = () => {
    renderFrame(Math.floor(((performance.now() - start) / 1000) * 30), LOOP_SECONDS * 30);
    requestAnimationFrame(tick);
  };
  tick();
}
