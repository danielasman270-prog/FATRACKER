import mongoose from 'mongoose';

/**
 * Schema untuk Business (Profil Usaha UMKM)
 * Setiap user hanya memiliki satu profil usaha
 */
const businessSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // Satu user hanya punya satu business
    },
    namaUsaha: {
      type: String,
      required: [true, 'Nama usaha wajib diisi'],
      trim: true,
    },
    bidangUsaha: {
      type: String,
      required: [true, 'Bidang usaha wajib diisi'],
      trim: true,
    },
    alamat: {
      type: String,
      required: [true, 'Alamat wajib diisi'],
      trim: true,
    },
    nomorIzin: {
      type: String,
      trim: true,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    kontak: {
      telepon: {
        type: String,
        trim: true,
      },
      email: {
        type: String,
        trim: true,
      },
      website: {
        type: String,
        trim: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Business = mongoose.model('Business', businessSchema);

export default Business;
