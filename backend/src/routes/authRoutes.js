const express = require("express");

const {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile, // ✅ 1. Yahan updateProfile import kiya hai
} = require("../controllers/authController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// PUBLIC ROUTES
// =====================================================

// REGISTER
// POST /api/auth/register
router.post(
  "/register",
  registerUser
);

// LOGIN
// POST /api/auth/login
router.post(
  "/login",
  loginUser
);

// =====================================================
// PROTECTED ROUTES
// =====================================================

// CURRENT USER
// GET /api/auth/me
router.get(
  "/me",
  protect,
  getCurrentUser
);

// =====================================================
// UPDATE USER/NGO PROFILE
// PUT /api/auth/profile
// =====================================================

// ✅ 2. YAHAN WOH MISSING ROUTE ADD KIYA HAI JISSE ERROR AARAHA THA
router.put(
  "/profile",
  protect,
  updateProfile
);

// =====================================================
// DONOR TEST
// =====================================================

// GET /api/auth/donor-test
router.get(
  "/donor-test",
  protect,
  authorize("donor"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message:
        "Welcome Donor! 🎉",
      user: req.user,
    });
  }
);

// =====================================================
// EXPORT
// =====================================================

module.exports = router;