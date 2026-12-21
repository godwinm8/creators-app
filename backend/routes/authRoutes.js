const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const express = require("express");
const router = express.Router();

const User = require("../models/User");
const upload = require("../middleware/upload");

const crypto = require("crypto");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

// Temporary OTP storage for development
const otpStore = new Map();

const verifiedMobileStore = new Set();


// Email login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
  { userId: user._id },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      nextScreen: user.isProfileCompleted
        ? "preview"
        : "profile",
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        profilePhoto: user.profilePhoto,
        isProfileCompleted: user.isProfileCompleted,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in. Please try again.",
    });
  }
});

// Check whether an email already exists
router.post("/check-email", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    }).select("_id");

    return res.status(200).json({
      success: true,
      exists: Boolean(existingUser),
    });
  } catch (error) {
    console.error("Email lookup error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
});

// Send OTP to mobile number
router.post("/send-otp", async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    otpStore.set(mobile, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    console.log(`Development OTP for ${mobile}: ${otp}`);

    return res.status(200).json({
      success: true,
      message: "OTP generated successfully.",
      ...(process.env.NODE_ENV === "development" && { developmentOtp: otp }),
    });
  } catch (error) {
    console.error("Send OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate OTP. Please try again.",
    });
  }
});



// Verify OTP
router.post("/verify-otp", async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number.",
      });
    }

    if (!otp || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit OTP.",
      });
    }

    const storedOtp = otpStore.get(mobile);

    if (!storedOtp) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new code.",
      });
    }

    if (Date.now() > storedOtp.expiresAt) {
      otpStore.delete(mobile);

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new code.",
      });
    }

    if (storedOtp.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "That code didn't match. Try again.",
      });
    }

    // OTP verified successfully
    otpStore.delete(mobile);

    verifiedMobileStore.add(mobile);

    const existingUser = await User.findOne({ mobile });
    const token = existingUser
  ? jwt.sign(
      { userId: existingUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )
  : null;

    // Existing user with completed profile
    if (existingUser && existingUser.isProfileCompleted) {
      return res.status(200).json({
        success: true,
        message: "Mobile number verified successfully.",
        token,
        exists: true,
        profileCompleted: true,
        nextScreen: "preview",
      });
    }

    // New user or existing user with incomplete profile
    return res.status(200).json({
      success: true,
      message: "Mobile number verified successfully.",
      exists: Boolean(existingUser),
      profileCompleted: false,
      nextScreen: "profile",
    });

  } catch (error) {
    console.error("Verify OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP. Please try again.",
    });
  }
});

// Create or complete user profile
router.post("/create-profile", async (req, res) => {
  try {
    const {
      email,
      mobile,
      password,
      firstName,
      lastName,
      username,
      profilePhoto,
    } = req.body;

    // Validate profile fields
    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !username?.trim() ||
      !profilePhoto
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all profile fields.",
      });
    }

    if (!/^[a-z][a-z0-9._]{2,19}$/.test(username.trim().toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid username.",
      });
    }

    let user;
    let hashedPassword;

    // Email registration
    if (email) {
      const normalizedEmail = email.trim().toLowerCase();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address.",
        });
      }

      if (
        !password ||
        password.length < 8 ||
        !/[A-Za-z]/.test(password) ||
        !/\d/.test(password) ||
        !/[^A-Za-z0-9]/.test(password)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid password.",
        });
      }

      const existingEmail = await User.findOne({ email: normalizedEmail });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
      }

      hashedPassword = await bcrypt.hash(password, 12);

      user = new User({
        email: normalizedEmail,
        password: hashedPassword,
      });
    }
    // Mobile registration
    else if (mobile) {
      if (!verifiedMobileStore.has(mobile)) {
        return res.status(401).json({
          success: false,
          message: "Please verify your mobile number first.",
        });
      }

      user = await User.findOne({ mobile });

      if (!user) {
        user = new User({ mobile });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "Email or verified mobile number is required.",
      });
    }

    // Check username availability
    const existingUsername = await User.findOne({
      username: username.trim().toLowerCase(),
      _id: { $ne: user._id },
    });

    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: "This username is already taken.",
      });
    }

    user.firstName = firstName.trim();
    user.lastName = lastName.trim();
    user.username = username.trim().toLowerCase();
    user.profilePhoto = profilePhoto;
    user.isProfileCompleted = true;

    await user.save();

    const token = jwt.sign(
  { userId: user._id },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

    if (mobile) {
      verifiedMobileStore.delete(mobile);
    }

    return res.status(201).json({
      success: true,
      message: "Profile created successfully.",
      token,
      user: {
        id: user._id,
        email: user.email,
        mobile: user.mobile,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        profilePhoto: user.profilePhoto,
        isProfileCompleted: user.isProfileCompleted,
      },
    });
  } catch (error) {
    console.error("Profile creation error:", error);

if (error.code === 11000) {
  console.error("Duplicate key details:", error.keyPattern);
  console.error("Duplicate key value:", error.keyValue);

  return res.status(409).json({
    success: false,
    message: "Duplicate field detected. Check backend terminal.",
  });
}

    return res.status(500).json({
      success: false,
      message: "Unable to create profile. Please try again.",
    });
  }
});

// Upload profile photo
router.post("/upload-photo", (req, res) => {
  upload.single("profilePhoto")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Image must be under 5MB."
            : error.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile photo.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo uploaded successfully.",
      photoUrl: `/uploads/${req.file.filename}`,
    });
  });
});


// Forgot Password
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // Use the same response whether the account exists or not.
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists, a reset link will be sent.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    const resetLink =
      `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const { error } = await resend.emails.send({
      from: "Creators.app <onboarding@resend.dev>",
      to: normalizedEmail,
      subject: "Reset your Creators.app password",
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Password Reset Request</h2>
          <p>We received a request to reset your password.</p>
          <p>Click the button below to create a new password.</p>
          <a href="${resetLink}"
             style="display:inline-block;padding:12px 20px;
             background:#000;color:#fff;text-decoration:none;
             border-radius:6px;">
            Reset Password
          </a>
          <p>This link expires in 15 minutes.</p>
          <p>If you didn't request this, you can ignore this email.</p>
        </div>
      `,
    });

    if (error) {
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();

      console.error("Resend error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to send reset email. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "If an account exists, a reset link will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
});


// Reset Password
router.post("/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required.",
      });
    }

    const passwordRegex =
      /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters, a letter, a number and a special character.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Reset link is invalid or has expired.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password. Please try again.",
    });
  }
});


module.exports = router;
