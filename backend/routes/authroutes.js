const express = require("express");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/user");

const router = express.Router();

/* =========================================
   EMAIL TRANSPORTER
========================================= */

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* =========================================
   TEMP OTP STORAGE
========================================= */

const resetCodes = new Map();

/* =========================================
   SIGNUP
========================================= */

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({
      message: "Account created successfully",
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================================
   LOGIN
========================================= */

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    res.json({
      message: "Login successful",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
});

/* =========================================
   SEND RESET OTP
========================================= */

router.post("/forgot-password/send-code", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        message: "No account found with this email",
      });
    }

    const code = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    const expiresAt =
      Date.now() + 10 * 60 * 1000;

    resetCodes.set(normalizedEmail, {
      code,
      expiresAt,
      verified: false,
    });

    await transporter.sendMail({
      from: `"ORLÈNE" <${process.env.EMAIL_USER}>`,
      to: normalizedEmail,
      subject: "ORLÈNE Password Reset Code",

      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 500px;
          margin: auto;
          padding: 35px;
          background: #fffaf3;
          color: #3b2c27;
        ">

          <h1 style="
            text-align:center;
            letter-spacing:6px;
            font-weight:400;
          ">
            ORLÈNE
          </h1>

          <h2>Password Reset</h2>

          <p>
            We received a request to reset your ORLÈNE
            account password.
          </p>

          <p>Your verification code is:</p>

          <div style="
            font-size:32px;
            letter-spacing:8px;
            text-align:center;
            margin:25px 0;
            padding:18px;
            background:#f4ebdd;
          ">
            ${code}
          </div>

          <p>
            This code expires in 10 minutes.
          </p>

          <p style="
            font-size:12px;
            color:#777;
          ">
            If you did not request a password reset,
            you can ignore this email.
          </p>

        </div>
      `,
    });

    res.json({
      message:
        "Verification code sent to your email",
    });
  } catch (error) {
    console.error(
      "Send reset code error:",
      error
    );

    res.status(500).json({
      message:
        "Could not send verification code",
    });
  }
});

/* =========================================
   VERIFY OTP
========================================= */

router.post("/forgot-password/verify-code", async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        message:
          "Email and verification code are required",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    const resetData =
      resetCodes.get(normalizedEmail);

    if (!resetData) {
      return res.status(400).json({
        message:
          "No verification code found. Please request a new one.",
      });
    }

    if (Date.now() > resetData.expiresAt) {
      resetCodes.delete(normalizedEmail);

      return res.status(400).json({
        message:
          "Verification code has expired",
      });
    }

    if (resetData.code !== code.toString()) {
      return res.status(400).json({
        message:
          "Invalid verification code",
      });
    }

    resetData.verified = true;

    resetCodes.set(
      normalizedEmail,
      resetData
    );

    res.json({
      message:
        "Email verified successfully",
    });
  } catch (error) {
    console.error(
      "Verify reset code error:",
      error
    );

    res.status(500).json({
      message:
        "Could not verify code",
    });
  }
});

/* =========================================
   RESET PASSWORD
========================================= */

router.put("/forgot-password/reset", async (req, res) => {
  try {
    const {
      email,
      newPassword,
    } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        message:
          "Email and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message:
          "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    const resetData =
      resetCodes.get(normalizedEmail);

    if (
      !resetData ||
      !resetData.verified
    ) {
      return res.status(403).json({
        message:
          "Please verify your email first",
      });
    }

    if (Date.now() > resetData.expiresAt) {
      resetCodes.delete(normalizedEmail);

      return res.status(400).json({
        message:
          "Verification session has expired",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        message:
          "User not found",
      });
    }

    const hashedPassword =
      await bcrypt.hash(
        newPassword,
        10
      );

    user.password = hashedPassword;

    await user.save();

    resetCodes.delete(normalizedEmail);

    res.json({
      message:
        "Password reset successfully",
    });
  } catch (error) {
    console.error(
      "Reset password error:",
      error
    );

    res.status(500).json({
      message:
        "Could not reset password",
    });
  }
});

module.exports = router;