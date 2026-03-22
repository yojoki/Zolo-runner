import { Router, type IRouter } from "express";
import healthRouter from "./health";
import runsRouter from "./runs";
import goalsRouter from "./goals";
import profileRouter from "./profile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(runsRouter);
router.use(goalsRouter);
router.use(profileRouter);

export default router;
