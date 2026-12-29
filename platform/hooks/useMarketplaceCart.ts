"use client";

import { useSyncExternalStore, useCallback } from "react";
import { voucherFor } from "@/lib/marketplace/pricing";
import { CartItem, ManualPrescriptionData, PrescriptionFile } from "@/lib/marketplace/types";

const CART_STORAGE_KEY = "isy_marketplace_cart_v1";

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  isLoaded: boolean;
  voucherCode?: string;
  voucherApplied?: boolean;
  voucherError?: string;
}

// In-memory singleton state shared across all components
let currentStore: CartStore = {
  items: [],
  isOpen: false,
  isLoaded: false,
};

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function updateStore(partial: Partial<CartStore>) {
  currentStore = { ...currentStore, ...partial };
  if (!currentStore.items.length) {
    currentStore.voucherCode = "";
    currentStore.voucherApplied = false;
    currentStore.voucherError = "";
  }
  notifyListeners();
}

function safeItems(items: CartItem[]) {
  if (!Array.isArray(items)) return [];
  return items.filter(item=>item && item.id && item.variantId && Number.isSafeInteger(item.quantity) && item.quantity>0)
    .map(({manualPrescription, prescriptionFile, prescriptionType, ...item}) => item);
}

// Client-side initialization from localStorage
if (typeof window !== "undefined") {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (stored) {
      currentStore.items = safeItems(JSON.parse(stored));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(currentStore.items));
    }
  } catch (err) {
    console.warn("Failed to read cart from localStorage:", err);
  } finally {
    currentStore.isLoaded = true;
  }

  // Cross-tab synchronization
  window.addEventListener("storage", (e) => {
    if (e.key === CART_STORAGE_KEY) {
      try {
        const newItems = e.newValue ? JSON.parse(e.newValue) : [];
        updateStore({ items: safeItems(newItems) });
      } catch {}
    }
  });

  // Global event triggers for opening/closing cart
  window.addEventListener("marketplace:open-cart", () => {
    updateStore({ isOpen: true });
  });

  window.addEventListener("marketplace:close-cart", () => {
    updateStore({ isOpen: false });
  });
}

function persistItems(newItems: CartItem[], openImmediately?: boolean) {
  updateStore({
    items: newItems,
    ...(openImmediately === undefined ? {} : { isOpen: openImmediately }),
  });

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(safeItems(newItems)));
    } catch (err) {
      console.warn("Failed to persist cart items:", err);
    }
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): CartStore {
  return currentStore;
}

const serverSnapshot: CartStore = {items:[],isOpen:false,isLoaded:false};
function getServerSnapshot() { return serverSnapshot; }

export function openGlobalCart() {
  if (typeof window !== "undefined") {
    updateStore({ isOpen: true });
    window.dispatchEvent(new CustomEvent("marketplace:open-cart"));
  }
}

export function closeGlobalCart() {
  if (typeof window !== "undefined") {
    updateStore({ isOpen: false });
    window.dispatchEvent(new CustomEvent("marketplace:close-cart"));
  }
}

export function useMarketplaceCart() {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const openCart = useCallback(() => {
    updateStore({ isOpen: true });
  }, []);

  const closeCart = useCallback(() => {
    updateStore({ isOpen: false });
  }, []);

  const toggleCart = useCallback(() => {
    updateStore({ isOpen: !currentStore.isOpen });
  }, []);

  const addToCart = useCallback((item: CartItem, openDrawer = true) => {
    const existingIdx = currentStore.items.findIndex((i) => i.id === item.id);
    let updated: CartItem[];

    if (existingIdx >= 0) {
      updated = [...currentStore.items];
      const newQty = Math.min(updated[existingIdx].quantity + item.quantity, item.stock ?? 0);
      updated[existingIdx] = {
        ...updated[existingIdx],
        ...item,
        quantity: newQty,
      };
    } else {
      updated = [...currentStore.items, item];
    }

    // Persist and open in a single store update tick
    persistItems(updated, openDrawer);
  }, []);

  const updateQuantity = useCallback((itemId: string, delta: number) => {
    const updated = currentStore.items
      .map((item) => {
        if (item.id === itemId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: Math.min(newQty, item.stock ?? 0) } : null;
        }
        return item;
      })
      .filter(Boolean) as CartItem[];

    persistItems(updated);
  }, []);

  const removeItem = useCallback((itemId: string) => {
    const updated = currentStore.items.filter((item) => item.id !== itemId);
    persistItems(updated);
  }, []);

  const clearCart = useCallback(() => {
    persistItems([]);
  }, []);

  const updatePrescription = useCallback(
    (
      itemId: string,
      mode: "manual" | "upload" | "none",
      manualData?: ManualPrescriptionData,
      file?: PrescriptionFile
    ) => {
      const updated = currentStore.items.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            prescriptionType: mode,
            manualPrescription: mode === "manual" ? manualData : undefined,
            prescriptionFile: mode === "upload" ? file : undefined,
          };
        }
        return item;
      });

      persistItems(updated);
    },
    []
  );

  const updateLensOption = useCallback(
    (
      itemId: string,
      arg2?: string | { optionId?: string; optionName?: string; price?: number },
      arg3?: string,
      arg4?: number
    ) => {
      let optionId: string | undefined;
      let optionName: string | undefined;
      let price: number = 0;

      if (typeof arg2 === "object" && arg2 !== null) {
        optionId = arg2.optionId;
        optionName = arg2.optionName;
        price = arg2.price || 0;
      } else {
        optionId = arg2;
        optionName = arg3;
        price = typeof arg4 === "number" ? arg4 : 0;
      }

      const updated: CartItem[] = currentStore.items.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            lensOptionId: optionId,
            lensOptionName: optionName,
            lensPrice: price,
            purchaseType: (!optionId || optionName === "Frame Saja" ? ("frame_only" as const) : ("frame_and_lens" as const)),
          };
        }
        return item;
      });

      persistItems(updated);
    },
    []
  );

  const totalItems = store.items.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = store.items.reduce((acc, item) => {
    const itemUnitPrice = item.price + (item.lensPrice || 0);
    return acc + itemUnitPrice * item.quantity;
  }, 0);

  const voucherCode = store.voucherCode ?? "";
  const appliedVoucher = store.voucherApplied ? voucherFor(voucherCode, subtotal) : null;
  const setVoucherCode = (code: string) => updateStore({
    voucherCode: code.toUpperCase(), voucherApplied: false, voucherError: "",
  });
  const applyVoucher = () => {
    const voucher = voucherFor(voucherCode, subtotal);
    updateStore({
      voucherApplied: !!voucher,
      voucherError: voucher ? "" : "Kode voucher tidak valid.",
    });
  };

  return {
    voucherCode, setVoucherCode, appliedVoucher, applyVoucher, voucherError: store.voucherError,
    items: store.items,
    isOpen: store.isOpen,
    isLoaded: store.isLoaded,
    openCart,
    closeCart,
    toggleCart,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    updatePrescription,
    updateLensOption,
    totalItems,
    subtotal,
  };
}
