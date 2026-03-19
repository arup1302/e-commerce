const express = require("express")
const auth = require("../middleware/auth")
const Cart = require("../models/Cart")
const Order = require("../models/Order")
const Product = require("../models/Product")

const router = express.Router()

// POST /api/checkout - Process checkout (MOCKED Stripe payment)
router.post("/", auth, async (req, res) => {
  try {
    console.log("Checkout request body:", JSON.stringify(req.body, null, 2))
    console.log("User ID:", req.userId)

    const { shippingAddress, paymentMethod = "card" } = req.body

    // Validate shipping address
    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.zipCode
    ) {
      return res.status(400).json({
        error:
          "Complete shipping address is required (fullName, street, city, zipCode).",
      })
    }

    // Get user's cart
    const cart = await Cart.findOne({ user: req.userId }).populate(
      "items.product",
    )

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty." })
    }

    // Verify stock and calculate totals
    let subtotal = 0
    const orderItems = []

    for (const item of cart.items) {
      const product = await Product.findById(item.product._id)

      if (!product) {
        return res.status(400).json({
          error: `Product ${item.product.name} no longer available.`,
        })
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        })
      }

      subtotal += product.price * item.quantity

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        quantity: item.quantity,
        price: product.price,
      })
    }

    // Calculate tax and shipping
    const tax = Math.round(subtotal * 0.08 * 100) / 100 // 8% tax
    const shipping = subtotal >= 50 ? 0 : 5.99 // Free shipping over $50
    const total = Math.round((subtotal + tax + shipping) * 100) / 100

    // MOCKED: Simulate Stripe payment processing
    // In production, replace with real Stripe payment intent flow
    const mockPaymentResult = {
      success: true,
      paymentStatus: "paid_dummy",
      transactionId: "mock_txn_" + Date.now(),
      note: "MOCKED: Stripe payment flow is dummy/simulated. Replace with real Stripe test-mode payment intent flow.",
    }

    if (!mockPaymentResult.success) {
      return res.status(400).json({ error: "Payment failed." })
    }

    // Create order
    const order = new Order({
      user: req.userId,
      items: orderItems,
      shippingAddress,
      subtotal,
      tax,
      shipping,
      total,
      paymentMethod,
      paymentStatus: mockPaymentResult.paymentStatus,
      orderStatus: "confirmed",
    })

    await order.save()

    // Update product stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      })
    }

    // Clear cart
    await Cart.findOneAndDelete({ user: req.userId })

    res.status(201).json({
      message: "Order placed successfully!",
      order: {
        orderNumber: order.orderNumber,
        total: order.total,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        items: order.items.length,
      },
      payment: mockPaymentResult,
    })
  } catch (error) {
    console.error("Checkout error:", error)
    console.error("Error details:", error.message)
    res.status(500).json({ error: error.message || "Checkout failed." })
  }
})

// GET /api/checkout/summary - Get checkout summary
router.get("/summary", auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId }).populate(
      "items.product",
      "name image price stock",
    )

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty." })
    }

    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    )
    const tax = Math.round(subtotal * 0.08 * 100) / 100
    const shipping = subtotal >= 50 ? 0 : 5.99
    const total = Math.round((subtotal + tax + shipping) * 100) / 100

    res.json({
      summary: {
        items: cart.items,
        itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
        subtotal,
        tax,
        shipping,
        total,
        freeShippingThreshold: 50,
      },
    })
  } catch (error) {
    console.error("Get summary error:", error)
    res.status(500).json({ error: "Failed to get checkout summary." })
  }
})

module.exports = router
