const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =====================================================
// CREATE JWT TOKEN
// =====================================================
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

// =====================================================
// REGISTER USER
// POST /api/auth/register
// =====================================================
const registerUser = async (req, res) => {
  try {
    const {
      name, email, password, role, phone,
      location, latitude, longitude,
      description, foodCapacity, mealsPerDay, availability,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) return res.status(400).json({ success: false, message: "Name cannot be empty." });
    if (!cleanEmail.includes("@")) return res.status(400).json({ success: false, message: "Please provide a valid email address." });
    if (password.length < 6) return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) return res.status(409).json({ success: false, message: "User with this email already exists." });

    const allowedRoles = ["donor", "ngo", "volunteer", "admin"];
    const selectedRole = role && allowedRoles.includes(role) ? role : "donor";
    const hashedPassword = await bcrypt.hash(password, 10);

    const parsedLatitude = latitude !== undefined && latitude !== null && latitude !== "" ? Number(latitude) : null;
    const parsedLongitude = longitude !== undefined && longitude !== null && longitude !== "" ? Number(longitude) : null;
    const parsedFoodCapacity = foodCapacity !== undefined && foodCapacity !== null && foodCapacity !== "" ? Number(foodCapacity) : 0;
    const parsedMealsPerDay = mealsPerDay !== undefined && mealsPerDay !== null && mealsPerDay !== "" ? Number(mealsPerDay) : 0;
    const ngoAvailability = ["available", "busy", "unavailable"].includes(availability) ? availability : "available";

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: selectedRole,
      phone: phone ? phone.trim() : "",
      isVerified: false,
      location: location ? location.trim() : "",
      latitude: parsedLatitude,
      longitude: parsedLongitude,
      ngoDetails: {
        description: selectedRole === "ngo" && description ? description.trim() : "",
        foodCapacity: selectedRole === "ngo" ? parsedFoodCapacity : 0,
        mealsPerDay: selectedRole === "ngo" ? parsedMealsPerDay : 0,
        availability: selectedRole === "ngo" ? ngoAvailability : "available",
      },
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isVerified: user.isVerified,
        location: user.location,
        latitude: user.latitude,
        longitude: user.longitude,
        ngoDetails: user.ngoDetails,
        points: user.points || 0, 
        totalDeliveries: user.totalDeliveries || 0,
        profilePic: user.profilePic || "",
        bloodGroup: user.bloodGroup || "",
        emergencyContact: user.emergencyContact || "",
        vehicleDetails: user.vehicleDetails || {},
        kycDetails: user.kycDetails || {},
      },
    });
  } catch (error) {
    console.error("Registration Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Server error during registration." });
  }
};

// =====================================================
// LOGIN USER
// POST /api/auth/login
// =====================================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) return res.status(401).json({ success: false, message: "Invalid email or password." });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return res.status(401).json({ success: false, message: "Invalid email or password." });

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isVerified: user.isVerified,
        location: user.location,
        latitude: user.latitude,
        longitude: user.longitude,
        ngoDetails: user.ngoDetails,
        points: user.points || 0, 
        totalDeliveries: user.totalDeliveries || 0, 
        profilePic: user.profilePic || "",
        bloodGroup: user.bloodGroup || "",
        emergencyContact: user.emergencyContact || "",
        vehicleDetails: user.vehicleDetails || {},
        kycDetails: user.kycDetails || {},
        expoPushToken: user.expoPushToken || "", // ✅ Included token
      },
    });
  } catch (error) {
    console.error("Login Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Server error during login." });
  }
};

// =====================================================
// GET CURRENT USER
// GET /api/auth/me
// =====================================================
const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?._id;
    const user = await User.findById(userId).select("-password");

    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isVerified: user.isVerified,
        location: user.location,
        latitude: user.latitude,
        longitude: user.longitude,
        ngoDetails: user.ngoDetails,
        points: user.points || 0, 
        totalDeliveries: user.totalDeliveries || 0, 
        profilePic: user.profilePic || "",
        bloodGroup: user.bloodGroup || "",
        emergencyContact: user.emergencyContact || "",
        vehicleDetails: user.vehicleDetails || {},
        kycDetails: user.kycDetails || {},
        expoPushToken: user.expoPushToken || "", // ✅ Included token
      },
    });
  } catch (error) {
    console.error("Get Current User Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Failed to get current user." });
  }
};

// =====================================================
// UPDATE USER/NGO PROFILE
// PUT /api/auth/profile
// =====================================================
const updateProfile = async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?._id;
    const { 
      name, phone, location, latitude, longitude, description, foodCapacity, mealsPerDay, availability,
      profilePic, bloodGroup, emergencyContact, vehicleDetails, kycDetails,
      expoPushToken // ✅ EXTRACTED EXPO PUSH TOKEN FROM FRONTEND
    } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (location !== undefined) user.location = location.trim();
    
    if (latitude !== undefined) user.latitude = latitude === "" ? null : Number(latitude);
    if (longitude !== undefined) user.longitude = longitude === "" ? null : Number(longitude);

    if (user.role === "ngo") {
      if (description !== undefined) user.ngoDetails.description = description.trim();
      if (foodCapacity !== undefined) user.ngoDetails.foodCapacity = Number(foodCapacity);
      if (mealsPerDay !== undefined) user.ngoDetails.mealsPerDay = Number(mealsPerDay);
      if (availability !== undefined) user.ngoDetails.availability = availability;
    }

    if (profilePic !== undefined) user.profilePic = profilePic;
    if (bloodGroup !== undefined) user.bloodGroup = bloodGroup.trim();
    if (emergencyContact !== undefined) user.emergencyContact = emergencyContact.trim();
    
    // ✅ SAVING EXPO PUSH TOKEN TO DATABASE
    if (expoPushToken !== undefined) user.expoPushToken = expoPushToken;

    if (vehicleDetails) {
      user.vehicleDetails = { ...user.vehicleDetails, ...vehicleDetails };
    }
    if (kycDetails) {
      user.kycDetails = { ...user.kycDetails, ...kycDetails };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isVerified: user.isVerified,
        location: user.location,
        latitude: user.latitude,
        longitude: user.longitude,
        ngoDetails: user.ngoDetails,
        points: user.points || 0, 
        totalDeliveries: user.totalDeliveries || 0,
        profilePic: user.profilePic || "",
        bloodGroup: user.bloodGroup || "",
        emergencyContact: user.emergencyContact || "",
        vehicleDetails: user.vehicleDetails || {},
        kycDetails: user.kycDetails || {},
        expoPushToken: user.expoPushToken || "", // ✅ Included token in response
      },
    });
  } catch (error) {
    console.error("Update Profile Error ❌", error.message);
    return res.status(500).json({ success: false, message: "Server error while updating profile." });
  }
};

// =====================================================
// EXPORT
// =====================================================
module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
};