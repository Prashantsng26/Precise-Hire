import { verifyJwt } from '../utils/auth.js';
import { getUserByEmail as defaultGetUserByEmail } from '../services/dynamoService.js';

/**
 * Creates session middleware that checks both the signed token and the current
 * account state. The DynamoDB lookup makes account disable/password changes
 * revoke existing sessions without waiting for the JWT expiry.
 */
export function createRequireAuth({ getUserByEmail = defaultGetUserByEmail } = {}) {
  return async function requireAuth(req, res, next) {
    const authHeader = req.headers?.authorization;
    if (!authHeader || typeof authHeader !== 'string') {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    if (!match || !match[1]) {
      return res.status(401).json({ success: false, error: 'Invalid authorization header format' });
    }

    let payload;
    try {
      payload = verifyJwt(match[1]);
    } catch {
      return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }

    try {
      const user = await getUserByEmail(payload.email);
      const tokenVersion = Number.isInteger(payload.sessionVersion) ? payload.sessionVersion : 0;
      const currentVersion = Number.isInteger(user?.sessionVersion) ? user.sessionVersion : 0;
      if (!user || user.userId !== payload.sub || user.disabledAt || tokenVersion !== currentVersion) {
        return res.status(401).json({ success: false, error: 'Session is no longer valid. Please sign in again.' });
      }

      req.user = {
        id: payload.sub,
        email: user.email,
        name: user.name || ''
      };
      return next();
    } catch {
      return res.status(503).json({ success: false, error: 'Unable to verify session right now' });
    }
  };
}

export const requireAuth = createRequireAuth();
