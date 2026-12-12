import { getSqlClient } from "../../../../lib/server/database.js";
import {
  getExpectedDatabaseRole,
  getRuntimeEnvironment,
  isDatabaseConfigured
} from "../../../../lib/runtime-config.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const environment = getRuntimeEnvironment();
  if (environment === "unknown" || !isDatabaseConfigured()) {
    return Response.json(
      { status: "not_ready", environment, database: "not_configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const sql = getSqlClient();
    const rows = await sql`SELECT current_user AS role, current_setting('server_version_num') AS version_num`;
    const roleMatchesExpected = rows[0]?.role === getExpectedDatabaseRole(environment);
    const postgresMajor = Math.floor(Number(rows[0]?.version_num) / 10000);
    const ready = roleMatchesExpected && postgresMajor === 18;

    return Response.json(
      {
        status: ready ? "ready" : "degraded",
        environment,
        database: "connected",
        roleScope: roleMatchesExpected ? "verified" : "mismatch",
        postgresMajor
      },
      { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return Response.json(
      { status: "not_ready", environment, database: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
