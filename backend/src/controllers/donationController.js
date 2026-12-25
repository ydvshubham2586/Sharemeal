const Donation = require("../models/Donation");
const User = require("../models/User");
const Notification = require("../models/Notification"); // ✅ Naya Database Notification Model

// =====================================================
// HELPER: CALCULATE DISTANCE
// Haversine Formula
// =====================================================
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const earthRadius = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

// =====================================================
// CREATE DONATION
// POST /api/donations
// =====================================================
const createDonation = async (req, res) => {
  try {
    const donorId = req.user?._id || req.user?.userId;

    if (!donorId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { foodType, quantity, pickupTime, expiryTime, location, notes, latitude, longitude } = req.body;

    if (!foodType || !quantity || !pickupTime || !expiryTime || !location) {
      return res.status(400).json({
        success: false,
        message: "Food type, quantity, pickup time, expiry time and location are required.",
      });
    }

    const currentYear = new Date().getFullYear();

    const lastDonation = await Donation.findOne({
      donationNumber: {
        $regex: /^SM-\d{4}-\d+$/,
      },
    })
      .sort({ createdAt: -1 })
      .lean();

    let nextNumber = 1;

    if (lastDonation?.donationNumber) {
      const parts = lastDonation.donationNumber.split("-");
      const lastNumber = parseInt(parts[2], 10);

      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    const donationNumber = `SM-${currentYear}-${String(nextNumber).padStart(5, "0")}`;

    const donation = await Donation.create({
      donationNumber,
      donor: donorId,
      foodType: foodType.trim(),
      quantity: quantity.trim(),
      pickupTime: pickupTime.trim(),
      expiryTime: expiryTime.trim(),
      location: location.trim(),
      latitude: latitude !== undefined && latitude !== null && latitude !== "" ? Number(latitude) : null,
      longitude: longitude !== undefined && longitude !== null && longitude !== "" ? Number(longitude) : null,
      notes: typeof notes === "string" ? notes.trim() : "",
      status: "pending",
      pickupStatus: "not_assigned",
    });

    return res.status(201).json({
      success: true,
      message: "Donation created successfully.",
      donation: {
        _id: donation._id,
        donationNumber: donation.donationNumber,
        donor: donation.donor,
        foodType: donation.foodType,
        quantity: donation.quantity,
        pickupTime: donation.pickupTime,
        expiryTime: donation.expiryTime,
        location: donation.location,
        latitude: donation.latitude,
        longitude: donation.longitude,
        notes: donation.notes,
        assignedNgo: donation.assignedNgo,
        status: donation.status,
        pickupStatus: donation.pickupStatus,
        createdAt: donation.createdAt,
      },
    });
  } catch (error) {
    console.error("Create Donation Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating donation.",
    });
  }
};

// =====================================================
// MATCH NGOs
// GET /api/donations/:id/match-ngos
// =====================================================
const matchNGOs = async (req, res) => {
  try {
    const donationId = req.params.id;
    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: "Donation not found.",
      });
    }

    if (donation.latitude === null || donation.longitude === null) {
      return res.status(400).json({
        success: false,
        message: "Donation location coordinates are required for NGO matching.",
      });
    }

    const ngos = await User.find({
      role: "ngo",
      isVerified: true,
      latitude: { $ne: null },
      longitude: { $ne: null },
    }).select("name organizationName description phone email location latitude longitude capacity mealsPerDay isVerified");

    if (ngos.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        ngos: [],
        message: "No verified NGOs are currently available near this location.",
      });
    }

    const matchedNGOs = ngos.map((ngo) => {
      const distance = calculateDistance(
        donation.latitude,
        donation.longitude,
        ngo.latitude,
        ngo.longitude
      );

      return {
        id: ngo._id,
        name: ngo.organizationName || ngo.name,
        contactName: ngo.name,
        email: ngo.email,
        phone: ngo.phone,
        description: ngo.description || "Verified NGO registered with ShareMeal.",
        location: ngo.location,
        latitude: ngo.latitude,
        longitude: ngo.longitude,
        distance: Number(distance.toFixed(1)),
        capacity: ngo.capacity > 0 ? `${ngo.capacity} meals capacity` : "Capacity available",
        meals: ngo.mealsPerDay > 0 ? `${ngo.mealsPerDay}+ meals/day` : "Meal information unavailable",
        isVerified: ngo.isVerified,
      };
    });

    matchedNGOs.sort((a, b) => a.distance - b.distance);

    const finalNGOs = matchedNGOs.map((ngo, index) => {
      let score = 100;
      if (ngo.distance <= 2) score += 0;
      else if (ngo.distance <= 5) score -= 5;
      else if (ngo.distance <= 10) score -= 10;
      else score -= 20;

      score = Math.max(60, Math.min(99, score));

      return {
        ...ngo,
        matchScore: score,
        bestMatch: index === 0,
      };
    });

    return res.status(200).json({
      success: true,
      count: finalNGOs.length,
      ngos: finalNGOs,
      donation: {
        id: donation._id,
        donationNumber: donation.donationNumber,
        foodType: donation.foodType,
        quantity: donation.quantity,
        location: donation.location,
      },
    });
  } catch (error) {
    console.error("NGO Matching Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while matching NGOs.",
    });
  }
};

// =====================================================
// GET MY DONATIONS
// GET /api/donations/my
// =====================================================
const getMyDonations = async (req, res) => {
  try {
    const donorId = req.user?._id || req.user?.userId;

    if (!donorId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const donations = await Donation.find({ donor: donorId })
      .populate("assignedNgo", "name organizationName email phone location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: donations.length,
      donations,
    });
  } catch (error) {
    console.error("Get My Donations Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching donations.",
    });
  }
};

// =====================================================
// GET DONATION BY ID
// GET /api/donations/:id
// =====================================================
const getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate("donor", "name email phone")
      .populate("assignedNgo", "name organizationName email phone location");

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: "Donation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      donation,
    });
  } catch (error) {
    console.error("Get Donation Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching donation.",
    });
  }
};

// =====================================================
// CANCEL DONATION
// PATCH /api/donations/:id/cancel
// =====================================================
const cancelDonation = async (req, res) => {
  try {
    const donorId = req.user?._id || req.user?.userId;

    if (!donorId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: "Donation not found.",
      });
    }

    if (String(donation.donor) !== String(donorId)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to cancel this donation.",
      });
    }

    if (
      donation.status === "completed" ||
      donation.status === "cancelled" ||
      donation.status === "picked_up"
    ) {
      return res.status(400).json({
        success: false,
        message: "This donation cannot be cancelled now.",
      });
    }

    donation.status = "cancelled";
    donation.pickupStatus = "not_assigned";

    await donation.save();

    return res.status(200).json({
      success: true,
      message: "Donation cancelled successfully.",
      donation,
    });
  } catch (error) {
    console.error("Cancel Donation Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while cancelling donation.",
    });
  }
};

// =====================================================
// ACCEPT DONATION
// PUT /api/donations/:id/accept
// =====================================================
const acceptDonation = async (req, res) => {
  try {
    const donationId = req.params.id;
    const ngoId = req.user?._id || req.user?.userId; 

    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({ 
        success: false, 
        message: "Donation not found" 
      });
    }

    if (donation.status !== "pending") {
      return res.status(400).json({ 
        success: false, 
        message: "This donation has already been accepted or is no longer available." 
      });
    }

    donation.status = "accepted";
    donation.assignedNgo = ngoId;

    await donation.save();

    return res.status(200).json({
      success: true,
      message: "Donation accepted successfully! Now waiting for volunteer.",
      data: donation,
    });
  } catch (error) {
    console.error("Accept Donation Error ❌", error);
    return res.status(500).json({ 
      success: false, 
      message: "Server Error while accepting donation.", 
    });
  }
};

// =====================================================
// GET PENDING DONATIONS
// GET /api/donations/pending
// =====================================================
const getPendingDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ status: "pending" })
      .populate("donor", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: donations.length,
      donations,
    });
  } catch (error) {
    console.error("Get Pending Donations Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching pending donations.",
    });
  }
};

// =====================================================
// ✅ GET AVAILABLE DONATIONS (NGO UI LIST)
// GET /api/donations/available
// =====================================================
const getAvailableDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ status: "pending" })
      .populate("donor", "name email phone location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: donations.length,
      donations,
    });
  } catch (error) {
    console.error("Get Available Donations Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching available donations.",
    });
  }
};

// =====================================================
// GET NGO PICKUPS
// GET /api/donations/ngo/my-pickups
// =====================================================
const getNgoPickups = async (req, res) => {
  try {
    const ngoId = req.user?._id || req.user?.userId;

    const donations = await Donation.find({ assignedNgo: ngoId })
      .populate("donor", "name email phone location") 
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: donations.length,
      donations,
    });
  } catch (error) {
    console.error("Get NGO Pickups Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching NGO pickups.",
    });
  }
};

// =====================================================
// ✅ GET AVAILABLE PICKUPS FOR VOLUNTEER
// GET /api/donations/volunteer/available
// =====================================================
const getAvailablePickups = async (req, res) => {
  try {
    const donations = await Donation.find({ 
      status: "accepted", 
      pickupStatus: "not_assigned" 
    })
      .populate("donor", "name phone location latitude longitude")
      .populate("assignedNgo", "name organizationName phone location latitude longitude")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: donations.length,
      donations,
    });
  } catch (error) {
    console.error("Get Available Pickups Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching available pickups.",
    });
  }
};

// =====================================================
// ✅ VOLUNTEER STARTS PICKUP
// PUT /api/donations/:id/start-pickup
// =====================================================
const startPickup = async (req, res) => {
  try {
    const donationId = req.params.id;
    const volunteerId = req.user?._id || req.user?.userId;

    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({ success: false, message: "Donation not found" });
    }

    if (donation.pickupStatus !== "not_assigned") {
      return res.status(400).json({ 
        success: false, 
        message: "This pickup is already assigned to someone else." 
      });
    }

    donation.pickupStatus = "in_progress";
    donation.volunteer = volunteerId; 

    await donation.save();

    return res.status(200).json({
      success: true,
      message: "Pickup assigned successfully! You can now start delivery.",
      data: donation,
    });
  } catch (error) {
    console.error("Start Pickup Error ❌", error);
    return res.status(500).json({ 
      success: false, 
      message: "Server Error while starting pickup.", 
    });
  }
};

// =====================================================
// ✅ VOLUNTEER COMPLETES DROPOFF (WITH IN-APP NOTIFICATIONS)
// PUT /api/donations/:id/complete
// =====================================================
const completeDropoff = async (req, res) => {
  try {
    const donationId = req.params.id;
    const volunteerId = req.user?._id || req.user?.userId;

    const donation = await Donation.findById(donationId)
      .populate("donor", "name")
      .populate("assignedNgo", "name organizationName");

    if (!donation) {
      return res.status(404).json({ success: false, message: "Donation not found." });
    }

    if (donation.status === "completed") {
      return res.status(400).json({ success: false, message: "Donation has already been marked as completed." });
    }

    donation.status = "completed";
    donation.pickupStatus = "completed";
    await donation.save();

    await User.findByIdAndUpdate(
      volunteerId,
      { $inc: { totalDeliveries: 1, points: 50 } },
      { returnDocument: 'after' } 
    );

    const donorName = donation.donor?.name || "Donor";
    const ngoName = donation.assignedNgo?.organizationName || donation.assignedNgo?.name || "NGO";

    if (donation.donor) {
      await Notification.create({
        user: donation.donor._id,
        title: "Food Delivered! 💚",
        message: `Thank you ${donorName}! Your donation of ${donation.foodType} has successfully reached ${ngoName}.`,
        type: "delivery"
      });
    }

    if (donation.assignedNgo) {
      await Notification.create({
        user: donation.assignedNgo._id,
        title: "Delivery Arrived! 🍲",
        message: `Volunteer has dropped off ${donation.quantity} of ${donation.foodType} from ${donorName}.`,
        type: "delivery"
      });
    }
    console.log("✅ In-App Notifications Saved to Database Successfully!");

    return res.status(200).json({ 
      success: true, 
      message: "Delivery Completed! 50 Points added to your account.",
      data: donation
    });

  } catch (error) {
    console.error("Complete Dropoff Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Server Error while completing dropoff" });
  }
};

// =====================================================
// ✅ GET VOLUNTEER DELIVERY HISTORY
// GET /api/donations/volunteer/history
// =====================================================
const getVolunteerHistory = async (req, res) => {
  try {
    const volunteerId = req.user?._id || req.user?.userId;

    const history = await Donation.find({ 
      volunteer: volunteerId,
      pickupStatus: "completed" 
    })
      .populate("donor", "name location")
      .populate("assignedNgo", "name organizationName location")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get Volunteer History Error ❌", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching history.",
    });
  }
};

// =====================================================
// EXPORT
// =====================================================
module.exports = {
  createDonation,
  matchNGOs,
  getMyDonations,
  getDonationById,
  cancelDonation,
  acceptDonation, 
  getPendingDonations,
  getAvailableDonations, // ✅ NAYA EXPORT ADDED
  getNgoPickups, 
  getAvailablePickups, 
  startPickup,       
  completeDropoff, 
  getVolunteerHistory
};