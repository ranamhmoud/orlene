const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Product = require("../models/Product");

const router = express.Router();

/* =========================================
   UPLOADS FOLDER
========================================= */

// C:\hp\orlene\backend\uploads
const uploadPath = path.join(
  __dirname,
  "..",
  "uploads"
);
console.log("UPLOAD PATH =", uploadPath);
console.log("UPLOAD EXISTS =", fs.existsSync(uploadPath));

// Create uploads folder automatically
// if it doesn't exist
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, {
    recursive: true,
  });
}
console.log(
  "UPLOAD EXISTS AFTER CREATE =",
  fs.existsSync(uploadPath)
);

/* =========================================
   MULTER STORAGE
========================================= */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },

  filename: function (req, file, cb) {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9);

    cb(
      null,
      uniqueName +
        path.extname(file.originalname)
    );
  },
});

/* =========================================
   IMAGE FILTER
========================================= */

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only JPG, JPEG, PNG and WEBP images are allowed"
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

/* =========================================
   GET ALL PRODUCTS
========================================= */

router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================================
   ADD PRODUCT
========================================= */

router.post(
  "/",
  upload.single("image"),

  async (req, res) => {
    try {
      const images = req.file
        ? [
            `http://localhost:5000/uploads/${req.file.filename}`,
          ]
        : [];

      const product = new Product({
        name: req.body.name,
        description: req.body.description,

        price: Number(req.body.price),

        category: req.body.category,

        stock: Number(req.body.stock),

        images,

        featured: false,
        isActive: true,
      });

      const savedProduct =
        await product.save();

      res.status(201).json(savedProduct);
    } catch (error) {
      console.error(
        "Add product error:",
        error
      );

      res.status(400).json({
        message: error.message,
      });
    }
  }
);

/* =========================================
   UPDATE PRODUCT
========================================= */

router.put(
  "/:id",
  upload.single("image"),

  async (req, res) => {
    try {
      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      if (req.body.name !== undefined) {
        product.name = req.body.name;
      }

      if (
        req.body.description !== undefined
      ) {
        product.description =
          req.body.description;
      }

      if (req.body.price !== undefined) {
        product.price = Number(
          req.body.price
        );
      }

      if (
        req.body.category !== undefined
      ) {
        product.category =
          req.body.category;
      }

      if (req.body.stock !== undefined) {
        product.stock = Number(
          req.body.stock
        );
      }

      // Replace image only if admin
      // selected a new image
      if (req.file) {
        product.images = [
          `http://localhost:5000/uploads/${req.file.filename}`,
        ];
      }

      const updatedProduct =
        await product.save();

      res.json(updatedProduct);
    } catch (error) {
      console.error(
        "Update product error:",
        error
      );

      res.status(400).json({
        message: error.message,
      });
    }
  }
);

/* =========================================
   DELETE PRODUCT
========================================= */

router.delete(
  "/:id",

  async (req, res) => {
    try {
      const deletedProduct =
        await Product.findByIdAndDelete(
          req.params.id
        );

      if (!deletedProduct) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      res.json({
        message:
          "Product deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

module.exports = router;