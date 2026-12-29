import { MathUtils, Matrix4, Quaternion, Vector3 } from "three";

export type TryOnLandmark = { x: number; y: number; z?: number };

// Video coordinates are mirrored once by the shared camera/overlay container.
// Express all three axes in video pixels before computing any distances.
export function valuttonPose(
  face: TryOnLandmark[], width: number, height: number, fitWidthRatio = 1.53,
) {
  if (!(width > 0 && height > 0 && fitWidthRatio > 0 && Number.isFinite(fitWidthRatio))) return null;
  for (const i of [33, 263, 234, 454, 168, 10, 152]) {
    const p = face[i];
    if (!p || !Number.isFinite(p.x + p.y + (p.z ?? 0))) return null;
  }
  const point = (i: number) => new Vector3(
    face[i].x * width, -face[i].y * height, -(face[i].z ?? 0) * width,
  );
  const eyes = point(263).sub(point(33));
  const cheeks = point(454).sub(point(234));
  const eyeSpan = eyes.length(), cheekSpan = cheeks.length();
  if (eyeSpan < 1 || cheekSpan < 1) return null;

  // One physical size estimate. The eye separation is reliable even if the
  // far cheek becomes uncertain on turns. Reject implausible cheek widths.
  const measured = Math.max(1.32 * eyeSpan, Math.min(1.74 * eyeSpan, cheekSpan));
  const frameWidth = (0.42 * eyeSpan + 0.58 * measured / 1.53) * fitWidthRatio;
  const right = eyes.normalize().lerp(cheeks.normalize(), 0.38).normalize();
  const forward = right.clone().cross(point(10).sub(point(152))).normalize();
  if (forward.z < 0.12) return null;
  const up = forward.clone().cross(right).normalize();
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right, up, forward));
  const seat = point(168);
  // 127 / 356 sit on the temple contour. 162 / 389 are directly above.
  // Work relative to the bridge in head space, including pitch and roll.
  // The top of the ear itself lies behind the last visible face landmark.
  const inverse = rotation.clone().invert();
  function support(index: number, upper: number, sign: number) {
    const fallback = new Vector3(sign * .49, -.036, -.64);
    if (!face[index] || !face[upper]) return fallback;
    const local = (i: number) => point(i).sub(seat).applyQuaternion(inverse).divideScalar(frameWidth);
    const temple = local(index), brow = local(upper);
    if (!(sign * temple.x > .33 && sign * temple.x < .67 && temple.z < -.2 &&
        Number.isFinite(temple.y + temple.z + brow.y))) return fallback;
    return new Vector3(
      sign * MathUtils.clamp(sign * temple.x - .005, .457, .525),
      MathUtils.clamp(MathUtils.lerp(temple.y, brow.y, .38), -.085, .012),
      MathUtils.clamp(temple.z - .115, -.73, -.55),
    );
  }
  return {
    x: seat.x, y: -seat.y, z: seat.z, width: frameWidth, rotation,
    supports: [support(127, 162, -1), support(356, 389, 1)],
  };
}
