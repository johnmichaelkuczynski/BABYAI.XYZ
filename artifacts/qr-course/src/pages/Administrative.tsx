import { useQuery } from "@tanstack/react-query";
import { BarChart3, Users } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { useAdminMode } from "@/lib/adminMode";

type VisitorStats = {
  allTime: number;
  last24Hours: number;
  lastWeek: number;
  lastMonth: number;
  lastYear: number;
};

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function useUniqueVisitors(enabled: boolean) {
  return useQuery<VisitorStats>({
    queryKey: ["admin-unique-visitors"],
    enabled,
    queryFn: async () => {
      const response = await fetch(`${basePath}/api/admin/unique-visitors`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<VisitorStats>;
    },
  });
}

export default function Administrative() {
  const [adminMode, setAdminMode] = useAdminMode();
  const { data, isLoading, error } = useUniqueVisitors(adminMode);

  if (!adminMode) {
    return (
      <Layout>
        <div className="p-8 max-w-3xl mx-auto w-full flex flex-col gap-6">
          <h1 className="text-3xl font-serif font-bold text-primary">
            Administrative
          </h1>
          <p className="text-muted-foreground">
            Enable administrator mode to view the course’s anonymous visitor
            analytics. No account or sign-in is required.
          </p>
          <div>
            <Button onClick={() => setAdminMode(true)} data-testid="button-enable-admin-analytics">
              Enable administrator mode
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const cards = [
    ["All time", data?.allTime],
    ["Last 24 hours", data?.last24Hours],
    ["Last week", data?.lastWeek],
    ["Last month", data?.lastMonth],
    ["Last year", data?.lastYear],
  ];

  return (
    <Layout>
      <div className="p-8 max-w-6xl mx-auto w-full flex flex-col gap-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-primary" />
              <h1 className="text-3xl font-serif font-bold text-primary">
                Administrative
              </h1>
            </div>
            <p className="text-muted-foreground mt-2">
              Anonymous visitor activity for the course website.
            </p>
          </div>
          <Button variant="outline" onClick={() => setAdminMode(false)}>
            Turn off admin mode
          </Button>
        </div>

        <section className="rounded-lg border border-border p-6">
          <div className="flex items-center gap-2 mb-5">
            <Users className="w-5 h-5" />
            <h2 className="font-serif text-xl">Unique visitors</h2>
          </div>

          {isLoading && (
            <p className="text-sm text-muted-foreground">Loading visitor activity…</p>
          )}
          {error && (
            <p className="text-sm text-destructive">
              Visitor activity could not be loaded. Please try again.
            </p>
          )}
          {data && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {cards.map(([label, count]) => (
                <div
                  key={String(label)}
                  className="rounded-lg border border-border p-4"
                  data-testid={`card-visitors-${String(label).toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                    {label}
                  </div>
                  <div className="text-2xl font-semibold">{count}</div>
                  <div className="text-xs text-muted-foreground">
                    unique browsers
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}