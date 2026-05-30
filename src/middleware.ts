import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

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
  "/dashboard/patient",
  "/api/seed",
  "/api/auth/callback",
];


// Role-based route prefixes (used for future RBAC expansion)
const ROLE_ROUTES: Record<string, string[]> = {
  "/dashboard/doctor": ["DOCTOR", "ADMIN", "SUPER_ADMIN"],
  "/dashboard/hospital": ["HOSPITAL", "ADMIN", "SUPER_ADMIN"],
  "/dashboard/admin": ["ADMIN", "SUPER_ADMIN"],
  "/dashboard/auditor": ["AUDITOR", "ADMIN", "SUPER_ADMIN"],
};

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options ?? {})
          );
        },
      },
    }
  );

  // Refresh session if expired
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Allow public routes
  const isPublic = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  if (isPublic) return supabaseResponse;

  // Redirect unauthenticated users to login
  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based access control — enforce role restrictions on protected routes
  const matchedRoute = Object.keys(ROLE_ROUTES).find(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  if (matchedRoute) {
    const allowedRoles = ROLE_ROUTES[matchedRoute];

    // Use service role to look up DB role (bypass RLS)
    const { data: dbUser } = await supabase
      .from("User")
      .select("role")
      .eq("supabaseId", user.id)
      .single();

    const userRole = dbUser?.role as string | undefined;

    if (!userRole || !allowedRoles.includes(userRole)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      loginUrl.searchParams.set("error", "forbidden");
      return NextResponse.redirect(loginUrl);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
