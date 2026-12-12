import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const allowedOrigin = "https://elmasom.vercel.app";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function rpc<T>(url: string, apiKey: string, fn: string, args: unknown): Promise<{data: T | null; error: string | null}> {
  const response = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      "apikey": apiKey,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(args),
  });
  const text = await response.text();
  if (!response.ok) {
    console.error(`RPC ${fn} failed:`, response.status, text.slice(0, 1000));
    let safeMessage = `RPC request failed with status ${response.status}`;
    try {
      const parsed = JSON.parse(text);
      if (typeof parsed?.message === "string" && parsed.message.length <= 240) safeMessage = parsed.message;
    } catch { /* Keep generic response for non-JSON errors. */ }
    return { data: null, error: safeMessage };
  }
  try {
    return { data: JSON.parse(text) as T, error: null };
  } catch {
    return { data: null, error: "Invalid RPC response." };
  }
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    if (origin !== allowedOrigin) return new Response(null, { status: 403 });
    return new Response("ok", { headers: corsHeaders });
  }
  if (origin !== allowedOrigin) return jsonResponse({ error: "Origin not allowed." }, 403);
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  // The public storefront uses a publishable/legacy anon API key, not a user JWT.
  // verify_jwt is disabled for this endpoint; validate the project API key here.
  const suppliedApiKey = req.headers.get("apikey") || "";
  const allowedApiKeys: string[] = [];
  try {
    const publishableMap = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    if (publishableMap && typeof publishableMap === "object") {
      allowedApiKeys.push(...Object.values(publishableMap).filter((value): value is string => typeof value === "string"));
    }
  } catch (error) {
    console.error("Could not parse publishable API keys:", error);
  }
  // This is a public, storefront-only key (never a secret/service-role key).
  allowedApiKeys.push("sb_publishable_qLyoTY-ThpXC-YRcppBNAw_Tont_4tM");
  const legacyAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacyAnonKey) allowedApiKeys.push(legacyAnonKey);
  if (!suppliedApiKey || !allowedApiKeys.includes(suppliedApiKey)) {
    return jsonResponse({ error: "A valid storefront API key is required." }, 401);
  }
  if (!(req.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Content-Type must be application/json." }, 415);
  }
  const length = Number(req.headers.get("content-length") || "0");
  if (length > 16_384) return jsonResponse({ error: "Request is too large." }, 413);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  let secretKey: string | undefined;
  try {
    const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
    if (raw) {
      const parsed = JSON.parse(raw);
      secretKey = parsed["default"] || Object.values(parsed).find((value): value is string => typeof value === "string");
    }
  } catch (error) {
    console.error("Could not parse Supabase secret-key environment variable:", error);
  }
  // Backward-compatible fallback for projects still exposing the legacy service-role key.
  secretKey ||= Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !secretKey) {
    console.error("Supabase URL or default secret key is unavailable.");
    return jsonResponse({ error: "Checkout is temporarily unavailable." }, 500);
  }

  // Use only Cloudflare's client-IP header. Do not fall back to caller-influenced
  // forwarding headers when the trusted edge header is absent.
  const clientIp = (req.headers.get("cf-connecting-ip") || "").trim();
  if (!clientIp || clientIp.length > 64 || clientIp.includes(",")) {
    console.error("Trusted client IP header is missing or malformed.");
    return jsonResponse({ error: "Checkout is temporarily unavailable." }, 503);
  }

  try {
    const ipHash = await sha256(clientIp);
    const rate = await rpc<boolean>(supabaseUrl, secretKey, "allow_checkout_attempt", { p_ip_hash: ipHash });
    if (rate.error) return jsonResponse({ error: "Checkout is temporarily unavailable." }, 503);
    if (rate.data !== true) return jsonResponse({ error: "Too many attempts. Please try again in 10 minutes." }, 429);

    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).length > 16_384) return jsonResponse({ error: "Request is too large." }, 413);
    let payload: unknown;
    try { payload = JSON.parse(rawBody); } catch { return jsonResponse({ error: "Invalid JSON request." }, 400); }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return jsonResponse({ error: "Invalid order details." }, 400);
    }

    const result = await rpc<unknown>(supabaseUrl, secretKey, "create_order_atomic", { p_payload: payload });
    if (result.error) {
      console.warn("Order creation rejected:", result.error);
      const message = result.error.includes("valid customer and delivery details")
        ? "يرجى مراجعة الاسم ورقم الهاتف والبريد الإلكتروني والمدينة والعنوان؛ تأكد من صحة البريد واكتمال جميع البيانات."
        : result.error.includes("Insufficient stock")
          ? "الكمية المطلوبة غير متوفرة حالياً. حدّث السلة وحاول بكمية أقل."
          : result.error.includes("selected size")
            ? "المقاس المحدد لم يعد متاحاً. اختر مقاساً آخر."
            : result.error.includes("selected color")
              ? "اللون المحدد لم يعد متاحاً. اختر لوناً آخر."
              : result.error.includes("no longer available")
                ? "أحد المنتجات لم يعد متاحاً. حدّث الصفحة ثم حاول مرة أخرى."
                : result.error;
      return jsonResponse({ success: false, error: message }, 200);
    }
    return jsonResponse(result.data, 200);
  } catch (error) {
    console.error("Unexpected checkout error:", error);
    return jsonResponse({ error: "Checkout is temporarily unavailable." }, 500);
  }
});