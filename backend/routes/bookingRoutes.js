
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// Get booking setup status
router.get("/setup-status", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "bookingSetupCompleted"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      bookingSetupCompleted: user.bookingSetupCompleted,
    });
  } catch (error) {
    console.error("Booking setup status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch booking setup status.",
    });
  }
});

// Mark booking setup as completed
router.patch("/setup-complete", authMiddleware, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { bookingSetupCompleted: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      bookingSetupCompleted: user.bookingSetupCompleted,
    });
  } catch (error) {
    console.error("Booking setup update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update booking setup status.",
    });
  }
});

module.exports = router;
