import Business from '../models/Business.js';

/**
 * @desc    Buat atau update profil usaha
 * @route   POST /api/business
 * @access  Private
 */
export const createOrUpdateBusiness = async (req, res) => {
  try {
    const { namaUsaha, bidangUsaha, alamat, nomorIzin, kontak } = req.body;

    // Cek apakah user sudah punya profil usaha
    let business = await Business.findOne({ user: req.user._id });

    if (business) {
      // Update profil usaha yang sudah ada
      business.namaUsaha = namaUsaha || business.namaUsaha;
      business.bidangUsaha = bidangUsaha || business.bidangUsaha;
      business.alamat = alamat || business.alamat;
      business.nomorIzin = nomorIzin || business.nomorIzin;
      business.kontak = kontak || business.kontak;

      await business.save();

      res.status(200).json({
        success: true,
        message: 'Profil usaha berhasil diupdate',
        data: business,
      });
    } else {
      // Buat profil usaha baru
      business = await Business.create({
        user: req.user._id,
        namaUsaha,
        bidangUsaha,
        alamat,
        nomorIzin,
        kontak,
      });

      res.status(201).json({
        success: true,
        message: 'Profil usaha berhasil dibuat',
        data: business,
      });
    }
  } catch (error) {
    console.error('Error create/update business:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menyimpan profil usaha',
      error: error.message,
    });
  }
};

/**
 * @desc    Get profil usaha user
 * @route   GET /api/business
 * @access  Private
 */
export const getBusiness = async (req, res) => {
  try {
    const business = await Business.findOne({ user: req.user._id }).populate('user', 'nama email');

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Profil usaha belum dibuat',
      });
    }

    res.status(200).json({
      success: true,
      data: business,
    });
  } catch (error) {
    console.error('Error get business:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil profil usaha',
      error: error.message,
    });
  }
};

/**
 * @desc    Upload logo usaha
 * @route   POST /api/business/upload-logo
 * @access  Private
 */
export const uploadLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada file yang diupload',
      });
    }

    let business = await Business.findOne({ user: req.user._id });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Profil usaha belum dibuat',
      });
    }

    business.logo = `/uploads/${req.file.filename}`;
    await business.save();

    res.status(200).json({
      success: true,
      message: 'Logo usaha berhasil diupload',
      data: {
        logo: business.logo,
      },
    });
  } catch (error) {
    console.error('Error upload logo:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat upload logo',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete profil usaha
 * @route   DELETE /api/business
 * @access  Private
 */
export const deleteBusiness = async (req, res) => {
  try {
    const business = await Business.findOne({ user: req.user._id });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Profil usaha tidak ditemukan',
      });
    }

    await business.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Profil usaha berhasil dihapus',
    });
  } catch (error) {
    console.error('Error delete business:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menghapus profil usaha',
      error: error.message,
    });
  }
};
