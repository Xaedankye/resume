// Procedural folded-fox geometry (DESIGN-DIRECTION-v2 sections 4.1 and 4.2). Pure and unit-testable.
// The face count in the Fig. 1 caption is read from `triangles`, never typed.
//
// Art pass against src/components/brand/Fox.tsx: the brand mark has tall narrow ears, a flat brow
// with a small notch between the ears, wide cheek ruffs that flare to a point at the sides, and a
// face that narrows to a small dark nose. The spike head had none of the tufts and no eyes, so it
// read as a cat mask. This version keeps the ears tall, flares the cheek tufts, adds the eyes and
// a nose pad, and colours the muzzle and cheeks cream against a rust brow.

export interface FoxGeometry {
  /** xyz per vertex, flat */
  position: Float32Array;
  /** xyz per vertex, flat (flat-shaded: one normal per face corner) */
  normal: Float32Array;
  /** linear rgb per vertex, flat */
  color: Float32Array;
  /** number of triangles (the face count in the Fig. 1 caption) */
  triangles: number;
}

type Vec3 = readonly [number, number, number];

/** Linear 0-1 colours. These live inside the object only: it is a picture, not chrome. */
export const FOX_COLORS = {
  rust: [0.79, 0.33, 0.12],
  deep: [0.55, 0.22, 0.08],
  cream: [0.95, 0.91, 0.84],
  ink: [0.14, 0.11, 0.1],
} as const satisfies Record<string, Vec3>;

const { rust: RUST, deep: DEEP, cream: CREAM, ink: INK } = FOX_COLORS;

// Left half of the head, front view, y up, z toward the viewer. The right half is the mirror image.
// Vertices on the axis (x = 0) are shared by both halves.
const LEFT = {
  earTip: [-0.8, 1.36, 0.0],
  earOut: [-1.02, 0.42, 0.05],
  earIn: [-0.38, 0.64, 0.12],
  earMid: [-0.7, 0.78, 0.18],
  top: [0.0, 0.56, 0.32],
  brow: [-0.74, 0.24, 0.26],
  eyeOut: [-0.6, 0.1, 0.44],
  eyeIn: [-0.2, 0.0, 0.58],
  eyeLow: [-0.44, -0.12, 0.52],
  bridge: [0.0, 0.2, 0.64],
  tuft: [-1.12, -0.2, 0.04],
  cheek: [-0.86, -0.52, 0.16],
  muzzle: [-0.24, -0.58, 0.58],
  jaw: [-0.45, -0.82, 0.45],
  noseTop: [0.0, -0.6, 0.7],
  noseSide: [-0.17, -0.78, 0.62],
  noseTip: [0.0, -0.96, 0.66],
} as const satisfies Record<string, Vec3>;

type Name = keyof typeof LEFT;
type Facet = readonly [Name, Name, Name, Vec3];

// Front faces of the left half (the mirror is generated). Colour carries the paper-fold read:
// rust brow and bridge, deep rust in the shadowed folds, cream cheeks and muzzle, ink eye, nose, ear.
const FRONT: readonly Facet[] = [
  // ear: back edge deep, inner face ink, base rust
  ['earTip', 'earOut', 'earMid', DEEP],
  ['earTip', 'earMid', 'earIn', INK],
  ['earMid', 'earOut', 'earIn', RUST],
  // brow and forehead
  ['top', 'earIn', 'bridge', RUST],
  ['earIn', 'eyeIn', 'bridge', RUST],
  ['earIn', 'eyeOut', 'eyeIn', DEEP],
  ['earIn', 'brow', 'eyeOut', RUST],
  ['earIn', 'earOut', 'brow', DEEP],
  // eye
  ['eyeOut', 'eyeIn', 'eyeLow', INK],
  // side of the face and cheek tuft
  ['earOut', 'tuft', 'brow', DEEP],
  ['brow', 'tuft', 'eyeOut', RUST],
  ['eyeOut', 'tuft', 'eyeLow', CREAM],
  ['eyeLow', 'tuft', 'cheek', CREAM],
  ['eyeLow', 'cheek', 'muzzle', CREAM],
  // nose bridge
  ['eyeIn', 'eyeLow', 'muzzle', RUST],
  ['eyeIn', 'muzzle', 'noseTop', RUST],
  ['bridge', 'eyeIn', 'noseTop', RUST],
  // jaw, muzzle and nose pad
  ['cheek', 'jaw', 'muzzle', CREAM],
  ['muzzle', 'jaw', 'noseTip', CREAM],
  ['muzzle', 'noseTop', 'noseSide', CREAM],
  ['muzzle', 'noseSide', 'noseTip', CREAM],
  ['noseTop', 'noseTip', 'noseSide', INK],
];

// Outline of the left half from the nose tip up to the top notch; the right half walks it back.
const OUTLINE_LEFT: readonly Name[] = ['noseTip', 'jaw', 'cheek', 'tuft', 'earOut', 'earTip', 'earIn', 'top'];

const BACK_Z = -0.24;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: Vec3): Vec3 => {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};
const mirror = (v: Vec3): Vec3 => [-v[0] || 0, v[1], v[2]];

interface Triangle {
  corners: [Vec3, Vec3, Vec3];
  normal: Vec3;
  color: Vec3;
}

/** Winds the corners so the geometric normal points toward `outward`, and records it. */
function triangle(a: Vec3, b: Vec3, c: Vec3, color: Vec3, outward: Vec3): Triangle {
  let normal = cross(sub(b, a), sub(c, a));
  if (dot(normal, outward) < 0) {
    [b, c] = [c, b];
    normal = cross(sub(b, a), sub(c, a));
  }
  return { corners: [a, b, c], normal: unit(normal), color };
}

export function buildFox(): FoxGeometry {
  const triangles: Triangle[] = [];
  const front: Vec3 = [0, 0, 1];

  for (const [a, b, c, color] of FRONT) {
    triangles.push(triangle(LEFT[a], LEFT[b], LEFT[c], color, front));
    triangles.push(triangle(mirror(LEFT[a]), mirror(LEFT[b]), mirror(LEFT[c]), color, front));
  }

  // Outline: the left half nose-to-top, then the right half back down, so it closes on itself.
  const ring: Vec3[] = [
    ...OUTLINE_LEFT.map(name => LEFT[name]),
    ...OUTLINE_LEFT.slice(1, -1).reverse().map(name => mirror(LEFT[name])),
  ];
  // The ring has to run counter-clockwise (y up) for the outward-edge rule below.
  let area = 0;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    area += p[0] * q[1] - q[0] * p[1];
  });
  if (area < 0) ring.reverse();

  const back: Vec3 = [0, 0.05, BACK_Z];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const a2: Vec3 = [a[0], a[1], BACK_Z];
    const b2: Vec3 = [b[0], b[1], BACK_Z];
    // For a counter-clockwise ring, the outward normal of the edge a->b is (dy, -dx).
    const outward: Vec3 = [b[1] - a[1], -(b[0] - a[0]), 0];
    triangles.push(triangle(back, a2, b2, DEEP, [0, 0, -1]));
    triangles.push(triangle(a, b, b2, DEEP, outward));
    triangles.push(triangle(a, b2, a2, DEEP, outward));
  });

  const position = new Float32Array(triangles.length * 9);
  const normal = new Float32Array(triangles.length * 9);
  const color = new Float32Array(triangles.length * 9);
  triangles.forEach((t, i) => {
    t.corners.forEach((corner, k) => {
      const offset = i * 9 + k * 3;
      position.set(corner, offset);
      normal.set(t.normal, offset);
      color.set(t.color, offset);
    });
  });
  return { position, normal, color, triangles: triangles.length };
}
