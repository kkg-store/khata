import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PUBLIC_PATHS = [
  "/login",
  "/sign-in",
  "/signup",
  "/sign-up",
  "/verify-otp",
  "/verify",
  "/forgot-password",
  "/forgot",
  "/reset-password",
  "/reset",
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

  // Prevent recursive redirect loop on login pages if callbackUrl points to auth/verify pages
  if (pathname === "/login" || pathname === "/sign-in") {
    const callback = request.nextUrl.searchParams.get("callbackUrl");
    if (
      callback &&
      (callback.includes("verify-otp") ||
        callback.includes("verify-2fa") ||
        callback.includes("verify") ||
        callback.includes("login") ||
        callback.includes("sign-in"))
    ) {
      const cleanUrl = new URL(pathname, request.url);
      request.nextUrl.searchParams.forEach((val, key) => {
        if (key !== "callbackUrl") {
          cleanUrl.searchParams.set(key, val);
        }
      });
      return NextResponse.redirect(cleanUrl);
    }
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

  // Build complete cookie string from both raw header and NextRequest.cookies
  const rawCookieHeader = request.headers.get("cookie");
  const fallbackCookieHeader = request.cookies
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
  const cookieString = rawCookieHeader || fallbackCookieHeader;

  const reqWrapper = {
    headers: new Headers({
      cookie: cookieString,
      authorization: request.headers.get("authorization") || "",
    }),
  };

  type GetTokenReq = Parameters<typeof getToken>[0]["req"];

  let token = null;
  if (secret) {
    // 1. Identify any active session cookie from request cookies
    const allCookies = request.cookies.getAll();
    const sessionCookieNames = [
      ...new Set(
        allCookies
          .filter((c) => c.name.includes("session-token"))
          .map((c) => c.name.replace(/\.\d+$/, ""))
      ),
    ];

    for (const cookieBaseName of sessionCookieNames) {
      try {
        token = await getToken({
          req: reqWrapper as unknown as GetTokenReq,
          secret,
          cookieName: cookieBaseName,
          salt: cookieBaseName,
          secureCookie: cookieBaseName.startsWith("__Secure-"),
        });
        if (token) break;
      } catch {
        // try next cookie name candidate
      }
    }

    // 2. Fallbacks if no specific cookie name matched
    if (!token && isSecure) {
      token = await getToken({ req: reqWrapper as unknown as GetTokenReq, secret, secureCookie: true });
    }
    if (!token) {
      token = await getToken({ req: reqWrapper as unknown as GetTokenReq, secret, secureCookie: false });
    }
    if (!token) {
      token = await getToken({
        req: reqWrapper as unknown as GetTokenReq,
        secret,
        cookieName: isSecure ? "__Secure-next-auth.session-token" : "next-auth.session-token",
        salt: isSecure ? "__Secure-next-auth.session-token" : "next-auth.session-token",
      });
    }
  }

  const isOtpPage = pathname.startsWith("/verify-otp") || pathname.startsWith("/verify");
  const is2faPage = pathname.startsWith("/verify-2fa");

  // Logged-in verified users visiting /login or /signup go to their portal home
  if (
    token &&
    !token.revoked &&
    token.emailVerified &&
    !token.needsDeviceOtp &&
    !token.needs2fa &&
    (pathname === "/login" ||
      pathname === "/signup" ||
      pathname === "/sign-in" ||
      pathname === "/sign-up")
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

  // If user is on OTP or 2FA page and token wasn't resolved by proxy,
  // allow the page component to evaluate auth() directly rather than bouncing back to /login
  if ((isOtpPage || is2faPage) && !token) {
    return NextResponse.next();
  }

  // Unauthenticated requests redirect to /login without callbackUrl if the destination is OTP or 2FA
  if (!token || token.revoked || !token.sub) {
    const loginUrl = new URL("/login", request.url);
    if (
      pathname !== "/" &&
      !pathname.startsWith("/login") &&
      !pathname.startsWith("/sign-in") &&
      !pathname.startsWith("/signup") &&
      !pathname.startsWith("/sign-up") &&
      !pathname.startsWith("/verify-otp") &&
      !pathname.startsWith("/verify-2fa") &&
      !pathname.startsWith("/verify")
    ) {
      loginUrl.searchParams.set("callbackUrl", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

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
      pathname === "/me" ||
      pathname.startsWith("/me/") ||
      pathname.startsWith("/api/customer") ||
      pathname.startsWith("/settings/security") ||
      pathname.startsWith("/link");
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
