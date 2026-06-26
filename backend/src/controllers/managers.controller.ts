import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcryptjs';

export async function getManagers(req: Request, res: Response) {
  try {
    const managers = await prisma.manager.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        displayName: true,
        createdAt: true,
      }
    });
    return res.json(managers);
  } catch (error) {
    console.error('Failed to get managers:', error);
    return res.status(500).json({ error: 'Failed to fetch managers' });
  }
}

export async function createManager(req: Request, res: Response) {
  try {
    const { username, password, displayName } = req.body;

    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const trimmedUsername = username.trim();

    if (trimmedUsername.toLowerCase() === 'admin') {
      return res.status(400).json({ error: 'The username "admin" is reserved' });
    }

    const existingUsername = await prisma.manager.findUnique({
      where: { username: trimmedUsername }
    });
    if (existingUsername) {
      return res.status(400).json({ error: 'A manager with this username already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const manager = await prisma.manager.create({
      data: {
        username: trimmedUsername,
        passwordHash,
        displayName: displayName?.trim() || null,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        createdAt: true,
      }
    });

    return res.status(201).json(manager);
  } catch (error) {
    console.error('Failed to create manager:', error);
    return res.status(500).json({ error: 'Failed to create manager' });
  }
}

export async function deleteManager(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const manager = await prisma.manager.findUnique({
      where: { id }
    });

    if (!manager) {
      return res.status(404).json({ error: 'Manager not found' });
    }

    await prisma.manager.delete({
      where: { id }
    });

    return res.json({ success: true, message: 'Manager profile deleted successfully' });
  } catch (error) {
    console.error('Failed to delete manager:', error);
    return res.status(500).json({ error: 'Failed to delete manager' });
  }
}

export async function resetManagerPassword(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const manager = await prisma.manager.findUnique({ where: { id } });
    if (!manager) {
      return res.status(404).json({ error: 'Manager not found' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.manager.update({
      where: { id },
      data: { passwordHash }
    });

    return res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Failed to reset manager password:', error);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
}

export async function renameManager(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { displayName } = req.body;

    if (!displayName || !displayName.trim()) {
      return res.status(400).json({ error: 'Display name is required' });
    }

    const manager = await prisma.manager.findUnique({ where: { id } });
    if (!manager) {
      return res.status(404).json({ error: 'Manager not found' });
    }

    const updated = await prisma.manager.update({
      where: { id },
      data: { displayName: displayName.trim() },
      select: {
        id: true,
        username: true,
        displayName: true,
        createdAt: true,
      }
    });

    return res.json(updated);
  } catch (error) {
    console.error('Failed to rename manager:', error);
    return res.status(500).json({ error: 'Failed to rename manager' });
  }
}
