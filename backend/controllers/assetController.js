import Asset from '../models/Asset.js';
import Business from '../models/Business.js';

/**
 * @desc    Buat aset baru
 * @route   POST /api/assets
 * @access  Private
 */
export const createAsset = async (req, res) => {
  try {
    // Cek apakah user sudah punya profil usaha
    const business = await Business.findOne({ user: req.user._id });

    if (!business) {
      return res.status(400).json({
        success: false,
        message: 'Silakan buat profil usaha terlebih dahulu',
      });
    }

    const assetData = {
      ...req.body,
      user: req.user._id,
      business: business._id,
    };

    // Jika ada file foto yang diupload
    if (req.file) {
      assetData.fotoAset = `/uploads/${req.file.filename}`;
    }

    const asset = await Asset.create(assetData);

    res.status(201).json({
      success: true,
      message: 'Aset berhasil ditambahkan',
      data: asset,
    });
  } catch (error) {
    console.error('Error create asset:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menambahkan aset',
      error: error.message,
    });
  }
};

/**
 * @desc    Get semua aset user
 * @route   GET /api/assets
 * @access  Private
 */
export const getAssets = async (req, res) => {
  try {
    const assets = await Asset.find({ user: req.user._id })
      .populate('business', 'namaUsaha')
      .sort({ createdAt: -1 });

    // Tambahkan perhitungan nilai buku dan akumulasi penyusutan
    const assetsWithCalculations = assets.map((asset) => {
      const assetObj = asset.toObject();
      return {
        ...assetObj,
        nilaiBuku: asset.nilaiBuku,
        akumulasiPenyusutan: asset.akumulasiPenyusutan,
      };
    });

    res.status(200).json({
      success: true,
      count: assets.length,
      data: assetsWithCalculations,
    });
  } catch (error) {
    console.error('Error get assets:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data aset',
      error: error.message,
    });
  }
};

/**
 * @desc    Get detail aset by ID
 * @route   GET /api/assets/:id
 * @access  Private
 */
export const getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id).populate('business', 'namaUsaha');

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Aset tidak ditemukan',
      });
    }

    // Cek apakah aset milik user yang login
    if (asset.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses ke aset ini',
      });
    }

    // Hitung data penyusutan per tahun untuk grafik
    const penyusutanPerTahun = asset.hitungPenyusutanPerTahun();

    res.status(200).json({
      success: true,
      data: {
        ...asset.toObject(),
        nilaiBuku: asset.nilaiBuku,
        akumulasiPenyusutan: asset.akumulasiPenyusutan,
        penyusutanPerTahun,
      },
    });
  } catch (error) {
    console.error('Error get asset by id:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil detail aset',
      error: error.message,
    });
  }
};

/**
 * @desc    Update aset
 * @route   PUT /api/assets/:id
 * @access  Private
 */
export const updateAsset = async (req, res) => {
  try {
    let asset = await Asset.findById(req.params.id);

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Aset tidak ditemukan',
      });
    }

    // Cek apakah aset milik user yang login
    if (asset.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses ke aset ini',
      });
    }

    // Update data aset
    Object.keys(req.body).forEach((key) => {
      asset[key] = req.body[key];
    });

    // Jika ada file foto baru yang diupload
    if (req.file) {
      asset.fotoAset = `/uploads/${req.file.filename}`;
    }

    await asset.save();

    res.status(200).json({
      success: true,
      message: 'Aset berhasil diupdate',
      data: asset,
    });
  } catch (error) {
    console.error('Error update asset:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat update aset',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete aset
 * @route   DELETE /api/assets/:id
 * @access  Private
 */
export const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Aset tidak ditemukan',
      });
    }

    // Cek apakah aset milik user yang login
    if (asset.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses ke aset ini',
      });
    }

    await asset.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Aset berhasil dihapus',
    });
  } catch (error) {
    console.error('Error delete asset:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menghapus aset',
      error: error.message,
    });
  }
};

/**
 * @desc    Get dashboard analytics
 * @route   GET /api/assets/analytics/dashboard
 * @access  Private
 */
export const getDashboardAnalytics = async (req, res) => {
  try {
    const assets = await Asset.find({ user: req.user._id });

    if (assets.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalAset: 0,
          totalHargaPerolehan: 0,
          totalNilaiBuku: 0,
          totalPenyusutanTahunIni: 0,
          asetTertinggi: null,
          distribusiKategori: [],
          distribusiKondisi: [],
          trendNilaiAset: [],
        },
      });
    }

    // Hitung total harga perolehan
    const totalHargaPerolehan = assets.reduce((sum, asset) => sum + asset.hargaPerolehan, 0);

    // Hitung total nilai buku
    const totalNilaiBuku = assets.reduce((sum, asset) => sum + asset.nilaiBuku, 0);

    // Hitung total penyusutan tahun ini
    const tahunIni = new Date().getFullYear();
    let totalPenyusutanTahunIni = 0;

    assets.forEach((asset) => {
      const penyusutanPerTahun = asset.hitungPenyusutanPerTahun();
      const dataTahunIni = penyusutanPerTahun.find((item) => item.tahun === tahunIni);
      if (dataTahunIni) {
        totalPenyusutanTahunIni += dataTahunIni.penyusutan;
      }
    });

    // Aset dengan nilai pasar tertinggi
    const asetTertinggi = assets.reduce((max, asset) => {
      const nilaiPasar = asset.estimasiNilaiPasar || asset.nilaiBuku;
      const maxNilaiPasar = max ? max.estimasiNilaiPasar || max.nilaiBuku : 0;
      return nilaiPasar > maxNilaiPasar ? asset : max;
    }, null);

    // Distribusi per kategori
    const kategoriMap = {};
    assets.forEach((asset) => {
      const kategori = asset.kategori || 'Lainnya';
      if (!kategoriMap[kategori]) {
        kategoriMap[kategori] = { kategori, jumlah: 0, nilai: 0 };
      }
      kategoriMap[kategori].jumlah += 1;
      kategoriMap[kategori].nilai += asset.nilaiBuku;
    });
    const distribusiKategori = Object.values(kategoriMap);

    // Distribusi per kondisi
    const kondisiMap = {};
    assets.forEach((asset) => {
      const kondisi = asset.kondisi || 'Baik';
      if (!kondisiMap[kondisi]) {
        kondisiMap[kondisi] = { kondisi, jumlah: 0, nilai: 0 };
      }
      kondisiMap[kondisi].jumlah += 1;
      kondisiMap[kondisi].nilai += asset.nilaiBuku;
    });
    const distribusiKondisi = Object.values(kondisiMap);

    // Trend nilai aset (5 tahun ke depan)
    const trendNilaiAset = [];
    for (let i = 0; i <= 5; i++) {
      const tahun = tahunIni + i;
      let totalNilaiBukuTahun = 0;

      assets.forEach((asset) => {
        const penyusutanPerTahun = asset.hitungPenyusutanPerTahun();
        const dataTahun = penyusutanPerTahun.find((item) => item.tahun === tahun);
        if (dataTahun) {
          totalNilaiBukuTahun += dataTahun.nilaiBuku;
        }
      });

      trendNilaiAset.push({
        tahun,
        nilaiBuku: totalNilaiBukuTahun,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        totalAset: assets.length,
        totalHargaPerolehan,
        totalNilaiBuku,
        totalPenyusutanTahunIni,
        asetTertinggi: asetTertinggi
          ? {
              _id: asetTertinggi._id,
              namaAset: asetTertinggi.namaAset,
              nilaiBuku: asetTertinggi.nilaiBuku,
              estimasiNilaiPasar: asetTertinggi.estimasiNilaiPasar,
              fotoAset: asetTertinggi.fotoAset,
            }
          : null,
        distribusiKategori,
        distribusiKondisi,
        trendNilaiAset,
      },
    });
  } catch (error) {
    console.error('Error get dashboard analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data analytics',
      error: error.message,
    });
  }
};
