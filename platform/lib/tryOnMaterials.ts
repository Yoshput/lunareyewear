import * as THREE from "three";
import { studioLight } from "./tryOnLight";

const isLens = (mesh: THREE.Mesh, material: THREE.Material) =>
  /^Lens_(left|right)/i.test(mesh.name) ||
  /lens|optical glass|glass_52|glass_glass|^glass$|fingerprint|material\.004|_cam/i.test(material.name) ||
  /^(object_41|object_45|object_8|johnny_glasses_cam_0)$/i.test(mesh.name);

// The video is behind an alpha canvas. Simulate the substrate and its
// rolled edge without painting studio lights across the wearer's eyes.
export function lensFinish(
  mat: THREE.MeshStandardMaterial,
  mesh: THREE.Mesh,
  metadata: THREE.Group["userData"],
  light: THREE.Vector4,
  tinted = false,
) {
  if (mat instanceof THREE.MeshPhysicalMaterial) mat.transmission = 0;
  mat.side = THREE.FrontSide;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.metalness = 0;
  mat.roughness = 0.17;
  mat.envMapIntensity = 0;
  const density = Number(metadata.lens_density);
  mat.opacity = tinted ? 0.47 : Number.isFinite(density) ? THREE.MathUtils.clamp(density, .05, .65) : .09;
  if (!tinted) mat.color.setRGB(0.135, 0.21, 0.26).lerp(new THREE.Color(0.016, 0.027, 0.04), Math.min(1, (mat.opacity - .05) * 3));
  else if (mat.map) mat.color.setRGB(0.20, 0.21, 0.23);
  else mat.color.set("#252a32");

  const {geometry} = mesh;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const bounds = new THREE.Vector4(center.x, center.y, 2 / Math.max(size.x, 1e-6), 2 / Math.max(size.y, 1e-6));
  const reflection = metadata.lens_reflection;
  const coating = Array.isArray(reflection) && reflection.length === 3 && reflection.every(Number.isFinite)
    ? new THREE.Vector3().fromArray(reflection).clampScalar(0, 1)
    : new THREE.Vector3(.74, .93, 1);
  const strength = tinted ? .42 : metadata.lens_coating === 'ar' ? .7 : metadata.lens_coating === 'mirror' ? 1.4 : 1;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.cameraLight = {value:light};
    shader.uniforms.lensBounds = {value:bounds};
    shader.uniforms.lensLight = {value:new THREE.Vector4(coating.x,coating.y,coating.z,strength)};
    shader.vertexShader = "uniform vec4 lensBounds; varying vec2 lensPos;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n lensPos = (position.xy - lensBounds.xy) * lensBounds.zw;"
    );
    shader.fragmentShader = "uniform vec4 cameraLight, lensLight; varying vec2 lensPos;\n" + shader.fragmentShader.replace("#include <opaque_fragment>", `
      float top = smoothstep(-1., 1., lensPos.y);
      float rim = smoothstep(.68, 1.07, length(lensPos));
      float grazing = 1. - clamp(abs(normal.z), 0., 1.);
      float thickness = .012 * top + .043 * rim + .072 * grazing * grazing;
      vec3 substrate = diffuseColor.rgb * (.82 - .29 * top);
      // Keep the coating subtle, even on a highly exposed camera feed.
      float coat = rim * .026 * lensLight.w * clamp(cameraLight.x, .6, 1.2);
      outgoingLight = substrate + lensLight.rgb * coat;
      diffuseColor.a = min(.79, diffuseColor.a + thickness);
      #include <opaque_fragment>
    `);
  };
  mat.customProgramCacheKey = () => "ar-lens-v14";
}

export function prepareTryOnModel(root: THREE.Group, tinted = false, light = studioLight()) {
  root.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const finish = (source: THREE.Material) => {
      const mat = source as THREE.MeshStandardMaterial;
      if (mat instanceof THREE.MeshPhysicalMaterial) mat.transmission = 0;
      if (isLens(mesh, mat)) {
        const lens = mat.clone();
        lensFinish(lens, mesh, root.userData, light, root.userData.is_sunglasses ?? (tinted || /sun lens|tint/i.test(mat.name)));
        return lens;
      }
      if (mesh.name === "Frame" && mat instanceof THREE.MeshBasicMaterial) {
        mat.onBeforeCompile = shader => {
          shader.uniforms.cameraLight = {value:light};
          shader.fragmentShader = "uniform vec4 cameraLight;\n" +
            shader.fragmentShader.replace("#include <opaque_fragment>", `
              outgoingLight *= mix(1., cameraLight.x, .7);
              #include <opaque_fragment>
            `);
        };
        mat.customProgramCacheKey = () => "ar-studio-front-v12";
      }
      if (/^Pad_|^object_21$/i.test(mesh.name) || /^(Silicone|Nose pad|material_0)$/i.test(mat.name)) {
        mat.transparent = true;
        mat.opacity = 0.33;
        mat.roughness = 0.24;
        mat.side = THREE.FrontSide;
      }
      if (mat.isMeshStandardMaterial) {
        mat.envMapIntensity = mat.metalness > 0.55 ? 1.05 : 0.68;
        mat.roughness = Math.max(0.15, mat.roughness);
      }
      return mat;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(finish) : finish(mesh.material);
  });
}
