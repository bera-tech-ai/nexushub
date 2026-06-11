import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quantumRouter from "./quantum";
import communitiesRouter from "./communities";
import assistantRouter from "./assistant";
import learningRouter from "./learning";
import smartcityRouter from "./smartcity";
import neuralRouter from "./neural";
import biometricRouter from "./biometric";
import platformRouter from "./platform";

const router: IRouter = Router();

router.use(healthRouter);
router.use(quantumRouter);
router.use(communitiesRouter);
router.use(assistantRouter);
router.use(learningRouter);
router.use(smartcityRouter);
router.use(neuralRouter);
router.use(biometricRouter);
router.use(platformRouter);

export default router;
