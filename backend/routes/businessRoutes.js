import express from 'express';
import {
  createOrUpdateBusiness,
  getBusiness,
  uploadLogo,
  deleteBusiness,
} from '../controllers/businessController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Semua routes memerlukan autentikasi
router.use(protect);

router.route('/').get(getBusiness).post(createOrUpdateBusiness).delete(deleteBusiness);

router.post('/upload-logo', upload.single('logo'), uploadLogo);

export default router;
