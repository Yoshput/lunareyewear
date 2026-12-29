"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import ScrollToTop from "@/components/admin/ScrollToTop";
import { AdminNavigationProvider } from "@/components/admin/navigation/AdminNavigationProvider";
import { AdminOnboardingProvider } from "@/components/admin/onboarding/AdminOnboardingProvider";
import AdminEntryLoader from "@/components/admin/motion/AdminEntryLoader";
import AdminPageReveal from "@/components/admin/motion/AdminPageReveal";
import { SafeAdminUser } from "@/lib/auth/guard";

interface AdminLayoutClientProps {
  initialUser: SafeAdminUser | null;
  children: React.ReactNode;
}

export default function AdminLayoutClient({
  initialUser,
  children,
}: AdminLayoutClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<SafeAdminUser | null>(initialUser);
  const [authStatusText, setAuthStatusText] = useState("Memverifikasi Sesi Admin...");

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen((prev) => !prev);
    } else {
      setDesktopSidebarOpen((prev) => !prev);
    }
  };

  const handleCloseSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    } else {
      setDesktopSidebarOpen(false);
    }
  };

  // If on login page, render children directly
  const isAuthPage = pathname === "/admin/login";

  useEffect(() => {
    if (isAuthPage) return;

    if (!currentUser) {
      let cancelled = false;
      const redirectToLogin = () => {
        if (cancelled) return;
        setAuthStatusText("Mengalihkan ke halaman login...");
        router.replace("/admin/login");
      };

      fetch("/api/admin/auth/me", { cache: "no-store" })
        .then((res) => {
          if (!res.ok) throw new Error("Unauthorized");
          return res.json();
        })
        .then((data) => {
          if (cancelled) return;
          if (data.success && data.user) {
            setCurrentUser(data.user);
          } else {
            redirectToLogin();
          }
        })
        .catch(() => {
          redirectToLogin();
        });

      return () => {
        cancelled = true;
      };
    }
  }, [pathname, currentUser, isAuthPage, router]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  // Never mount protected Admin shell, sidebar polling, or server redirect children
  // while currentUser is null (prevents 401 storms and React #310 redirect collisions).
  if (!currentUser) {
    return (
      <div
        role="status"
        aria-label={authStatusText}
        className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#f7f9fc] px-4"
      >
        <div className="flex flex-col items-center text-center max-w-sm mx-auto w-full">
          <div className="mb-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/lunar-logo.png"
              alt="Lunar Eyewear"
              className="h-10 w-auto object-contain mx-auto"
            />
          </div>
          <div className="w-full rounded-2xl border border-isy-line bg-white/80 p-5 shadow-xs">
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#edf3ff] border border-[#dce4ee] mb-4">
              <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#0b1b35] via-[#1769ff] to-[#60a5fa] rounded-full animate-[progressIndeterminate_1.4s_ease-in-out_infinite]" />
            </div>
            <p className="text-xs font-bold text-isy-emerald tracking-wide">
              {authStatusText}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminNavigationProvider>
      <AdminOnboardingProvider
        userId={currentUser?.id}
        userRole={currentUser?.role}
        onOpenSidebar={() => setSidebarOpen(true)}
        onCloseSidebar={() => setSidebarOpen(false)}
      >
        <AdminEntryLoader />
        <div className="flex h-screen w-full overflow-hidden bg-isy-ivory font-sans selection:bg-isy-green-bright selection:text-white">
          {/* Sidebar - Fixed left panel on desktop with collapsible support */}
          <AdminSidebar
            isOpen={sidebarOpen}
            desktopOpen={desktopSidebarOpen}
            onClose={handleCloseSidebar}
            userRole={currentUser?.role}
          />

          {/* Main Content Area - Fixed header + Independent smooth scrolling content area */}
          <div className="flex flex-1 flex-col h-full min-w-0 overflow-hidden">
            <AdminHeader
              onMenuClick={handleToggleSidebar}
              user={
                currentUser
                  ? {
                      name: currentUser.name,
                      email: currentUser.email,
                      username: currentUser.username,
                      role: currentUser.role,
                    }
                  : undefined
              }
            />

            <main className="flex-1 flex flex-col min-h-0 overflow-y-auto px-3.5 sm:px-6 lg:px-8 pb-8 pt-0 max-w-7xl w-full mx-auto relative admin-scrollbar focus:outline-hidden">
              <AdminPageReveal key={pathname}>
                {children}
              </AdminPageReveal>
              <ScrollToTop />
            </main>
          </div>
        </div>
      </AdminOnboardingProvider>
    </AdminNavigationProvider>
  );
}
