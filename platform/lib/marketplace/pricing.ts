import { calculateShippingQuotes } from "./shipping";

export function voucherFor(raw: string, subtotal: number) {
  const code = raw.trim().toUpperCase();
  if (code === "DISKON10") return {code,discountAmount:Math.min(50000,Math.round(subtotal*0.1)),description:"Diskon 10% hingga Rp50.000"};
  if (code === "LUNAR2026") return {code,discountAmount:Math.min(subtotal,25000),description:"Diskon hingga Rp25.000"};
  if (code === "GRATISONGKIR") return {code,discountAmount:0,description:"Gratis ongkir"};
  return null;
}

export function quote(address: Parameters<typeof calculateShippingQuotes>[0], courierId:string, subtotal:number,
  code:string, freeShippingThreshold:number) {
  const shippingQuote = calculateShippingQuotes(address);
  const selectedCourier = shippingQuote.rates.find(r=>r.id===courierId) ?? shippingQuote.rates[0];
  const voucher = voucherFor(code,subtotal);
  const rawShipping = subtotal >= freeShippingThreshold ? 0 : selectedCourier.fee;
  const finalShipping = voucher?.code === "GRATISONGKIR" ? 0 : rawShipping;
  const voucherDiscount = voucher?.discountAmount ?? 0;
  return {shippingQuote,selectedCourier,rawShipping,finalShipping,voucherDiscount,voucher,
    grandTotal:subtotal + finalShipping - voucherDiscount};
}