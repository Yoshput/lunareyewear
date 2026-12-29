import * as THREE from "three";
import { studioLight } from "./tryOnLight";

const isLens = (mesh: THREE.Mesh, material: THREE.Material) =>
  /^Lens_(left|right)/i.test(mesh.name) ||
  /lens|optical glass|glass_52|glass_glass|^glass$|fingerprint|material\.004|_cam/i.test(material.name) ||
  /^(object_41|object_45|object_8|johnny_glasses_cam_0)$/i.test(mesh.name);

function lensFinish(mat: THREE.MeshStandardMaterial, tinted: boolean, light: THREE.Vector4) {
  mat.side = THREE.FrontSide;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.metalness = 0;
  mat.roughness = 0.17;
  mat.envMapIntensity = 0.42;
  mat.opacity = tinted ? 0.54 : 0.034;
  if (!tinted) mat.color.setRGB(0.25, 0.31, 0.36);
  else if (mat.map) mat.color.setRGB(0.20, 0.21, 0.23);
  else mat.color.set("#252a32");

  // A camera stream is behind the transparent WebGL canvas and cannot be
  // sampled by Three's transmission pass. Use a soft reflection in view space.
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.cameraLight = {value:light};
    shader.fragmentShader = "uniform vec4 cameraLight;\n" + shader.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 reflection = reflect(vec3(0., 0., -1.), normal);
      vec2 key = vec2(cameraLight.y * .54, .24);
      vec2 delta = reflection.xy - key;
      float strip = dot(delta, vec2(.30, .954));
      float sheen = exp(-strip*strip*55. - delta.x*delta.x*2.6);
      float softbox = exp(-pow(abs(delta.x + .42) * 6., 2.) - pow(abs(delta.y) * 2., 2.));
      float fresnel = pow(1.0 - clamp(abs(normal.z), 0.0, 1.0), 3.0);
      float highlight = cameraLight.x * ((.049 + .055*cameraLight.w) * sheen + .023*softbox + .11*fresnel);
      vec3 tint = diffuseColor.rgb * 0.56 + min(outgoingLight, vec3(0.24)) * 0.06;
      vec3 sourceColor = vec3(.85+cameraLight.z*.5,.91,1.-cameraLight.z*.7);
      outgoingLight = mix(tint, sourceColor, highlight / max(.001,diffuseColor.a + highlight));
      diffuseColor.a = min(.82, diffuseColor.a + highlight);
      #include <opaque_fragment>
    `);
  };
  mat.customProgramCacheKey = () => "ar-lens-v12";
}

export function prepareTryOnModel(root: THREE.Group, tinted = false, light = studioLight()) {
  root.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const finish = (source: THREE.Material) => {
      const mat = source as THREE.MeshStandardMaterial;
      if (mat instanceof THREE.MeshPhysicalMaterial) mat.transmission = 0;
      if (isLens(mesh, mat)) {
        const lens = mat.clone();
        lensFinish(lens, root.userData.is_sunglasses ?? (tinted || /sun lens|tint/i.test(mat.name)), light);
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
