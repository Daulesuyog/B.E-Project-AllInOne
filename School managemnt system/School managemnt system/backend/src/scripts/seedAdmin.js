import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const adminUserId = process.env.ADMIN_USERID || 'admin01';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ userId: adminUserId });
    if (existingAdmin) {
      console.log('Admin user already exists');
      await mongoose.connection.close();
      return;
    }

    // Create admin user
    const admin = new User({
      userId: adminUserId,
      password: adminPassword,
      role: 'admin',
      name: 'Administrator',
      email: 'admin@school.com'
    });

    await admin.save();
    console.log('Admin user created successfully');
    console.log(`UserId: ${adminUserId}`);
    console.log(`Password: ${adminPassword}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedAdmin();
