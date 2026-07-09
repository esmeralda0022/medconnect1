import { NextResponse, type NextRequest } from "next/server";

// Routes that don't require authentication
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/doctors",
  "/api/auth",
  "/api/ai/symptoms",
  "/api/doctors",
  "/api/slots",
  "/api/appointments",
  "/api/seed",
];

// Role-based route prefixes
const ROLE_ROUTES: Record<string, string[]> = {
  "/dashboard/doctor":   ["DOCTOR",   "ADMIN", "SUPER_ADMIN"],
  "/dashboard/hospital": ["HOSPITAL", "ADMIN", "SUPER_ADMIN"],
  "/dashboard/admin":    ["ADMIN",    "SUPER_ADMIN"],
  "/dashboard/auditor":  ["AUDITOR",  "ADMIN", "SUPER_ADMIN"],
};

// Decode JWT payload without verification (safe for routing decisions only)
// Full verification with signature check happens in each API route
function decodeJwtPayload(token: string): { userId: string; role: string; email: string; name: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    // Base64url decode the payload
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(payload);
    const data = JSON.parse(decoded);
    // Check expiry
    if (data.exp && data.exp * 1000 < Date.now()) return null;
    if (!data.userId || !data.role) return null;
    return data;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Allow public routes
  const isPublic = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );
  if (isPublic) return NextResponse.next();

  // Read & decode JWT from cookie
  const token = request.cookies.get("mc_token")?.value;
  const user = token ? decodeJwtPayload(token) : null;

  // Redirect unauthenticated users
  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based access control
  const matchedRoute = Object.keys(ROLE_ROUTES).find(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  if (matchedRoute) {
    const allowedRoles = ROLE_ROUTES[matchedRoute];
    if (!allowedRoles.includes(user.role)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "forbidden");
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
