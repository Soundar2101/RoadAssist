import { Router } from "express";
import { body } from "express-validator";
import {
  registerCustomer,
  registerMechanic,
  loginCustomer,
  loginMechanic,
  loginAdmin,
} from "../controllers/authController.js";

const router = Router();

router.post(
  "/register/customer",
  [
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    body("name").trim().notEmpty(),
  ],
  registerCustomer
);

router.post(
  "/register/mechanic",
  [
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    body("name").trim().notEmpty(),
  ],
  registerMechanic
);

router.post("/login/customer", loginCustomer);
router.post("/login/mechanic", loginMechanic);
router.post("/login/admin", loginAdmin);

export default router;
