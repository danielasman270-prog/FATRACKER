import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware untuk proteksi route yang memerlukan autentikasi
 * Memeriksa JWT token dari header Authorization
 */
export const protect = async (req, res, next) => {
  let token;

  // Cek apakah ada token di header Authorization dengan format "Bearer <token>"
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Ambil token dari header
      token = req.headers.authorization.split(' ')[1];

      // Verifikasi token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Ambil data user dari database (tanpa password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User tidak ditemukan',
        });
      }

      next(); // Lanjutkan ke controller
    } catch (error) {
      console.error('Error verifikasi token:', error);
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid atau sudah kadaluarsa',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token tidak ditemukan',
    });
  }
};

/**
 * Fungsi helper untuk generate JWT token
 * @param {string} id - User ID
 * @returns {string} - JWT token
 */
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};
