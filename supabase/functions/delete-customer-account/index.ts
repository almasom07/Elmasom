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

function readKeyMap(raw: string | undefined): string {
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      const value = parsed.default || Object.values(parsed).find((v) => typeof v === "string");
      return typeof value === "string" ? value : "";
    }
  } catch { /* Fall back to legacy environment variables. */ }
  return "";
}

async function recordDeletionEvent(
  adminClient: ReturnType<typeof createClient>,
  eventType: "account_deleted" | "account_deletion_failed" | "account_deletion_rejected",
  status: "success" | "failed" | "rejected",
  reasonCode: string | null = null,
) {
  const { data, error } = await adminClient
    .from("account_deletion_events")
    .insert({
      event_type: eventType,
      status,
      reason_code: reasonCode,
      details: { source: "customer_self_service", email_notification: "pending" },
    })
    .select("id,event_ref,created_at")
    .single();

  if (error || !data) {
    console.error("Could not persist account deletion audit event:", error?.message || "No row returned");
    return null;
  }
  return data;
}

async function notifyStore(
  adminClient: ReturnType<typeof createClient>,
  event: "account_deleted" | "account_deletion_failed" | "account_deletion_rejected",
  status: "success" | "failed" | "rejected",
  reasonCode: string | null,
  eventRow: { id: string; event_ref: string; created_at: string } | null,
) {
  if (!eventRow) return "not_sent_audit_missing";

  const configuredUrl = Deno.env.get("MAIL_BRIDGE_URL") || "";
  const mailUrl = configuredUrl.match(/https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/i)?.[0] || configuredUrl.trim();
  const token = Deno.env.get("MAIL_BRIDGE_TOKEN") || "";
  let validUrl = false;
  try {
    const parsed = new URL(mailUrl);
    validUrl = parsed.protocol === "https:" && parsed.hostname === "script.google.com" &&
      /^\/macros\/s\/[^/]+\/exec$/.test(parsed.pathname);
  } catch { /* Invalid URL is handled as an unavailable mail bridge. */ }

  if (!validUrl || !token) {
    await adminClient.from("account_deletion_events").update({
      details: { source: "customer_self_service", email_notification: "not_configured" },
    }).eq("id", eventRow.id);
    return "not_configured";
  }

  try {
    const response = await fetch(mailUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        event_id: `account-deletion-${eventRow.event_ref}`,
        event,
        // Keep fields at the top level to match the deployed Apps Script bridge.
        reference: eventRow.event_ref,
        status,
        reason_code: reasonCode || "",
        created_at: eventRow.created_at,
        // Retain the nested object for forward/backward compatibility.
        deletion: {
          reference: eventRow.event_ref,
          status,
          reason_code: reasonCode || "",
          occurred_at: eventRow.created_at,
        },
      }),
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json().catch(() => null);
    const sent = response.ok && result?.ok === true;
    await adminClient.from("account_deletion_events").update({
      details: {
        source: "customer_self_service",
        email_notification: sent ? "sent" : "failed",
      },
    }).eq("id", eventRow.id);
    if (!sent) console.error("Account deletion email bridge did not confirm delivery.");
    return sent ? "sent" : "failed";
  } catch (error) {
    console.error("Account deletion email notification failed:", error);
    await adminClient.from("account_deletion_events").update({
      details: { source: "customer_self_service", email_notification: "failed" },
    }).eq("id", eventRow.id);
    return "failed";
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

  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) {
    return respond({ error: "Please sign in to request account deletion." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || readKeyMap(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"));
  const secretKey = readKeyMap(Deno.env.get("SUPABASE_SECRET_KEYS")) || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

  if (!supabaseUrl || !anonKey || !secretKey) {
    console.error("Account deletion function is missing required Supabase configuration.");
    return respond({ error: "Account deletion is temporarily unavailable. Please contact support." }, 503);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const adminClient = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: userData, error: userError } = await userClient.auth.getUser();
    const user = userData?.user;
    if (userError || !user?.id) return respond({ error: "Your session is invalid or expired. Sign in again." }, 401);

    const { data: adminRole, error: roleError } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError) {
      console.error("Could not verify account role:", roleError.message);
      return respond({ error: "Could not verify this account. Please contact support." }, 503);
    }
    if (adminRole) {
      const eventRow = await recordDeletionEvent(adminClient, "account_deletion_rejected", "rejected", "ADMIN_ACCOUNT_PROTECTED");
      await notifyStore(adminClient, "account_deletion_rejected", "rejected", "ADMIN_ACCOUNT_PROTECTED", eventRow);
      return respond({ error: "Store administrator accounts cannot be deleted through the customer flow." }, 403);
    }

    const { error: anonymizeError } = await adminClient.rpc("process_customer_account_deletion", {
      p_user_id: user.id,
    });

    if (anonymizeError) {
      if (anonymizeError.message?.includes("ACCOUNT_HAS_ACTIVE_ORDERS")) {
        const eventRow = await recordDeletionEvent(adminClient, "account_deletion_rejected", "rejected", "ACCOUNT_HAS_ACTIVE_ORDERS");
        await notifyStore(adminClient, "account_deletion_rejected", "rejected", "ACCOUNT_HAS_ACTIVE_ORDERS", eventRow);
        return respond({
          error: "Your account has an order that is still being processed. Please wait until all orders are delivered or cancelled, then submit the deletion request again.",
          code: "ACCOUNT_HAS_ACTIVE_ORDERS",
        }, 409);
      }
      console.error("Could not prepare account data for deletion:", anonymizeError.message);
      const eventRow = await recordDeletionEvent(adminClient, "account_deletion_failed", "failed", "DATA_MINIMIZATION_FAILED");
      await notifyStore(adminClient, "account_deletion_failed", "failed", "DATA_MINIMIZATION_FAILED", eventRow);
      return respond({ error: "We could not safely prepare your account data for deletion. No account was deleted. Please contact support." }, 500);
    }

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id, false);
    if (deleteError) {
      console.error("Auth user deletion failed after data minimization:", deleteError.message);
      const eventRow = await recordDeletionEvent(adminClient, "account_deletion_failed", "failed", "AUTH_DELETE_RETRY_REQUIRED");
      await notifyStore(adminClient, "account_deletion_failed", "failed", "AUTH_DELETE_RETRY_REQUIRED", eventRow);
      return respond({
        error: "Your personal order details have been anonymized, but the sign-in account could not yet be removed. Please contact support so we can complete the request.",
        code: "AUTH_DELETE_RETRY_REQUIRED",
      }, 503);
    }

    const eventRow = await recordDeletionEvent(adminClient, "account_deleted", "success");
    const emailNotification = await notifyStore(adminClient, "account_deleted", "success", null, eventRow);

    return respond({
      ok: true,
      message: "Your Elmasom account has been deleted. Limited transaction records may remain in anonymized form where necessary.",
      reference: eventRow?.event_ref || null,
      adminNotification: emailNotification,
    });
  } catch (error) {
    console.error("Unexpected account deletion error:", error);
    return respond({ error: "Account deletion could not be completed. Please contact support." }, 500);
  }
});
