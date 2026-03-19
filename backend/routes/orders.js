const express = require("express")
const auth = require("../middleware/auth")
const Order = require("../models/Order")

const router = express.Router()

// GET /api/orders/:user_id - Get orders for a user
router.get("/:user_id", auth, async (req, res) => {
  try {
    // Verify user is requesting their own orders
    if (req.userId.toString() !== req.params.user_id) {
      return res.status(403).json({ error: "Access denied." })
    }

    const { status, page = 1, limit = 10 } = req.query

    const query = { user: req.params.user_id }

    if (status) {
      query.orderStatus = status
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(query),
    ])

    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error("Get orders error:", error)
    res.status(500).json({ error: "Failed to fetch orders." })
  }
})

// GET /api/orders/detail/:orderId - Get single order details
router.get("/detail/:orderId", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)

    if (!order) {
      return res.status(404).json({ error: "Order not found." })
    }

    // Verify user owns this order
    if (order.user.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: "Access denied." })
    }

    res.json({ order })
  } catch (error) {
    console.error("Get order detail error:", error)
    res.status(500).json({ error: "Failed to fetch order." })
  }
})

module.exports = router
