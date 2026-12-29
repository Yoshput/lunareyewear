"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  BarChart3,
  Glasses,
  Eye,
  Image as ImageIcon,
  Globe,
  Settings,
  Users,
  ExternalLink,
  X,
  Megaphone,
  ShoppingBag,
  ClipboardCheck,
  CalendarCheck,
  FileSpreadsheet,
  Camera,
  Boxes,
  Layers,
  Sliders,
  MessageSquare,
  Box,
} from "lucide-react";
import { usePublicUrl } from "@/lib/publicUrl";

interface AdminSidebarProps {
  isOpen: boolean;
  desktopOpen?: boolean;
  onClose: () => void;
  userRole?: string;
}

export default function AdminSidebar({
  isOpen,
  desktopOpen = true,
  onClose,
  userRole,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const publicHomeUrl = usePublicUrl("/");
  const isMarketplaceRoute = pathname.startsWith("/admin/marketplace");
  const [ownerPortal, setOwnerPortal] = useState<"marketplace" | "cms">(
    isMarketplaceRoute ? "marketplace" : "cms"
  );
  const [waitingQueueCount, setWaitingQueueCount] = useState<number>(0);
  const [pendingSponsorCount, setPendingSponsorCount] = useState<number>(0);

  useEffect(() => {
    if (userRole === "owner") {
      setOwnerPortal(isMarketplaceRoute ? "marketplace" : "cms");
    }
  }, [pathname, isMarketplaceRoute, userRole]);

  useEffect(() => {
    let active = true;
    const loadBadges = async () => {
      try {
        const [antrianRes, sponsorRes] = await Promise.all([
          fetch("/api/admin/antrian?filter=30d&status=Menunggu").catch(() => null),
          fetch("/api/sponsor?skip_prune=true").catch(() => null),
        ]);
        if (antrianRes && antrianRes.ok) {
          const json = await antrianRes.json();
          if (active && json.ok) {
            setWaitingQueueCount(Array.isArray(json.bookings) ? json.bookings.length : 0);
          }
        }
        if (sponsorRes && sponsorRes.ok) {
          const sJson = await sponsorRes.json();
          if (active && sJson.success && Array.isArray(sJson.data)) {
            const pending = sJson.data.filter(
              (item: { status?: string }) => item.status === "Menunggu Review"
            ).length;
            setPendingSponsorCount(pending);
          }
        }
      } catch {
        // silent background check
      }
    };
    loadBadges();
    const timer = setInterval(() => {
      if (!document.hidden) loadBadges();
    }, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [pathname]);

  const activePortal =
    userRole === "marketplace_cs"
      ? "marketplace"
      : userRole === "admin"
      ? "cms"
      : ownerPortal;

  const marketplaceNavigation = [
    {
      name: "Overview Toko",
      href: "/admin/marketplace",
      icon: ShoppingBag,
      exact: true,
      tourId: "sidebar-marketplace-overview",
    },
    {
      name: "Pesanan & Verifikasi CS",
      href: "/admin/marketplace/pesanan",
      icon: ClipboardCheck,
      tourId: "sidebar-marketplace-orders",
    },
    {
      name: "Live Chat CS",
      href: "/admin/marketplace/chat",
      icon: MessageSquare,
      tourId: "sidebar-marketplace-chat",
    },
    {
      name: "Produk & Varian",
      href: "/admin/marketplace/produk",
      icon: Layers,
      tourId: "sidebar-marketplace-products",
    },
    {
      name: "Inventori & Stok",
      href: "/admin/marketplace/inventori",
      icon: Boxes,
      tourId: "sidebar-marketplace-inventory",
    },
    {
      name: "Paket Lensa Resep",
      href: "/admin/marketplace/lensa",
      icon: Eye,
      tourId: "sidebar-marketplace-lenses",
    },
    {
      name: "Pengaturan Toko",
      href: "/admin/marketplace/pengaturan",
      icon: Sliders,
      tourId: "sidebar-marketplace-settings",
    },
  ];

  const cmsGroups = [
    {
      label: "Operasional Tegal",
      items: [
        {
          name: "Dashboard Lunar",
          href: "/admin",
          icon: LayoutDashboard,
          exact: true,
          tourId: "sidebar-dashboard",
        },
        {
          name: "Antrian Cek Mata",
          href: "/admin/antrian",
          icon: CalendarCheck,
          badge: waitingQueueCount,
          tourId: "sidebar-antrian",
        },
        {
          name: "Proposal Sponsor",
          href: "/admin/sponsor",
          icon: FileSpreadsheet,
          badge: pendingSponsorCount,
          tourId: "sidebar-sponsor",
        },
        {
          name: "Katalog Frame",
          href: "/admin/katalog-frame",
          icon: Glasses,
          tourId: "sidebar-frame",
        },
        {
          name: "Katalog Softlens",
          href: "/admin/softlens",
          icon: Eye,
          tourId: "sidebar-softlens",
        },
        {
          name: "Photobooth & Try-On",
          href: "/admin/photobooth-tryon",
          icon: Camera,
          tourId: "sidebar-photobooth-tryon",
        },
        {
          name: "Model 3D Try-On",
          href: "/admin/tryon-3d",
          icon: Box,
          tourId: "sidebar-tryon-3d",
        },
      ],
    },
    {
      label: "Konten & Analitik",
      items: [
        {
          name: "Konten Landing Page",
          href: "/admin/konten-website",
          icon: Globe,
          tourId: "sidebar-content",
        },
        {
          name: "Media Library",
          href: "/admin/media",
          icon: ImageIcon,
          tourId: "sidebar-media",
        },
        {
          name: "Promo & Campaign",
          href: "/admin/promosi",
          icon: Megaphone,
          tourId: "sidebar-promo",
        },
        {
          name: "Analitik Website",
          href: "/admin/analytics",
          icon: BarChart3,
          tourId: "sidebar-analytics",
        },
      ],
    },
    {
      label: "Sistem",
      items: [
        {
          name: "Pengaturan Global",
          href: "/admin/pengaturan",
          icon: Settings,
          tourId: "sidebar-settings",
        },
        ...(userRole === "owner"
          ? [
              {
                name: "Pengguna & Audit",
                href: "/admin/pengguna",
                icon: Users,
                tourId: "sidebar-users",
              },
            ]
          : []),
      ],
    },
  ];

  const isActive = (item: { href: string; exact?: boolean }) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#0b1b35]/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Executive Deep Lunar Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0b1b35] text-white border-r border-white/10 transition-all duration-300 ease-in-out lg:static lg:h-full lg:shrink-0 ${
          isOpen ? "w-72 translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${
          desktopOpen
            ? "lg:w-72 lg:opacity-100"
            : "lg:w-0 lg:overflow-hidden lg:border-r-0 lg:opacity-0"
        }`}
      >
        {/* Lunar Brand Header */}
        <div className="flex h-16 sm:h-20 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link
            href={activePortal === "marketplace" ? "/admin/marketplace" : "/admin"}
            className="flex items-center gap-3 group min-w-0"
          >
            <div className="flex h-10 items-center justify-center rounded-xl bg-white px-2.5 shadow-sm">
              <Image
                src="/brand/lunar-logo.png"
                alt="Lunar Eyewear"
                width={110}
                height={34}
                className="h-7 w-auto object-contain"
                priority
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold tracking-tight text-white truncate">
                Lunar Atelier
              </div>
              <div className="text-[10px] font-medium text-[#9cb5df] truncate">
                Tegal · Sejak Feb 2025
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-white/70 hover:bg-white/10 hover:text-white min-h-[38px] min-w-[38px] flex items-center justify-center touch-manipulation transition-colors cursor-pointer"
            aria-label="Tutup sidebar"
            title="Tutup / Sembunyikan Sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          {/* Owner Portal Switcher */}
          {userRole === "owner" && (
            <div className="flex rounded-xl bg-white/8 p-1 border border-white/10">
              <Link
                href="/admin"
                onClick={() => setOwnerPortal("cms")}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                  activePortal === "cms"
                    ? "bg-[#1769ff] text-white shadow-sm"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Lunar CMS</span>
              </Link>
              <Link
                href="/admin/marketplace"
                onClick={() => setOwnerPortal("marketplace")}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                  activePortal === "marketplace"
                    ? "bg-[#1769ff] text-white shadow-sm"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Toko &amp; CS</span>
              </Link>
            </div>
          )}

          {/* Marketplace Navigation */}
          {activePortal === "marketplace" && (
            <div>
              <div className="mb-2 px-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#84a6df]">
                  Toko &amp; Pesanan CS
                </span>
              </div>
              <nav className="space-y-1">
                {marketplaceNavigation.map((item) => {
                  const active = isActive(item);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-tour={item.tourId}
                      onClick={() => {
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                        active
                          ? "bg-[#1769ff] text-white shadow-sm"
                          : "text-white/75 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-white" : "text-[#84a6df] group-hover:text-white"
                        }`}
                      />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}

          {/* Core Lunar CMS Navigation */}
          {activePortal === "cms" && (
            <div className="space-y-5">
              {cmsGroups.map((group) => (
                <div key={group.label}>
                  <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#84a6df]">
                    {group.label}
                  </div>
                  <nav className="space-y-1">
                    {group.items.map((item) => {
                      const active = isActive(item);
                      const Icon = item.icon;
                      const badgeCount = "badge" in item ? item.badge : 0;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          data-tour={item.tourId}
                          onClick={() => {
                            if (window.innerWidth < 1024) onClose();
                          }}
                          className={`group flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                            active
                              ? "bg-[#1769ff] text-white shadow-sm"
                              : "text-white/75 hover:bg-white/8 hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? "text-white" : "text-[#84a6df] group-hover:text-white"
                              }`}
                            />
                            <span className="truncate">{item.name}</span>
                          </span>
                          {typeof badgeCount === "number" && badgeCount > 0 && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                                active
                                  ? "bg-white text-[#1769ff]"
                                  : "bg-[#ff873d] text-white"
                              }`}
                            >
                              {badgeCount}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Shortcut to Public Landing */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <a
            href={publicHomeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-white/15 bg-white/6 px-4 py-2.5 text-xs font-semibold text-white/90 hover:border-[#1769ff] hover:bg-[#1769ff] transition-all"
          >
            <span>Lihat Website Lunar</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </aside>
    </>
  );
}
