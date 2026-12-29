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
  // Reject a bad contour on partial tracking. The temple pair has a
  // longer baseline and is less affected by squinting than the eye pair.
  if (face[127] && face[356]) {
    const pair = point(356).sub(point(127));
    const ratio = pair.length() / cheekSpan;
    if (ratio > .86 && ratio < 1.13 && pair.normalize().dot(right) > .985) {
      right.lerp(pair, .24).normalize();
    }
  }
  const forward = right.clone().cross(point(10).sub(point(152))).normalize();
  if (forward.z < 0.12) return null;
  const up = forward.clone().cross(right).normalize();
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right, up, forward));
  const seat = point(168);
  // The upper nasal ridge should lie on one sagittal plane. Only reject
  // transverse noise, never average the lower nose into anchor height/depth.
  if (face[6] && face[197]) {
    const a = point(6).sub(seat), b = point(197).sub(seat);
    const drift = (a.dot(right) + b.dot(right)) / 2;
    if (a.length() < frameWidth * .115 && b.length() < frameWidth * .19 &&
        Math.abs(drift) < frameWidth * .019 && a.dot(up) < -.02 * frameWidth &&
        b.dot(up) < a.dot(up)) {
      seat.addScaledVector(right, .32 * drift);
    }
  }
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
      sign * MathUtils.clamp(sign * temple.x + .006, .45, .546),
      MathUtils.clamp(MathUtils.lerp(temple.y, brow.y, .47), -.076, .012),
      MathUtils.clamp(temple.z - .135, -.74, -.56),
    );
  }
  return {
    x: seat.x, y: -seat.y, z: seat.z, width: frameWidth, rotation,
    eyeSpan, cheekSpan, heightSpan: point(10).distanceTo(point(152)),
    yaw: Math.atan2(forward.x, forward.z), pitch: Math.asin(MathUtils.clamp(forward.y, -1, 1)),
    supports: [support(127, 162, -1), support(356, 389, 1)],
  };
}

type Pose = NonNullable<ReturnType<typeof valuttonPose>>;

// A short-lived profile per tracked face. Learn proportions near frontal
// only. Absolute pixel distances must keep following camera distance.
export function createFitProfile() {
  let samples = 0;
  let eyeRatio = 0, cheekRatio = 0, heightRatio = 0;
  const reference = [new Vector3(), new Vector3()];
  const { clamp, lerp, smoothstep } = MathUtils;
  return (pose: Pose, dt: number, reset: boolean) => {
    if (reset) samples = 0;
    const turn = smoothstep(Math.abs(pose.yaw), .14, .57);
    const neutral = Math.abs(pose.yaw) < .24 && Math.abs(pose.pitch) < .29;
    const {width, eyeSpan, cheekSpan, heightSpan} = pose;
    if (neutral && heightSpan > width * .6 && heightSpan < width * 1.65) {
      const blend = samples < 12 ? 1 / (samples + 1) : 1 - Math.exp(-dt / 1500);
      eyeRatio = lerp(eyeRatio, eyeSpan / width, blend);
      cheekRatio = lerp(cheekRatio, cheekSpan / width, blend);
      heightRatio = lerp(heightRatio, heightSpan / width, blend);
      pose.supports.forEach((support, i) => reference[i].lerp(support, blend));
      samples++;
    }
    if (!samples) return;
    // A missing far cheek, eye foreshortening or a moving jaw should
    // not change frame size alone. Use the median of three estimates.
    const a = eyeSpan / eyeRatio, b = cheekSpan / cheekRatio, c = heightSpan / heightRatio;
    const median = a + b + c - Math.max(a,b,c) - Math.min(a,b,c);
    const confidence = Math.min(1, samples / 6);
    pose.width = lerp(width, clamp(median, width * .94, width * 1.06), confidence * (.32 + .56 * turn));
    pose.supports.forEach((support, i) => {
      const far = (i ? 1 : -1) * pose.yaw > 0;
      support.multiplyScalar(width / pose.width).lerp(reference[i],
        confidence * lerp(.58, far ? .96 : .36, turn));
    });
  };
}
