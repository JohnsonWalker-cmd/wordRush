import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
// Link previews need a full address. Vercel provides its own, and SITE_URL
// overrides it for a custom domain or another host.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = (process.env.SITE_URL || (host ? `https://${host}` : "")).replace(
  /\/+$/,
  "",
);
if (site && !/^https?:\/\/[^\s"<>]+$/.test(site))
  throw Error("SITE_URL must be a full address such as https://example.com");
for (const name of [
  "EXPO_PUBLIC_SUPABASE_URL",
  "EXPO_PUBLIC_SUPABASE_ANON_KEY",
])
  if (process.env.VERCEL && !process.env[name])
    throw Error(`Add ${name} to the Vercel environment variables`);
execFileSync("npx", ["expo", "export", "-p", "web"], { stdio: "inherit" });
const page = "dist/index.html";
const html = readFileSync(page, "utf8");
writeFileSync(
  page,
  site
    ? html.replaceAll("__SITE_URL__", site)
    : html.replace(/^.*__SITE_URL__.*\n/gm, ""),
);
console.log(site ? `Built for ${site}` : "Built without a site address");
