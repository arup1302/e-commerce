const express = require("express")
const auth = require("../middleware/auth")
const Cart = require("../models/Cart")
const Product = require("../models/Product")

const router = express.Router()

// GET /api/cart - Get user's cart
router.get("/", auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.userId }).populate(
      "items.product",
      "name image price stock",
    )

    if (!cart) {
      cart = { items: [], total: 0 }
    }

    res.json({ cart })
  } catch (error) {
    console.error("Get cart error:", error)
    res.status(500).json({ error: "Failed to fetch cart." })
  }
})

// POST /api/cart/add - Add item to cart
router.post("/add", auth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body

    if (!productId) {
      return res.status(400).json({ error: "Product ID is required." })
    }

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ error: "Product not found." })
    }

    if (product.stock < quantity) {
      return res.status(400).json({ error: "Insufficient stock." })
    }

    let cart = await Cart.findOne({ user: req.userId })

    if (!cart) {
      cart = new Cart({ user: req.userId, items: [] })
    }

    // Check if product already in cart
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId,
    )

    if (existingItem) {
      existingItem.quantity += quantity
      existingItem.price = product.price
    } else {
      cart.items.push({
        product: productId,
        quantity,
        price: product.price,
      })
    }

    await cart.save()

    // Populate for response
    await cart.populate("items.product", "name image price stock")

    res.json({
      message: "Item added to cart.",
      cart,
    })
  } catch (error) {
    console.error("Add to cart error:", error)
    res.status(500).json({ error: "Failed to add item to cart." })
  }
})

// PUT /api/cart/update - Update item quantity
router.put("/update", auth, async (req, res) => {
  try {
    const { productId, quantity } = req.body

    if (!productId || quantity === undefined) {
      return res
        .status(400)
        .json({ error: "Product ID and quantity are required." })
    }

    const cart = await Cart.findOne({ user: req.userId })

    if (!cart) {
      return res.status(404).json({ error: "Cart not found." })
    }

    const item = cart.items.find(
      (item) => item.product.toString() === productId,
    )

    if (!item) {
      return res.status(404).json({ error: "Item not found in cart." })
    }

    if (quantity <= 0) {
      // Remove item
      cart.items = cart.items.filter(
        (item) => item.product.toString() !== productId,
      )
    } else {
      // Check stock
      const product = await Product.findById(productId)
      if (product.stock < quantity) {
        return res.status(400).json({ error: "Insufficient stock." })
      }
      item.quantity = quantity
    }

    await cart.save()
    await cart.populate("items.product", "name image price stock")

    res.json({
      message: "Cart updated.",
      cart,
    })
  } catch (error) {
    console.error("Update cart error:", error)
    res.status(500).json({ error: "Failed to update cart." })
  }
})

// DELETE /api/cart/remove/:productId - Remove item from cart
router.delete("/remove/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params

    const cart = await Cart.findOne({ user: req.userId })

    if (!cart) {
      return res.status(404).json({ error: "Cart not found." })
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId,
    )

    await cart.save()
    await cart.populate("items.product", "name image price stock")

    res.json({
      message: "Item removed from cart.",
      cart,
    })
  } catch (error) {
    console.error("Remove from cart error:", error)
    res.status(500).json({ error: "Failed to remove item from cart." })
  }
})

// DELETE /api/cart/clear - Clear entire cart
router.delete("/clear", auth, async (req, res) => {
  try {
    await Cart.findOneAndDelete({ user: req.userId })

    res.json({
      message: "Cart cleared.",
      cart: { items: [], total: 0 },
    })
  } catch (error) {
    console.error("Clear cart error:", error)
    res.status(500).json({ error: "Failed to clear cart." })
  }
})

module.exports = router
