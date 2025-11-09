import mongoose from 'mongoose';

/**
 * Schema untuk Asset (Aset Tetap)
 * Sesuai dengan PSAK 16 tentang Aset Tetap
 */
const assetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    namaAset: {
      type: String,
      required: [true, 'Nama aset wajib diisi'],
      trim: true,
    },
    tanggalPerolehan: {
      type: Date,
      required: [true, 'Tanggal perolehan wajib diisi'],
    },
    hargaPerolehan: {
      type: Number,
      required: [true, 'Harga perolehan wajib diisi'],
      min: [0, 'Harga perolehan tidak boleh negatif'],
    },
    umurManfaat: {
      type: Number,
      required: [true, 'Umur manfaat wajib diisi'],
      min: [1, 'Umur manfaat minimal 1 tahun'],
    },
    metodePenyusutan: {
      type: String,
      enum: ['garis-lurus', 'saldo-menurun'],
      default: 'garis-lurus',
      required: true,
    },
    nilaiResidu: {
      type: Number,
      default: 0,
      min: [0, 'Nilai residu tidak boleh negatif'],
    },
    fotoAset: {
      type: String,
      default: '',
    },
    linkMarketplace: {
      type: String,
      trim: true,
      default: '',
    },
    estimasiNilaiPasar: {
      type: Number,
      default: 0,
      min: [0, 'Estimasi nilai pasar tidak boleh negatif'],
    },
    kategori: {
      type: String,
      trim: true,
      default: 'Lainnya',
    },
    kondisi: {
      type: String,
      enum: ['Baik', 'Cukup', 'Perlu Perbaikan'],
      default: 'Baik',
    },
    lokasi: {
      type: String,
      trim: true,
      default: '',
    },
    keterangan: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Virtual field: Menghitung nilai buku saat ini
 * Nilai Buku = Harga Perolehan - Akumulasi Penyusutan
 */
assetSchema.virtual('nilaiBuku').get(function () {
  const akumulasiPenyusutan = this.hitungAkumulasiPenyusutan();
  return Math.max(0, this.hargaPerolehan - akumulasiPenyusutan);
});

/**
 * Virtual field: Menghitung akumulasi penyusutan sampai saat ini
 */
assetSchema.virtual('akumulasiPenyusutan').get(function () {
  return this.hitungAkumulasiPenyusutan();
});

/**
 * Method: Menghitung akumulasi penyusutan berdasarkan metode yang dipilih
 * @returns {number} - Total penyusutan sampai saat ini
 */
assetSchema.methods.hitungAkumulasiPenyusutan = function () {
  const today = new Date();
  const tanggalPerolehan = new Date(this.tanggalPerolehan);
  
  // Hitung selisih tahun (dalam desimal)
  const selisihWaktu = today - tanggalPerolehan;
  const tahunBerjalan = selisihWaktu / (1000 * 60 * 60 * 24 * 365.25);
  
  if (tahunBerjalan <= 0) return 0;
  
  const nilaiYangDisusutkan = this.hargaPerolehan - this.nilaiResidu;
  
  if (this.metodePenyusutan === 'garis-lurus') {
    // Metode Garis Lurus: (Harga Perolehan - Nilai Residu) / Umur Manfaat
    const penyusutanPerTahun = nilaiYangDisusutkan / this.umurManfaat;
    const totalPenyusutan = penyusutanPerTahun * Math.min(tahunBerjalan, this.umurManfaat);
    return Math.min(totalPenyusutan, nilaiYangDisusutkan);
  } else if (this.metodePenyusutan === 'saldo-menurun') {
    // Metode Saldo Menurun: Tarif = 2 / Umur Manfaat
    const tarif = 2 / this.umurManfaat;
    let nilaiBuku = this.hargaPerolehan;
    let totalPenyusutan = 0;
    
    for (let i = 0; i < Math.floor(tahunBerjalan) && i < this.umurManfaat; i++) {
      const penyusutanTahunIni = nilaiBuku * tarif;
      totalPenyusutan += penyusutanTahunIni;
      nilaiBuku -= penyusutanTahunIni;
      
      if (nilaiBuku <= this.nilaiResidu) {
        totalPenyusutan = this.hargaPerolehan - this.nilaiResidu;
        break;
      }
    }
    
    // Tambahkan penyusutan untuk tahun berjalan (proporsional)
    if (tahunBerjalan > Math.floor(tahunBerjalan) && Math.floor(tahunBerjalan) < this.umurManfaat) {
      const sisaTahun = tahunBerjalan - Math.floor(tahunBerjalan);
      const penyusutanTahunIni = nilaiBuku * tarif * sisaTahun;
      totalPenyusutan += penyusutanTahunIni;
    }
    
    return Math.min(totalPenyusutan, nilaiYangDisusutkan);
  }
  
  return 0;
};

/**
 * Method: Menghitung penyusutan per tahun untuk grafik
 * @returns {Array} - Array berisi data penyusutan per tahun
 */
assetSchema.methods.hitungPenyusutanPerTahun = function () {
  const result = [];
  const tanggalPerolehan = new Date(this.tanggalPerolehan);
  const nilaiYangDisusutkan = this.hargaPerolehan - this.nilaiResidu;
  
  if (this.metodePenyusutan === 'garis-lurus') {
    const penyusutanPerTahun = nilaiYangDisusutkan / this.umurManfaat;
    let nilaiBuku = this.hargaPerolehan;
    
    for (let i = 0; i <= this.umurManfaat; i++) {
      const tahun = tanggalPerolehan.getFullYear() + i;
      result.push({
        tahun,
        nilaiBuku: Math.max(nilaiBuku, this.nilaiResidu),
        penyusutan: i === 0 ? 0 : Math.min(penyusutanPerTahun, nilaiBuku - this.nilaiResidu),
        akumulasiPenyusutan: this.hargaPerolehan - nilaiBuku,
      });
      nilaiBuku = Math.max(nilaiBuku - penyusutanPerTahun, this.nilaiResidu);
    }
  } else if (this.metodePenyusutan === 'saldo-menurun') {
    const tarif = 2 / this.umurManfaat;
    let nilaiBuku = this.hargaPerolehan;
    let akumulasi = 0;
    
    for (let i = 0; i <= this.umurManfaat; i++) {
      const tahun = tanggalPerolehan.getFullYear() + i;
      const penyusutanTahunIni = i === 0 ? 0 : Math.min(nilaiBuku * tarif, nilaiBuku - this.nilaiResidu);
      
      result.push({
        tahun,
        nilaiBuku: Math.max(nilaiBuku, this.nilaiResidu),
        penyusutan: penyusutanTahunIni,
        akumulasiPenyusutan: akumulasi,
      });
      
      nilaiBuku = Math.max(nilaiBuku - penyusutanTahunIni, this.nilaiResidu);
      akumulasi += penyusutanTahunIni;
    }
  }
  
  return result;
};

// Aktifkan virtual fields saat convert ke JSON
assetSchema.set('toJSON', { virtuals: true });
assetSchema.set('toObject', { virtuals: true });

const Asset = mongoose.model('Asset', assetSchema);

export default Asset;
