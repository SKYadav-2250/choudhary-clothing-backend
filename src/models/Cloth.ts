import mongoose, { Document, Schema } from "mongoose";

export interface IColor {
  name: string;
  hex: string;
}

export interface ICloth extends Document {
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  images: string[];
  category: string;
  sizes: string[];
  colors: IColor[];
  tag?: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

const clothSchema = new Schema<ICloth>(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    images: [{ type: String }],
    category: {
      type: String,
      enum: ["Oversized T-Shirts", "Hoodies"],
      required: true,
    },
    sizes: [{ type: String }],
    colors: [
      {
        name: { type: String },
        hex: { type: String },
      },
    ],
    tag: { type: String },
    stock: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

const Cloth = mongoose.model<ICloth>("Cloth", clothSchema);
export default Cloth;
