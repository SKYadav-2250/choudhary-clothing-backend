import { Request, Response } from "express";
import Cart from "../models/Cart";

// @desc    Add to Cart
// @route   POST /api/cart/add
// @access  Private
export const addToCart = async (req: Request, res: Response) => {
  try {
    const { productId, quantity, size, color } = req.body;
    const userId = req.user!._id;

    let cart = await Cart.findOne({ user: userId });

    if (cart) {
      // Check if product exists in cart with same size and color
      const itemIndex = cart.items.findIndex(
        (p) =>
          p.product.toString() === productId &&
          p.size === size &&
          p.color === color
      );

      if (itemIndex > -1) {
        // Product exists in the cart, update the quantity
        let productItem = cart.items[itemIndex];
        productItem.quantity += quantity;
        cart.items[itemIndex] = productItem;
      } else {
        // Product does not exist in cart, add new item
        cart.items.push({
          product: productId,
          quantity,
          size,
          color,
        });
      }
      cart = await cart.save();
      const populatedCart = await cart.populate("items.product");
      return res.status(200).json({ success: true, message: "Added to cart", data: populatedCart });
    } else {
      // No cart for user, create new cart
      const newCart = await Cart.create({
        user: userId,
        items: [{ product: productId, quantity, size, color }],
      });
      const populatedCart = await newCart.populate("items.product");
      return res.status(201).json({ success: true, message: "Cart created and item added", data: populatedCart });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove from cart
// @route   DELETE /api/cart/remove
// @access  Private
export const removeFromCart = async (req: Request, res: Response) => {
  try {
    const { productId } = req.body; // or req.params if not from body but requirements say remove by productId
    const userId = req.user!._id;

    const cart = await Cart.findOne({ user: userId });

    if (cart) {
      cart.items = cart.items.filter(
        (item) => item.product.toString() !== productId
      );
      
      const updatedCart = await cart.save();
      const populatedCart = await updatedCart.populate("items.product");
      res.status(200).json({ success: true, message: "Item removed from cart", data: populatedCart });
    } else {
      res.status(404).json({ success: false, message: "Cart not found" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update cart quantity
// @route   PUT /api/cart/update
// @access  Private
export const updateQuantity = async (req: Request, res: Response) => {
  try {
    const { productId, quantity, size, color } = req.body;
    const userId = req.user!._id;

    const cart = await Cart.findOne({ user: userId });

    if (cart) {
      const itemIndex = cart.items.findIndex(
        (p) =>
          p.product.toString() === productId &&
          p.size === size &&
          p.color === color
      );

      if (itemIndex > -1) {
        let productItem = cart.items[itemIndex];
        productItem.quantity = quantity;
        cart.items[itemIndex] = productItem;
        const updatedCart = await cart.save();
        const populatedCart = await updatedCart.populate("items.product");
        res.status(200).json({ success: true, message: "Cart updated", data: populatedCart });
      } else {
        res.status(404).json({ success: false, message: "Item not found in cart" });
      }
    } else {
      res.status(404).json({ success: false, message: "Cart not found" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
export const getUserCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user!._id;
    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (cart) {
      res.status(200).json({ success: true, message: "Cart fetched", data: cart });
    } else {
      res.status(200).json({ success: true, message: "Cart is empty", data: { user: userId, items: [] } });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
