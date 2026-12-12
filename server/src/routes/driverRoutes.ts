import { Router } from "express";
import {
  createDriverProfile,
  getProfiles,
  getProfile,
  updateProfile,
  updateDriverAvailability,
} from "../controllers/driverProfileController";
import { requireAuth } from "../middleware/auth";
import validate from "../middleware/validator";
import {
  createProfileSchema,
  updateProfileSchema,
} from "../validator/profileValidator";
import { updateDriverVerification } from "../controllers/driverProfileController";
import { requireAdmin } from "../middleware/admin";

const router = Router();

router.use(requireAuth);

router.post(
  "/driver/profile",
  validate(createProfileSchema),
  /* #swagger.tags = ['Drivers'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  createDriverProfile,
);

router.get(
  "/driver/profiles",
  /* #swagger.tags = ['Drivers'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  getProfiles,
);

router.patch(
  "/driver/profiles/available",
  /* #swagger.tags = ['Drivers'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  updateDriverAvailability,
);

router.get(
  "/driver/profiles/:id",
  /* #swagger.tags = ['Drivers'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  getProfile,
);

router.patch(
  "/driver/profiles/:id",
  validate(updateProfileSchema),
  /* #swagger.tags = ['Drivers'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  updateProfile,
);

router.patch(
  "/driver/profiles/:id/verification",
  /* #swagger.tags = ['Drivers'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  requireAdmin,
  updateDriverVerification,
);

export default router;
