import { Router } from 'express';
import {
  getMe,
  login,
  logout,
  refresh,
  register,
  updateProfile,
  verifyLocalEmail,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.patch('/profile', requireAuth, updateProfile);
router.post('/verify-local', requireAuth, verifyLocalEmail);

export default router;
