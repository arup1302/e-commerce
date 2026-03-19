const express = require("express")
const Category = require("../models/Category")

const router = express.Router()

// GET /api/categories - Get all categories
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().sort("name")
    res.json({ categories })
  } catch (error) {
    console.error("Get categories error:", error)
    res.status(500).json({ error: "Failed to fetch categories." })
  }
})

// GET /api/categories/:slug - Get category by slug
router.get("/:slug", async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug })

    if (!category) {
      return res.status(404).json({ error: "Category not found." })
    }

    res.json({ category })
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch category." })
  }
})

module.exports = router
