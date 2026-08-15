import { Router, type IRouter } from "express";
import healthRouter from "./health";
import courseRouter from "./course";
import assignmentsRouter from "./assignments";
import practiceRouter from "./practice";
import practiceAssignmentsRouter from "./practiceAssignments";
import tutorRouter from "./tutor";
import detectionRouter from "./detection";
import analyticsRouter from "./analytics";
import diagnosticsRouter from "./diagnostics";
import reasoningRouter from "./reasoning";
import adminRouter from "./admin";
import visitorsRouter from "./visitors";
import downloadRouter from "./download";
import { aiUsageGate } from "../middlewares/aiUsageGate";

const router: IRouter = Router();

// Free-sample metering: anonymous users get ~two paragraphs of AI output,
// then AI-generation endpoints require Google sign-in (production only).
router.use(aiUsageGate);
router.use(visitorsRouter);
router.use(downloadRouter);

router.use(healthRouter);
router.use(courseRouter);
router.use(assignmentsRouter);
router.use(practiceRouter);
router.use(practiceAssignmentsRouter);
router.use(tutorRouter);
router.use(detectionRouter);
router.use(analyticsRouter);
router.use(diagnosticsRouter);
router.use(reasoningRouter);
router.use(adminRouter);

export default router;
