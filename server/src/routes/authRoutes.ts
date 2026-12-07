import { Router } from "express";
import { register, login, logout } from "../controllers/authController";
import { registerSchema, loginSchema } from "../validator/authValidator";
import validate from "../middleware/validator";
import { refreshTokenController } from "../controllers/refreshToken";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  /* #swagger.tags = ['Authentication'] */ register,
);

router.post(
  "/login",
  validate(loginSchema),
  /* #swagger.tags = ['Authentication'] */ login,
);

router.post(
  "/refresh",
  /* #swagger.tags = ['Authentication'] */ refreshTokenController,
);

router.post(
  "/logout",
  /* #swagger.tags = ['Authentication'] */ requireAuth,
  logout,
);
export default router;
