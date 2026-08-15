import { Download } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

// Plain topic titles — no unit/week/number markers, per the owner's mandate.
export const COURSE_TOPICS = [
  "What AI is (and isn't)",
  "Rules vs. learning",
  "Data and training",
  "Pattern recognition",
  "Neural networks and deep learning",
  "Language models",
  "Strengths, limits, and hallucination",
  "Using AI well, and where it's headed",
];

export function TopicsPanel({ className = "" }: { className?: string }) {
  return (
    <aside className={`w-56 shrink-0 ${className}`}>
      <h2 className="font-serif font-semibold text-base leading-snug mb-1">
        Topics Covered in This Course
      </h2>
      <div className="text-[11px] text-muted-foreground mb-3">
        {COURSE_TOPICS.length} topics
      </div>
      <ul className="flex flex-col gap-2 mb-5">
        {COURSE_TOPICS.map((t) => (
          <li
            key={t}
            className="text-xs leading-snug text-foreground/80"
            data-testid={`topic-item-${t.slice(0, 12)}`}
          >
            {t}
          </li>
        ))}
      </ul>
      <a
        href={`${basePath}/api/course/download?format=pdf`}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:opacity-90"
        data-testid="button-download-pdf"
      >
        <Download className="w-3.5 h-3.5" />
        Download Course (PDF)
      </a>
      <div className="mt-2">
        <a
          href={`${basePath}/api/course/download?format=txt`}
          className="text-[11px] text-muted-foreground underline hover:text-foreground"
          data-testid="link-download-txt"
        >
          or download as TXT
        </a>
      </div>
      <p className="text-[10px] text-muted-foreground mt-2 leading-snug">
        Every lecture (short version) plus practice homework and exam problems.
      </p>
    </aside>
  );
}
