// worker/index.js
// Serves the SPA assets and exposes /api/notify for Telegram forwarding.

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // ---- API routes (must be listed in wrangler.jsonc -> run_worker_first) ----
    if (url.pathname === "/api/notify") {
      if (request.method === "OPTIONS") return corsPreflight(request);
      if (request.method !== "POST") {
        return json({ ok: false, error: "Method not allowed" }, 405, request);
      }
      return handleNotify(request, env);
    }

    if (url.pathname === "/api/health") {
      return json(
        {
          ok: true,
          telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID),
        },
        200,
        request
      );
    }

    // ---- Everything else: your static site ----
    return env.ASSETS.fetch(request);
  },
};

async function handleNotify(request, env) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return json(
      { ok: false, error: "Telegram is not configured (missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID)" },
      500,
      request
    );
  }

  let app;
  try {
    app = await request.json();
  } catch {
    return json({ ok: false, error: "Request body must be valid JSON" }, 400, request);
  }

  const text = buildMessage(app);

  let tg;
  try {
    tg = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );
  } catch (err) {
    return json({ ok: false, error: `Could not reach Telegram: ${err.message}` }, 502, request);
  }

  const result = await tg.json().catch(() => ({}));

  if (!tg.ok) {
    return json(
      {
        ok: false,
        error: result.description || `Telegram returned HTTP ${tg.status}`,
        telegram: result,
      },
      502,
      request
    );
  }

  return json({ ok: true, messageId: result.result?.message_id ?? null }, 200, request);
}

// Builds the Telegram message. Adjust the field names to match your form.
function buildMessage(app = {}) {
  const esc = (v) =>
    String(v ?? "-")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const lines = [
    "📥 <b>New application for approval</b>",
    "",
    `<b>Name:</b> ${esc(app.name ?? app.fullName ?? app.applicantName)}`,
    `<b>Application ID:</b> ${esc(app.id ?? app.applicationId ?? app.ref)}`,
    `<b>Type:</b> ${esc(app.type ?? app.category ?? app.applicationType)}`,
    `<b>Department:</b> ${esc(app.department ?? app.dept)}`,
    `<b>Submitted:</b> ${esc(app.submittedAt ?? new Date().toISOString())}`,
  ];

  if (app.notes ?? app.description ?? app.remarks) {
    lines.push("", `<b>Details:</b> ${esc(app.notes ?? app.description ?? app.remarks)}`);
  }

  const text = lines.join("\n");
  // Telegram hard limit is 4096 characters per message.
  return text.length > 4000 ? `${text.slice(0, 3990)}\n…(truncated)` : text;
}

function json(body, status = 200, request) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(request),
    },
  });
}

function corsPreflight(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

// Same-origin calls don't need CORS, but this keeps preview URLs working.
function corsHeaders(request) {
  const origin = request?.headers.get("Origin");
  if (!origin) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}
