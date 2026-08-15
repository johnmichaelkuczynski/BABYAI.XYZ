import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Users, ShieldCheck } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { useAuthUser } from "@/components/AuthWidget";
import { ADMIN_EMAIL } from "@/components/AuthGate";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

type SeriesPoint = { label: string; count: number };

type VisitsResponse = {
  stats: {
    allTime: number;
    last24Hours: number;
    lastWeek: number;
    lastMonth: number;
    lastYear: number;
  };
  series: {
    last24Hours: SeriesPoint[];
    lastWeek: SeriesPoint[];
    lastMonth: SeriesPoint[];
    lastYear: SeriesPoint[];
    allTime: SeriesPoint[];
  };
  visits: Array<{ id: number; email: string | null; visitedAt: string }>;
};

const PERIODS = [
  { key: "last24Hours", label: "Last day" },
  { key: "lastWeek", label: "Last week" },
  { key: "lastMonth", label: "Last month" },
  { key: "lastYear", label: "Last year" },
  { key: "allTime", label: "All time" },
] as const;

type PeriodKey = (typeof PERIODS)[number]["key"];

type UniqueVisitorsResponse = {
  allTime: number;
  last24Hours: number;
  lastWeek: number;
  lastMonth: number;
  lastYear: number;
};

function useUniqueVisitors(enabled: boolean) {
  return useQuery<UniqueVisitorsResponse>({
    queryKey: ["admin-unique-visitors"],
    enabled,
    queryFn: async () => {
      const res = await fetch(`${basePath}/api/admin/unique-visitors`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as UniqueVisitorsResponse;
    },
  });
}

function useVisits(enabled: boolean) {
  return useQuery<VisitsResponse>({
    queryKey: ["admin-visits"],
    enabled,
    queryFn: async () => {
      const res = await fetch(`${basePath}/api/admin/visits`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as VisitsResponse;
    },
  });
}

export default function Administrative() {
  const { data: auth } = useAuthUser();
  const isAdmin =
    auth?.authenticated &&
    auth.user?.email?.toLowerCase() === ADMIN_EMAIL;
  const { data, isLoading, error } = useVisits(!!isAdmin);
  const { data: visitors } = useUniqueVisitors(!!isAdmin);
  const [period, setPeriod] = useState<PeriodKey>("lastWeek");

  if (!isAdmin) {
    return (
      <Layout>
        <div className="p-8">
          <h1 className="font-serif text-2xl font-semibold mb-2">
            Administrative
          </h1>
          <p className="text-muted-foreground">
            This page is only available to the site owner.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8 max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck className="w-6 h-6" />
          <h1 className="font-serif text-3xl font-semibold">Administrative</h1>
        </div>

        {isLoading && (
          <p className="text-muted-foreground">Loading login data…</p>
        )}
        {error && (
          <p className="text-destructive">
            Failed to load login data: {(error as Error).message}
          </p>
        )}

        {visitors && (
          <div className="rounded-lg border border-border p-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-4 h-4" />
              <h2 className="font-medium">Unique visitors</h2>
              <span className="text-xs text-muted-foreground ml-2">
                distinct browsers, sign-in not required
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {(
                [
                  ["allTime", "All time"],
                  ["last24Hours", "Last day"],
                  ["lastWeek", "Last week"],
                  ["lastMonth", "Last month"],
                  ["lastYear", "Last year"],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="rounded-lg border border-border p-4"
                  data-testid={`card-visitors-${key}`}
                >
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                    {label}
                  </div>
                  <div className="text-2xl font-semibold">{visitors[key]}</div>
                  <div className="text-xs text-muted-foreground">
                    {key === "allTime" ? "unique visitors" : "active visitors"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data && (
          <>
            {/* KPI cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
              {PERIODS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPeriod(p.key)}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    period === p.key
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-secondary"
                  }`}
                  data-testid={`card-logins-${p.key}`}
                >
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                    {p.label}
                  </div>
                  <div className="text-2xl font-semibold">
                    {data.stats[p.key]}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Google logins
                  </div>
                </button>
              ))}
            </div>

            {/* Graph */}
            <div className="rounded-lg border border-border p-6 mb-8">
              <h2 className="font-medium mb-4">
                Logins — {PERIODS.find((p) => p.key === period)?.label}
              </h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.series[period]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Logins"
                      fill="hsl(222, 47%, 30%)"
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Login history table */}
            <div className="rounded-lg border border-border">
              <div className="flex items-center gap-2 px-6 py-4 border-b border-border">
                <Users className="w-4 h-4" />
                <h2 className="font-medium">Who signed in</h2>
                <span className="text-xs text-muted-foreground ml-2">
                  most recent first (up to 500)
                </span>
              </div>
              {data.visits.length === 0 ? (
                <p className="px-6 py-8 text-muted-foreground text-sm">
                  No Google logins recorded yet.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground border-b border-border">
                      <th className="px-6 py-3 font-medium">Gmail</th>
                      <th className="px-6 py-3 font-medium">When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.visits.map((v) => (
                      <tr
                        key={v.id}
                        className="border-b border-border last:border-0"
                        data-testid={`row-visit-${v.id}`}
                      >
                        <td className="px-6 py-3">{v.email ?? "(no email)"}</td>
                        <td className="px-6 py-3 text-muted-foreground">
                          {new Date(v.visitedAt).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
