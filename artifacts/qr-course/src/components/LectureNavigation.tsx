import { useGetCourseOverview } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function LectureNavigation({ lectureId, position }: { lectureId: number; position: "top" | "bottom" }) {
  const { data } = useGetCourseOverview();
  const lectures = data?.weeks.flatMap((week) => week.lectures) ?? [];
  const index = lectures.findIndex((lecture) => lecture.id === lectureId);
  if (index < 0) return null;
  const previous = lectures[index - 1];
  const next = lectures[index + 1];

  return (
    <nav aria-label={`${position === "top" ? "Top" : "Bottom"} lecture navigation`} className="my-5 space-y-3">
      <p className="text-xs text-muted-foreground">Lecture {index + 1} of {lectures.length}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {previous ? (
          <Link href={`/lectures/${previous.id}`} data-testid={`link-previous-lecture-${position}`} className="rounded-md border border-border p-3 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring">
            <span className="flex items-center gap-2 text-sm font-medium"><ArrowLeft className="h-4 w-4" />Previous Lecture</span>
            <span className="mt-1 block text-xs text-muted-foreground">{previous.title}</span>
          </Link>
        ) : <div className="hidden sm:block" />}
        {next ? (
          <Link href={`/lectures/${next.id}`} data-testid={`link-next-lecture-${position}`} className="rounded-md bg-primary p-3 text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring">
            <span className="flex items-center gap-2 text-sm font-medium">Next Lecture<ArrowRight className="h-4 w-4" /></span>
            <span className="mt-1 block text-xs">{next.title}</span>
          </Link>
        ) : (
          <Link href="/dashboard" data-testid={`link-course-overview-${position}`} className="rounded-md border border-border p-3 text-sm hover:bg-secondary">
            Last lecture — return to course overview
          </Link>
        )}
      </div>
    </nav>
  );
}
