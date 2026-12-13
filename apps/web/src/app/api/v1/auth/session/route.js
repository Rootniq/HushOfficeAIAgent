import { NextResponse } from "next/server";
import { getRequestAuthContext } from "../../../../../lib/server/auth-context.js";
export const dynamic = "force-dynamic";
export async function GET(request) {
  try {
    const context = await getRequestAuthContext(request);
    if (!context.authenticated) return NextResponse.json({ authenticated: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({
      authenticated: true,
      user: { id: context.userId, email: context.email, displayName: context.displayName },
      tenant: context.tenantId ? { id: context.tenantId, name: context.tenantName, roles: context.roles } : null,
      memberships: context.memberships
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
