import {getDateRangeFromFilter} from "./dateRange";
import type {AnalyticsDateFilter, CloudflareTelemetry} from "./types";

const messages = {
  CONFIG: "Konfigurasi Cloudflare belum lengkap.",
  ZONE: "Periksa Zone ID domain, termasuk kemungkinan Account ID terpakai.",
  AUTH: "Autentikasi ditolak. Periksa token di Hostinger dan masa berlakunya.",
  ACCESS: "Akses ditolak. Periksa Zone ID, akun dan izin Analytics Read.",
  PERIOD: "Periode melebihi batas Cloudflare. Coba Kemarin.",
  LIMIT: "Batas permintaan tercapai. Coba lagi nanti.",
  EMPTY: "Tidak ada data Cloudflare untuk periode ini.",
  SCHEMA: "Metrik tidak didukung oleh API Cloudflare.",
  RESPONSE: "Respons Cloudflare tidak lengkap.",
  NETWORK: "Server tidak dapat menjangkau Cloudflare Analytics.",
  TIMEOUT: "Cloudflare Analytics melewati batas waktu."
};
type Code = keyof typeof messages;
type Row = {action?:string;sum?:Record<string,number>; count?:number; dimensions?:{cacheStatus?:string}};
type Result = {rows:Row[]} | {error:Code};

function failure(status:number, errors:{message?:string;code?:number}[]):Code {
  const text = errors.map(e=>e?.message || "").join(" ").toLowerCase();
  if(status===429 || /rate limit|too many requests/.test(text)) return "LIMIT";
  if(status===401 || /authentication|invalid token|auth error|access token|authorization header/.test(text)) return "AUTH";
  if(/time range|time window|duration|not older|too old|cannot request data|time interval|older than/.test(text)) return "PERIOD";
  if(status===403 || /not authorized|not allowed|forbidden|permission|access denied|does not have access/.test(text)) return "ACCESS";
  if(/unknown field|cannot query|not supported|unknown argument|invalid field/.test(text)) return "SCHEMA";
  if(/zone tag|zonetag|invalid zone/.test(text)) return "ZONE";
  return "RESPONSE";
}

const valid = (x:unknown): x is number => typeof x==="number" && Number.isFinite(x) && x>=0;

export async function getCloudflareTelemetry(filter:AnalyticsDateFilter="7d"):Promise<CloudflareTelemetry> {
  const {startDate,endDate}=getDateRangeFromFilter(filter);
  const token=process.env.CLOUDFLARE_API_TOKEN?.trim().replace(/^Bearer\s+/i,"").trim();
  const zone=process.env.CLOUDFLARE_ZONE_ID?.trim();
  const unavailable=(code:Code):CloudflareTelemetry=>({
    startDate,endDate,available:false,code,reason:messages[code],
    httpRequests:null,bandwidthBytes:null,cacheHitRatio:null,cacheHits:null,
    cacheMisses:null,securityThreats:null,lastSyncAt:null,topPaths:[]
  });
  if(!token||!zone)return unavailable("CONFIG");
  if(!/^[a-f0-9]{32}$/i.test(zone))return unavailable("ZONE");

  async function request(selection:string):Promise<Result>{
    try {
      const response=await fetch("https://api.cloudflare.com/client/v4/graphql",{
        method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
        body:JSON.stringify({query:'query { viewer { zones(filter:{zoneTag:"'+zone+'"}) { '+selection+' } } }'}),
        signal:AbortSignal.timeout(6500),cache:"no-store",redirect:"error"
      });
      const result=await response.json().catch(()=>null);
      const errors=Array.isArray(result?.errors)?result.errors:[];
      if(!response.ok || errors.length)return {error:failure(response.status,errors)};
      const zones=result?.data?.viewer?.zones;
      if(!Array.isArray(zones))return {error:"RESPONSE"};
      if(!zones.length)return {error:"ZONE"};
      const rows=zones[0]?.rows;
      if(!Array.isArray(rows))return {error:"RESPONSE"};
      return rows.length?{rows}:{error:"EMPTY"};
    } catch(error) {
      return {error:(error as Error)?.name==="TimeoutError"?"TIMEOUT":"NETWORK"};
    }
  }

  // Dashboard and site filters use Asia/Jakarta. Boundaries are inclusive/exclusive.
  const first=Date.parse(startDate+"T00:00:00+07:00");
  const after=Date.parse(endDate+"T00:00:00+07:00")+86400000;
  const iso=(ms:number)=>new Date(ms).toISOString().replace(".000Z","Z");
  const interval=(a:number,b:number)=>'datetime_geq:"'+iso(a)+'",datetime_lt:"'+iso(b)+'"';

  async function traffic(a:number,b:number) {
    const args='filter:{'+interval(a,b)+',requestSource:"eyeball"}';
    const grouped=await request('rows:httpRequestsAdaptiveGroups(limit:32,'+args+') { dimensions { cacheStatus } count sum { edgeResponseBytes } }');
    if("error" in grouped && ["SCHEMA","ACCESS","RESPONSE"].includes(grouped.error)){
      return request('rows:httpRequestsAdaptiveGroups(limit:1,'+args+') { count sum { edgeResponseBytes } }');
    }
    return grouped;
  }

  type Blocks={count:number;limited:boolean}|{error:Code};
  async function blocks(a:number,b:number,depth=0):Promise<Blocks>{
    // Free zones support the event list. Do not fetch IPs, URLs or user identifiers.
    const limit=1000;
    const result=await request('rows:firewallEventsAdaptive(limit:'+limit+',orderBy:[datetime_DESC],filter:{'+interval(a,b)+',action:"block"}) { action }');
    if ("error" in result) {
      if(result.error==="EMPTY")return {count:0,limited:false};
      return result;
    }
    if(result.rows.some(r=>r?.action!=="block"))return {error:"RESPONSE"};
    if(result.rows.length<limit)return {count:result.rows.length,limited:false};
    if(depth>=3)return {count:result.rows.length,limited:true};
    // Split at whole seconds to avoid losing tied timestamps or counting them twice.
    const mid=Math.floor((a+b)/2000)*1000;
    const [left,right]=await Promise.all([blocks(a,mid,depth+1),blocks(mid,b,depth+1)]);
    if("error" in left)return left;
    if("error" in right)return right;
    return {count:left.count+right.count,limited:left.limited||right.limited};
  }

  const windows:[number,number][]=[];
  for(let a=first;a<after;a+=30*86400000)windows.push([a,Math.min(after,a+30*86400000)]);
  const [requests,events]=await Promise.all([
    Promise.all(windows.map(([a,b])=>traffic(a,b))),
    Promise.all(windows.map(([a,b])=>blocks(a,b)))
  ]);
  const securityError=events.find(r=>"error" in r);
  const security={
    securityThreats:securityError?null:events.reduce((n,r)=>n+("count" in r?r.count:0),0),
    securityLimited:events.some(r=>"limited" in r&&r.limited),
    securityReason:securityError && "error" in securityError?messages[securityError.error]:undefined
  };
  let httpRequests=0,bandwidthBytes=0;
  const cacheStatuses:Record<string,number>=Object.create(null);
  let hasCache=true;
  for(const result of requests){
    if("error" in result)return {...unavailable(result.error),...security};
    for(const row of result.rows){
      if(!valid(row?.count)||!valid(row.sum?.edgeResponseBytes))return {...unavailable("RESPONSE"),...security};
      httpRequests+=row.count;
      bandwidthBytes+=row.sum.edgeResponseBytes;
      const status=row.dimensions?.cacheStatus?.toLowerCase();
      if(!status)hasCache=false;
      else cacheStatuses[status]=(cacheStatuses[status]||0)+row.count;
    }
  }
  const cacheHits=hasCache?(cacheStatuses.hit||0):null;
  return {
    available:true,dataset:"httpRequestsAdaptiveGroups",startDate,endDate,httpRequests,bandwidthBytes,cacheHits,
    cacheStatuses:hasCache?cacheStatuses:undefined,
    cacheMisses:cacheHits===null?null:httpRequests-cacheHits,
    cacheHitRatio:cacheHits!==null&&httpRequests?Number((100*cacheHits/httpRequests).toFixed(2)):null,
    ...security,lastSyncAt:new Date().toISOString(),topPaths:[]
  };
}
