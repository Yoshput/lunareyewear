"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  LogOut,
  CircleHelp,
  Bell,
  Clock,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  ShoppingBag,
  ExternalLink,
  CalendarCheck,
  FileSpreadsheet,
} from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import { MarketplaceOrder } from "@/lib/marketplace/types";
import { AntrianBooking } from "@/lib/db/antrianRepository";
import type { SponsorshipItem } from "@/lib/db/sponsorships";
import { usePublicUrl } from "@/lib/publicUrl";

interface AdminHeaderProps {
  onMenuClick: () => void;
  user?: {
    name: string;
    email: string;
    username?: string;
    role: "owner" | "admin" | "marketplace_cs";
  };
}

export default function AdminHeader({ onMenuClick, user }: AdminHeaderProps) {
  const router = useRouter();
  const publicHomeUrl = usePublicUrl("/");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Notification Bell State (Antrian Cek Mata + Proposal Sponsor + Pesanan Toko)
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [waitingQueueCount, setWaitingQueueCount] = useState(0);
  const [pendingSponsorsCount, setPendingSponsorsCount] = useState(0);
  const [recentOrders, setRecentOrders] = useState<MarketplaceOrder[]>([]);
  const [recentQueues, setRecentQueues] = useState<AntrianBooking[]>([]);
  const [recentSponsors, setRecentSponsors] = useState<SponsorshipItem[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const totalNotifCount = pendingOrdersCount + waitingQueueCount + pendingSponsorsCount;

  const fetchPendingNotifications = async () => {
    try {
      const [ordersRes, antrianRes, sponsorRes] = await Promise.all([
        fetch("/api/admin/marketplace/orders?status=PENDING_VERIFICATION").catch(() => null),
        fetch("/api/admin/antrian?filter=30d&status=Menunggu").catch(() => null),
        fetch("/api/sponsor?skip_prune=true").catch(() => null),
      ]);

      if (ordersRes && ordersRes.ok) {
        const data = await ordersRes.json();
        if (data.success) {
          setPendingOrdersCount(data.counts?.waitingPayment || 0);
          setRecentOrders(data.orders?.slice(0, 3) || []);
        }
      }

      if (antrianRes && antrianRes.ok) {
        const qData = await antrianRes.json();
        if (qData.ok) {
          const list: AntrianBooking[] = qData.bookings || [];
          setWaitingQueueCount(list.length);
          setRecentQueues(list.slice(0, 4));
        }
      }

      if (sponsorRes && sponsorRes.ok) {
        const sData = await sponsorRes.json();
        if (sData.success && Array.isArray(sData.data)) {
          const pending: SponsorshipItem[] = sData.data.filter(
            (item: SponsorshipItem) => item.status === "Menunggu Review"
          );
          setPendingSponsorsCount(pending.length);
          setRecentSponsors(pending.slice(0, 3));
        }
      }
    } catch {
      // silent background check
    }
  };

  useEffect(() => {
    const pollIfVisible = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchPendingNotifications();
    };

    pollIfVisible();
    const interval = setInterval(pollIfVisible, 60000);

    const handleVisibilityOrFocus = () => {
      if (typeof document === "undefined" || !document.hidden) {
        fetchPendingNotifications();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleVisibilityOrFocus);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleVisibilityOrFocus);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotificationDropdown(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    if (showNotificationDropdown || showUserDropdown) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showNotificationDropdown, showUserDropdown]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 sm:h-20 w-full shrink-0 items-center justify-between border-b border-[#dce4ee] bg-white/95 px-3 sm:px-8 backdrop-blur-md">
        {/* Left: Hamburger + Lunar Tegal Context */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex rounded-xl border border-[#dce4ee] p-2 text-[#0b1b35] hover:border-[#1769ff] hover:bg-[#edf3ff] hover:text-[#1769ff] shrink-0 touch-manipulation min-h-[40px] min-w-[40px] items-center justify-center transition-all active:scale-95 cursor-pointer"
            aria-label="Toggle menu sidebar"
            title="Buka / Tutup Menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href={user?.role === "marketplace_cs" ? "/admin/marketplace" : "/admin"}
            className="flex lg:hidden items-center shrink-0 h-8 max-w-[120px] overflow-hidden"
            title="Lunar Eyewear Admin"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/lunar-logo.png"
              alt="Lunar Eyewear"
              className="h-7 max-h-7 w-auto max-w-[110px] object-contain select-none"
              style={{ maxHeight: "28px", maxWidth: "110px", width: "auto" }}
            />
          </Link>

          <div className="hidden sm:flex items-center gap-2.5 min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-[#0b1b35] tracking-tight truncate">
              Lunar Eyewear Admin
            </h1>
            <span className="hidden md:inline-flex items-center rounded-full border border-[#cbd9f6] bg-[#edf3ff] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1769ff]">
              Ruko Langon Square · Tegal
            </span>
          </div>
        </div>

        {/* Right: Notifications (Antrian + Pesanan), Guide & Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Quick shortcut to Antrian Cek Mata */}
          <Link
            href="/admin/antrian"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#dce4ee] bg-[#f7f9fc] px-3 py-1.5 text-xs font-semibold text-[#0b1b35] hover:border-[#1769ff] hover:bg-[#edf3ff] hover:text-[#1769ff] transition-colors"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-[#1769ff]" />
            <span>Antrian</span>
            {waitingQueueCount > 0 && (
              <span className="rounded-full bg-[#ff873d] px-1.5 py-0.2 text-[10px] font-bold text-white tabular-nums">
                {waitingQueueCount}
              </span>
            )}
          </Link>

          {/* Real-Time Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotificationDropdown((prev) => !prev)}
              className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-all cursor-pointer touch-manipulation active:scale-95 ${
                showNotificationDropdown
                  ? "border-[#1769ff] bg-[#edf3ff] text-[#1769ff]"
                  : "border-[#dce4ee] text-[#687587] hover:border-[#1769ff] hover:text-[#1769ff] hover:bg-[#edf3ff]/60"
              }`}
              title="Notifikasi Antrian & Pesanan"
              aria-label="Notifikasi Antrian & Pesanan"
            >
              <Bell className="h-4 w-4" />
              {totalNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#ff873d] px-1 text-[9.5px] font-black text-white shadow-sm">
                  {totalNotifCount}
                </span>
              )}
            </button>

            {showNotificationDropdown && (
              <div className="fixed inset-x-3 top-[68px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96 rounded-2xl border border-[#dce4ee] bg-white p-3.5 shadow-2xl z-50">
                <div className="flex items-center justify-between border-b border-[#eef2f7] pb-2.5 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#0b1b35]">
                      Notifikasi Masuk
                    </span>
                    {totalNotifCount > 0 && (
                      <span className="rounded-full bg-[#edf3ff] px-2 py-0.5 text-[10px] font-bold text-[#1769ff]">
                        {totalNotifCount} Baru
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={fetchPendingNotifications}
                    className="text-[11px] font-semibold text-[#1769ff] hover:underline cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>

                <div className="py-2 max-h-80 overflow-y-auto space-y-2.5 admin-scrollbar">
                  {recentQueues.length === 0 &&
                  recentSponsors.length === 0 &&
                  recentOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center text-[#687587]">
                      <div className="h-10 w-10 rounded-full bg-[#edf3ff] text-[#1769ff] flex items-center justify-center mb-2">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-bold text-[#0b1b35]">Semua Sudah Terproses</p>
                      <p className="text-[11px] text-[#687587] mt-0.5">
                        Belum ada antrian cek mata, proposal sponsor, atau pesanan baru yang menunggu.
                      </p>
                    </div>
                  ) : (
                    <>
                      {recentSponsors.map((sp) => (
                        <Link
                          key={sp.id}
                          href="/admin/sponsor"
                          onClick={() => setShowNotificationDropdown(false)}
                          className="block rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-2.5 hover:border-[#1769ff] hover:bg-[#edf3ff]/50 transition group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#1769ff]">
                              <FileSpreadsheet className="h-3 w-3" />
                              #{sp.id}
                            </span>
                            <span className="rounded-full bg-[#edf3ff] px-2 py-0.5 text-[10px] font-bold text-[#1769ff]">
                              Sponsor Baru
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-xs gap-2">
                            <span className="font-semibold text-[#0b1b35] truncate">
                              {sp.namaKegiatan}
                            </span>
                            <span className="text-[10.5px] text-[#687587] shrink-0">
                              {sp.instansi}
                            </span>
                          </div>
                        </Link>
                      ))}
                      {recentQueues.map((q) => (
                        <Link
                          key={q.id}
                          href="/admin/antrian"
                          onClick={() => setShowNotificationDropdown(false)}
                          className="block rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-2.5 hover:border-[#1769ff] hover:bg-[#edf3ff]/50 transition group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#1769ff]">
                              <CalendarCheck className="h-3 w-3" />
                              {q.queueCode}
                            </span>
                            <span className="text-[10px] text-[#687587] flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {q.bookingDate}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0b1b35] truncate max-w-[190px]">
                              {q.customerName}
                            </span>
                            <span className="rounded-full bg-[#fff4ed] px-2 py-0.5 text-[10px] font-bold text-[#d95f18]">
                              Antri Cek Mata
                            </span>
                          </div>
                        </Link>
                      ))}

                      {recentOrders.map((order) => (
                        <Link
                          key={order.id}
                          href="/admin/marketplace/pesanan"
                          onClick={() => setShowNotificationDropdown(false)}
                          className="block rounded-xl border border-[#dce4ee] bg-[#f7f9fc] p-2.5 hover:border-[#1769ff] hover:bg-[#edf3ff]/50 transition group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-[#1769ff]">
                              {order.orderCode}
                            </span>
                            <span className="text-[10px] text-[#687587] flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(order.createdAt).toLocaleTimeString("id-ID", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0b1b35] truncate max-w-[170px]">
                              {order.customer.fullName}
                            </span>
                            <span className="font-bold text-[#1769ff]">
                              Rp {order.grandTotal.toLocaleString("id-ID")}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </>
                  )}
                </div>

                <div className="border-t border-[#eef2f7] pt-2 px-1 flex items-center justify-between gap-2">
                  <Link
                    href="/admin/antrian"
                    onClick={() => setShowNotificationDropdown(false)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1769ff] hover:underline py-1"
                  >
                    <span>Antrian</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/admin/sponsor"
                    onClick={() => setShowNotificationDropdown(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b1b35] hover:text-[#1769ff] py-1"
                  >
                    <span>Sponsor</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/admin/marketplace/pesanan"
                    onClick={() => setShowNotificationDropdown(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#687587] hover:text-[#1769ff] py-1"
                  >
                    <span>Pesanan</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Guide Trigger */}
          <button
            type="button"
            data-tour="admin-help"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("admin:start-tour"));
              }
            }}
            className="flex items-center gap-1.5 rounded-xl border border-[#dce4ee] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0b1b35] hover:border-[#1769ff] hover:bg-[#edf3ff] hover:text-[#1769ff] transition-all touch-manipulation cursor-pointer"
            title="Buka panduan interaktif dashboard"
            aria-label="Buka panduan dashboard"
          >
            <CircleHelp className="h-4 w-4 shrink-0 text-[#1769ff]" />
            <span className="hidden md:inline">Panduan</span>
          </button>

          {/* Profile Dropdown */}
          {user && (
            <div className="relative" ref={userDropdownRef}>
              <button
                type="button"
                data-tour="header-user"
                onClick={() => setShowUserDropdown((prev) => !prev)}
                className={`flex items-center gap-2 sm:gap-2.5 rounded-full border py-1 pl-1.5 pr-2 sm:py-1.5 sm:pl-2 sm:pr-3 transition-all cursor-pointer touch-manipulation active:scale-95 ${
                  showUserDropdown
                    ? "border-[#1769ff] bg-[#edf3ff] text-[#1769ff]"
                    : "border-[#dce4ee] bg-white hover:border-[#1769ff]"
                }`}
                title="Menu Profil Admin"
                aria-label="Menu Profil Admin"
              >
                <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#0b1b35] text-white text-[11px] sm:text-xs font-bold shrink-0">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left sm:block">
                  <div className="text-xs font-bold text-[#0b1b35] leading-tight">
                    {user.name}
                  </div>
                  <div className="text-[10px] text-[#687587] font-mono">
                    {user.username ? `@${user.username}` : user.email}
                  </div>
                </div>
                <span className="hidden xs:inline-block rounded-full bg-[#edf3ff] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#1769ff] border border-[#cbd9f6]">
                  {user.role === "marketplace_cs" ? "CS Toko" : user.role === "owner" ? "Owner" : "Admin"}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#687587] transition-transform duration-200 ${
                    showUserDropdown ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showUserDropdown && (
                <div className="fixed inset-x-3 top-[68px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 rounded-2xl border border-[#dce4ee] bg-white p-3 shadow-2xl z-50">
                  <div className="p-2.5 border-b border-[#eef2f7]">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0b1b35] text-white text-sm font-bold shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0b1b35] truncate">
                          {user.name}
                        </div>
                        <div className="text-[11px] text-[#687587] font-mono truncate">
                          {user.username ? `@${user.username}` : user.email}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="py-2 space-y-1">
                    {user.role === "owner" && (
                      <Link
                        href="/admin/marketplace"
                        onClick={() => setShowUserDropdown(false)}
                        className="flex items-center justify-between rounded-xl p-2.5 text-xs font-semibold text-[#0b1b35] hover:bg-[#f7f9fc] transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <ShoppingBag className="h-4 w-4 text-[#1769ff]" />
                          <span>Pusat Kendali Toko</span>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-[#687587]" />
                      </Link>
                    )}

                    <a
                      href={publicHomeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center justify-between rounded-xl p-2.5 text-xs font-semibold text-[#0b1b35] hover:bg-[#f7f9fc] transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <ExternalLink className="h-4 w-4 text-[#687587]" />
                        <span>Kunjungi Website Lunar</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-[#687587]" />
                    </a>
                  </div>

                  <div className="border-t border-[#eef2f7] pt-2 mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserDropdown(false);
                        setShowLogoutConfirm(true);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl p-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 text-rose-600" />
                      <span>Keluar dari Panel Admin</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Keluar dari Panel Admin?"
        description="Apakah Anda yakin ingin mengakhiri sesi admin Lunar Eyewear ini? Anda harus login kembali untuk mengelola konten dan antrian."
        confirmText={isLoggingOut ? "Mengakhiri sesi..." : "Keluar"}
      />
    </>
  );
}
