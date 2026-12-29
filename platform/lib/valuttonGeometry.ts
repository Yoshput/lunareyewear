import * as THREE from "three";
import { type Point, type ValuttonFrame, valuttonTexture } from "./valutton";

/** Photo-derived 3D geometry built from exact studio-calibrated white-background contours.
 * Front silhouette and inner lens openings are unified into a single extruded mesh with
 * edge-dilated texture UVs so AR and 3D try-on match the marketplace cover photo in both
 * color and shape without background halos or overlapping seam artifacts.
 */
export async function createValuttonModel(frame: ValuttonFrame, ar = false) {
  const texture = await new THREE.TextureLoader().loadAsync(valuttonTexture(frame));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  const isCrystal = frame.opacity < 0.99;

  const front = new THREE.MeshBasicMaterial({
    map: texture,
    side: THREE.DoubleSide,
    toneMapped: false,
    transparent: isCrystal,
    opacity: frame.opacity,
    depthWrite: true,
  });

  const edge = new THREE.MeshStandardMaterial({
    color: frame.sideColor,
    roughness: isCrystal ? 0.22 : 0.28,
    metalness: isCrystal ? 0.06 : 0.14,
    transparent: isCrystal,
    opacity: isCrystal ? Math.max(0.84, frame.opacity - 0.04) : 1,
  });

  const group = new THREE.Group();
  const left = frame.hinges[0][0], right = frame.hinges[1][0];
  const width = right - left;
  const midX = (left + right) / 2;
  const ys = frame.rims.flat().map(p => p[1]);
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const vec = (p: Point) => new THREE.Vector2((p[0] - midX) / width, (midY - p[1]) / width);

  function smoothContour(points: readonly Point[], segments = 120) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(p => {
        const v = vec(p);
        return new THREE.Vector3(v.x, v.y, 0);
      }),
      true,
      "centripetal",
    );
    return curve.getPoints(segments).map(p => new THREE.Vector2(p.x, p.y));
  }

  // Unified smooth front silhouette with both exact inner lens openings cut out
  const shape = new THREE.Shape(smoothContour(frame.frontContour, 180));
  const holeContours = frame.rims.map(hole => smoothContour(hole, 120));
  holeContours.forEach(hc => shape.holes.push(new THREE.Path(hc)));

  const depth = 0.022;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, bevelEnabled: true, bevelSegments: 3, bevelSize: .0015, bevelThickness: .002,
  });
  geo.translate(0, 0, -depth);

  const pos = geo.getAttribute("position");
  const uv = geo.getAttribute("uv");
  const texHeight = 400 * (texture.image.height / texture.image.width);
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(
      i,
      THREE.MathUtils.clamp((pos.getX(i) * width + midX) / 400, 0, 1),
      THREE.MathUtils.clamp(1 - (midY - pos.getY(i) * width) / texHeight, 0, 1),
    );
  }
  // Mild wrap at the temples keeps the bridge flat. The lens and hinge
  // mounts use this same surface, including on a 3/4 view.
  const wrap = (x: number) => -.129 * x*x;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + wrap(pos.getX(i)));
  geo.computeVertexNormals();
  const rim = new THREE.Mesh(geo, [front, edge]);
  rim.name = "Frame";
  group.add(rim);

  // Subtle metallic bridge depth accent for hybrid metal-bridge frames (e.g. 1522 gunmetal, 1546 gold)
  if (frame.bridgeColor && frame.bridgeSpan) {
    const [bx0, bx1] = frame.bridgeSpan;
    const bw = Math.max(0.02, (bx1 - bx0) / width);
    const bcx = ((bx0 + bx1) / 2 - midX) / width;
    const topY = Math.min(...ys);
    const bridgeY = (midY - (topY + (midY - topY) * 0.42)) / width;
    const metalMat = new THREE.MeshStandardMaterial({
      color: frame.bridgeColor,
      metalness: 0.85,
      roughness: 0.22,
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.011, 0.018), metalMat);
    bar.position.set(bcx, bridgeY, -0.013);
    group.add(bar);
  }

  holeContours.forEach(hc => {
    const center = new THREE.Box2().setFromPoints(hc).getCenter(new THREE.Vector2());
    // Concentric rings follow the measured aperture. A gently convex optical
    // surface gives the reflection a different normal at each point.
    const vertices: number[] = [], triangles: number[] = [];
    const ring = hc.slice(0, -1);
    if (!THREE.ShapeUtils.isClockWise(ring)) ring.reverse();
    const add = (x:number,y:number) => {
      const radius2 = (x-center.x)**2 + (y-center.y)**2;
      vertices.push(x,y,wrap(x) - .005 - .22*radius2);
    };
    add(center.x,center.y);
    const n = ring.length;
    for (let layer=1; layer<=7; layer++) {
      const start = vertices.length/3;
      ring.forEach((point,j) => {
        const v = center.clone().lerp(point,layer/7);
        add(v.x,v.y);
        const a = start+j, b = start+(j+1)%n;
        if (layer === 1) triangles.push(0,b,a);
        else triangles.push(a-n,b,a, a-n,b-n,b);
      });
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    const lens = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
      color: 0xd7e6ee, transparent: true, opacity: .085, roughness:.17,
      depthWrite: false, side: ar ? THREE.FrontSide : THREE.DoubleSide,
    }));
    lens.name = center.x < 0 ? "Lens_left" : "Lens_right";
    lens.renderOrder = 2;
    group.add(lens);
  });

  // Hinges and temples matching exact calibrated frame color
  frame.hinges.forEach(([x, y], i) => {
    const inward = (i === 0 ? 1 : -1) * 5.5;
    const p = vec([x + inward, y]);
    const joint = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.020, 0.028), edge);
    const side = i ? "right" : "left";
    const z = wrap(p.x);
    joint.name = "Hinge_" + side;
    joint.position.set(p.x, p.y, z - .022);
    group.add(joint);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.022,12),
      new THREE.MeshStandardMaterial({color:frame.bridgeColor ?? "#a39c8c",roughness:.28,metalness:.76}));
    pin.name = joint.name + "_pin";
    pin.position.set(p.x,p.y,z-.031);
    group.add(pin);

    const length = 0.90;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(p.x, p.y, z - .03),
      new THREE.Vector3(p.x * 1.005, p.y, -length * 0.5),
      new THREE.Vector3(p.x * 0.94, p.y - 0.024, -length * 0.85),
      new THREE.Vector3(p.x * 0.86, p.y - 0.115, -length),
    ]);
    const temple = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.0085, 8, false), edge);
    const vertices = temple.geometry.getAttribute("position");
    for (let j = 0; j < vertices.count; j++) {
      const t = Math.floor(j / 9) / 32;
      const axis = curve.getPointAt(t);
      vertices.setY(j, axis.y + (vertices.getY(j) - axis.y) * (1.15 + 1.15 * Math.exp(-t * 5)));
    }
    temple.geometry.computeVertexNormals();
    temple.name = "Temple_" + side;
    group.add(temple);
  });

  // Studio covers & contours are already dead-level (0.00 deg); keep zero artificial rotation
  const leveled = new THREE.Group();
  if (ar) {
    const crossings: number[] = [];
    frame.frontContour.forEach(([x, y], i, points) => {
      const [nx, ny] = points[(i + 1) % points.length];
      if ((x < midX) !== (nx < midX)) crossings.push(y + ((midX - x) / (nx - x)) * (ny - y));
    });
    group.position.y = crossings.length >= 2
      ? ((Math.min(...crossings) + Math.max(...crossings)) / 2 - midY) / width : -0.06;
    group.position.z = depth;
  }
  leveled.add(group);
  return leveled;
}

export function disposeValuttonModel(group: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  group.traverse(obj => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.geometry.dispose();
    (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(mat => {
      materials.add(mat);
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture) textures.add(value);
      }
    });
  });
  materials.forEach(m => m.dispose());
  textures.forEach(t => t.dispose());
}
