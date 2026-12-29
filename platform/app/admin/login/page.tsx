"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  Shield,
  AlertTriangle,
} from "lucide-react";
import AdminCaptcha from "@/components/admin/AdminCaptcha";
import {
  AdminNavigationProvider,
  useAdminNavigation,
} from "@/components/admin/navigation/AdminNavigationProvider";
import AdminEntryLoader from "@/components/admin/motion/AdminEntryLoader";

function LoginForm() {
  const searchParams = useSearchParams();
  const noticeParam = searchParams.get("notice");
  const { phase, markRedirecting } = useAdminNavigation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captchaData, setCaptchaData] = useState({ answer: "", token: "" });
  const [captchaRefreshTrigger, setCaptchaRefreshTrigger] = useState(0);
  const [honeypot, setHoneypot] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setErrorMessage("Username / email dan password wajib diisi.");
      return;
    }

    if (!captchaData.answer.trim() || !captchaData.token) {
      setErrorMessage("Silakan selesaikan verifikasi keamanan (CAPTCHA) terlebih dahulu.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: email.trim(),
          email: email.trim(),
          password,
          captchaAnswer: captchaData.answer.trim(),
          captchaToken: captchaData.token,
          admin_trap_code: honeypot,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.locked && data.waitSeconds) {
          setLockoutSeconds(data.waitSeconds);
        }
        setCaptchaRefreshTrigger((prev) => prev + 1);
        throw new Error(data.error || "Gagal melakukan verifikasi akun.");
      }

      const targetUrl =
        data.user?.role === "marketplace_cs"
          ? "/admin/marketplace"
          : "/admin";
      markRedirecting(targetUrl, "Mempersiapkan Lunar Eyewear Admin...");
      window.location.href = targetUrl;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat login.";
      setErrorMessage(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[460px] mx-auto overflow-hidden rounded-3xl border border-[#dce4ee] bg-white shadow-xl shadow-[#0b1b35]/8">
      {/* Distinct Lunar Deep Navy Header Band */}
      <div className="bg-[#0b1b35] px-6 sm:px-9 py-6 text-white text-left">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-xl bg-white px-3 py-1.5">
            <Image
              src="/brand/lunar-logo.png"
              alt="Lunar Eyewear"
              width={130}
              height={40}
              className="h-7 w-auto object-contain"
              priority
            />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[10.5px] font-semibold text-[#9cb5df]">
            <Shield className="h-3.5 w-3.5 text-[#60a5fa]" />
            <span>Lunar Atelier CMS</span>
          </span>
        </div>
        <h1 className="mt-4 font-inter text-xl sm:text-2xl font-bold tracking-tight text-white">
          Masuk Panel Admin Tegal
        </h1>
        <p className="mt-1 text-xs text-[#9cb5df] leading-relaxed">
          Kelola antrian cek mata, katalog frame &amp; softlens, serta konten resmi Lunar Eyewear Tegal.
        </p>
      </div>

      {/* Form Body */}
      <div className="p-6 sm:p-8">
        {noticeParam === "unauthorized" && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-left text-xs font-semibold text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>
              Akses ditolak: silakan login terlebih dahulu untuk membuka halaman admin.
            </span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-left text-xs font-semibold text-red-600">
            {errorMessage}
          </div>
        )}

        {lockoutSeconds > 0 && (
          <div className="mb-4 rounded-xl border border-red-300 bg-red-100/90 p-3 text-left text-xs font-bold text-red-800">
            Akun sementara terkunci demi keamanan. Coba kembali dalam {lockoutSeconds} detik.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              name="admin_trap_code"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#0b1b35] uppercase tracking-wider pl-1">
              Username atau Email *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                autoComplete="username"
                placeholder="Username atau email admin..."
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                disabled={isLoading || lockoutSeconds > 0}
                className="w-full rounded-2xl border border-[#dce4ee] bg-[#f7f9fc] pl-10 pr-4 py-2.5 text-sm text-[#0b1b35] focus:border-[#1769ff] focus:bg-white focus:outline-none transition-all placeholder:text-[#687587]/60"
                autoFocus
              />
              <User className="absolute left-3.5 top-3 h-4 w-4 text-[#687587]" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#0b1b35] uppercase tracking-wider pl-1">
              Kata Sandi *
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Masukkan password admin..."
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                disabled={isLoading || lockoutSeconds > 0}
                className="w-full rounded-2xl border border-[#dce4ee] bg-[#f7f9fc] pl-10 pr-10 py-2.5 text-sm text-[#0b1b35] focus:border-[#1769ff] focus:bg-white focus:outline-none transition-all placeholder:text-[#687587]/60"
              />
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#687587]" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 rounded-lg p-1 text-[#687587] hover:text-[#1769ff] cursor-pointer"
                tabIndex={-1}
                aria-label={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <AdminCaptcha
            onVerifyChange={setCaptchaData}
            disabled={isLoading || lockoutSeconds > 0}
            refreshTrigger={captchaRefreshTrigger}
          />

          <button
            type="submit"
            disabled={isLoading || lockoutSeconds > 0}
            className={`w-full flex items-center justify-center gap-2 rounded-2xl bg-[#1769ff] py-3.5 px-4 text-sm font-bold text-white shadow-md shadow-[#1769ff]/20 transition-all hover:bg-[#1052d4] active:scale-[0.99] cursor-pointer mt-2 ${
              isLoading || lockoutSeconds > 0 ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {isLoading || phase === "authenticating" || phase === "redirecting" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  {phase === "redirecting"
                    ? "Mempersiapkan Dashboard Lunar..."
                    : "Memverifikasi Akses..."}
                </span>
              </>
            ) : (
              <span>Masuk ke Lunar Admin</span>
            )}
          </button>
        </form>

        <div className="mt-5 pt-3 border-t border-[#eef2f7] text-center text-[11px] text-[#687587]">
          Akses khusus staf Lunar Eyewear Tegal · Ruko Langon Square No.2
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <AdminNavigationProvider>
      <AdminEntryLoader />
      <main className="min-h-dvh w-full flex flex-col justify-between bg-[#f7f9fc] p-4 sm:p-8 font-sans">
        <div className="max-w-[460px] w-full mx-auto flex items-center justify-between pt-1">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#0b1b35] hover:text-[#1769ff] transition-colors bg-white px-3.5 py-2 rounded-full border border-[#dce4ee] shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </a>
          <span className="text-[11px] font-semibold text-[#1769ff] bg-[#edf3ff] px-3 py-1 rounded-full border border-[#cbd9f6]">
            Sejak Februari 2025
          </span>
        </div>

        <div className="my-auto py-6">
          <Suspense
            fallback={
              <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#1769ff]" />
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>

        <div className="max-w-[460px] w-full mx-auto text-center pb-2 text-[11px] text-[#687587]">
          © 2025-{new Date().getFullYear()} Lunar Eyewear Tegal · Sejak Februari 2025
        </div>
      </main>
    </AdminNavigationProvider>
  );
}
