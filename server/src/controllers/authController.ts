import crypto from 'crypto';
import bcrypt from 'bcrypt';
import type { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';
import { loginSchema, registerSchema, updateProfileSchema } from '../validators/schemas.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email });
    if (existing) {
      res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
      return;
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const verificationCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: 'student',
      emailVerified: true,
      verificationCode,
      streak: {
        current: 1,
        longest: 1,
        lastActiveDate: new Date().toISOString().slice(0, 10),
      },
    });

    const payload = {
      userId: String(user._id),
      role: user.role,
      email: user.email,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    user.refreshTokenHashes = [hashToken(refreshToken)];
    await user.save();

    setRefreshCookie(res, refreshToken);

    res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({
      $or: [{ email: data.email }, { username: data.email }],
    });
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }

    const payload = {
      userId: String(user._id),
      role: user.role,
      email: user.email,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const tokenHash = hashToken(refreshToken);
    user.refreshTokenHashes = [...user.refreshTokenHashes.slice(-4), tokenHash];
    await user.save();

    setRefreshCookie(res, refreshToken);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}

export async function refresh(req: Request, res: Response, _next: NextFunction): Promise<void> {
  try {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!cookieToken) {
      res.status(401).json({ success: false, message: 'No refresh token provided.' });
      return;
    }

    const payload = verifyRefreshToken(cookieToken);
    const user = await User.findById(payload.userId);
    if (!user) {
      res.status(401).json({ success: false, message: 'User not found.' });
      return;
    }

    const incomingHash = hashToken(cookieToken);
    if (!user.refreshTokenHashes.includes(incomingHash)) {
      res.status(401).json({ success: false, message: 'Refresh token revoked.' });
      return;
    }

    const newPayload = {
      userId: String(user._id),
      role: user.role,
      email: user.email,
    };
    const newAccessToken = signAccessToken(newPayload);
    const newRefreshToken = signRefreshToken(newPayload);

    user.refreshTokenHashes = [
      ...user.refreshTokenHashes.filter((h) => h !== incomingHash).slice(-4),
      hashToken(newRefreshToken),
    ];
    await user.save();

    setRefreshCookie(res, newRefreshToken);

    res.json({
      success: true,
      accessToken: newAccessToken,
      user: sanitizeUser(user),
    });
  } catch {
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (cookieToken) {
      try {
        const payload = verifyRefreshToken(cookieToken);
        const user = await User.findById(payload.userId);
        if (user) {
          const incomingHash = hashToken(cookieToken);
          user.refreshTokenHashes = user.refreshTokenHashes.filter((h) => h !== incomingHash);
          await user.save();
        }
      } catch {
        // Ignore expired cookie token on logout
      }
    }

    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await User.findById(req.auth?.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = updateProfileSchema.parse(req.body);
    const user = await User.findById(req.auth?.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (data.name !== undefined) user.name = data.name;
    if (data.avatar !== undefined) user.avatar = data.avatar;
    if (data.bio !== undefined) user.bio = data.bio;
    if (data.level !== undefined) user.level = data.level;

    await user.save();
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyLocalEmail(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await User.findById(req.auth?.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    user.emailVerified = true;
    await user.save();
    res.json({
      success: true,
      message: 'Local development email verification confirmed.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}
