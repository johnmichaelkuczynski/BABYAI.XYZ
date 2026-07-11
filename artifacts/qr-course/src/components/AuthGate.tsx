import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LogIn, Search } from "lucide-react";
import { useAuthUser, signInWithGoogle } from "@/components/AuthWidget";

export const ADMIN_EMAIL = "johnmichaelkuczynski@gmail.com";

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
          This course requires a Google account. Sign in to access the
          lessons, tutor, practice, and assignments.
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
  const { data, isLoading } = useAuthUser();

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
