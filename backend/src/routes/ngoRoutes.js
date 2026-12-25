const express = require("express");

const {
  getAllNGOs,
  getNGOById,
  updateNGOProfile,
  getNgoDashboard, // ✅ NAYA: Dashboard function import kiya
} = require("../controllers/ngoController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// GET ALL NGOs
// GET /api/ngos
// =====================================================

router.get(
  "/",
  getAllNGOs
);

// =====================================================
// GET NGO DASHBOARD (LIVE STATS)
// GET /api/ngos/dashboard
// 🚨 (Isko hamesha /:id ke upar rakhna hai)
// =====================================================

router.get(
  "/dashboard",
  protect,
  authorize("ngo"),
  getNgoDashboard
);

// =====================================================
// UPDATE NGO PROFILE
// PUT /api/ngos/profile
// =====================================================

router.put(
  "/profile",
  protect,
  authorize("ngo"),
  updateNGOProfile
);

// =====================================================
// GET NGO BY ID
// GET /api/ngos/:id
// =====================================================

router.get(
  "/:id",
  getNGOById
);

module.exports = router;