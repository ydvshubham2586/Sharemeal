const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      family: 4,
      autoSelectFamily: false,
      tls: true,                               // 👈 SSL Mode ON
      tlsAllowInvalidCertificates: true,       // 👈 YAHAN HAI MAGIC FIX! (SSL Alert 80 hatane ke liye)
    });

    console.log("MongoDB Atlas Connected ✅");
  } catch (error) {
    console.error("MongoDB Connection Failed ❌");
    console.error(error.message);
    process.exit(1);
  }
};

module.exports = connectDB;