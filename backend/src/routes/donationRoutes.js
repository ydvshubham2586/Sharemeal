const express = require("express");

const {
  createDonation,
  matchNGOs,
  getMyDonations,
  getDonationById,
  cancelDonation,
  acceptDonation,
  getPendingDonations,
  getAvailableDonations, // ✅ NAYA: Dashboard list ke liye import kiya
  getNgoPickups,
  getAvailablePickups, 
  startPickup,         
  completeDropoff,     
  getVolunteerHistory, 
} = require("../controllers/donationController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================================
// CREATE DONATION
// POST /api/donations
// =====================================================
router.post("/", protect, authorize("donor"), createDonation);

// =====================================================
// GET MY DONATIONS
// GET /api/donations/my
// =====================================================
router.get("/my", protect, authorize("donor"), getMyDonations);

// =====================================================
// GET PENDING DONATIONS (NGO ONLY)
// GET /api/donations/pending
// =====================================================
router.get("/pending", protect, authorize("ngo"), getPendingDonations);

// =====================================================
// ✅ GET AVAILABLE DONATIONS (NGO ONLY) - FROM OUR NEW UI
// GET /api/donations/available
// =====================================================
router.get("/available", protect, authorize("ngo"), getAvailableDonations);

// =====================================================
// GET NGO PICKUPS (NGO ONLY)
// GET /api/donations/ngo/my-pickups
// =====================================================
router.get("/ngo/my-pickups", protect, authorize("ngo"), getNgoPickups);

// =====================================================
// GET AVAILABLE PICKUPS FOR VOLUNTEER (VOLUNTEER ONLY)
// GET /api/donations/volunteer/available
// =====================================================
router.get("/volunteer/available", protect, authorize("volunteer"), getAvailablePickups);

// =====================================================
// GET VOLUNTEER HISTORY 
// GET /api/donations/volunteer/history
// =====================================================
router.get("/volunteer/history", protect, authorize("volunteer"), getVolunteerHistory); 


// 🚨 WARNING: SABHI /:id WALE ROUTES NEECHE HONE CHAHIYE 🚨

// =====================================================
// MATCH NGOs
// GET /api/donations/:id/match-ngos
// =====================================================
router.get("/:id/match-ngos", protect, authorize("donor"), matchNGOs);

// =====================================================
// GET DONATION BY ID
// GET /api/donations/:id
// =====================================================
router.get("/:id", protect, getDonationById);

// =====================================================
// CANCEL DONATION
// PATCH /api/donations/:id/cancel
// =====================================================
router.patch("/:id/cancel", protect, authorize("donor"), cancelDonation);

// =====================================================
// ACCEPT DONATION (NGO ONLY)
// PUT /api/donations/:id/accept
// =====================================================
router.put("/:id/accept", protect, authorize("ngo"), acceptDonation);

// =====================================================
// VOLUNTEER STARTS PICKUP 
// PUT /api/donations/:id/start-pickup
// =====================================================
router.put("/:id/start-pickup", protect, authorize("volunteer"), startPickup);

// =====================================================
// VOLUNTEER COMPLETES DROPOFF 
// PUT /api/donations/:id/complete
// =====================================================
router.put("/:id/complete", protect, authorize("volunteer"), completeDropoff); 


module.exports = router;