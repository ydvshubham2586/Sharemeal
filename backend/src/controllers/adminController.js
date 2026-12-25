const User = require('../models/User');
const Donation = require('../models/Donation');

// 👉 GET DASHBOARD STATS
const getDashboardStats = async (req, res) => {
  try {
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalNgos = await User.countDocuments({ role: 'ngo' });
    const totalVolunteers = await User.countDocuments({ role: 'volunteer' });
    
    const totalDonations = await Donation.countDocuments();
    const pendingDonations = await Donation.countDocuments({ status: 'pending' });
    const completedDonations = await Donation.countDocuments({ status: 'completed' }); 

    return res.status(200).json({
      success: true,
      stats: {
        users: { donors: totalDonors, ngos: totalNgos, volunteers: totalVolunteers, total: totalDonors + totalNgos + totalVolunteers },
        donations: { total: totalDonations, pending: pendingDonations, completed: completedDonations }
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 👉 GET ALL USERS (For Manage Users Screen)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 👉 DELETE ANY USER (Donor/Volunteer/NGO) - For Manage Users Screen
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    
    return res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 👉 GET PENDING NGOs (For Verification Screen)
const getPendingNgos = async (req, res) => {
  try {
    const ngos = await User.find({ role: 'ngo', isVerified: false }).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, ngos });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 👉 APPROVE NGO
const verifyNgo = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'ngo') return res.status(404).json({ success: false, message: "NGO not found" });

    user.isVerified = true;
    await user.save();
    return res.status(200).json({ success: true, message: "NGO Approved" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 👉 REJECT NGO
const rejectNgo = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: "NGO Rejected and Removed" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 👉 EXPORT ALL
module.exports = { 
  getDashboardStats, 
  getAllUsers, 
  deleteUser, 
  getPendingNgos, 
  verifyNgo, 
  rejectNgo 
};