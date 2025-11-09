import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * Schema untuk User (Pengguna)
 * Menyimpan data akun pengguna aplikasi
 */
const userSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: [true, 'Nama wajib diisi'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email wajib diisi'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Format email tidak valid'],
    },
    nomorHP: {
      type: String,
      required: [true, 'Nomor HP wajib diisi'],
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password wajib diisi'],
      minlength: [6, 'Password minimal 6 karakter'],
      select: false, // Tidak ditampilkan saat query default
    },
    fotoProfil: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: {
      type: String,
      select: false,
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpire: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true, // Otomatis menambahkan createdAt dan updatedAt
  }
);

/**
 * Middleware: Hash password sebelum disimpan ke database
 * Hanya dijalankan jika password diubah
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Method: Membandingkan password yang diinput dengan password di database
 * @param {string} enteredPassword - Password yang diinput user
 * @returns {boolean} - True jika cocok, false jika tidak
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
