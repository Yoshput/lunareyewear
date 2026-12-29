"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export default function FloatingWaDock() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname === "/try-on") return null;

  const text = encodeURIComponent(
    "Halo Lunar Eyewear, saya ingin berkonsultasi tentang kacamata / cek mata.",
  );

  return (
    <a
      href={`https://wa.me/6285258687315?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Hubungi Kami via WhatsApp"
      className="group fixed right-0 bottom-4 sm:bottom-24 z-40 inline-flex items-center rounded-l-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] h-11 sm:h-[52px] pl-3 pr-2.5 sm:pl-3.5 sm:pr-3 hover:pr-5 transition-all duration-300 ease-out"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center">
        <MessageCircle className="h-6 w-6 stroke-[2.2]" aria-hidden="true" />
      </span>
      <span className="max-w-0 overflow-hidden whitespace-nowrap font-inter text-[13px] font-bold opacity-0 transition-all duration-300 ease-out group-hover:ml-2 group-hover:max-w-[140px] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-[140px] group-focus-visible:opacity-100">
        Hubungi Kami
      </span>
    </a>
  );
}
