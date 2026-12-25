const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "../.env"),
});

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const donationRoutes = require("./routes/donationRoutes");
const ngoRoutes = require("./routes/ngoRoutes");
const notificationRoutes = require("./routes/notificationRoutes"); 
const adminRoutes = require("./routes/adminRoutes"); 

const app = express();

// ==================== MIDDLEWARE ====================
app.use(cors());
app.use(express.json());

// ==================== TEST ROUTE ====================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ShareMeal Backend is running 🚀",
  });
});

// ==================== ROUTES ====================
app.use("/api/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/ngos", ngoRoutes);
app.use("/api/notifications", notificationRoutes); 
app.use("/api/admin", adminRoutes); 

// ==================== MAGIC CODE TO MAKE ADMIN ====================
const User = require('./models/User'); 

const makeMeAdmin = async () => {
  try {
    // 👇 Yeh wahi email hai jo aapne abhi app mein register kiya hai
    const myEmail = "admin2@gmail.com"; 

    const user = await User.findOneAndUpdate(
      { email: myEmail }, 
      { role: "admin" },
      { new: true }
    );

    if(user) {
      console.log(`\n👑 SUCCESS: ${myEmail} is now an ADMIN!\n`);
    } else {
      console.log(`\n⚠️ WAITING: ${myEmail} abhi database mein nahi hai. Pehle App se Register kijiye!\n`);
    }
  } catch (error) {
    console.log("Magic code error:", error.message);
  }
};
// ===================================================================

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    // Server start hone par automatically aapko Admin bana dega
    makeMeAdmin(); 
    
    app.listen(PORT, () => {
      console.log(
        `ShareMeal Backend running on port ${PORT} 🚀`
      );
    });
  })
  .catch((error) => {
    console.error("Server startup failed ❌");
    console.error(error.message);
  });