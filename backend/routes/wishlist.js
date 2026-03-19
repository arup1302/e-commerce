const express = require("express")
const auth = require("../middleware/auth")
const Wishlist = require("../models/Wishlist")
const Product = require("../models/Product")

const router = express.Router()

// GET /api/wishlist - Get user's wishlist
router.get("/", auth, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.userId }).populate(
      "products",
      "name image price originalPrice rating",
    )

    if (!wishlist) {
      wishlist = { products: [] }
    }

    res.json({ wishlist })
  } catch (error) {
    console.error("Get wishlist error:", error)
    res.status(500).json({ error: "Failed to fetch wishlist." })
  }
})

// POST /api/wishlist/add - Add product to wishlist
router.post("/add", auth, async (req, res) => {
  try {
    const { productId } = req.body

    if (!productId) {
      return res.status(400).json({ error: "Product ID is required." })
    }

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ error: "Product not found." })
    }

    let wishlist = await Wishlist.findOne({ user: req.userId })

    if (!wishlist) {
      wishlist = new Wishlist({ user: req.userId, products: [] })
    }

    // Check if already in wishlist
    if (wishlist.products.includes(productId)) {
      return res.status(400).json({ error: "Product already in wishlist." })
    }

    wishlist.products.push(productId)
    await wishlist.save()

    await wishlist.populate("products", "name image price originalPrice rating")

    res.json({
      message: "Product added to wishlist.",
      wishlist,
    })
  } catch (error) {
    console.error("Add to wishlist error:", error)
    res.status(500).json({ error: "Failed to add to wishlist." })
  }
})

// DELETE /api/wishlist/remove/:productId - Remove product from wishlist
router.delete("/remove/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params

    const wishlist = await Wishlist.findOne({ user: req.userId })

    if (!wishlist) {
      return res.status(404).json({ error: "Wishlist not found." })
    }

    wishlist.products = wishlist.products.filter(
      (p) => p.toString() !== productId,
    )

    await wishlist.save()
    await wishlist.populate("products", "name image price originalPrice rating")

    res.json({
      message: "Product removed from wishlist.",
      wishlist,
    })
  } catch (error) {
    console.error("Remove from wishlist error:", error)
    res.status(500).json({ error: "Failed to remove from wishlist." })
  }
})

// POST /api/wishlist/toggle - Toggle product in wishlist
router.post("/toggle", auth, async (req, res) => {
  try {
    const { productId } = req.body

    if (!productId) {
      return res.status(400).json({ error: "Product ID is required." })
    }

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ error: "Product not found." })
    }

    let wishlist = await Wishlist.findOne({ user: req.userId })

    if (!wishlist) {
      wishlist = new Wishlist({ user: req.userId, products: [] })
    }

    const index = wishlist.products.findIndex((p) => p.toString() === productId)
    let added = false

    if (index > -1) {
      wishlist.products.splice(index, 1)
    } else {
      wishlist.products.push(productId)
      added = true
    }

    await wishlist.save()
    await wishlist.populate("products", "name image price originalPrice rating")

    res.json({
      message: added
        ? "Product added to wishlist."
        : "Product removed from wishlist.",
      added,
      wishlist,
    })
  } catch (error) {
    console.error("Toggle wishlist error:", error)
    res.status(500).json({ error: "Failed to update wishlist." })
  }
})

module.exports = router
