const mongoose = require("mongoose");
const User = require("../models/User");
const Donation = require("../models/Donation");

// Helper: Calculate readable "time ago"
const getTimeAgo = (date) => {
  if (!date) return "Just now";
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

// =====================================================
// GET ALL NGOS
// GET /api/ngos
// =====================================================

const getAllNGOs = async (req, res) => {
  try {
    const ngos = await User.find({ role: "ngo" })
      .select("name email phone isVerified location latitude longitude ngoDetails createdAt")
      .sort({ createdAt: -1 });

    if (!ngos || ngos.length === 0) {
      return res.status(200).json({ success: true, count: 0, ngos: [], message: "No NGOs found." });
    }

    const formattedNGOs = ngos.map((ngo) => ({
      id: ngo._id,
      name: ngo.name,
      email: ngo.email,
      phone: ngo.phone || "",
      isVerified: ngo.isVerified,
      location: ngo.location || "",
      latitude: ngo.latitude,
      longitude: ngo.longitude,
      description: ngo.ngoDetails?.description || "",
      foodCapacity: ngo.ngoDetails?.foodCapacity || 0,
      mealsPerDay: ngo.ngoDetails?.mealsPerDay || 0,
      availability: ngo.ngoDetails?.availability || "available",
      createdAt: ngo.createdAt,
    }));

    return res.status(200).json({ success: true, count: formattedNGOs.length, ngos: formattedNGOs });
  } catch (error) {
    console.error("Get NGOs Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Server error while fetching NGOs." });
  }
};

// =====================================================
// GET NGO BY ID
// GET /api/ngos/:id
// =====================================================

const getNGOById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid NGO ID." });
    }

    const ngo = await User.findOne({ _id: req.params.id, role: "ngo" })
      .select("name email phone isVerified location latitude longitude ngoDetails createdAt");

    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO not found." });
    }

    return res.status(200).json({
      success: true,
      ngo: {
        id: ngo._id,
        name: ngo.name,
        email: ngo.email,
        phone: ngo.phone || "",
        isVerified: ngo.isVerified,
        location: ngo.location || "",
        latitude: ngo.latitude,
        longitude: ngo.longitude,
        description: ngo.ngoDetails?.description || "",
        foodCapacity: ngo.ngoDetails?.foodCapacity || 0,
        mealsPerDay: ngo.ngoDetails?.mealsPerDay || 0,
        availability: ngo.ngoDetails?.availability || "available",
        createdAt: ngo.createdAt,
      },
    });
  } catch (error) {
    console.error("Get NGO Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Server error while fetching NGO." });
  }
};

// =====================================================
// UPDATE NGO PROFILE
// PUT /api/ngos/profile
// =====================================================

const updateNGOProfile = async (req, res) => {
  try {
    const ngoId = req.user?.userId || req.user?._id || req.user?.id;
    if (!ngoId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing NGO ID." });
    }

    const ngo = await User.findOne({ _id: ngoId, role: "ngo" });

    if (!ngo) {
      return res.status(404).json({ success: false, message: "NGO not found." });
    }

    if (!ngo.ngoDetails) {
      ngo.ngoDetails = {};
    }

    if (req.body.name !== undefined) ngo.name = req.body.name;
    if (req.body.phone !== undefined) ngo.phone = req.body.phone;
    if (req.body.location !== undefined) ngo.location = req.body.location;
    if (req.body.latitude !== undefined) ngo.latitude = req.body.latitude;
    if (req.body.longitude !== undefined) ngo.longitude = req.body.longitude;
    if (req.body.description !== undefined) ngo.ngoDetails.description = req.body.description;
    if (req.body.foodCapacity !== undefined) ngo.ngoDetails.foodCapacity = req.body.foodCapacity;
    if (req.body.mealsPerDay !== undefined) ngo.ngoDetails.mealsPerDay = req.body.mealsPerDay;
    if (req.body.availability !== undefined) ngo.ngoDetails.availability = req.body.availability;

    await ngo.save();

    return res.status(200).json({
      success: true,
      message: "NGO profile updated successfully.",
      ngo: {
        id: ngo._id,
        name: ngo.name,
        email: ngo.email,
        phone: ngo.phone || "",
        isVerified: ngo.isVerified,
        location: ngo.location || "",
        latitude: ngo.latitude,
        longitude: ngo.longitude,
        description: ngo.ngoDetails?.description || "",
        foodCapacity: ngo.ngoDetails?.foodCapacity || 0,
        mealsPerDay: ngo.ngoDetails?.mealsPerDay || 0,
        availability: ngo.ngoDetails?.availability || "available",
      },
    });
  } catch (error) {
    console.error("Update NGO Profile Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Server error while updating NGO profile." });
  }
};

// =====================================================
// GET NGO DASHBOARD DATA (LIVE)
// GET /api/ngos/dashboard
// =====================================================

const getNgoDashboard = async (req, res) => {
  try {
    const ngoId = req.user?.userId || req.user?._id || req.user?.id;
    if (!ngoId) {
      return res.status(401).json({ success: false, message: "Unauthorized: NGO ID missing in token." });
    }

    // Schema field names safely detect karo (StrictPopulateError avoid karne ke liye)
    const donorField = Donation.schema.path("donor")
      ? "donor"
      : Donation.schema.path("donorId")
      ? "donorId"
      : null;

    const ngoField = Donation.schema.path("ngo")
      ? "ngo"
      : Donation.schema.path("ngoId")
      ? "ngoId"
      : Donation.schema.path("assignedNgo")
      ? "assignedNgo"
      : "ngo";

    // 1. Available Donations (unassigned ya is NGO ke liye pending/available)
    let availableQuery = Donation.find({
      status: { $in: [/^pending$/i, /^available$/i] },
      $or: [
        { [ngoField]: null },
        { [ngoField]: { $exists: false } },
        { [ngoField]: ngoId },
      ],
    }).sort({ createdAt: -1 });

    if (donorField) {
      availableQuery = availableQuery.populate(donorField, "name");
    }

    const availableDonations = await availableQuery;

    // 2. Active Pickups for this specific NGO
    const activePickups = await Donation.countDocuments({
      [ngoField]: ngoId,
      status: { $in: [/^accepted$/i, /^assigned$/i, /^picked[-_ ]?up$/i] },
    });

    // 3. Completed Donations for this specific NGO
    const completedDonations = await Donation.find({
      [ngoField]: ngoId,
      status: { $in: [/^completed$/i, /^delivered$/i] },
    });
    const totalCompleted = completedDonations.length;

    const totalMealsReceived = totalCompleted * 15;
    const totalAssigned = activePickups + totalCompleted;
    const successRate = totalAssigned > 0 ? Math.round((totalCompleted / totalAssigned) * 100) : 0;

    // Format top 2 recent donations for the UI list
    const recentAvailable = availableDonations.slice(0, 2).map((d) => {
      const donorObj = donorField ? d[donorField] : null;
      return {
        _id: d._id,
        foodName: d.foodItem || d.foodName || d.title || "Fresh Food Available",
        donorName: donorObj?.name || d.donorName || "Local Donor",
        quantity: d.quantity || "10",
        timeAgo: getTimeAgo(d.createdAt),
      };
    });

    console.log(
      `✅ NGO Dashboard [${ngoId}] -> Available: ${availableDonations.length}, Active: ${activePickups}, Completed: ${totalCompleted}`
    );

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          mealsReceived: totalMealsReceived || 0,
          totalDonations: totalCompleted,
          successRate: `${successRate}%`,
          availableDonations: availableDonations.length,
          activePickups: activePickups,
          peopleHelped: totalCompleted * 10,
        },
        recentAvailable,
      },
    });
  } catch (error) {
    console.error("NGO Dashboard Error ❌", error);
    return res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getAllNGOs,
  getNGOById,
  updateNGOProfile,
  getNgoDashboard,
};
