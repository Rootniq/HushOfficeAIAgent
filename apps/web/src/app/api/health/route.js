import { getRuntimeEnvironment, isOidcConfigured } from "../../../lib/runtime-config.js";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    {
      status: "ok",
      service: "hushoffice-ai-visual-studio",
      environment: getRuntimeEnvironment(),
      authentication: isOidcConfigured() ? "configured" : "disabled"
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
