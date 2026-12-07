import { Router } from "express";
import { createDelivery } from "../controllers/deliveryController";
import validate from "../middleware/validator";
import { createDeliverySchema } from "../validator/deliveryValidator";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

router.post(
  "/delivery/create",
  validate(createDeliverySchema),
  /* #swagger.tags = ['Deliveries'] */
  /* #swagger.security = [{ "bearerAuth": [] }] */
  createDelivery,
);

export default router;
