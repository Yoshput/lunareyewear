import * as THREE from "three";
export { valuttonPose as tryOnFacePose } from "./valuttonPose";

type Offset = { x: number; y: number; z: number };

/** Local origin is the bridge seat. Legacy files are centred on the entire
 * depth, so estimate their seat from the actual rim at the nasal midline. */
export function mountFrame(raw: THREE.Group, pivot?: Offset, rotation?: Offset) {
  const info = raw.userData;
  const metric = info.forge_version >= 10 && info.frame_width_m > 0 && Number.isFinite(info.anchor_bridge_z);
  const box = new THREE.Box3().setFromObject(raw, true);
  const center = box.getCenter(new THREE.Vector3());
  const width = metric ? info.frame_width_m : Math.max(box.max.x - box.min.x, 0.001);
  const seat = new THREE.Vector3(0, 0, info.anchor_bridge_z ?? 0);
  if (!metric) {
    const rim = raw.getObjectByName("Edge") ?? raw.getObjectByName("Frame");
    const nasal = new THREE.Box3();
    if (rim instanceof THREE.Mesh) {
      const positions = rim.geometry.getAttribute("position");
      const p = new THREE.Vector3();
      for (let i = 0; i < positions.count; i++) {
        p.fromBufferAttribute(positions, i).applyMatrix4(rim.matrixWorld);
        // Exclude the upper crossbar of a double bridge.
        if (Math.abs(p.x - center.x) < 0.027 * width && p.y < center.y + 0.143 * width) {
          nasal.expandByPoint(p);
        }
      }
    }
    seat.set(center.x, nasal.isEmpty() ? center.y + 0.065 * width : (nasal.max.y + nasal.min.y) / 2,
      nasal.isEmpty() ? box.max.z - 0.028 * width : nasal.min.z);
  }
  const depth = (box.max.z - seat.z) / width;
  // Allow the back of the bridge to rest at the nasion. Limit additional
  // clearance to 3.5 mm on a 142 mm frame, even with a recessed bridge.
  const clearance = THREE.MathUtils.clamp((info.has_metal_pads ? 0.044 : 0.032) - depth, 0, 0.025);
  const holder = new THREE.Group();
  const mount = new THREE.Group();
  raw.position.sub(seat);
  raw.position.z += clearance * width;
  // A tall aviator lens sits lower than a shallow acetate window. Register
  // the upper optical zone to the eye line relative to the bridge, in local
  // coordinates, so that a small pad-height correction rotates with the head.
  const lens = raw.getObjectByName("Lens_left");
  if (metric && info.has_metal_pads && lens && info.lens_height_m > 0) {
    const top = new THREE.Box3().setFromObject(lens, true).max.y;
    raw.position.y += THREE.MathUtils.clamp(
      0.38 * info.lens_height_m - top - 0.035 * width, 0, 0.04 * width,
    );
  }
  if (pivot) raw.position.add(new THREE.Vector3(pivot.x, pivot.y, pivot.z));
  mount.scale.setScalar(1 / width);
  if (rotation) {
    const rad = THREE.MathUtils.degToRad;
    mount.rotation.set(rad(rotation.x), rad(rotation.y), rad(rotation.z));
  }
  mount.add(raw);
  holder.add(mount);
  return holder;
}
