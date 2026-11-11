import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ 【entity-MongoDB¦canonical_name=MongoDB】 Connection Error: ${error.message}`);
    // Server ko band nahi karenge, taaki health check kaam kare
    // Lekin real app me process.exit(1) karte hain
    console.log('⚠️  Server will continue without DB for now');
  }
};

export default connectDB;