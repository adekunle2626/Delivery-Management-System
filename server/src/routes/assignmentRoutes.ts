import { Router } from "express";
import { rejectAssignment } from "../controllers/assignmentController";
import { acceptAssignment } from "../controllers/assignmentController";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

router.post(
  "/assignment/accept/:id",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  acceptAssignment,
);
router.post(
  "/assignment/reject/:id",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  rejectAssignment,
);

export default router;
