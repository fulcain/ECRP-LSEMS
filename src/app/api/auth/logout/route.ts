import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie } from "@/app/api/auth/_helpers";
import { ENTRY_ROUTE } from "@/configs/routes";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/logout
 *
 * Clears the `ftd_auth` cookie and redirects to the landing page with
 * ?loggedOut=1.
 *
 * We deliberately do NOT export a GET handler here - logouts should
 * require intent (button/form submit) so that any third-party request
 * (e.g. an <img> tag pointing at this URL) can't accidentally sign users
 * out.
 */
export async function POST(req: NextRequest) {
  await clearSessionCookie();
  const url = req.nextUrl.clone();
  url.pathname = ENTRY_ROUTE;
  url.search = "";
  url.searchParams.set("loggedOut", "1");
  return NextResponse.redirect(url);
}
