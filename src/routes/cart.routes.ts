import express from "express";
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  getUserCart,
} from "../controllers/cart.controller";
import { protect } from "../middleware/auth.middleware";

const router = express.Router();

router.get("/", protect, getUserCart);
router.post("/add", protect, addToCart);
router.put("/update", protect, updateQuantity);
router.delete("/remove", protect, removeFromCart);

export default router;
