import type { APIRoute } from "astro";
import { photoFile, photos } from "../../content";

// Copies every photo used on the site into the build, so visitors get it as a static file.
export const getStaticPaths = () =>
  Object.entries(photos).flatMap(([id, { ext }]) => [
    { params: { file: `${id}.${ext}` } },
    { params: { file: `${id}-small.${ext}` } },
  ]);

export const GET: APIRoute = async ({ params }) => new Response(await photoFile(params.file!));
