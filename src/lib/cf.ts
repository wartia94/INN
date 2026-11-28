import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export function cfEnv(): CloudflareEnv {
  return getCloudflareContext().env;
}

export function db(): D1Database {
  return cfEnv().DB;
}
