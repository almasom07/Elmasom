import "jsr:@supabase/functions-js/edge-runtime.d.ts";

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

function jsonResponse(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeadersFor(origin), "Content-Type": "application/json" },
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
  const respond = (body: unknown, status = 200) => jsonResponse(body, status, origin);
  if (origin && !allowedOrigins.has(origin)) {
    return new Response("Origin not allowed.", { status: 403 });
  }
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeadersFor(origin) });
  
  if (req.method !== "POST") return respond({ error: "Method not allowed." }, 405);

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
    return respond({ error: "A valid storefront API key is required." }, 401);
  }
  if (!(req.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return respond({ error: "Content-Type must be application/json." }, 415);
  }
  const length = Number(req.headers.get("content-length") || "0");
  if (length > 16_384) return respond({ error: "Request is too large." }, 413);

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
    return respond({ error: "Checkout is temporarily unavailable." }, 500);
  }

  // Use only Cloudflare's client-IP header. Do not fall back to caller-influenced
  // forwarding headers when the trusted edge header is absent.
  const clientIp = (req.headers.get("cf-connecting-ip") || "").trim();
  if (!clientIp || clientIp.length > 64 || clientIp.includes(",")) {
    console.error("Trusted client IP header is missing or malformed.");
    return respond({ error: "Checkout is temporarily unavailable." }, 503);
  }

  try {
    const ipHash = await sha256(clientIp);
    const rate = await rpc<boolean>(supabaseUrl, secretKey, "allow_checkout_attempt", { p_ip_hash: ipHash });
    if (rate.error) return respond({ error: "Checkout is temporarily unavailable." }, 503);
    if (rate.data !== true) return respond({ error: "Too many attempts. Please try again in 10 minutes." }, 429);

    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).length > 16_384) return respond({ error: "Request is too large." }, 413);
    let payload: unknown;
    try { payload = JSON.parse(rawBody); } catch { return respond({ error: "Invalid JSON request." }, 400); }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return respond({ error: "Invalid order details." }, 400);
    }

    // Optional customer accounts: derive the customer id from a verified Supabase access token.
    // Never trust a customer_id supplied in the checkout JSON.
    const trustedPayload = payload as Record<string, unknown>;
    delete trustedPayload.customer_id;
    delete trustedPayload.auth_user_id;
    const authorization = req.headers.get("authorization") || "";
    if (authorization) {
      if (!authorization.startsWith("Bearer ")) {
        return respond({ error: "Invalid customer session." }, 401);
      }
      const bearerToken = authorization.slice(7).trim();
      // Some Supabase client configurations send the public API key as the default
      // bearer for anonymous requests. Treat that as guest checkout, not a user session.
      if (bearerToken && bearerToken !== suppliedApiKey) {
        const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
          headers: { apikey: suppliedApiKey, Authorization: authorization },
          signal: AbortSignal.timeout(8000),
        });
        if (!authResponse.ok) {
          return respond({ error: "Customer session expired. Please sign in again or continue as a guest." }, 401);
        }
        const authUser = await authResponse.json().catch(() => null);
        const verifiedUserId = typeof authUser?.id === "string" ? authUser.id : "";
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(verifiedUserId)) {
          return respond({ error: "Could not verify customer account." }, 401);
        }
        // Administrator sessions are not customer accounts. Keep admin test orders as guest orders.
        const roleResponse = await fetch(
          `${supabaseUrl}/rest/v1/user_roles?select=role&user_id=eq.${encodeURIComponent(verifiedUserId)}&role=eq.admin`,
          {
            headers: {
              apikey: secretKey,
              Authorization: `Bearer ${secretKey}`,
              Accept: "application/json",
            },
            signal: AbortSignal.timeout(8000),
          },
        );
        if (!roleResponse.ok) {
          console.error("Could not verify customer role before checkout:", roleResponse.status);
          return respond({ error: "Checkout is temporarily unavailable. Please try again." }, 503);
        }
        const roleRows = await roleResponse.json().catch(() => []);
        const isAdministrator = Array.isArray(roleRows) && roleRows.some((row) => row?.role === "admin");
        if (!isAdministrator) trustedPayload.auth_user_id = verifiedUserId;
      }
    }

    const result = await rpc<unknown>(supabaseUrl, secretKey, "create_order_atomic", { p_payload: trustedPayload });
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
      return respond({ success: false, error: message }, 200);
    }
    const orderPayload = payload as Record<string, unknown>;
    // Best-effort order email: mail failure must never undo a committed order.
    const orderResult = result.data as Record<string, unknown> | null;
    if (orderResult && orderResult.success === true) {
      const mailUrl = Deno.env.get("MAIL_BRIDGE_URL") || "";
      const mailToken = Deno.env.get("MAIL_BRIDGE_TOKEN") || "";
      let validMailUrl = false;
      try {
        const parsedUrl = new URL(mailUrl);
        const parts = parsedUrl.pathname.split("/");
        validMailUrl = parsedUrl.protocol === "https:" &&
          parsedUrl.hostname === "script.google.com" &&
          parts.length === 5 && parts[1] === "macros" &&
          parts[2] === "s" && parts[4] === "exec";
      } catch { /* Missing or invalid mail configuration is non-fatal. */ }
      if (validMailUrl && mailToken) {
        try {
          const mailResponse = await fetch(mailUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              token: mailToken,
              event_id: `order-created-${String(orderResult.order_id || orderPayload.client_request_id)}`,
              event: "order_created",
              order: {
                order_number: String(orderResult.order_number || ""),
                total_usd: String(orderResult.total_usd ?? ""),
                status: "pending",
              },
              customer: {
                name: String(orderPayload.customer_name || "عميلنا الكريم"),
                email: String(orderPayload.customer_email || ""),
              },
            }),
            signal: AbortSignal.timeout(10000),
          });
          const mailResult = await mailResponse.json().catch(() => null);
          if (!mailResponse.ok || mailResult?.ok !== true) {
            console.error("Order-created email was not confirmed by the mail bridge.");
          }
        } catch (mailError) {
          console.error("Order-created email delivery failed; checkout remains successful.", mailError);
        }
      } else {
        console.error("Order-created email skipped: mail bridge configuration is missing or invalid.");
      }
    }
    return respond(result.data, 200);
  } catch (error) {
    console.error("Unexpected checkout error:", error);
    return respond({ error: "Checkout is temporarily unavailable." }, 500);
  }
});