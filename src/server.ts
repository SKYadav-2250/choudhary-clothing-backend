import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import connectDB from "./config/db";
import { notFound, errorHandler } from "./middleware/error.middleware";

// Route imports
import authRoutes from "./routes/auth.routes";
import clothRoutes from "./routes/cloth.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Main Routes
app.use("/api/auth", authRoutes);
app.use("/api/cloths", clothRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// Static folder for images
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Default basic route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Error handling Middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
