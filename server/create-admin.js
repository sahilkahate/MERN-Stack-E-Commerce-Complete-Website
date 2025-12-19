const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // Admin credentials - CHANGE THESE TO YOUR DESIRED VALUES
    const adminEmail = "admin@example.com";
    const adminPassword = "admin123";
    const adminUsername = "admin";

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log("Admin already exists with this email, updating...");
      // Update existing admin
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      existingAdmin.password = hashedPassword;
      existingAdmin.role = "admin";
      await existingAdmin.save();
      console.log("✅ Admin password updated!");
    } else {
      // Create new admin
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      const newAdmin = new User({
        userName: adminUsername,
        email: adminEmail,
        password: hashedPassword,
        role: "admin"
      });
      await newAdmin.save();
      console.log("✅ New admin account created!");
    }

    console.log("\n📧 Admin Email:", adminEmail);
    console.log("🔐 Admin Password:", adminPassword);
    console.log("\n🔗 Login URL: http://localhost:5173/auth/login");
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

createAdmin();
