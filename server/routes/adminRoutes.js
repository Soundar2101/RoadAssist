import { Router } from "express";
import { authAdmin } from "../middleware/auth.js";
import {
  stats,
  listUsers,
  listMechanics,
  listAllRequests,
  approveMechanic,
} from "../controllers/adminController.js";

const router = Router();

router.use(authAdmin);
router.get("/stats", stats);
router.get("/users", listUsers);
router.get("/mechanics", listMechanics);
router.get("/requests", listAllRequests);
router.patch("/mechanics/:id/approve", approveMechanic);

export default router;
