import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import weightLogsRouter from "./weightLogs";
import measurementsRouter from "./measurements";
import goalsRouter from "./goals";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(weightLogsRouter);
router.use(measurementsRouter);
router.use(goalsRouter);
router.use(dashboardRouter);

export default router;
