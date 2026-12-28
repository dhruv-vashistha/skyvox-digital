import type { APIRoute } from "astro";
import { contentVersion } from "../content";

// Admin compares this with the published version to tell when the site is up to date.
export const GET: APIRoute = () => Response.json({ version: contentVersion });
