import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://elmasom.vercel.app",
  "https://localhost",
  "capacitor://localhost",
  "http://localhost",
  "http://localhost:5173",
  "http://localhost:3000",
]);

function corsHeadersFor(origin: string | null) {
  const allowOrigin = origin && allowedOrigins.has(origin) ? origin : "https://elmasom.vercel.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function jsonResponse(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeadersFor(origin), "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const respond = (body: unknown, status = 200) => jsonResponse(body, status, origin);
  if (origin && !allowedOrigins.has(origin)) {
    return new Response("Origin not allowed.", { status: 403 });
  }
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeadersFor(origin) });
  
  if (req.method !== "POST") return respond({ error: "Method not allowed." }, 405);
  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return respond({ error: "A signed-in admin session is required." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  let anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!anonKey) {
    try {
      const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
      anonKey = keys.default || Object.values(keys).find((v): v is string => typeof v === "string") || "";
    } catch { /* Invalid optional key map. */ }
  }
  let secretKey = "";
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    secretKey = keys.default || Object.values(keys).find((v): v is string => typeof v === "string") || "";
  } catch { /* Legacy fallback below. */ }
  secretKey ||= Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const mailUrl = Deno.env.get("MAIL_BRIDGE_URL") || "";
  const mailToken = Deno.env.get("MAIL_BRIDGE_TOKEN") || "";
  let validMailUrl = false;
  try {
    const parsed = new URL(mailUrl);
    const parts = parsed.pathname.split("/");
    validMailUrl = parsed.protocol === "https:" && parsed.hostname === "script.google.com" &&
      parts.length === 5 && parts[1] === "macros" && parts[2] === "s" && parts[4] === "exec";
  } catch { /* Invalid mail URL. */ }
  if (!supabaseUrl || !anonKey || !secretKey || !validMailUrl || !mailToken) {
    console.error("Restock notification function is missing required configuration.");
    return respond({ error: "Restock email service is not configured." }, 503);
  }

  try {
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await authClient.auth.getUser();
    if (userError || !userData.user) return respond({ error: "Invalid admin session." }, 401);
    const { data: isAdmin, error: adminError } = await authClient.rpc("is_admin");
    if (adminError || isAdmin !== true) return respond({ error: "Admin access required." }, 403);

    const body = await req.json().catch(() => null);
    const productId = body && typeof body.product_id === "string" ? body.product_id : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
      return respond({ error: "A valid product_id is required." }, 400);
    }
    const adminClient = createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: product, error: productError } = await adminClient
      .from("products").select("id,name,name_en,stock,is_active,updated_at").eq("id", productId).maybeSingle();
    if (productError || !product) return respond({ error: "Product not found." }, 404);
    if (product.is_active !== true || Number(product.stock) <= 0) {
      return respond({ ok: true, skipped: "Product is not currently in stock.", notified: 0 });
    }
    const { data: subscribers, error: subscribersError } = await adminClient
      .from("restock_subscriptions").select("id,customer_email").eq("product_id", productId)
      .eq("status", "pending").order("created_at", { ascending: true }).limit(1000);
    if (subscribersError) throw subscribersError;
    if (!subscribers?.length) return respond({ ok: true, notified: 0, message: "No pending subscribers." });

    let notified = 0;
    const batchSize = 100;
    for (let offset = 0; offset < subscribers.length; offset += batchSize) {
      const batch = subscribers.slice(offset, offset + batchSize);
      // Stable per-subscription-batch id: retries keep the same key even if product.updated_at changes.
      // This lets the mail bridge skip recipients already sent successfully in a partially failed batch.
      const batchIdentity = batch.map((row) => row.id).join(",");
      const eventId = "restock-" + product.id + "-" + await sha256Hex(batchIdentity);
      const response = await fetch(mailUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: mailToken,
          event_id: eventId,
          event: "product_restocked",
          product: { product_name: product.name_en || product.name },
          subscribers: batch.map((row) => ({ email: row.customer_email })),
        }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true || Number(result.failed || 0) > 0) {
        console.error("Restock mail batch was not fully confirmed.");
        return respond({
          ok: false,
          error: "Some restock emails could not be confirmed. Retry from the admin panel; already-sent emails are deduplicated.",
          notified,
        }, 502);
      }
      const ids = batch.map((row) => row.id);
      const { error: updateError } = await adminClient.from("restock_subscriptions")
        .update({ status: "notified", notified_at: new Date().toISOString(), last_error: null }).in("id", ids);
      if (updateError) {
        console.error("Could not mark restock subscriptions as notified.");
        return respond({ ok: false, error: "Emails sent, but subscription status update failed. Retry safely.", notified }, 500);
      }
      notified += batch.length;
    }
    return respond({ ok: true, notified });
  } catch (error) {
    console.error("Restock notification failed:", error);
    return respond({ error: "Could not send restock notifications." }, 500);
  }
});