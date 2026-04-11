import { Router } from "express";
import { authCustomer } from "../middleware/auth.js";
import {
  getProfile,
  updateLocation,
  nearbyMechanics,
} from "../controllers/userController.js";

const router = Router();

router.use(authCustomer);
router.get("/me", getProfile);
router.patch("/location", updateLocation);
router.get("/nearby-mechanics", nearbyMechanics);

export default router;
