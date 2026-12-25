const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  isRead: { 
    type: Boolean, 
    default: false // Jab tak user padh nahi leta, tab tak unread (red dot) rahega
  },
  type: { 
    type: String, 
    default: 'delivery' 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Notification', notificationSchema);