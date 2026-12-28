import type { Env } from "./server/env";
import { handleContact } from "./server/contact";
import { handleAdmin } from "./server/admin";
import { handlePortal } from "./server/portal";

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/contact") {
      return handleContact(request, env, ctx);
    }

    if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/")) {
      return handleAdmin(request, env);
    }

    if (pathname === "/client" || pathname.startsWith("/client/") || pathname.startsWith("/api/client/")) {
      return handlePortal(request, env);
    }

    if (pathname.startsWith("/api/")) {
      return Response.json({ ok: false, error: "Not found" }, { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
