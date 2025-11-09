import express from 'express';
import {
  createAsset,
  getAssets,
  getAssetById,
  updateAsset,
  deleteAsset,
  getDashboardAnalytics,
} from '../controllers/assetController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Semua routes memerlukan autentikasi
router.use(protect);

// Analytics route (harus di atas /:id agar tidak tertangkap sebagai ID)
router.get('/analytics/dashboard', getDashboardAnalytics);

// CRUD routes
router.route('/').get(getAssets).post(upload.single('fotoAset'), createAsset);

router
  .route('/:id')
  .get(getAssetById)
  .put(upload.single('fotoAset'), updateAsset)
  .delete(deleteAsset);

export default router;
