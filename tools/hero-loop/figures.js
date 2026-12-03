// Stylised human figures built from tapered limbs and posed with two-bone IK.
// A pose names where the hands and feet are; the elbows and knees are solved,
// so limbs keep their length while one posture flows into the next.

import * as THREE from "three";

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const UP = new THREE.Vector3(0, 1, 0);

const LEN = { upperArm: 0.29, foreArm: 0.265, thigh: 0.45, shin: 0.44, spine: 0.3 };

const limbGeo = (rTop, rBottom) => new THREE.CylinderGeometry(rTop, rBottom, 1, 10, 1, true).translate(0, 0.5, 0);
const GEO = {
  sphere: new THREE.SphereGeometry(1, 16, 12),
  upperArm: limbGeo(0.036, 0.046),
  foreArm: limbGeo(0.028, 0.036),
  thigh: limbGeo(0.062, 0.082),
  shin: limbGeo(0.042, 0.062),
  neck: limbGeo(0.04, 0.046),
  waist: limbGeo(0.125, 0.118),
  foot: limbGeo(0.034, 0.042),
};

const DEFAULT = {
  pelvis: [0, 0.93, 0],
  spine: [0, 1, 0],
  head: [0, 1, 0],
  face: [0, 0, 1],
  twist: 0,
  handL: [0.25, 0.74, 0.03],
  handR: [-0.25, 0.74, 0.03],
  elbowL: [0.3, 0, -1],
  elbowR: [-0.3, 0, -1],
  footL: [0.1, 0.045, 0],
  footR: [-0.1, 0.045, 0],
  kneeL: [0, 0, 1],
  kneeR: [0, 0, 1],
  toeL: [0.12, 0, 1],
  toeR: [-0.12, 0, 1],
};
const KEYS = Object.keys(DEFAULT).filter((k) => k !== "twist");

export const pose = (overrides = {}) => ({ ...DEFAULT, ...overrides });

/** Blend two poses. Positions and directions interpolate, IK does the rest. */
export function blend(a, b, t) {
  const out = { twist: a.twist + (b.twist - a.twist) * t };
  for (const k of KEYS) out[k] = [0, 1, 2].map((i) => a[k][i] + (b[k][i] - a[k][i]) * t);
  return out;
}

export const ease = (t) => t * t * (3 - 2 * t);

const seated = {
  pelvis: [0, 0.2, 0],
  footL: [-0.13, 0.07, 0.33],
  footR: [0.13, 0.07, 0.3],
  toeL: [-1, 0, 0.2],
  toeR: [1, 0, 0.2],
  kneeL: [1, 0.05, 0.55],
  kneeR: [-1, 0.05, 0.55],
  handL: [0.33, 0.27, 0.33],
  handR: [-0.33, 0.27, 0.33],
  elbowL: [0.5, -0.3, -0.8],
  elbowR: [-0.5, -0.3, -0.8],
};

export const POSES = {
  mountain: pose(),
  salute: pose({
    spine: [0, 0.985, -0.17],
    head: [0, 0.94, -0.34],
    handL: [0.07, 1.9, -0.1],
    handR: [-0.07, 1.9, -0.1],
    elbowL: [1, 0, -0.2],
    elbowR: [-1, 0, -0.2],
  }),
  treePrayer: pose({
    pelvis: [0.03, 0.93, 0],
    footL: [-0.035, 0.5, 0.03],
    toeL: [-0.2, -1, 0.1],
    kneeL: [1, -0.25, 0.2],
    footR: [-0.07, 0.045, 0],
    handL: [0.02, 1.27, 0.14],
    handR: [-0.02, 1.27, 0.14],
    elbowL: [1, -0.7, -0.1],
    elbowR: [-1, -0.7, -0.1],
  }),
  treeReach: pose({
    pelvis: [0.03, 0.93, 0],
    footL: [-0.035, 0.5, 0.03],
    toeL: [-0.2, -1, 0.1],
    kneeL: [1, -0.25, 0.2],
    footR: [-0.07, 0.045, 0],
    handL: [0.03, 1.92, 0],
    handR: [-0.03, 1.92, 0],
    elbowL: [1, 0, -0.1],
    elbowR: [-1, 0, -0.1],
  }),
  warrior: pose({
    pelvis: [0.1, 0.6, 0],
    footL: [0.76, 0.045, 0],
    toeL: [1, 0, 0],
    kneeL: [0.5, 1, 0.12],
    footR: [-0.66, 0.045, 0],
    toeR: [-0.2, 0, 1],
    kneeR: [-0.2, 1, 0.3],
    handL: [0.86, 1.06, 0],
    handR: [-0.66, 1.06, 0],
    elbowL: [0, -1, -0.2],
    elbowR: [0, -1, -0.2],
    face: [1, 0, 0.25],
  }),
  reverseWarrior: pose({
    pelvis: [0.1, 0.6, 0],
    footL: [0.76, 0.045, 0],
    toeL: [1, 0, 0],
    kneeL: [0.5, 1, 0.12],
    footR: [-0.66, 0.045, 0],
    toeR: [-0.2, 0, 1],
    kneeR: [-0.2, 1, 0.3],
    spine: [-0.32, 0.95, 0],
    head: [-0.3, 0.95, 0.05],
    handL: [-0.2, 1.62, 0],
    handR: [-0.5, 0.42, -0.04],
    elbowL: [1, 0.2, -0.2],
    elbowR: [-1, 0.2, -0.4],
    face: [0.5, 0.6, 0.4],
  }),
  seated: pose(seated),
  dhyana: pose({
    ...seated,
    handL: [0.025, 0.27, 0.2],
    handR: [-0.025, 0.27, 0.2],
    elbowL: [1, -0.4, -0.3],
    elbowR: [-1, -0.4, -0.3],
  }),
  // Nadi shodhana, alternate-nostril breathing: one hand raised to the nose.
  nadi: pose({
    ...seated,
    handR: [-0.02, 0.83, 0.115],
    elbowR: [-0.7, -1, 0.25],
  }),
  bowlPlayer: pose({
    ...seated,
    spine: [0, 0.97, 0.24],
    head: [0, 0.93, 0.36],
    face: [0, -0.35, 1],
    handR: [-0.12, 0.4, 0.42],
    elbowR: [-1, -0.2, -0.3],
  }),
  gongPlayer: pose({
    footL: [0.14, 0.045, 0.08],
    footR: [-0.14, 0.045, -0.06],
    handL: [0.24, 0.8, 0.06],
    handR: [-0.2, 1.12, 0.34],
    elbowR: [-1, -0.6, -0.2],
  }),
  // Savasana: lying back, receiving the sound.
  resting: pose({
    pelvis: [0, 0.11, 0],
    spine: [0, 0.04, -1],
    head: [0, 0.02, -1],
    face: [0, 1, 0],
    footL: [0.15, 0.06, 0.86],
    footR: [-0.15, 0.06, 0.86],
    toeL: [0.35, 1, 0.1],
    toeR: [-0.35, 1, 0.1],
    kneeL: [0, 1, 0],
    kneeR: [0, 1, 0],
    handL: [0.4, 0.045, 0.02],
    handR: [-0.4, 0.045, 0.02],
    elbowL: [1, 0.2, 0],
    elbowR: [-1, 0.2, 0],
  }),
};

/** Two-bone IK. Returns the middle joint, and clamps the target to reach. */
function solve(root, target, l1, l2, pole) {
  const d = target.clone().sub(root);
  let dist = d.length();
  const max = (l1 + l2) * 0.999;
  if (dist > max) {
    d.multiplyScalar(max / dist);
    dist = max;
    target.copy(root).add(d);
  }
  const dir = d.normalize();
  const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const p = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (p.lengthSq() < 1e-6) p.set(0, 0, 1);
  p.normalize();
  return root.clone().addScaledVector(dir, along).addScaledVector(p, out);
}

const tmp = new THREE.Vector3();
const m4 = new THREE.Matrix4();

function stretch(mesh, a, b) {
  tmp.copy(b).sub(a);
  const len = tmp.length();
  mesh.position.copy(a);
  mesh.quaternion.setFromUnitVectors(UP, tmp.divideScalar(len || 1));
  mesh.scale.set(1, len, 1);
}

export class Figure extends THREE.Group {
  /**
   * @param material  (hex, opts) => material
   * @param look      { skin, top, bottom, hair, sleeves }
   */
  constructor(material, look) {
    super();
    const skin = material(look.skin);
    const top = material(look.top);
    const bottom = material(look.bottom);
    const hair = material(look.hair);
    const arm = look.sleeves ? top : skin;
    const part = (geo, mat) => {
      const mesh = new THREE.Mesh(geo, mat);
      this.add(mesh);
      return mesh;
    };
    const ball = (mat, r) => {
      const mesh = part(GEO.sphere, mat);
      mesh.scale.setScalar(r);
      return mesh;
    };

    this.hips = part(GEO.sphere, bottom);
    this.waist = part(GEO.waist, top);
    this.ribs = part(GEO.sphere, top);
    this.neck = part(GEO.neck, skin);
    this.headGroup = new THREE.Group();
    this.add(this.headGroup);
    const skull = new THREE.Mesh(GEO.sphere, skin);
    skull.scale.set(0.093, 0.114, 0.103);
    const cap = new THREE.Mesh(GEO.sphere, hair);
    cap.scale.set(0.098, 0.112, 0.106);
    cap.position.set(0, 0.018, -0.026);
    const bun = new THREE.Mesh(GEO.sphere, hair);
    bun.scale.setScalar(0.048);
    bun.position.set(0, 0.075, -0.105);
    this.headGroup.add(skull, cap, bun);

    this.limbs = {};
    for (const side of ["L", "R"]) {
      this.limbs[side] = {
        shoulder: ball(arm, 0.05),
        upperArm: part(GEO.upperArm, arm),
        elbow: ball(arm, 0.037),
        foreArm: part(GEO.foreArm, skin),
        hand: ball(skin, 0.042),
        hip: ball(bottom, 0.084),
        thigh: part(GEO.thigh, bottom),
        knee: ball(bottom, 0.063),
        shin: part(GEO.shin, bottom),
        ankle: ball(skin, 0.043),
        foot: part(GEO.foot, skin),
        toe: ball(skin, 0.034),
      };
    }
    this.joints = {};
  }

  setPose(p, breath = 0) {
    const pelvis = V(p.pelvis);
    const spine = V(p.spine).normalize();
    const headDir = V(p.head).normalize();
    const across = new THREE.Vector3(Math.cos(p.twist), 0, -Math.sin(p.twist));
    across.addScaledVector(spine, -across.dot(spine)).normalize();
    const front = new THREE.Vector3().crossVectors(across, spine).normalize();

    const chest = pelvis.clone().addScaledVector(spine, LEN.spine);
    const neck = chest.clone().addScaledVector(spine, 0.21);
    const head = neck.clone().addScaledVector(headDir, 0.125);

    this.hips.position.copy(pelvis);
    this.hips.scale.set(0.158, 0.115, 0.118);
    stretch(this.waist, pelvis, chest);
    this.waist.scale.z = 0.8;

    const swell = 1 + 0.07 * breath;
    m4.makeBasis(across, spine, front);
    this.ribs.position.copy(chest).addScaledVector(spine, 0.02);
    this.ribs.quaternion.setFromRotationMatrix(m4);
    this.ribs.scale.set(0.168 * swell, 0.2, 0.112 * swell);

    stretch(this.neck, chest.clone().addScaledVector(spine, 0.16), head);

    const face = V(p.face);
    face.addScaledVector(headDir, -face.dot(headDir)).normalize();
    m4.makeBasis(new THREE.Vector3().crossVectors(headDir, face), headDir, face);
    this.headGroup.position.copy(head);
    this.headGroup.quaternion.setFromRotationMatrix(m4);

    for (const [side, sign] of [
      ["L", 1],
      ["R", -1],
    ]) {
      const l = this.limbs[side];
      const shoulder = chest
        .clone()
        .addScaledVector(spine, 0.15 + 0.012 * breath)
        .addScaledVector(across, sign * 0.185);
      const hand = V(p[`hand${side}`]);
      const elbow = solve(shoulder, hand, LEN.upperArm, LEN.foreArm, V(p[`elbow${side}`]));
      l.shoulder.position.copy(shoulder);
      stretch(l.upperArm, shoulder, elbow);
      l.elbow.position.copy(elbow);
      stretch(l.foreArm, elbow, hand);
      l.hand.position.copy(hand);

      const hip = pelvis.clone().addScaledVector(across, sign * 0.095);
      hip.y -= 0.02;
      const ankle = V(p[`foot${side}`]);
      const knee = solve(hip, ankle, LEN.thigh, LEN.shin, V(p[`knee${side}`]));
      l.hip.position.copy(hip);
      stretch(l.thigh, hip, knee);
      l.knee.position.copy(knee);
      stretch(l.shin, knee, ankle);
      l.ankle.position.copy(ankle);
      const toe = ankle.clone().addScaledVector(V(p[`toe${side}`]).normalize(), 0.17);
      stretch(l.foot, ankle, toe);
      l.toe.position.copy(toe);
      this.joints[`hand${side}`] = hand;
    }
    this.joints.head = head;
    this.joints.chest = chest;
  }
}
