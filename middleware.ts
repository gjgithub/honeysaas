// Middleware disabled - no auth required for landing page
export default function middleware() {
  // No authentication required
}

export const config = {
  matcher: [
    /*
     * Only protect worker routes
     */
    "/api/worker/:path*",
  ],
}

