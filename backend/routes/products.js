const express = require("express")
const Product = require("../models/Product")

const router = express.Router()

// GET /api/products - Get all products with filtering
router.get("/", async (req, res) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      featured,
      sort = "createdAt",
      order = "desc",
      page = 1,
      limit = 20,
    } = req.query

    const query = {}

    // Category filter
    if (category) {
      query.category = category
    }

    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ]
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {}
      if (minPrice) query.price.$gte = parseFloat(minPrice)
      if (maxPrice) query.price.$lte = parseFloat(maxPrice)
    }

    // Featured filter
    if (featured === "true") {
      query.featured = true
    }

    // Sort options
    const sortOptions = {}
    sortOptions[sort] = order === "asc" ? 1 : -1

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit)

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate("category", "name slug")
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(query),
    ])

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error("Get products error:", error)
    res.status(500).json({ error: "Failed to fetch products." })
  }
})

// GET /api/products/featured - Get featured products
router.get("/featured", async (req, res) => {
  try {
    const products = await Product.find({ featured: true })
      .populate("category", "name slug")
      .limit(10)

    res.json({ products })
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch featured products." })
  }
})

// GET /api/products/:id - Get single product
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "category",
      "name slug",
    )

    if (!product) {
      return res.status(404).json({ error: "Product not found." })
    }

    res.json({ product })
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch product." })
  }
})

module.exports = router
