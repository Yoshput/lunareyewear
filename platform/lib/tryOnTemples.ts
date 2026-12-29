import * as THREE from "three";

const { clamp, smoothstep, lerp } = THREE.MathUtils;
const armPattern = /^(Temple|Sleeve|Core)_(left|right)(?:_|$)/i;

// Attach once in normalized bridge coordinates, before applying any face pose.
// The two ends use independent measurements. Hinge, pads, lens and rim are
// never part of the mask, including when they share a material with the shaft.
export function bindTemples(holder: THREE.Group) {
  holder.updateMatrixWorld(true);
  const sets: THREE.Mesh[][] = [[], []];
  const contacts = [new THREE.Vector3(),new THREE.Vector3()];
  const finishes: THREE.Material[] = [];
  holder.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const match = armPattern.exec(mesh.name);
    if (match) sets[Number(match[2].toLowerCase() === "right")].push(mesh);
  });
  const fits = sets.map((meshes, index) => {
    if (!meshes.length) return null;
    const side = index ? 1 : -1;
    const bounds = new THREE.Box3();
    for (const m of meshes) bounds.union(new THREE.Box3().setFromObject(m, true));
    const depth = bounds.max.z - bounds.min.z;
    if (depth < .1) return null;

    // Sample the actual shaft where it passes over the ear. Meshopt may put
    // each primitive in a different local space. Convert corrections back
    // through its linear transform so the shell and metal core stay aligned.
    const bins = Array.from({length: 41}, () => new THREE.Box3());
    const point = new THREE.Vector3();
    const limit = {value: .21};
    const transforms = meshes.map(mesh => {
      const geometry = mesh.geometry;
      const pos = geometry.getAttribute("position");
      const progress = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        const t = clamp((bounds.max.z - point.z) / depth, 0, 1);
        progress[i] = t;
        // Metal models can end Temple halfway down the shaft. The curved
        // ear piece is a separate Sleeve with a Core inside it. Measure
        // the whole cross section in the common bridge space.
        bins[Math.round(t * 40)].expandByPoint(point);
      }
      geometry.setAttribute("armProgress", new THREE.BufferAttribute(progress, 1));
      const inverse = new THREE.Matrix3().setFromMatrix4(mesh.matrixWorld).invert();
      const slope = new THREE.Vector3();
      const finish = (original: THREE.Material) => {
        const material = original.clone();
        finishes.push(material);
        material.side = THREE.FrontSide;
        material.transparent = true;
        material.depthWrite = false;
        material.onBeforeCompile = shader => {
          shader.uniforms.armEnd = limit;
          shader.uniforms.armSlope = { value: slope };
          shader.vertexShader = "attribute float armProgress; uniform float armEnd; uniform vec3 armSlope; varying float armCoverage;\n" +
            shader.vertexShader.replace("#include <begin_vertex>", `
              #include <begin_vertex>
              // Ease out of the hinge, then bend the shaft towards the ear.
              float u = max(0., armProgress - .025);
              transformed += armSlope * (u * smoothstep(0., .16, u));
              armCoverage = armEnd - armProgress;
            `);
          shader.fragmentShader = "varying float armCoverage;\n" +
            shader.fragmentShader.replace("#include <opaque_fragment>", `
              if (armCoverage <= -0.017) discard;
              diffuseColor.a *= smoothstep(-0.017, 0.026, armCoverage);
              #include <opaque_fragment>
            `);
        };
        material.customProgramCacheKey = () => "ar-temple-v12";
        return material;
      };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(finish) : finish(mesh.material);
      return { inverse, slope };
    });

    const axis = bins.map(b => b.isEmpty() ? null : b.getCenter(new THREE.Vector3()));
    const contact = new THREE.Vector3();
    const correction = new THREE.Vector3();
    return (target: THREE.Vector3, view: THREE.Vector3, blend: number, scale: number) => {
      contact.lerp(target, blend);
      // View in head space separates yaw from roll and pitch. Project the
      // shaft against the measured lateral contour. A narrower rim reaches
      // the cheek sooner. No fragment of a lens, pad or rim is masked.
      const facing = side * view.x / Math.max(.35, Math.hypot(view.x,view.z));
      const travel = clamp((bounds.max.z - contact.z / scale) / depth, .37, .88);
      const inset = clamp((side*contact.x/scale - .49), -.055,.055);
      const exposed = smoothstep(facing - inset, -.012, .41);
      const far = smoothstep(-facing + inset, .005, .32);
      const frontal = clamp(.18 - 1.2*inset + .055*Math.abs(view.y), .1,.26);
      limit.value = lerp(lerp(frontal, .012, far), travel, exposed);

      const sample = travel * 40;
      let low = Math.floor(sample), high = Math.ceil(sample);
      while (low > 0 && !axis[low]) low--;
      while (high < 40 && !axis[high]) high++;
      const a = axis[low], b = axis[high];
      if (!a || !b) return;
      point.lerpVectors(a, b, (sample - low) / Math.max(1, high - low));
      correction.set(
        clamp(contact.x / scale - point.x, -.078, .078),
        clamp(contact.y / scale - point.y, -.116, .116), 0,
      ).multiplyScalar(1 / (travel - .025));
      // Shadow follows the deformed shaft, just ahead of the visible end.
      const at = Math.max(.04, limit.value - .074);
      let bin = Math.round(40 * at);
      while (bin > 0 && !axis[bin]) bin--;
      contacts[index].copy(axis[bin] ?? point).addScaledVector(correction, Math.max(0, bin/40 - .025));
      for (const {inverse, slope} of transforms) slope.copy(correction).applyMatrix3(inverse);
    };
  });
  const view = new THREE.Vector3();
  const inverse = new THREE.Quaternion();
  return {
    contacts,
    update(supports: THREE.Vector3[], alpha: number, scale: number) {
      view.set(0, 0, 1).applyQuaternion(inverse.copy(holder.quaternion).invert());
      fits.forEach((fit, i) => fit?.(supports[i], view, alpha, scale));
    },
    dispose() { finishes.forEach(m => m.dispose()); },
  };
}
