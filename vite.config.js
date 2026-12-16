import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { writeFile } from "node:fs/promises";

function elmasomProductSitemap() {
  let buildEnv = {};
  let products = [];
  return {
    name: "elmasom-product-sitemap",
    apply: "build",
    configResolved(config) {
      buildEnv = { ...loadEnv(config.mode, process.cwd(), "VITE_"), ...process.env };
    },
    async buildStart() {
      const supabaseUrl = buildEnv.VITE_SUPABASE_URL;
      const supabaseKey = buildEnv.VITE_SUPABASE_ANON_KEY;
      if (!supabaseUrl || !supabaseKey) {
        this.warn("Supabase build variables are missing; retaining the committed sitemap and skipping product HTML pages.");
        return;
      }
      try {
        const endpoint = new URL("/rest/v1/products", supabaseUrl);
        endpoint.searchParams.set("select", "id,name,name_en,description,description_en,price_usd,stock,image_urls,created_at");
        endpoint.searchParams.set("is_active", "eq.true");
        endpoint.searchParams.set("order", "created_at.desc");
        endpoint.searchParams.set("limit", "500");
        const response = await fetch(endpoint, {
          headers: { apikey: supabaseKey, Authorization: \`Bearer \${supabaseKey}\`, Accept: "application/json" }
        });
        if (!response.ok) throw new Error(\`Supabase returned HTTP \${response.status}\`);
        const result = await response.json();
        if (!Array.isArray(result)) throw new Error("Unexpected public product response.");
        products = result;
        const urls = [
          { loc: "https://elmasom.vercel.app/", priority: "1.0", changefreq: "weekly" },
          { loc: "https://elmasom.vercel.app/privacy-policy.html", priority: "0.4", changefreq: "yearly" },
          { loc: "https://elmasom.vercel.app/delete-account.html", priority: "0.3", changefreq: "yearly" },
          ...products.map(product => ({
            loc: \`https://elmasom.vercel.app/product/\${slug(product.name_en || product.name)}/\${product.id}/\`,
            lastmod: product.created_at ? new Date(product.created_at).toISOString().slice(0, 10) : undefined,
            priority: "0.8",
            changefreq: "weekly"
          }))
        ];
        const entries = urls.map(item =>
          \`  <url>\\n    <loc>\${escapeXml(item.loc)}</loc>\${item.lastmod ? \`\\n    <lastmod>\${item.lastmod}</lastmod>\` : ""}\\n    <changefreq>\${item.changefreq}</changefreq>\\n    <priority>\${item.priority}</priority>\\n  </url>\`
        ).join("\\n");
        const xml = \`<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n\${entries}\\n</urlset>\\n\`;
        await writeFile("public/sitemap.xml", xml, "utf8");
        this.info(\`Generated sitemap with \${urls.length} URLs, including \${products.length} active products.\`);
      } catch (error) {
        this.warn(\`Could not refresh product sitemap: \${error?.message || error}\`);
      }
    },
    generateBundle(_options, bundle) {
      const baseHtml = bundle["index.html"]?.source;
      if (typeof baseHtml !== "string" || products.length === 0) return;
      for (const product of products) {
        const name = String(product.name || product.name_en || "Product");
        const description = String(product.description || product.description_en || \`Discover \${name} at Elmasom Store in Juba, South Sudan.\`);
        const title = \`\${name} | Elmasom Store\`;
        const url = \`https://elmasom.vercel.app/product/\${slug(product.name_en || product.name)}/\${product.id}/\`;
        const images = Array.isArray(product.image_urls) ? product.image_urls.filter(Boolean) : [];
        const image = images[0] || "https://elmasom.vercel.app/favicon.svg";
        const price = Number(product.price_usd);
        const stock = Number(product.stock) || 0;
        const productSchema = {
          "@context": "https://schema.org",
          "@type": "Product",
          name,
          description,
          image: images,
          sku: String(product.id),
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "USD",
            price: Number.isFinite(price) ? price.toFixed(2) : "0.00",
            availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: "Elmasom Store" }
          }
        };
        const fallback = \`<main lang="ar" dir="rtl" style="max-width:960px;margin:48px auto;padding:24px;font-family:Arial,sans-serif;color:#eee;background:#10100f"><p>المعصوم | Elmasom Store</p><h1>\${escapeHtml(name)}</h1><img src="\${escapeHtml(image)}" alt="\${escapeHtml(name)}" style="max-width:100%;height:auto;max-height:520px;object-fit:contain"><p>\${escapeHtml(description)}</p><p>السعر: $\${Number.isFinite(price) ? price.toFixed(2) : "—"}</p><p>\${stock > 0 ? "متوفر حالياً" : "غير متوفر حالياً"}</p><a href="/" style="color:#d6b46c">العودة إلى متجر المعصوم</a></main>\`;
        let html = baseHtml.replace(/<title>[\\s\\S]*?<\\/title>/i, \`<title>\${escapeHtml(title)}</title>\`);
        html = setMeta(html, "name", "description", description.slice(0, 300));
        html = setMeta(html, "property", "og:type", "product");
        html = setMeta(html, "property", "og:title", title);
        html = setMeta(html, "property", "og:description", description.slice(0, 300));
        html = setMeta(html, "property", "og:url", url);
        html = setMeta(html, "property", "og:image", image);
        html = setMeta(html, "name", "twitter:card", "summary_large_image");
        html = setMeta(html, "name", "twitter:title", title);
        html = setMeta(html, "name", "twitter:description", description.slice(0, 300));
        html = setMeta(html, "name", "twitter:image", image);
        html = html.replace(/<link\\s+rel=["']canonical["'][^>]*>/i, \`<link rel="canonical" href="\${escapeHtml(url)}" />\`);
        html = html.replace('<div id="root"></div>', \`<div id="root">\${fallback}</div>\`);
        html = html.replace("</head>", \`<script type="application/ld+json">\${JSON.stringify(productSchema).replace(/</g, "\\\\u003c")}</script>\\n</head>\`);
        this.emitFile({
          type: "asset",
          fileName: \`product/\${slug(product.name_en || product.name)}/\${product.id}/index.html\`,
          source: html
        });
      }
      this.info(\`Generated \${products.length} prerendered product detail pages with static metadata.\`);
    }
  };
}

function slug(value) {
  return String(value || "product")
    .normalize("NFKD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "product";
}

function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function escapeXml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function setMeta(html, attribute, key, value) {
  const pattern = new RegExp(\`<meta\\\\s+\${attribute}=["']\${key}["'][^>]*>\`, "i");
  const tag = \`<meta \${attribute}="\${key}" content="\${escapeHtml(value)}" />\`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", \`\${tag}\\n</head>\`);
}

export default defineConfig({
  plugins: [react(), elmasomProductSitemap()],
  build: { target: "es2019" }
});
