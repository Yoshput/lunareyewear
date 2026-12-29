export interface Branch {
 id:string;name:string;city:string;address:string;lat:number;lng:number;googleMapsUrl:string;hours:string;hoursDetail?:{weekdays?:string;weekend?:string};phone:string;waNumber?:string;images:string[];instagram:string;handle:string;
}
export const BRANCHES:Branch[]=[{
 id:"tegal",name:"LUNAR EYEWEAR TEGAL",city:"Tegal",address:"Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125",
 lat:-6.8861174,lng:109.1449208,googleMapsUrl:"https://www.google.com/maps/search/?api=1&query=-6.8861174,109.1449208",
 hours:"Konfirmasi jam operasional ke CS",phone:"0852-5868-7315",waNumber:"6285258687315",instagram:"https://www.instagram.com/lunareyewear.co/",handle:"@lunareyewear.co",
 images:["/images/store/IMG_8804.webp","/images/store/IMG_1715.webp","/images/store/IMG_6139.webp"]
}];
export const CATALOG_WA_NUMBER="6285258687315",CS_WHATSAPP_NUMBER=CATALOG_WA_NUMBER,KONSULTASI_WA_NUMBER=CATALOG_WA_NUMBER;
export const PRICE_LIST_LENSA_URL="https://wa.me/6285258687315",SHOPEE_STORE_URL="https://wa.me/6285258687315";
export function branchGoogleMapsUrl(b:Branch){return b.googleMapsUrl;}
export function branchGoogleReviewUrl(b:Branch){return b.googleMapsUrl;}
// Kept as named helpers because several migrated pages use these shared URLs.
export function mapsDirectionsUrl(b:Branch){return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${b.lat},${b.lng}`)}`;}
export function mapsEmbedUrl(b:Branch){return `https://maps.google.com/maps?q=${encodeURIComponent(`${b.lat},${b.lng}`)}&z=16&output=embed`;}
export const branchGoogleReviewsUrl=branchGoogleReviewUrl;
export function branchWhatsappUrl(b:Branch,message?:string){return "https://wa.me/"+(b.waNumber||CATALOG_WA_NUMBER)+"?text="+encodeURIComponent(message||"Halo Lunar Eyewear, saya ingin bertanya.");}
export function csWhatsappUrl(name?:string){return branchWhatsappUrl(BRANCHES[0],name?"Halo Lunar, saya tertarik dengan frame "+name:undefined);}
export const catalogWhatsappUrl=csWhatsappUrl;
export function konsultasiWhatsappUrl(){return branchWhatsappUrl(BRANCHES[0],"Halo Lunar, saya ingin konsultasi kacamata.");}
