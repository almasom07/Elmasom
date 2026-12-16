import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { writeFile } from "node:fs/promises";

function elmasomProductSitemap() {
  let buildEnv = {};
  return {
    name: "elmasom-product-sitemap",
    apply: "build",
    configResolved(config) {
      buildEnv = { ...loadEnv(config.mode, process.cwd(), "VITE_"), ...process.env };
    },
    async buildStart() {
      const site = "https://elmasom.vercel.app";
      const supabaseUrl = buildEnv.VITE_SUPABASE_URL;
      const supabaseKey = buildEnv.VITE_SUPABASE_ANON_KEY;
      if (!supabaseUrl || !supabaseKey) {
        this.warn("Supabase build variables are missing; retaining the committed sitemap.");
        return;
      }

      const slug = value => String(value || "product")
        .normalize("NFKD")
        .replace(/[\\u0300-\\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 70) || "product";
      const escapeXml = value => String(value)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&apos;");

      try {
        const endpoint = new URL("/rest/v1/products", supabaseUrl);
        endpoint.searchParams.set("select", "id,name,name_en,created_at");
        endpoint.searchParams.set("is_active", "eq.true");
        endpoint.searchParams.set("order", "created_at.desc");
        endpoint.searchParams.set("limit", "500");
        const response = await fetch(endpoint, {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Accept: "application/json"
          }
        });
        if (!response.ok) throw new Error(`Supabase returned HTTP ${response.status}`);
        const products = await response.json();
        if (!Array.isArray(products)) throw new Error("Unexpected public product response.");

        const urls = [
          { loc: `${site}/`, priority: "1.0", changefreq: "weekly" },
          { loc: `${site}/privacy-policy.html`, priority: "0.4", changefreq: "yearly" },
          { loc: `${site}/delete-account.html`, priority: "0.3", changefreq: "yearly" },
          ...products.map(product => ({
            loc: `${site}/product/${slug(product.name_en || product.name)}/${product.id}`,
            lastmod: product.created_at ? new Date(product.created_at).toISOString().slice(0, 10) : undefined,
            priority: "0.8",
            changefreq: "weekly"
          }))
        ];
        const entries = urls.map(item =>
          `  <url>\n    <loc>${escapeXml(item.loc)}</loc>${item.lastmod ? `\n    <lastmod>${item.lastmod}</lastmod>` : ""}\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`
        ).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
        await writeFile("public/sitemap.xml", xml, "utf8");
        this.info(`Generated sitemap with ${urls.length} URLs, including ${products.length} active products.`);
      } catch (error) {
        this.warn(`Could not refresh product sitemap; retaining committed sitemap: ${error?.message || error}`);
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), elmasomProductSitemap()],
  build: { target: "es2019" }
});
