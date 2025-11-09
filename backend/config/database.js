import mongoose from 'mongoose';

/**
 * Koneksi ke MongoDB Database
 * Menggunakan Mongoose sebagai ODM (Object Data Modeling)
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Options untuk koneksi yang lebih stabil
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1); // Keluar dari aplikasi jika koneksi gagal
  }
};

export default connectDB;
