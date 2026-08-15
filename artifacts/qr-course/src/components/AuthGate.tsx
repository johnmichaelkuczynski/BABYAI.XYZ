import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LogIn, Search } from "lucide-react";
import { signInWithGoogle } from "@/components/AuthWidget";

export const ADMIN_EMAIL = "johnmichaelkuczynski@gmail.com";

// ---------------------------------------------------------------------------
// Free-sample login prompt.
//
// There is NO login wall: anyone can browse and use the whole site. But once
// an anonymous visitor generates more than a free sample of AI output
// (~two paragraphs), the server answers AI requests with
// 401 { code: "login_required" } — and this overlay asks them to sign in
// with Google before generating more.
// ---------------------------------------------------------------------------

const LOGIN_REQUIRED_EVENT = "basicai:login-required";

export function emitLoginRequired() {
  window.dispatchEvent(new Event(LOGIN_REQUIRED_EVENT));
}

/** Call with an API error (or Response) to trigger the sign-in prompt when
 * the server says the free sample is used up. Returns true if triggered. */
export function maybeLoginRequired(err: unknown): boolean {
  const status =
    typeof err === "object" && err !== null && "status" in err
      ? (err as { status?: unknown }).status
      : undefined;
  const data =
    typeof err === "object" && err !== null && "data" in err
      ? (err as { data?: unknown }).data
      : undefined;
  const code =
    typeof data === "object" && data !== null && "code" in data
      ? (data as { code?: unknown }).code
      : undefined;
  if (status === 401 && code === "login_required") {
    emitLoginRequired();
    return true;
  }
  return false;
}

export function LoginRequiredOverlay() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();

  useEffect(() => {
    const onEvent = () => setOpen(true);
    window.addEventListener(LOGIN_REQUIRED_EVENT, onEvent);
    return () => window.removeEventListener(LOGIN_REQUIRED_EVENT, onEvent);
  }, []);

  // While the prompt is open, poll the session so signing in from another
  // tab (workspace preview) dismisses it automatically.
  useEffect(() => {
    if (!open) return;
    const t = setInterval(async () => {
      qc.invalidateQueries({ queryKey: ["auth-user"] });
      try {
        const base = import.meta.env.BASE_URL.replace(/\/$/, "");
        const res = await fetch(`${base}/api/auth/user`, {
          credentials: "include",
        });
        const data = (await res.json()) as { authenticated?: boolean };
        if (data?.authenticated) setOpen(false);
      } catch {
        /* keep polling */
      }
    }, 3000);
    return () => clearInterval(t);
  }, [open, qc]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-6">
      <div className="w-full max-w-md rounded-lg border border-border bg-background p-8 text-center shadow-xl">
        <div className="flex items-center justify-center gap-3 mb-5">
          <div className="w-9 h-9 bg-primary rounded-md flex items-center justify-center text-primary-foreground">
            <Search className="w-4 h-4" />
          </div>
          <span className="font-serif font-semibold text-xl tracking-tight">
            Basic AI
          </span>
        </div>
        <h1 className="font-serif text-2xl font-semibold mb-2">
          Enjoying the course?
        </h1>
        <p className="text-muted-foreground mb-6 text-sm">
          You've used your free sample of the AI tutor, practice, and grading.
          Sign in with Google — it's free — to keep going.
        </p>
        <button
          onClick={signInWithGoogle}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-base font-medium bg-primary text-primary-foreground hover:opacity-90"
          data-testid="button-signin-required"
        >
          <LogIn className="w-5 h-5" />
          Sign in with Google
        </button>
        <p className="text-xs text-muted-foreground mt-5">
          If sign-in opens in a new tab, complete it there — this prompt will
          clear automatically. You can keep reading the lessons meanwhile.
        </p>
        <button
          onClick={() => setOpen(false)}
          className="mt-4 text-xs text-muted-foreground underline hover:text-foreground"
          data-testid="button-signin-later"
        >
          Keep browsing without AI features
        </button>
      </div>
    </div>
  );
}
