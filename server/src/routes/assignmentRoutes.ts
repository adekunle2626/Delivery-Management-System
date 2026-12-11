import { Router } from "express";
import { rejectAssignment } from "../controllers/assignmentController";
import {
  acceptAssignment,
  pickupDelivery,
  completeDelivery,reportDeliveryIssue, failDelivery, cancelDelivery
} from "../controllers/assignmentController";
import { requireAuth } from "../middleware/auth";
import upload from "../middleware/upload";

const router = Router();
router.use(requireAuth);

router.post(
  "/assignment/:id/accept",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  acceptAssignment,
);

router.post(
  "/assignment/:id/reject",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  rejectAssignment,
);

router.post(
  "/assignment/:id/pickup",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  pickupDelivery,
);

router.post(
  "/assignment/:id/complete",
  upload.single("proofOfDelivery"),
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  /* #swagger.consumes = ['multipart/form-data'] */
  /* #swagger.parameters['proofOfDelivery'] = {
  in: 'formData',
  type: 'file',
  required: true,
  description: 'Proof of delivery image'
} */
  completeDelivery,
);

router.post(
  "/assignment/:id/report",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  reportDeliveryIssue,
);

router.post(
  "/assignment/:id/fail",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  failDelivery,
);

router.post(
  "/assignment/:id/cancel",
  /* #swagger.tags = ['Assignments'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  cancelDelivery,
);

export default router;
