import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/privacy",
  "/terms",
  "/offline",
  "/manifest.webmanifest",
];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return true;
  }
  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/health") ||
    pathname.startsWith("/s/") ||
    pathname.startsWith("/join/") ||
    pathname.startsWith("/invite/")
  ) {
    return true;
  }
  return false;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/fonts") ||
    pathname === "/sw.js" ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV !== "production"
      ? "kkgs-local-dev-secret-replace-in-env"
      : undefined);

  const isSecure =
    request.url.startsWith("https://") ||
    request.headers.get("x-forwarded-proto") === "https" ||
    process.env.NODE_ENV === "production";

  let token = null;
  if (secret) {
    if (isSecure) {
      token = await getToken({ req: request, secret, secureCookie: true });
    }
    if (!token) {
      token = await getToken({ req: request, secret, secureCookie: false });
    }
    if (!token) {
      token = await getToken({
        req: request,
        secret,
        cookieName: isSecure ? "__Secure-next-auth.session-token" : "next-auth.session-token",
        salt: isSecure ? "__Secure-next-auth.session-token" : "next-auth.session-token",
      });
    }
  }

  // Logged-in verified users visiting /login or /signup go to their portal home
  if (
    token &&
    !token.revoked &&
    token.emailVerified &&
    !token.needsDeviceOtp &&
    !token.needs2fa &&
    (pathname === "/login" || pathname === "/signup")
  ) {
    const role = String(token.role ?? "OWNER");
    const dest =
      role === "CUSTOMER"
        ? "/customer"
        : role === "DELIVERY"
          ? "/delivery"
          : role === "SUPER_ADMIN"
            ? "/admin"
            : "/";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  if (!token || token.revoked || !token.sub) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("callbackUrl", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  const isOtpPage = pathname.startsWith("/verify-otp");
  const is2faPage = pathname.startsWith("/verify-2fa");
  const hasTrustedDeviceCookie = Boolean(request.cookies.get("kkgs_td")?.value);
  const requiresDeviceOtp = Boolean(token.needsDeviceOtp && !hasTrustedDeviceCookie);

  // Unverified email or untrusted device -> force /verify-otp
  if (!token.emailVerified || requiresDeviceOtp) {
    if (!isOtpPage) {
      const mode = !token.emailVerified ? "signup" : "device";
      return NextResponse.redirect(new URL(`/verify-otp?mode=${mode}`, request.url));
    }
    return NextResponse.next();
  }

  // Owner / Super Admin 2FA pending -> force /verify-2fa
  if (token.needs2fa) {
    if (!is2faPage) {
      return NextResponse.redirect(new URL("/verify-2fa", request.url));
    }
    return NextResponse.next();
  }

  // Already verified -> prevent staying on OTP/2FA pages
  if (isOtpPage || is2faPage) {
    const role = String(token.role ?? "OWNER");
    const dest =
      role === "CUSTOMER"
        ? "/customer"
        : role === "DELIVERY"
          ? "/delivery"
          : role === "SUPER_ADMIN"
            ? "/admin"
            : "/";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  // Portal-level Role Isolation
  const role = String(token.role ?? "OWNER");

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (role !== "SUPER_ADMIN") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.redirect(new URL(role === "CUSTOMER" ? "/customer" : "/", request.url));
    }
  }

  if (role === "CUSTOMER") {
    const allowed =
      pathname.startsWith("/customer") ||
      pathname.startsWith("/api/customer") ||
      pathname.startsWith("/settings/security");
    if (!allowed) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/customer", request.url));
    }
  }

  if (role === "DELIVERY") {
    const allowed =
      pathname.startsWith("/delivery") ||
      pathname.startsWith("/api/delivery") ||
      pathname.startsWith("/settings/security");
    if (!allowed) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/delivery", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
