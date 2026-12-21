// Saves form submissions to Supabase (Postgres) when configured, and sends the email
// notification in the background. Without a database it falls back to email-only delivery.
const FORMS = (() => {
  const db = SITE.database || {};
  const dbReady = Boolean(db.url && db.anonKey);

  async function insertRow(table, row) {
    const res = await fetch(`${db.url.replace(/\/$/, "")}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: db.anonKey,
        Authorization: `Bearer ${db.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  }

  function sendEmail(payload, wait) {
    const request = fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SITE.formEmail || SITE.email)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _template: "table", ...payload }),
      keepalive: true,
    });
    if (!wait) {
      request.catch(() => {});
      return Promise.resolve();
    }
    return request.then(async (res) => {
      const json = await res.json().catch(() => ({}));
      if (!res.ok || String(json.success) === "false") throw new Error(json.message);
    });
  }

  async function submit({ table, row, email }) {
    if (dbReady) {
      try {
        await insertRow(table, row);
        sendEmail(email, false);
        return;
      } catch (err) {
        console.error("Database insert failed, falling back to email delivery:", err);
      }
    }
    await sendEmail(email, true);
  }

  return { submit };
})();
