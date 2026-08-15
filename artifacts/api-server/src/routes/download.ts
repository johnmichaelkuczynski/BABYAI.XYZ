import { Router, type IRouter } from "express";
import { asc, inArray } from "drizzle-orm";
import PDFDocument from "pdfkit";
import {
  db,
  topicsTable,
  lecturesTable,
  assignmentsTable,
  problemsTable,
} from "@workspace/db";

const router: IRouter = Router();

type Section = { heading: string; paragraphs: string[] };

async function buildCourseSections(): Promise<{
  title: string;
  sections: Section[];
}> {
  const [topics, lectures, assignments] = await Promise.all([
    db.select().from(topicsTable).orderBy(asc(topicsTable.position), asc(topicsTable.id)),
    db.select().from(lecturesTable).orderBy(asc(lecturesTable.id)),
    db
      .select()
      .from(assignmentsTable)
      .orderBy(asc(assignmentsTable.position), asc(assignmentsTable.id)),
  ]);

  // Short lectures, in topic order.
  const lectureByTopic = new Map<number, (typeof lectures)[number]>();
  for (const l of lectures) {
    if (!lectureByTopic.has(l.topicId)) lectureByTopic.set(l.topicId, l);
  }

  const sections: Section[] = [];
  for (const t of topics) {
    const lec = lectureByTopic.get(t.id);
    if (!lec) continue;
    sections.push({
      heading: lec.title || t.title,
      paragraphs: (lec.body || "")
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    });
  }

  // A few practice homeworks and exams: every homework + the test + the final
  // (prompts only — this is a study download, not an answer key).
  const picked = assignments.filter((a) =>
    ["homework", "test", "midterm", "final"].includes(a.kind),
  );
  if (picked.length > 0) {
    const probs = await db
      .select()
      .from(problemsTable)
      .where(
        inArray(
          problemsTable.assignmentId,
          picked.map((a) => a.id),
        ),
      )
      .orderBy(asc(problemsTable.position), asc(problemsTable.id));
    for (const a of picked) {
      const mine = probs.filter((p) => p.assignmentId === a.id).slice(0, 10);
      if (mine.length === 0) continue;
      sections.push({
        heading: `Practice — ${a.title}`,
        paragraphs: mine.map((p, i) => `${i + 1}. ${p.prompt}`),
      });
    }
  }

  return { title: "Basic AI — Course Pack", sections };
}

// GET /api/course/download?format=txt|pdf
router.get("/course/download", async (req, res): Promise<void> => {
  const format = req.query.format === "txt" ? "txt" : "pdf";
  try {
    const { title, sections } = await buildCourseSections();

    if (format === "txt") {
      const lines: string[] = [title, "=".repeat(title.length), ""];
      for (const s of sections) {
        lines.push(s.heading, "-".repeat(Math.min(s.heading.length, 72)), "");
        lines.push(...s.paragraphs.map((p) => p + "\n"));
        lines.push("");
      }
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="basic-ai-course.txt"',
      );
      res.send(lines.join("\n"));
      return;
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="basic-ai-course.pdf"',
    );
    const doc = new PDFDocument({ margin: 54, bufferPages: true });
    doc.pipe(res);
    doc.font("Times-Bold").fontSize(22).text(title);
    doc.moveDown(0.5);
    doc
      .font("Times-Roman")
      .fontSize(11)
      .fillColor("#555555")
      .text(
        "Short-version lectures plus practice homework and exam problems.",
      );
    doc.fillColor("#000000");
    for (const s of sections) {
      doc.addPage();
      doc.font("Times-Bold").fontSize(15).text(s.heading);
      doc.moveDown(0.5);
      doc.font("Times-Roman").fontSize(11);
      for (const p of s.paragraphs) {
        doc.text(p, { paragraphGap: 8, lineGap: 2 });
      }
    }
    doc.end();
  } catch (e) {
    req.log.error({ err: e }, "course download failed");
    if (!res.headersSent) res.status(500).json({ error: "download failed" });
  }
});

export default router;
