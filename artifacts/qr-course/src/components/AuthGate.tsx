import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { LogIn, Search } from "lucide-react";
import { useAuthUser, signInWithGoogle } from "@/components/AuthWidget";

export const ADMIN_EMAIL = "johnmichaelkuczynski@gmail.com";

// Routes that require Google sign-in in production: the parts of the app
// where the student submits work and gets feedback/grades back.
const FEEDBACK_ROUTE_PREFIXES = [
  "/assignments",
  "/grades",
  "/reasoning",
  "/practice",
];

function isFeedbackRoute(path: string): boolean {
  return FEEDBACK_ROUTE_PREFIXES.some(
    (p) => path === p || path.startsWith(p + "/"),
  );
}

function SignInWall() {
  const qc = useQueryClient();

  // While the wall is showing, re-check the session every few seconds so
  // that signing in from another tab (e.g. when the app runs inside the
  // workspace preview) lets the user through without a manual refresh.
  useEffect(() => {
    const t = setInterval(() => {
      qc.invalidateQueries({ queryKey: ["auth-user"] });
    }, 3000);
    return () => clearInterval(t);
  }, [qc]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-6">
      <div className="w-full max-w-md text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-primary-foreground">
            <Search className="w-5 h-5" />
          </div>
          <span className="font-serif font-semibold text-2xl tracking-tight">
            Basic AI
          </span>
        </div>
        <h1 className="font-serif text-3xl font-semibold mb-3">
          Sign in to continue
        </h1>
        <p className="text-muted-foreground mb-8">
          Sign in with your Google account to submit work and get feedback,
          grades, and practice results.
        </p>
        <button
          onClick={signInWithGoogle}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-base font-medium bg-primary text-primary-foreground hover:opacity-90"
          data-testid="button-signin-wall"
        >
          <LogIn className="w-5 h-5" />
          Sign in with Google
        </button>
        <p className="text-xs text-muted-foreground mt-6">
          If sign-in opens in a new tab, complete it there — this page will
          let you in automatically.
        </p>
      </div>
    </div>
  );
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data, isLoading } = useAuthUser();

  // Development workspace: no login wall anywhere.
  if (import.meta.env.DEV) {
    return <>{children}</>;
  }

  // Production: only feedback features (assignments, grades, reasoning,
  // practice) require sign-in. Everything else is open.
  if (!isFeedbackRoute(location)) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-sm">Loading…</div>
      </div>
    );
  }

  if (!data?.authenticated) {
    return <SignInWall />;
  }

  return <>{children}</>;
}
