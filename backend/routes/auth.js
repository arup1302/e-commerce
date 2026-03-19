const express = require("express")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key_here"

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body

    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ error: "Email, password, and name are required." })
    }

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered." })
    }

    // Create user
    const user = new User({
      email: email.toLowerCase(),
      password,
      name,
    })

    await user.save()

    const token = generateToken(user._id)

    res.status(201).json({
      message: "User registered successfully.",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
      token,
    })
  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ error: "Registration failed." })
  }
})

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." })
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." })
    }

    // Check password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." })
    }

    const token = generateToken(user._id)

    res.json({
      message: "Login successful.",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
      token,
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Login failed." })
  }
})

// POST /api/auth/google-login (MOCKED - simplified non-OAuth flow)
router.post("/google-login", async (req, res) => {
  try {
    const { email, name, googleId, avatar } = req.body

    if (!email || !googleId) {
      return res.status(400).json({ error: "Email and googleId are required." })
    }

    // Find or create user
    let user = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { googleId }],
    })

    if (user) {
      // Update Google info if needed
      if (!user.googleId) {
        user.googleId = googleId
      }
      if (avatar && !user.avatar) {
        user.avatar = avatar
      }
      await user.save()
    } else {
      // Create new user
      user = new User({
        email: email.toLowerCase(),
        name: name || email.split("@")[0],
        googleId,
        avatar,
      })
      await user.save()
    }

    const token = generateToken(user._id)

    res.json({
      message: "Google login successful.",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
      token,
      note: "MOCKED: This is a simplified non-OAuth flow. Replace with production OAuth.",
    })
  } catch (error) {
    console.error("Google login error:", error)
    res.status(500).json({ error: "Google login failed." })
  }
})

// GET /api/auth/me - Get current user
router.get("/me", require("../middleware/auth"), async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        email: req.user.email,
        name: req.user.name,
        avatar: req.user.avatar,
      },
    })
  } catch (error) {
    res.status(500).json({ error: "Failed to get user info." })
  }
})

// Store reset codes in memory (in production, use database or Redis)
const resetCodes = new Map()

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ error: "Email is required." })
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({ error: "User with this email not found." })
    }

    // Generate a 6-digit code (for demo, we'll use a fixed code)
    const code = "123456" // In production, generate random code and send via email
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

    // Store the code
    resetCodes.set(email.toLowerCase(), {
      code,
      expiresAt,
      userId: user._id,
    })

    // In production, send email with code
    console.log(`Password reset code for ${email}: ${code}`)

    res.json({
      message: "Reset code sent to your email. Use '123456' for demo.",
    })
  } catch (error) {
    console.error("Forgot password error:", error)
    res
      .status(500)
      .json({ error: "Failed to process forgot password request." })
  }
})

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, newPassword } = req.body

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        error: "Email, code, and new password are required.",
      })
    }

    // Validate code
    const resetData = resetCodes.get(email.toLowerCase())
    if (!resetData) {
      return res.status(400).json({ error: "Invalid or expired reset code." })
    }

    if (resetData.code !== code) {
      return res.status(400).json({ error: "Invalid reset code." })
    }

    if (new Date() > resetData.expiresAt) {
      resetCodes.delete(email.toLowerCase())
      return res.status(400).json({ error: "Reset code has expired." })
    }

    // Update password
    const user = await User.findById(resetData.userId)
    if (!user) {
      return res.status(404).json({ error: "User not found." })
    }

    user.password = newPassword
    await user.save()

    // Clear the reset code
    resetCodes.delete(email.toLowerCase())

    res.json({ message: "Password reset successfully." })
  } catch (error) {
    console.error("Reset password error:", error)
    res.status(500).json({ error: "Failed to reset password." })
  }
})

module.exports = router
