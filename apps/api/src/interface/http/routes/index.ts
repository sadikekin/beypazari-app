import type { Router as ExpressRouter } from "express";
import { Router } from "express";
import chatRoutes from "./chat";
import healthRoutes from "./health";
import videoRoutes from "./video";
import imageRoutes from "./image"

const router: ExpressRouter = Router();

router.use("/health", healthRoutes);
router.use("/chat", chatRoutes);  
router.use("/video", videoRoutes);
router.use("/image", imageRoutes)
 
export default router;
