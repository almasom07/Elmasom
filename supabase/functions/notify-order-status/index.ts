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
  if (!authorization.startsWith("Bearer ")) {
    return respond({ error: "A signed-in admin session is required." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  let anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!anonKey) {
    try {
      const publishableKeys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
      if (publishableKeys && typeof publishableKeys === "object") {
        anonKey = publishableKeys.default || Object.values(publishableKeys).find((value): value is string => typeof value === "string") || "";
      }
    } catch (error) {
      console.error("Could not parse publishable API keys.", error);
    }
  }
  const configuredMailUrl = Deno.env.get("MAIL_BRIDGE_URL") || "";
  // Accept a plain URL or a Markdown-wrapped URL from a misformatted secret.
  const extractedMailUrl = configuredMailUrl.match(/https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/i)?.[0];
  const mailUrl = extractedMailUrl || configuredMailUrl.trim();
  let mailUrlIsValid = false;
  try {
    const parsedMailUrl = new URL(mailUrl);
    mailUrlIsValid = parsedMailUrl.protocol === "https:" &&
      parsedMailUrl.hostname === "script.google.com" &&
      /^\/macros\/s\/[^/]+\/exec$/.test(parsedMailUrl.pathname);
  } catch { /* Invalid or empty configuration is rejected below. */ }
  const mailToken = Deno.env.get("MAIL_BRIDGE_TOKEN");
  if (!supabaseUrl || !anonKey || !mailUrlIsValid || !mailToken) {
    console.error("Status mail function is missing required configuration.");
    return respond({ error: "Mail notification is not configured." }, 503);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) return respond({ error: "Invalid admin session." }, 401);

    const { data: isAdmin, error: adminError } = await userClient.rpc("is_admin");
    if (adminError || isAdmin !== true) return respond({ error: "Admin access required." }, 403);

    const body = await req.json().catch(() => null);

    // Admin-only self-test: send a status-style test message to the signed-in
    // administrator and store inboxes without reading or changing any order.
    if (body && body.test === true) {
      const testId = typeof body.test_id === "string" ? body.test_id : "";
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(testId)) {
        return respond({ error: "A valid test_id is required." }, 400);
      }
      const adminEmail = userData.user.email;
      if (!adminEmail) return respond({ error: "Admin email is unavailable." }, 400);

      const testEventId = `status-self-test-${userData.user.id}-${testId}`;
      const testResponse = await fetch(mailUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: mailToken,
          event_id: testEventId,
          event: "order_status_updated",
          order: {
            order_number: "TEST-STATUS",
            total_usd: "0.00",
            status: "confirmed",
          },
          customer: {
            name: "Elmasom Admin Test",
            email: adminEmail,
          },
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!testResponse.ok) return respond({ error: "Mail bridge rejected the status test." }, 502);
      const testResult = await testResponse.json().catch(() => null);
      if (!testResult || testResult.ok !== true) {
        return respond({ error: "Mail bridge did not confirm the status test." }, 502);
      }
      return respond({ ok: true, test: true });
    }

    const orderId = body && typeof body.order_id === "string" ? body.order_id : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId)) {
      return respond({ error: "A valid order_id is required." }, 400);
    }

    const { data: order, error: orderError } = await userClient
      .from("orders")
      .select("id,order_number,status,total_usd,customer_name,customer_email,updated_at")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError || !order) return respond({ error: "Order not found or not accessible." }, 404);
    if (!["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].includes(order.status)) {
      return respond({ error: "Unsupported order status." }, 400);
    }
    if (!order.customer_email) return respond({ ok: true, skipped: "Customer email is missing." });

    const eventId = `order-status-${order.id}-${order.status}-${order.updated_at || "unknown"}`;
    const response = await fetch(mailUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: mailToken,
        event_id: eventId,
        event: "order_status_updated",
        order: {
          order_number: order.order_number,
          total_usd: order.total_usd,
          status: order.status,
        },
        customer: {
          name: order.customer_name,
          email: order.customer_email,
        },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error("Mail bridge returned HTTP", response.status);
      return respond({ error: "Mail provider rejected the notification." }, 502);
    }
    const result = await response.json().catch(() => null);
    if (!result || result.ok !== true) {
      console.error("Mail bridge did not confirm the notification.");
      return respond({ error: "Mail provider did not confirm the notification." }, 502);
    }
    return respond({ ok: true });
  } catch (error) {
    console.error("Order status notification failed:", error);
    return respond({ error: "Could not send order status notification." }, 500);
  }
});