import { Router } from "express";
import { authCustomer } from "../middleware/auth.js";
import { chatAssist } from "../controllers/aiController.js";

const router = Router();

router.use(authCustomer);
router.post("/assist", chatAssist);

export default router;
