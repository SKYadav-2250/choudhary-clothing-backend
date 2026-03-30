import { Request, Response } from "express";
import Cloth from "../models/Cloth";

// @desc    Get all cloths
// @route   GET /api/cloths
// @access  Public
export const getCloths = async (req: Request, res: Response) => {
  try {
    let query: any = {};

    if (req.query.keyword) {
      const keyword = req.query.keyword as string;
      // Replace spaces or hyphens with a flexible matcher '.*'
      const flexibleRegex = keyword.replace(/[\s-]/g, '.*');
      query.$or = [
        { name: { $regex: flexibleRegex, $options: "i" } },
        { category: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } }
      ];
    }

    if (req.query.category) {
      query.category = req.query.category;
    }

    // Size filter (can be array or string)
    if (req.query.size) {
      const sizes = Array.isArray(req.query.size) ? req.query.size : [req.query.size];
      query.sizes = { $in: sizes };
    }

    // Color filter (can be array or string). In Schema it's colors = [{name, hex}]. We match against colors.name
    if (req.query.color) {
      const colors = Array.isArray(req.query.color) ? req.query.color : [req.query.color];
      query['colors.name'] = { $in: colors };
    }

    // Price filter
    if (req.query.price) {
      const priceStr = req.query.price as string;
      if (priceStr === 'Under ₹999') {
        query.price = { $lt: 999 };
      } else if (priceStr === '₹1000 - ₹1999') {
        query.price = { $gte: 1000, $lt: 2000 };
      } else if (priceStr === '₹2000 - ₹2999') {
        query.price = { $gte: 2000, $lt: 3000 };
      } else if (priceStr === 'Over ₹3000') {
        query.price = { $gte: 3000 };
      }
    }

    let clothQuery = Cloth.find(query);

    // Limit if requested (e.g. for Home rows)
    if (req.query.limit) {
      const limit = parseInt(req.query.limit as string);
      if (!isNaN(limit)) {
        clothQuery = clothQuery.limit(limit);
      }
    }

    // Sort by newest by default
    clothQuery = clothQuery.sort({ createdAt: -1 });

    const cloths = await clothQuery;
    res.json({ success: true, message: "Cloths fetched successfully", data: cloths });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single cloth
// @route   GET /api/cloths/:id
// @access  Public
export const getClothById = async (req: Request, res: Response) => {
  try {
    const cloth = await Cloth.findById(req.params.id);

    if (cloth) {
      res.json({ success: true, message: "Cloth fetched successfully", data: cloth });
    } else {
      res.status(404).json({ success: false, message: "Cloth not found" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a cloth
// @route   POST /api/cloths
// @access  Private/Admin
export const createCloth = async (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      images,
      category,
      sizes,
      colors,
      tag,
      stock,
    } = req.body;

    const files = req.files as Express.Multer.File[];
    let imgUrls = images || [];

    if (files && files.length > 0) {
      const fileUrls = files.map(file => {
        return `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
      });
      imgUrls = [...imgUrls, ...fileUrls];
    }

    const cloth = new Cloth({
      name,
      description,
      price,
      originalPrice,
      images: imgUrls,
      category,
      sizes,
      colors,
      tag,
      stock,
    });

    const createdCloth = await cloth.save();
    res.status(201).json({ success: true, message: "Cloth created successfully", data: createdCloth });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a cloth
// @route   PUT /api/cloths/:id
// @access  Private/Admin
export const updateCloth = async (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      images,
      category,
      sizes,
      colors,
      tag,
      stock,
    } = req.body;

    const cloth = await Cloth.findById(req.params.id);

    if (cloth) {
      cloth.name = name || cloth.name;
      cloth.description = description || cloth.description;
      cloth.price = price || cloth.price;
      cloth.originalPrice = originalPrice || cloth.originalPrice;
      cloth.category = category || cloth.category;
      cloth.sizes = sizes || cloth.sizes;
      cloth.colors = colors || cloth.colors;
      cloth.tag = tag || cloth.tag;
      cloth.stock = stock !== undefined ? stock : cloth.stock;

      const files = req.files as Express.Multer.File[];
      if (files && files.length > 0) {
        const fileUrls = files.map(file => {
          return `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
        });
        // We append or replace depending on req.body.replaceImages logic, here we just append or use front-end logic.
        // Let's assume passed `images` are the retained old images from the frontend.
        cloth.images = images ? [...images, ...fileUrls] : [...cloth.images, ...fileUrls];
      } else if (images) {
        cloth.images = images;
      }

      const updatedCloth = await cloth.save();
      res.json({ success: true, message: "Cloth updated successfully", data: updatedCloth });
    } else {
      res.status(404).json({ success: false, message: "Cloth not found" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a cloth
// @route   DELETE /api/cloths/:id
// @access  Private/Admin
export const deleteCloth = async (req: Request, res: Response) => {
  try {
    const cloth = await Cloth.findById(req.params.id);

    if (cloth) {
      await Cloth.deleteOne({ _id: cloth._id });
      res.json({ success: true, message: "Cloth removed successfully" });
    } else {
      res.status(404).json({ success: false, message: "Cloth not found" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
