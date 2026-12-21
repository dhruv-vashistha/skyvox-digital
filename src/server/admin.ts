import type { Env } from "./env";

/** Placeholder: the admin area (/admin, /api/admin/*) is built in a separate change. */
export async function handleAdmin(_request: Request, _env: Env): Promise<Response> {
  return new Response("Not found", { status: 404 });
}
