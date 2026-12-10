import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
// Cập nhật import để lấy thêm orderQuerySchema, updateStatusSchema
import { orderSchema, orderQuerySchema, updateStatusSchema } from "../validators/order.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();

// BTVN 1: GET /api/orders?status=pending
router.get("/", validate(orderQuerySchema, "query"), orderController.getAll);

router.post("/", validate(orderSchema), orderController.create);
router.get("/:id", validate(idParamSchema, "params"), orderController.getById);

// BTVN 2: PATCH /api/orders/:id/status
router.patch(
  "/:id/status", 
  validate(idParamSchema, "params"), 
  validate(updateStatusSchema), 
  orderController.changeStatus
);

export default router;