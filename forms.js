// Sends form submissions to email via FormSubmit without making the visitor wait.
// Each submission is queued in localStorage first, then delivered in the background;
// anything that fails is retried on the next page load or when the connection returns.
const FORMS = (() => {
  const KEY = "form-outbox";
  const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(SITE.formEmail || SITE.email)}`;
  const inFlight = new Set();

  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  };
  const save = (items) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  };
  const remove = (id) => save(load().filter((item) => item.id !== id));

  async function deliver(item) {
    if (inFlight.has(item.id)) return;
    inFlight.add(item.id);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _template: "table", ...item.payload }),
        keepalive: true,
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && String(json.success) !== "false") remove(item.id);
    } catch (err) {
      console.warn("Form delivery will be retried:", err);
    } finally {
      inFlight.delete(item.id);
    }
  }

  const flush = () => load().forEach(deliver);

  function submit(payload) {
    const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, payload };
    save([...load(), item]);
    deliver(item);
  }

  flush();
  window.addEventListener("online", flush);

  return { submit };
})();
