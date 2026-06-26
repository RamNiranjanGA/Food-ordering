import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';

// Background cleanup helper
async function cleanupExpiredSessions() {
  try {
    const deleted = await prisma.customerSession.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
    if (deleted.count > 0) {
      console.log(`🧹 Cleaned up ${deleted.count} expired customer sessions.`);
    }
  } catch (err) {
    console.error('Failed to cleanup expired sessions:', err);
  }
}

/**
 * Verify a Google ID token and extract the email.
 * Uses Google's tokeninfo endpoint — no additional SDK required.
 */
async function verifyGoogleIdToken(idToken: string): Promise<{ email: string; name: string; picture: string } | null> {
  try {
    const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!resp.ok) {
      console.error('Google tokeninfo returned non-OK:', resp.status);
      return null;
    }
    const payload = await resp.json() as any;

    // Validate audience matches our client ID (if configured)
    if (GOOGLE_CLIENT_ID && payload.aud !== GOOGLE_CLIENT_ID) {
      console.error('Google token audience mismatch:', payload.aud);
      return null;
    }

    if (!payload.email || !payload.email_verified) {
      console.error('Google token missing verified email');
      return null;
    }

    return {
      email: payload.email as string,
      name: (payload.name || payload.email) as string,
      picture: (payload.picture || '') as string,
    };
  } catch (err) {
    console.error('Failed to verify Google ID token:', err);
    return null;
  }
}

/**
 * POST /api/sessions/google
 * Accepts a Google ID token from the frontend, verifies it with Google,
 * and creates/extends a customer session keyed on the verified email.
 */
export async function createGoogleSession(req: Request, res: Response) {
  try {
    const { idToken, tableId } = req.body;

    if (!idToken || !tableId) {
      return res.status(400).json({ error: 'idToken and tableId are required' });
    }

    // Verify the Google token
    const googleUser = await verifyGoogleIdToken(idToken);
    if (!googleUser) {
      return res.status(401).json({ error: 'Invalid or expired Google token. Please try signing in again.' });
    }

    const email = googleUser.email.toLowerCase().trim();

    // Trigger cleanup asynchronously
    void cleanupExpiredSessions();

    const expiresAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); // 5 days

    // Check if an active (non-expired) session already exists for this email and table
    const existing = await prisma.customerSession.findFirst({
      where: {
        email,
        tableId,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (existing) {
      // Extend the existing session
      const updated = await prisma.customerSession.update({
        where: { id: existing.id },
        data: { expiresAt }
      });
      return res.status(200).json({
        customerId: updated.id,
        email: updated.email,
        name: googleUser.name,
        picture: googleUser.picture,
        tableId: updated.tableId,
        expiresAt: updated.expiresAt,
      });
    }

    // Create a new session
    const session = await prisma.customerSession.create({
      data: {
        email,
        tableId,
        expiresAt,
      },
    });

    return res.status(201).json({
      customerId: session.id,
      email: session.email,
      name: googleUser.name,
      picture: googleUser.picture,
      tableId: session.tableId,
      expiresAt: session.expiresAt,
    });
  } catch (error) {
    console.error('Failed to create Google customer session:', error);
    return res.status(500).json({ error: 'Failed to create session' });
  }
}

export async function verifySession(req: Request, res: Response) {
  try {
    const { customerId, tableId } = req.body;

    if (!customerId || !tableId) {
      return res.status(400).json({ error: 'customerId and tableId are required' });
    }

    // Trigger cleanup asynchronously
    void cleanupExpiredSessions();

    const session = await prisma.customerSession.findFirst({
      where: {
        id: customerId,
        tableId,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!session) {
      return res.json({ valid: false });
    }

    // Extend session by another 5 days
    const extendedExpiresAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const updated = await prisma.customerSession.update({
      where: { id: customerId },
      data: { expiresAt: extendedExpiresAt },
    });

    return res.json({
      valid: true,
      session: {
        customerId: updated.id,
        email: updated.email,
        tableId: updated.tableId,
      },
    });
  } catch (error) {
    console.error('Failed to verify customer session:', error);
    return res.status(500).json({ error: 'Failed to verify session' });
  }
}
