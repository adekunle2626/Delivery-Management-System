import { Router } from "express";
import { createDelivery } from "../controllers/deliveryController";
import validate from "../middleware/validator";
import { createDeliverySchema } from "../validator/deliveryValidator";
import { requireAuth } from "../middleware/auth";
import {
  getDeliveries,
  getDelivery,
  cancelDelivery,
} from "../controllers/deliveryController";

const router = Router();
router.use(requireAuth);

router.post(
  "/delivery/create",
  validate(createDeliverySchema),
  /* #swagger.tags = ['Deliveries'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  createDelivery,
);

router.get(
  "/delivery",
  /* #swagger.tags = ['Deliveries'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  getDeliveries,
);

router.get(
  "/delivery/:id" /* #swagger.tags = ['Deliveries'] */,
  /* #swagger.security = [{ "bearerAuth": [] }] */
  getDelivery,
);

router.post(
  "/delivery/:id/cancel",
  /* #swagger.tags = ['Deliveries'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  cancelDelivery,
);

export default router;
