import type { Router as ExpressRouter, Request, Response } from "express";
import { Router } from "express";

const router: ExpressRouter = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

export default router;