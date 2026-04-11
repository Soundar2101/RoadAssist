import { Router } from "express";
import { authMechanic } from "../middleware/auth.js";
import {
  getProfile,
  updateProfile,
  updateLocation,
  setOnline,
  earnings,
} from "../controllers/mechanicController.js";

const router = Router();

router.use(authMechanic);
router.get("/me", getProfile);
router.patch("/me", updateProfile);
router.patch("/location", updateLocation);
router.patch("/online", setOnline);
router.get("/earnings", earnings);

export default router;
