import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { disposeValuttonModel } from "./valuttonGeometry";
import { type LibraryFrame, frameLabel, inspectWebAR, maxFrameBytes } from "./webArContract";

type StoredFrame = Omit<LibraryFrame, "url"> & {file: Blob};

function library<T>(mode: IDBTransactionMode, execute: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("lunar-try-on", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("frames", { keyPath: "id" });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("frames", mode);
      const request = execute(tx.objectStore("frames"));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

function asItem({file, ...meta}: StoredFrame): LibraryFrame {
  return { ...meta, url: URL.createObjectURL(file) };
}

export async function savedFrames() {
  const stored = await library<StoredFrame[]>("readonly", s => s.getAll());
  return stored.map(asItem);
}

export const forgetFrame = (id: string) => library("readwrite", s => s.delete(id));

// Render only the object, in a separate canvas that has no access to the video.
async function preview(data: ArrayBuffer) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {scene: model} = await loader.parseAsync(data, "");
  let renderer: THREE.WebGLRenderer | undefined;
  try {
    const box = new THREE.Box3().setFromObject(model, true);
    const span = box.getSize(new THREE.Vector3());
    if (!(span.x > .12 && span.x < .18 && span.z > .06 && span.z < .25)) throw Error("Ukuran model tidak sesuai.");
    const scene = new THREE.Scene();
    model.position.sub(box.getCenter(new THREE.Vector3()));
    const width = Math.max(span.x, span.y * 2) * .535;
    const camera = new THREE.OrthographicCamera(-width, width, width / 2, -width / 2, .01, 3);
    camera.position.z = 1;
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(-.5, .8, 1);
    scene.add(model, new THREE.HemisphereLight(0xffffff, 0xbcc4da, 1.7), key);
    renderer = new THREE.WebGLRenderer({antialias:true});
    renderer.setSize(384, 192);
    renderer.setClearColor(0xffffff);
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL("image/webp", .88);
  } finally {
    disposeValuttonModel(model);
    renderer?.dispose();
    renderer?.forceContextLoss();
  }
}

export async function importFrame(file: File) {
  if (!/\.glb$/i.test(file.name) || file.size >= maxFrameBytes) throw Error("Pilih GLB WebAR di bawah 1 MB.");
  const data = await file.arrayBuffer();
  const info = inspectWebAR(new Uint8Array(data));
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  const id = "local-" + Array.from(hash, b => b.toString(16).padStart(2, "0")).join("");
  const cached = await library<StoredFrame | undefined>("readonly", s => s.get(id));
  if (cached) return asItem(cached);
  const thumbnail = await preview(data).catch(() => { throw Error("Model tidak bisa dirender. Ekspor ulang GLB WebAR."); });
  const entry = { ...info, id, name: frameLabel(file.name), thumbnail, file };
  await library("readwrite", s => s.put(entry));
  return asItem(entry);
}
