import express from "express";
import { getNotifications, markRead, markAllRead } from "../controllers/notification.controller.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", getNotifications);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);

export default router;