import { Router, type IRouter } from "express";
import healthRouter from "./health";
import jobsRouter from "./jobs";
import applicationsRouter from "./applications";
import profileRouter from "./profiles";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(jobsRouter);
router.use(applicationsRouter);
router.use(profileRouter);
router.use(aiRouter);

export default router;
