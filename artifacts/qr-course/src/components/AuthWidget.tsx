import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogIn, LogOut } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

type AuthUser = {
  id: number;
  username: string;
  email: string | null;
  displayName: string | null;
};

type AuthState = {
  authenticated: boolean;
  user: AuthUser | null;
};

export function useAuthUser() {
  return useQuery<AuthState>({
    queryKey: ["auth-user"],
    queryFn: async () => {
      const res = await fetch(`${basePath}/api/auth/user`, {
        credentials: "include",
      });
      if (!res.ok) return { authenticated: false, user: null };
      return (await res.json()) as AuthState;
    },
    staleTime: 60_000,
    retry: false,
  });
}

export function signInWithGoogle() {
  const url = `${basePath}/api/auth/google`;
  // Google refuses to render its sign-in page inside an embedded frame
  // (e.g. the Replit workspace preview) — it returns a 403 that takes over
  // the preview. When embedded, open the OAuth flow in a real browser tab
  // instead so the preview is never navigated away.
  const isEmbedded = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();
  if (isEmbedded) {
    window.open(url, "_blank", "noopener");
  } else {
    window.location.href = url;
  }
}

export function AuthWidget() {
  const { data, isLoading } = useAuthUser();
  const qc = useQueryClient();

  async function handleSignOut() {
    try {
      await fetch(`${basePath}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      await qc.invalidateQueries({ queryKey: ["auth-user"] });
    }
  }

  if (isLoading) return null;

  if (data?.authenticated && data.user) {
    const label = data.user.displayName || data.user.email || data.user.username;
    return (
      <div className="flex items-center gap-2">
        <span
          className="text-sm text-muted-foreground max-w-[180px] truncate"
          title={data.user.email ?? undefined}
          data-testid="text-auth-user"
        >
          {label}
        </span>
        <button
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium border border-border hover:bg-secondary"
          data-testid="button-sign-out"
          title="Sign out of Google login"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={signInWithGoogle}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium border border-border hover:bg-secondary"
      data-testid="button-sign-in-google"
      title="Sign in with your Google account"
    >
      <LogIn className="w-4 h-4" />
      Sign in with Google
    </button>
  );
}
