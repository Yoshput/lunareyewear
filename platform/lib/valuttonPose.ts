import { Matrix4, Quaternion, Vector3 } from "three";

type Landmark = { x: number; y: number; z: number };

// MediaPipe depth uses image-width units, positive away from the viewer.
// Construct an orthonormal head basis before projecting into the mirrored camera.
export function valuttonPose(face: Landmark[], width: number, height: number) {
  if (![33,263,234,454,168,10,152].every(i => face[i])) return null;
  const point = (i: number) => new Vector3(face[i].x*width, -face[i].y*height, -face[i].z*width);
  const eyes = point(263).sub(point(33));
  const cheeks = point(454).sub(point(234));
  const span = eyes.length();
  if (span < 1 || cheeks.length() < 1) return null;
  const frameWidth = .65 * cheeks.length() + .35 * span * 1.53;
  const right = eyes.normalize().lerp(cheeks.normalize(), .4).normalize();
  const forward = right.clone().cross(point(10).sub(point(152))).normalize();
  if (forward.z < .2) return null;
  const up = forward.clone().cross(right).normalize();
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right,up,forward));
  const center = point(33).lerp(point(263), .5);
  const bridge = point(168);
  // Seat on the nose in local head coordinates so the offset rotates with roll.
  center.addScaledVector(right, bridge.sub(center).dot(right) * .75);
  center.addScaledVector(up, -.038 * frameWidth);
  center.addScaledVector(forward, .045 * frameWidth);
  return { x: center.x, y: -center.y, width: frameWidth, rotation };
}
