export function createHeartEngine(options = {}) {
  const {
    endpoint = "https://magic-scripts-online.vercel.app/heart",
    timeoutMs = 5000,
    allowRemoteScripts = false,
    cache = "no-store",
    onReady = null,
    onError = null,
  } = options;

  let controller = null;
  let disposed = false;
  const injectedNodes = [];

  async function load() {
    if (disposed) return { ok: false, reason: "disposed" };

    controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(endpoint, {
        cache,
        signal: controller.signal,
        headers: { Accept: "application/json, text/html" },
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";

      if (contentType.includes("application/json")) {
        const data = await response.json();
        if (typeof onReady === "function") onReady({ mode: "json", data });
        return { ok: true, mode: "json", data };
      }

      const html = await response.text();
      if (!allowRemoteScripts) {
        const payload = { mode: "fetched-only", size: html.length };
        if (typeof onReady === "function") onReady(payload);
        return { ok: true, ...payload };
      }

      const doc = new DOMParser().parseFromString(html, "text/html");
      const scripts = [...doc.querySelectorAll("script")];

      for (const oldScript of scripts) {
        if (disposed) break;
        const scriptEl = document.createElement("script");
        scriptEl.dataset.magicHeart = "true";
        if (oldScript.src) {
          scriptEl.src = oldScript.src;
          scriptEl.async = true;
        } else {
          scriptEl.textContent = oldScript.textContent || "";
        }
        document.body.appendChild(scriptEl);
        injectedNodes.push(scriptEl);
      }

      const result = { mode: "scripts", count: scripts.length };
      if (typeof onReady === "function") onReady(result);
      return { ok: true, ...result };
    } catch (error) {
      if (typeof onError === "function") onError(error);
      return { ok: false, error };
    } finally {
      clearTimeout(timer);
    }
  }

  function destroy() {
    disposed = true;
    controller?.abort();
    while (injectedNodes.length) {
      const node = injectedNodes.pop();
      try { node.remove(); } catch (_) {}
    }
  }

  return { load, destroy };
}

export default createHeartEngine;
