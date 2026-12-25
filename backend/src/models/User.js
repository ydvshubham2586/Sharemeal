const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // =====================================================
    // BASIC USER INFORMATION
    // =====================================================
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    // =====================================================
    // ROLE
    // =====================================================
    role: {
      type: String,
      enum: ["donor", "ngo", "volunteer", "admin"],
      default: "donor",
    },

    // =====================================================
    // CONTACT
    // =====================================================
    phone: {
      type: String,
      trim: true,
      default: "",
    },

    // =====================================================
    // VERIFICATION
    // =====================================================
    isVerified: {
      type: Boolean,
      default: false,
    },

    // =====================================================
    // LOCATION
    // =====================================================
    location: {
      type: String,
      trim: true,
      default: "",
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },

    // =====================================================
    // NGO DETAILS
    // =====================================================
    ngoDetails: {
      description: {
        type: String,
        trim: true,
        default: "",
      },
      foodCapacity: {
        type: Number,
        default: 0,
      },
      mealsPerDay: {
        type: Number,
        default: 0,
      },
      availability: {
        type: String,
        enum: ["available", "busy", "unavailable"],
        default: "available",
      },
    },

    // =====================================================
    // ✅ VOLUNTEER REWARDS & IMPACT (NEW)
    // =====================================================
    points: {
      type: Number,
      default: 0,
    },
    totalDeliveries: {
      type: Number,
      default: 0,
    },

    // =====================================================
    // ✅ VOLUNTEER PROFILE & KYC DETAILS (NEW)
    // =====================================================
    profilePic: {
      type: String,
      default: "",
    },
    bloodGroup: {
      type: String,
      default: "",
    },
    emergencyContact: {
      type: String,
      default: "",
    },
    
    vehicleDetails: {
      vehicleType: { type: String, default: "Two Wheeler" },
      vehicleNumber: { type: String, default: "" },
      vehicleImage: { type: String, default: "" },
    },

    kycDetails: {
      aadharNumber: { type: String, default: "" },
      aadharImage: { type: String, default: "" },
      dlNumber: { type: String, default: "" },
      dlImage: { type: String, default: "" },
      status: {
        type: String,
        enum: ["unverified", "pending", "verified", "rejected"],
        default: "unverified",
      },
    },

    // =====================================================
    // ✅ EXPO PUSH NOTIFICATION TOKEN (NEW)
    // =====================================================
    expoPushToken: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;