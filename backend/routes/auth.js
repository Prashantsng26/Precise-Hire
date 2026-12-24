import express from 'express';
import rateLimit from 'express-rate-limit';
import { v4 as uuidv4 } from 'uuid';
import {
  normalizeEmail,
  isValidEmail,
  validatePassword,
  hashPassword,
  verifyPassword,
  signJwt,
  isSignupAllowed
} from '../utils/auth.js';
import { createRequireAuth } from '../middleware/auth.js';
import {
  getUserByEmail as defaultGetUserByEmail,
  createUser as defaultCreateUser,
  updateUserPassword as defaultUpdateUserPassword
} from '../services/dynamoService.js';

export function createAuthRouter({
  getUserByEmail = defaultGetUserByEmail,
  createUser = defaultCreateUser,
  updateUserPassword = defaultUpdateUserPassword,
  enableRateLimit = true
} = {}) {
  const router = express.Router();
  const requireAuth = createRequireAuth({ getUserByEmail });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ success: false, error: 'Too many authentication attempts, please try again later' });
    }
  });

  const maybeLimit = enableRateLimit ? [authLimiter] : [];

  router.get('/config', (req, res) => {
    res.json({
      success: true,
      allowSignup: isSignupAllowed()
    });
  });

  router.post('/login', ...maybeLimit, async (req, res) => {
    try {
      const { email, password } = req.body || {};
      const normEmail = normalizeEmail(email);

      if (!isValidEmail(normEmail) || typeof password !== 'string' || !password) {
        return res.status(400).json({ success: false, error: 'Valid email and password are required' });
      }

      const user = await getUserByEmail(normEmail);
      const valid = user ? await verifyPassword(password, user.passwordHash) : false;

      if (!user || user.disabledAt || !valid) {
        return res.status(401).json({ success: false, error: 'Invalid email or password' });
      }

      const userPayload = {
        id: user.userId,
        email: user.email,
        name: user.name || '',
        sessionVersion: Number.isInteger(user.sessionVersion) ? user.sessionVersion : 0
      };
      const token = signJwt(userPayload);

      return res.json({
        success: true,
        token,
        user: userPayload
      });
    } catch (error) {
      console.error('[AUTH] Login error:', error.message);
      return res.status(500).json({ success: false, error: 'Authentication failed' });
    }
  });

  router.post('/signup', ...maybeLimit, async (req, res) => {
    try {
      if (!isSignupAllowed()) {
        return res.status(403).json({ success: false, error: 'Signup is disabled' });
      }

      const { email, password, name } = req.body || {};
      const normEmail = normalizeEmail(email);

      if (!isValidEmail(normEmail)) {
        return res.status(400).json({ success: false, error: 'Valid email is required' });
      }

      const pwCheck = validatePassword(password);
      if (!pwCheck.valid) {
        return res.status(400).json({ success: false, error: pwCheck.error });
      }

      const cleanName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
      const existing = await getUserByEmail(normEmail);
      if (existing) {
        return res.status(409).json({ success: false, error: 'An account with this email already exists' });
      }

      const userId = uuidv4();
      const passwordHash = await hashPassword(password);
      const created = await createUser({
        userId,
        email: normEmail,
        name: cleanName,
        passwordHash
      });

      const userPayload = {
        id: created.userId,
        email: created.email,
        name: created.name || '',
        sessionVersion: Number.isInteger(created.sessionVersion) ? created.sessionVersion : 0
      };
      const token = signJwt(userPayload);

      return res.status(201).json({
        success: true,
        token,
        user: userPayload
      });
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return res.status(409).json({ success: false, error: 'An account with this email already exists' });
      }
      console.error('[AUTH] Signup error:', error.message);
      return res.status(500).json({ success: false, error: 'Failed to create account' });
    }
  });

  router.post('/password', requireAuth, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body || {};
      const pwCheck = validatePassword(newPassword);
      if (!pwCheck.valid) {
        return res.status(400).json({ success: false, error: pwCheck.error });
      }

      const user = await getUserByEmail(req.user.email);
      if (!user || user.disabledAt || user.userId !== req.user.id || !await verifyPassword(currentPassword, user.passwordHash)) {
        return res.status(400).json({ success: false, error: 'Current password is incorrect' });
      }

      const passwordHash = await hashPassword(newPassword);
      const updated = await updateUserPassword(user.email, passwordHash);
      if (!updated) {
        return res.status(401).json({ success: false, error: 'Account is no longer active' });
      }
      const userPayload = {
        id: updated.userId,
        email: updated.email,
        name: updated.name || '',
        sessionVersion: Number.isInteger(updated.sessionVersion) ? updated.sessionVersion : 0
      };
      return res.json({ success: true, token: signJwt(userPayload), user: userPayload });
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return res.status(401).json({ success: false, error: 'Account is no longer active' });
      }
      console.error('[AUTH] Password update failed:', error.message);
      return res.status(500).json({ success: false, error: 'Unable to update password' });
    }
  });

  router.get('/me', requireAuth, (req, res) => {
    res.json({
      success: true,
      user: req.user
    });
  });

  return router;
}

export default createAuthRouter();
