import { Request, Response } from "express";
import Order from "../models/Order";
import Cart from "../models/Cart";

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req: Request, res: Response) => {
  try {
    const userId = req.user!._id;

    // 1. Get user cart
    const cart = await Cart.findOne({ user: userId }).populate<{ items: any[] }>(
      "items.product"
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    // 2. Calculate total price
    const totalPrice = cart.items.reduce((acc, item) => {
      // if product is populated, price exists on item.product.price
      return acc + (item.product.price * item.quantity);
    }, 0);

    // Prepare items for order
    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }));

    // 3. Create order
    const order = new Order({
      user: userId,
      items: orderItems,
      totalPrice,
      paymentStatus: "pending",
      orderStatus: "processing",
    });

    const createdOrder = await order.save();

    // 4. Clear cart
    await Cart.findOneAndDelete({ user: userId });

    res.status(201).json({ success: true, message: "Order placed successfully", data: createdOrder });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/my
// @access  Private
export const getMyOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({ user: req.user!._id }).populate(
      "items.product"
    );

    res.json({ success: true, message: "Orders fetched successfully", data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({})
      .populate("user", "id name email")
      .populate("items.product");

    res.json({ success: true, message: "All orders fetched", data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
