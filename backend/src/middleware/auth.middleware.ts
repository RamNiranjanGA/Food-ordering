import { Request, Response, NextFunction } from 'express';

const AUTH_COOKIE_NAME = 'kh_admin_token';
const AUTH_TOKEN_SECRET = process.env.AUTH_SECRET || 'kavitha-hotel-secret-key-change-in-production';

export interface AuthenticatedRequest extends Request {
  username?: string;
}

function validateToken(token: string): boolean {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const lastColonIdx = decoded.lastIndexOf(':');
    if (lastColonIdx === -1) return false;
    const secret = decoded.substring(lastColonIdx + 1);

    const secondLastColonIdx = decoded.lastIndexOf(':', lastColonIdx - 1);
    if (secondLastColonIdx === -1) return false;
    const timestampStr = decoded.substring(secondLastColonIdx + 1, lastColonIdx);

    const username = decoded.substring(0, secondLastColonIdx);

    if (secret !== AUTH_TOKEN_SECRET) return false;

    // Enforce 12-hour expiration for admin
    if (username === 'admin') {
      const timestamp = parseInt(timestampStr, 10);
      if (isNaN(timestamp)) return false;
      const twelveHoursMs = 12 * 60 * 60 * 1000;
      if (Date.now() - timestamp > twelveHoursMs) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = req.cookies[AUTH_COOKIE_NAME];
  
  if (!token || !validateToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const lastColonIdx = decoded.lastIndexOf(':');
    const secondLastColonIdx = decoded.lastIndexOf(':', lastColonIdx - 1);
    req.username = decoded.substring(0, secondLastColonIdx);
  } catch {
    // Ignore
  }

  next();
}

export function adminOnly(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.username !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
}

export function managerOrAdminOnly(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.username !== 'admin' && !(req.username && req.username.startsWith('manager:'))) {
    return res.status(403).json({ error: 'Forbidden: Manager or Admin access required' });
  }
  next();
}

export function generateToken(username: string): string {
  const payload = `${username}:${Date.now()}:${AUTH_TOKEN_SECRET}`;
  return Buffer.from(payload).toString('base64');
}

export { AUTH_COOKIE_NAME };
