import * as THREE from "three";

const {clamp} = THREE.MathUtils;

// Linear display response, horizontal key direction, warmth, contrast.
export const studioLight = () => new THREE.Vector4(1, .28, 0, .14);

export function cameraLight(scene: THREE.Scene, light: THREE.Vector4) {
  const ambient = new THREE.AmbientLight(0xffffff, .82);
  const key = new THREE.DirectionalLight(0xffffff, 1.65);
  const fill = new THREE.DirectionalLight(0xf0fdf4, .74);
  const rim = new THREE.DirectionalLight(0xffffff, .85);
  key.position.set(200,300,400);
  fill.position.set(-250,-50,300);
  rim.position.set(0,400,-300);
  scene.add(ambient, key, fill, rim);
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 12;
  const ctx = canvas.getContext("2d", {willReadFrequently:true});
  const target = studioLight();
  let elapsed = 200, blocked = false;
  return (video: HTMLVideoElement | null, dt: number, x: number, y: number, span: number) => {
    if (!video || !ctx || blocked || video.readyState < 2 || !video.videoWidth || span < 8) return;
    elapsed += dt;
    if (elapsed >= 160) {
      elapsed = 0;
      const w = Math.min(span * 1.1, video.videoWidth, video.videoHeight * 4/3);
      const h = .75 * w;
      try {
        // Only a tiny in-memory luminance sample. Ignore clipped highlights
        // from glasses and backlit backgrounds. No frame leaves this canvas.
        ctx.drawImage(video,clamp(x-w/2,0,video.videoWidth-w),clamp(y-h*.45,0,video.videoHeight-h),w,h,0,0,16,12);
        const pixels = ctx.getImageData(0,0,16,12).data;
        let left = 0, right = 0, warmth = 0;
        for (let i=0; i<pixels.length; i+=4) {
          const l = clamp(.213*pixels[i] + .715*pixels[i+1] + .072*pixels[i+2], 15, 225);
          if ((i/4)%16 < 8) left += l;
          else right += l;
          warmth += pixels[i]-pixels[i+2];
        }
        const contrast = (right-left)/(right+left);
        target.set(clamp(.55+(left+right)/(192*235),.65,1.18),clamp(contrast*3.2,-1,1),
          clamp(warmth/(192*200),-.25,.26), Math.min(.5, Math.abs(contrast)));
      } catch { blocked = true; return; }
    }
    light.lerp(target, 1-Math.exp(-dt/320));
    ambient.intensity = light.x * (.88-.42*light.w);
    key.intensity = light.x * (1.5+light.w);
    key.position.x = 400 * light.y;
    key.color.setRGB(1+light.z*.38,1,1-light.z*.6);
    fill.position.x = -380*light.y;
    fill.intensity = light.x * (.7-.55*light.w);
    rim.intensity = .74 * light.x;
    scene.environmentIntensity = light.x;
  };
}

// Soft, bounded contact patches, drawn only behind the frame, attached to
// the same nose and temple coordinates as the fitted model.
export function bindShadows(model: THREE.Group, light: THREE.Vector4) {
  const geometry = new THREE.PlaneGeometry(1,1);
  const shadows = [-1,1,-1,1].map((side, i) => {
    const material = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, toneMapped:false,
      uniforms:{density:{value:0}},
      vertexShader:`
        varying vec2 uv0;
        void main() {
          uv0 = uv * 2. - 1.;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader:`
        varying vec2 uv0;
        uniform float density;
        void main() {
          float falloff = max(0., 1. - dot(uv0, uv0));
          gl_FragColor = vec4(.09, .05, .035, density * falloff * falloff);
        }`,
    });
    const patch = new THREE.Mesh(geometry, material);
    const nose = i < 2;
    patch.name = (nose ? "Contact_nose_" : "Contact_temple_") + side;
    patch.renderOrder = -6;
    patch.scale.set(nose ? .092 : .095, nose ? .118 : .051, 1);
    patch.rotation.z = side * (nose ? .34 : -.14);
    model.add(patch);
    return {patch,side,nose};
  });
  const right = new THREE.Vector3();
  return {
    update(contacts: THREE.Vector3[]) {
      right.set(1,0,0).applyQuaternion(model.quaternion);
      for (const {patch,side,nose} of shadows) {
        const face = side*right.z;
        const opacity = nose ? .17 : .11 * THREE.MathUtils.smoothstep(face, -.04,.35);
        patch.material.uniforms.density.value = opacity * (1-.28*light.w) * clamp(1+face,0,1);
        if (nose) patch.position.set(side * .059 - light.y*.012,-.055,-.018);
        else {
          const contact = contacts[side > 0 ? 1 : 0];
          patch.visible = contact.z < -.17;
          patch.position.set(contact.x - .006*side, contact.y-.012,contact.z);
          patch.rotation.y = side*1.22;
          patch.rotation.z = side*.12;
        }
      }
    },
    dispose() {
      geometry.dispose();
      shadows.forEach(({patch})=>patch.material.dispose());
    },
  };
}
