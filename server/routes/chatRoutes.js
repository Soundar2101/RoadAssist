import { Router } from "express";
import { authAny } from "../middleware/auth.js";
import { listMessages, postMessage } from "../controllers/chatController.js";

const router = Router();

router.use(authAny);
router.get("/:requestId", listMessages);
router.post("/:requestId", postMessage);

export default router;
