import { writeFile } from "node:fs/promises";

const site = "https://elmasom.vercel.app";
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

function slug(value) {
  return String(value || "product")
    .normalize("NFKD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "product";
}

function xmlEscape(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

if (!supabaseUrl || !supabaseKey) {
  console.warn("[sitemap] Supabase build variables are missing; keeping the committed sitemap.");
  process.exit(0);
}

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
  if (!Array.isArray(products)) throw new Error("Supabase returned an unexpected product list.");

  const urls = [
    { loc: `${site}/`, changefreq: "weekly", priority: "1.0" },
    { loc: `${site}/privacy-policy.html`, changefreq: "yearly", priority: "0.4" },
    { loc: `${site}/delete-account.html`, changefreq: "yearly", priority: "0.3" },
    ...products.map(product => ({
      loc: `${site}/product/${slug(product.name_en || product.name)}/${product.id}`,
      lastmod: product.created_at ? new Date(product.created_at).toISOString().slice(0, 10) : undefined,
      changefreq: "weekly",
      priority: "0.8"
    }))
  ];

  const body = urls.map(item => `  <url>\n    <loc>${xmlEscape(item.loc)}</loc>${item.lastmod ? `\n    <lastmod>${item.lastmod}</lastmod>` : ""}\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  await writeFile("public/sitemap.xml", xml, "utf8");
  console.log(`[sitemap] Generated ${urls.length} URLs (${products.length} active products).`);
} catch (error) {
  console.warn("[sitemap] Could not refresh product URLs; keeping the committed sitemap:", error?.message || error);
}
