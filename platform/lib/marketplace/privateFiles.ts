import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { remoteStore, persistentDir } from "@/lib/db/atomic";
import { getR2Client, R2_BUCKET_NAME } from "@/lib/r2Client";
import { privateBucket } from "./commerce";

type Kind = "rx" | "proof" | "reference";
const prefix = "/api/admin/marketplace/files/";
const root = path.join(persistentDir || path.join(process.cwd(),"data","store"), "private");
const types:Record<string,string> = {jpg:"image/jpeg",png:"image/png",webp:"image/webp",pdf:"application/pdf"};
function bucket() {
  if (!privateBucket || privateBucket===R2_BUCKET_NAME) throw Error("Bucket privat belum tersedia");
  return privateBucket;
}

export async function storeFile(file: File, kind: Kind, code = "") {
  if (file.size > 10*1024*1024 || !file.size) throw Error("Ukuran berkas tidak valid");
  const data = Buffer.from(await file.arrayBuffer());
  const ext = data.subarray(0,3).toString("hex")==="ffd8ff" ? "jpg"
    : data.subarray(0,8).toString("hex")==="89504e470d0a1a0a" ? "png"
    : data.subarray(0,4).toString()==="RIFF" && data.subarray(8,12).toString()==="WEBP" ? "webp"
    : data.subarray(0,5).toString()==="%PDF-" && kind!=="reference" ? "pdf" : "";
  if (!ext || file.type!==types[ext]) throw Error("Format berkas tidak sesuai");
  const key = [kind,code,randomUUID()].filter(Boolean).join("-")+"."+ext;
  if (remoteStore()) {
    await getR2Client().send(new PutObjectCommand({Bucket:bucket(),Key:"documents/"+key,Body:data,
      ContentType:types[ext], CacheControl:"private, no-store"}));
  } else {
    await fs.mkdir(root,{recursive:true,mode:0o700});
    await fs.writeFile(path.join(root,key),data,{flag:"wx",mode:0o600});
  }
  return {fileKey:key,fileUrl:prefix+key,fileName:file.name,fileSize:file.size,mimeType:file.type};
}

function validKey(key:string) {
  return /^(?:rx|reference|proof-ISY-[A-Z0-9-]+)-[a-f0-9-]{36}\.(?:png|jpg|webp|pdf)$/.test(key);
}

export async function validFile(url:unknown,kind:Kind,code="") {
  if (typeof url !== "string" || !url.startsWith(prefix + kind + "-" + (code ? code+"-" : ""))) return false;
  const key = url.slice(prefix.length);
  if (!validKey(key)) return false;
  try {
    if (remoteStore()) await getR2Client().send(new HeadObjectCommand({Bucket:bucket(), Key:"documents/"+key}));
    else await fs.access(path.join(root,key));
    return true;
  } catch { return false; }
}

export async function serveFile(key:string) {
  if (!validKey(key)) return new Response(null,{status:404});
  const ext=key.split(".").pop()!;
  const data = remoteStore()
    ? await (await getR2Client().send(new GetObjectCommand({Bucket:bucket(),Key:"documents/"+key}))).Body?.transformToByteArray()
    : await fs.readFile(path.join(root,key));
  if (!data) return new Response(null,{status:404});
  return new Response(new Uint8Array(data),{headers:{"Content-Type":types[ext],
    "Content-Disposition":ext==="pdf"?"attachment":"inline","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}