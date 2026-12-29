import * as THREE from "three";

const { clamp, smoothstep, lerp } = THREE.MathUtils;
const armPattern = /^(Temple|Sleeve|Core)_(left|right)(?:_|$)/i;

// Attach once in normalized bridge coordinates, before applying any face pose.
// The two ends use independent measurements. Hinge, pads, lens and rim are
// never part of the mask, including when they share a material with the shaft.
export function bindTemples(holder: THREE.Group) {
  holder.updateMatrixWorld(true);
  const sets: THREE.Mesh[][] = [[], []];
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
        if (/^Temple_/i.test(mesh.name)) bins[Math.round(t * 40)].expandByPoint(point);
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
              transformed += armSlope * max(0., armProgress - 0.035);
              armCoverage = armEnd - armProgress;
            `);
          shader.fragmentShader = "varying float armCoverage;\n" +
            shader.fragmentShader.replace("#include <opaque_fragment>", `
              if (armCoverage <= -0.023) discard;
              diffuseColor.a *= smoothstep(-0.023, 0.043, armCoverage);
              #include <opaque_fragment>
            `);
        };
        material.customProgramCacheKey = () => "ar-temple-v11";
        return material;
      };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(finish) : finish(mesh.material);
      return { inverse, slope };
    });

    const axis = bins.map(b => b.isEmpty() ? null : b.getCenter(new THREE.Vector3()));
    const contact = new THREE.Vector3();
    const correction = new THREE.Vector3();
    return (target: THREE.Vector3, rightZ: number, blend: number, scale: number) => {
      contact.lerp(target, blend);
      const facing = side * rightZ;
      const exposed = smoothstep(facing, .015, .51);
      const far = smoothstep(-facing, .01, .37);
      const travel = clamp((bounds.max.z - contact.z / scale) / depth, .39, .8);
      limit.value = lerp(.21, travel, exposed) - .20 * far;

      const sample = travel * 40;
      let low = Math.floor(sample), high = Math.ceil(sample);
      while (low > 0 && !axis[low]) low--;
      while (high < 40 && !axis[high]) high++;
      const a = axis[low], b = axis[high];
      if (!a || !b) return;
      point.lerpVectors(a, b, (sample - low) / Math.max(1, high - low));
      correction.set(
        clamp(contact.x / scale - point.x, -.046, .046),
        clamp(contact.y / scale - point.y, -.081, .081), 0,
      ).multiplyScalar(exposed / (travel - .035));
      for (const {inverse, slope} of transforms) slope.copy(correction).applyMatrix3(inverse);
    };
  });
  const right = new THREE.Vector3();
  return {
    update(supports: THREE.Vector3[], alpha: number, scale: number) {
      right.set(1, 0, 0).applyQuaternion(holder.quaternion);
      fits.forEach((fit, i) => fit?.(supports[i], right.z, alpha, scale));
    },
    dispose() { finishes.forEach(m => m.dispose()); },
  };
}
