import mongoose, { Document, Schema } from "mongoose";
import { ICloth } from "./Cloth";

export interface ICartItem {
  product: mongoose.Types.ObjectId | ICloth;
  quantity: number;
  size: string;
  color: string;
}

export interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
}

const cartItemSchema = new Schema<ICartItem>({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cloth",
    required: true,
  },
  quantity: { type: Number, required: true, default: 1 },
  size: { type: String, required: true },
  color: { type: String, required: true },
});

const cartSchema = new Schema<ICart>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

const Cart = mongoose.model<ICart>("Cart", cartSchema);
export default Cart;
