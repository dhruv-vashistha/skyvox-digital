# SkyVox Digital

Marketing site for SkyVox Digital, built with [Astro](https://astro.build) and served as static assets from a Cloudflare Worker.

## Commands

| Command           | What it does                                  |
| :---------------- | :-------------------------------------------- |
| `npm install`     | Install dependencies                          |
| `npm run dev`     | Start the local dev server at `localhost:4321` |
| `npm run build`   | Build the site into `./dist/`                 |
| `npm run preview` | Preview the production build locally          |
| `npx wrangler deploy` | Deploy `./dist` to Cloudflare Workers     |

## Structure

- `src/pages/index.astro`: the home page (content and styles)
- `src/layouts/Layout.astro`: shared HTML shell, fonts and global styles
- `public/`: static files copied as-is (favicon)
- `wrangler.jsonc`: Cloudflare Worker configuration
