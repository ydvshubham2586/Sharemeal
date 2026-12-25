const Notification = require('../models/Notification');

// =====================================================
// GET ALL NOTIFICATIONS FOR A USER
// GET /api/notifications
// =====================================================
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.userId;
    
    // Nayi notification sabse upar aayegi (sort by date descending)
    const notifications = await Notification.find({ user: userId }).sort({ createdAt: -1 });
    
    // Unread (jo padhi nahi gayi) messages gino
    const unreadCount = notifications.filter(n => !n.isRead).length;

    return res.status(200).json({ 
      success: true, 
      unreadCount, 
      notifications 
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// =====================================================
// MARK ALL AS READ (Jab user Bell icon dabayega)
// PUT /api/notifications/mark-read
// =====================================================
const markAsRead = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.userId;
    
    // Saari unread notifications ko read (true) kar do
    await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
    
    return res.status(200).json({ success: true, message: "Marked all as read" });
  } catch (error) {
    console.error("Mark Read Error:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

module.exports = { getUserNotifications, markAsRead };