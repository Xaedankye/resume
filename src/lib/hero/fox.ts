// Procedural folded-fox geometry (DESIGN-DIRECTION-v2 sections 4.1 and 4.2). Pure and unit-testable.
// Implemented by the hero story; the face count in the Fig. 1 caption is read from `triangles`.

export interface FoxGeometry {
  /** xyz per vertex, flat */
  position: Float32Array;
  /** xyz per vertex, flat (flat-shaded: one normal per face corner) */
  normal: Float32Array;
  /** linear rgb per vertex, flat */
  color: Float32Array;
  /** number of triangles (the "64 faces" in the caption) */
  triangles: number;
}

export function buildFox(): FoxGeometry {
  throw new Error('not implemented: buildFox');
}
