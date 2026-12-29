import { NextResponse } from "next/server";
import {
  getAdminUserByEmailWithAuth,
  recordAdminLogin,
  addAuditLog,
} from "@/lib/db/repository";
import { verifyPassword } from "@/lib/auth/passwords";
import { parseUserAgent } from "@/lib/auth/device";
import { verifyCaptcha } from "@/lib/auth/captcha";
import { getClientIp } from "@/lib/auth/clientIp";
import {
  createSession,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/session";

// In-memory rate limiting map (pruned to prevent unbounded growth)
const LOGIN_ATTEMPTS = new Map<string, { count: number; lockedUntil: number; updatedAt: number }>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
const MAX_TRACKED_IPS = 5000;

function recordFailedAttempt(ip: string, now: number) {
  if (LOGIN_ATTEMPTS.size > MAX_TRACKED_IPS) {
    for (const [key, entry] of LOGIN_ATTEMPTS) {
      if (entry.lockedUntil <= now && now - entry.updatedAt > LOCKOUT_MS) {
        LOGIN_ATTEMPTS.delete(key);
      }
    }
  }
  const prev = LOGIN_ATTEMPTS.get(ip);
  const currentCount = (prev && now - prev.updatedAt <= LOCKOUT_MS ? prev.count : 0) + 1;
  const willLock = currentCount >= MAX_ATTEMPTS;
  LOGIN_ATTEMPTS.set(ip, {
    count: willLock ? 0 : currentCount,
    lockedUntil: willLock ? now + LOCKOUT_MS : 0,
    updatedAt: now,
  });
  return Math.max(0, MAX_ATTEMPTS - currentCount);
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const userAgent = req.headers.get("user-agent") || "";
    const now = Date.now();

    // Check rate limiting
    const attempt = LOGIN_ATTEMPTS.get(ip);
    if (attempt && attempt.lockedUntil > now) {
      const waitSeconds = Math.ceil((attempt.lockedUntil - now) / 1000);
      return NextResponse.json(
        {
          success: false,
          error: `Terlalu banyak percobaan gagal. Silakan coba lagi dalam ${waitSeconds} detik.`,
          locked: true,
          waitSeconds,
        },
        { status: 429, headers: { "Retry-After": String(waitSeconds) } }
      );
    }

    const body = await req.json();
    const { identifier, email, password, captchaAnswer, captchaToken, admin_trap_code } = body;
    const loginId = String(identifier || email || "").trim();

    // 1. Honeypot check for bots
    if (admin_trap_code) {
      await addAuditLog({
        userEmail: loginId || "unknown_bot",
        action: "bot_honeypot_triggered",
        module: "auth",
        ipAddress: ip,
        userAgent,
        device: "Automated Bot / Malicious Crawler",
        details: { reason: "Honeypot trap triggered" },
      });
      return NextResponse.json(
        { success: false, error: "Akses ditolak: Aktivitas mencurigakan terdeteksi." },
        { status: 403 }
      );
    }

    if (!loginId || !password) {
      return NextResponse.json(
        { success: false, error: "Username atau email dan password wajib diisi." },
        { status: 400 }
      );
    }

    // 2. CAPTCHA verification
    const captchaCheck = verifyCaptcha(captchaAnswer, captchaToken);
    if (!captchaCheck.valid) {
      return NextResponse.json(
        {
          success: false,
          error: captchaCheck.error || "Verifikasi keamanan (CAPTCHA) tidak sesuai.",
          requiresNewCaptcha: true,
        },
        { status: 400 }
      );
    }

    const user = await getAdminUserByEmailWithAuth(loginId);
    if (!user || !user.isActive) {
      const attemptsLeft = recordFailedAttempt(ip, now);

      return NextResponse.json(
        {
          success: false,
          error: "Username / email atau password tidak sesuai.",
          attemptsLeft,
        },
        { status: 401 }
      );
    }

    const isValid = verifyPassword(String(password), user.passwordHash, user.salt);
    if (!isValid) {
      const attemptsLeft = recordFailedAttempt(ip, now);

      const failedDev = parseUserAgent(userAgent);
      await addAuditLog({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        action: "login_failed",
        module: "auth",
        ipAddress: ip,
        userAgent,
        device: failedDev.device,
        deviceType: failedDev.deviceType,
        details: {
          reason: "Password salah",
          device: failedDev.device,
          os: failedDev.os,
          browser: failedDev.browser,
        },
      });

      return NextResponse.json(
        {
          success: false,
          error: "Email atau password tidak sesuai.",
          attemptsLeft,
        },
        { status: 401 }
      );
    }

    // Success: Reset rate limit
    LOGIN_ATTEMPTS.delete(ip);

    // Create session
    const token = await createSession(user.id, ip, userAgent);

    // Update last login
    await recordAdminLogin(user.id);

    const devInfo = parseUserAgent(userAgent);
    await addAuditLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      action: "login_success",
      module: "auth",
      ipAddress: ip,
      userAgent,
      device: devInfo.device,
      deviceType: devInfo.deviceType,
      details: {
        role: user.role,
        userName: user.name,
        device: devInfo.device,
        os: devInfo.os,
        browser: devInfo.browser,
      },
    });

    const proto =
      req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      new URL(req.url).protocol.replace(":", "");
    const isHttps = proto === "https";
    const cookieHeader = `${SESSION_COOKIE_NAME}=${token}; Path=/; Max-Age=${SESSION_MAX_AGE_SECONDS}; HttpOnly; SameSite=Lax${
      isHttps ? "; Secure" : ""
    }`;

    const { passwordHash, salt, ...safeUser } = user;

    const response = NextResponse.json({
      success: true,
      message: "Login berhasil.",
      user: safeUser,
      token,
    });

    response.headers.append("Set-Cookie", cookieHeader);
    return response;
  } catch (err: any) {
    console.error("Error in login:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan internal pada server." },
      { status: 500 }
    );
  }
}
