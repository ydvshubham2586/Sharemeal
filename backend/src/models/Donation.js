const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    // =========================================
    // USER-FRIENDLY DONATION NUMBER
    // Example:
    // SM-2026-00001
    // =========================================

    donationNumber: {
      type: String,
      unique: true,
      index: true,
      trim: true,
    },

    // =========================================
    // DONOR
    // =========================================

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // =========================================
    // FOOD DETAILS
    // =========================================

    foodType: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: String,
      required: true,
      trim: true,
    },

    // =========================================
    // TIME DETAILS
    // =========================================

    pickupTime: {
      type: String,
      required: true,
      trim: true,
    },

    expiryTime: {
      type: String,
      required: true,
      trim: true,
    },

    // =========================================
    // PICKUP LOCATION
    // =========================================

    location: {
      type: String,
      required: true,
      trim: true,
    },

    latitude: {
      type: Number,
      default: null,
    },

    longitude: {
      type: Number,
      default: null,
    },

    // =========================================
    // ADDITIONAL NOTES
    // =========================================

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    // =========================================
    // NGO & VOLUNTEER ASSIGNMENT
    // =========================================

    assignedNgo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // =========================================
    // DONATION STATUS
    // =========================================

    status: {
      type: String,
      enum: [
        "pending",
        "matched",
        "accepted",
        "pickup_scheduled",
        "picked_up",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },

    // =========================================
    // PICKUP STATUS
    // =========================================

    pickupStatus: {
      type: String,
      enum: [
        "not_assigned",
        "assigned",
        "scheduled",
        "in_progress",
        "picked_up",
        "completed", // ✅ "completed" successfully added here!
        "delivered",
      ],
      default: "not_assigned",
    },
  },

  {
    timestamps: true,
  }
);

const Donation = mongoose.model("Donation", donationSchema);

module.exports = Donation; 