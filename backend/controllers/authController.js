import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';

/**
 * @desc    Register user baru
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res) => {
  try {
    const { nama, email, nomorHP, password } = req.body;

    // Cek apakah email sudah terdaftar
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar',
      });
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Buat user baru
    const user = await User.create({
      nama,
      email,
      nomorHP,
      password,
      verificationToken,
    });

    // Kirim email verifikasi
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;
    const message = `
      <h1>Selamat Datang di UMKM Asset Management!</h1>
      <p>Halo ${nama},</p>
      <p>Terima kasih telah mendaftar. Silakan verifikasi email Anda dengan mengklik link di bawah ini:</p>
      <a href="${verificationUrl}" style="display: inline-block; padding: 10px 20px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px;">Verifikasi Email</a>
      <p>Atau copy link berikut ke browser Anda:</p>
      <p>${verificationUrl}</p>
      <p>Link ini akan kadaluarsa dalam 24 jam.</p>
      <br>
      <p>Salam,</p>
      <p>Tim UMKM Asset Management</p>
    `;

    await sendEmail({
      email: user.email,
      subject: 'Verifikasi Email - UMKM Asset Management',
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil! Silakan cek email Anda untuk verifikasi.',
      data: {
        _id: user._id,
        nama: user.nama,
        email: user.email,
        nomorHP: user.nomorHP,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Error register:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat registrasi',
      error: error.message,
    });
  }
};

/**
 * @desc    Verifikasi email user
 * @route   GET /api/auth/verify-email/:token
 * @access  Public
 */
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({ verificationToken: token });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token verifikasi tidak valid',
      });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email berhasil diverifikasi!',
    });
  } catch (error) {
    console.error('Error verify email:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat verifikasi email',
      error: error.message,
    });
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi',
      });
    }

    // Cari user berdasarkan email (include password untuk validasi)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah',
      });
    }

    // Cek password
    const isPasswordMatch = await user.matchPassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: {
        _id: user._id,
        nama: user.nama,
        email: user.email,
        nomorHP: user.nomorHP,
        fotoProfil: user.fotoProfil,
        isVerified: user.isVerified,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Error login:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat login',
      error: error.message,
    });
  }
};

/**
 * @desc    Request reset password
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Email tidak ditemukan',
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 3600000; // 1 jam
    await user.save();

    // Kirim email reset password
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const message = `
      <h1>Reset Password</h1>
      <p>Halo ${user.nama},</p>
      <p>Anda menerima email ini karena Anda (atau seseorang) telah meminta reset password.</p>
      <p>Silakan klik link di bawah ini untuk reset password Anda:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
      <p>Atau copy link berikut ke browser Anda:</p>
      <p>${resetUrl}</p>
      <p>Link ini akan kadaluarsa dalam 1 jam.</p>
      <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>
      <br>
      <p>Salam,</p>
      <p>Tim UMKM Asset Management</p>
    `;

    await sendEmail({
      email: user.email,
      subject: 'Reset Password - UMKM Asset Management',
      message,
    });

    res.status(200).json({
      success: true,
      message: 'Email reset password telah dikirim',
    });
  } catch (error) {
    console.error('Error forgot password:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memproses permintaan',
      error: error.message,
    });
  }
};

/**
 * @desc    Reset password
 * @route   PUT /api/auth/reset-password/:token
 * @access  Public
 */
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token tidak valid atau sudah kadaluarsa',
      });
    }

    // Set password baru
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password berhasil direset',
      data: {
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Error reset password:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat reset password',
      error: error.message,
    });
  }
};

/**
 * @desc    Get user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error get profile:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data profil',
      error: error.message,
    });
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/update-profile
 * @access  Private
 */
export const updateProfile = async (req, res) => {
  try {
    const { nama, email, nomorHP } = req.body;

    const user = await User.findById(req.user._id);

    if (user) {
      user.nama = nama || user.nama;
      user.nomorHP = nomorHP || user.nomorHP;

      // Cek jika email diubah dan sudah digunakan user lain
      if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
          return res.status(400).json({
            success: false,
            message: 'Email sudah digunakan',
          });
        }
        user.email = email;
      }

      const updatedUser = await user.save();

      res.status(200).json({
        success: true,
        message: 'Profil berhasil diupdate',
        data: {
          _id: updatedUser._id,
          nama: updatedUser.nama,
          email: updatedUser.email,
          nomorHP: updatedUser.nomorHP,
          fotoProfil: updatedUser.fotoProfil,
        },
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'User tidak ditemukan',
      });
    }
  } catch (error) {
    console.error('Error update profile:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat update profil',
      error: error.message,
    });
  }
};

/**
 * @desc    Update password
 * @route   PUT /api/auth/update-password
 * @access  Private
 */
export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    // Cek password lama
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Password lama tidak sesuai',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password berhasil diupdate',
      data: {
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Error update password:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat update password',
      error: error.message,
    });
  }
};

/**
 * @desc    Upload foto profil
 * @route   POST /api/auth/upload-photo
 * @access  Private
 */
export const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada file yang diupload',
      });
    }

    const user = await User.findById(req.user._id);

    if (user) {
      user.fotoProfil = `/uploads/${req.file.filename}`;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Foto profil berhasil diupload',
        data: {
          fotoProfil: user.fotoProfil,
        },
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'User tidak ditemukan',
      });
    }
  } catch (error) {
    console.error('Error upload photo:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat upload foto',
      error: error.message,
    });
  }
};
