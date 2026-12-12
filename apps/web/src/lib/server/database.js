import "server-only";
import { neon } from "@neondatabase/serverless";

let client;

export function getSqlClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  if (!client) client = neon(connectionString);
  return client;
}
