import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Anonymous unique-visitor ping (no login needed): a random id per browser,
// reported once per tab session. Powers the owner-only visitor count.
try {
  const KEY = "basicai_visitor_id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  if (!sessionStorage.getItem("basicai_visit_pinged")) {
    sessionStorage.setItem("basicai_visit_pinged", "1");
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    fetch(`${base}/api/visit`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ visitorId: id }),
      credentials: "include",
    }).catch(() => {});
  }
} catch {
  /* tracking must never break the app */
}

// The site is reachable at two spellings of the custom domain. Google
// sign-in is registered for the full spelling only, so forward visitors
// from the alternate spelling to the canonical domain (preserving path).
const CANONICAL_HOST = "babyartificialintelligence.xyz";
const ALT_HOSTS = new Set([
  "babyartificialintellience.xyz",
  "www.babyartificialintellience.xyz",
]);
if (ALT_HOSTS.has(window.location.hostname.toLowerCase())) {
  window.location.replace(
    `https://${CANONICAL_HOST}${window.location.pathname}${window.location.search}${window.location.hash}`
  );
} else {
  createRoot(document.getElementById("root")!).render(<App />);
}
