import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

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
