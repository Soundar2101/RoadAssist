import { Router } from "express";
import { authCustomer, authMechanic, authAny } from "../middleware/auth.js";
import { uploadIssueImages } from "../middleware/upload.js";
import {
  createRequest,
  listMyRequests,
  getRequest,
  listIncomingForMechanic,
  acceptRequest,
  rejectRequest,
  updateJobStatus,
  updateMechanicLocation,
  cancelRequest,
  sosAlert,
} from "../controllers/requestController.js";

const router = Router();

router.post(
  "/",
  authCustomer,
  uploadIssueImages.array("images", 5),
  createRequest
);
router.get("/mine", authCustomer, listMyRequests);
router.post("/sos", authCustomer, sosAlert);
router.patch("/:id/cancel", authCustomer, cancelRequest);
router.get("/:id", authAny, getRequest);

export default router;

export function mechanicJobRoutes() {
  const r = Router();
  r.use(authMechanic);
  r.get("/incoming", listIncomingForMechanic);
  r.post("/:id/accept", acceptRequest);
  r.post("/:id/reject", rejectRequest);
  r.patch("/:id/status", updateJobStatus);
  r.patch("/:id/mechanic-location", updateMechanicLocation);
  return r;
}
