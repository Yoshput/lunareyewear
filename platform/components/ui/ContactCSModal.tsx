"use client";

/**
 * components/ui/ContactCSModal.tsx
 *
 * Modal WhatsApp Customer Service resmi Lunar Eyewear Tegal.
 */

import { useState, useEffect } from "react";
import Image from "next/image";
import { Glasses } from "lucide-react";

export const CS_BRANCHES = [
  {
    id: "tegal",
    name: "Tegal",
    address: "Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kota Tegal",
    phoneDisplay: "+62 852-5868-7315",
    phoneWa: "6285258687315",
    badgeBg: "bg-blue-100 text-blue-800",
    borderHover: "hover:border-[#1769ff]",
  },
] as const;

type BranchId = (typeof CS_BRANCHES)[number]["id"];

interface ContactCSModalProps {
  isOpen: boolean;
  onClose: () => void;
  waUrl?: string;
  productName?: string;
  csName?: string;
  customMessage?: string | ((branchName: string) => string);
}

export default function ContactCSModal({
  isOpen,
  onClose,
  productName,
  customMessage,
}: ContactCSModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const t = requestAnimationFrame(() => setMounted(true));
      const sw = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = sw + "px";
      document.body.style.overflow = "hidden";
      return () => cancelAnimationFrame(t);
    } else {
      setMounted(false);
      document.body.style.paddingRight = "";
      document.body.style.overflow = "";
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSendToBranch = (branchIdToUse: BranchId) => {
    const branch = CS_BRANCHES.find((b) => b.id === branchIdToUse) ?? CS_BRANCHES[0];
    let message: string;
    if (typeof customMessage === "function") {
      message = customMessage(branch.name);
    } else if (typeof customMessage === "string") {
      message = customMessage;
    } else if (productName) {
      message = `Halo Lunar Eyewear ${branch.name}! Saya ingin bertanya ketersediaan frame: *${productName}*. Apakah masih tersedia di toko?`;
    } else {
      message = `Halo Lunar Eyewear ${branch.name}! Saya ingin bertanya tentang produk frame dan lensa kacamata di Lunar Eyewear.`;
    }
    const waUrl = `https://api.whatsapp.com/send/?phone=${branch.phoneWa}&text=${encodeURIComponent(message)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-labelledby="cs-modal-title"
    >
      <div
        className={`relative w-full max-w-md overflow-hidden rounded-t-[2rem] bg-white shadow-2xl transition-all duration-300 sm:rounded-[2rem] border border-isy-line max-h-[92vh] flex flex-col ${
          mounted ? "translate-y-0 opacity-100 scale-100" : "translate-y-8 opacity-0 scale-[0.97]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1769ff] via-[#3b82f6] to-[#ff873d]" />

        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-isy-line/70 bg-gradient-to-b from-isy-mist/50 to-white">
          <div>
            <h2 id="cs-modal-title" className="text-lg font-black text-[#0b1b35]">
              Hubungi Lunar Eyewear Tegal
            </h2>
            <p className="text-[10.5px] text-isy-ink/55 font-medium">
              Terhubung langsung ke Customer Service resmi
            </p>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-isy-mist text-isy-ink/50 hover:bg-isy-line transition-colors"
            title="Tutup"
          >
            ✕
          </button>
        </div>

        {productName && (
          <div className="mx-6 mt-4 flex items-center gap-2.5 rounded-2xl bg-isy-mist/70 border border-isy-line px-3.5 py-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#1769ff] text-white text-xs font-bold">
              <Glasses className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase font-extrabold tracking-wider text-[#1769ff]">
                Frame yang ditanyakan:
              </p>
              <p className="text-xs font-bold text-[#0b1b35] truncate">{productName}</p>
            </div>
          </div>
        )}

        <div className="p-6 space-y-4 overflow-y-auto">
          <p className="text-xs text-isy-ink/65 leading-relaxed">
            Klik tombol di bawah untuk langsung membuka percakapan WhatsApp dengan tim Lunar Eyewear Tegal:
          </p>

          <div className="space-y-2.5">
            {CS_BRANCHES.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => handleSendToBranch(branch.id)}
                className="group w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 cursor-pointer border-isy-line bg-white hover:border-[#1769ff] hover:bg-isy-mist/50 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-200 text-[#1769ff]">
                    <Image
                      src="/brand/lunar-logo.png"
                      alt="Lunar Eyewear"
                      width={22}
                      height={22}
                      className="h-5 w-5 object-contain"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-black text-[#0b1b35]">
                        Lunar Eyewear {branch.name}
                      </h3>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${branch.badgeBg}`}>
                        Official
                      </span>
                    </div>
                    <p className="text-[10px] text-isy-ink/50 truncate max-w-[190px] sm:max-w-[220px]">
                      {branch.address}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] font-mono font-black text-[#1769ff] block">
                    {branch.phoneDisplay}
                  </span>
                  <span className="text-[9.5px] font-bold text-[#0b1b35] opacity-0 group-hover:opacity-100 transition-opacity">
                    Chat Sekarang →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
