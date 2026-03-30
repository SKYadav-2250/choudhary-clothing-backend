import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrders,
} from "../controllers/order.controller";
import { protect } from "../middleware/auth.middleware";
import { admin } from "../middleware/admin.middleware";

const router = express.Router();

router.route("/")
  .post(protect, createOrder)
  .get(protect, admin, getOrders);

router.route("/my")
  .get(protect, getMyOrders);

export default router;
