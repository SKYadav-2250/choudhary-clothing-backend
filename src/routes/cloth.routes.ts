import express from "express";
import {
  getCloths,
  getClothById,
  createCloth,
  updateCloth,
  deleteCloth,
} from "../controllers/cloth.controller";
import { protect } from "../middleware/auth.middleware";
import { admin } from "../middleware/admin.middleware";
import { uploadImages } from "../middleware/upload.middleware";

const router = express.Router();

router.route("/")
  .get(getCloths)
  .post(protect, admin, uploadImages, createCloth);

router.route("/:id")
  .get(getClothById)
  .put(protect, admin, uploadImages, updateCloth)
  .delete(protect, admin, deleteCloth);

export default router;
