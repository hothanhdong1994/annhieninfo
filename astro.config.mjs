import { defineConfig } from "astro/config";
const address = process.env.PUBLIC_SITE_URL;
if (address && !/^https:\/\/[a-z0-9.-]+\/?$/i.test(address))
  throw new Error("PUBLIC_SITE_URL must be an HTTPS origin.");
export default defineConfig({
  output: "static",
  ...(address ? { site: address } : {}),
  trailingSlash: "always",
  devToolbar: { enabled: false },
  vite: { build: { sourcemap: false } },
});
