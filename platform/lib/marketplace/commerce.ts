import { randomUUID } from "node:crypto";
import { readData, mutateData, remoteStore } from "@/lib/db/atomic";
import { R2_BUCKET_NAME } from "@/lib/r2Client";
import type { MarketplaceOrder, MarketplaceProduct, InventoryLedgerEntry } from "./types";
import { mergePremiumProducts } from "./premiumProducts";

interface Commerce {
  products: MarketplaceProduct[];
  orders: MarketplaceOrder[];
  ledger: InventoryLedgerEntry[];
}
const collection = "marketplace_state_v1";
export const privateBucket = process.env.R2_PRIVATE_BUCKET_NAME?.trim();
const initial = async (): Promise<Commerce> => {
  const [products, orders, ledger] = await Promise.all([
    readData<MarketplaceProduct[]>("marketplace_products", []),
    readData<MarketplaceOrder[]>("marketplace_orders", []),
    readData<InventoryLedgerEntry[]>("marketplace_inventory_ledger", []),
  ]);
  return {products: mergePremiumProducts(products), orders, ledger};
};

export async function commerce() {
  const current = await readData<Commerce|null>(collection, null, privateBucket);
  if (!current) return initial();
  return { ...current, products: mergePremiumProducts(current.products) };
}

export function transaction<T>(change: (draft: Commerce) => T) {
  if (remoteStore() && (!privateBucket || privateBucket === R2_BUCKET_NAME))
    throw Error("Penyimpanan privat Marketplace belum dikonfigurasi.");
  return mutateData(collection,initial,(draft)=>{
    draft.products = mergePremiumProducts(draft.products);
    return change(draft);
  },privateBucket);
}

export class StockConflict extends Error {}

export function adjustOrderStock(state: Commerce, order: MarketplaceOrder, release: boolean) {
  for (const line of order.items) {
    const product = state.products.find(p => p.id === line.productId);
    const variant = product?.variants.find(v => v.id === line.variantId);
    if (!product || !variant) throw Error("Varian pesanan tidak tersedia.");
    if (!release) {
      const price = product.promotionalPrice || product.basePrice;
      if (!product.isMarketplaceEligible || !variant.isActive || price !== line.unitPrice || variant.stock < line.quantity)
        throw new StockConflict("Harga atau stok telah berubah. Periksa ulang keranjang.");
    }
    const changeQty = release ? line.quantity : -line.quantity;
    const createdAt = new Date().toISOString();
    variant.stock += changeQty;
    variant.updatedAt = product.updatedAt = createdAt;
    product.totalStock = product.variants.reduce((sum,v)=>sum+v.stock,0);
    state.ledger.unshift({id:randomUUID(),variantId:variant.id,variantSku:variant.variantSku,
      productName:product.name,variantColor:variant.colorName,changeQty,balanceAfter:variant.stock,
      changeType:release?"order_cancelled":"order_placed",referenceId:order.id,createdAt});
  }
}

export function placeOrder(order: MarketplaceOrder) {
  return transaction(state=>{
    const existing = state.orders.find(o=>o.checkoutId && o.checkoutId===order.checkoutId);
    if (existing) return existing;
    if (state.orders.some(o=>o.orderCode===order.orderCode)) throw Error("Ulangi pembuatan pesanan.");
    adjustOrderStock(state,order,false);
    state.orders.unshift(order);
    return order;
  });
}
