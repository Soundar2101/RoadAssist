import { Router } from "express";
import { authCustomer } from "../middleware/auth.js";
import { createReview, listMechanicReviews } from "../controllers/reviewController.js";

const router = Router();

router.get("/mechanic/:mechanicId", listMechanicReviews);
router.post("/:requestId", authCustomer, createReview);

export default router;
